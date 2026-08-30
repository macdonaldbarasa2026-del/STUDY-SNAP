import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Brain, 
  Search, 
  Swords, 
  Plus, 
  Users, 
  Baby, 
  Zap, 
  Presentation, 
  Building2, 
  Clock, 
  Palette, 
  Menu, 
  Timer, 
  Microscope, 
  Sparkles, 
  LayoutDashboard, 
  Flame, 
  Calendar, 
  ChevronRight, 
  Target, 
  Activity, 
  Shield, 
  Video, 
  FileText, 
  AlertCircle, 
  TrendingUp, 
  Award, 
  Globe, 
  Server, 
  Beaker, 
  Network, 
  Cpu,
  Mic,
  Radio,
  Gamepad2,
  MoreHorizontal,
  Camera as CameraIcon,
  Layers,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';
import { UserProfile, View, Subject, FocusStats, Theme } from '../types';
import { SmartStudyPlan } from './SmartStudyPlan';
import { LearningPathPanel } from './LearningPathPanel';
import { canUseCapability, canUseView, getModeDescription } from '../lib/featurePolicy';
import { hapticClick } from '../lib/haptics';
import { ReactAvatar } from './ReactAvatar';

interface AdaptiveHomeProps {
  userProfile: UserProfile | null;
  subjects: Subject[];
  stats: FocusStats;
  onViewChange: (view: View) => void;
  onMenuOpen: () => void;
  onThemePickerOpen: () => void;
  onAddSubject: () => void;
  onSelectSubject: (subject: Subject) => void;
  onFocusMode: () => void;
  themeName: Theme;
}

