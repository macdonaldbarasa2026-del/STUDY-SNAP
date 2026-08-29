import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Wifi, 
  WifiOff, 
  Battery, 
  BatteryCharging, 
  Sun, 
  Moon, 
  Smartphone,
  Sparkles,
  Volume2,
  VolumeX,
  Download
} from 'lucide-react';
import { hapticClick } from '../lib/haptics';
import { installStudySnapPWA } from '../lib/pwaInstall';

interface MobileDeviceBarProps {
  onToggleTheme?: () => void;
  isDark?: boolean;
}

export const MobileDeviceBar: React.FC<MobileDeviceBarProps> = ({
  onToggleTheme,
  isDark = false,
}) => {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [isCharging, setIsCharging] = useState<boolean>(false);
  const [wakeLockActive, setWakeLockActive] = useState<boolean>(false);
  const [isStandalone, setIsStandalone] = useState<boolean>(false);

  useEffect(() => {
    const isStandaloneMode = 
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true ||
      window.location.search.includes('source=pwa');
    setIsStandalone(isStandaloneMode);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Battery API check
    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        setBatteryLevel(Math.round(battery.level * 100));
        setIsCharging(battery.charging);

        battery.addEventListener('levelchange', () => {
          setBatteryLevel(Math.round(battery.level * 100));
        });
        battery.addEventListener('chargingchange', () => {
          setIsCharging(battery.charging);
        });
      }).catch(() => {
        // Battery API not permitted
      });
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Screen Wake Lock toggle for distraction-free mobile study
  const toggleWakeLock = async () => {
    hapticClick();
    if ('wakeLock' in navigator) {
      try {
        if (!wakeLockActive) {
          await (navigator as any).wakeLock.request('screen');
          setWakeLockActive(true);
        } else {
          setWakeLockActive(false);
        }
      } catch (err) {
        console.warn('Wake Lock request failed:', err);
      }
    }
  };

  return (
    <div className="w-full bg-app-card/60 backdrop-blur-md border-b border-app-border/50 px-3.5 py-1 flex items-center justify-between text-[10px] text-app-text-muted select-none">
      {/* Network & Device Status */}
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-1">
          {isOnline ? (
            <span className="flex items-center gap-1 text-emerald-500 font-bold italic">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Online</span>
            </span>
          ) : (
            <span className="flex items-center gap-1 text-rose-500 font-bold italic">
              <WifiOff size={11} />
              <span>Offline Mode</span>
            </span>
          )}
        </div>

        {batteryLevel !== null && (
          <div className="hidden xs:flex items-center gap-1 text-app-text-muted italic">
            {isCharging ? <BatteryCharging size={11} className="text-amber-500" /> : <Battery size={11} />}
            <span>{batteryLevel}%</span>
          </div>
        )}
      </div>

      {/* Quick Mobile Toggles */}
      <div className="flex items-center gap-1.5">
        {/* PWA Install Button when browsing on Web */}
        {!isStandalone && (
          <button
            type="button"
            onClick={async () => {
              hapticClick();
              await installStudySnapPWA();
            }}
            className="px-2 py-0.5 rounded-full bg-indigo-600/10 border border-indigo-500/30 text-indigo-600 dark:text-indigo-400 text-[9px] font-bold flex items-center gap-1 hover:bg-indigo-600 hover:text-white transition-all italic active:scale-95 shadow-xs"
            title="Install StudySnap as a Standalone Phone App"
          >
            <Download size={9} />
            <span>Install</span>
          </button>
        )}

        {/* Screen Stay-Awake Toggle */}
        <button
          type="button"
          onClick={toggleWakeLock}
          className={`px-2 py-0.5 rounded-full border text-[9px] font-bold flex items-center gap-1 transition-colors italic ${
            wakeLockActive 
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400' 
              : 'border-app-border bg-app-bg text-app-text-muted'
          }`}
          title="Keep Screen Awake for Studying"
        >
          <Smartphone size={9} />
          <span>{wakeLockActive ? 'Screen Awake' : 'Normal Screen'}</span>
        </button>

        {/* Theme Quick Switcher */}
        {onToggleTheme && (
          <button
            type="button"
            onClick={() => {
              hapticClick();
              onToggleTheme();
            }}
            className="w-5 h-5 rounded-full bg-app-bg border border-app-border flex items-center justify-center text-app-text-muted hover:text-app-text active:scale-95 transition-transform"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={10} className="text-amber-400" /> : <Moon size={10} />}
          </button>
        )}
      </div>
    </div>
  );
};
