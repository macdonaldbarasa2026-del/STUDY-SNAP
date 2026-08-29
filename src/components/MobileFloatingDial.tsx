import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  X, 
  Mic, 
  Camera, 
  Sparkles, 
  BookOpen, 
  CheckCircle2, 
  HelpCircle,
  Clock,
  Layers
} from 'lucide-react';
import { hapticClick, triggerHaptic } from '../lib/haptics';

interface MobileFloatingDialProps {
  onAction: (action: string) => void;
  currentView: string;
}

export const MobileFloatingDial: React.FC<MobileFloatingDialProps> = ({
  onAction,
  currentView,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // Do not display if inside full screen immersion views (e.g. scanner or voice tutor active)
  if (currentView === 'scanner' || currentView === 'voice-tutor' || currentView === 'login') {
    return null;
  }

  const actions = [
    {
      id: 'voice-tutor',
      label: 'Voice AI',
      icon: Mic,
      color: 'from-amber-500 to-orange-600',
    },
    {
      id: 'scanner',
      label: 'Scan OCR',
      icon: Camera,
      color: 'from-indigo-500 to-blue-600',
    },
    {
      id: 'studysnap-ai',
      label: 'AI Tutor',
      icon: Sparkles,
      color: 'from-purple-500 to-pink-600',
    },
    {
      id: 'homework',
      label: 'Solver',
      icon: HelpCircle,
      color: 'from-emerald-500 to-teal-600',
    },
  ];

  const handleToggle = () => {
    triggerHaptic('medium');
    setIsOpen(!isOpen);
  };

  const handleSelect = (id: string) => {
    hapticClick();
    setIsOpen(false);
    onAction(id);
  };

  return (
    <div className="fixed bottom-[calc(5.25rem+var(--safe-bottom))] right-3.5 z-40 select-none">
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop Blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30"
            />

            {/* Dial Action Items */}
            <div className="flex flex-col items-end gap-2.5 mb-3 relative z-40">
              {actions.map((act, index) => {
                const IconComponent = act.icon;
                return (
                  <motion.div
                    key={act.id}
                    initial={{ opacity: 0, y: 15, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 15, scale: 0.8 }}
                    transition={{
                      type: 'spring',
                      damping: 18,
                      stiffness: 300,
                      delay: index * 0.04,
                    }}
                    className="flex items-center gap-2"
                  >
                    <span className="px-2.5 py-1 rounded-xl bg-app-card/95 border border-app-border text-app-text text-xs font-bold shadow-md italic">
                      {act.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelect(act.id)}
                      className={`w-11 h-11 rounded-full bg-gradient-to-tr ${act.color} text-white flex items-center justify-center shadow-lg border-2 border-white/20 active:scale-95 transition-transform`}
                      aria-label={act.label}
                    >
                      <IconComponent size={20} />
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </>
        )}
      </AnimatePresence>

      {/* Main Trigger Button */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.92 }}
        onClick={handleToggle}
        className={`w-12 h-12 rounded-full flex items-center justify-center text-white shadow-xl shadow-app-accent/25 relative z-40 border-2 border-white/30 transition-all ${
          isOpen ? 'bg-slate-800 rotate-90' : 'bg-gradient-to-tr from-app-accent to-indigo-600'
        }`}
        aria-label="Quick Mobile Actions"
      >
        {isOpen ? <X size={22} /> : <Zap size={22} className="fill-white" />}
      </motion.button>
    </div>
  );
};
