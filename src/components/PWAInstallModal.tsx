import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Download, 
  Smartphone, 
  Sparkles, 
  Share, 
  PlusSquare, 
  CheckCircle2, 
  X, 
  Zap, 
  WifiOff, 
  Bell,
  Star,
  ArrowRight
} from 'lucide-react';
import { triggerHaptic } from '../lib/haptics';
import { 
  isAppStandalone, 
  isIOSDevice, 
  getInstallPrompt, 
  installStudySnapPWA 
} from '../lib/pwaInstall';

interface PWAInstallModalProps {
  forceOpen?: boolean;
  onClose?: () => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  forceOpen = false,
  onClose
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isStandalone, setIsStandalone] = useState<boolean>(false);
  const [isIOS, setIsIOS] = useState<boolean>(false);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [installStep, setInstallStep] = useState<'prompt' | 'ios-instructions' | 'installing' | 'installed'>('prompt');
  const [hasPrompt, setHasPrompt] = useState<boolean>(false);

  useEffect(() => {
    const standalone = isAppStandalone();
    setIsStandalone(standalone);
    const ios = isIOSDevice();
    setIsIOS(ios);

    const checkPrompt = () => {
      const p = getInstallPrompt();
      setHasPrompt(!!p);
    };

    checkPrompt();

    // Event listeners
    const handlePromptReady = () => {
      setHasPrompt(true);
      // If modal is not dismissed, auto-open on search / web arrival
      const dismissedAt = localStorage.getItem('studysnap-install-dismissed');
      const now = Date.now();
      const twelveHours = 12 * 60 * 60 * 1000;
      if (!isAppStandalone() && (!dismissedAt || now - parseInt(dismissedAt, 10) > twelveHours)) {
        setTimeout(() => {
          setIsOpen(true);
        }, 1500);
      }
    };

    const handleInstalledSuccess = () => {
      setIsInstalled(true);
      setInstallStep('installed');
      setTimeout(() => {
        setIsOpen(false);
      }, 2500);
    };

    const handleCustomOpen = (e: any) => {
      setIsOpen(true);
      if (e?.detail?.forceIOS || (!getInstallPrompt() && isIOSDevice())) {
        setInstallStep('ios-instructions');
      } else {
        setInstallStep('prompt');
      }
    };

    window.addEventListener('pwa_prompt_ready', handlePromptReady);
    window.addEventListener('pwa_installed_success', handleInstalledSuccess);
    window.addEventListener('open_pwa_install', handleCustomOpen);

    // Auto-pop up for web/search visitors if not standalone
    if (!standalone) {
      const dismissedAt = localStorage.getItem('studysnap-install-dismissed');
      const now = Date.now();
      const sixHours = 6 * 60 * 60 * 1000;
      if (!dismissedAt || now - parseInt(dismissedAt, 10) > sixHours) {
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, 2000);
        return () => {
          clearTimeout(timer);
          window.removeEventListener('pwa_prompt_ready', handlePromptReady);
          window.removeEventListener('pwa_installed_success', handleInstalledSuccess);
          window.removeEventListener('open_pwa_install', handleCustomOpen);
        };
      }
    }

    return () => {
      window.removeEventListener('pwa_prompt_ready', handlePromptReady);
      window.removeEventListener('pwa_installed_success', handleInstalledSuccess);
      window.removeEventListener('open_pwa_install', handleCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (forceOpen) {
      setIsOpen(true);
      if (!getInstallPrompt() && isIOS) {
        setInstallStep('ios-instructions');
      } else {
        setInstallStep('prompt');
      }
    }
  }, [forceOpen, isIOS]);

  const handleInstallClick = async () => {
    setInstallStep('installing');
    const result = await installStudySnapPWA();
    if (result === 'installed') {
      setIsInstalled(true);
      setInstallStep('installed');
      setTimeout(() => {
        setIsOpen(false);
        onClose?.();
      }, 2200);
    } else if (result === 'manual_required') {
      setInstallStep('ios-instructions');
    } else {
      setInstallStep('prompt');
    }
  };

  const handleDismiss = () => {
    triggerHaptic('light');
    localStorage.setItem('studysnap-install-dismissed', Date.now().toString());
    setIsOpen(false);
    onClose?.();
  };

  if (isStandalone && !forceOpen && !isOpen) {
    return null;
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-md">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleDismiss}
            className="absolute inset-0"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ y: '100%', opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: '100%', opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className="relative w-full max-w-md bg-app-card border-t sm:border border-app-border rounded-t-[32px] sm:rounded-[32px] shadow-2xl p-5 sm:p-6 text-app-text z-10 overflow-hidden pb-[calc(1.5rem+var(--safe-bottom))]"
          >
            {/* Top Indicator */}
            <div className="w-12 h-1.5 bg-app-border/80 rounded-full mx-auto mb-4 sm:hidden" />

            {/* Close Button */}
            <button
              onClick={handleDismiss}
              className="absolute top-4 right-4 p-2 rounded-full text-app-text-muted hover:text-app-text hover:bg-app-bg transition-colors"
              aria-label="Close"
            >
              <X size={20} />
            </button>

            {/* State views */}
            {installStep === 'installed' ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle2 size={36} />
                </div>
                <h3 className="text-xl font-black italic tracking-tight font-serif text-app-text">
                  Installing on Phone...
                </h3>
                <p className="text-sm text-app-text-muted italic max-w-xs mx-auto">
                  StudySnap Pro is now installing to your home screen with offline AI capabilities and zero browser borders.
                </p>
              </div>
            ) : installStep === 'ios-instructions' ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-600/20 flex items-center justify-center text-indigo-600 shrink-0">
                    <Smartphone size={24} />
                  </div>
                  <div>
                    <h3 className="text-base font-black italic tracking-tight font-serif">
                      Automatic Phone Install
                    </h3>
                    <p className="text-xs text-app-text-muted italic">
                      Add icon to phone home screen to run in standalone mode
                    </p>
                  </div>
                </div>

                {/* Steps */}
                <div className="bg-app-bg/80 border border-app-border rounded-2xl p-4 space-y-3.5 text-xs text-app-text">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0 italic">
                      1
                    </div>
                    <div className="flex-1 italic">
                      Tap the <strong className="text-app-text font-bold">Share</strong> icon <Share size={15} className="inline-block text-indigo-500 mx-1 align-sub" /> in Safari/Chrome.
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0 italic">
                      2
                    </div>
                    <div className="flex-1 italic">
                      Scroll down and tap <strong className="text-app-text font-bold">"Add to Home Screen"</strong> <PlusSquare size={15} className="inline-block text-indigo-500 mx-1 align-sub" />.
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0 italic">
                      3
                    </div>
                    <div className="flex-1 italic">
                      Tap <strong className="text-app-text font-bold">"Add"</strong>. The app will launch directly as an installed native app!
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleDismiss}
                  className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-bold text-sm transition-all shadow-lg shadow-indigo-600/20 italic"
                >
                  Done
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Header with App Icon */}
                <div className="flex items-center gap-3.5">
                  <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 p-0.5 shadow-lg shadow-indigo-500/20 shrink-0">
                    <img 
                      src="/pwa-icon-192.png" 
                      alt="StudySnap App" 
                      className="w-full h-full object-cover rounded-[14px]"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-app-card flex items-center justify-center text-[10px] text-white font-bold">
                      ✓
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-lg font-black italic tracking-tight font-serif text-app-text">
                        Install StudySnap App
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500 font-bold text-[10px] italic">
                        PWA Phone App
                      </span>
                    </div>
                    <p className="text-xs text-app-text-muted italic flex items-center gap-1">
                      <span>Install automatically on your device</span>
                      <span className="inline-flex items-center text-amber-500 ml-1">
                        <Star size={11} fill="currentColor" /> 4.9
                      </span>
                    </p>
                  </div>
                </div>

                {/* Features */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-2.5 rounded-2xl bg-app-bg/70 border border-app-border flex items-start gap-2">
                    <Zap size={16} className="text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold italic text-app-text">Standalone PWA</div>
                      <div className="text-[10px] text-app-text-muted italic">Runs fullscreen like a native app</div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-app-bg/70 border border-app-border flex items-start gap-2">
                    <WifiOff size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold italic text-app-text">Offline AI Sync</div>
                      <div className="text-[10px] text-app-text-muted italic">Study flashcards anywhere offline</div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-app-bg/70 border border-app-border flex items-start gap-2">
                    <Sparkles size={16} className="text-indigo-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold italic text-app-text">Instant Launch</div>
                      <div className="text-[10px] text-app-text-muted italic">1-tap icon on your home screen</div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-app-bg/70 border border-app-border flex items-start gap-2">
                    <Bell size={16} className="text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold italic text-app-text">Push Alerts</div>
                      <div className="text-[10px] text-app-text-muted italic">Spaced-repetition study reminders</div>
                    </div>
                  </div>
                </div>

                {/* 1-Tap Automatic Install CTA */}
                <div className="space-y-2 pt-1">
                  <button
                    onClick={handleInstallClick}
                    disabled={installStep === 'installing'}
                    className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-xl shadow-indigo-600/25 italic disabled:opacity-75"
                  >
                    <Download size={18} />
                    <span>
                      {installStep === 'installing' 
                        ? 'Installing App...' 
                        : isIOS && !hasPrompt 
                          ? 'Install to Phone Home Screen' 
                          : 'Tap to Install App Now'}
                    </span>
                  </button>

                  <button
                    onClick={handleDismiss}
                    className="w-full py-2.5 text-xs text-app-text-muted hover:text-app-text font-semibold italic transition-colors"
                  >
                    Continue in Web Browser
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
