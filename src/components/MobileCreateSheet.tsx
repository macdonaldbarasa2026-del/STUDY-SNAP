import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Mic, 
  FileText, 
  Brain, 
  BookPlus, 
  Sparkles, 
  Zap, 
  HelpCircle, 
  X, 
  Swords,
  PenTool,
  Upload
} from 'lucide-react';
import { hapticClick } from '../lib/haptics';

interface MobileCreateSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAction: (action: string) => void;
  hasSubjects: boolean;
}

export const MobileCreateSheet: React.FC<MobileCreateSheetProps> = ({
  isOpen,
  onClose,
  onSelectAction,
  hasSubjects,
}) => {
  if (!isOpen) return null;

  const actions = [
    {
      id: 'scan-camera',
      title: 'Scan Notes (Camera)',
      description: 'Take photo of handwritten or textbook pages with instant OCR',
      icon: <Camera className="size-6 text-blue-500" />,
      bg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
      badge: 'Instant OCR',
    },
    {
      id: 'voice-tutor',
      title: 'Voice AI Tutor',
      description: 'Hands-free conversational learning and instant explanations',
      icon: <Mic className="size-6 text-rose-500" />,
      bg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
      badge: 'Real-time Live',
    },
    {
      id: 'studysnap-ai',
      title: 'StudySnap AI Studio',
      description: 'Ask deep questions, synthesize concepts & create summaries',
      icon: <Sparkles className="size-6 text-amber-500" />,
      bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
      badge: 'Reasoning',
    },
    {
      id: 'quiz',
      title: 'AI Practice Quiz',
      description: 'Generate adaptive multiple-choice quizzes from your notes',
      icon: <Brain className="size-6 text-emerald-500" />,
      bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      badge: 'Active Recall',
    },
    {
      id: 'handwriting',
      title: 'Handwriting Converter',
      description: 'Convert handwritten sketches and formulas into clean digital notes',
      icon: <PenTool className="size-6 text-purple-500" />,
      bg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
      badge: 'Smart OCR',
    },
    {
      id: 'homework',
      title: 'Problem Solver',
      description: 'Step-by-step guidance on math, science & logic questions',
      icon: <Zap className="size-6 text-indigo-500" />,
      bg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
      badge: 'Step-by-Step',
    },
    {
      id: 'new-subject',
      title: 'New Subject / Folder',
      description: 'Create a fresh topic to organize notes, flashcards and quizzes',
      icon: <BookPlus className="size-6 text-cyan-500" />,
      bg: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
    },
    {
      id: 'battles',
      title: 'Knowledge Arena',
      description: 'Compete in high-speed timed academic duel rounds',
      icon: <Swords className="size-6 text-orange-500" />,
      bg: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
      badge: 'Multiplayer',
    },
  ];

  const handleAction = (id: string) => {
    hapticClick();
    onSelectAction(id);
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[160] bg-black/60 backdrop-blur-sm flex items-end justify-center"
        onClick={onClose}
        style={{ touchAction: 'none' }}
      >
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          className="w-full max-w-lg bg-app-card border-t border-app-border rounded-t-[2.5rem] shadow-2xl overflow-hidden max-h-[88vh] flex flex-col pb-[calc(1rem+var(--safe-bottom))]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Pull Indicator */}
          <div className="w-full pt-3 pb-1 flex justify-center items-center">
            <div className="w-12 h-1.5 rounded-full bg-app-border" />
          </div>

          {/* Header */}
          <div className="px-5 py-3 border-b border-app-border flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black text-app-text tracking-tight flex items-center gap-2 font-serif italic">
                <Sparkles className="size-4 text-app-accent" />
                Quick Create & Learn
              </h3>
              <p className="text-xs text-app-text-muted italic">Choose an AI-powered study action</p>
            </div>
            <button
              type="button"
              onClick={() => {
                hapticClick();
                onClose();
              }}
              className="w-9 h-9 rounded-full bg-app-bg border border-app-border flex items-center justify-center text-app-text-muted hover:text-app-text transition-colors"
              aria-label="Close sheet"
            >
              <X size={18} />
            </button>
          </div>

          {/* Action List */}
          <div className="p-4 overflow-y-auto space-y-2.5 max-h-[calc(85vh-120px)] overscroll-contain">
            {actions.map((act) => (
              <button
                key={act.id}
                type="button"
                onClick={() => handleAction(act.id)}
                className="w-full p-3.5 rounded-2xl bg-app-bg hover:bg-app-card border border-app-border/70 hover:border-app-accent/50 flex items-center gap-3.5 text-left transition-all active:scale-[0.98] group"
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center border shrink-0 ${act.bg} shadow-sm group-hover:scale-105 transition-transform`}
                >
                  {act.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-app-text truncate font-serif italic">{act.title}</span>
                    {act.badge && (
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-app-card border border-app-border text-app-text-muted italic">
                        {act.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-app-text-muted font-normal mt-0.5 line-clamp-1 italic font-serif">
                    {act.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
