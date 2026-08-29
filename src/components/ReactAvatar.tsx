import React from 'react';
import { motion } from 'motion/react';
import { 
  GraduationCap, 
  Sparkles, 
  Brain, 
  Atom, 
  Flame, 
  Star, 
  Zap, 
  BookOpen, 
  Crown, 
  Compass, 
  Cpu, 
  Palette, 
  Shield, 
  Smile, 
  Glasses, 
  Rocket, 
  Code2, 
  Lightbulb, 
  Award,
  CheckCircle2
} from 'lucide-react';

export type AvatarStyle = 
  | 'scholar' 
  | 'cosmic' 
  | 'quantum' 
  | 'neon' 
  | 'nature' 
  | 'sunset' 
  | 'cyber' 
  | 'galaxy' 
  | 'gold' 
  | 'minimal';

export interface ReactAvatarProps {
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | number;
  avatarStyle?: AvatarStyle | string;
  iconName?: string;
  role?: string;
  reputationLevel?: string;
  showBadge?: boolean;
  showOnlineStatus?: boolean;
  isOnline?: boolean;
  ring?: boolean;
  interactive?: boolean;
  className?: string;
  onClick?: () => void;
}

const AVATAR_PALETTES: Record<string, { bg: string; border: string; glow: string; text: string }> = {
  scholar: {
    bg: 'from-blue-600 via-indigo-600 to-purple-700',
    border: 'border-blue-400/40',
    glow: 'rgba(59, 130, 246, 0.35)',
    text: '#ffffff',
  },
  cosmic: {
    bg: 'from-purple-600 via-pink-600 to-indigo-800',
    border: 'border-pink-400/40',
    glow: 'rgba(236, 72, 153, 0.35)',
    text: '#ffffff',
  },
  quantum: {
    bg: 'from-teal-500 via-cyan-600 to-blue-700',
    border: 'border-cyan-400/40',
    glow: 'rgba(6, 182, 212, 0.35)',
    text: '#ffffff',
  },
  neon: {
    bg: 'from-emerald-500 via-lime-600 to-teal-800',
    border: 'border-emerald-400/40',
    glow: 'rgba(16, 185, 129, 0.35)',
    text: '#ffffff',
  },
  nature: {
    bg: 'from-emerald-600 via-green-600 to-teal-700',
    border: 'border-green-400/40',
    glow: 'rgba(34, 197, 94, 0.35)',
    text: '#ffffff',
  },
  sunset: {
    bg: 'from-amber-500 via-rose-500 to-purple-700',
    border: 'border-amber-400/40',
    glow: 'rgba(244, 63, 94, 0.35)',
    text: '#ffffff',
  },
  cyber: {
    bg: 'from-violet-600 via-fuchsia-600 to-indigo-900',
    border: 'border-violet-400/40',
    glow: 'rgba(139, 92, 246, 0.35)',
    text: '#ffffff',
  },
  galaxy: {
    bg: 'from-slate-900 via-indigo-950 to-purple-900',
    border: 'border-purple-500/40',
    glow: 'rgba(147, 51, 234, 0.35)',
    text: '#ffffff',
  },
  gold: {
    bg: 'from-amber-400 via-yellow-500 to-amber-700',
    border: 'border-yellow-300/60',
    glow: 'rgba(234, 179, 8, 0.45)',
    text: '#ffffff',
  },
  minimal: {
    bg: 'from-slate-700 via-slate-800 to-slate-900',
    border: 'border-slate-500/40',
    glow: 'rgba(100, 116, 139, 0.25)',
    text: '#ffffff',
  },
};

const ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  graduation: GraduationCap,
  sparkles: Sparkles,
  brain: Brain,
  atom: Atom,
  flame: Flame,
  star: Star,
  zap: Zap,
  book: BookOpen,
  crown: Crown,
  compass: Compass,
  cpu: Cpu,
  palette: Palette,
  shield: Shield,
  smile: Smile,
  glasses: Glasses,
  rocket: Rocket,
  code: Code2,
  lightbulb: Lightbulb,
  award: Award,
};

