import { Geolocation } from '@capacitor/geolocation';
import { isNativeApp } from './storage.js';

export async function detectDeviceCoordinates({
  highAccuracy = true,
  timeout = 10000,
  maximumAge = 300000,
  promptIfNeeded = true,
} = {}) {
  if (isNativeApp()) {
    try {
      let perm = await Geolocation.checkPermissions();
      let locState = perm?.location || perm?.coarseLocation || 'prompt';

      if (locState !== 'granted') {
        if (!promptIfNeeded) {
          return {
            status: locState === 'denied' ? 'permanently_denied' : 'denied',
            message: 'Location permission not yet granted.',
          };
        }
        perm = await Geolocation.requestPermissions({ permissions: ['location'] });
        locState = perm?.location || perm?.coarseLocation || 'denied';
        if (locState !== 'granted') {
          return {
            status: 'permanently_denied',
            message: 'Location access is off for GlamGo. Choose your city manually or enable Location in device Settings.',
          };
        }
      }

      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: Boolean(highAccuracy),
        timeout,
        maximumAge,
      });
      return {
        status: 'granted',
        coords: [pos.coords.latitude, pos.coords.longitude],
      };
    } catch (err) {
      const msg = String(err?.message || '').toLowerCase();
      if (msg.includes('denied') || msg.includes('permission')) {
        return {
          status: 'permanently_denied',
          message: 'Location access is disabled. Enable Location in device Settings or pick your city manually.',
        };
      }
      return {
        status: 'error',
        message: 'Unable to detect GPS location right now — choose your city in Location.',
      };
    }
  }

  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return {
      status: 'unavailable',
      message: 'Live location is not supported in this browser.',
    };
  }

  return await new Promise(resolve => {
    navigator.geolocation.getCurrentPosition(
      pos => resolve({ status: 'granted', coords: [pos.coords.latitude, pos.coords.longitude] }),
      err => {
        if (err?.code === 1) {
          resolve({
            status: 'denied',
            message: 'Live location blocked in browser settings — choose your city in Location.',
          });
        } else {
          resolve({
            status: 'error',
            message: 'Unable to detect live GPS right now — choose your city in Location.',
          });
        }
      },
      { enableHighAccuracy: Boolean(highAccuracy), timeout, maximumAge }
    );
  });
}
