import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { Keyboard } from '@capacitor/keyboard';
import { Network } from '@capacitor/network';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { isNativeApp, getNativePlatform } from './storage.js';
import { parseGlamGoDeepLink, sanitizeExternalHttpUrl } from './helpers.js';

let nativeInitialized = false;
let splashHidden = false;
let lastBackPressTs = 0;

export async function hideNativeSplash() {
  if (!isNativeApp() || splashHidden) return;
  splashHidden = true;
  try {
    await SplashScreen.hide({ fadeOutDuration: 260 });
  } catch {}
}

export async function syncNativeStatusBar(audience = 'women') {
  if (!isNativeApp()) return;
  try {
    const isMen = audience === 'men';
    await StatusBar.setStyle({ style: isMen ? Style.Dark : Style.Light });
    if (getNativePlatform() === 'android') {
      await StatusBar.setBackgroundColor({ color: isMen ? '#1E2D28' : '#F7F4EF' });
    }
  } catch {}
}

export async function openExternalUrl(rawUrl, allowCustomSchemes = false) {
  const safe = sanitizeExternalHttpUrl(rawUrl, allowCustomSchemes);
  if (!safe) return false;

  if (isNativeApp()) {
    const lower = safe.toLowerCase();
    if (lower.startsWith('http://') || lower.startsWith('https://')) {
      try {
        await Browser.open({ url: safe, presentationStyle: 'popover' });
        return true;
      } catch {}
    }
    window.location.href = safe;
    return true;
  }

  window.open(safe, '_blank', 'noopener,noreferrer');
  return true;
}

export async function initNativeShell({
  onBackButton,
  onDeepLink,
  onNetworkChange,
  onAppResume,
  onExitHint,
} = {}) {
  if (!isNativeApp() || nativeInitialized) return;
  nativeInitialized = true;

  document.body.classList.add('is-native-app', `is-platform-${getNativePlatform()}`);

  // Failsafe splash hide in case initial network boot is offline/slow
  setTimeout(() => { void hideNativeSplash(); }, 2800);

  try {
    const status = await Network.getStatus();
    onNetworkChange?.(Boolean(status?.connected ?? true));
    await Network.addListener('networkStatusChange', st => {
      onNetworkChange?.(Boolean(st?.connected ?? true));
    });
  } catch {}

  try {
    await App.addListener('appStateChange', ({ isActive }) => {
      if (isActive) onAppResume?.();
    });
  } catch {}

  try {
    await App.addListener('backButton', () => {
      const result = onBackButton ? onBackButton() : { action: 'exit_confirm' };
      if (result?.action === 'exit_confirm') {
        const now = Date.now();
        if (now - lastBackPressTs < 2000) {
          App.exitApp();
        } else {
          lastBackPressTs = now;
          onExitHint?.();
        }
      }
    });
  } catch {}

  try {
    const launch = await App.getLaunchUrl();
    if (launch?.url) {
      const route = parseGlamGoDeepLink(launch.url);
      if (route) onDeepLink?.(route);
    }
    await App.addListener('appUrlOpen', ({ url }) => {
      const route = parseGlamGoDeepLink(url);
      if (route) onDeepLink?.(route);
    });
  } catch {}

  try {
    await Keyboard.addListener('keyboardWillShow', () => {
      document.body.classList.add('keyboard-open');
      const active = document.activeElement;
      if (active && ['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName)) {
        setTimeout(() => {
          try { active.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch {}
        }, 80);
      }
    });
    await Keyboard.addListener('keyboardWillHide', () => {
      document.body.classList.remove('keyboard-open');
    });
  } catch {}
}
