import { triggerHaptic } from './haptics';

export interface PWAInstallState {
  isInstalled: boolean;
  isStandalone: boolean;
  canInstallNatively: boolean;
  isIOS: boolean;
}

// Global variable tracking
let globalPrompt: any = null;

// Initialize listeners
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    globalPrompt = e;
    (window as any).__studysnapDeferredInstallPrompt = e;
    window.dispatchEvent(new CustomEvent('pwa_prompt_ready'));
  });

  window.addEventListener('appinstalled', () => {
    globalPrompt = null;
    (window as any).__studysnapDeferredInstallPrompt = null;
    localStorage.setItem('studysnap-is-installed', 'true');
    triggerHaptic('success');
    window.dispatchEvent(new CustomEvent('pwa_installed_success'));
  });
}

export function isAppStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true ||
    document.referrer.includes('android-app://') ||
    window.location.search.includes('source=pwa')
  );
}

export function isIOSDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  return /iphone|ipad|ipod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function getInstallPrompt(): any {
  return globalPrompt || (typeof window !== 'undefined' ? (window as any).__studysnapDeferredInstallPrompt : null);
}

/**
 * Directly trigger automatic installation on phone / desktop.
 * If native prompt is available (Chrome, Edge, Samsung Internet, Android),
 * it directly invokes the native installation dialog immediately.
 * Otherwise, if on iOS or unsupported, it opens the visual Add-To-Home-Screen guide.
 */
export async function installStudySnapPWA(): Promise<'installed' | 'dismissed' | 'manual_required'> {
  triggerHaptic('medium');
  const prompt = getInstallPrompt();

  if (prompt) {
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === 'accepted') {
        triggerHaptic('success');
        globalPrompt = null;
        (window as any).__studysnapDeferredInstallPrompt = null;
        localStorage.setItem('studysnap-is-installed', 'true');
        return 'installed';
      } else {
        return 'dismissed';
      }
    } catch (err) {
      console.warn('Native PWA install prompt error:', err);
      // Fallback to opening guided instructions
      window.dispatchEvent(new CustomEvent('open_pwa_install', { detail: { forceIOS: true } }));
      return 'manual_required';
    }
  } else {
    // If native prompt is not available, open the guide modal
    window.dispatchEvent(new CustomEvent('open_pwa_install', { detail: { forceIOS: true } }));
    return 'manual_required';
  }
}
