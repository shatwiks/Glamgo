// Pure platform helpers (zero native imports so Node unit tests can import directly)

export const DEFAULT_PRODUCTION_API_URL = 'https://glamgo-backend-lqn6.onrender.com/api/v1';

export const ALLOWED_DEEP_LINK_HOSTS = new Set([
  'glamgo-um5p.vercel.app',
  'glamgo-ricoz.vercel.app',
  'glamgo.in',
  'www.glamgo.in',
]);

export function resolveMobileApiBase({
  hostname = '',
  protocol = 'https:',
  windowApiUrl = '',
  envApiUrl = '',
  isNative = false,
} = {}) {
  const host = String(hostname || '').toLowerCase();
  const proto = String(protocol || '').toLowerCase();
  const nativeOrigin = Boolean(
    isNative ||
    proto === 'capacitor:' ||
    proto === 'ionic:' ||
    proto === 'file:' ||
    (proto === 'https:' && host === 'localhost')
  );

  if (!nativeOrigin && host.endsWith('vercel.app')) {
    return '/api/v1';
  }
  if (windowApiUrl) {
    return windowApiUrl;
  }
  if (envApiUrl) {
    if (envApiUrl.includes('glamgo-backend.onrender.com') && !envApiUrl.includes('glamgo-backend-lqn6.onrender.com')) {
      return DEFAULT_PRODUCTION_API_URL;
    }
    return envApiUrl;
  }
  if (nativeOrigin) {
    return DEFAULT_PRODUCTION_API_URL;
  }
  return '/api/v1';
}

export function parseGlamGoDeepLink(rawUrl) {
  const input = String(rawUrl || '').trim();
  if (!input) return null;

  let parsed;
  try {
    parsed = new URL(input);
  } catch {
    return null;
  }

  const proto = parsed.protocol.toLowerCase();
  const host = parsed.hostname.toLowerCase();
  const isCustomScheme = proto === 'glamgo:';
  const isAllowedHttps = proto === 'https:' && ALLOWED_DEEP_LINK_HOSTS.has(host);

  if (!isCustomScheme && !isAllowedHttps) {
    return null;
  }

  // Handle glamgo://product/p1 (where 'product' becomes hostname in custom URLs)
  let path = parsed.pathname || '/';
  if (isCustomScheme && host) {
    path = '/' + host + (path === '/' ? '' : path);
  }
  const hash = parsed.hash || '';

  const prodMatch = hash.match(/^#product\/([^/?#]+)$/) || path.match(/^\/product\/([^/?#]+)\/?$/);
  if (prodMatch) {
    return { view: 'product-detail', productId: decodeURIComponent(prodMatch[1]) };
  }

  const salonMatch = hash.match(/^#salon\/([^/?#]+)$/) || path.match(/^\/salon\/([^/?#]+)\/?$/);
  if (salonMatch) {
    return { view: 'salon-detail', salonId: decodeURIComponent(salonMatch[1]) };
  }

  const svcMatch = hash.match(/^#service\/([^/?#]+)$/) || path.match(/^\/service\/([^/?#]+)\/?$/);
  if (svcMatch) {
    return { view: 'service-detail', serviceId: decodeURIComponent(svcMatch[1]) };
  }

  if (hash === '#salons' || path === '/salons') return { view: 'landing', experience: 'salon' };
  if (hash === '#shop' || path === '/shop') return { view: 'landing', experience: 'shop' };
  if (hash === '#home' || hash === '#services' || path === '/home' || path === '/services') {
    return { view: 'landing', experience: 'home' };
  }
  if (hash === '#onboarding' || path === '/onboarding') return { view: 'onboarding' };
  if (hash === '#partner' || hash === '#partners' || path === '/partner' || path === '/partners') {
    return { view: 'partner' };
  }
  if (hash === '#salon') return { view: 'partner', partnerRole: 'Salon Owner' };

  return { view: 'landing' };
}

export function sanitizeExternalHttpUrl(rawUrl, allowCustomSchemes = false) {
  const s = String(rawUrl || '').trim();
  if (!s) return '';
  try {
    const u = new URL(s);
    const proto = u.protocol.toLowerCase();
    if (proto === 'https:' || proto === 'http:') return u.href;
    if (allowCustomSchemes && (proto === 'tel:' || proto === 'mailto:' || proto === 'geo:')) {
      return u.href;
    }
    return '';
  } catch {
    return '';
  }
}

export function resolveBackNavigationStep({
  aiChatOpen = false,
  publicMenu = false,
  filterDrawerOpen = false,
  mobileMenu = false,
  menu = false,
  appDownloadModal = false,
  modal = null,
  checkoutBusy = false,
  bookingBusy = false,
  view = 'landing',
} = {}) {
  if (checkoutBusy || bookingBusy) return { action: 'block_busy' };
  if (aiChatOpen) return { action: 'close_ai_chat' };
  if (publicMenu) return { action: 'close_public_menu' };
  if (filterDrawerOpen) return { action: 'close_filter_drawer' };
  if (mobileMenu) return { action: 'close_mobile_menu' };
  if (menu) return { action: 'close_menu' };
  if (appDownloadModal) return { action: 'close_app_download' };
  if (modal) return { action: 'close_modal' };
  if (view === 'checkout') return { action: 'go_view', view: 'cart' };
  if (['service-detail', 'salon-detail', 'product-detail', 'cart', 'tracking', 'booking-success', 'order-success', 'account', 'partner', 'admin', 'auth'].includes(view)) {
    return { action: 'go_view', view: 'landing' };
  }
  return { action: 'exit_confirm' };
}
