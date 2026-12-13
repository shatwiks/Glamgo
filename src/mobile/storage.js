import { Capacitor } from '@capacitor/core';
import { SecureStorage } from '@aparajita/capacitor-secure-storage';

const TOKEN_KEY = 'glamgo_token';
const REFRESH_KEY = 'glamgo_refresh_token';
const STORAGE_PREFIX = 'glamgo_';

const memoryTokens = {
  access: null,
  refresh: null,
};

let initialized = false;
let initPromise = null;

export function isNativeApp() {
  try {
    return typeof window !== 'undefined' && Boolean(Capacitor?.isNativePlatform?.());
  } catch {
    return false;
  }
}

export function getNativePlatform() {
  try {
    return Capacitor?.getPlatform?.() || 'web';
  } catch {
    return 'web';
  }
}

function writeQueue(fn) {
  fn().catch(err => {
    console.warn('[GlamGo Mobile Storage] Sync warning:', err?.message || err);
  });
}

export async function initSecureTokenStorage() {
  if (initialized) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    if (!isNativeApp()) {
      try {
        memoryTokens.access = localStorage.getItem(TOKEN_KEY) || null;
        memoryTokens.refresh = localStorage.getItem(REFRESH_KEY) || null;
      } catch {}
      initialized = true;
      return;
    }

    try {
      await SecureStorage.setSynchronize(false);
      await SecureStorage.setKeyPrefix(STORAGE_PREFIX);
      let access = await SecureStorage.getItem(TOKEN_KEY);
      let refresh = await SecureStorage.getItem(REFRESH_KEY);

      // One-time safe migration from legacy localStorage to hardware-backed Keystore/Keychain
      try {
        const legacyAccess = localStorage.getItem(TOKEN_KEY);
        const legacyRefresh = localStorage.getItem(REFRESH_KEY);
        if (!access && legacyAccess) {
          access = legacyAccess;
          await SecureStorage.setItem(TOKEN_KEY, legacyAccess);
        }
        if (!refresh && legacyRefresh) {
          refresh = legacyRefresh;
          await SecureStorage.setItem(REFRESH_KEY, legacyRefresh);
        }
        if (legacyAccess) localStorage.removeItem(TOKEN_KEY);
        if (legacyRefresh) localStorage.removeItem(REFRESH_KEY);
      } catch {}

      memoryTokens.access = access || null;
      memoryTokens.refresh = refresh || null;
    } catch (err) {
      console.warn('[GlamGo Mobile Storage] Falling back safely:', err?.message || err);
      try {
        memoryTokens.access = localStorage.getItem(TOKEN_KEY) || null;
        memoryTokens.refresh = localStorage.getItem(REFRESH_KEY) || null;
      } catch {}
    } finally {
      initialized = true;
    }
  })();

  return initPromise;
}

export const secureTokenStorage = {
  get: () => {
    if (!isNativeApp()) {
      try {
        return localStorage.getItem(TOKEN_KEY);
      } catch {
        return memoryTokens.access;
      }
    }
    return memoryTokens.access;
  },
  set: (token) => {
    const val = token ? String(token) : null;
    memoryTokens.access = val;
    if (!isNativeApp()) {
      try {
        if (val) localStorage.setItem(TOKEN_KEY, val);
        else localStorage.removeItem(TOKEN_KEY);
      } catch {}
      return;
    }
    writeQueue(async () => {
      if (val) await SecureStorage.setItem(TOKEN_KEY, val);
      else await SecureStorage.removeItem(TOKEN_KEY);
    });
  },
  remove: () => {
    memoryTokens.access = null;
    try { localStorage.removeItem(TOKEN_KEY); } catch {}
    if (isNativeApp()) {
      writeQueue(async () => { await SecureStorage.removeItem(TOKEN_KEY); });
    }
  },
  getRefresh: () => {
    if (!isNativeApp()) {
      try {
        return localStorage.getItem(REFRESH_KEY);
      } catch {
        return memoryTokens.refresh;
      }
    }
    return memoryTokens.refresh;
  },
  setRefresh: (token) => {
    const val = token ? String(token) : null;
    memoryTokens.refresh = val;
    if (!isNativeApp()) {
      try {
        if (val) localStorage.setItem(REFRESH_KEY, val);
        else localStorage.removeItem(REFRESH_KEY);
      } catch {}
      return;
    }
    writeQueue(async () => {
      if (val) await SecureStorage.setItem(REFRESH_KEY, val);
      else await SecureStorage.removeItem(REFRESH_KEY);
    });
  },
  removeRefresh: () => {
    memoryTokens.refresh = null;
    try { localStorage.removeItem(REFRESH_KEY); } catch {}
    if (isNativeApp()) {
      writeQueue(async () => { await SecureStorage.removeItem(REFRESH_KEY); });
    }
  },
};