export const AdaptiveHome: React.FC<AdaptiveHomeProps> = ({
  userProfile,
  subjects,
  stats,
  onViewChange,
  onMenuOpen,
  onThemePickerOpen,
  onAddSubject,
  onSelectSubject,
  onFocusMode,
  themeName
}) => {
  const [activityStats, setActivityStats] = useState<Record<string, number>>({});
  const [streakDays, setStreakDays] = useState(5);

  const [isStandalone, setIsStandalone] = useState(true);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('studysnap-activity-stats') || '{}');
      setActivityStats(stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {});
    } catch {
      setActivityStats({});
    }

    // Check if running as a PWA
    const checkStandalone = () => {
      const standalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
      setIsStandalone(standalone);
    };
    checkStandalone();
    window.matchMedia('(display-mode: standalone)').addEventListener('change', checkStandalone);
  }, []);

  const handleInstallClick = () => {
    hapticClick();
    window.dispatchEvent(new CustomEvent('open_pwa_install'));
  };

  const ageGroup = userProfile?.age_group || 'adult';
  const isBaby = ageGroup === 'baby';
  const isKid = ageGroup === 'kid';
  const isTeen = ageGroup === 'teen';
  const isAdult = ageGroup === 'adult';
  const role = userProfile?.role || 'student';
  const isTeachingRole = role === 'teacher' || role === 'lecturer';
  const isResearchRole = role === 'researcher';
  const isInstitutionRole = role === 'admin' || role === 'institution_owner';

  const roleLabel = isTeachingRole ? 'Teaching mode' : isResearchRole ? 'Research mode' : isInstitutionRole ? 'Institution mode' : isBaby ? 'Early learning' : isKid ? 'Kids mode' : isTeen ? 'Teen mode' : 'Student mode';
  const modeLabel = getModeDescription(userProfile);
  const liveTutorEnabled = canUseCapability(userProfile, 'voice_tutor');

  // Quick Action Pills
  const quickActions = [
    {
      id: 'scanner',
      title: 'Scan Notes',
      subtitle: 'Instant OCR',
      icon: <CameraIcon className="size-5 text-blue-500" />,
      bg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
      action: () => onViewChange('scanner')
    },
    {
      id: 'voice-tutor',
      title: 'Voice Tutor',
      subtitle: 'Real-time AI',
      icon: <Mic className="size-5 text-rose-500" />,
      bg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
      action: () => onViewChange('voice-tutor')
    },
    {
      id: 'studysnap-ai',
      title: 'Study AI',
      subtitle: 'Ask Anything',
      icon: <Sparkles className="size-5 text-amber-500" />,
      bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
      action: () => onViewChange('studysnap-ai')
    },
    {
      id: 'quiz',
      title: 'Practice Quiz',
      subtitle: 'Active Recall',
      icon: <Brain className="size-5 text-emerald-500" />,
      bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      action: () => onViewChange('quiz')
    },
    {
      id: 'focus',
      title: 'Focus Timer',
      subtitle: 'Pomodoro',
      icon: <Timer className="size-5 text-purple-500" />,
      bg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
      action: onFocusMode
    }
  ];

  return (
    <div className="studysnap-content w-full max-w-xl mx-auto px-3.5 sm:px-6 py-3 sm:py-6 pb-28 sm:pb-32 space-y-4 sm:space-y-6">
      
      {/* 1. Daily Streak & Goal Card with Vector Avatar */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 text-white p-5 shadow-xl shadow-indigo-600/15">
        <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-white border border-white/10 text-xs font-bold italic">
              <Flame className="size-4 text-amber-300 animate-pulse fill-amber-300" />
              <span className="italic">{streakDays} Day Study Streak</span>
            </div>
            <button
              onClick={() => {
                hapticClick();
                onFocusMode();
              }}
              className="px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-bold flex items-center gap-1.5 transition-colors italic"
            >
              <Timer size={14} />
              <span className="italic">Focus</span>
            </button>
          </div>

          <div className="mt-3.5 flex items-center gap-3.5">
            <div 
              onClick={() => {
                hapticClick();
                onViewChange('academic-profile');
              }}
              className="cursor-pointer shrink-0"
              title="View Academic Profile"
            >
              <ReactAvatar
                name={userProfile?.user_name || 'Scholar'}
                size="md"
                avatarStyle={(userProfile as any)?.avatar_style}
                iconName={(userProfile as any)?.avatar_icon}
                role={userProfile?.role}
                reputationLevel={userProfile?.reputation_level}
                ring={true}
                showBadge={true}
                showOnlineStatus={true}
              />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white font-serif italic truncate">
                {userProfile?.user_name ? `Keep it up, ${userProfile.user_name}!` : 'Ready for today’s session?'}
              </h2>
              <p className="text-xs text-white/80 mt-0.5 font-medium line-clamp-1 italic font-serif">
                {stats.notes === 0 
                  ? 'Create or scan your first subject note to build your knowledge map.'
                  : `${stats.notes} notes saved • ${stats.quizzes} quizzes completed`}
              </p>
            </div>
          </div>

          {/* Quick Start Mission Button */}
          <div className="mt-4 flex items-center gap-2">
            <button
              onClick={() => {
                hapticClick();
                if (subjects.length === 0) onAddSubject();
                else onViewChange('voice-tutor');
              }}
              className="flex-1 py-2.5 px-4 rounded-2xl bg-white text-indigo-900 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-all italic"
            >
              <Sparkles size={16} className="text-amber-500 fill-amber-500" />
              <span className="italic">{subjects.length === 0 ? 'Add First Subject' : 'Start AI Voice Tutor'}</span>
            </button>
            <button
              onClick={() => {
                hapticClick();
                onViewChange('scanner');
              }}
              className="p-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white border border-white/20 transition-all active:scale-[0.95]"
              aria-label="Scan notes"
            >
              <CameraIcon size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* PWA Install Banner */}
      {!isStandalone && (
        <section aria-label="Install App Banner">
          <button
            onClick={handleInstallClick}
            className="w-full flex items-center gap-3 p-4 rounded-3xl bg-indigo-50 border border-indigo-100 dark:bg-indigo-950/40 dark:border-indigo-900/50 shadow-sm transition-all active:scale-[0.99] group text-left"
          >
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform">
              <Zap size={24} className="fill-white/20" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-black italic tracking-tight font-serif text-indigo-900 dark:text-indigo-100">
                Install StudySnap App
              </h3>
              <p className="text-[11px] text-indigo-700/80 dark:text-indigo-300/80 italic line-clamp-2 mt-0.5 font-medium">
                Get full screen mode, offline access, and a home screen icon!
              </p>
            </div>
            <div className="w-8 h-8 rounded-full bg-indigo-200/50 dark:bg-indigo-800/50 flex items-center justify-center shrink-0">
              <ArrowRight size={16} className="text-indigo-700 dark:text-indigo-300 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
        </section>
      )}

      {/* 2. Story-Style Subject Bubbles (Instagram/Snapchat Carousel) */}
      <section aria-label="Learning subjects carousel" className="pt-1">
        <div className="flex items-center justify-between px-1 mb-2">
          <span className="text-xs font-black uppercase tracking-wider text-app-text-muted italic">
            My Learning Areas
          </span>
          <button
            onClick={() => {
              hapticClick();
              onAddSubject();
            }}
            className="text-xs font-bold text-app-accent flex items-center gap-1 hover:underline italic"
          >
            <Plus size={14} />
            <span>Add New</span>
          </button>
        </div>

        <div className="flex items-center gap-3.5 overflow-x-auto no-scrollbar py-1 px-1 -mx-1" data-horizontal-scroller="carousel">
          {/* New Subject Story Bubble */}
          <button
            type="button"
            onClick={() => {
              hapticClick();
              onAddSubject();
            }}
            className="flex flex-col items-center gap-1.5 shrink-0 group active:scale-95 transition-transform"
          >
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-2 border-dashed border-app-border group-hover:border-app-accent flex items-center justify-center bg-app-card text-app-text transition-colors">
                <Plus size={26} className="text-app-text-muted group-hover:text-app-accent" />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-app-accent rounded-full border-2 border-app-card flex items-center justify-center text-white shadow-sm">
                <Plus size={12} strokeWidth={3} />
              </div>
            </div>
            <span className="text-[11px] font-bold text-app-text-muted truncate max-w-[68px] italic">
              Add Topic
            </span>
          </button>

          {/* Subject Bubbles */}
          {subjects.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => {
                hapticClick();
                onSelectSubject(sub);
              }}
              className="flex flex-col items-center gap-1.5 shrink-0 active:scale-95 transition-transform group"
            >
              <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-app-accent via-indigo-500 to-purple-600 shadow-sm group-hover:shadow-md transition-shadow">
                <div className="w-full h-full rounded-full border-2 border-app-card overflow-hidden bg-app-card flex items-center justify-center">
                  <div className={`w-full h-full ${sub.color || 'bg-indigo-600'} flex items-center justify-center text-white`}>
                    <BookOpen size={22} />
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-bold text-app-text truncate max-w-[68px] text-center font-serif italic">
                {sub.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Quick Action Pill Bar */}
      <section aria-label="Quick Actions">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {quickActions.slice(0, 4).map((act) => (
            <button
              key={act.id}
              type="button"
              onClick={() => {
                hapticClick();
                act.action();
              }}
              className="p-3 rounded-2xl bg-app-card border border-app-border hover:border-app-accent/40 flex flex-col items-start gap-2 text-left transition-all active:scale-[0.98] shadow-sm group"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${act.bg} group-hover:scale-105 transition-transform`}>
                {act.icon}
              </div>
              <div>
                <span className="block font-bold text-xs text-app-text truncate font-serif italic">{act.title}</span>
                <span className="block text-[10px] text-app-text-muted font-medium italic">{act.subtitle}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. Subject Cards Study Feed */}
      <section className="space-y-3.5 pt-1" aria-label="Subject Study Feed">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-black uppercase tracking-wider text-app-text-muted italic">
            Active Study Feed
          </h3>
          <span className="text-[11px] font-bold text-app-text-muted italic">
            {subjects.length} {subjects.length === 1 ? 'Area' : 'Areas'}
          </span>
        </div>

        {subjects.map((sub) => (
          <div
            key={`feed-${sub.id}`}
            className="rounded-3xl bg-app-card border border-app-border p-4 sm:p-5 shadow-sm space-y-3.5 transition-all hover:border-app-border/80"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-2xl ${sub.color || 'bg-indigo-600'} flex items-center justify-center text-white shrink-0 shadow-sm`}>
                  <BookOpen size={20} />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-sm text-app-text truncate">{sub.name}</h4>
                  <p className="text-[11px] text-app-text-muted font-medium">Updated recently</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  hapticClick();
                  onSelectSubject(sub);
                }}
                className="w-8 h-8 rounded-full bg-app-bg border border-app-border flex items-center justify-center text-app-text-muted hover:text-app-text"
                aria-label="Open subject options"
              >
                <MoreHorizontal size={16} />
              </button>
            </div>

            {/* Quick action buttons for this subject */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  hapticClick();
                  onSelectSubject(sub);
                }}
                className="py-2 px-2.5 rounded-xl bg-app-bg hover:bg-app-accent/10 border border-app-border text-app-text hover:text-app-accent text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <FileText size={14} />
                <span>Notes</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  hapticClick();
                  onSelectSubject(sub);
                  onViewChange('flashcards');
                }}
                className="py-2 px-2.5 rounded-xl bg-app-bg hover:bg-indigo-500/10 border border-app-border text-app-text hover:text-indigo-600 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Layers size={14} />
                <span>Cards</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  hapticClick();
                  onSelectSubject(sub);
                  onViewChange('quiz');
                }}
                className="py-2 px-2.5 rounded-xl bg-app-accent hover:opacity-90 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-opacity"
              >
                <Brain size={14} />
                <span>Quiz</span>
              </button>
            </div>
          </div>
        ))}

        {subjects.length === 0 && (
          <div className="rounded-3xl bg-app-card border border-app-border p-8 text-center space-y-4 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-app-accent/10 text-app-accent flex items-center justify-center mx-auto">
              <BookOpen size={30} />
            </div>
            <div>
              <h4 className="text-base font-bold text-app-text">Welcome to StudySnap</h4>
              <p className="text-xs text-app-text-muted mt-1 max-w-xs mx-auto">
                Organize your subjects, scan handwritten notes, and let AI generate study plans, flashcards and quizzes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                hapticClick();
                onAddSubject();
              }}
              className="py-3 px-6 rounded-2xl bg-app-accent text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-app-accent/20 active:scale-[0.98]"
            >
              Add Your First Subject
            </button>
          </div>
        )}
      </section>

      {/* 5. Deterministic Study Plan */}
      {!isBaby && (
        <SmartStudyPlan
          subjects={subjects}
          stats={stats}
          activityStats={activityStats}
          onViewChange={onViewChange}
          onFocusMode={onFocusMode}
        />
      )}

      {/* 6. Learning Path & Recommendations */}
      {!isBaby && (
        <LearningPathPanel
          subjects={subjects}
          stats={stats}
          activityStats={activityStats}
          onViewChange={onViewChange}
        />
      )}

      {/* 7. Stats Bento Strip */}
      {!isBaby && (
        <section aria-label="Progress Stats" className="pt-1">
          <div className="flex items-center justify-between px-1 mb-2">
            <span className="text-xs font-black uppercase tracking-wider text-app-text-muted">
              Academic Momentum
            </span>
            <Activity size={14} className="text-app-accent" />
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3.5 rounded-2xl bg-app-card border border-app-border text-center">
              <div className="text-2xl font-black font-mono text-app-accent tabular-nums">
                {stats.notes}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-app-text-muted mt-0.5">
                Notes
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-app-card border border-app-border text-center">
              <div className="text-2xl font-black font-mono text-purple-600 dark:text-purple-400 tabular-nums">
                {stats.flashcards}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-app-text-muted mt-0.5">
                Cards
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-app-card border border-app-border text-center">
              <div className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                {stats.quizzes}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-app-text-muted mt-0.5">
                Quizzes
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 8. Full Tools Hub Link Button */}
      <button
        type="button"
        onClick={() => {
          hapticClick();
          onMenuOpen();
        }}
        className="w-full p-4 rounded-2xl bg-app-card hover:bg-app-bg border border-app-border text-app-text flex items-center justify-between transition-colors shadow-sm active:scale-[0.99]"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-app-accent-soft text-app-accent flex items-center justify-center">
            <Sparkles size={18} />
          </div>
          <div className="text-left">
            <span className="block font-bold text-xs text-app-text">Explore All 25+ AI Tools</span>
            <span className="block text-[10px] text-app-text-muted">Research, Live Arena, Timeline, Twin & more</span>
          </div>
        </div>
        <ChevronRight size={18} className="text-app-text-muted" />
      </button>

    </div>
  );
};
