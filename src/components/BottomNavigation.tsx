import React from 'react';
import { 
  Home, 
  Search, 
  Plus, 
  Sparkles, 
  User, 
  Compass, 
  Zap, 
  Brain,
  Video
} from 'lucide-react';
import { motion } from 'motion/react';
import { hapticClick } from '../lib/haptics';

interface BottomNavigationProps {
  onAdd: () => void;
  onNavigate: (view: string) => void;
  currentView: string;
  onOpenMenu: () => void;
  onOpenCreateSheet?: () => void;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({ 
  onAdd, 
  onNavigate, 
  currentView, 
  onOpenMenu,
  onOpenCreateSheet 
}) => {
  const tabs = [
    { id: 'home', label: 'Feed', icon: Home },
    { id: 'search', label: 'Explore', icon: Search },
    { id: 'create', label: 'Create', icon: Plus, isSpecial: true },
    { id: 'videos', label: 'Bites', icon: Zap },
    { id: 'settings', label: 'Profile', icon: User },
  ];

  const handleTabClick = (tab: typeof tabs[0]) => {
    hapticClick();
    if (tab.isSpecial) {
      if (onOpenCreateSheet) {
        onOpenCreateSheet();
      } else {
        onNavigate('scanner');
      }
    } else {
      onNavigate(tab.id);
    }
  };

  return (
    <nav
      aria-label="Primary bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-50 bg-app-card/95 backdrop-blur-xl border-t border-app-border pb-[var(--safe-bottom)] shadow-[0_-8px_30px_rgba(0,0,0,0.08)]"
      style={{ touchAction: 'pan-y' }}
    >
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2 relative">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentView === tab.id || (tab.id === 'settings' && (currentView === 'academic-profile' || currentView === 'dashboard'));

          if (tab.isSpecial) {
            return (
              <div key={tab.id} className="relative -top-3 flex flex-col items-center">
                <motion.button
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  onClick={() => handleTabClick(tab)}
                  className="w-13 h-13 rounded-full bg-gradient-to-tr from-app-accent to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-app-accent/30 border-3 border-app-card transition-all active:ring-4 active:ring-app-accent/20"
                  aria-label="Create new study content"
                >
                  <Plus size={26} strokeWidth={2.5} />
                </motion.button>
                <span className="text-[10px] font-black text-app-text-muted mt-0.5 tracking-tight italic">
                  {tab.label}
                </span>
              </div>
            );
          }

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabClick(tab)}
              className={`flex flex-col items-center justify-center flex-1 h-full py-1.5 transition-colors relative ${
                isActive ? 'text-app-accent font-bold' : 'text-app-text-muted hover:text-app-text font-medium'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <Icon size={22} strokeWidth={isActive ? 2.5 : 1.8} />
                {isActive && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute -bottom-1 w-1 h-1 rounded-full bg-app-accent"
                    transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                  />
                )}
              </div>
              <span className={`text-[10px] mt-1 transition-all italic ${isActive ? 'font-black scale-105' : 'font-semibold'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
