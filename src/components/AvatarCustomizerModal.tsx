import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Sparkles, 
  Check, 
  Palette, 
  User, 
  GraduationCap, 
  Brain, 
  Atom, 
  Flame, 
  Star, 
  Zap, 
  BookOpen, 
  Crown, 
  Compass, 
  Cpu, 
  Shield, 
  Glasses, 
  Rocket, 
  Code2, 
  Lightbulb, 
  Award,
  Smile
} from 'lucide-react';
import { ReactAvatar, AvatarStyle } from './ReactAvatar';
import { UserProfile } from '../types';
import { hapticClick } from '../lib/haptics';

interface AvatarCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile | null;
  onSave: (avatarConfig: { avatar_style: string; avatar_icon: string }) => void;
}

const STYLES: { id: AvatarStyle; label: string; desc: string }[] = [
  { id: 'scholar', label: 'Scholar Blue', desc: 'Classic academic excellence' },
  { id: 'cosmic', label: 'Cosmic Pink', desc: 'Creative deep galaxy' },
  { id: 'quantum', label: 'Quantum Cyan', desc: 'Fast algorithmic logic' },
  { id: 'neon', label: 'Bio Neon', desc: 'Vibrant neural energy' },
  { id: 'nature', label: 'Emerald Sage', desc: 'Organic tranquil focus' },
  { id: 'sunset', label: 'Amber Horizon', desc: 'Warm active momentum' },
  { id: 'cyber', label: 'Cyber Violet', desc: 'Future synthetic mind' },
  { id: 'galaxy', label: 'Midnight Void', desc: 'Deep spacetime focus' },
  { id: 'gold', label: 'Olympian Gold', desc: 'Master rank honor' },
  { id: 'minimal', label: 'Obsidian Noir', desc: 'Monochrome precision' },
];

const ICONS = [
  { id: 'graduation', label: 'Scholar', icon: GraduationCap },
  { id: 'sparkles', label: 'Magic', icon: Sparkles },
  { id: 'brain', label: 'Neuro', icon: Brain },
  { id: 'atom', label: 'Quantum', icon: Atom },
  { id: 'flame', label: 'Streak', icon: Flame },
  { id: 'star', label: 'Prodigy', icon: Star },
  { id: 'zap', label: 'Speed', icon: Zap },
  { id: 'book', label: 'Knowledge', icon: BookOpen },
  { id: 'crown', label: 'Master', icon: Crown },
  { id: 'compass', label: 'Explorer', icon: Compass },
  { id: 'cpu', label: 'Silicon', icon: Cpu },
  { id: 'rocket', label: 'Launch', icon: Rocket },
  { id: 'code', label: 'Coder', icon: Code2 },
  { id: 'lightbulb', label: 'Insight', icon: Lightbulb },
  { id: 'award', label: 'Honor', icon: Award },
  { id: 'glasses', label: 'Polymath', icon: Glasses },
];