export const ReactAvatar: React.FC<ReactAvatarProps> = ({
  name = 'Student',
  size = 'md',
  avatarStyle,
  iconName,
  role,
  reputationLevel,
  showBadge = true,
  showOnlineStatus = false,
  isOnline = true,
  ring = true,
  interactive = false,
  className = '',
  onClick,
}) => {
  // Determine pixel size
  let px = 40;
  if (typeof size === 'number') {
    px = size;
  } else {
    switch (size) {
      case 'xs': px = 24; break;
      case 'sm': px = 32; break;
      case 'md': px = 44; break;
      case 'lg': px = 60; break;
      case 'xl': px = 84; break;
      case '2xl': px = 120; break;
      case '3xl': px = 160; break;
      default: px = 44;
    }
  }

  // Pick deterministic palette based on name or style
  const styleKeys = Object.keys(AVATAR_PALETTES);
  let resolvedStyle = avatarStyle;
  if (!resolvedStyle || !AVATAR_PALETTES[resolvedStyle]) {
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    resolvedStyle = styleKeys[hash % styleKeys.length];
  }
  const palette = AVATAR_PALETTES[resolvedStyle] || AVATAR_PALETTES.scholar;

  // Pick deterministic or selected icon
  const iconKeys = Object.keys(ICONS);
  let SelectedIcon: React.ComponentType<{ size?: number; className?: string }> = Sparkles;
  if (iconName && ICONS[iconName]) {
    SelectedIcon = ICONS[iconName];
  } else {
    const iconHash = name.split('').reduce((acc, char, i) => acc + char.charCodeAt(0) * (i + 1), 0);
    const chosenKey = iconKeys[iconHash % iconKeys.length];
    SelectedIcon = ICONS[chosenKey] || GraduationCap;
  }

  const iconSize = Math.max(12, Math.round(px * 0.46));
  const badgeSize = Math.max(10, Math.round(px * 0.28));

  // Determine reputation badge
  const isMaster = reputationLevel === 'academic_master' || role === 'teacher' || role === 'lecturer';
  const isExpert = reputationLevel === 'expert';

  const initials = name
    ? name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0].toUpperCase())
        .join('')
    : 'S';

  const avatarElement = (
    <div
      style={{
        width: `${px}px`,
        height: `${px}px`,
      }}
      className={`relative rounded-full select-none shrink-0 ${
        interactive ? 'cursor-pointer' : ''
      } ${className}`}
      onClick={onClick}
    >
      {/* Outer Glow / Presence Ring */}
      {ring && (
        <div 
          className="absolute -inset-0.5 rounded-full bg-gradient-to-tr from-app-accent via-indigo-500 to-purple-600 opacity-80 blur-[1px]" 
        />
      )}

      {/* Main Avatar Body */}
      <div
        className={`w-full h-full rounded-full bg-gradient-to-tr ${palette.bg} border-2 border-white/20 shadow-md relative overflow-hidden flex items-center justify-center`}
        style={{
          boxShadow: `0 4px 14px ${palette.glow}`,
        }}
      >
        {/* Subtle Geometric Background Pattern */}
        <svg
          className="absolute inset-0 w-full h-full opacity-20 pointer-events-none mix-blend-overlay"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
          <circle cx="50" cy="50" r="30" stroke="currentColor" strokeWidth="1.5" />
          <polygon points="50,15 80,75 20,75" stroke="currentColor" strokeWidth="1.5" />
        </svg>

        {/* Center Vector Icon + Initials Watermark */}
        <div className="relative z-10 flex flex-col items-center justify-center text-white">
          <SelectedIcon size={iconSize} className="drop-shadow-md stroke-[2.2]" />
          {px >= 84 && (
            <span className="text-[10px] font-black tracking-widest uppercase opacity-90 mt-0.5 drop-shadow font-mono italic">
              {initials}
            </span>
          )}
        </div>

        {/* Gloss highlight reflex */}
        <div className="absolute -top-1/2 left-0 right-0 h-full bg-gradient-to-b from-white/30 to-transparent rounded-full pointer-events-none" />
      </div>

      {/* Verification / Master Badge */}
      {showBadge && (isMaster || isExpert) && (
        <div
          style={{
            width: `${badgeSize}px`,
            height: `${badgeSize}px`,
            bottom: px > 60 ? '4px' : '0px',
            right: px > 60 ? '4px' : '0px',
          }}
          className="absolute rounded-full bg-amber-400 text-amber-950 border-2 border-app-card flex items-center justify-center shadow-lg"
          title={isMaster ? 'Academic Master' : 'Expert Scholar'}
        >
          {isMaster ? <Crown size={Math.max(8, badgeSize - 4)} className="fill-amber-950" /> : <Star size={Math.max(8, badgeSize - 4)} className="fill-amber-950" />}
        </div>
      )}

      {/* Live Online Presence Indicator */}
      {showOnlineStatus && (
        <div
          style={{
            width: `${Math.max(8, Math.round(px * 0.22))}px`,
            height: `${Math.max(8, Math.round(px * 0.22))}px`,
            top: '0px',
            right: '0px',
          }}
          className={`absolute rounded-full border-2 border-app-card ${
            isOnline ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-slate-400'
          }`}
        />
      )}
    </div>
  );

  if (interactive) {
    return (
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        className="inline-block"
      >
        {avatarElement}
      </motion.div>
    );
  }

  return avatarElement;
};
