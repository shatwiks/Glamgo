import { isNativeApp } from '../mobile/storage.js';
import { sanitizeExternalHttpUrl } from '../mobile/helpers.js';

const BANNER_STORAGE_KEY = 'glamgo_app_banner_dismissed';
export const DEFAULT_APP_DOWNLOAD_PAGE = 'https://glamgo-4c1a4.web.app/';
const DEFAULT_ANDROID_APK_URL =
  'https://xjtq9walqwqyxlfn.public.blob.vercel-storage.com/GlamGo-RN.apk?download=1';

// Genuine scannable QR code (25x25 + 2-module quiet zone) for https://glamgo-4c1a4.web.app/
const DOWNLOAD_PAGE_QR_PATH =
  'M2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM5 2h1v1h-1zM6 2h1v1h-1zM7 2h1v1h-1zM8 2h1v1h-1zM10 2h1v1h-1zM12 2h1v1h-1zM13 2h1v1h-1zM14 2h1v1h-1zM15 2h1v1h-1zM18 2h1v1h-1zM20 2h1v1h-1zM21 2h1v1h-1zM22 2h1v1h-1zM23 2h1v1h-1zM24 2h1v1h-1zM25 2h1v1h-1zM26 2h1v1h-1z' +
  'M2 3h1v1h-1zM8 3h1v1h-1zM11 3h1v1h-1zM12 3h1v1h-1zM15 3h1v1h-1zM16 3h1v1h-1zM18 3h1v1h-1zM20 3h1v1h-1zM26 3h1v1h-1z' +
  'M2 4h1v1h-1zM4 4h1v1h-1zM5 4h1v1h-1zM6 4h1v1h-1zM8 4h1v1h-1zM12 4h1v1h-1zM13 4h1v1h-1zM15 4h1v1h-1zM16 4h1v1h-1zM18 4h1v1h-1zM20 4h1v1h-1zM22 4h1v1h-1zM23 4h1v1h-1zM24 4h1v1h-1zM26 4h1v1h-1z' +
  'M2 5h1v1h-1zM4 5h1v1h-1zM5 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM13 5h1v1h-1zM14 5h1v1h-1zM15 5h1v1h-1zM18 5h1v1h-1zM20 5h1v1h-1zM22 5h1v1h-1zM23 5h1v1h-1zM24 5h1v1h-1zM26 5h1v1h-1z' +
  'M2 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM8 6h1v1h-1zM11 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM23 6h1v1h-1zM24 6h1v1h-1zM26 6h1v1h-1z' +
  'M2 7h1v1h-1zM8 7h1v1h-1zM12 7h1v1h-1zM13 7h1v1h-1zM14 7h1v1h-1zM18 7h1v1h-1zM20 7h1v1h-1zM26 7h1v1h-1z' +
  'M2 8h1v1h-1zM3 8h1v1h-1zM4 8h1v1h-1zM5 8h1v1h-1zM6 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1zM10 8h1v1h-1zM12 8h1v1h-1zM14 8h1v1h-1zM16 8h1v1h-1zM18 8h1v1h-1zM20 8h1v1h-1zM21 8h1v1h-1zM22 8h1v1h-1zM23 8h1v1h-1zM24 8h1v1h-1zM25 8h1v1h-1zM26 8h1v1h-1z' +
  'M10 9h1v1h-1zM12 9h1v1h-1zM14 9h1v1h-1zM15 9h1v1h-1zM18 9h1v1h-1z' +
  'M2 10h1v1h-1zM3 10h1v1h-1zM5 10h1v1h-1zM6 10h1v1h-1zM8 10h1v1h-1zM11 10h1v1h-1zM12 10h1v1h-1zM17 10h1v1h-1zM20 10h1v1h-1zM26 10h1v1h-1z' +
  'M3 11h1v1h-1zM4 11h1v1h-1zM6 11h1v1h-1zM11 11h1v1h-1zM13 11h1v1h-1zM17 11h1v1h-1zM18 11h1v1h-1zM21 11h1v1h-1zM22 11h1v1h-1zM23 11h1v1h-1zM24 11h1v1h-1zM25 11h1v1h-1z' +
  'M4 12h1v1h-1zM5 12h1v1h-1zM6 12h1v1h-1zM8 12h1v1h-1zM10 12h1v1h-1zM12 12h1v1h-1zM13 12h1v1h-1zM14 12h1v1h-1zM17 12h1v1h-1zM18 12h1v1h-1zM21 12h1v1h-1zM23 12h1v1h-1zM26 12h1v1h-1z' +
  'M2 13h1v1h-1zM3 13h1v1h-1zM5 13h1v1h-1zM7 13h1v1h-1zM10 13h1v1h-1zM11 13h1v1h-1zM12 13h1v1h-1zM13 13h1v1h-1zM14 13h1v1h-1zM19 13h1v1h-1zM20 13h1v1h-1zM21 13h1v1h-1zM23 13h1v1h-1zM24 13h1v1h-1zM25 13h1v1h-1zM26 13h1v1h-1z' +
  'M5 14h1v1h-1zM6 14h1v1h-1zM8 14h1v1h-1zM9 14h1v1h-1zM10 14h1v1h-1zM11 14h1v1h-1zM13 14h1v1h-1zM16 14h1v1h-1zM18 14h1v1h-1zM20 14h1v1h-1zM21 14h1v1h-1zM26 14h1v1h-1z' +
  'M2 15h1v1h-1zM3 15h1v1h-1zM4 15h1v1h-1zM5 15h1v1h-1zM6 15h1v1h-1zM7 15h1v1h-1zM13 15h1v1h-1zM16 15h1v1h-1zM17 15h1v1h-1zM22 15h1v1h-1zM25 15h1v1h-1z' +
  'M2 16h1v1h-1zM3 16h1v1h-1zM5 16h1v1h-1zM6 16h1v1h-1zM8 16h1v1h-1zM9 16h1v1h-1zM11 16h1v1h-1zM12 16h1v1h-1zM16 16h1v1h-1zM17 16h1v1h-1zM20 16h1v1h-1zM22 16h1v1h-1zM23 16h1v1h-1zM24 16h1v1h-1zM25 16h1v1h-1zM26 16h1v1h-1z' +
  'M2 17h1v1h-1zM4 17h1v1h-1zM5 17h1v1h-1zM6 17h1v1h-1zM9 17h1v1h-1zM10 17h1v1h-1zM12 17h1v1h-1zM14 17h1v1h-1zM16 17h1v1h-1zM17 17h1v1h-1zM19 17h1v1h-1zM20 17h1v1h-1zM21 17h1v1h-1zM23 17h1v1h-1zM24 17h1v1h-1zM26 17h1v1h-1z' +
  'M2 18h1v1h-1zM5 18h1v1h-1zM6 18h1v1h-1zM8 18h1v1h-1zM9 18h1v1h-1zM12 18h1v1h-1zM13 18h1v1h-1zM14 18h1v1h-1zM15 18h1v1h-1zM18 18h1v1h-1zM19 18h1v1h-1zM20 18h1v1h-1zM21 18h1v1h-1zM22 18h1v1h-1zM24 18h1v1h-1zM25 18h1v1h-1z' +
  'M10 19h1v1h-1zM16 19h1v1h-1zM18 19h1v1h-1zM22 19h1v1h-1zM24 19h1v1h-1zM25 19h1v1h-1z' +
  'M2 20h1v1h-1zM3 20h1v1h-1zM4 20h1v1h-1zM5 20h1v1h-1zM6 20h1v1h-1zM7 20h1v1h-1zM8 20h1v1h-1zM12 20h1v1h-1zM13 20h1v1h-1zM14 20h1v1h-1zM18 20h1v1h-1zM20 20h1v1h-1zM22 20h1v1h-1zM26 20h1v1h-1z' +
  'M2 21h1v1h-1zM8 21h1v1h-1zM11 21h1v1h-1zM12 21h1v1h-1zM13 21h1v1h-1zM15 21h1v1h-1zM17 21h1v1h-1zM18 21h1v1h-1zM22 21h1v1h-1zM25 21h1v1h-1zM26 21h1v1h-1z' +
  'M2 22h1v1h-1zM4 22h1v1h-1zM5 22h1v1h-1zM6 22h1v1h-1zM8 22h1v1h-1zM10 22h1v1h-1zM12 22h1v1h-1zM13 22h1v1h-1zM14 22h1v1h-1zM16 22h1v1h-1zM17 22h1v1h-1zM18 22h1v1h-1zM19 22h1v1h-1zM20 22h1v1h-1zM21 22h1v1h-1zM22 22h1v1h-1zM25 22h1v1h-1z' +
  'M2 23h1v1h-1zM4 23h1v1h-1zM5 23h1v1h-1zM6 23h1v1h-1zM8 23h1v1h-1zM10 23h1v1h-1zM11 23h1v1h-1zM13 23h1v1h-1zM14 23h1v1h-1zM16 23h1v1h-1zM17 23h1v1h-1zM19 23h1v1h-1zM20 23h1v1h-1zM25 23h1v1h-1zM26 23h1v1h-1z' +
  'M2 24h1v1h-1zM4 24h1v1h-1zM5 24h1v1h-1zM6 24h1v1h-1zM8 24h1v1h-1zM12 24h1v1h-1zM13 24h1v1h-1zM14 24h1v1h-1zM19 24h1v1h-1zM22 24h1v1h-1zM23 24h1v1h-1zM24 24h1v1h-1zM25 24h1v1h-1zM26 24h1v1h-1z' +
  'M2 25h1v1h-1zM8 25h1v1h-1zM10 25h1v1h-1zM12 25h1v1h-1zM14 25h1v1h-1zM16 25h1v1h-1zM21 25h1v1h-1zM22 25h1v1h-1zM24 25h1v1h-1zM25 25h1v1h-1zM26 25h1v1h-1z' +
  'M2 26h1v1h-1zM3 26h1v1h-1zM4 26h1v1h-1zM5 26h1v1h-1zM6 26h1v1h-1zM7 26h1v1h-1zM8 26h1v1h-1zM10 26h1v1h-1zM11 26h1v1h-1zM12 26h1v1h-1zM13 26h1v1h-1zM14 26h1v1h-1zM18 26h1v1h-1zM20 26h1v1h-1zM23 26h1v1h-1zM26 26h1v1h-1z';