export const AvatarCustomizerModal: React.FC<AvatarCustomizerModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onSave,
}) => {
  const [selectedStyle, setSelectedStyle] = useState<AvatarStyle>(
    (userProfile as any)?.avatar_style || 'scholar'
  );
  const [selectedIcon, setSelectedIcon] = useState<string>(
    (userProfile as any)?.avatar_icon || 'graduation'
  );

  if (!isOpen) return null;

  const handleSave = () => {
    hapticClick();
    onSave({
      avatar_style: selectedStyle,
      avatar_icon: selectedIcon,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[170] bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center p-3 sm:p-6"
        onClick={onClose}
        style={{ touchAction: 'none' }}
      >
        <motion.div
          initial={{ y: '100%', scale: 0.95 }}
          animate={{ y: 0, scale: 1 }}
          exit={{ y: '100%', scale: 0.95 }}
          transition={{ type: 'spring', damping: 26, stiffness: 300 }}
          className="w-full max-w-md bg-app-card border border-app-border rounded-[2.5rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-5 border-b border-app-border flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black text-app-text tracking-tight flex items-center gap-2 font-serif italic">
                <Sparkles size={18} className="text-app-accent" />
                Customize Avatar
              </h3>
              <p className="text-xs text-app-text-muted italic">
                Choose your vector insignia and color aura
              </p>
            </div>
            <button
              onClick={() => {
                hapticClick();
                onClose();
              }}
              className="w-9 h-9 rounded-full bg-app-bg border border-app-border flex items-center justify-center text-app-text-muted hover:text-app-text transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <div className="p-5 overflow-y-auto space-y-6 overscroll-contain">
            {/* Live Interactive Preview */}
            <div className="flex flex-col items-center justify-center p-6 rounded-3xl bg-app-bg border border-app-border relative overflow-hidden">
              <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 rounded-full bg-app-accent/10 blur-2xl pointer-events-none" />
              
              <ReactAvatar
                name={userProfile?.user_name || 'Scholar'}
                size="2xl"
                avatarStyle={selectedStyle}
                iconName={selectedIcon}
                reputationLevel={userProfile?.reputation_level}
                role={userProfile?.role}
                ring={true}
                showBadge={true}
                showOnlineStatus={true}
              />

              <div className="mt-4 text-center">
                <h4 className="font-bold text-sm text-app-text font-serif italic">
                  {userProfile?.user_name || 'Academic Scholar'}
                </h4>
                <p className="text-[11px] text-app-accent font-bold uppercase tracking-wider mt-0.5 italic">
                  {userProfile?.reputation_level ? userProfile.reputation_level.replace('_', ' ') : 'Scholar Master'}
                </p>
              </div>
            </div>

            {/* Aura Palette Selection */}
            <div>
              <label className="text-xs font-black uppercase tracking-wider text-app-text-muted block mb-3 italic">
                Select Aura Palette
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {STYLES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      hapticClick();
                      setSelectedStyle(st.id);
                    }}
                    className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                      selectedStyle === st.id
                        ? 'border-app-accent bg-app-accent-soft ring-2 ring-app-accent/30'
                        : 'border-app-border bg-app-card hover:bg-app-bg'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full shrink-0">
                      <ReactAvatar
                        name="Preview"
                        size="sm"
                        avatarStyle={st.id}
                        iconName={selectedIcon}
                        ring={false}
                        showBadge={false}
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="block font-bold text-xs text-app-text truncate italic">
                        {st.label}
                      </span>
                      <span className="block text-[10px] text-app-text-muted truncate">
                        {st.desc}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Emblem Icon Selection */}
            <div>
              <label className="text-xs font-black uppercase tracking-wider text-app-text-muted block mb-3 italic">
                Select Scholar Emblem
              </label>
              <div className="grid grid-cols-4 gap-2.5">
                {ICONS.map((ic) => {
                  const IconComp = ic.icon;
                  const isSelected = selectedIcon === ic.id;
                  return (
                    <button
                      key={ic.id}
                      type="button"
                      onClick={() => {
                        hapticClick();
                        setSelectedIcon(ic.id);
                      }}
                      className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                        isSelected
                          ? 'border-app-accent bg-app-accent text-white shadow-md shadow-app-accent/20 scale-105'
                          : 'border-app-border bg-app-card hover:bg-app-bg text-app-text'
                      }`}
                    >
                      <IconComp size={20} />
                      <span className="text-[10px] font-bold truncate max-w-full italic">
                        {ic.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer Save Button */}
          <div className="p-4 border-t border-app-border bg-app-card flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-2xl bg-app-bg border border-app-border text-app-text font-bold text-xs transition-colors hover:bg-app-card italic"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 py-3 rounded-2xl bg-app-accent text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-app-accent/25 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 italic"
            >
              <Check size={16} />
              <span>Apply Avatar</span>
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
