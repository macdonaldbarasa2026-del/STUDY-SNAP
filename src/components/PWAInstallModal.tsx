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
  ArrowRight, 
  Zap, 
  WifiOff, 
  Bell,
  Star,
  ExternalLink
} from 'lucide-react';
import { triggerHaptic } from '../lib/haptics';

interface PWAInstallModalProps {
  forceOpen?: boolean;
  onClose?: () => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  forceOpen = false,
  onClose
}) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isStandalone, setIsStandalone] = useState<boolean>(false);
  const [isIOS, setIsIOS] = useState<boolean>(false);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [installStep, setInstallStep] = useState<'prompt' | 'ios-instructions' | 'installing' | 'installed'>('prompt');

  useEffect(() => {
    // Check if already running as standalone PWA
    const checkStandalone = () => {
      const isStandaloneMode = 
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true ||
        document.referrer.includes('android-app://') ||
        window.location.search.includes('source=pwa');
      
      setIsStandalone(isStandaloneMode);
      return isStandaloneMode;
    };

    const standalone = checkStandalone();

    // Check iOS device
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent) || 
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(isIOSDevice);

    // Check if prompt was already captured by window listener
    if ((window as any).__studysnapDeferredInstallPrompt) {
      setDeferredPrompt((window as any).__studysnapDeferredInstallPrompt);
    }

    // Capture beforeinstallprompt event (Android Chrome, Edge, Chromium)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      (window as any).deferredPWAInstallPrompt = e;
      (window as any).__studysnapDeferredInstallPrompt = e;

      // Auto-trigger install modal on web/search entry if not dismissed recently
      const dismissedAt = localStorage.getItem('studysnap-install-dismissed');
      const now = Date.now();
      const oneDay = 24 * 60 * 60 * 1000;

      if (!standalone && (!dismissedAt || now - parseInt(dismissedAt, 10) > oneDay)) {
        setTimeout(() => {
          setIsOpen(true);
        }, 1800);
      }
    };

    const handleInstallAvailable = () => {
      if ((window as any).__studysnapDeferredInstallPrompt) {
        setDeferredPrompt((window as any).__studysnapDeferredInstallPrompt);
      }
    };

    // Listen for appinstalled event
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallStep('installed');
      setDeferredPrompt(null);
      triggerHaptic('success');
      localStorage.setItem('studysnap-is-installed', 'true');
      setTimeout(() => {
        setIsOpen(false);
      }, 2500);
    };

    // Custom trigger from anywhere in the app
    const handleCustomOpen = () => {
      setIsOpen(true);
      if (isIOSDevice && !deferredPrompt) {
        setInstallStep('ios-instructions');
      } else {
        setInstallStep('prompt');
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('studysnap-install-available', handleInstallAvailable);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('open_pwa_install', handleCustomOpen);

    // If on web and not standalone, show popup after delay on first search/web entry
    if (!standalone) {
      const dismissedAt = localStorage.getItem('studysnap-install-dismissed');
      const now = Date.now();
      const sixHours = 6 * 60 * 60 * 1000;
      if (!dismissedAt || now - parseInt(dismissedAt, 10) > sixHours) {
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, 2200);
        return () => {
          clearTimeout(timer);
          window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
          window.removeEventListener('studysnap-install-available', handleInstallAvailable);
          window.removeEventListener('appinstalled', handleAppInstalled);
          window.removeEventListener('open_pwa_install', handleCustomOpen);
        };
      }
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('studysnap-install-available', handleInstallAvailable);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('open_pwa_install', handleCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (forceOpen) {
      setIsOpen(true);
      if (isIOS && !deferredPrompt) {
        setInstallStep('ios-instructions');
      } else {
        setInstallStep('prompt');
      }
    }
  }, [forceOpen, isIOS, deferredPrompt]);

  const handleInstallClick = async () => {
    triggerHaptic('medium');

    if (deferredPrompt) {
      setInstallStep('installing');
      try {
        await deferredPrompt.prompt();
        const choiceResult = await deferredPrompt.userChoice;
        if (choiceResult.outcome === 'accepted') {
          setIsInstalled(true);
          setInstallStep('installed');
          triggerHaptic('success');
          setTimeout(() => {
            setIsOpen(false);
            onClose?.();
          }, 2200);
        } else {
          setInstallStep('prompt');
        }
      } catch (err) {
        console.warn('PWA Install Error:', err);
        setInstallStep('prompt');
      }
      setDeferredPrompt(null);
    } else if (isIOS) {
      setInstallStep('ios-instructions');
    } else {
      // Direct instructions for Chromium/Edge or other browsers
      setInstallStep('ios-instructions');
    }
  };

  const handleDismiss = () => {
    triggerHaptic('light');
    localStorage.setItem('studysnap-install-dismissed', Date.now().toString());
    setIsOpen(false);
    onClose?.();
  };

  // If already standalone and not forced open, don't display
  if (isStandalone && !forceOpen) {
    return null;
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-md">
          {/* Backdrop dismiss */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleDismiss}
            className="absolute inset-0"
          />

          {/* Modal Card / Bottom Sheet */}
          <motion.div
            initial={{ y: '100%', opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: '100%', opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className="relative w-full max-w-md bg-app-card border-t sm:border border-app-border rounded-t-[32px] sm:rounded-[32px] shadow-2xl p-5 sm:p-6 text-app-text z-10 overflow-hidden pb-[calc(1.5rem+var(--safe-bottom))]"
          >
            {/* Top Drag Indicator for mobile */}
            <div className="w-12 h-1.5 bg-app-border/80 rounded-full mx-auto mb-4 sm:hidden" />

            {/* Close Button */}
            <button
              onClick={handleDismiss}
              className="absolute top-4 right-4 p-2 rounded-full text-app-text-muted hover:text-app-text hover:bg-app-bg transition-colors"
              aria-label="Close"
            >
              <X size={20} />
            </button>

            {/* Content Switcher */}
            {installStep === 'installed' ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto">
                  <CheckCircle2 size={36} />
                </div>
                <h3 className="text-xl font-black italic tracking-tight font-serif text-app-text">
                  Installed Successfully!
                </h3>
                <p className="text-sm text-app-text-muted italic max-w-xs mx-auto">
                  StudySnap Pro is now running on your device with full offline capabilities and instant access.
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
                      Add to Phone Home Screen
                    </h3>
                    <p className="text-xs text-app-text-muted italic">
                      Run as a standalone app without browser controls
                    </p>
                  </div>
                </div>

                {/* Step-by-step instructions */}
                <div className="bg-app-bg/80 border border-app-border rounded-2xl p-4 space-y-3.5 text-xs text-app-text">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0 italic">
                      1
                    </div>
                    <div className="flex-1 italic">
                      Tap the <strong className="text-app-text font-bold">Share</strong> icon <Share size={15} className="inline-block text-indigo-500 mx-1 align-sub" /> at the bottom or top of your browser.
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0 italic">
                      2
                    </div>
                    <div className="flex-1 italic">
                      Scroll down and select <strong className="text-app-text font-bold">"Add to Home Screen"</strong> <PlusSquare size={15} className="inline-block text-indigo-500 mx-1 align-sub" />.
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0 italic">
                      3
                    </div>
                    <div className="flex-1 italic">
                      Tap <strong className="text-app-text font-bold">"Add"</strong> in the top right. StudySnap will install as a native phone app!
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleDismiss}
                  className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-bold text-sm transition-all shadow-lg shadow-indigo-600/20 italic"
                >
                  Got It, Thanks!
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
                        // Fallback icon container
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
                        StudySnap Pro
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500 font-bold text-[10px] italic">
                        PWA App
                      </span>
                    </div>
                    <p className="text-xs text-app-text-muted italic flex items-center gap-1">
                      <span>Native AI Study Companion</span>
                      <span className="inline-flex items-center text-amber-500 ml-1">
                        <Star size={11} fill="currentColor" /> 4.9
                      </span>
                    </p>
                  </div>
                </div>

                {/* Feature Highlights Grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-2.5 rounded-2xl bg-app-bg/70 border border-app-border flex items-start gap-2">
                    <Zap size={16} className="text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold italic text-app-text">Standalone App</div>
                      <div className="text-[10px] text-app-text-muted italic">Full screen without browser bars</div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-app-bg/70 border border-app-border flex items-start gap-2">
                    <WifiOff size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold italic text-app-text">Works Offline</div>
                      <div className="text-[10px] text-app-text-muted italic">Study flashcards with zero data</div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-app-bg/70 border border-app-border flex items-start gap-2">
                    <Sparkles size={16} className="text-indigo-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold italic text-app-text">Faster Launch</div>
                      <div className="text-[10px] text-app-text-muted italic">1-tap icon from your home screen</div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-app-bg/70 border border-app-border flex items-start gap-2">
                    <Bell size={16} className="text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold italic text-app-text">Study Streaks</div>
                      <div className="text-[10px] text-app-text-muted italic">Smart spaced-repetition alerts</div>
                    </div>
                  </div>
                </div>

                {/* Primary Action Buttons */}
                <div className="space-y-2 pt-1">
                  <button
                    onClick={handleInstallClick}
                    className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-xl shadow-indigo-600/25 italic"
                  >
                    <Download size={18} />
                    <span>{isIOS ? 'How to Install on Phone' : 'Install StudySnap App'}</span>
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