function getConfiguredAppUrls() {
  const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {};
  return {
    downloadPageUrl: sanitizeExternalHttpUrl(env.VITE_APP_DOWNLOAD_PAGE_URL || DEFAULT_APP_DOWNLOAD_PAGE),
    androidApkUrl: sanitizeExternalHttpUrl(env.VITE_ANDROID_APK_URL || DEFAULT_ANDROID_APK_URL),
    playStoreUrl: sanitizeExternalHttpUrl(env.VITE_PLAY_STORE_URL || ''),
    iosStoreUrl: sanitizeExternalHttpUrl(env.VITE_IOS_APP_URL || ''),
  };
}

export function isAppBannerDismissed() {
  try {
    return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(BANNER_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function dismissAppBanner() {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(BANNER_STORAGE_KEY, 'true');
    }
  } catch {
    // Ignore storage restriction errors in private contexts
  }
}

export function renderAppDownloadBanner(dismissed) {
  if (dismissed || isAppBannerDismissed() || isNativeApp()) return '';
  return (
    '<div class="app-download-banner" role="region" aria-label="Download the GlamGo App">' +
      '<div class="app-banner-inner">' +
        '<div class="app-banner-copy">' +
          '<img class="app-banner-icon-img" src="./favicon.svg" alt="" width="28" height="28" aria-hidden="true">' +
          '<span class="app-banner-text">Download the GlamGo App for exclusive deals &amp; faster booking</span>' +
        '</div>' +
        '<div class="app-banner-actions">' +
          '<button type="button" class="app-banner-cta" data-action="app-download-open">Get App</button>' +
          '<button type="button" class="app-banner-close" data-action="app-download-dismiss" aria-label="Dismiss app download banner">×</button>' +
        '</div>' +
      '</div>' +
    '</div>'
  );
}

export function renderAppDownloadModal({ open, statusMsg, errorMsg, esc }) {
  if (!open || isNativeApp()) return '';
  const { downloadPageUrl, androidApkUrl, playStoreUrl, iosStoreUrl } = getConfiguredAppUrls();
  const androidHref = playStoreUrl || androidApkUrl || downloadPageUrl;
  const waText = encodeURIComponent(
    'Download GlamGo for Android: ' + (downloadPageUrl || DEFAULT_APP_DOWNLOAD_PAGE) +
    '\nOr use GlamGo on iPhone / Web: https://glamgo-um5p.vercel.app/'
  );
  const waHref = 'https://wa.me/?text=' + waText;

  const iosAction = iosStoreUrl
    ? ' href="' + esc(iosStoreUrl) + '" target="_blank" rel="noopener noreferrer"'
    : ' href="#app-ios" data-action="app-store-click" data-id="iOS"';

  return (
    '<div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="app-download-title">' +
      '<div class="modal app-download-modal">' +
        '<button type="button" class="modal-close" data-action="app-download-close" aria-label="Close app download modal">×</button>' +
        '<p class="eyebrow">GLAMGO MOBILE APP</p>' +
        '<h2 id="app-download-title">Beauty &amp; grooming, faster in your pocket.</h2>' +
        '<p class="app-modal-sub">Book verified at-home specialists, explore curated salons, and track orders with instant push updates.</p>' +
        '<div class="app-modal-grid">' +
          '<div class="app-modal-main">' +
            '<div class="app-store-row">' +
              '<a class="app-store-btn" href="' + esc(androidHref) + '" target="_blank" rel="noopener noreferrer">' +
                '<small>' + (playStoreUrl ? 'GET IT ON' : 'DIRECT ANDROID APK') + '</small><strong>' + (playStoreUrl ? 'Google Play' : 'Download for Android') + '</strong>' +
              '</a>' +
              '<a class="app-store-btn is-secondary"' + iosAction + '>' +
                '<small>' + (iosStoreUrl ? 'Download on the' : 'IPHONE / IOS') + '</small><strong>' + (iosStoreUrl ? 'App Store' : 'Install on iPhone') + '</strong>' +
              '</a>' +
            '</div>' +
            '<div class="app-share-box">' +
              '<span class="app-share-label">Share Download Link</span>' +
              '<div class="app-share-actions">' +
                '<a class="btn btn-primary btn-sm" href="' + esc(waHref) + '" target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>' +
                '<button type="button" class="btn btn-outline btn-sm" data-action="app-copy-link">Copy App Link</button>' +
                '<a class="btn btn-outline btn-sm" href="' + esc(downloadPageUrl || DEFAULT_APP_DOWNLOAD_PAGE) + '" target="_blank" rel="noopener noreferrer">Open Download Page</a>' +
              '</div>' +
              (errorMsg ? '<p class="app-share-feedback is-error" role="alert">' + esc(errorMsg) + '</p>' : '') +
              (statusMsg ? '<p class="app-share-feedback is-ok" role="status">' + esc(statusMsg) + '</p>' : '') +
            '</div>' +
          '</div>' +
          '<div class="app-qr-card" aria-label="QR code for GlamGo Android download page">' +
            '<div class="app-qr-svg" aria-hidden="true">' +
              '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 29 29" width="112" height="112" shape-rendering="crispEdges">' +
                '<rect width="100%" height="100%" fill="#FFFFFF"/>' +
                '<path fill="#1E1C1A" d="' + DOWNLOAD_PAGE_QR_PATH + '"/>' +
              '</svg>' +
            '</div>' +
            '<span>Scan for Android APK</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>'
  );
}
