import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Palette, 
  Clock, 
  Star, 
  Users, 
  Video, 
  Calendar, 
  ShieldCheck, 
  Bell, 
  HelpCircle, 
  Smartphone, 
  Vibrate, 
  Eye, 
  QrCode, 
  Volume2, 
  LogOut, 
  Wifi, 
  Download, 
  FileText,
  Sparkles,
  Info,
  Layers,
  CheckCircle2
} from 'lucide-react';
import { UserProfile, Theme } from '../../types';
import { hapticClick, triggerHaptic } from '../../lib/haptics';
import { installStudySnapPWA } from '../../lib/pwaInstall';
import { getStoredSpeechRate, setStoredSpeechRate, playAiVoice, stopAiVoice } from '../../lib/speech';

interface SettingsViewProps {
  setView: (view: any) => void;
  setIsThemePickerOpen: (open: boolean) => void;
  theme: Theme;
  userProfile: UserProfile | null;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  handleLogout: () => void;
  onInstallApp?: () => void;
  onOpenQR?: () => void;
  canInstall?: boolean;
  isStandalone?: boolean;
  isIOS?: boolean;
  textSize: 'small' | 'normal' | 'large';
  setTextSize: (size: 'small' | 'normal' | 'large') => void;
  notificationsEnabled: boolean;
  setNotificationsEnabled: (enabled: boolean) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ 
  setView, 
  setIsThemePickerOpen, 
  theme,
  userProfile,
  setUserProfile,
  handleLogout,
  onInstallApp,
  onOpenQR,
  canInstall,
  isStandalone,
  isIOS,
  textSize,
  setTextSize,
  notificationsEnabled,
  setNotificationsEnabled
}) => {
  const [speechRate, setSpeechRate] = useState<number>(() => getStoredSpeechRate());
  const [wakeLockActive, setWakeLockActive] = useState<boolean>(false);
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(() => {
    return localStorage.getItem('studysnap-haptics') !== 'false';
  });

  const toggleHaptics = () => {
    const next = !hapticsEnabled;
    setHapticsEnabled(next);
    localStorage.setItem('studysnap-haptics', String(next));
    if (next) triggerHaptic('medium');
  };

  const toggleWakeLock = async () => {
    hapticClick();
    if (!('wakeLock' in navigator)) {
      alert('Screen Wake Lock is not supported on this browser engine.');
      return;
    }
    try {
      if (!wakeLockActive) {
        await (navigator as any).wakeLock.request('screen');
        setWakeLockActive(true);
      } else {
        setWakeLockActive(false);
      }
    } catch (e) {
      console.warn('WakeLock toggle:', e);
    }
  };

  const handleSpeechRateChange = (newRate: number) => {
    hapticClick();
    setSpeechRate(newRate);
    setStoredSpeechRate(newRate);
  };

  return (
    <div className="flex flex-col w-full min-h-full bg-app-bg pb-[calc(5rem+var(--safe-bottom))] select-none">
      {/* Sticky Mobile App Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-app-card/95 backdrop-blur-xl border-b border-app-border">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => {
              hapticClick();
              setView('home');
            }} 
            className="p-2 -ml-2 rounded-full text-app-text hover:bg-app-bg active:scale-95 transition-transform"
            aria-label="Go back to home"
          >
            <ChevronLeft size={24} />
          </button>
          <h1 className="text-lg font-bold text-app-text font-serif italic">Settings & Controls</h1>
        </div>
        <button 
          onClick={() => {
            hapticClick();
            setIsThemePickerOpen(true);
          }} 
          className="p-2 rounded-xl text-app-text hover:bg-app-bg active:scale-95 transition-transform"
          aria-label="Change appearance"
        >
          <Palette size={20} className="text-app-accent" />
        </button>
      </header>

      <div className="flex-1 px-4 py-4 space-y-5">
        {/* Profile Card */}
        <div 
          onClick={() => {
            hapticClick();
            setView('academic-profile');
          }}
          className="p-4 rounded-3xl bg-app-card border border-app-border flex items-center justify-between cursor-pointer active:scale-[0.99] transition-transform shadow-sm"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold font-serif italic shadow-md shrink-0">
              {(userProfile?.user_name || 'Student').slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-app-text truncate font-serif italic">
                {userProfile?.user_name || 'StudySnap Scholar'}
              </h2>
              <p className="text-xs text-app-text-muted italic truncate">
                {userProfile?.email || 'Tap to edit academic profile & achievements'}
              </p>
            </div>
          </div>
          <ChevronRight size={20} className="text-app-text-muted shrink-0" />
        </div>

        {/* Quick Phone Activities Grid */}
        <div>
          <div className="text-xs font-bold text-app-text-muted uppercase tracking-wider mb-2.5 px-1 italic">
            Phone Activities
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <SettingsPhoneAction 
              icon={<Clock className="text-blue-500" size={22} />} 
              label="Recent Notes" 
              onClick={() => { hapticClick(); setView('recent'); }} 
            />
            <SettingsPhoneAction 
              icon={<Star className="text-amber-500" size={22} />} 
              label="Saved Deck" 
              onClick={() => { hapticClick(); setView('favorites'); }} 
            />
            <SettingsPhoneAction 
              icon={<Users className="text-indigo-500" size={22} />} 
              label="Study Circles" 
              onClick={() => { hapticClick(); setView('communities'); }} 
            />
            <SettingsPhoneAction 
              icon={<Video className="text-rose-500" size={22} />} 
              label="Study Bites" 
              onClick={() => { hapticClick(); setView('videos'); }} 
            />
            <SettingsPhoneAction 
              icon={<Calendar className="text-emerald-500" size={22} />} 
              label="Timeline" 
              onClick={() => { hapticClick(); setView('events'); }} 
            />
            <SettingsPhoneAction 
              icon={<ShieldCheck className="text-purple-500" size={22} />} 
              label="Policy Hub" 
              onClick={() => { hapticClick(); setView('policies'); }} 
            />
          </div>
        </div>

        {/* Phone Experience Settings */}
        <div className="rounded-3xl bg-app-card border border-app-border overflow-hidden shadow-sm">
          <div className="p-3.5 pb-2 text-xs font-bold text-app-text-muted uppercase tracking-wider italic">
            Mobile Experience
          </div>
          
          {/* Haptic Feedback Toggle */}
          <div className="px-4 py-3 flex items-center justify-between border-b border-app-border/60">
            <div className="flex items-center gap-3">
              <Vibrate size={20} className="text-indigo-500" />
              <div>
                <div className="text-sm font-semibold text-app-text italic">Haptic Vibrations</div>
                <div className="text-xs text-app-text-muted italic">Tactile taps on button presses</div>
              </div>
            </div>
            <button
              onClick={toggleHaptics}
              className={`w-12 h-6.5 rounded-full transition-colors p-0.5 flex items-center ${
                hapticsEnabled ? 'bg-indigo-600 justify-end' : 'bg-app-border justify-start'
              }`}
            >
              <span className="w-5.5 h-5.5 rounded-full bg-white shadow-sm block" />
            </button>
          </div>

          {/* Screen Wake Lock */}
          <div className="px-4 py-3 flex items-center justify-between border-b border-app-border/60">
            <div className="flex items-center gap-3">
              <Eye size={20} className="text-amber-500" />
              <div>
                <div className="text-sm font-semibold text-app-text italic">Keep Screen On</div>
                <div className="text-xs text-app-text-muted italic">Prevent phone screen from sleeping</div>
              </div>
            </div>
            <button
              onClick={toggleWakeLock}
              className={`w-12 h-6.5 rounded-full transition-colors p-0.5 flex items-center ${
                wakeLockActive ? 'bg-amber-500 justify-end' : 'bg-app-border justify-start'
              }`}
            >
              <span className="w-5.5 h-5.5 rounded-full bg-white shadow-sm block" />
            </button>
          </div>

          {/* Notifications */}
          <div className="px-4 py-3 flex items-center justify-between border-b border-app-border/60">
            <div className="flex items-center gap-3">
              <Bell size={20} className="text-rose-500" />
              <div>
                <div className="text-sm font-semibold text-app-text italic">Study Push Alerts</div>
                <div className="text-xs text-app-text-muted italic">Daily reminders & quiz milestones</div>
              </div>
            </div>
            <button
              onClick={() => {
                hapticClick();
                setNotificationsEnabled(!notificationsEnabled);
              }}
              className={`w-12 h-6.5 rounded-full transition-colors p-0.5 flex items-center ${
                notificationsEnabled ? 'bg-indigo-600 justify-end' : 'bg-app-border justify-start'
              }`}
            >
              <span className="w-5.5 h-5.5 rounded-full bg-white shadow-sm block" />
            </button>
          </div>

          {/* AI Voice Tutor Speed */}
          <div className="px-4 py-3 flex items-center justify-between border-b border-app-border/60">
            <div className="flex items-center gap-3">
              <Volume2 size={20} className="text-cyan-500" />
              <div>
                <div className="text-sm font-semibold text-app-text italic">AI Speech Speed</div>
                <div className="text-xs text-app-text-muted italic">{speechRate}x Reading speed</div>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-app-bg p-1 rounded-xl border border-app-border">
              {[0.85, 1.0, 1.25].map(rate => (
                <button
                  key={rate}
                  onClick={() => handleSpeechRateChange(rate)}
                  className={`px-2.5 py-1 text-xs rounded-lg font-bold transition-all italic ${
                    speechRate === rate 
                      ? 'bg-indigo-600 text-white' 
                      : 'text-app-text-muted hover:text-app-text'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>

          {/* Text Sizing */}
          <div className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Smartphone size={20} className="text-emerald-500" />
              <div>
                <div className="text-sm font-semibold text-app-text italic">Font Scaling</div>
                <div className="text-xs text-app-text-muted italic">Adjust reader layout scale</div>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-app-bg p-1 rounded-xl border border-app-border">
              {(['small', 'normal', 'large'] as const).map(size => (
                <button
                  key={size}
                  onClick={() => {
                    hapticClick();
                    setTextSize(size);
                  }}
                  className={`px-2.5 py-1 text-xs rounded-lg font-bold capitalize transition-all italic ${
                    textSize === size 
                      ? 'bg-indigo-600 text-white' 
                      : 'text-app-text-muted hover:text-app-text'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* PWA & Mobile Install Banner */}
        <div className="rounded-3xl bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-blue-500/10 border border-indigo-500/20 p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shrink-0">
              <Download size={20} />
            </div>
            <div>
              <div className="text-sm font-bold text-app-text italic">Install Phone App (PWA)</div>
              <div className="text-xs text-app-text-muted italic">Fullscreen app with 100% offline study & streak alerts</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={async () => {
                triggerHaptic('medium');
                await installStudySnapPWA();
              }}
              className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20 italic text-center"
            >
              Install App
            </button>
            <button
              onClick={() => {
                hapticClick();
                if (onOpenQR) onOpenQR();
              }}
              className="px-3 py-2 rounded-xl bg-app-card border border-app-border text-app-text text-xs font-bold active:scale-95 transition-transform italic"
              title="Show Phone QR Code"
            >
              <QrCode size={16} />
            </button>
          </div>
        </div>

        {/* General Links */}
        <div className="rounded-3xl bg-app-card border border-app-border overflow-hidden shadow-sm">
          <SettingsRow 
            icon={<Palette size={19} className="text-indigo-500" />} 
            label="Theme & Color Palettes" 
            onClick={() => { hapticClick(); setIsThemePickerOpen(true); }} 
          />
          <SettingsRow 
            icon={<HelpCircle size={19} className="text-cyan-500" />} 
            label="Help, FAQ & Contact Support" 
            onClick={() => { hapticClick(); setView('help'); }} 
          />
          <SettingsRow 
            icon={<Info size={19} className="text-purple-500" />} 
            label="About StudySnap Phone Edition" 
            onClick={() => { hapticClick(); setView('about'); }} 
          />
        </div>

        {/* Logout */}
        <div className="pt-2">
          <button 
            onClick={() => {
              triggerHaptic('heavy');
              handleLogout();
            }}
            className="w-full py-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 font-bold text-sm flex items-center justify-center gap-2 active:bg-rose-500/20 active:scale-[0.99] transition-all italic"
          >
            <LogOut size={18} />
            <span>Log Out Account</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const SettingsPhoneAction = ({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick: () => void }) => (
  <button 
    onClick={onClick} 
    className="bg-app-card p-3 rounded-2xl border border-app-border flex flex-col items-center justify-center gap-1.5 text-center active:scale-95 transition-transform shadow-xs"
  >
    {icon}
    <span className="text-xs font-bold text-app-text italic truncate w-full">{label}</span>
  </button>
);

const SettingsRow = ({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick: () => void }) => (
  <button 
    onClick={onClick} 
    className="w-full px-4 py-3.5 flex items-center justify-between border-b border-app-border/60 last:border-b-0 active:bg-app-bg transition-colors"
  >
    <div className="flex items-center gap-3 text-app-text">
      {icon}
      <span className="text-sm font-medium italic">{label}</span>
    </div>
    <ChevronRight size={18} className="text-app-text-muted" />
  </button>
);
