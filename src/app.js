import { publicLanding } from './public-landing.js';
import {
  isAppBannerDismissed,
  dismissAppBanner,
  renderAppDownloadBanner,
  renderAppDownloadModal
} from './components/appDownload.js';
import {
  parseGlamGoDeepLink,
  resolveBackNavigationStep,
} from './mobile/helpers.js';
import {
  isNativeApp,
  initSecureTokenStorage,
} from './mobile/storage.js';
import { detectDeviceCoordinates } from './mobile/location.js';
import {
  supportsNativeRazorpay,
  openNativeRazorpayCheckout,
} from './mobile/payments.js';
import {
  hideNativeSplash,
  syncNativeStatusBar,
  openExternalUrl,
  initNativeShell,
} from './mobile/native.js';
import {
  isStitchMobileMode,
  renderStitchSplash,
  renderStitchTopBar,
  renderStitchBottomNav,
  renderStitchOnboarding,
  renderStitchHomeFeed,
  renderStitchExplore,
  renderStitchBeautyStore,
  renderStitchBookingsOverview,
  renderStitchProfileHub,
} from './mobile/stitchViews.js';
import {
  renderStitchAuth,
  renderStitchServiceDetail,
  renderStitchSalonDetail,
  renderStitchProductDetail,
  renderStitchCart,
  renderStitchCheckout,
  renderStitchConfirmation,
  renderStitchTracking,
  renderStitchWishlist,
  renderStitchNotifications,
  renderStitchAddresses,
  renderStitchWalletRewards,
  renderStitchAiConcierge,
} from './mobile/stitchScreens.js';
import {
  tokenStorage,
  apiLogin,
  apiRegister,
  apiGetMe,
  apiRequestPasswordReset,
  apiConfirmPasswordReset,
  apiRequestEmailOtp,
  apiVerifyEmailOtp,
  apiGetWhatsAppLoginConfig,
  apiStartWhatsAppLogin,
  apiPollWhatsAppLoginStatus,
  apiGetServices,
  apiGetProfessionals,
  apiGetCatalogSalons,
  apiGetSalons,
  apiGetProducts,
  apiUpdateProfile,
  apiGetAddresses,
  apiAddAddress,
  apiDeleteAddress,
  apiGetNotifications,
  apiMarkAllNotificationsRead,
  apiSendTelemetryEvent,
  apiGetMyRewards,
  apiRedeemRewardCode,
  apiCreateBooking,
  apiGetMyBookings,
  apiUpdateBookingStatus,
  apiRescheduleBooking,
  apiVerifyBookingArrivalOtp,
  apiValidateCoupon,
  apiCreateOrder,
  apiGetMyOrders,
  apiCancelOrder,
  apiGetPartnerOverview,
  apiGetPartnerDrafts,
  apiCreatePartnerDraft,
  apiApplyForPartner,
  apiUploadPartnerFile,
  apiFetchPartnerUploadBlob,
  apiGetProfessionalProfile,
  apiUpdateProfessionalProfile,
  apiGetProfessionalServices,
  apiAssignProfessionalService,
  apiUnlinkProfessionalService,
  apiCreateProfessionalCustomService,
  apiUpdateProfessionalCustomService,
  apiGetProfessionalBookings,
  apiUpdateProfessionalBookingStatus,
  apiGetSalonProfile,
  apiUpdateSalonProfile,
  apiGetSalonServices,
  apiCreateSalonService,
  apiUpdateSalonService,
  apiDeleteSalonService,
  apiGetSalonStaff,
  apiAddSalonStaff,
  apiDeleteSalonStaff,
  apiGetSalonBookings,
  apiUpdateSalonBookingStatus,
  apiGetSellerProducts,
  apiCreateSellerProduct,
  apiUpdateSellerProduct,
  apiUpdateSellerStock,
  apiAddSellerVariant,
  apiGetSellerOrders,
  apiUpdateSellerOrderStatus,
  apiGetPartnerFinancials,
  apiGetAvailability,
  apiToggleAvailability,
  apiGetAdminStats,
  apiGetAdminUsers,
  apiToggleUserStatus,
  apiUpdateUserRole,
  apiGetAdminDrafts,
  apiApprovePartnerDraft,
  apiRejectPartnerDraft,
  apiGetAuditLogs,
  apiGetAdminBookings,
  apiGetAdminOrders,
  apiGetAdminCatalog,
  apiUpdateCatalogAudience,
  apiDeleteCatalogItem,
  apiAdminCancelBooking,
  apiAdminCancelOrder,
  apiGetAdminPushStats,
  apiSendAdminBroadcast,
  apiGetAdminTelemetrySummary,
  apiGetAdminGovernance,
  apiDeleteMyAccount,
  apiSubmitSupportInquiry,
  apiGetMySupportInquiries,
  apiGetPublicCms,
  apiAdminDeleteUser,
  apiAdminGetDeletedUsers,
  apiAdminExportUsersCsv,
  apiAdminGetAnalytics,
  apiAdminGetBroadcastHistory,
  apiAdminGetCoupons,
  apiAdminCreateCoupon,
  apiAdminUpdateCoupon,
  apiAdminDeleteCoupon,
  apiAdminGetPayouts,
  apiAdminMaturePayouts,
  apiAdminDisbursePayout,
  apiAdminGetInquiries,
  apiAdminUpdateInquiry,
  apiAdminGetCms,
  apiAdminUpdateCms,
  apiCreatePaymentOrder,
  apiVerifyPayment,
  apiCreateReview,
  apiGetReviews,
  apiGetMyReviews,
  apiGetProductOffers,
  apiReserveInventory,
  apiMultiVendorCheckout,
  apiGetSellerListings,
  apiCreateSellerListing,
  apiUpdateSellerListing,
  apiGetSellerSuborders,
  apiGetSellerSuborderDetail,
  apiPackSellerSuborder,
  apiShipSellerSuborder,
  apiDeliverSellerSuborder,
  apiSubmitReturnRequest,
  apiGetSellerReturns,
  apiDecideSellerReturn,
  apiGetSellerMultiVendorFinancials,
  apiConciergeChat
} from './api.js';

const isDemoCatalogue = import.meta.env.VITE_DEMO_CATALOGUE === 'true';
const hasLocalDemo = import.meta.env.DEV && import.meta.env.VITE_LOCAL_DEMO_CATALOGUE === 'true';
const isPreviewId = id => String(id || '').startsWith('demo-');
const HOME_IMG = './assets/home-editorial.webp';
const AUTH_IMG = './assets/auth-editorial.webp';
const SALON_IMG = './assets/salon-editorial.webp';
const SHOP_IMG = './assets/shop-editorial.webp';
const MEN_HOME_IMG = './assets/men-home-editorial.webp';
const MEN_SALON_IMG = './assets/men-salon-editorial.webp';
const MEN_SHOP_IMG = './assets/men-shop-editorial.webp';
const MEN_CATEGORY_IMAGES = { Hair: './assets/men-hair.webp', Skin: './assets/men-skin.webp', Spa: './assets/men-massage.webp', Packages: './assets/men-beard.webp', Beard: './assets/men-beard.webp' };
const MEN_SHOP_CATEGORY_IMAGES = { Skincare: './assets/men-category-skincare.webp', Haircare: './assets/men-category-haircare.webp', 'Beard Care': './assets/men-category-beard.webp', 'Body Care': './assets/men-category-body.webp', Fragrance: './assets/men-category-body.webp', 'Beauty Tools': './assets/men-category-beard.webp' };
const photo = (id, w = 900) => 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&w=' + w + '&q=85';

let leafletMod = null;
let leafletLoadPromise = null;
function loadLeaflet() {
  if (leafletMod) return Promise.resolve(leafletMod);
  if (leafletLoadPromise) return leafletLoadPromise;
  leafletLoadPromise = Promise.all([
    import('leaflet'),
    import('leaflet/dist/leaflet.css')
  ]).then(([lMod]) => {
    leafletMod = lMod.default || lMod;
    return leafletMod;
  }).catch(err => {
    leafletLoadPromise = null;
    console.warn('[GlamGo] Failed to lazy-load Leaflet:', err);
    return null;
  });
  return leafletLoadPromise;
}

const icons = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  bag: '<path d="M4 8h16l-1 13H5L4 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="M5 5 19 19M19 5 5 19"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2l-5-4.9 6.9-1L12 2Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  minus: '<path d="M4 12h16"/>',
  filter: '<line x1="4" y1="8" x2="20" y2="8"/><circle cx="15" cy="8" r="2.2" fill="currentColor"/><line x1="4" y1="16" x2="20" y2="16"/><circle cx="9" cy="16" r="2.2" fill="currentColor"/>',
  eye: '<path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/>',
  eyeOff: '<path d="M9.9 4.2A10.4 10.4 0 0 1 12 4c6.2 0 10 8 10 8a18.5 18.5 0 0 1-3.2 4.3M6.6 6.6A17.7 17.7 0 0 0 2 12s3.8 8 10 8a9.8 9.8 0 0 0 5.4-1.6"/><path d="M14.1 14.1a3 3 0 0 1-4.2-4.2"/><path d="M3 3l18 18"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M7 3v4M17 3v4M3 10h18"/>',
  shield: '<path d="M12 2 4 5v6c0 6 4 9 8 11 4-2 8-5 8-11V5l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
  spark: '<path d="M12 2.7 6.3 8.4a8 8 0 1 0 11.4 0L12 2.7Z"/>',
  home: '<path d="m3 10 9-7 9 7v11H3V10Z"/><path d="M9 21v-7h6v7"/>',
  compass: '<circle cx="12" cy="12" r="9"/><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8"/>',
  salon: '<path d="M4 21V7l8-4 8 4v14H4Z"/><path d="M4 10h16M9 21v-6h6v6"/>',
  grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
  truck: '<path d="M2 6h12v11H2V6ZM14 10h4l3 3v4h-7v-7Z"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  logout: '<path d="M10 3H4v18h6M14 7l5 5-5 5M8 12h11"/>',
  female: '<circle cx="12" cy="8" r="4"/><path d="M12 12v9M9 17h6"/>',
  male: '<circle cx="10" cy="14" r="5"/><path d="m13.5 10.5 5.5-5.5m0 0h-4m4 0v4"/>',
  whatsapp: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"/><path d="M16.5 14.5c-.3-.2-1.6-.8-1.9-.9-.2-.1-.4-.2-.5.1-.2.2-.6.8-.7 1-.1.1-.3.2-.5.1-.3-.2-1.2-.4-2.3-1.4-.8-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.4.1-.2 0-.3 0-.5s-.5-1.3-.7-1.7c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s1 2.5 1.1 2.7c.2.2 2 3.1 4.8 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.3-.6-.5Z"/>',
  sparkle: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/>',
  bot: '<rect width="18" height="12" x="3" y="6" rx="2"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><path d="M12 2v4M2 12h1M21 12h1M7 18v2M17 18v2"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>'
};

const icon = (name, size = 20, extra = '') => '<svg class="icon ' + extra + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (icons[name] || '') + '</svg>';
const money = n => '₹' + Number(n).toLocaleString('en-IN');
const esc = str => String(str ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeHttpUrl = raw => {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  try {
    const u = new URL(s);
    return (u.protocol === 'http:' || u.protocol === 'https:') ? u.href : '';
  } catch {
    return '';
  }
};
if (typeof document !== 'undefined') {
  document.addEventListener('error', e => {
    const t = e.target;
    if (t && t.tagName === 'IMG') t.style.opacity = '0.15';
  }, true);
}

const images = {
  facial: photo('photo-1570172619644-dfd03ed5d881'),
  hair: photo('photo-1562322140-8baeececf3df'),
  nails: photo('photo-1604654894610-df63bc536371'),
  makeup: photo('photo-1522335789203-aabd1fc54bc9'),
  spa: photo('photo-1540555700478-4be289fbecef'),
  salon2: photo('photo-1560066984-138dadb4c035'),
  salon3: photo('photo-1521590832167-7bcbfaa6381f'),
  serum: './assets/serum.webp',
  cream: './assets/moisturiser.webp',
  lipstick: './assets/lipstick.webp',
  haircare: './assets/hair-oil.webp',
  fragrance: './assets/fragrance.webp',
  tools: './assets/brushes.webp'
};

const experiences = [
  {id:'home', eyebrow:'01 / AT-HOME BEAUTY', title:'Beauty, at your doorstep.', desc:'Book professional beauty experts who come directly to your home.', cta:'Explore Home Services', img:HOME_IMG, icon:'home'},
  {id:'salon', eyebrow:'02 / SALON & PARLOUR', title:'Your perfect salon awaits.', desc:'Discover the best salons and parlours around you and book appointments.', cta:'Explore Salons', img:SALON_IMG, icon:'salon'},
  {id:'shop', eyebrow:'03 / BEAUTY SHOPPING', title:'Everything beauty, in one place.', desc:'Discover and shop your favourite beauty and personal care products.', cta:'Explore Beauty Store', img:SHOP_IMG, icon:'bag'}
];

// Never bootstrap public listings from the old cache: it could contain demo rows.
// Keep customer state (cart, bookings, account and preferences) separately intact.
let services = [];
let professionals = [];
let salons = [];
let products = [];

const BOOKING_ADDONS = [
  { id: 'addon-head-massage', name: 'Ayurvedic Head Massage', duration: '15 min', price: 299 },
  { id: 'addon-sheet-mask', name: 'Collagen Peptide Sheet Mask', duration: '15 min', price: 349 },
  { id: 'addon-gel-removal', name: 'Gentle Gel Polish Removal', duration: '15 min', price: 249 },
  { id: 'addon-serum-ampoule', name: 'Vitamin C Glow Ampoule', duration: '10 min', price: 499 }
];

const NEAR_SALON_RADIUS_KM = 8;
const AREA_COORDS = {
  'bandra west': [19.0596, 72.8295],
  'bandra': [19.0596, 72.8295],
  'juhu': [19.1075, 72.8263],
  'khar west': [19.0708, 72.8339],
  'andheri west': [19.1364, 72.8296],
  'powai': [19.1176, 72.9060],
  'mumbai': [19.0760, 72.8777],
  'indiranagar': [12.9784, 77.6408],
  'koramangala': [12.9352, 77.6245],
  'whitefield': [12.9698, 77.7499],
  'hsr layout': [12.9121, 77.6446],
  'yelahanka': [13.1007, 77.5963],
  'bengaluru': [12.9716, 77.5946],
  'bangalore': [12.9716, 77.5946],
  'hauz khas': [28.5494, 77.2001],
  'south delhi': [28.5494, 77.2001],
  'delhi': [28.6139, 77.2090]
};
const INDIAN_STATES_OR_COUNTRY = new Set([
  'india', 'maharashtra', 'karnataka', 'tamil nadu', 'telangana', 'kerala',
  'gujarat', 'rajasthan', 'uttar pradesh', 'west bengal', 'punjab', 'haryana',
  'madhya pradesh', 'bihar', 'odisha', 'goa', 'assam', 'jharkhand', 'uttarakhand',
  'himachal pradesh', 'chhattisgarh', 'andhra pradesh', 'jammu and kashmir'
]);
function normalizeCity(loc = '') {
  const raw = String(loc || '').trim().toLowerCase();
  if (!raw) return 'Mumbai';
  if (raw.includes('bangalore') || raw.includes('bengaluru') || raw.includes('indiranagar') || raw.includes('koramangala') || raw.includes('whitefield') || raw.includes('hsr') || raw.includes('yelahanka')) return 'Bengaluru';
  if (raw.includes('delhi') || raw.includes('hauz khas') || raw.includes('gurgaon') || raw.includes('gurugram') || raw.includes('noida')) return 'Delhi';
  if (raw.includes('mumbai') || raw.includes('bandra') || raw.includes('juhu') || raw.includes('khar') || raw.includes('andheri') || raw.includes('powai')) return 'Mumbai';
  const parts = String(loc)
    .split(',')
    .map(s => s.trim())
    .filter(s => s && !/^\d{5,6}$/.test(s) && !INDIAN_STATES_OR_COUNTRY.has(s.toLowerCase()));
  return parts.length ? parts[parts.length - 1] : 'Mumbai';
}
const currentLocationCity = () => state.locationCity || normalizeCity(state.location);
function resolveUserCoords() {
  if (Array.isArray(state.userCoords) && state.userCoords.length === 2 && Number.isFinite(Number(state.userCoords[0])) && Number.isFinite(Number(state.userCoords[1]))) {
    return [Number(state.userCoords[0]), Number(state.userCoords[1])];
  }
  const text = String(state.location || '').trim().toLowerCase();
  const keys = Object.keys(AREA_COORDS).sort((a, b) => b.length - a.length);
  const direct = keys.find(k => text.includes(k));
  if (direct) return AREA_COORDS[direct];
  return AREA_COORDS[currentLocationCity().toLowerCase()] || null;
}
function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = d => (Number(d) * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function resolveSalonCoords(s) {
  if (Number.isFinite(Number(s?.lat)) && Number.isFinite(Number(s?.lng))) return [Number(s.lat), Number(s.lng)];
  const hay = `${s?.area || ''} ${s?.city || ''}`.toLowerCase();
  const keys = Object.keys(AREA_COORDS).sort((a, b) => b.length - a.length);
  const k = keys.find(x => hay.includes(x));
  return k ? AREA_COORDS[k] : null;
}
function enrichSalonWithDistance(s) {
  const userCoords = resolveUserCoords();
  const salonCoords = resolveSalonCoords(s);
  const km = userCoords && salonCoords
    ? Math.round(haversineKm(userCoords[0], userCoords[1], salonCoords[0], salonCoords[1]) * 10) / 10
    : (s?.distance_km != null && Number.isFinite(Number(s.distance_km)) ? Math.round(Number(s.distance_km) * 10) / 10 : null);
  return { ...s, distanceKm: km, isFar: km == null ? null : km > NEAR_SALON_RADIUS_KM, distanceLabel: km == null ? '' : `${km.toFixed(1)} km away` };
}
function isServiceAvailableInCity(s, city) {
  const c = normalizeCity(city || '').trim().toLowerCase();
  if (!c) return true;
  if (c !== 'bengaluru') return false;
  if (Array.isArray(s?.cities) && s.cities.length) return s.cities.some(x => normalizeCity(x).toLowerCase() === c);
  if (s?.city) return normalizeCity(s.city).toLowerCase() === c;
  return true;
}
function isProAvailableInCity(p, city) {
  const c = normalizeCity(city || '').trim().toLowerCase();
  if (!c) return true;
  if (c !== 'bengaluru') return false;
  if (p?.city) return normalizeCity(p.city).toLowerCase() === c;
  if (p?.area) return normalizeCity(p.area).toLowerCase() === c;
  return true;
}
function nearestKnownCityForCoords(lat, lng) {
  const hubs = [
    { city: 'Mumbai', label: 'Mumbai', coords: AREA_COORDS.mumbai },
    { city: 'Bengaluru', label: 'Bengaluru', coords: AREA_COORDS.bengaluru },
    { city: 'Delhi', label: 'Delhi', coords: AREA_COORDS.delhi }
  ];
  let best = null;
  for (const h of hubs) {
    const d = haversineKm(lat, lng, h.coords[0], h.coords[1]);
    if (d <= 60 && (!best || d < best.dist)) best = { ...h, dist: d };
  }
  return best ? { label: best.label, city: best.city } : null;
}
async function reverseGeocodeCoords(lat, lng) {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10000) });
    if (res.ok) {
      const data = await res.json();
      const addr = data?.address || {};
      const area = addr.suburb || addr.neighbourhood || addr.city_district || addr.road || '';
      const rawCity = addr.city || addr.town || addr.municipality || addr.village || addr.state_district || addr.county || '';
      const city = rawCity ? normalizeCity(rawCity) : '';
      const formatted = [area, city].filter(Boolean).filter((v, i, a) => a.findIndex(x => x.toLowerCase() === v.toLowerCase()) === i).join(', ');
      if (city) return { label: formatted || city, city };
    }
  } catch {}
  return nearestKnownCityForCoords(lat, lng);
}
async function requestLiveLocation({ silent = false } = {}) {
  if (silent) {
    try {
      if (sessionStorage.getItem('glamgo-geo-asked') === '1') return;
      sessionStorage.setItem('glamgo-geo-asked', '1');
    } catch {}
  } else {
    toast('Detecting your live location…');
  }
  const locResult = await detectDeviceCoordinates({
    highAccuracy: !silent,
    timeout: 10000,
    maximumAge: 300000,
    promptIfNeeded: !silent,
  });
  if (locResult?.status === 'granted' && Array.isArray(locResult.coords)) {
    const [lat, lng] = locResult.coords;
    const prevCity = currentLocationCity();
    state.userCoords = [lat, lng];
    const resolved = await reverseGeocodeCoords(lat, lng);
    if (resolved && resolved.city) {
      state.location = resolved.label;
      state.locationCity = resolved.city;
    }
    if (!silent) {
      state.locationManuallySet = true;
      state.locationPrompted = true;
    }
    state.salonDistanceFilter = 'all';
    persist();
    if (!silent || (resolved && resolved.city.toLowerCase() !== prevCity.toLowerCase())) {
      toast('Showing listings for ' + (resolved?.label || state.location));
    }
    void loadCatalogFeeds();
    if (canSafelyBackgroundRender()) render();
    return;
  }
  if (!silent && locResult?.message) {
    toast(locResult.message);
  }
}

let locationDraft = null;
let locationLookupSeq = 0;
let activeLeafletMaps = [];
let activeLocationMap = null;
let activeLocationMarker = null;
function destroyActiveMaps() {
  activeLeafletMaps.forEach(m => {
    try { m.stop(); m.off(); m.remove(); } catch {}
  });
  activeLeafletMaps = [];
  activeLocationMap = null;
  activeLocationMarker = null;
}

function addTileLayerWithFallback(map, L) {
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(map);
}

async function searchLocationSuggestions(query) {
  const q = String(query || '').trim();
  if (q.length < 2) return [];
  const bias = Array.isArray(state.userCoords) ? state.userCoords : [19.076, 72.8777];
  try {
    const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5&lang=en&lat=${encodeURIComponent(bias[0])}&lon=${encodeURIComponent(bias[1])}`);
    if (res.ok) {
      const data = await res.json();
      const features = Array.isArray(data?.features) ? data.features : [];
      const items = features.map(f => {
        const p = f.properties || {};
        const coords = f.geometry?.coordinates || [];
        const name = p.name || p.street || p.district || p.city || '';
        const sub = [p.district, p.city || p.county, p.state, p.country].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(', ');
        const full = sub && !sub.toLowerCase().startsWith(name.toLowerCase()) ? `${name}, ${sub}` : (name || sub);
        return { label: name || sub, sub, full: full || sub, city: (['city', 'town', 'village'].includes(p.type) || (p.osm_key === 'place' && ['city', 'town', 'village'].includes(p.osm_value))) ? name : (p.city || p.town || p.village || p.county || ''), lat: Number(coords[1]), lng: Number(coords[0]) };
      }).filter(x => x.full && Number.isFinite(x.lat) && Number.isFinite(x.lng));
      if (items.length) return items;
    }
  } catch {}
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(q)}`, {
      headers: { Accept: 'application/json' }
    });
    if (res.ok) {
      const rows = await res.json();
      return (Array.isArray(rows) ? rows : []).map(r => {
        const parts = String(r.display_name || '').split(',').map(s => s.trim()).filter(Boolean);
        return {
          label: parts[0] || r.display_name,
          sub: parts.slice(1, 4).join(', '),
          full: parts.slice(0, 3).join(', '),
          city: r.address?.city || r.address?.town || r.address?.village || r.address?.municipality || r.address?.county || '',
          lat: Number(r.lat),
          lng: Number(r.lon)
        };
      }).filter(x => x.full && Number.isFinite(x.lat) && Number.isFinite(x.lng));
    }
  } catch {}
  return [];
}

async function selectLocationCoords(lat, lng) {
  const draft = locationDraft;
  if (!draft) return;
  const seq = ++locationLookupSeq;
  draft.pending = true;
  const save = document.querySelector('#location-form button[type="submit"]');
  if (save) save.disabled = true;
  const result = await reverseGeocodeCoords(lat, lng);
  if (draft !== locationDraft || seq !== locationLookupSeq || state.modal !== 'location') return;
  draft.pending = false;
  if (save) save.disabled = false;
  if (!result) {
    toast('Could not identify that location. Search for an area or try again.');
    const fallbackCoords = draft.coords || resolveSalonCoords({ area: draft.label });
    if (activeLocationMarker && fallbackCoords) activeLocationMarker.setLatLng(fallbackCoords);
    return;
  }
  Object.assign(draft, { label: result.label, city: result.city, coords: [lat, lng] });
  const input = document.getElementById('location-search-input');
  if (input) input.value = result.label;
}

async function mountLocationPickerMap() {
  const locEl = document.getElementById('location-picker-map');
  if (!locEl) return;
  const L = await loadLeaflet();
  if (!L) return;

  const currentLocEl = document.getElementById('location-picker-map');
  if (currentLocEl && !currentLocEl._leaflet_id) {
    const center = Array.isArray(locationDraft?.coords)
      ? locationDraft.coords
      : (resolveSalonCoords({ area: locationDraft?.label || state.location }) || AREA_COORDS.bengaluru);
    const map = L.map(currentLocEl, {
      scrollWheelZoom: false,
      zoomAnimation: false,
      fadeAnimation: false,
      markerZoomAnimation: false
    }).setView(center, 13);
    addTileLayerWithFallback(map, L);
    const pinIcon = L.divIcon({
      className: 'gg-map-pin-wrap',
      html: '<span class="gg-map-pin gg-map-pin-active">Selected</span>',
      iconSize: [74, 28],
      iconAnchor: [37, 14]
    });
    const marker = L.marker(center, { icon: pinIcon }).addTo(map);
    activeLocationMap = map;
    activeLocationMarker = marker;
    map.on('click', ev => {
      const { lat, lng } = ev.latlng;
      marker.setLatLng([lat, lng]);
      void selectLocationCoords(lat, lng);
    });
    activeLeafletMaps.push(map);
    setTimeout(() => { try { map.invalidateSize(); } catch {} }, 100);
  }
}

const homeCategories = ['All','Hair','Skin','Waxing','Threading','Nails','Makeup','Spa','Packages','Beard'];
const shopCategories = ['All','Skincare','Makeup','Haircare','Body Care','Fragrance','Beauty Tools','Beard Care'];
const shopCategoryLabel = c => (c === 'Beauty Tools' ? 'Tools' : c);
const salonCategories = ['All','Hair','Skin','Nails','Makeup','Spa','Beard'];
const roles = ['Professional','Salon Owner','Product Seller'];
const roleSections = {
  Professional:['Overview','Registration','Identity verification','Profile management','Services & pricing','Availability calendar','Booking requests','Upcoming appointments','Booking history','Earnings','Customer reviews'],
  'Salon Owner':['Overview','Registration','Salon profile','Branches','Service catalogue','Staff management','Appointments','Availability','Revenue analytics','Customer reviews'],
  'Product Seller':['Overview','Registration','Marketplace listings','Products','Inventory & stock','Orders & fulfillment','Returns & refunds','Escrow & settlement']
};

const salonAmenityOptions = [
  'Parking',
  'Air Conditioning (AC)',
  'Waiting Area',
  'Wi-Fi',
  'Clean Washroom',
  'Complimentary Refreshments',
  'Private Treatment Room',
  'Wheelchair Accessible',
  'Sanitised Tools & Linens',
  'Valet Parking',
];

function createDefaultSalonRegState(user = null, city = 'Bengaluru') {
  return {
    owner_details: {
      full_name: user?.name || '',
      mobile: user?.phone || '',
      email: user?.email || '',
      govt_id_type: 'Aadhaar',
      govt_id_proof: [],
    },
    business_documents: {
      ownership_certificate: [],
      shop_registration: [],
      gst_certificate: [],
      gst_number: '',
    },
    salon_info: {
      salon_name: '',
      audience: 'unisex',
      logo: null,
      description: '',
      complete_address: '',
      city: city || 'Bengaluru',
      google_maps_location: '',
      contact_number: user?.phone || '',
      working_hours: '10:00 AM - 8:30 PM',
    },
    media: {
      interior_exterior_photos: [],
      reception_service_photos: [],
      walkthrough_video: null,
      walkthrough_video_url: '',
      hygiene_photos: [],
    },
    services_pricing: {
      services: [
        { name: '', category: 'Hair', price: '', duration: '45 min', audience: 'unisex' },
      ],
      packages_offers_discounts: '',
      rate_card_files: [],
    },
    staff_details: {
      staff: [
        { name: '', experience: '', specialization: '', photo: null, certificates: [] },
      ],
    },
    products_equipment: {
      product_brands: '',
      equipment_tools: '',
    },
    facilities: {
      amenities: ['Air Conditioning (AC)', 'Waiting Area'],
      other_amenities: '',
    },
    booking_policies: {
      available_slots: '10:00 AM - 8:00 PM (Hourly slots, Tue-Sun)',
      cancellation_refund_policy: 'Free rescheduling up to 4 hours before slot; full refund for cancellations 6+ hours prior.',
      walkin_availability: 'Appointments & walk-ins subject to chair availability',
    },
    payment_details: {
      bank_name: '',
      account_holder_name: user?.name || '',
      account_number: '',
      ifsc_code: '',
      upi_id: '',
      bank_proof: [],
    },
    uploadingKey: '',
    submitting: false,
  };
}

function ensureSalonRegForm() {
  if (!state.salonRegForm) {
    state.salonRegForm = createDefaultSalonRegState(state.user, currentLocationCity());
  } else if (state.user) {
    const od = state.salonRegForm.owner_details;
    if (!od.full_name && state.user.name) od.full_name = state.user.name;
    if (!od.mobile && state.user.phone) od.mobile = state.user.phone;
    if (!od.email && state.user.email) od.email = state.user.email;
  }
  return state.salonRegForm;
}

function getSalonRegFilesAt(form, bucket, idx = null) {
  if (bucket === 'owner_id_proof') return form.owner_details.govt_id_proof;
  if (bucket === 'ownership_certificate') return form.business_documents.ownership_certificate;
  if (bucket === 'shop_registration') return form.business_documents.shop_registration;
  if (bucket === 'gst_certificate') return form.business_documents.gst_certificate;
  if (bucket === 'salon_logo') return form.salon_info.logo ? [form.salon_info.logo] : [];
  if (bucket === 'interior_exterior_photos') return form.media.interior_exterior_photos;
  if (bucket === 'reception_service_photos') return form.media.reception_service_photos;
  if (bucket === 'hygiene_photos') return form.media.hygiene_photos;
  if (bucket === 'walkthrough_video') return form.media.walkthrough_video ? [form.media.walkthrough_video] : [];
  if (bucket === 'service_menu_doc') return form.services_pricing.rate_card_files;
  if (bucket === 'staff_photo' && idx !== null && form.staff_details.staff[idx]) {
    const ph = form.staff_details.staff[idx].photo;
    return ph ? [ph] : [];
  }
  if (bucket === 'staff_certificate' && idx !== null && form.staff_details.staff[idx]) {
    return form.staff_details.staff[idx].certificates;
  }
  if (bucket === 'bank_proof') return form.payment_details.bank_proof;
  return [];
}

function setSalonRegFilesAt(form, bucket, files, idx = null) {
  if (bucket === 'owner_id_proof') form.owner_details.govt_id_proof = files;
  else if (bucket === 'ownership_certificate') form.business_documents.ownership_certificate = files;
  else if (bucket === 'shop_registration') form.business_documents.shop_registration = files;
  else if (bucket === 'gst_certificate') form.business_documents.gst_certificate = files;
  else if (bucket === 'salon_logo') form.salon_info.logo = files[0] || null;
  else if (bucket === 'interior_exterior_photos') form.media.interior_exterior_photos = files;
  else if (bucket === 'reception_service_photos') form.media.reception_service_photos = files;
  else if (bucket === 'hygiene_photos') form.media.hygiene_photos = files;
  else if (bucket === 'walkthrough_video') form.media.walkthrough_video = files[0] || null;
  else if (bucket === 'service_menu_doc') form.services_pricing.rate_card_files = files;
  else if (bucket === 'staff_photo' && idx !== null && form.staff_details.staff[idx]) {
    form.staff_details.staff[idx].photo = files[0] || null;
  } else if (bucket === 'staff_certificate' && idx !== null && form.staff_details.staff[idx]) {
    form.staff_details.staff[idx].certificates = files;
  } else if (bucket === 'bank_proof') form.payment_details.bank_proof = files;
}

function formatFileSize(bytes) {
  const b = Number(bytes || 0);
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(1)} MB`;
}

function renderUploadedChips(files, bucket, idx = null, readonly = false, formScope = 'salon') {
  const list = Array.isArray(files) ? files.filter(Boolean) : [];
  if (!list.length) return '';
  return '<div class="salon-file-list">' + list.map((f, fIdx) => {
    const isImg = String(f.content_type || '').startsWith('image/');
    const extBadge = String(f.filename || '').split('.').pop()?.toUpperCase() || 'FILE';
    const thumb = isImg && f.url
      ? '<img src="' + esc(f.url) + '" alt="' + esc(f.filename) + '" class="salon-file-thumb">'
      : '<span class="salon-file-badge">' + esc(extBadge.slice(0, 5)) + '</span>';
    return '<div class="salon-file-chip">' +
      thumb +
      '<div class="salon-file-meta"><button type="button" class="salon-file-open" data-action="open-partner-upload" data-id="' + esc(f.id) + '" title="Preview or download ' + esc(f.filename) + '">' + esc(f.filename) + '</button><small>' + esc(formatFileSize(f.size_bytes)) + '</small></div>' +
      (!readonly ? '<button type="button" class="salon-file-remove" data-action="salon-reg-remove-file" data-form-scope="' + esc(formScope) + '" data-bucket="' + esc(bucket) + '" data-idx="' + (idx === null ? '' : idx) + '" data-file-idx="' + fIdx + '" aria-label="Remove ' + esc(f.filename) + '">×</button>' : '') +
    '</div>';
  }).join('') + '</div>';
}

function salonUploadControl({ label, bucket, multiple = false, accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png,.webp', hint = 'Accepted: PDF, DOC, DOCX, JPG, PNG, WEBP', required = false, idx = null, files = [], uploadingKey = '', formScope = 'salon' }) {
  const key = idx === null ? bucket : `${bucket}:${idx}`;
  const isBusy = uploadingKey === key;
  const inputId = formScope + '-up-' + bucket + (idx === null ? '' : '-' + idx);
  return '<div class="salon-upload-box">' +
    '<div class="salon-upload-head"><span>' + esc(label) + (required ? ' <em class="req-star">*</em>' : ' <span class="opt-note">(Optional)</span>') + '</span></div>' +
    '<label class="salon-upload-drop' + (isBusy ? ' is-uploading' : '') + '" for="' + esc(inputId) + '">' +
      '<input id="' + esc(inputId) + '" class="salon-file-input" type="file" ' + (multiple ? 'multiple ' : '') + 'accept="' + esc(accept) + '" data-upload-form="' + esc(formScope) + '" data-upload-bucket="' + esc(bucket) + '" data-upload-idx="' + (idx === null ? '' : idx) + '" data-upload-multiple="' + (multiple ? '1' : '0') + '">' +
      '<strong>' + (isBusy ? 'Uploading file…' : (multiple ? '+ Upload files (PDF / DOC / JPG)' : (files.length ? 'Replace uploaded file' : '+ Choose file (PDF / DOC / JPG)'))) + '</strong>' +
      '<small>' + esc(hint) + '</small>' +
    '</label>' +
    renderUploadedChips(files, bucket, idx, false, formScope) +
  '</div>';
}

function renderSalonOwnerRegistrationForm(form) {
  const f = form;
  const amenitiesSet = new Set(f.facilities.amenities || []);
  const sectionHead = (num, title, subtitle, isOptional = false) =>
    '<div class="salon-sec-head">' +
      '<div><span class="salon-sec-num">SECTION ' + num + '</span><h4>' + esc(title) + '</h4>' + (subtitle ? '<p>' + esc(subtitle) + '</p>' : '') + '</div>' +
      '<span class="salon-sec-pill ' + (isOptional ? 'is-optional' : 'is-required') + '">' + (isOptional ? 'OPTIONAL' : 'REQUIRED') + '</span>' +
    '</div>';

  return '<form id="salon-registration-form" class="salon-reg-form" novalidate>' +
    '<div class="salon-reg-stepper" aria-label="Registration sections summary">' +
      ['1. Owner','2. Business Docs (Optional)','3. Salon Info','4. Photos & Video','5. Services & Pricing','6. Staff','7. Products & Tools','8. Facilities','9. Booking Policies','10. Bank & UPI']
        .map((s, i) => '<span class="salon-step-chip' + (i === 1 ? ' is-optional' : '') + '">' + esc(s) + '</span>').join('') +
    '</div>' +

    '<section class="salon-reg-section">' +
      sectionHead('01', 'Owner Details', 'Primary legal owner contact details and government identity proof.') +
      '<div class="form-grid">' +
        '<label>Full name <em class="req-star">*</em><input data-salon-field="owner_details.full_name" required value="' + esc(f.owner_details.full_name) + '" placeholder="e.g. Meera Deshmukh"></label>' +
        '<label>Mobile number <em class="req-star">*</em><input data-salon-field="owner_details.mobile" required value="' + esc(f.owner_details.mobile) + '" placeholder="+91 98765 43210"></label>' +
        '<label>Email ID <em class="req-star">*</em><input type="email" data-salon-field="owner_details.email" required value="' + esc(f.owner_details.email) + '" placeholder="owner@yoursalon.com"></label>' +
        '<label>Government ID type <em class="req-star">*</em><select data-salon-field="owner_details.govt_id_type">' +
          ['Aadhaar', 'PAN', 'Aadhaar / PAN'].map(t => '<option value="' + esc(t) + '" ' + (f.owner_details.govt_id_type === t ? 'selected' : '') + '>' + esc(t) + '</option>').join('') +
        '</select></label>' +
        '<div style="grid-column:1/-1">' +
          salonUploadControl({
            label: 'Government ID Proof (Aadhaar / PAN)',
            bucket: 'owner_id_proof',
            multiple: true,
            required: true,
            files: f.owner_details.govt_id_proof,
            uploadingKey: f.uploadingKey,
          }) +
        '</div>' +
      '</div>' +
    '</section>' +

    '<section class="salon-reg-section salon-reg-optional-sec">' +
      sectionHead('02', 'Business Documents', 'Provide if available now — you may skip this section and submit later.', true) +
      '<div class="salon-upload-grid">' +
        salonUploadControl({ label: 'Salon ownership certificate', bucket: 'ownership_certificate', multiple: true, required: false, files: f.business_documents.ownership_certificate, uploadingKey: f.uploadingKey }) +
        salonUploadControl({ label: 'Shop registration (Gumasta / Municipal)', bucket: 'shop_registration', multiple: true, required: false, files: f.business_documents.shop_registration, uploadingKey: f.uploadingKey }) +
        salonUploadControl({ label: 'GST certificate (if applicable)', bucket: 'gst_certificate', multiple: true, required: false, files: f.business_documents.gst_certificate, uploadingKey: f.uploadingKey }) +
      '</div>' +
      '<div class="form-grid" style="margin-top:12px">' +
        '<label style="grid-column:1/-1">GSTIN number <span class="opt-note">(Optional)</span><input data-salon-field="business_documents.gst_number" value="' + esc(f.business_documents.gst_number) + '" placeholder="e.g. 29ABCDE1234F1Z5"></label>' +
      '</div>' +
    '</section>' +

    '<section class="salon-reg-section">' +
      sectionHead('03', 'Salon Information', 'Brand identity, complete street address, Maps pin, and operating hours.') +
      '<div class="form-grid">' +
        '<label>Salon / studio name <em class="req-star">*</em><input data-salon-field="salon_info.salon_name" required value="' + esc(f.salon_info.salon_name) + '" placeholder="e.g. L’Atelier Salon & Spa"></label>' +
        '<label>Clientele served <em class="req-star">*</em><select data-salon-field="salon_info.audience">' + audienceOptions(f.salon_info.audience) + '</select></label>' +
        '<label>Reception contact number <em class="req-star">*</em><input data-salon-field="salon_info.contact_number" required value="' + esc(f.salon_info.contact_number) + '" placeholder="+91 80 4123 5678"></label>' +
        '<label>Working hours <em class="req-star">*</em><input data-salon-field="salon_info.working_hours" required value="' + esc(f.salon_info.working_hours) + '" placeholder="e.g. 10:00 AM - 8:30 PM (Tue-Sun)"></label>' +
        '<label>City <em class="req-star">*</em><input data-salon-field="salon_info.city" required value="' + esc(f.salon_info.city) + '" placeholder="e.g. Bengaluru"></label>' +
        '<label>Google Maps link or coordinates <em class="req-star">*</em><input data-salon-field="salon_info.google_maps_location" required value="' + esc(f.salon_info.google_maps_location) + '" placeholder="https://maps.google.com/?q=12.9784,77.6408"></label>' +
        '<label style="grid-column:1/-1">Complete salon address <em class="req-star">*</em><input data-salon-field="salon_info.complete_address" required value="' + esc(f.salon_info.complete_address) + '" placeholder="Floor, building, street, landmark, neighbourhood, PIN code"></label>' +
        '<label style="grid-column:1/-1">Salon description <em class="req-star">*</em><textarea data-salon-field="salon_info.description" required rows="3" placeholder="Share your salon atmosphere, heritage, hygiene standards, chairs & signature specialties...">' + esc(f.salon_info.description) + '</textarea></label>' +
        '<div style="grid-column:1/-1">' +
          salonUploadControl({ label: 'Salon Logo', bucket: 'salon_logo', multiple: false, required: true, files: f.salon_info.logo ? [f.salon_info.logo] : [], uploadingKey: f.uploadingKey }) +
        '</div>' +
      '</div>' +
    '</section>' +

    '<section class="salon-reg-section">' +
      sectionHead('04', 'Salon Photos & Videos', 'Upload real interior/exterior, reception, service area, hygiene photos and a short walkthrough video.') +
      '<div class="salon-upload-grid">' +
        salonUploadControl({ label: 'Interior & exterior photos', bucket: 'interior_exterior_photos', multiple: true, required: true, files: f.media.interior_exterior_photos, uploadingKey: f.uploadingKey }) +
        salonUploadControl({ label: 'Reception & service area photos', bucket: 'reception_service_photos', multiple: true, required: true, files: f.media.reception_service_photos, uploadingKey: f.uploadingKey }) +
        salonUploadControl({ label: 'Hygiene & cleanliness photos', bucket: 'hygiene_photos', multiple: true, required: true, files: f.media.hygiene_photos, uploadingKey: f.uploadingKey }) +
        salonUploadControl({ label: 'Short salon walkthrough video', bucket: 'walkthrough_video', multiple: false, accept: '.mp4,.mov,.webm,video/mp4,video/quicktime,video/webm', hint: 'Accepted: MP4, MOV, WEBM (max 25 MB) — or paste link below', required: true, files: f.media.walkthrough_video ? [f.media.walkthrough_video] : [], uploadingKey: f.uploadingKey }) +
      '</div>' +
      '<div class="form-grid" style="margin-top:12px">' +
        '<label style="grid-column:1/-1">Walkthrough video link (optional if video uploaded above)<input data-salon-field="media.walkthrough_video_url" value="' + esc(f.media.walkthrough_video_url) + '" placeholder="https://drive.google.com/... or https://youtube.com/..."></label>' +
      '</div>' +
    '</section>' +

    '<section class="salon-reg-section">' +
      sectionHead('05', 'Services & Pricing', 'Add your complete service list with upfront prices & durations, plus packages/discounts.') +
      '<div class="salon-repeat-list">' +
        f.services_pricing.services.map((sv, idx) =>
          '<div class="salon-repeat-card">' +
            '<div class="salon-repeat-head"><strong>Service #' + (idx + 1) + '</strong>' + (f.services_pricing.services.length > 1 ? '<button type="button" class="btn btn-outline btn-sm" data-action="salon-reg-remove-service" data-id="' + idx + '">Remove</button>' : '') + '</div>' +
            '<div class="salon-mini-grid">' +
              '<label>Service name <em class="req-star">*</em><input data-salon-service="' + idx + '.name" value="' + esc(sv.name) + '" placeholder="e.g. Keratin Ritual Blowout"></label>' +
              '<label>Category <em class="req-star">*</em><select data-salon-service="' + idx + '.category">' + ['Hair', 'Skin', 'Nails', 'Makeup', 'Spa', 'Beard'].map(c => '<option value="' + esc(c) + '" ' + (sv.category === c ? 'selected' : '') + '>' + esc(c) + '</option>').join('') + '</select></label>' +
              '<label>Price (₹) <em class="req-star">*</em><input type="number" min="1" data-salon-service="' + idx + '.price" value="' + esc(sv.price) + '" placeholder="1499"></label>' +
              '<label>Duration <em class="req-star">*</em><input data-salon-service="' + idx + '.duration" value="' + esc(sv.duration) + '" placeholder="60 min"></label>' +
              '<label>For <select data-salon-service="' + idx + '.audience">' + audienceOptions(sv.audience) + '</select></label>' +
            '</div>' +
          '</div>'
        ).join('') +
      '</div>' +
      '<button type="button" class="btn btn-outline btn-sm" style="margin-top:10px" data-action="salon-reg-add-service">+ Add another service</button>' +
      '<div class="form-grid" style="margin-top:16px">' +
        '<label style="grid-column:1/-1">Packages, offers & discounts <em class="req-star">*</em><textarea data-salon-field="services_pricing.packages_offers_discounts" required rows="2" placeholder="e.g. Bridal Glow Combo ₹5,999 (Save 20%); Weekday Happy Hours 15% off Mon-Thu 11am-3pm">' + esc(f.services_pricing.packages_offers_discounts) + '</textarea></label>' +
        '<div style="grid-column:1/-1">' +
          salonUploadControl({ label: 'Complete Rate Card / Brochure (PDF / DOC / JPG)', bucket: 'service_menu_doc', multiple: true, required: false, files: f.services_pricing.rate_card_files, uploadingKey: f.uploadingKey }) +
        '</div>' +
      '</div>' +
    '</section>' +

    '<section class="salon-reg-section">' +
      sectionHead('06', 'Staff Details', 'Add stylists, therapists & specialists with photographs and optional professional certificates.') +
      '<div class="salon-repeat-list">' +
        f.staff_details.staff.map((st, idx) =>
          '<div class="salon-repeat-card">' +
            '<div class="salon-repeat-head"><strong>Team Member #' + (idx + 1) + '</strong>' + (f.staff_details.staff.length > 1 ? '<button type="button" class="btn btn-outline btn-sm" data-action="salon-reg-remove-staff" data-id="' + idx + '">Remove</button>' : '') + '</div>' +
            '<div class="form-grid">' +
              '<label>Staff full name <em class="req-star">*</em><input data-salon-staff="' + idx + '.name" value="' + esc(st.name) + '" placeholder="e.g. Kabir Sharma"></label>' +
              '<label>Experience <em class="req-star">*</em><input data-salon-staff="' + idx + '.experience" value="' + esc(st.experience) + '" placeholder="e.g. 6 years"></label>' +
              '<label style="grid-column:1/-1">Specializations <em class="req-star">*</em><input data-salon-staff="' + idx + '.specialization" value="' + esc(st.specialization) + '" placeholder="e.g. Global colour, Keratin & Botanical Hair Spa"></label>' +
              salonUploadControl({ label: 'Staff Photograph', bucket: 'staff_photo', idx, multiple: false, required: true, files: st.photo ? [st.photo] : [], uploadingKey: f.uploadingKey }) +
              salonUploadControl({ label: 'Professional Certificates (if available)', bucket: 'staff_certificate', idx, multiple: true, required: false, files: st.certificates, uploadingKey: f.uploadingKey }) +
            '</div>' +
          '</div>'
        ).join('') +
      '</div>' +
      '<button type="button" class="btn btn-outline btn-sm" style="margin-top:10px" data-action="salon-reg-add-staff">+ Add staff member</button>' +
    '</section>' +

    '<section class="salon-reg-section">' +
      sectionHead('07', 'Products & Equipment', 'List the salon-grade beauty brands and styling/treatment tools available.') +
      '<div class="form-grid">' +
        '<label>Product brands used <em class="req-star">*</em><textarea data-salon-field="products_equipment.product_brands" required rows="2" placeholder="e.g. Kérastase, Olaplex, Dermalogica, O.P.I, Forest Essentials">' + esc(f.products_equipment.product_brands) + '</textarea></label>' +
        '<label>Equipment & tools available <em class="req-star">*</em><textarea data-salon-field="products_equipment.equipment_tools" required rows="2" placeholder="e.g. Dyson Supersonic, Hydrafacial unit, UV/autoclave tool sterilizer, steam pods">' + esc(f.products_equipment.equipment_tools) + '</textarea></label>' +
      '</div>' +
    '</section>' +

    '<section class="salon-reg-section">' +
      sectionHead('08', 'Facilities & Amenities', 'Select all facilities available to visiting guests.') +
      '<div class="salon-amenity-grid">' +
        salonAmenityOptions.map(am =>
          '<button type="button" class="salon-amenity-pill' + (amenitiesSet.has(am) ? ' is-selected' : '') + '" data-action="salon-reg-toggle-amenity" data-id="' + esc(am) + '">' + (amenitiesSet.has(am) ? '✓ ' : '+ ') + esc(am) + '</button>'
        ).join('') +
      '</div>' +
      '<div class="form-grid" style="margin-top:12px">' +
        '<label style="grid-column:1/-1">Other facilities or accessibility notes <span class="opt-note">(Optional)</span><input data-salon-field="facilities.other_amenities" value="' + esc(f.facilities.other_amenities) + '" placeholder="e.g. Separate Hijab-friendly enclosure, EV charging bay, kids lounge"></label>' +
      '</div>' +
    '</section>' +

    '<section class="salon-reg-section">' +
      sectionHead('09', 'Booking Policies', 'Define slot windows, cancellation & refund rules, and walk-in rules.') +
      '<div class="form-grid">' +
        '<label>Available booking slots <em class="req-star">*</em><input data-salon-field="booking_policies.available_slots" required value="' + esc(f.booking_policies.available_slots) + '" placeholder="e.g. 10:00 AM - 8:00 PM (30-min intervals)"></label>' +
        '<label>Walk-in availability <em class="req-star">*</em><select data-salon-field="booking_policies.walkin_availability">' +
          ['Walk-ins welcome', 'Appointments & walk-ins subject to chair availability', 'Strictly by prior appointment only'].map(w => '<option value="' + esc(w) + '" ' + (f.booking_policies.walkin_availability === w ? 'selected' : '') + '>' + esc(w) + '</option>').join('') +
        '</select></label>' +
        '<label style="grid-column:1/-1">Cancellation & refund policy <em class="req-star">*</em><textarea data-salon-field="booking_policies.cancellation_refund_policy" required rows="2" placeholder="Describe cancellation cut-off window and refund/reschedule policy...">' + esc(f.booking_policies.cancellation_refund_policy) + '</textarea></label>' +
      '</div>' +
    '</section>' +

    '<section class="salon-reg-section">' +
      sectionHead('10', 'Payment Details', 'Settlement bank account details for payouts (IFSC validated).') +
      '<div class="form-grid">' +
        '<label>Bank name <em class="req-star">*</em><input data-salon-field="payment_details.bank_name" required value="' + esc(f.payment_details.bank_name) + '" placeholder="e.g. HDFC Bank"></label>' +
        '<label>Account holder name <em class="req-star">*</em><input data-salon-field="payment_details.account_holder_name" required value="' + esc(f.payment_details.account_holder_name) + '" placeholder="As on bank passbook"></label>' +
        '<label>Bank account number <em class="req-star">*</em><input data-salon-field="payment_details.account_number" required value="' + esc(f.payment_details.account_number) + '" placeholder="e.g. 50100234567890" autocomplete="off"></label>' +
        '<label>IFSC code <em class="req-star">*</em><input data-salon-field="payment_details.ifsc_code" required maxlength="11" value="' + esc(f.payment_details.ifsc_code) + '" placeholder="e.g. HDFC0001234" style="text-transform:uppercase"></label>' +
        '<label style="grid-column:1/-1">UPI ID <span class="opt-note">(Optional — if applicable)</span><input data-salon-field="payment_details.upi_id" value="' + esc(f.payment_details.upi_id) + '" placeholder="e.g. salons Studio@okhdfcbank"></label>' +
        '<div style="grid-column:1/-1">' +
          salonUploadControl({ label: 'Cancelled Cheque / Bank Passbook Proof', bucket: 'bank_proof', multiple: true, required: false, files: f.payment_details.bank_proof, uploadingKey: f.uploadingKey }) +
        '</div>' +
      '</div>' +
    '</section>' +

    '<div class="salon-reg-submit-bar">' +
      '<button class="btn btn-primary full" type="submit" ' + (f.submitting || f.uploadingKey ? 'disabled' : '') + '>' + (f.submitting ? 'Submitting Salon Application…' : 'Submit Salon Registration Application ' + icon('arrow', 17)) + '</button>' +
    '</div>' +
  '</form>';
}

function renderAdminSalonAppDetail(app) {
  if (!app || typeof app !== 'object') return '';
  const filesHtml = (arr, emptyText = 'Not provided') => {
    const clean = (Array.isArray(arr) ? arr : (arr ? [arr] : [])).filter(Boolean);
    if (!clean.length) return '<span style="color:var(--muted)">' + esc(emptyText) + '</span>';
    return '<div class="salon-file-list">' + clean.map(f =>
      '<button type="button" class="salon-file-chip salon-file-open-btn" data-action="open-partner-upload" data-id="' + esc(f.id) + '">' +
        (String(f.content_type || '').startsWith('image/') && f.url ? '<img src="' + esc(f.url) + '" alt="' + esc(f.filename) + '" class="salon-file-thumb">' : '<span class="salon-file-badge">' + esc((f.filename || 'DOC').split('.').pop().toUpperCase()) + '</span>') +
        '<span><strong>' + esc(f.filename) + '</strong><small>' + esc(formatFileSize(f.size_bytes)) + ' · Open ↗</small></span>' +
      '</button>'
    ).join('') + '</div>';
  };
  const maskAcct = (acct) => acct ? '••••' + String(acct).slice(-4) : '—';

  if (app.personal_kyc) {
    const pk = app.personal_kyc || {};
    const sk = app.skills_experience || {};
    const av = app.availability_areas || {};
    const kp = app.kit_portfolio || {};
    const pd = app.payment_details || {};
    return '<div class="admin-salon-review">' +
      '<div><h5>1. Personal Details & KYC</h5><p><strong>' + esc(pk.full_name) + '</strong> (' + esc(pk.gender) + ') · ' + esc(pk.mobile) + ' · ' + esc(pk.email) + '<br>' + esc(pk.address) + ', ' + esc(pk.city) + ' ' + esc(pk.pin_code) + '<br>ID Type: ' + esc(pk.govt_id_type) + '</p>' + filesHtml(pk.profile_photo, 'No profile photo') + filesHtml(pk.govt_id_proof, 'No ID proof') + '</div>' +
      '<div><h5>2. Skills & Experience</h5><p><strong>Audience:</strong> ' + esc(sk.audience) + ' · <strong>Fee:</strong> ' + money(sk.visit_fee || 0) + '<br><strong>Categories:</strong> ' + esc((sk.categories || []).join(', ')) + '<br><strong>Experience:</strong> ' + esc(sk.experience_years) + '<br>' + esc(sk.bio) + '</p>' + filesHtml(sk.certificates, 'No certificates uploaded') + '</div>' +
      '<div><h5>3. Service Areas & Availability</h5><p><strong>City:</strong> ' + esc(av.city) + '<br><strong>Areas:</strong> ' + esc(av.service_areas) + '<br><strong>Days:</strong> ' + esc((av.working_days || []).join(', ')) + ' · <strong>Hours:</strong> ' + esc(av.working_hours) + '<br><strong>Own Conveyance:</strong> ' + (av.own_conveyance ? 'Yes' : 'No') + '</p></div>' +
      '<div><h5>4. Kit & Portfolio</h5><p><strong>Sealed Kit:</strong> ' + (kp.owns_kit ? 'Yes' : 'Needs support') + '<br><strong>Brands:</strong> ' + esc(kp.product_brands) + '</p>' + filesHtml(kp.portfolio_photos, 'No portfolio photos uploaded') + (kp.instagram_url ? '<p style="margin-top:6px"><a href="' + esc(kp.instagram_url) + '" target="_blank" rel="noopener">Portfolio / Instagram ↗</a></p>' : '') + '</div>' +
      '<div><h5>5. Bank & Payout Details</h5><p>Bank: ' + esc(pd.bank_name) + ' · Holder: ' + esc(pd.account_holder_name) + ' · Acct: ' + esc(maskAcct(pd.account_number)) + ' · IFSC: ' + esc(pd.ifsc_code) + (pd.upi_id ? ' · UPI: ' + esc(pd.upi_id) : '') + '</p>' + filesHtml(pd.bank_proof, 'No bank proof attached') + '</div>' +
      '<div><h5>6. Hygiene & Safety Pledge</h5><p>' + (app.hygiene_agreement ? 'Accepted & Confirmed' : 'Not accepted') + '</p></div>' +
    '</div>';
  }

  if (app.business_owner) {
    const bo = app.business_owner || {};
    const tx = app.tax_authenticity || {};
    const wh = app.warehouse_pickup || {};
    const co = app.catalog_ops || {};
    const po = app.policies || {};
    const pd = app.payment_details || {};
    return '<div class="admin-salon-review">' +
      '<div><h5>1. Business & Brand Owner</h5><p><strong>' + esc(bo.brand_name) + '</strong> (' + esc(bo.business_type) + ')<br>Legal: ' + esc(bo.legal_business_name) + '<br>Contact: ' + esc(bo.contact_name) + ' · ' + esc(bo.mobile) + ' · ' + esc(bo.email) + '</p>' + filesHtml(bo.brand_logo, 'No logo') + filesHtml(bo.owner_id_proof, 'No owner ID proof') + '</div>' +
      '<div><h5>2. Tax & Brand Authenticity</h5><p><strong>PAN:</strong> ' + esc(tx.pan_number) + ' · <strong>GSTIN:</strong> ' + esc(tx.gstin || 'Not provided') + '<br><strong>Seller Type:</strong> ' + esc(tx.seller_type) + '</p>' + filesHtml([...(tx.gst_certificate || []), ...(tx.brand_auth_docs || []), ...(tx.trademark_or_license_docs || [])], 'No tax/auth docs uploaded') + '</div>' +
      '<div><h5>3. Warehouse & Pickup Address</h5><p>' + esc(wh.address) + '<br>' + esc(wh.city) + ', ' + esc(wh.state) + ' ' + esc(wh.pin_code) + '<br>Pickup: ' + esc(wh.pickup_contact_name) + ' (' + esc(wh.pickup_contact_phone) + ') · Pan-India: ' + (wh.pan_india_shipping ? 'Yes' : 'Regional') + '</p></div>' +
      '<div><h5>4. Catalog & Operations</h5><p><strong>Categories:</strong> ' + esc((co.categories || []).join(', ')) + ' (' + esc(co.audience) + ')<br><strong>SKUs:</strong> ' + esc(co.approx_skus) + ' · <strong>Avg Price:</strong> ' + money(co.avg_price || 0) + ' · <strong>Dispatch:</strong> ' + esc(co.dispatch_lead_time) + '</p>' + filesHtml(co.sample_photos, 'No sample photos uploaded') + (co.website_or_instagram ? '<p style="margin-top:6px"><a href="' + esc(co.website_or_instagram) + '" target="_blank" rel="noopener">Store / Instagram ↗</a></p>' : '') + '</div>' +
      '<div><h5>5. Return, Shelf-Life & Authenticity</h5><p><strong>Min Shelf Life:</strong> ' + esc(po.min_shelf_life) + '<br><strong>Shipping:</strong> ' + esc(po.shipping_mode) + '<br><strong>7-Day Returns:</strong> ' + (po.accept_7day_returns ? 'Accepted' : 'No') + ' · <strong>Authenticity Pledge:</strong> ' + (app.authenticity_agreement ? 'Accepted' : 'No') + '</p></div>' +
      '<div><h5>6. Bank & Payout Details</h5><p>Bank: ' + esc(pd.bank_name) + ' · Holder: ' + esc(pd.account_holder_name) + ' · Acct: ' + esc(maskAcct(pd.account_number)) + ' · IFSC: ' + esc(pd.ifsc_code) + (pd.upi_id ? ' · UPI: ' + esc(pd.upi_id) : '') + '</p>' + filesHtml(pd.bank_proof, 'No bank proof attached') + '</div>' +
    '</div>';
  }

  const od = app.owner_details || {};
  const bd = app.business_documents || {};
  const si = app.salon_info || {};
  const md = app.media || {};
  const sp = app.services_pricing || {};
  const sd = app.staff_details || {};
  const pe = app.products_equipment || {};
  const fc = app.facilities || {};
  const bp = app.booking_policies || {};
  const pd = app.payment_details || {};
  const maskedAcc = maskAcct(pd.account_number);

  return '<div class="admin-salon-review">' +
    '<div><h5>1. Owner Details</h5><p>' + esc(od.full_name) + ' · ' + esc(od.mobile) + ' · ' + esc(od.email) + ' (' + esc(od.govt_id_type) + ')</p>' + filesHtml(od.govt_id_proof) + '</div>' +
    '<div><h5>2. Business Documents (Optional)</h5><p>GSTIN: ' + esc(bd.gst_number || 'Not provided') + '</p>' + filesHtml([...(bd.ownership_certificate || []), ...(bd.shop_registration || []), ...(bd.gst_certificate || [])], 'Skipped (optional)') + '</div>' +
    '<div><h5>3. Salon Information</h5><p><strong>' + esc(si.salon_name) + '</strong> (' + esc(si.audience) + ') · ' + esc(si.city) + '<br>' + esc(si.complete_address) + '<br>Maps: ' + esc(si.google_maps_location) + ' · Phone: ' + esc(si.contact_number) + ' · Hours: ' + esc(si.working_hours) + '</p>' + filesHtml(si.logo) + '</div>' +
    '<div><h5>4. Salon Photos & Video</h5><p>Interior/Exterior, Reception/Service & Hygiene</p>' + filesHtml([...(md.interior_exterior_photos || []), ...(md.reception_service_photos || []), ...(md.hygiene_photos || []), ...(md.walkthrough_video ? [md.walkthrough_video] : [])]) + (md.walkthrough_video_url ? '<p style="margin-top:6px"><a href="' + esc(md.walkthrough_video_url) + '" target="_blank" rel="noopener">External Video Link ↗</a></p>' : '') + '</div>' +
    '<div><h5>5. Services & Pricing (' + (sp.services?.length || 0) + ')</h5>' +
      '<ul>' + (sp.services || []).map(s => '<li>' + esc(s.name) + ' (' + esc(s.category) + ', ' + esc(s.duration) + ') — <strong>' + money(s.price) + '</strong></li>').join('') + '</ul>' +
      '<p>Offers: ' + esc(sp.packages_offers_discounts) + '</p>' + filesHtml(sp.rate_card_files, 'No separate rate card uploaded') +
    '</div>' +
    '<div><h5>6. Staff Details (' + (sd.staff?.length || 0) + ')</h5>' +
      (sd.staff || []).map(st => '<div style="margin-bottom:8px"><strong>' + esc(st.name) + '</strong> · ' + esc(st.experience) + ' — ' + esc(st.specialization) + filesHtml([...(st.photo ? [st.photo] : []), ...(st.certificates || [])]) + '</div>').join('') +
    '</div>' +
    '<div><h5>7. Products & Equipment</h5><p><strong>Brands:</strong> ' + esc(pe.product_brands) + '<br><strong>Tools:</strong> ' + esc(pe.equipment_tools) + '</p></div>' +
    '<div><h5>8. Facilities</h5><p>' + esc([...(fc.amenities || []), ...(fc.other_amenities ? [fc.other_amenities] : [])].join(', ')) + '</p></div>' +
    '<div><h5>9. Booking Policies</h5><p><strong>Slots:</strong> ' + esc(bp.available_slots) + '<br><strong>Walk-in:</strong> ' + esc(bp.walkin_availability) + '<br><strong>Policy:</strong> ' + esc(bp.cancellation_refund_policy) + '</p></div>' +
    '<div><h5>10. Payment Details</h5><p>Bank: ' + esc(pd.bank_name) + ' · Holder: ' + esc(pd.account_holder_name) + ' · Acct: ' + esc(maskedAcc) + ' · IFSC: ' + esc(pd.ifsc_code) + (pd.upi_id ? ' · UPI: ' + esc(pd.upi_id) : '') + '</p>' + filesHtml(pd.bank_proof, 'No bank proof attached') + '</div>' +
  '</div>';
}

const SPEC_CAT_OPTIONS = ['Skin', 'Hair', 'Makeup', 'Nails', 'Spa', 'Bridal', 'Mehndi', 'Grooming'];
const WORKING_DAY_OPTIONS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SELLER_CAT_OPTIONS = ['Skincare', 'Makeup', 'Haircare', 'Fragrance', 'Body Care', 'Grooming', 'Tools & Devices'];

function createDefaultSpecialistRegState(user) {
  return {
    personal_kyc: {
      full_name: user?.name || '',
      mobile: user?.phone || '',
      email: user?.email || '',
      gender: 'Female',
      profile_photo: null,
      govt_id_type: 'Aadhaar',
      govt_id_proof: [],
      address: '',
      city: 'Bengaluru',
      pin_code: '',
    },
    skills_experience: {
      audience: 'women',
      categories: ['Skin'],
      experience_years: '',
      bio: '',
      visit_fee: '799',
      certificates: [],
    },
    availability_areas: {
      city: 'Bengaluru',
      service_areas: '',
      working_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      working_hours: '10:00 AM - 7:00 PM',
      own_conveyance: true,
    },
    kit_portfolio: {
      owns_kit: true,
      product_brands: '',
      portfolio_photos: [],
      instagram_url: '',
    },
    payment_details: {
      bank_name: '',
      account_holder_name: user?.name || '',
      account_number: '',
      ifsc_code: '',
      upi_id: '',
      bank_proof: [],
    },
    hygiene_agreement: false,
    uploadingKey: '',
    submitting: false,
  };
}

function ensureSpecialistRegForm() {
  if (!state.specialistRegForm) {
    state.specialistRegForm = createDefaultSpecialistRegState(state.user);
  }
  return state.specialistRegForm;
}

function getSpecRegFilesAt(form, bucket) {
  if (bucket === 'specialist_photo') return form.personal_kyc.profile_photo ? [form.personal_kyc.profile_photo] : [];
  if (bucket === 'specialist_id_proof') return form.personal_kyc.govt_id_proof;
  if (bucket === 'specialist_certificate') return form.skills_experience.certificates;
  if (bucket === 'specialist_portfolio') return form.kit_portfolio.portfolio_photos;
  if (bucket === 'bank_proof') return form.payment_details.bank_proof;
  return [];
}

function setSpecRegFilesAt(form, bucket, files) {
  if (bucket === 'specialist_photo') form.personal_kyc.profile_photo = files[0] || null;
  else if (bucket === 'specialist_id_proof') form.personal_kyc.govt_id_proof = files;
  else if (bucket === 'specialist_certificate') form.skills_experience.certificates = files;
  else if (bucket === 'specialist_portfolio') form.kit_portfolio.portfolio_photos = files;
  else if (bucket === 'bank_proof') form.payment_details.bank_proof = files;
}

function renderSpecialistRegistrationForm(form) {
  const f = form;
  const catSet = new Set(f.skills_experience.categories || []);
  const daySet = new Set(f.availability_areas.working_days || []);
  const sectionHead = (num, title, subtitle) =>
    '<div class="salon-sec-head">' +
      '<div><span class="salon-sec-num">SECTION ' + num + '</span><h4>' + esc(title) + '</h4>' + (subtitle ? '<p>' + esc(subtitle) + '</p>' : '') + '</div>' +
      '<span class="salon-sec-pill is-required">REQUIRED</span>' +
    '</div>';

  return '<form id="specialist-registration-form" class="salon-reg-form" novalidate>' +
    '<div class="salon-reg-stepper" aria-label="Specialist registration sections">' +
      ['1. Personal & KYC','2. Skills & Fee','3. Service Areas','4. Kit & Portfolio','5. Bank & UPI','6. Hygiene Pledge']
        .map(s => '<span class="salon-step-chip">' + esc(s) + '</span>').join('') +
    '</div>' +

    '<section class="salon-reg-section">' +
      sectionHead('01', 'Personal Details & KYC', 'Identity verification keeps doorstep customers safe and builds profile trust.') +
      '<div class="form-grid">' +
        '<label>Full legal name <em class="req-star">*</em><input data-spec-field="personal_kyc.full_name" required value="' + esc(f.personal_kyc.full_name) + '" placeholder="e.g. Ananya Rao"></label>' +
        '<label>Mobile number <em class="req-star">*</em><input data-spec-field="personal_kyc.mobile" required value="' + esc(f.personal_kyc.mobile) + '" placeholder="+91 98765 43210"></label>' +
        '<label>Email ID <em class="req-star">*</em><input type="email" data-spec-field="personal_kyc.email" required value="' + esc(f.personal_kyc.email) + '" placeholder="you@example.com"></label>' +
        '<label>Gender <em class="req-star">*</em><select data-spec-field="personal_kyc.gender">' + ['Female', 'Male', 'Non-binary / Prefer not to say'].map(g => '<option value="' + esc(g) + '" ' + (f.personal_kyc.gender === g ? 'selected' : '') + '>' + esc(g) + '</option>').join('') + '</select></label>' +
        '<label>Government ID type <em class="req-star">*</em><select data-spec-field="personal_kyc.govt_id_type">' + ['Aadhaar', 'PAN', 'Aadhaar / PAN'].map(t => '<option value="' + esc(t) + '" ' + (f.personal_kyc.govt_id_type === t ? 'selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></label>' +
        '<label>PIN Code <em class="req-star">*</em><input data-spec-field="personal_kyc.pin_code" required maxlength="8" value="' + esc(f.personal_kyc.pin_code) + '" placeholder="560038"></label>' +
        '<label>Base City <em class="req-star">*</em><input data-spec-field="personal_kyc.city" required value="' + esc(f.personal_kyc.city) + '" placeholder="Bengaluru"></label>' +
        '<label style="grid-column:1/-1">Home / base address <em class="req-star">*</em><input data-spec-field="personal_kyc.address" required value="' + esc(f.personal_kyc.address) + '" placeholder="Street, apartment, landmark"></label>' +
        salonUploadControl({ label: 'Clear Profile Photo (Public)', bucket: 'specialist_photo', formScope: 'specialist', multiple: false, required: true, files: f.personal_kyc.profile_photo ? [f.personal_kyc.profile_photo] : [], uploadingKey: f.uploadingKey }) +
        salonUploadControl({ label: 'Government ID Proof (Private)', bucket: 'specialist_id_proof', formScope: 'specialist', multiple: true, required: true, files: f.personal_kyc.govt_id_proof, uploadingKey: f.uploadingKey }) +
      '</div>' +
    '</section>' +

    '<section class="salon-reg-section">' +
      sectionHead('02', 'Skills & Experience', 'Select the disciplines you offer, your starting fee, and optional academy certificates.') +
      '<div class="salon-amenity-grid" style="margin-bottom:12px">' +
        SPEC_CAT_OPTIONS.map(c => '<button type="button" class="salon-amenity-pill' + (catSet.has(c) ? ' is-selected' : '') + '" data-action="spec-reg-toggle-cat" data-id="' + esc(c) + '">' + (catSet.has(c) ? '✓ ' : '+ ') + esc(c) + '</button>').join('') +
      '</div>' +
      '<div class="form-grid">' +
        '<label>Clientele served <em class="req-star">*</em><select data-spec-field="skills_experience.audience">' + audienceOptions(f.skills_experience.audience) + '</select></label>' +
        '<label>Years of experience <em class="req-star">*</em><input data-spec-field="skills_experience.experience_years" required value="' + esc(f.skills_experience.experience_years) + '" placeholder="e.g. 5 years"></label>' +
        '<label>Starting doorstep visit fee (₹) <em class="req-star">*</em><input type="number" min="1" data-spec-field="skills_experience.visit_fee" required value="' + esc(f.skills_experience.visit_fee) + '" placeholder="799"></label>' +
        '<label style="grid-column:1/-1">Bio & specialties <em class="req-star">*</em><textarea data-spec-field="skills_experience.bio" required rows="3" placeholder="Training, signature rituals & client experience (min 10 characters)...">' + esc(f.skills_experience.bio) + '</textarea></label>' +
        '<div style="grid-column:1/-1">' + salonUploadControl({ label: 'Academy / Training Certificates', bucket: 'specialist_certificate', formScope: 'specialist', multiple: true, required: false, files: f.skills_experience.certificates, uploadingKey: f.uploadingKey }) + '</div>' +
      '</div>' +
    '</section>' +

    '<section class="salon-reg-section">' +
      sectionHead('03', 'Service Areas & Availability', 'GlamGo at-home services are currently live in Bengaluru.') +
      '<div class="form-grid">' +
        '<label>Service city <em class="req-star">*</em><input data-spec-field="availability_areas.city" required value="' + esc(f.availability_areas.city) + '" placeholder="Bengaluru"></label>' +
        '<label>Working hours <em class="req-star">*</em><input data-spec-field="availability_areas.working_hours" required value="' + esc(f.availability_areas.working_hours) + '" placeholder="10:00 AM - 7:00 PM"></label>' +
        '<label style="grid-column:1/-1">Neighbourhoods / zones covered <em class="req-star">*</em><input data-spec-field="availability_areas.service_areas" required value="' + esc(f.availability_areas.service_areas) + '" placeholder="e.g. Indiranagar, Koramangala, HSR Layout, Whitefield"></label>' +
      '</div>' +
      '<div class="salon-amenity-grid" style="margin:12px 0">' +
        WORKING_DAY_OPTIONS.map(d => '<button type="button" class="salon-amenity-pill' + (daySet.has(d) ? ' is-selected' : '') + '" data-action="spec-reg-toggle-day" data-id="' + esc(d) + '">' + (daySet.has(d) ? '✓ ' : '+ ') + esc(d) + '</button>').join('') +
      '</div>' +
      '<label style="display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" data-spec-field="availability_areas.own_conveyance" ' + (f.availability_areas.own_conveyance ? 'checked' : '') + '> I have my own conveyance / travel setup</label>' +
    '</section>' +

    '<section class="salon-reg-section">' +
      sectionHead('04', 'Kit & Portfolio', 'Tell customers about the sealed products you bring and showcase your work.') +
      '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;margin-bottom:12px"><input type="checkbox" data-spec-field="kit_portfolio.owns_kit" ' + (f.kit_portfolio.owns_kit ? 'checked' : '') + '> I carry my own sealed, single-use beauty kit</label>' +
      '<div class="form-grid">' +
        '<label style="grid-column:1/-1">Product brands used <em class="req-star">*</em><textarea data-spec-field="kit_portfolio.product_brands" required rows="2" placeholder="e.g. Dermalogica, O3+, MAC, Forest Essentials">' + esc(f.kit_portfolio.product_brands) + '</textarea></label>' +
        '<label style="grid-column:1/-1">Instagram / portfolio URL <span class="opt-note">(Optional)</span><input data-spec-field="kit_portfolio.instagram_url" value="' + esc(f.kit_portfolio.instagram_url) + '" placeholder="https://instagram.com/yourwork"></label>' +
        '<div style="grid-column:1/-1">' + salonUploadControl({ label: 'Portfolio Work Photos', bucket: 'specialist_portfolio', formScope: 'specialist', multiple: true, required: false, files: f.kit_portfolio.portfolio_photos, uploadingKey: f.uploadingKey }) + '</div>' +
      '</div>' +
    '</section>' +

    '<section class="salon-reg-section">' +
      sectionHead('05', 'Payment & Payout Details', 'Settlement bank account details (IFSC validated).') +
      '<div class="form-grid">' +
        '<label>Bank name <em class="req-star">*</em><input data-spec-field="payment_details.bank_name" required value="' + esc(f.payment_details.bank_name) + '" placeholder="e.g. HDFC Bank"></label>' +
        '<label>Account holder name <em class="req-star">*</em><input data-spec-field="payment_details.account_holder_name" required value="' + esc(f.payment_details.account_holder_name) + '" placeholder="As on bank passbook"></label>' +
        '<label>Bank account number <em class="req-star">*</em><input data-spec-field="payment_details.account_number" required value="' + esc(f.payment_details.account_number) + '" autocomplete="off" placeholder="6 to 34 digits"></label>' +
        '<label>IFSC code <em class="req-star">*</em><input data-spec-field="payment_details.ifsc_code" required maxlength="11" value="' + esc(f.payment_details.ifsc_code) + '" placeholder="e.g. HDFC0001234" style="text-transform:uppercase"></label>' +
        '<label style="grid-column:1/-1">UPI ID <span class="opt-note">(Optional)</span><input data-spec-field="payment_details.upi_id" value="' + esc(f.payment_details.upi_id) + '" placeholder="name@upi"></label>' +
        '<div style="grid-column:1/-1">' + salonUploadControl({ label: 'Cancelled Cheque / Passbook Proof', bucket: 'bank_proof', formScope: 'specialist', multiple: true, required: false, files: f.payment_details.bank_proof, uploadingKey: f.uploadingKey }) + '</div>' +
      '</div>' +
    '</section>' +

    '<section class="salon-reg-section">' +
      sectionHead('06', 'Hygiene & Doorstep Safety Pledge', 'Confirm quality and arrival OTP standards before submitting.') +
      '<label style="display:flex;align-items:center;gap:10px;cursor:pointer;font-weight:600"><input type="checkbox" data-spec-field="hygiene_agreement" ' + (f.hygiene_agreement ? 'checked' : '') + '> I agree to carry sealed disposables, verify arrival OTP strictly with the customer, and uphold GlamGo doorstep safety standards. <em class="req-star">*</em></label>' +
    '</section>' +

    '<div class="salon-reg-submit-bar">' +
      '<button class="btn btn-primary full" type="submit" ' + (f.submitting || f.uploadingKey ? 'disabled' : '') + '>' + (f.submitting ? 'Submitting Specialist Application…' : 'Submit Specialist Application ' + icon('arrow', 17)) + '</button>' +
    '</div>' +
  '</form>';
}

function createDefaultSellerRegState(user, defaultCity = 'Bengaluru') {
  return {
    business_owner: {
      brand_name: '',
      legal_business_name: '',
      business_type: 'Sole Proprietorship',
      contact_name: user?.name || '',
      mobile: user?.phone || '',
      email: user?.email || '',
      brand_logo: null,
      owner_id_proof: [],
    },
    tax_authenticity: {
      pan_number: '',
      gstin: '',
      gst_certificate: [],
      seller_type: 'Brand Owner',
      brand_auth_docs: [],
      trademark_or_license_docs: [],
    },
    warehouse_pickup: {
      address: '',
      city: defaultCity || 'Bengaluru',
      state: 'Karnataka',
      pin_code: '',
      pickup_contact_name: user?.name || '',
      pickup_contact_phone: user?.phone || '',
      pan_india_shipping: true,
    },
    catalog_ops: {
      categories: ['Skincare'],
      audience: 'unisex',
      approx_skus: '',
      avg_price: '1200',
      dispatch_lead_time: '24 hours',
      sample_photos: [],
      website_or_instagram: '',
    },
    policies: {
      min_shelf_life: '12 months',
      accept_7day_returns: true,
      shipping_mode: 'GlamGo Courier Pickup',
    },
    payment_details: {
      bank_name: '',
      account_holder_name: user?.name || '',
      account_number: '',
      ifsc_code: '',
      upi_id: '',
      bank_proof: [],
    },
    authenticity_agreement: false,
    uploadingKey: '',
    submitting: false,
  };
}

function ensureSellerRegForm() {
  if (!state.sellerRegForm) {
    state.sellerRegForm = createDefaultSellerRegState(state.user, currentLocationCity());
  }
  return state.sellerRegForm;
}

function getSellerRegFilesAt(form, bucket) {
  if (bucket === 'seller_logo') return form.business_owner.brand_logo ? [form.business_owner.brand_logo] : [];
  if (bucket === 'seller_id_proof') return form.business_owner.owner_id_proof;
  if (bucket === 'seller_gst_cert') return form.tax_authenticity.gst_certificate;
  if (bucket === 'seller_brand_auth') return form.tax_authenticity.brand_auth_docs;
  if (bucket === 'seller_license') return form.tax_authenticity.trademark_or_license_docs;
  if (bucket === 'seller_catalog_sample') return form.catalog_ops.sample_photos;
  if (bucket === 'bank_proof') return form.payment_details.bank_proof;
  return [];
}

function setSellerRegFilesAt(form, bucket, files) {
  if (bucket === 'seller_logo') form.business_owner.brand_logo = files[0] || null;
  else if (bucket === 'seller_id_proof') form.business_owner.owner_id_proof = files;
  else if (bucket === 'seller_gst_cert') form.tax_authenticity.gst_certificate = files;
  else if (bucket === 'seller_brand_auth') form.tax_authenticity.brand_auth_docs = files;
  else if (bucket === 'seller_license') form.tax_authenticity.trademark_or_license_docs = files;
  else if (bucket === 'seller_catalog_sample') form.catalog_ops.sample_photos = files;
  else if (bucket === 'bank_proof') form.payment_details.bank_proof = files;
}

function renderSellerRegistrationForm(form) {
  const f = form;
  const catSet = new Set(f.catalog_ops.categories || []);
  const isDistributor = f.tax_authenticity.seller_type === 'Authorised Distributor';
  const sectionHead = (num, title, subtitle) =>
    '<div class="salon-sec-head">' +
      '<div><span class="salon-sec-num">SECTION ' + num + '</span><h4>' + esc(title) + '</h4>' + (subtitle ? '<p>' + esc(subtitle) + '</p>' : '') + '</div>' +
      '<span class="salon-sec-pill is-required">REQUIRED</span>' +
    '</div>';

  return '<form id="seller-registration-form" class="salon-reg-form" novalidate>' +
    '<div class="salon-reg-stepper" aria-label="Seller registration sections">' +
      ['1. Brand & Owner','2. Tax & Auth','3. Warehouse','4. Catalog & Ops','5. Policies','6. Payouts']
        .map(s => '<span class="salon-step-chip">' + esc(s) + '</span>').join('') +
    '</div>' +

    '<section class="salon-reg-section">' +
      sectionHead('01', 'Business & Brand Owner', 'Storefront details, legal entity, logo, and signatory ID proof.') +
      '<div class="form-grid">' +
        '<label>Brand / storefront name <em class="req-star">*</em><input data-seller-field="business_owner.brand_name" required value="' + esc(f.business_owner.brand_name) + '" placeholder="e.g. Lumière Botanicals"></label>' +
        '<label>Legal business name <em class="req-star">*</em><input data-seller-field="business_owner.legal_business_name" required value="' + esc(f.business_owner.legal_business_name) + '" placeholder="e.g. Lumière Botanicals LLP"></label>' +
        '<label>Business entity type <em class="req-star">*</em><select data-seller-field="business_owner.business_type">' + ['Sole Proprietorship', 'Partnership / LLP', 'Private Limited', 'Individual Creator'].map(t => '<option value="' + esc(t) + '" ' + (f.business_owner.business_type === t ? 'selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></label>' +
        '<label>Primary contact name <em class="req-star">*</em><input data-seller-field="business_owner.contact_name" required value="' + esc(f.business_owner.contact_name) + '" placeholder="e.g. Rhea Mehta"></label>' +
        '<label>Business mobile number <em class="req-star">*</em><input data-seller-field="business_owner.mobile" required value="' + esc(f.business_owner.mobile) + '" placeholder="+91 98200 11223"></label>' +
        '<label>Business email ID <em class="req-star">*</em><input type="email" data-seller-field="business_owner.email" required value="' + esc(f.business_owner.email) + '" placeholder="orders@yourbrand.com"></label>' +
        salonUploadControl({ label: 'Brand Logo (Public)', bucket: 'seller_logo', formScope: 'seller', multiple: false, required: true, files: f.business_owner.brand_logo ? [f.business_owner.brand_logo] : [], uploadingKey: f.uploadingKey }) +
        salonUploadControl({ label: 'Owner / Signatory ID Proof (Private)', bucket: 'seller_id_proof', formScope: 'seller', multiple: true, required: true, files: f.business_owner.owner_id_proof, uploadingKey: f.uploadingKey }) +
      '</div>' +
    '</section>' +

    '<section class="salon-reg-section">' +
      sectionHead('02', 'Tax & Brand Authenticity', 'Authorised Distributors must attach a Brand Authorisation Letter.') +
      '<div class="form-grid">' +
        '<label>PAN number <em class="req-star">*</em><input data-seller-field="tax_authenticity.pan_number" required maxlength="10" value="' + esc(f.tax_authenticity.pan_number) + '" placeholder="e.g. ABCDE1234F" style="text-transform:uppercase"></label>' +
        '<label>GSTIN <span class="opt-note">(Optional)</span><input data-seller-field="tax_authenticity.gstin" maxlength="20" value="' + esc(f.tax_authenticity.gstin) + '" placeholder="e.g. 29ABCDE1234F1Z5" style="text-transform:uppercase"></label>' +
        '<label style="grid-column:1/-1">Seller type <em class="req-star">*</em><select data-seller-field="tax_authenticity.seller_type">' + ['Brand Owner', 'Authorised Distributor'].map(t => '<option value="' + esc(t) + '" ' + (f.tax_authenticity.seller_type === t ? 'selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></label>' +
        salonUploadControl({ label: 'GST Certificate', bucket: 'seller_gst_cert', formScope: 'seller', multiple: true, required: false, files: f.tax_authenticity.gst_certificate, uploadingKey: f.uploadingKey }) +
        salonUploadControl({ label: isDistributor ? 'Brand Authorisation Letter (Required)' : 'Brand Authorisation Letter', bucket: 'seller_brand_auth', formScope: 'seller', multiple: true, required: isDistributor, files: f.tax_authenticity.brand_auth_docs, uploadingKey: f.uploadingKey }) +
        '<div style="grid-column:1/-1">' + salonUploadControl({ label: 'Trademark / Cosmetic License Docs', bucket: 'seller_license', formScope: 'seller', multiple: true, required: false, files: f.tax_authenticity.trademark_or_license_docs, uploadingKey: f.uploadingKey }) + '</div>' +
      '</div>' +
    '</section>' +

    '<section class="salon-reg-section">' +
      sectionHead('03', 'Warehouse & Pickup Address', 'Courier pickup coordinates and dispatch contact.') +
      '<div class="form-grid">' +
        '<label style="grid-column:1/-1">Pickup street address <em class="req-star">*</em><input data-seller-field="warehouse_pickup.address" required value="' + esc(f.warehouse_pickup.address) + '" placeholder="Unit, building, street, landmark"></label>' +
        '<label>City <em class="req-star">*</em><input data-seller-field="warehouse_pickup.city" required value="' + esc(f.warehouse_pickup.city) + '" placeholder="Bengaluru"></label>' +
        '<label>State <em class="req-star">*</em><input data-seller-field="warehouse_pickup.state" required value="' + esc(f.warehouse_pickup.state) + '" placeholder="Karnataka"></label>' +
        '<label>PIN code <em class="req-star">*</em><input data-seller-field="warehouse_pickup.pin_code" required maxlength="8" value="' + esc(f.warehouse_pickup.pin_code) + '" placeholder="560038"></label>' +
        '<label>Pickup contact name <em class="req-star">*</em><input data-seller-field="warehouse_pickup.pickup_contact_name" required value="' + esc(f.warehouse_pickup.pickup_contact_name) + '" placeholder="Warehouse coordinator"></label>' +
        '<label>Pickup contact phone <em class="req-star">*</em><input data-seller-field="warehouse_pickup.pickup_contact_phone" required value="' + esc(f.warehouse_pickup.pickup_contact_phone) + '" placeholder="+91 98200 11223"></label>' +
      '</div>' +
      '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;margin-top:10px"><input type="checkbox" data-seller-field="warehouse_pickup.pan_india_shipping" ' + (f.warehouse_pickup.pan_india_shipping ? 'checked' : '') + '> We support Pan-India shipping</label>' +
    '</section>' +

    '<section class="salon-reg-section">' +
      sectionHead('04', 'Catalog & Operations', 'Categories, approximate SKU count, and dispatch SLA.') +
      '<div class="salon-amenity-grid" style="margin-bottom:12px">' +
        SELLER_CAT_OPTIONS.map(c => '<button type="button" class="salon-amenity-pill' + (catSet.has(c) ? ' is-selected' : '') + '" data-action="seller-reg-toggle-cat" data-id="' + esc(c) + '">' + (catSet.has(c) ? '✓ ' : '+ ') + esc(c) + '</button>').join('') +
      '</div>' +
      '<div class="form-grid">' +
        '<label>Target audience <em class="req-star">*</em><select data-seller-field="catalog_ops.audience">' + audienceOptions(f.catalog_ops.audience) + '</select></label>' +
        '<label>Approx SKUs <em class="req-star">*</em><input data-seller-field="catalog_ops.approx_skus" required value="' + esc(f.catalog_ops.approx_skus) + '" placeholder="e.g. 15-30 SKUs"></label>' +
        '<label>Average product price (₹) <em class="req-star">*</em><input type="number" min="1" data-seller-field="catalog_ops.avg_price" required value="' + esc(f.catalog_ops.avg_price) + '" placeholder="1200"></label>' +
        '<label>Dispatch lead time <em class="req-star">*</em><select data-seller-field="catalog_ops.dispatch_lead_time">' + ['Same day', '24 hours', '48 hours'].map(t => '<option value="' + esc(t) + '" ' + (f.catalog_ops.dispatch_lead_time === t ? 'selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></label>' +
        '<label style="grid-column:1/-1">Website / Instagram <span class="opt-note">(Optional)</span><input data-seller-field="catalog_ops.website_or_instagram" value="' + esc(f.catalog_ops.website_or_instagram) + '" placeholder="https://yourbrand.com"></label>' +
        '<div style="grid-column:1/-1">' + salonUploadControl({ label: 'Sample Product Photos', bucket: 'seller_catalog_sample', formScope: 'seller', multiple: true, required: false, files: f.catalog_ops.sample_photos, uploadingKey: f.uploadingKey }) + '</div>' +
      '</div>' +
    '</section>' +

    '<section class="salon-reg-section">' +
      sectionHead('05', 'Policies & Authenticity Pledge', 'Define shelf life, shipping mode, and confirm escrow return & authenticity policies.') +
      '<div class="form-grid">' +
        '<label>Minimum remaining shelf life <em class="req-star">*</em><input data-seller-field="policies.min_shelf_life" required value="' + esc(f.policies.min_shelf_life) + '" placeholder="e.g. 12 months"></label>' +
        '<label>Shipping mode <em class="req-star">*</em><select data-seller-field="policies.shipping_mode">' + ['GlamGo Courier Pickup', 'Self-Ship with Tracking'].map(m => '<option value="' + esc(m) + '" ' + (f.policies.shipping_mode === m ? 'selected' : '') + '>' + esc(m) + '</option>').join('') + '</select></label>' +
      '</div>' +
      '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;margin-top:12px"><input type="checkbox" data-seller-field="policies.accept_7day_returns" ' + (f.policies.accept_7day_returns ? 'checked' : '') + '> I accept the GlamGo 7-day escrow return & replacement policy. <em class="req-star">*</em></label>' +
      '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;margin-top:8px;font-weight:600"><input type="checkbox" data-seller-field="authenticity_agreement" ' + (f.authenticity_agreement ? 'checked' : '') + '> I pledge all listed products are 100% authentic, sealed & within expiry. <em class="req-star">*</em></label>' +
    '</section>' +

    '<section class="salon-reg-section">' +
      sectionHead('06', 'Bank & Payout Details', 'Settlement bank account details (IFSC validated).') +
      '<div class="form-grid">' +
        '<label>Bank name <em class="req-star">*</em><input data-seller-field="payment_details.bank_name" required value="' + esc(f.payment_details.bank_name) + '" placeholder="e.g. ICICI Bank"></label>' +
        '<label>Account holder name <em class="req-star">*</em><input data-seller-field="payment_details.account_holder_name" required value="' + esc(f.payment_details.account_holder_name) + '" placeholder="Legal business or owner name"></label>' +
        '<label>Bank account number <em class="req-star">*</em><input data-seller-field="payment_details.account_number" required value="' + esc(f.payment_details.account_number) + '" autocomplete="off" placeholder="6 to 34 digits"></label>' +
        '<label>IFSC code <em class="req-star">*</em><input data-seller-field="payment_details.ifsc_code" required maxlength="11" value="' + esc(f.payment_details.ifsc_code) + '" placeholder="e.g. ICIC0000001" style="text-transform:uppercase"></label>' +
        '<label style="grid-column:1/-1">UPI ID <span class="opt-note">(Optional)</span><input data-seller-field="payment_details.upi_id" value="' + esc(f.payment_details.upi_id) + '" placeholder="brand@upi"></label>' +
        '<div style="grid-column:1/-1">' + salonUploadControl({ label: 'Cancelled Cheque / Bank Proof', bucket: 'bank_proof', formScope: 'seller', multiple: true, required: false, files: f.payment_details.bank_proof, uploadingKey: f.uploadingKey }) + '</div>' +
      '</div>' +
    '</section>' +

    '<div class="salon-reg-submit-bar">' +
      '<button class="btn btn-primary full" type="submit" ' + (f.submitting || f.uploadingKey ? 'disabled' : '') + '>' + (f.submitting ? 'Submitting Seller Application…' : 'Submit Seller Registration Application ' + icon('arrow', 17)) + '</button>' +
    '</div>' +
  '</form>';
}

const defaults = {
  signedIn: false,
  experience: 'home',
  audience: 'women',
  user: null,
  location:'Indiranagar, Bengaluru',
  locationCity: 'Bengaluru',
  locationManuallySet: false,
  locationPrompted: false,
  userCoords: null,
  walletCredits: 0,
  referralCode: '',
  salonDistanceFilter: 'all',
  addresses:[],
  wishlist:[],
  cart:{},
  bookings:[],
  orders:[],
  reviews:[],
  notifications:[],
  coupon:'',
  cartVariants:{},
  salonGalleryIndex: 0,
  partnerProfiles:{},
  partnerDrafts:[],
  availability:['Mon','Tue','Wed','Thu','Fri'],
  partnerOverview: null,
  partnerProProfile: null,
  partnerProServices: [],
  partnerProBookings: [],
  partnerSalonProfile: null,
  partnerSalonServices: [],
  partnerSalonStaff: [],
  partnerSalonBookings: [],
  editingPartnerService: null,
  partnerSellerProducts: [],
  partnerSellerOrders: [],
  partnerSellerListings: [],
  partnerSellerSuborders: [],
  partnerSellerReturns: [],
  partnerSellerMVFinancials: null,
  partnerServiceCatalog: [],
  partnerProductCatalog: [],
  productOffers: {},
  partnerFinancials: null,
  adminStats: null,
  adminUsers: [],
  adminDrafts: [],
  adminAuditLogs: [],
  adminBookings: [],
  adminOrders: [],
  adminServices: [],
  adminProducts: [],
  adminTab: 'overview',
  adminDraftFilter: 'ALL',
  adminUserFilter: 'ALL',
  adminUserSearch: ''
};

let saved = {};
try { saved = JSON.parse(localStorage.getItem('glamgo-state') || '{}'); } catch {}

const state = {
  ...defaults,
  ...saved,
  location: (!saved.locationManuallySet && (!saved.location || saved.location === 'Bandra West, Mumbai'))
    ? 'Indiranagar, Bengaluru'
    : (saved.location || 'Indiranagar, Bengaluru'),
  locationCity: (!saved.locationManuallySet && (!saved.location || saved.location === 'Bandra West, Mumbai'))
    ? 'Bengaluru'
    : (saved.locationCity || normalizeCity(saved.location || 'Indiranagar, Bengaluru')),
  locationManuallySet: Boolean(saved.locationManuallySet),
  locationPrompted: Boolean(saved.locationPrompted || saved.locationManuallySet),
  signedIn: Boolean((tokenStorage.get() || tokenStorage.getRefresh()) && saved.signedIn),
  experience: saved.experience || 'home',
  view: 'landing',
  mobileTab: 'home',
  onboardingStep: 1,
  publicMenu: false,
  modal: null,
  menu: false,
  mobileMenu: false,
  dashDrawerOpen: false,
  searchOpen: false,
  query: '',
  homeCategory: 'All',
  homeSort: 'featured',
  homeMinPrice: '',
  homeMaxPrice: '',
  salonCategory: 'All',
  salonSort: 'distance-asc',
  salonMinPrice: '',
  salonMaxPrice: '',
  salonDate: null,
  shopCategory: 'All',
  shopCollection: 'All',
  shopBrand: 'All',
  shopAvailability: 'all',
  shopSort: 'featured',
  shopMinPrice: '',
  shopMaxPrice: '',
  filterOpen: { home: false, salon: false, shop: false },
  filterDrawerOpen: false,
  filterDrawerDraft: null,
  activeNav: null,
  addedCartIds: {},
  addingCartId: null,
  quickViewProductId: null,
  quickSelectedVariants: {},
  selectedSalon: null,
  selectedProduct: null,
  productVariant: null,
  pdpTab: 'details',
  productReviews: {},
  listingReviews: {},
  accountTab: 'Overview',
  partnerRole: 'Professional',
  partnerTab: 'Overview',
  partnerOverview: null,
  partnerDrafts: [],
  partnerFinancials: null,
  partnerProProfile: null,
  partnerProServices: [],
  partnerProBookings: [],
  partnerSalonProfile: null,
  partnerSalonServices: [],
  partnerSalonStaff: [],
  partnerSalonBookings: [],
  editingPartnerService: null,
  partnerSellerProducts: [],
  partnerSellerOrders: [],
  partnerSellerListings: [],
  partnerSellerSuborders: [],
  partnerSellerReturns: [],
  partnerSellerMVFinancials: null,
  partnerDataReady: false,
  partnerServiceCatalog: [],
  partnerProductCatalog: [],
  partnerAvailabilityReady: false,
  availability: [],
  booking: null,
  checkoutPayment: 'UPI',
  authMode: 'whatsapp',
  authWaStage: 'request',
  authWaSessionId: '',
  authWaCode: '',
  authWaUrl: '',
  authWaEnabled: null,
  authResetStage: 'request',
  authResetEmail: '',
  authDevHint: '',
  otpResendUntil: 0,
  searchShowAll: false,
  applyWalletCredit: false,
  rescheduleBooking: null,
  proVerifyBookingId: null,
  proVerifiedArrival: {},
  adminStats: null,
  adminUsers: [],
  adminDrafts: [],
  adminAuditLogs: [],
  adminBookings: [],
  adminOrders: [],
  adminServices: [],
  adminProducts: [],
  adminTab: 'overview',
  adminDraftFilter: 'ALL',
  adminUserFilter: 'ALL',
  adminUserSearch: '',
  selectedDraftId: null,
  appDownloadModal: false,
  appSharePhone: '',
  appShareStatus: '',
  appShareError: '',
  appBannerDismissed: isAppBannerDismissed(),
  aiChatOpen: false,
  aiChatDraft: '',
  aiChatBusy: false,
  aiChatMessages: null,
  reviews: [],
  catalogFeedsLoading: {
    services: !services.length,
    professionals: !professionals.length,
    salons: !salons.length,
    products: !products.length
  },
  catalogLoading: !(services.length && professionals.length && salons.length && products.length),
  catalogErrors: { services: false, professionals: false, salons: false, products: false },
  checkoutBusy: false,
  selectedCheckoutAddressIdx: 0,
  pendingReservation: null,
  pendingCheckoutOrder: null,
  pendingCheckoutKey: null,
  pendingPaymentKey: null,
  couponDiscount: 0,
  paymentNotice: null,
  bookingBusy: false,
  pendingBooking: null,
  pendingBookingKey: null,
  bookingNotice: null,
  isOffline: typeof navigator !== 'undefined' ? navigator.onLine === false : false
};

const app = document.getElementById('app');
const persist = () => localStorage.setItem('glamgo-state', JSON.stringify(Object.fromEntries(Object.keys(defaults).map(k => [k,state[k]]))));
const toast = message => {
  const root = document.getElementById('toast-root');
  root.innerHTML = '';
  const isError = /incorrect|failed|invalid|unable|error|cannot|blocked|required|not available|expired|unauthorized/i.test(String(message || ''));
  const el = document.createElement('div');
  el.className = 'toast' + (isError ? ' toast-error' : '');
  el.innerHTML = icon(isError ? 'close' : 'check', 16) + esc(message);
  root.append(el);
  setTimeout(() => el.remove(), 3300);
};

const getDiscountPct = p => (p && Number(p.old) > Number(p.price) && Number(p.price) > 0) ? Math.round(((Number(p.old) - Number(p.price)) / Number(p.old)) * 100) : 0;
const getProductStock = (p, variant) => {
  if (!p) return 0;
  const vs = p.variant_stocks && typeof p.variant_stocks === 'object' ? p.variant_stocks : null;
  if (variant && vs && Object.prototype.hasOwnProperty.call(vs, variant)) return Number(vs[variant]);
  if (p.stock !== undefined && p.stock !== null) return Number(p.stock);
  return null;
};
const getStockInfo = (p, variant) => {
  const qty = getProductStock(p, variant);
  if (qty === null || !Number.isFinite(qty)) return { qty: null, soldOut: false, low: false, label: 'Availability at checkout' };
  if (qty <= 0) return { qty: 0, soldOut: true, low: false, label: 'Sold out' };
  if (qty <= 5) return { qty, soldOut: false, low: true, label: 'Low stock · ' + qty + ' left' };
  return { qty, soldOut: false, low: false, label: 'In stock' };
};
const getVariantHeading = (p, variants) => {
  if (!variants || !variants.length) return 'OPTION';
  const joined = variants.join(' ');
  if (/\d+\s?(ml|g|mg|oz|l)\b/i.test(joined)) return variants.length > 1 ? 'SELECT SIZE' : 'PACK SIZE';
  if (p && p.category === 'Makeup') return variants.length > 1 ? 'SELECT SHADE' : 'SHADE';
  return variants.length > 1 ? 'SELECT OPTION' : 'OPTION';
};
const shopCollections = [
  { id: 'All', label: 'All products' },
  { id: 'BESTSELLER', label: 'Best sellers' },
  { id: 'NEW', label: 'New arrivals' },
  { id: 'TRENDING', label: 'Trending' },
  { id: 'OFFERS', label: 'Offers' }
];
const matchesShopCollection = (p, col) => {
  if (!col || col === 'All') return true;
  if (col === 'OFFERS') return Number(p && p.old) > Number(p && p.price);
  const norm = String((p && p.tag) || '').toUpperCase().replace(/[\s_-]+/g, '');
  if (!norm) return false;
  if (col === 'BESTSELLER') return norm.includes('BEST');
  if (col === 'NEW') return norm.startsWith('NEW');
  if (col === 'TRENDING') return norm.includes('TREND');
  return norm === col.toUpperCase();
};
const SORT_OPTIONS = [
  ['featured', 'Featured'],
  ['alpha-asc', 'Alphabetically, A-Z'],
  ['alpha-desc', 'Alphabetically, Z-A'],
  ['price-asc', 'Price, low to high'],
  ['price-desc', 'Price, high to low']
];
const SALON_SORT_OPTIONS = [
  ['distance-asc', 'Distance: Near to far'],
  ...SORT_OPTIONS
];
const SORT_LABELS = Object.fromEntries(SALON_SORT_OPTIONS);
const isProductInStock = p => {
  if (!p || p.in_stock === false || p.soldOut === true) return false;
  const vs = Array.isArray(p.variants) && p.variants.length ? p.variants : null;
  if (vs) return vs.some(v => !getStockInfo(p, v).soldOut);
  return !getStockInfo(p, '').soldOut;
};
const matchesPriceRange = (rawPrice, minVal, maxVal) => {
  const hasMin = minVal !== '' && minVal != null && !Number.isNaN(Number(minVal));
  const hasMax = maxVal !== '' && maxVal != null && !Number.isNaN(Number(maxVal));
  if (!hasMin && !hasMax) return true;
  if (rawPrice == null || rawPrice === '' || Number.isNaN(Number(rawPrice))) return false;
  const priceNum = Number(rawPrice);
  if (hasMin && priceNum < Number(minVal)) return false;
  if (hasMax && priceNum > Number(maxVal)) return false;
  return true;
};
const sortFilteredItems = (list, sortKey, priceGetter, fallbackCompare = null) => {
  const out = [...list];
  if (sortKey === 'distance-asc') out.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
  else if (sortKey === 'alpha-asc') out.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
  else if (sortKey === 'alpha-desc') out.sort((a, b) => String(b.name || '').localeCompare(String(a.name || '')));
  else if (sortKey === 'price' || sortKey === 'price-asc') out.sort((a, b) => (priceGetter(a) ?? Infinity) - (priceGetter(b) ?? Infinity));
  else if (sortKey === 'price-desc') out.sort((a, b) => (priceGetter(b) ?? -1) - (priceGetter(a) ?? -1));
  else if (fallbackCompare) out.sort(fallbackCompare);
  return out;
};
const getFiltersForExp = exp => {
  if (exp === 'home') return { exp: 'home', category: state.homeCategory, sort: state.homeSort, minPrice: state.homeMinPrice, maxPrice: state.homeMaxPrice };
  if (exp === 'salon') return { exp: 'salon', category: state.salonCategory, distance: state.salonDistanceFilter || 'all', sort: state.salonSort, minPrice: state.salonMinPrice, maxPrice: state.salonMaxPrice };
  return { exp: 'shop', category: state.shopCategory, collection: state.shopCollection, brand: state.shopBrand, availability: state.shopAvailability || 'all', sort: state.shopSort, minPrice: state.shopMinPrice, maxPrice: state.shopMaxPrice };
};
const applyFiltersToExp = (exp, f) => {
  if (exp === 'home') {
    state.homeCategory = f.category || 'All';
    state.homeSort = f.sort || 'featured';
    state.homeMinPrice = f.minPrice ?? '';
    state.homeMaxPrice = f.maxPrice ?? '';
  } else if (exp === 'salon') {
    state.salonCategory = f.category || 'All';
    state.salonDistanceFilter = f.distance || 'all';
    state.salonSort = f.sort || 'featured';
    state.salonMinPrice = f.minPrice ?? '';
    state.salonMaxPrice = f.maxPrice ?? '';
  } else {
    state.shopCategory = f.category || 'All';
    state.shopCollection = f.collection || 'All';
    state.shopBrand = f.brand || 'All';
    state.shopAvailability = f.availability || 'all';
    state.shopSort = f.sort || 'featured';
    state.shopMinPrice = f.minPrice ?? '';
    state.shopMaxPrice = f.maxPrice ?? '';
  }
};
const defaultFiltersForExp = exp => {
  if (exp === 'home') return { exp: 'home', category: 'All', sort: 'featured', minPrice: '', maxPrice: '' };
  if (exp === 'salon') return { exp: 'salon', category: 'All', distance: 'all', sort: 'distance-asc', minPrice: '', maxPrice: '' };
  return { exp: 'shop', category: 'All', collection: 'All', brand: 'All', availability: 'all', sort: 'featured', minPrice: '', maxPrice: '' };
};
const getHomeServicePrice = s => (s?.starting_price != null && Number(s.starting_price) > 0) ? Number(s.starting_price) : (s?.price != null ? Number(s.price) : null);
const getFilteredHomeServices = (items = [], filters = null) => {
  const f = filters || getFiltersForExp('home');
  const filtered = (items || []).filter(s => {
    if (f.category && f.category !== 'All' && s.category !== f.category) return false;
    if (!matchesPriceRange(getHomeServicePrice(s), f.minPrice, f.maxPrice)) return false;
    return true;
  });
  return sortFilteredItems(filtered, f.sort, getHomeServicePrice);
};
const getFilteredSalons = (items = [], filters = null) => {
  const f = filters || getFiltersForExp('salon');
  const maxKm = !f.distance || f.distance === 'all'
    ? Infinity
    : f.distance === 'nearest'
      ? NEAR_SALON_RADIUS_KM
      : Number(f.distance || Infinity);
  const filtered = (items || []).filter(s => {
    if (f.category && f.category !== 'All' && !(Array.isArray(s.services) && s.services.includes(f.category))) return false;
    if (maxKm !== Infinity && !(s.distanceKm != null && s.distanceKm <= maxKm)) return false;
    if (!matchesPriceRange(s.price != null && Number(s.price) > 0 ? Number(s.price) : null, f.minPrice, f.maxPrice)) return false;
    return true;
  });
  return sortFilteredItems(filtered, f.sort, s => (s.price != null && Number(s.price) > 0 ? Number(s.price) : null), (a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
};
const getFilteredShopProducts = (items = products, filters = null) => {
  const f = filters || getFiltersForExp('shop');
  const normShopCat = val => {
    const k = String(val || '').trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (k === 'beard' || k === 'beardcare') return 'beardcare';
    if (k === 'hair' || k === 'haircare') return 'haircare';
    if (k === 'skin' || k === 'skincare') return 'skincare';
    if (k === 'body' || k === 'bodycare') return 'bodycare';
    if (k === 'tools' || k === 'beautytools') return 'beautytools';
    return k;
  };
  const wantedCat = f.category && f.category !== 'All' ? normShopCat(f.category) : '';
  const filtered = (items || []).filter(p => {
    if (wantedCat && normShopCat(p.category) !== wantedCat) return false;
    if (f.brand && f.brand !== 'All' && String(p.brand || '').trim().toLowerCase() !== String(f.brand || '').trim().toLowerCase()) return false;
    if (!matchesShopCollection(p, f.collection)) return false;
    if (f.availability === 'in_stock' && !isProductInStock(p)) return false;
    if (f.availability === 'out_of_stock' && isProductInStock(p)) return false;
    if (!matchesPriceRange(p.price, f.minPrice, f.maxPrice)) return false;
    return true;
  });
  return sortFilteredItems(filtered, f.sort, p => (p.price != null ? Number(p.price) : null));
};
const trapFocusIn = (container, e) => {
  if (!container || e.key !== 'Tab') return;
  const focusables = Array.from(container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(el => el.offsetParent !== null);
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (e.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (document.activeElement === last || !container.contains(document.activeElement))) {
    e.preventDefault();
    first.focus();
  }
};
const getRelatedProducts = (p, limit = 3) => p ? products.filter(item => matchesAudience(item) && item.id !== p.id && item.category === p.category).slice(0, limit) : [];
const parseIngredientsList = raw => String(raw || '').split(/[,;•\n]+/).map(s => s.trim()).filter(Boolean);
const ensureProductExtras = id => {
  if (!id) return;
  if (isPreviewId(id)) {
    state.productOffers = state.productOffers || {};
    state.productReviews = state.productReviews || {};
    state.productOffers[id] = { offers: [] };
    state.productReviews[id] = { loading: false, items: [] };
    return;
  }
  if (!state.productOffers) state.productOffers = {};
  if (!Object.prototype.hasOwnProperty.call(state.productOffers, id)) {
    state.productOffers[id] = { offers: [] };
    apiGetProductOffers(id).then(res => {
      state.productOffers[id] = res || { offers: [] };
      if (state.view === 'product-detail' && state.selectedProduct === id) render();
    }).catch(e => console.warn('[ProductOffers]', e));
  }
  if (!state.productReviews) state.productReviews = {};
  if (!Object.prototype.hasOwnProperty.call(state.productReviews, id)) {
    state.productReviews[id] = { loading: true, items: [] };
    apiGetReviews(id, 'product').then(res => {
      state.productReviews[id] = { loading: false, items: Array.isArray(res) ? res : (res?.reviews || []) };
      if (state.view === 'product-detail' && state.selectedProduct === id) render();
    }).catch(() => {
      state.productReviews[id] = { loading: false, error: true, items: [] };
      if (state.view === 'product-detail' && state.selectedProduct === id) render();
    });
  }
};
const ensureListingReviews = (type, id) => {
  const key = `${type}:${id}`;
  if (state.listingReviews[key]) return;
  if (isPreviewId(id)) { state.listingReviews[key] = { loading: false, items: [] }; return; }
  state.listingReviews[key] = { loading: true, items: [] };
  apiGetReviews(id, type).then(items => {
    state.listingReviews[key] = { loading: false, items: Array.isArray(items) ? items : [] };
  }).catch(() => {
    state.listingReviews[key] = { loading: false, error: true, items: [] };
  }).finally(() => {
    if ((type === 'service' && state.view === 'service-detail' && String(state.selectedService) === String(id)) ||
        (type === 'salon' && state.view === 'salon-detail' && String(state.selectedSalon) === String(id))) render();
  });
};
const listingReviewSection = (type, id) => {
  const reviews = state.listingReviews[`${type}:${id}`];
  const body = !reviews || reviews.loading ? '<p>Loading customer reviews…</p>'
    : reviews.error ? '<p>Reviews could not be loaded right now.</p>'
    : !reviews.items.length ? '<p>No reviews yet — be the first to share your experience.</p>'
    : '<div class="pdp-review-list">'+reviews.items.map(r=>'<article class="pdp-review-item"><div class="pdp-review-head"><strong>'+esc(r.user_name || 'GlamGo customer')+'</strong><span class="rating">'+icon('star',14)+' '+esc(r.rating)+'/5</span></div>'+(r.comment?'<p>'+esc(r.comment)+'</p>':'')+'</article>').join('')+'</div>';
  return '<section class="detail-block"><h2>Customer reviews</h2>'+body+'</section>';
};
const getActiveSubnavKey = () => {
  if (state.view === 'landing') {
    return state.activeNav || 'landing';
  }
  if (state.view === 'account' && state.experience === 'salon' && state.accountTab === 'My bookings') return 'account-bookings';
  return '';
};
const syncSubnavActive = () => {
  const activeKey = getActiveSubnavKey();
  document.querySelectorAll('.subnav-links button[data-nav-key]').forEach(btn => {
    const isActive = Boolean(activeKey && btn.dataset.navKey === activeKey);
    btn.classList.toggle('active', isActive);
    if (isActive) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
};
let pendingAuthResume = null;
const PROTECTED_VIEWS = new Set(['checkout', 'account', 'order-success', 'booking-success', 'tracking', 'partner', 'admin']);
const PUBLIC_EXPERIENCE_ROUTES = {
  '#shop': 'shop',
  '/shop': 'shop',
  '#home': 'home',
  '/home': 'home',
  '#services': 'home',
  '/services': 'home',
  '#salons': 'salon',
  '/salons': 'salon'
};
const routeHashForExperience = id => '#' + (id === 'salon' ? 'salons' : id);
function applyRouteFromLocation() {
  const hash = window.location.hash;
  const path = window.location.pathname;
  const exp = PUBLIC_EXPERIENCE_ROUTES[hash] || PUBLIC_EXPERIENCE_ROUTES[path];
  if (exp) {
    state.experience = exp;
    state.view = 'landing';
    state.activeNav = 'landing';
    return true;
  }
  if (hash === '#onboarding' || path === '/onboarding') {
    state.view = 'onboarding';
    return true;
  }
  const prodMatch = (hash || '').match(/^#product\/([^/?#]+)$/) || (path || '').match(/^\/product\/([^/?#]+)$/);
  if (prodMatch) {
    state.experience = 'shop';
    state.selectedProduct = decodeURIComponent(prodMatch[1]);
    state.productVariant = null;
    state.pdpTab = 'details';
    state.view = 'product-detail';
    ensureProductExtras(state.selectedProduct);
    return true;
  }
  return false;
}
function requireAuth(resume = null, message = 'Please sign in to continue.') {
  if (state.signedIn) return true;
  pendingAuthResume = resume;
  state.view = 'auth';
  state.modal = null;
  state.menu = false;
  state.mobileMenu = false;
  render();
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (message) toast(message);
  return false;
}
const setExperience = id => { state.experience = id; state.view = 'landing'; state.activeNav = 'landing'; state.modal = null; state.menu = false; state.mobileMenu = false; state.filterDrawerOpen = false; state.filterDrawerDraft = null; state.searchOpen = false; persist(); if (!isNativeApp() && window.location.protocol !== 'file:') window.history.replaceState(null, '', '/' + routeHashForExperience(id)); render(); window.scrollTo({top:0,behavior:'instant'}); };
const navigate = view => { state.view = view; if (view === 'landing' && !state.activeNav) state.activeNav = 'landing'; state.modal = null; state.menu = false; state.mobileMenu = false; state.filterDrawerOpen = false; state.filterDrawerDraft = null; render(); window.scrollTo({top:0,behavior:'instant'}); };
const image = (src, alt, cls='') => '<img class="'+esc(cls)+'" src="'+esc(src)+'" alt="'+esc(alt)+'" decoding="sync">';
const button = (label, action, cls='btn-primary', attrs='') => '<button class="btn '+cls+'" data-action="'+action+'" '+attrs+'>'+label+'</button>';
const sectionHead = (eyebrow,title,sub='',action='') => '<div class="section-head"><div><p class="eyebrow">'+eyebrow+'</p><h2>'+title+'</h2>'+(sub?'<p class="section-sub">'+sub+'</p>':'')+'</div>'+action+'</div>';

const empty = (symbol,title,text,action='') => '<div class="empty-state"><div class="empty-symbol">'+icon(symbol,28)+'</div><h3>'+title+'</h3><p>'+text+'</p>'+action+'</div>';
const catalogLoadingState = label => '<div class="catalog-loading-panel" role="status" aria-live="polite"><div class="gg-spinner" aria-hidden="true" style="margin:0 auto 10px"></div><p>Curating live '+esc(label)+'...</p></div>';
const catalogUnavailableState = (title, message = 'Live inventory could not be loaded right now. Please try again in a moment.') => '<div class="catalog-unavailable">'+empty('bag', title + ' unavailable', message, button('Retry loading '+icon('arrow',16), 'retry-catalog', 'btn-primary'))+'</div>';
const canSafelyBackgroundRender = () => {
  // Public content is static and does not need replacing as catalog feeds arrive.
  if (state.view === 'public') return false;
  if (state.modal || state.mobileMenu || state.filterDrawerOpen || state.aiChatOpen) return false;
  const active = document.activeElement;
  if (active && app.contains(active) && ['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName)) return false;
  return true;
};
const syncOverallCatalogLoading = () => {
  const f = state.catalogFeedsLoading;
  state.catalogLoading = Boolean(f.services || f.professionals || f.salons || f.products);
};
let catalogRequestGeneration = 0;
async function loadCatalogFeeds() {
  const generation = ++catalogRequestGeneration;
  services = []; professionals = []; salons = []; products = [];
  state.catalogErrors = { services: false, professionals: false, salons: false, products: false };
  state.catalogFeedsLoading = {
    services: true,
    professionals: true,
    salons: true,
    products: true
  };
  state.catalogLoading = true;
  let deferredRender = false;
  const refreshUI = () => {
    syncOverallCatalogLoading();
    if (canSafelyBackgroundRender()) render();
    else if (state.modal === 'search') {
      const searchEl = document.getElementById('global-search');
      const hadFocus = document.activeElement === searchEl;
      const selStart = hadFocus ? searchEl.selectionStart : null;
      render();
      if (hadFocus) {
        const nextEl = document.getElementById('global-search');
        if (nextEl) {
          nextEl.focus();
          if (selStart !== null) nextEl.setSelectionRange(selStart, selStart);
        }
      }
    }
    else deferredRender = true;
  };
  const fetchFeed = (key, fetcher, applyValue) =>
    Promise.resolve().then(fetcher).then(data => {
      if (generation !== catalogRequestGeneration) return;
      if (!Array.isArray(data)) throw new Error('Invalid catalogue response');
      applyValue(data);
      state.catalogErrors[key] = false;
    }).catch(() => {
      if (generation !== catalogRequestGeneration) return;
      applyValue([]);
      state.catalogErrors[key] = true;
    }).finally(() => {
      if (generation !== catalogRequestGeneration) return;
      state.catalogFeedsLoading[key] = false;
      refreshUI();
    });

  const userCity = currentLocationCity();
  const coords = Array.isArray(state.userCoords) ? state.userCoords : null;
  const withDemo = async (remoteFetcher, demoPath) => {
    const live = await remoteFetcher();
    if (!hasLocalDemo) return live;
    try {
      const res = await fetch('/preview-api' + demoPath);
      if (!res.ok) throw new Error('Local demo unavailable');
      const local = await res.json();
      if (!Array.isArray(local)) throw new Error('Invalid demo response');
      const ids = new Set(live.map(item => String(item.id)));
      return [...live, ...local.filter(item => isPreviewId(item.id) && item.audience === 'men' && !ids.has(String(item.id)))];
    } catch (err) { console.warn('[Local preview]', err.message); return live; }
  };
  await Promise.allSettled([
    fetchFeed('services', () => withDemo(() => apiGetServices(null, null, userCity), '/catalog/services?city='+encodeURIComponent(userCity)), v => { services = v; }),
    fetchFeed('professionals', () => apiGetProfessionals(userCity), v => { professionals = v.filter(p => String(p.name || '').trim().toLowerCase() !== 'glamgo admin'); }),
    fetchFeed('salons', () => withDemo(() => apiGetCatalogSalons({ city: userCity, lat: coords?.[0], lng: coords?.[1] }), '/catalog/salons?city='+encodeURIComponent(userCity)), v => { salons = v; }),
    fetchFeed('products', () => withDemo(apiGetProducts, '/products/'), v => { products = v; })
  ]);
  if (generation !== catalogRequestGeneration) return;
  state.catalogLoading = false;
  if (deferredRender && canSafelyBackgroundRender()) render();
}

let razorpayLoadPromise = null;
function ensureRazorpayLoaded(timeoutMs = 8000) {
  if (typeof window.Razorpay === 'function') return Promise.resolve(true);
  if (razorpayLoadPromise) return razorpayLoadPromise;
  razorpayLoadPromise = new Promise(resolve => {
    const finish = ok => {
      if (!ok) razorpayLoadPromise = null;
      resolve(ok);
    };
    const existing = Array.from(document.scripts || []).find(s => (s.src || '').includes('checkout.razorpay.com/v1/checkout.js'));
    if (existing && existing.dataset?.error !== '1' && existing.dataset?.loaded !== '1') {
      const timer = setTimeout(() => finish(typeof window.Razorpay === 'function'), timeoutMs);
      existing.addEventListener('load', () => { clearTimeout(timer); finish(typeof window.Razorpay === 'function'); }, { once: true });
      existing.addEventListener('error', () => { clearTimeout(timer); finish(false); }, { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    const timer = setTimeout(() => finish(typeof window.Razorpay === 'function'), timeoutMs);
    script.onload = () => {
      script.dataset.loaded = '1';
      clearTimeout(timer);
      finish(typeof window.Razorpay === 'function');
    };
    script.onerror = () => {
      script.dataset.error = '1';
      clearTimeout(timer);
      finish(false);
    };
    document.head.appendChild(script);
  });
  return razorpayLoadPromise;
}
const makeCartKey = (productId, variant = '', listingId = null) =>
  `${productId}::${String(variant || '').trim()}::${listingId || ''}`;
const parseCartKey = key => {
  const raw = String(key || '');
  if (!raw.includes('::')) {
    const p = products.find(x => x.id === raw);
    const v = state.cartVariants?.[raw] || (p?.variants?.[0] || '');
    const lid = (v && p?.variant_listings?.[v]) || p?.default_listing_id || null;
    return { productId: raw, variant: v, listingId: lid ? Number(lid) : null };
  }
  const [productId, variant, lidStr] = raw.split('::');
  return {
    productId,
    variant: variant || '',
    listingId: lidStr ? Number(lidStr) : null
  };
};
const resolveCartListingMeta = (p, variant = '', explicitListingId = null) => {
  const offers = state.productOffers?.[p?.id]?.offers || [];
  const chosenListingId =
    explicitListingId ||
    (variant && p?.variant_listings?.[variant]) ||
    p?.default_listing_id ||
    null;
  const offer = offers.find(o => Number(o.id) === Number(chosenListingId));
  const unitPrice = offer ? Number(offer.price) : Number(p?.price || 0);
  const sellerName = offer?.seller_name || '';
  return { listingId: chosenListingId ? Number(chosenListingId) : null, unitPrice, sellerName };
};
const getCartEntries = () =>
  Object.entries(state.cart || {})
    .filter(([, qty]) => Number(qty) > 0)
    .map(([key, qty]) => {
      const parsed = parseCartKey(key);
      const product = products.find(p => p.id === parsed.productId);
      if (!product) return null;
      const variant = parsed.variant || (product.variants?.[0] || '');
      const meta = resolveCartListingMeta(product, variant, parsed.listingId);
      return {
        key,
        product,
        productId: parsed.productId,
        variant,
        listingId: meta.listingId,
        sellerName: meta.sellerName,
        qty: Number(qty),
        unitPrice: meta.unitPrice,
        lineTotal: meta.unitPrice * Number(qty)
      };
    })
    .filter(Boolean);
const getCartItemsFingerprint = entries =>
  JSON.stringify((entries || []).map(e => ({ k: e.key, q: e.qty })).sort((a, b) => a.k.localeCompare(b.k)));
const invalidateCheckoutState = (resetReservation = true) => {
  if (resetReservation) state.pendingReservation = null;
  state.pendingCheckoutOrder = null;
  state.pendingCheckoutKey = null;
  state.pendingPaymentKey = null;
  state.paymentNotice = null;
};
async function ensureCheckoutReservation(force = false) {
  const entries = getCartEntries();
  if (entries.some(entry => isPreviewId(entry.productId))) { toast('Remove demo items before checking out with real products.'); return null; }
  if (!entries.length) return null;
  const fp = getCartItemsFingerprint(entries);
  const existing = state.pendingReservation;
  if (!force && existing && existing.fingerprint === fp) {
    if (existing.loading) return null;
    if (existing.data) {
      const expMs = new Date(existing.data.expires_at).getTime();
      if (!Number.isNaN(expMs) && expMs - Date.now() > 15000) {
        return existing.data;
      }
    }
  }
  state.pendingReservation = { fingerprint: fp, loading: true, error: null, data: null };
  render();
  try {
    const resItems = entries.map(e => ({
      listing_id: e.listingId || null,
      product_id: e.productId,
      variant_name: e.variant || '',
      qty: e.qty
    }));
    const data = await apiReserveInventory(resItems);
    state.pendingReservation = { fingerprint: fp, loading: false, error: null, data };
    render();
    return data;
  } catch (err) {
    state.pendingReservation = {
      fingerprint: fp,
      loading: false,
      error: err.message || 'Unable to verify live seller inventory right now.',
      data: null
    };
    render();
    return null;
  }
}
const countCart = () => Object.values(state.cart || {}).reduce((a, b) => a + Number(b || 0), 0);
const cartTotal = () => getCartEntries().reduce((sum, e) => sum + e.lineTotal, 0);
const dateOptions = () => Array.from({length:6},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i+1);const val=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return {value:val,day:d.toLocaleDateString('en-IN',{weekday:'short'}),date:d.getDate(),month:d.toLocaleDateString('en-IN',{month:'short'})};});
const formatDate = value => new Date(value+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});

function onboarding(){
  return '<div class="onboarding"><div class="onboard-top"><a class="wordmark" href="#" data-action="onboarding"><img src="./assets/glamgo-logo.png" alt="GLAMGO" class="brand-logo-img"></a><div class="onboard-top-right"><span>YOUR BEAUTY. YOUR WAY.</span>'+button((state.signedIn?'My account ':'Sign in ')+icon('user',17),'account','btn-text')+'</div></div><div class="onboard-intro"><p class="eyebrow line-eyebrow">THREE EXPERIENCES. ONE BEAUTIFUL WORLD.</p><h1>Beauty is yours <em>to define.</em></h1><p>Where would you like to begin today?</p></div><div class="experience-grid">'+experiences.map(x=>'<button class="experience-card" data-action="experience" data-id="'+x.id+'"><div class="experience-photo">'+image(x.img,x.title)+'</div><div class="experience-content"><span class="eyebrow">'+x.eyebrow+'</span><h2>'+x.title+'</h2><p>'+x.desc+'</p><span class="experience-link">'+x.cta+' '+icon('arrow',18)+'</span></div></button>').join('')+'</div><div class="onboard-bottom"><span>ONE ACCOUNT. EVERY SIDE OF BEAUTY.</span><span>CURATED WITH CARE &nbsp; · &nbsp; MADE FOR YOU</span></div></div>';
}

function auth(){
  const mode = state.authMode || 'whatsapp';
  const heading = mode==='signup'
    ? 'Create your account'
    : mode==='whatsapp'
      ? 'Sign in with WhatsApp.'
      : mode==='email_otp'
        ? 'Sign in with Email OTP.'
        : mode==='reset'
          ? 'Reset your password.'
          : 'A beautiful place to begin.';
  const sub = mode==='whatsapp'
    ? '1-Tap verification via WhatsApp — no SMS fees or typing OTPs.'
    : mode==='email_otp'
      ? 'Enter your email to receive a 6-digit code. Real inboxes only.'
      : mode==='reset'
        ? 'Request a 6-digit verification code to set a new password.'
        : 'Find exceptional care at home, discover salons and shop your favourites.';
  const methodPills = mode!=='signup'
    ? '<div class="filter-row" style="margin-bottom:18px">' +
        '<button type="button" class="filter-chip '+(mode==='whatsapp'?'active':'')+'" data-action="auth-mode-set" data-id="whatsapp">WhatsApp</button>' +
        '<button type="button" class="filter-chip '+(mode==='email_otp'?'active':'')+'" data-action="auth-mode-set" data-id="email_otp">Email OTP</button>' +
        '<button type="button" class="filter-chip '+(mode==='signin'?'active':'')+'" data-action="auth-mode-set" data-id="signin">Password</button>' +
      '</div>'
    : '';
  const hint = state.authDevHint
    ? '<p class="booking-meta-note" style="margin-bottom:12px;color:var(--terracotta-deep);font-weight:600">' + esc(state.authDevHint) + '</p>'
    : '';
  const authErrorHtml = state.authError
    ? '<div role="alert" style="margin-bottom:14px;padding:10px 12px;border:1px solid #f1c4c4;background:#fff2f2;color:#9a2c2c;font-size:13px;font-weight:600">' + esc(state.authError) + '</div>'
    : '';
  const resendCooldown = getOtpCooldownSeconds();
  const desktopResendHtml = (actionName, label = 'Resend OTP') =>
    '<div class="otp-resend-row">' +
      '<span>Didn\'t receive the code?</span>' +
      '<button type="button" id="otp-resend-btn" class="otp-resend-btn" data-action="' + actionName + '" data-resend-label="' + esc(label) + '"' + (resendCooldown > 0 ? ' disabled' : '') + '>' +
        (resendCooldown > 0 ? esc(label) + ' in ' + resendCooldown + 's' : esc(label)) +
      '</button>' +
    '</div>';
  let formHtml = '';
  if(mode==='whatsapp'){
    if(state.authWaEnabled === false){
      formHtml =
        '<div style="padding:18px;border:1px solid var(--border);border-radius:14px;background:var(--surface,#fff);text-align:center">' +
          '<p style="margin:0 0 6px;font-weight:700;font-size:15px">WhatsApp Login activating soon</p>' +
          '<p style="margin:0 0 14px;font-size:13px;color:var(--muted);line-height:1.5">1-Tap WhatsApp Login is being activated on this server — sign in instantly with Email OTP or Password right now.</p>' +
          '<button type="button" class="btn btn-primary full" data-action="auth-mode-set" data-id="email_otp">Continue with Email OTP '+icon('arrow',17)+'</button>' +
        '</div>';
    } else if(state.authWaStage === 'verify'){
      formHtml =
        '<div style="padding:18px;border:1px solid var(--border);border-radius:14px;background:var(--surface,#fff);text-align:center">' +
          '<p style="margin:0 0 6px;font-weight:700;font-size:15px">Waiting for WhatsApp confirmation…</p>' +
          '<p style="margin:0 0 12px;font-size:13px;color:var(--muted);line-height:1.5">Tap <strong>Send</strong> in WhatsApp on the prefilled message containing this code. You’ll sign in automatically.</p>' +
          '<div style="display:inline-block;padding:9px 18px;border-radius:10px;border:1px solid #c6a15b;background:#faf6f0;font-weight:800;font-size:18px;letter-spacing:0.14em;margin-bottom:14px">'+esc(state.authWaCode||'')+'</div>' +
          '<button type="button" class="btn btn-primary full" style="background:#1E8E4E;border-color:#1E8E4E;color:#fff" data-action="auth-whatsapp-open">Open WhatsApp Again '+icon('arrow',17)+'</button>' +
          '<p class="auth-switch"><button type="button" data-action="auth-whatsapp-cancel">Cancel</button></p>' +
        '</div>';
    } else {
      formHtml =
        '<div style="padding:18px;border:1px solid var(--border);border-radius:14px;background:var(--surface,#fff);text-align:center">' +
          '<p style="margin:0 0 14px;font-size:13px;color:var(--muted);line-height:1.5">Tap below to open WhatsApp and hit <strong>Send</strong> on the prefilled verification message — you’ll be signed in automatically.</p>' +
          '<button type="button" class="btn btn-primary full" style="background:#1E8E4E;border-color:#1E8E4E;color:#fff" data-action="auth-whatsapp-start">Continue with WhatsApp '+icon('arrow',17)+'</button>' +
          '<p class="auth-switch"><button type="button" data-action="auth-mode-set" data-id="email_otp">Prefer Email OTP instead?</button></p>' +
        '</div>';
    }
  } else if(mode==='email_otp'){
    formHtml = state.authEmailOtpStage==='verify'
      ? '<p style="margin-bottom:8px;font-size:13px">Code sent to <strong>'+esc(state.authEmailOtpEmail)+'</strong></p>' +
        '<p style="margin-bottom:14px;font-size:12.5px;color:var(--muted);line-height:1.5;">Please check your email inbox and enter the 6-digit verification code below.</p>' +
        '<form id="auth-email-otp-verify-form"><label>6-digit OTP<input name="otp" id="auth-otp-input" inputmode="numeric" pattern="[0-9]{6}" minlength="6" maxlength="6" required placeholder="Enter 6-digit OTP" autocomplete="one-time-code" value=""></label><button class="btn btn-primary full" type="submit">Verify &amp; Sign in '+icon('arrow',17)+'</button></form>' +
        desktopResendHtml('auth-email-otp-resend', 'Resend OTP') +
        '<p class="auth-switch"><button type="button" data-action="auth-email-otp-restart">Use a different email address</button></p>'
      : '<form id="auth-email-otp-request-form"><p style="margin-bottom:12px;font-size:12.5px;color:var(--muted);line-height:1.5;">Enter your real email. We verify active mail exchange servers and send a 6-digit code.</p><label>Email address<input name="email" type="email" required placeholder="you@example.com" autocomplete="email" value="'+esc(state.authEmailOtpEmail||'')+'"></label><button class="btn btn-primary full" type="submit">Send Email OTP '+icon('arrow',17)+'</button></form>';
  } else if(mode==='reset'){
    formHtml = state.authResetStage==='confirm'
      ? '<p style="margin-bottom:12px;font-size:13px">Enter the 6-digit code sent to <strong>'+esc(state.authResetEmail)+'</strong></p>' + hint +
        '<form id="auth-reset-confirm-form"><label>6-digit reset code<input id="auth-reset-code-input" name="code" inputmode="numeric" pattern="[0-9]{6}" minlength="6" maxlength="6" required placeholder="Enter 6-digit code" autocomplete="one-time-code"></label><label>New password<div class="password-field"><input name="new_password" type="password" required minlength="6" placeholder="At least 6 characters" autocomplete="new-password"><button type="button" class="password-toggle" data-action="toggle-password" aria-label="Show password" aria-pressed="false">'+icon('eye',18)+'</button></div></label><button class="btn btn-primary full" type="submit">Reset password '+icon('arrow',17)+'</button></form>' +
        desktopResendHtml('auth-reset-resend', 'Resend code') +
        '<p class="auth-switch"><button type="button" data-action="auth-reset-restart">Use a different email</button></p>'
      : '<form id="auth-reset-request-form"><label>Account email address<input name="email" type="email" required placeholder="you@example.com" autocomplete="email" value="'+esc(state.authResetEmail||'')+'"></label><button class="btn btn-primary full" type="submit">Send reset code '+icon('arrow',17)+'</button></form>' +
        '<p class="auth-switch"><button type="button" data-action="auth-reset-enter-code">Already have a 6-digit code? Enter it</button></p>';
  } else {
    formHtml = '<form id="auth-form">' +
      (mode==='signup'?'<label>Full name<input name="name" required placeholder="Your full name" autocomplete="name"></label><label>Phone number<input name="phone" placeholder="Contact number"></label>':'') +
      '<label>Email address<input name="email" type="email" required placeholder="you@example.com" autocomplete="email"></label>' +
      '<label>Password<div class="password-field"><input name="password" type="password" required minlength="6" placeholder="At least 6 characters" autocomplete="'+(mode==='signup'?'new-password':'current-password')+'"><button type="button" class="password-toggle" data-action="toggle-password" aria-label="Show password" aria-pressed="false">'+icon('eye',18)+'</button></div></label>' +
      '<button class="btn btn-primary full" type="submit">'+(mode==='signup'?'Create account':'Sign in')+' '+icon('arrow',17)+'</button></form>' +
      (mode==='signin'?'<p class="auth-switch"><button type="button" data-action="auth-mode-set" data-id="reset">Forgot password?</button></p>':'');
  }
  const bottomSwitch = mode==='reset'
    ? '<p class="auth-switch"><button type="button" data-action="auth-mode-set" data-id="signin">Back to Email Sign In</button></p>'
    : '<p class="auth-switch">'+(mode==='signup'?'Already have an account?':'New to GlamGo?')+' <button data-action="auth-toggle">'+(mode==='signup'?'Sign in':'Create an account')+'</button></p>';
  return '<div class="auth-layout"><div class="auth-image">'+image(AUTH_IMG,'GlamGo beauty sanctuary')+'<div class="auth-image-copy"><a class="wordmark light" href="#onboarding" data-action="guest-browse"><img src="./assets/glamgo-logo-light.png" alt="GLAMGO" class="brand-logo-img"></a><h1>Your beauty.<br><em>Your way.</em></h1><p>One account for every side of beauty.</p></div></div><div class="auth-panel"><div class="auth-box"><p class="eyebrow">WELCOME TO GLAMGO</p><h2>'+heading+'</h2><p>'+sub+'</p>'+methodPills+authErrorHtml+formHtml+bottomSwitch+'<p class="auth-switch" style="margin-top:10px"><button data-action="guest-browse">← Continue browsing as guest</button></p></div></div></div>';
}

function header(){
  const activeExp = state.experience || 'home';
  const expTabs = [
    { id: 'home', label: 'At Home', full: 'At-home services' },
    { id: 'salon', label: 'Salons', full: 'Salons & parlours' },
    { id: 'shop', label: 'Shop', full: 'Beauty shopping' }
  ];
  const expSwitcherHtml = '<nav class="exp-switcher" aria-label="Switch experience">' +
    expTabs.map(t => '<button type="button" class="exp-pill'+(activeExp===t.id?' active':'')+'" data-action="experience" data-id="'+t.id+'"'+(activeExp===t.id?' aria-current="page"':'')+'>'+t.label+'</button>').join('') +
    '</nav>';
  const mobileExpBarHtml = '<nav class="mobile-exp-bar" aria-label="Switch experience">' +
    expTabs.map(t => '<button type="button" class="exp-pill'+(activeExp===t.id?' active':'')+'" data-action="experience" data-id="'+t.id+'"'+(activeExp===t.id?' aria-current="page"':'')+'>'+t.label+'</button>').join('') +
    '</nav>';
  const userInitials = state.user?.name ? state.user.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase() : 'GG';
  const accountBtn = state.signedIn
    ? '<button type="button" class="avatar-button" aria-label="My account" data-action="account">'+esc(userInitials)+'</button>'
    : '<button type="button" class="avatar-button" aria-label="Sign in" title="Sign in" data-action="account">'+icon('user',16)+'</button>';
  const activeKey = getActiveSubnavKey();
  const navBtn = (act, label, key, extraAttrs='') => '<button type="button" data-action="'+act+'" data-nav-key="'+key+'" class="'+(activeKey===key?'active':'')+'"'+(activeKey===key?' aria-current="page"':'')+(extraAttrs?' '+extraAttrs:'')+'>'+label+'</button>';
  const subnavHtml = state.view === 'landing'
    ? '<nav class="subnav" aria-label="Section navigation"><div class="subnav-links">' +
        (activeExp==='home'
          ? navBtn('landing','Overview','landing')+navBtn('scroll','Categories','categories','data-target="categories"')+navBtn('scroll','Services','popular','data-target="popular"')+navBtn('scroll','Professionals','professionals','data-target="professionals"')+navBtn('scroll','How it works','how','data-target="how"')
          : activeExp==='salon'
            ? navBtn('landing','Discover','landing')+navBtn('scroll','Categories','salon-categories','data-target="salon-categories"')+navBtn('scroll','Salons','salons','data-target="salons"')+navBtn('account-bookings','My bookings','account-bookings')
            : navBtn('shop-all','All products','landing')+navBtn('scroll','Categories','shop-categories','data-target="shop-categories"')+navBtn('scroll','Shelf','bestsellers','data-target="bestsellers"')) +
      '</div></nav>'
    : '';
  const cartCount = countCart();
  const wishCount = state.wishlist.length;
  const mobileDrawerHtml = state.mobileMenu
    ? '<div class="mobile-menu-backdrop" data-action="mobile-close"></div>' +
      '<div id="mobile-menu-drawer" class="mobile-menu" role="dialog" aria-modal="true" aria-label="Navigation menu">' +
        '<div class="mobile-menu-head"><span>MENU</span><button type="button" class="mobile-menu-close" data-action="mobile-close" aria-label="Close menu">'+icon('close',20)+'</button></div>' +
        '<div class="mobile-menu-group"><span class="mobile-menu-label">EXPERIENCES</span>' +
          expTabs.map(t => '<button type="button" class="mobile-menu-item'+(activeExp===t.id?' active':'')+'" data-action="experience" data-id="'+t.id+'">'+icon(t.id==='home'?'home':t.id==='salon'?'salon':'bag',18)+'<span>'+t.full+'</span>'+(activeExp===t.id?icon('check',16):icon('arrow',16))+'</button>').join('') +
        '</div>' +
        '<div class="mobile-menu-group"><span class="mobile-menu-label">YOUR GLAMGO</span>' +
          '<button type="button" class="mobile-menu-item" data-action="location">'+icon('pin',18)+'<span>'+esc(state.location)+'</span>'+icon('arrow',16)+'</button>' +
          '<button type="button" class="mobile-menu-item" data-action="account">'+icon('user',18)+'<span>'+(state.signedIn?'My account':'Sign in / Create account')+'</span>'+icon('arrow',16)+'</button>' +
          '<button type="button" class="mobile-menu-item" data-action="wishlist">'+icon('heart',18)+'<span>Wishlist'+(wishCount?' ('+wishCount+')':'')+'</span>'+icon('arrow',16)+'</button>' +
          '<button type="button" class="mobile-menu-item" data-action="notifications">'+icon('bell',18)+'<span>Notifications'+(state.notifications.length?' ('+state.notifications.length+')':'')+'</span>'+icon('arrow',16)+'</button>' +
          '<button type="button" class="mobile-menu-item" data-action="account-bookings">'+icon('calendar',18)+'<span>My bookings</span>'+icon('arrow',16)+'</button>' +
          '<button type="button" class="mobile-menu-item" data-action="orders">'+icon('bag',18)+'<span>My orders</span>'+icon('arrow',16)+'</button>' +
        '</div>' +
        '<div class="mobile-menu-group"><span class="mobile-menu-label">PARTNERS</span>' +
          '<button type="button" class="mobile-menu-item" data-action="partners">'+icon('spark',18)+'<span>Salon &amp; Partner Portal</span>'+icon('arrow',16)+'</button>' +
          (state.user?.role==='admin'?'<button type="button" class="mobile-menu-item" data-action="admin">'+icon('shield',18)+'<span>Command Centre</span>'+icon('arrow',16)+'</button>':'') +
        '</div>' +
      '</div>'
    : '';
  const cmsBannerHtml = (state.siteCms?.announcement_enabled === 'true' && String(state.siteCms?.announcement_text || '').trim())
    ? '<div class="gg-cms-banner">' + esc(state.siteCms.announcement_text) + (state.siteCms.featured_coupon ? ' · Use <strong>' + esc(state.siteCms.featured_coupon) + '</strong>' : '') + '</div>'
    : '';
  return '<div class="site-shell">' + cmsBannerHtml + '<header class="header">' +
    '<a class="wordmark" href="/" data-action="public-home" aria-label="GLAMGO Home"><img src="./assets/glamgo-logo.png" alt="GLAMGO" class="brand-logo-img"></a>' +
    expSwitcherHtml +
    '<div class="header-location"><button type="button" class="header-location-btn" data-action="location" aria-label="Change location: '+esc(state.location)+'">'+icon('pin',16)+'<span class="header-location-text">'+esc(state.location)+'</span>'+icon('chevron',14)+'</button></div>' +
    '<button type="button" class="header-search" data-action="search-open" aria-label="Search services, salons and products">'+icon('search',17)+'<span>Search GlamGo</span><kbd>⌘K</kbd></button>' +
    '<div class="header-actions">' +
      '<button type="button" class="icon-button mobile-search-icon" aria-label="Search" data-action="search-open">'+icon('search',20)+'</button>' +
      '<button type="button" class="icon-button wishlist-btn" aria-label="Wishlist'+(wishCount?' ('+wishCount+' saved)':'')+'" data-action="wishlist">'+icon('heart',20)+(wishCount?'<i></i>':'')+'</button>' +
      '<button type="button" class="icon-button notify-button" aria-label="Notifications'+(state.notifications.length?' ('+state.notifications.length+')':'')+'" data-action="notifications">'+icon('bell',20)+(state.notifications.length?'<i></i>':'')+'</button>' +
      '<button type="button" class="icon-button cart-btn" aria-label="Shopping bag'+(cartCount?' ('+cartCount+' items)':'')+'" data-action="cart">'+icon('bag',20)+(cartCount?'<b>'+cartCount+'</b>':'')+'</button>' +
      (state.user?.role==='admin'?'<button type="button" class="btn btn-outline btn-sm portal-btn admin-portal-btn" data-action="admin">Command Centre</button>':'') +
      '<button type="button" class="portal-link" data-action="partners">Partner portal</button>' +
      accountBtn +
    '</div>' +
    '<button type="button" id="mobile-menu-trigger" class="mobile-menu-button" data-action="mobile-toggle" aria-label="'+(state.mobileMenu?'Close menu':'Open menu')+'" aria-expanded="'+state.mobileMenu+'" aria-controls="mobile-menu-drawer">'+icon(state.mobileMenu?'close':'menu',22)+'</button>' +
  '</header>' +
  mobileExpBarHtml +
  subnavHtml +
  mobileDrawerHtml +
  '</div>';
}

function footer(){
  return '<footer class="footer"><div class="footer-grid"><div><a class="wordmark" href="/" data-action="public-home"><img src="./assets/glamgo-logo-light.png" alt="GLAMGO" class="brand-logo-img"></a><p>Beauty made personal, wherever you are.</p></div><div><h4>Explore</h4>'+experiences.map(x=>'<button type="button" data-action="experience" data-id="'+x.id+'">'+x.eyebrow.split('/ ')[1]+'</button>').join('')+'</div><div><h4>Your account</h4><button type="button" data-action="account">My profile</button><button type="button" data-action="account-bookings">My bookings</button><button type="button" data-action="orders">My orders</button><button type="button" data-action="wishlist">Wishlist</button></div><div><h4>GlamGo</h4><button type="button" data-action="partners">Partner with us</button>'+(state.user?.role==='admin'?'<button type="button" data-action="admin">Command Centre</button>':'')+'<button type="button" data-action="support">Customer support</button><button type="button" data-action="notifications">Notifications</button></div></div><div class="footer-bottom"><span>© '+new Date().getFullYear()+' GlamGo.</span></div></footer>';
}

function mobileNav(){
  const cartCount = countCart();
  const wishCount = state.wishlist.length;
  return '<nav class="mobile-bottom" aria-label="Mobile navigation">' +
    '<button type="button" data-action="landing" class="'+(state.view==='landing'?'active':'')+'">'+icon('home',20)+'<span>Explore</span></button>' +
    '<button type="button" data-action="search-open" class="'+(state.modal==='search'?'active':'')+'">'+icon('search',20)+'<span>Search</span></button>' +
    '<button type="button" data-action="wishlist" class="'+(state.view==='account'&&state.accountTab==='Wishlist'?'active':'')+'">'+icon('heart',20)+(wishCount?'<i></i>':'')+'<span>Wishlist</span></button>' +
    '<button type="button" data-action="cart" class="'+(state.view==='cart'||state.view==='checkout'?'active':'')+'">'+icon('bag',20)+(cartCount?'<b>'+cartCount+'</b>':'')+'<span>Bag</span></button>' +
    '<button type="button" data-action="account" class="'+(state.view==='account'&&state.accountTab!=='Wishlist'?'active':'')+'">'+icon('user',20)+'<span>Account</span></button>' +
  '</nav>';
}

function homeCard(s){
  const proName = s.professional_name || s.professional || s.pro_name || '';
  const priceLabel = s.starting_price != null && Number(s.starting_price) > 0
    ? 'From ' + money(s.starting_price)
    : money(s.price);
  return '<article class="service-card">' +
    '<button type="button" class="listing-image-button" data-action="service-detail" data-id="'+esc(s.id)+'" aria-label="View '+esc(s.name)+'">'+image(s.img,s.name,'card-img')+'</button>' +
    '<button type="button" class="wishlist-on-card '+(state.wishlist.includes(s.id)?'saved':'')+'" data-action="wish" data-id="'+esc(s.id)+'" aria-pressed="'+state.wishlist.includes(s.id)+'" aria-label="Save '+esc(s.name)+'">'+icon('heart',18)+'</button>' +
    '<div class="card-body">' +
      '<span class="card-kicker">'+esc(s.category)+'</span>' + audienceBadge(s) +
      '<h3>'+esc(s.name)+'</h3>' +
      '<div class="card-meta">'+icon('clock',14)+'<span>'+esc(s.duration)+'</span></div>' +
      (proName ? '<div class="card-pro">With '+esc(proName)+'</div>' : '') +
      '<div class="card-bottom"><strong>'+priceLabel+'</strong><button type="button" data-action="service-detail" data-id="'+esc(s.id)+'">View service '+icon('arrow',16)+'</button></div>' +
    '</div></article>';
}
function serviceDetail(){
  const s = services.find(x => String(x.id) === String(state.selectedService));
  if (!s) return '<main class="detail-page">'+backButton('landing','Back to services')+(state.catalogFeedsLoading.services?catalogLoadingState('service details'):state.catalogErrors.services?catalogUnavailableState('Service details'):empty('spark','Service unavailable','This service is no longer listed.'))+'</main>';
  const proName = s.professional_name || s.professional || s.pro_name || '';
  const userCity = currentLocationCity();
  const isBengaluru = userCity.toLowerCase() === 'bengaluru';
  return '<main class="detail-page">'+backButton('landing','Back to services') +
    '<div class="service-detail">' +
      '<div class="service-detail-image">'+image(s.img,s.name)+'</div>' +
      '<div class="service-detail-copy">' +
        '<p class="eyebrow">AT-HOME BEAUTY · '+esc(s.category)+'</p>' +
        '<h1>'+esc(s.name)+'</h1>' +
        (s.desc ? '<p class="service-detail-intro">'+esc(s.desc)+'</p>' : '') +
        '<div class="service-detail-facts">' +
          '<div><span>Price</span><strong>'+money(s.price)+'</strong></div>' +
          '<div><span>Duration</span><strong>'+esc(s.duration)+'</strong></div>' +
          (proName ? '<div><span>Specialist</span><strong>'+esc(proName)+'</strong></div>' : '<div><span>Location</span><strong>At your home</strong></div>') +
        '</div>' +
        (!isBengaluru
          ? '<div class="city-availability-banner" role="status" style="margin:14px 0"><div><strong>At-home services are currently available in Bengaluru only.</strong><span>You are browsing '+esc(userCity)+'. Switch to Bengaluru to book this ritual.</span></div></div>'
          : '<p class="service-detail-note">Choose a specialist, date, and preferred time in booking. Preferred times are subject to availability.</p>') +
        '<div class="service-detail-actions">' +
          (isBengaluru
            ? button('Book this service '+icon('arrow',17),'book-home','btn-primary','data-id="'+esc(s.id)+'"')
            : button('Switch to Bengaluru to book '+icon('arrow',17),'location-set','btn-primary','data-id="Indiranagar, Bengaluru"')) +
          '<button type="button" class="btn btn-outline" data-action="wish" data-id="'+esc(s.id)+'" aria-pressed="'+state.wishlist.includes(s.id)+'">'+icon('heart',17)+' '+(state.wishlist.includes(s.id)?'Saved':'Save service')+'</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
    listingReviewSection('service',s.id) +
  '</main>';
}

function professionalCard(p){
  const hasPrice = p.price != null && Number(p.price) > 0;
  return '<article class="pro-card">' +
    '<div class="pro-top">'+image(p.img,p.name,'pro-avatar')+'<div><h3>'+esc(p.name)+'</h3><span>'+esc(p.specialty)+'</span></div></div>' +
    audienceBadge(p) + (p.experience ? '<p>'+esc(p.experience)+'</p>' : '') +
    (hasPrice ? '<div class="pro-bottom"><span>From '+money(p.price)+'</span></div>' : '') +
    '<button type="button" class="pro-book" data-action="book-pro" data-id="'+p.id+'">Book with specialist '+icon('arrow',16)+'</button>' +
  '</article>';
}

const buildActiveFiltersForExp = (exp, f, visibleCollections = []) => {
  const list = [];
  if (exp === 'shop' && f.collection && f.collection !== 'All') {
    const colObj = visibleCollections.find(c => c.id === f.collection);
    list.push({ key: 'collection', label: (colObj ? colObj.label : f.collection), extra: 'data-exp="shop" data-key="collection"' });
  }
  if (f.category && f.category !== 'All') {
    const label = exp === 'shop' ? shopCategoryLabel(f.category) : f.category;
    list.push({ key: 'category', label, extra: 'data-exp="' + exp + '" data-key="category"' });
  }
  if (exp === 'shop' && f.brand && f.brand !== 'All') {
    list.push({ key: 'brand', label: f.brand, extra: 'data-exp="shop" data-key="brand"' });
  }
  if (exp === 'shop' && f.availability && f.availability !== 'all') {
    list.push({ key: 'availability', label: f.availability === 'in_stock' ? 'In stock' : 'Out of stock', extra: 'data-exp="shop" data-key="availability"' });
  }
  if (exp === 'salon' && f.distance && f.distance !== 'all') {
    const distMap = { '3': 'Within 3 km', '5': 'Within 5 km', nearest: 'Within 8 km', '10': 'Within 10 km', '15': 'Within 15 km' };
    list.push({ key: 'distance', label: distMap[f.distance] || ('Within ' + f.distance + ' km'), extra: 'data-exp="salon" data-key="distance"' });
  }
  if ((f.minPrice !== '' && f.minPrice != null) || (f.maxPrice !== '' && f.maxPrice != null)) {
    const minStr = f.minPrice !== '' && f.minPrice != null ? '₹' + esc(f.minPrice) : '₹0';
    const maxStr = f.maxPrice !== '' && f.maxPrice != null ? '₹' + esc(f.maxPrice) : 'Any';
    list.push({ key: 'price', label: minStr + ' – ' + maxStr, extra: 'data-exp="' + exp + '" data-key="price"' });
  }
  const defaultSort = exp === 'salon' ? 'distance-asc' : 'featured';
  if (f.sort && f.sort !== defaultSort) {
    list.push({ key: 'sort', label: SORT_LABELS[f.sort] || 'Sorted', extra: 'data-exp="' + exp + '" data-key="sort"' });
  }
  return list;
};

const renderFilterFieldsHtml = (exp, f, opts = {}, isDraft = false) => {
  const mode = isDraft ? 'draft' : 'live';
  const categories = opts.categories || [];
  const prefix = isDraft ? 'drawer-' + exp : 'panel-' + exp;
  const sortList = exp === 'salon' ? SALON_SORT_OPTIONS : SORT_OPTIONS;
  const sortHtml = '<details class="filter-group" open><summary>Sort by ' + icon('chevron', 14) + '</summary><div class="filter-list">' +
    sortList.map(([val, lbl]) => {
      const checked = f.sort === val || (val === 'price-asc' && f.sort === 'price');
      return '<label class="filter-radio-row"><input type="radio" name="' + prefix + '-sort" value="' + val + '" data-filter-exp="' + exp + '" data-filter-mode="' + mode + '" data-filter-field="sort"' + (checked ? ' checked' : '') + '><span>' + lbl + '</span></label>';
    }).join('') +
  '</div></details>';

  const categoryHtml = categories.length ? '<details class="filter-group" open><summary>Category ' + icon('chevron', 14) + '</summary><div class="filter-list">' +
    categories.map(c => {
      const lbl = exp === 'shop' ? shopCategoryLabel(c) : c;
      const checked = f.category === c;
      return '<label class="filter-radio-row"><input type="radio" name="' + prefix + '-category" value="' + esc(c) + '" data-filter-exp="' + exp + '" data-filter-mode="' + mode + '" data-filter-field="category"' + (checked ? ' checked' : '') + '><span>' + esc(lbl) + '</span></label>';
    }).join('') +
  '</div></details>' : '';

  const availabilityHtml = exp === 'shop' ? '<details class="filter-group" open><summary>Availability ' + icon('chevron', 14) + '</summary><div class="filter-list">' +
    [['in_stock', 'In stock'], ['out_of_stock', 'Out of stock']].map(([val, lbl]) => {
      const checked = f.availability === val;
      return '<label class="filter-check-row"><input type="checkbox" value="' + val + '" data-filter-exp="shop" data-filter-mode="' + mode + '" data-filter-field="availability"' + (checked ? ' checked' : '') + '><span>' + lbl + '</span></label>';
    }).join('') +
  '</div></details>' : '';

  const visibleCols = opts.collections || [];
  const collectionHtml = exp === 'shop' && visibleCols.length > 1 ? '<details class="filter-group" open><summary>Collection ' + icon('chevron', 14) + '</summary><div class="filter-list">' +
    visibleCols.map(col => '<label class="filter-radio-row"><input type="radio" name="' + prefix + '-collection" value="' + esc(col.id) + '" data-filter-exp="shop" data-filter-mode="' + mode + '" data-filter-field="collection"' + (f.collection === col.id ? ' checked' : '') + '><span>' + esc(col.label) + '</span></label>').join('') +
  '</div></details>' : '';

  const brands = opts.brands || [];
  const brandHtml = exp === 'shop' && brands.length > 2 ? '<details class="filter-group" open><summary>Brand ' + icon('chevron', 14) + '</summary><div class="filter-list">' +
    brands.map(b => '<label class="filter-radio-row"><input type="radio" name="' + prefix + '-brand" value="' + esc(b) + '" data-filter-exp="shop" data-filter-mode="' + mode + '" data-filter-field="brand"' + (f.brand === b ? ' checked' : '') + '><span>' + esc(b === 'All' ? 'All brands' : b) + '</span></label>').join('') +
  '</div></details>' : '';

  const distanceHtml = exp === 'salon' ? '<details class="filter-group" open><summary>Location &amp; distance ' + icon('chevron', 14) + '</summary>' +
    '<div class="filter-location-box">' +
      '<span class="filter-location-current">' + icon('pin', 13) + ' ' + esc(state.location) + '</span>' +
      '<div class="filter-location-actions">' +
        '<button type="button" class="btn btn-outline btn-sm" data-action="live-location">Use live location</button>' +
        '<button type="button" class="btn btn-outline btn-sm" data-action="location">Change city</button>' +
      '</div>' +
    '</div>' +
    (opts.hasDistances ? '<div class="filter-list">' +
      [['all', 'All in ' + currentLocationCity()], ['3', 'Within 3 km'], ['5', 'Within 5 km'], ['nearest', 'Within 8 km'], ['15', 'Within 15 km']].map(([val, lbl]) =>
        '<label class="filter-radio-row"><input type="radio" name="' + prefix + '-distance" value="' + val + '" data-filter-exp="salon" data-filter-mode="' + mode + '" data-filter-field="distance"' + ((f.distance || 'all') === val ? ' checked' : '') + '><span>' + esc(lbl) + '</span></label>'
      ).join('') +
    '</div>' : '') +
  '</details>' : '';

  const priceHtml = '<details class="filter-group" open><summary>Price ' + icon('chevron', 14) + '</summary>' +
    '<div class="price-range-inputs">' +
      '<label class="price-input-box"><span>From</span><div class="price-field"><i>₹</i><input id="' + prefix + '-min-price" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="0" value="' + esc(f.minPrice ?? '') + '" data-filter-exp="' + exp + '" data-filter-mode="' + mode + '" data-filter-field="minPrice" aria-label="Minimum price"></div></label>' +
      '<label class="price-input-box"><span>To</span><div class="price-field"><i>₹</i><input id="' + prefix + '-max-price" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="Max" value="' + esc(f.maxPrice ?? '') + '" data-filter-exp="' + exp + '" data-filter-mode="' + mode + '" data-filter-field="maxPrice" aria-label="Maximum price"></div></label>' +
    '</div>' +
  '</details>';

  return sortHtml + distanceHtml + availabilityHtml + priceHtml + categoryHtml + collectionHtml + brandHtml;
};

const renderFilterShelfSection = (exp, liveFilters, activeFilters, opts, countText, resultsHtml) => {
  const desktopOpen = Boolean(state.filterOpen?.[exp]);
  const drawerOpen = Boolean(state.filterDrawerOpen && state.filterDrawerDraft?.exp === exp);
  const triggerExpanded = desktopOpen || drawerOpen;
  const triggerLabel = desktopOpen ? 'Hide filters' : 'Show filters';
  const controlsHtml = '<div class="collection-controls-bar">' +
    '<div class="collection-controls-left">' +
      '<button type="button" id="exp-filter-trigger" class="filter-toggle-pill" data-action="exp-filter-toggle" data-exp="' + exp + '" aria-expanded="' + triggerExpanded + '" aria-controls="exp-filter-panel-' + exp + '">' +
        icon('filter', 16) +
        '<span>' + triggerLabel + '</span>' +
        (activeFilters.length ? '<span class="filter-badge">' + activeFilters.length + '</span>' : '') +
      '</button>' +
      (exp === 'shop' ? '<button type="button" class="shop-mobile-search-btn" data-action="search-open" aria-label="Search beauty store">' + icon('search', 16) + '<span>Search products</span></button>' : '') +
    '</div>' +
    (countText ? '<span class="shelf-count">' + countText + '</span>' : '') +
  '</div>';

  const activeChipsHtml = activeFilters.length
    ? '<div class="shop-shelf-meta"><div class="active-filters">' +
        activeFilters.map(item => '<button type="button" class="active-filter-chip" data-action="exp-clear-filter" ' + item.extra + ' aria-label="Remove ' + esc(item.label) + ' filter">' + esc(item.label) + ' ' + icon('close', 13) + '</button>').join('') +
        '<button type="button" class="reset-filters-link" data-action="exp-reset-all" data-exp="' + exp + '">Clear all</button>' +
      '</div></div>'
    : '';

  const sidebarHtml = desktopOpen
    ? '<aside id="exp-filter-panel-' + exp + '" class="filter-sidebar" aria-label="Filter and sort options">' +
        renderFilterFieldsHtml(exp, liveFilters, opts, false) +
        (activeFilters.length ? '<button type="button" class="btn btn-outline btn-sm full filter-sidebar-clear" data-action="exp-reset-all" data-exp="' + exp + '">Clear all filters</button>' : '') +
      '</aside>'
    : '';

  let drawerHtml = '';
  if (drawerOpen) {
    const draft = state.filterDrawerDraft || liveFilters;
    const draftMatches = opts.countDraftMatches ? opts.countDraftMatches(draft) : null;
    drawerHtml = '<div class="filter-drawer-backdrop" data-action="exp-filter-drawer-close"></div>' +
      '<div id="exp-filter-drawer" class="filter-drawer" role="dialog" aria-modal="true" aria-labelledby="filter-drawer-title">' +
        '<div class="filter-drawer-head">' +
          '<h3 id="filter-drawer-title">Filter &amp; sort</h3>' +
          '<button type="button" class="filter-drawer-close" data-action="exp-filter-drawer-close" aria-label="Close filters">' + icon('close', 20) + '</button>' +
        '</div>' +
        '<div class="filter-drawer-body">' + renderFilterFieldsHtml(exp, draft, opts, true) + '</div>' +
        '<div class="filter-drawer-footer">' +
          '<button type="button" class="btn btn-outline" data-action="exp-filter-drawer-reset" data-exp="' + exp + '">Reset</button>' +
          '<button type="button" class="btn btn-primary" data-action="exp-filter-drawer-apply" data-exp="' + exp + '">Apply' + (draftMatches !== null ? ' (' + draftMatches + ')' : '') + '</button>' +
        '</div>' +
      '</div>';
  }

  return controlsHtml + activeChipsHtml +
    '<div class="collection-layout' + (desktopOpen ? ' with-filters' : '') + '">' +
      sidebarHtml +
      '<div class="collection-results">' + resultsHtml + '</div>' +
    '</div>' +
    drawerHtml;
};

const isMenExperience = () => state.audience === 'men';
const audienceSwitcher = () => '<section class="audience-section" aria-label="Browse by preference">' +
  '<div class="audience-section-inner">' +
  '<div class="audience-switcher" role="group" aria-label="Choose browsing preference">' +
  ['women', 'men'].map(value => '<button type="button" class="audience-choice' + ((isMenExperience() ? 'men' : 'women') === value ? ' active' : '') + '" data-action="audience-set" data-id="' + value + '" aria-pressed="' + ((isMenExperience() ? 'men' : 'women') === value) + '">' +
    icon(value === 'men' ? 'male' : 'female', 16, 'audience-icon') +
    '<span>' + (value === 'men' ? 'Men' : 'Women') + '</span>' +
  '</button>').join('') +
  '</div></div></section>';
const matchesAudience = item => {
  const audience = (!item?.audience || item.audience === 'unspecified') ? 'unisex' : item.audience;
  return audience === state.audience || audience === 'unisex';
};
const audienceBadge = item => item?.audience === 'unisex' ? '<span class="audience-badge">Unisex</span>' : '';
const isVisibleInAudience = item => matchesAudience(item);
const generalCatalogueNote = () => '<div class="audience-catalogue-note">' + (isMenExperience() ? 'Showing Men and unisex listings.' : 'Showing Women and unisex listings.') + '</div>';


function homePage(){
  const isMen = isMenExperience();
  const userCity = currentLocationCity();
  const cityServices = services.filter(s => isServiceAvailableInCity(s, userCity) && isVisibleInAudience(s));
  const homeFilters = getFiltersForExp('home');
  const filtered = getFilteredHomeServices(cityServices, homeFilters);
  const activeFilters = buildActiveFiltersForExp('home', homeFilters);
  const isBengaluru = userCity.toLowerCase() === 'bengaluru';
  const switchBengaluruBtn = button('Switch to Bengaluru ' + icon('arrow', 16), 'location-set', 'btn-primary', 'data-id="Indiranagar, Bengaluru"');
  const bengaluruNoticeHtml = !isBengaluru
    ? '<div class="city-availability-banner" role="status">' +
        '<div><strong>At-home services are currently available in Bengaluru only.</strong><span>You are browsing '+esc(userCity)+'. Switch to Bengaluru to book verified at-home treatments.</span></div>' +
        switchBengaluruBtn +
      '</div>'
    : '';
  const servicesResultsHtml = !services.length && state.catalogFeedsLoading.services
    ? catalogLoadingState('home treatments')
    : !services.length && state.catalogErrors.services
      ? catalogUnavailableState('Home treatments catalog')
      : filtered.length
        ? '<div class="card-grid">'+filtered.map(homeCard).join('')+'</div>'
        : empty(
            'spark',
            isBengaluru ? 'No home services match in Bengaluru' : 'At-home services are only available in Bengaluru',
            isBengaluru ? 'Clear your active filters to see all Bengaluru treatments.' : 'Currently our at-home beauty services operate in Bengaluru. Switch your location in one click to explore.',
            activeFilters.length ? button('Clear all filters','exp-reset-all','btn-outline','data-exp="home"') : switchBengaluruBtn
          );
  const countText = cityServices.length ? 'Showing <strong>'+filtered.length+'</strong> of '+cityServices.length+(cityServices.length===1?' service':' services') : '';
  const servicesSection = bengaluruNoticeHtml + renderFilterShelfSection('home', homeFilters, activeFilters, {
    categories: homeCategories,
    countDraftMatches: draft => getFilteredHomeServices(cityServices, draft).length
  }, countText, servicesResultsHtml);
  const cityPros = professionals.filter(p => isProAvailableInCity(p, userCity) && isVisibleInAudience(p));
  const prosSection = !professionals.length && state.catalogFeedsLoading.professionals
    ? catalogLoadingState('specialists')
    : !professionals.length && state.catalogErrors.professionals
      ? catalogUnavailableState('Professionals directory')
      : cityPros.length
        ? '<div class="pro-grid">'+cityPros.map(professionalCard).join('')+'</div>'
        : empty('user','Specialists are available in Bengaluru','No specialists are listed in '+esc(userCity)+' yet. Switch to Bengaluru in one click.', !isBengaluru ? switchBengaluruBtn : '');
  const homeCategoryImages = {
    Hair: './assets/cat-hair.webp',
    Skin: photo('photo-1570172619644-dfd03ed5d881', 640),
    Waxing: './assets/cat-waxing.webp',
    Threading: photo('photo-1516975080664-ed2fc6a32937', 640),
    Nails: './assets/cat-nails.webp',
    Makeup: './assets/cat-makeup.webp',
    Spa: photo('photo-1540555700478-4be289fbecef', 640),
    Packages: photo('photo-1515377905703-c4788e51af15', 640)
  };
  return '<main>' +
    '<section class="home-hero">' +
      '<div class="hero-copy">' +
        '<p class="eyebrow line-eyebrow">'+(isMen?'AT-HOME GROOMING':'AT-HOME BEAUTY')+'</p>' +
        '<h1>'+(isMen?'Professional grooming, <em>at your doorstep.</em>':'Professional beauty care, <em>at your doorstep.</em>')+'</h1>' +
        '<p>'+(isMen?'Discover independent professionals offering care and wellness services at home in ':'Book independent beauty professionals for skin, hair, nails, and spa care in ')+esc(userCity)+'.</p>' +
        '<div class="hero-buttons">'+button('Explore services '+icon('arrow',18),'scroll','btn-primary','data-target="popular"')+'</div>' +
      '</div>' +
      '<div class="hero-visual">'+image(isMen ? MEN_HOME_IMG : HOME_IMG, isMen ? 'A customer receiving a facial at home' : 'A professional beautician providing a facial treatment')+'</div>' +
    '</section>' +
    '<section class="discovery-bar" aria-label="Location and search">' +
      '<button type="button" class="discovery-cell" data-action="location">'+icon('pin',18)+'<div><small>LOCATION</small><strong>'+esc(state.location)+'</strong></div></button>' +
      '<button type="button" class="discovery-cell discovery-search" data-action="search-open">'+icon('search',18)+'<div><small>SEARCH</small><strong>Search services, categories or specialists</strong></div>'+icon('arrow',16)+'</button>' +
    '</section>' +
    audienceSwitcher() +
    '<section class="section" id="categories">' +
      sectionHead('CATEGORIES','Browse by treatment.') +
      '<div class="category-grid home-categories">'+(isMen ? ['Hair','Skin','Spa','Packages',...(cityServices.some(s=>s.category==='Beard')?['Beard']:[])] : homeCategories.slice(1).filter(c=>c!=='Beard')).map((c,i)=>'<button type="button" data-action="home-category" data-id="'+c+'" class="category-tile'+(state.homeCategory===c?' active':'')+'"><div class="category-art cat-'+i+'">'+image(isMen ? MEN_CATEGORY_IMAGES[c] : homeCategoryImages[c],c+' services')+'</div><span>'+c+'</span></button>').join('')+'</div>' +
    '</section>' +
    '<section class="section soft-section" id="popular">' +
      sectionHead('HOME SERVICES','Services in '+esc(userCity)+'.') +
      generalCatalogueNote() + servicesSection +
    '</section>' +
    '<section class="section" id="professionals">' +
      sectionHead('SPECIALISTS','Professionals in '+esc(userCity)+'.') +
      prosSection +
    '</section>' +
    '<section class="how-section" id="how">' +
      '<div class="how-heading"><p class="eyebrow">HOW IT WORKS</p><h2>Simple from booking to care.</h2></div>' +
      '<div class="steps">'+[['01','spark','Choose a service','Pick the treatment and review clear pricing and duration.'],['02','user','Pick a specialist','Select a listed professional or any available expert.'],['03','calendar','Request your time','Choose a date and preferred slot subject to availability.'],['04','check','Confirm &amp; welcome','Complete payment to confirm your appointment.']].map((x,idx)=>'<div class="step" style="--step-i:'+idx+'"><div class="step-head"><span class="step-icon">'+icon(x[1],20)+'</span><span class="step-num">'+x[0]+'</span></div><h3>'+x[2]+'</h3><p>'+x[3]+'</p></div>').join('')+'</div>' +
    '</section>' +
  '</main>';
}

function salonCard(s){
  const distText = s.distanceLabel || '';
  const hasPrice = s.price != null && Number(s.price) > 0;
  const serviceTags = Array.isArray(s.services) ? s.services.slice(0, 4) : [];
  const extraCount = Array.isArray(s.services) && s.services.length > 4 ? s.services.length - 4 : 0;
  return '<article class="salon-card">' +
    '<button type="button" class="listing-image-button salon-image" data-action="salon-detail" data-id="'+esc(s.id)+'" aria-label="View '+esc(s.name)+'">'+image(s.img,s.name+' salon','card-img')+'</button>' +
    '<div class="salon-body">' +
      '<div class="salon-title"><h3>'+esc(s.name)+'</h3></div>' + audienceBadge(s) +
      '<p class="salon-location">'+icon('pin',15)+'<span>'+esc(s.area)+'</span>'+(distText?'<strong class="salon-km-pill">'+esc(distText)+'</strong>':'')+'</p>' +
      (serviceTags.length ? '<div class="salon-services">'+serviceTags.map(x=>'<span>'+esc(x)+'</span>').join('')+(extraCount?'<span>+'+extraCount+'</span>':'')+'</div>' : '') +
      '<div class="card-bottom">'+(hasPrice?'<strong>From '+money(s.price)+'</strong>':'<span></span>')+'<button type="button" data-action="salon-detail" data-id="'+esc(s.id)+'">View salon '+icon('arrow',16)+'</button></div>' +
    '</div></article>';
}

function salonPage(){
  const isMen = isMenExperience();
  const userCity = currentLocationCity();
  const citySalons = salons
    .filter(s => String(s.city || normalizeCity(s.area) || '').toLowerCase() === userCity.toLowerCase() && isVisibleInAudience(s))
    .map(enrichSalonWithDistance);
  const salonFilters = getFiltersForExp('salon');
  const list = getFilteredSalons(citySalons, salonFilters);
  const nearbyCount = citySalons.filter(s => s.isFar === false).length;
  const hasDistances = citySalons.some(s => s.distanceKm != null);
  const activeFilters = buildActiveFiltersForExp('salon', salonFilters);
  const salonsResultsHtml = !salons.length && state.catalogFeedsLoading.salons
    ? catalogLoadingState('salons near you')
    : !salons.length && state.catalogErrors.salons
      ? catalogUnavailableState('Salons directory')
      : '<div class="salon-grid">'+list.map(salonCard).join('')+'</div>'+(list.length?'':empty('search',citySalons.length?'No salons match these filters':'No matching salons are listed in '+esc(userCity)+' yet',citySalons.length?'Try clearing a filter to see more salons.':'Switch to Bengaluru in one click or choose another city.', activeFilters.length ? button('Clear all filters','exp-reset-all','btn-outline','data-exp="salon"') : (userCity.toLowerCase()!=='bengaluru'?button('Switch to Bengaluru '+icon('arrow',16),'location-set','btn-primary','data-id="Indiranagar, Bengaluru"'):'')));
  const countText = citySalons.length
    ? 'Showing <strong>'+list.length+'</strong> of '+citySalons.length+(citySalons.length===1?' salon':' salons')+' in '+esc(userCity)+(hasDistances?' · '+nearbyCount+' within 8 km':'')
    : '';
  const salonsSection = renderFilterShelfSection('salon', salonFilters, activeFilters, {
    categories: salonCategories,
    hasDistances,
    countDraftMatches: draft => getFilteredSalons(citySalons, draft).length
  }, countText, salonsResultsHtml);
  return '<main>' +
    '<section class="salon-hero">' +
      '<div class="salon-hero-image">'+image(isMen ? MEN_SALON_IMG : SALON_IMG, isMen ? 'A contemporary grooming studio' : 'Contemporary salon interior')+'</div>' +
      '<div class="salon-hero-copy">' +
        '<p class="eyebrow line-eyebrow">SALONS &amp; PARLOURS</p>' +
        '<h1>'+(isMen?'Find a salon in <em>'+esc(userCity)+'.</em>':'Discover salons in <em>'+esc(userCity)+'.</em>')+'</h1>' +
        '<p>'+(isMen?'Explore independent salons and grooming studios in '+esc(userCity)+', compare services and book a visit.':'Browse independent salons by category and location, then request an appointment.')+'</p>' +
        button('Explore salons '+icon('arrow',18),'scroll','btn-primary','data-target="salons"') +
      '</div>' +
    '</section>' +
    '<section class="discovery-bar discovery-bar-salons" aria-label="Salon location and search">' +
      '<button type="button" class="discovery-cell" data-action="location">'+icon('pin',18)+'<div><small>LOCATION</small><strong>'+esc(state.location)+'</strong></div></button>' +
      '<button type="button" class="discovery-cell discovery-search" data-action="search-open">'+icon('search',18)+'<div><small>SEARCH</small><strong>Search salon name or service</strong></div>'+icon('arrow',16)+'</button>' +
    '</section>' +
    audienceSwitcher() +
    '<section class="section" id="salon-categories">' +
      sectionHead('CATEGORIES','Browse by service.') +
      '<div class="salon-category-grid">'+(isMen ? ['Hair','Skin','Spa',...(citySalons.some(s=>s.services?.includes('Beard'))?['Beard']:[])] : salonCategories.slice(1).filter(c=>c!=='Beard')).map((c,i)=>'<button type="button" data-action="salon-category" data-id="'+c+'" class="salon-category-card'+(state.salonCategory===c?' active':'')+'">'+image(isMen ? MEN_CATEGORY_IMAGES[c] : [images.hair,images.facial,images.nails,images.makeup,images.spa][i],c+' services')+'<span>'+c+' '+icon('arrow',17)+'</span></button>').join('')+'</div>' +
    '</section>' +
    '<section class="section soft-section" id="salons">' +
      sectionHead('DISCOVER SALONS','Salons in '+esc(userCity)+'.') +
      generalCatalogueNote() + salonsSection +
    '</section>' +
  '</main>';
}

const backButton = (act, label = 'Go back') => '<button type="button" class="back-link" data-action="'+act+'" aria-label="'+esc(label)+'" title="'+esc(label)+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg></button>';

function getSalonGalleryImages(salon) {
  const pool = [];
  const pushImg = url => {
    const clean = String(url || '').trim();
    if (clean && !pool.includes(clean)) pool.push(clean);
  };
  pushImg(salon?.img);
  if (Array.isArray(salon?.gallery)) salon.gallery.forEach(pushImg);
  if (Array.isArray(salon?.photos)) salon.photos.forEach(pushImg);
  const fallbacks = state.audience === 'men'
    ? [MEN_SALON_IMG, images.salon2, images.salon3]
    : [images.salon2, images.salon3, SALON_IMG];
  for (const fb of fallbacks) {
    if (pool.length >= 3) break;
    pushImg(fb);
  }
  return pool.length ? pool : [SALON_IMG];
}

function salonCategoryMeta(category) {
  const key = String(category || '').trim().toLowerCase();
  const svgs = {
    hair: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8.1 7.8 19 18"/><path d="M14.5 10.5 19 6"/><path d="M8.1 16.2 12 12.6"/></svg>',
    skin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="7" rx="6.5" ry="2.5"/><path d="M5.5 7v10c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5V7"/><path d="M5.5 12c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5"/></svg>',
    nails: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="6" rx="1"/><path d="M7.5 11.5C7.5 10.1 8.6 9 10 9h4c1.4 0 2.5 1.1 2.5 2.5V19a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-7.5Z"/></svg>',
    makeup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 1.7 5.1L19 9.8l-5.3 1.7L12 17l-1.7-5.5L5 9.8l5.3-1.7Z"/><path d="M5 19h14"/></svg>',
    spa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20c4.5-2.2 7-6 7-10.5-3.2 0-5.6 1.2-7 3.3C10.6 10.7 8.2 9.5 5 9.5 5 14 7.5 17.8 12 20Z"/><path d="M12 13V4"/></svg>',
    beard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 10c0 5.5 2.7 9.5 6 10.5 3.3-1 6-5 6-10.5-1.6 1.2-3.7 1.8-6 1.8S7.6 11.2 6 10Z"/><path d="M8.5 7.5c1-1.5 2.2-2.2 3.5-2.2s2.5.7 3.5 2.2"/></svg>',
  };
  const subtitles = {
    hair: 'Cut, Color, Styling & More',
    skin: 'Facials, Cleanup & Treatments',
    nails: 'Manicure, Pedicure & Nail Art',
    makeup: 'Bridal, Party & Editorial Looks',
    spa: 'Massage, Aromatherapy & Rituals',
    beard: 'Trim, Grooming & Hot Towel',
  };
  return {
    svg: svgs[key] || svgs.makeup,
    subtitle: subtitles[key] || 'Curated Salon Services',
  };
}

function salonDetail(){
  const rawSalon = salons.find(x => String(x.id) === String(state.selectedSalon));
  if (!rawSalon) return '<main class="detail-page">'+backButton('landing','Back to salons')+(state.catalogFeedsLoading.salons?catalogLoadingState('salon details'):state.catalogErrors.salons?catalogUnavailableState('Salon details'):empty('salon','Salon unavailable','This salon is no longer listed.'))+'</main>';
  const s = enrichSalonWithDistance(rawSalon);
  const staff = Array.isArray(s.staff) ? s.staff : [];
  const categories = Array.isArray(s.services) ? s.services : [];
  const menuServices = Array.isArray(s.menu_services) ? s.menu_services.filter(matchesAudience) : [];
  const hasPrice = s.price != null && Number(s.price) > 0;
  const hasHours = Boolean(s.hours && String(s.hours).trim());
  const bookable = menuServices.length > 0 || categories.length > 0;
  const gallery = getSalonGalleryImages(s);
  const activeIdx = ((Number(state.salonGalleryIndex) || 0) % gallery.length + gallery.length) % gallery.length;
  const hasRating = s.rating != null && Number(s.rating) > 0;
  const loadedRevState = state.listingReviews[`salon:${s.id}`];
  const revCount = loadedRevState && !loadedRevState.loading && !loadedRevState.error && Array.isArray(loadedRevState.items)
    ? loadedRevState.items.length
    : Number(s.reviews || 0);
  const tagIconSvg = '<svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2H4v8l9.5 9.5a2 2 0 0 0 2.8 0l5.2-5.2a2 2 0 0 0 0-2.8L12 2Z"/><circle cx="7.5" cy="7.5" r="1.2"/></svg>';

  const categoryCardsHtml = categories.length
    ? '<div class="salon-v2-cat-grid">' + categories.map(c => {
        const meta = salonCategoryMeta(c);
        return '<button type="button" class="salon-v2-cat-card" data-action="book-salon" data-id="' + esc(s.id) + '" data-service="' + esc(c) + '">' +
          '<span class="salon-v2-cat-icon">' + meta.svg + '</span>' +
          '<div class="salon-v2-cat-copy"><strong>' + esc(c) + '</strong><span>' + esc(meta.subtitle) + '</span></div>' +
          '<span class="salon-v2-cat-arrow">' + icon('arrow', 16) + '</span>' +
        '</button>';
      }).join('') + '</div>'
    : (!menuServices.length ? '<p>No services listed yet.</p>' : '');

  const menuServicesHtml = menuServices.length
    ? '<div class="salon-v2-menu-list">' + menuServices.map(svc =>
        '<div class="service-line"><div><strong>'+esc(svc.name)+'</strong><span>'+esc(svc.duration)+' · '+esc(svc.category)+(svc.audience && svc.audience !== 'unisex' ? ' · '+esc(svc.audience==='men'?'Men':'Women') : ' · Unisex')+(svc.desc ? ' — '+esc(svc.desc) : '')+'</span></div><b>'+money(svc.price)+'</b><button type="button" data-action="book-salon" data-id="'+esc(s.id)+'" data-service-id="'+esc(svc.id)+'">Book</button></div>'
      ).join('') + '</div>'
    : '';

  const locationLine = esc(s.area) + (s.distanceLabel ? ' · ' + esc(s.distanceLabel) : '');

  return '<main class="detail-page salon-detail-v2">' +
    backButton('landing','Back to salons') +
    '<section class="salon-v2-hero">' +
      '<div class="salon-v2-hero-info">' +
        '<p class="eyebrow">SALON &amp; PARLOUR</p>' +
        '<h1>' + esc(s.name) + '</h1>' +
        '<div class="salon-v2-meta-row">' +
          '<span class="salon-v2-loc">' + icon('pin', 16) + locationLine + '</span>' +
          (hasRating ? '<span class="salon-v2-rating-pill">' + icon('star', 14) + ' <strong>' + Number(s.rating).toFixed(1) + '</strong>' + (revCount ? ' <small>(' + revCount + ' reviews)</small>' : '') + '</span>' : '') +
        '</div>' +
      '</div>' +
      '<div class="salon-v2-carousel">' +
        '<div class="salon-v2-carousel-frame">' + image(gallery[activeIdx], s.name + ' salon view ' + (activeIdx + 1)) + '</div>' +
        (gallery.length > 1 ?
          '<button type="button" class="salon-v2-nav prev" data-action="salon-gallery-prev" aria-label="Previous salon photo">‹</button>' +
          '<button type="button" class="salon-v2-nav next" data-action="salon-gallery-next" aria-label="Next salon photo">›</button>' +
          '<div class="salon-v2-dots" role="tablist" aria-label="Salon gallery slides">' +
            gallery.map((_, idx) => '<button type="button" class="salon-v2-dot' + (idx === activeIdx ? ' active' : '') + '" data-action="salon-gallery-dot" data-id="' + idx + '" aria-label="View slide ' + (idx + 1) + '" aria-selected="' + (idx === activeIdx ? 'true' : 'false') + '"></button>').join('') +
          '</div>' : '') +
      '</div>' +
    '</section>' +
    '<div class="salon-v2-body">' +
      '<div class="salon-v2-main">' +
        (s.about ? '<section class="salon-v2-section"><h2>About</h2><p>' + esc(s.about) + '</p></section>' : '') +
        '<section class="salon-v2-section">' +
          '<h2>' + (categories.length ? 'Service Categories' : 'Salon menu &amp; pricing') + '</h2>' +
          categoryCardsHtml +
          menuServicesHtml +
        '</section>' +
        '<div class="salon-v2-bottom-split' + (staff.length ? ' has-team' : '') + '">' +
          (staff.length ? '<section class="salon-v2-team-col"><h2>Team</h2><div class="salon-v2-staff-list">' + staff.map(p =>
            '<div class="salon-v2-staff-item">' +
              (p.img ? '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '">' : '<span class="salon-v2-staff-fallback">' + esc((p.name || 'S').charAt(0).toUpperCase()) + '</span>') +
              '<div><strong>' + esc(p.name) + '</strong><span>' + esc(p.specialty || 'Specialist') + '</span></div>' +
            '</div>'
          ).join('') + '</div></section>' : '') +
          '<div class="salon-v2-reviews-col">' + listingReviewSection('salon', s.id) + '</div>' +
        '</div>' +
      '</div>' +
      '<aside class="salon-v2-visit-card">' +
        '<p class="eyebrow salon-v2-visit-eyebrow">' + icon('calendar', 14) + ' VISIT DETAILS</p>' +
        '<h3>' + esc(s.name) + '</h3>' +
        '<div class="salon-v2-visit-rows">' +
          '<p>' + icon('pin', 16) + '<span>' + locationLine + '</span></p>' +
          (hasHours ? '<p>' + icon('clock', 16) + '<span>' + esc(s.hours) + '</span></p>' : '') +
          (hasPrice ? '<p>' + tagIconSvg + '<span>Services from <strong class="salon-v2-price-pill">' + money(s.price) + '</strong></span></p>' : '') +
        '</div>' +
        '<hr class="salon-v2-divider">' +
        (bookable
          ? '<p class="detail-aside-note">Select a service, specialist, and preferred time in booking. Preferred times are subject to availability.</p>' +
            button('Book an Appointment ' + icon('arrow', 18), 'book-salon', 'btn-primary full salon-v2-cta', 'data-id="' + esc(s.id) + '"')
          : '<p class="detail-aside-note">Online booking is not available for this salon yet.</p>') +
      '</aside>' +
    '</div>' +
  '</main>';
}

function productCard(p){
  const variants = Array.isArray(p.variants) && p.variants.length ? p.variants : [];
  const rememberedVar = state.quickSelectedVariants?.[p.id];
  const activeVariant = (rememberedVar && variants.includes(rememberedVar)) ? rememberedVar : (variants[0] || '');
  const stockInfo = getStockInfo(p, activeVariant);
  const isSoldOut = stockInfo.soldOut || p.in_stock === false || p.soldOut === true;
  const isLoading = state.addingCartId === p.id;
  const isAdded = Boolean(state.addedCartIds?.[p.id]);
  const hasMrp = Boolean(p.old && Number(p.old) > Number(p.price));
  const discountPct = getDiscountPct(p);
  const sellerName = p.seller_name || state.productOffers?.[p.id]?.offers?.[0]?.seller_name || '';
  const ariaBtnText = isSoldOut ? 'Sold out' : isLoading ? 'Adding' : isAdded ? 'Added' : 'Add to Bag';
  const btnLabel = isSoldOut ? 'Sold out' : isLoading ? 'Adding...' : isAdded ? 'Added '+icon('check',15) : 'Add to Bag';
  const sizeHint = variants.length ? (variants.length > 1 ? activeVariant + ' · ' + variants.length + ' options' : activeVariant) : '';
  const overlayRaw = getVariantHeading(p, variants).replace(/^SELECT\s+/i, '');
  const overlayLabel = overlayRaw.charAt(0).toUpperCase() + overlayRaw.slice(1).toLowerCase() + ':';
  const quickOverlayHtml = '<div class="product-quick-overlay">' +
    (variants.length
      ? '<span class="quick-overlay-label">' + esc(overlayLabel) + '</span>' +
        '<div class="quick-overlay-options">' +
          variants.map(v => {
            const vOut = getStockInfo(p, v).soldOut || p.in_stock === false || p.soldOut === true;
            const vSel = v === activeVariant;
            return '<button type="button" class="quick-var-btn' + (vSel ? ' active' : '') + (vOut ? ' sold-out-var' : '') + '" data-action="quick-add-variant" data-id="' + esc(p.id) + '" data-variant="' + esc(v) + '"' + (vOut ? ' disabled aria-disabled="true"' : '') + '>' + esc(v) + '</button>';
          }).join('') +
        '</div>'
      : '<button type="button" class="btn btn-primary btn-sm full" data-action="add-cart" data-id="' + esc(p.id) + '"' + (isSoldOut || isLoading ? ' disabled aria-disabled="true"' : '') + '>' + btnLabel + '</button>') +
  '</div>';

  return '<article class="product-card">' +
    '<div class="product-image">' +
      '<button type="button" class="product-image-link" data-action="product-detail" data-id="'+esc(p.id)+'" aria-label="View details for '+esc(p.name)+'">'+image(p.img,p.name)+'</button>' +
      '<div class="product-card-media-actions">' +
        '<button type="button" class="product-quick-view-btn" data-action="quick-view" data-id="'+esc(p.id)+'" aria-label="Quick view '+esc(p.name)+'" title="Quick view">'+icon('eye',17)+'</button>' +
        '<button type="button" class="wishlist-on-card '+(state.wishlist.includes(p.id)?'saved':'')+'" data-action="wish" data-id="'+esc(p.id)+'" aria-pressed="'+(state.wishlist.includes(p.id)?'true':'false')+'" aria-label="Save '+esc(p.name)+'">'+icon('heart',16)+'</button>' +
      '</div>' +
      quickOverlayHtml +
    '</div>' +
    '<div class="product-body">' + audienceBadge(p) +
      '<span class="product-brand">'+esc(p.brand)+'</span>' +
      '<button type="button" class="product-name" data-action="product-detail" data-id="'+esc(p.id)+'">'+esc(p.name)+'</button>' +
      (sellerName ? '<span class="product-seller">Sold by '+esc(sellerName)+'</span>' : '') +
      (sizeHint || stockInfo.low || isSoldOut ? '<div class="product-meta-line">'+(sizeHint?'<span>'+esc(sizeHint)+'</span>':'')+(isSoldOut?'<span class="product-low-stock">Sold out</span>':stockInfo.low?'<span class="product-low-stock">'+esc(stockInfo.label)+'</span>':'')+'</div>' : '') +
      '<div class="product-bottom">' +
        '<div class="product-pricing"><strong class="product-price">'+money(p.price)+'</strong>'+(hasMrp?'<del class="product-old">'+money(p.old)+'</del>'+(discountPct>0?'<span class="product-save">'+discountPct+'% off</span>':''):'')+'</div>' +
        '<button type="button" class="add-bag-btn'+(isSoldOut?' sold-out':isAdded?' added':'')+(isLoading?' is-loading':'')+'" data-action="add-cart" data-id="'+esc(p.id)+'"'+(activeVariant?' data-variant="'+esc(activeVariant)+'"':'')+(isSoldOut||isLoading?' disabled aria-disabled="true"':'')+' aria-label="'+esc(ariaBtnText)+' '+esc(p.name)+'">'+btnLabel+'</button>' +
      '</div>' +
    '</div>' +
  '</article>';
}

function shopPage(){
  const isMen = isMenExperience();
  if (!['All','OFFERS'].includes(state.shopCollection)) state.shopCollection = 'All';
  const audienceProducts = products.filter(isVisibleInAudience);
  const shopFilters = getFiltersForExp('shop');
  const list = getFilteredShopProducts(audienceProducts, shopFilters);
  const catalogDown = !products.length && state.catalogErrors.products;
  const catalogBusy = !products.length && state.catalogFeedsLoading.products;
  const shopBrands = ['All', ...Array.from(new Set(audienceProducts.map(p => p.brand).filter(Boolean)))];
  const visibleCollections = shopCollections.filter(col => col.id === 'All' || (col.id === 'OFFERS' && products.some(p => getDiscountPct(p) > 0)));
  const activeFilters = buildActiveFiltersForExp('shop', shopFilters, visibleCollections);

  const shelfResultsHtml = catalogBusy
    ? catalogLoadingState('beauty store')
    : catalogDown
      ? catalogUnavailableState('Storefront catalog', 'We could not load live product pricing and availability right now. Demo inventory is disabled to protect your checkout accuracy.')
      : '<div class="product-grid">'+list.map(productCard).join('')+'</div>'+(list.length?'':'<div class="empty-filtered">'+empty('search',products.length && !audienceProducts.length?'No products are classified for this selection yet':products.length?'No products match these filters':'No products are listed yet',products.length && !audienceProducts.length?'Check back as sellers add more products.':products.length?'Try clearing one of your active filters to see more products.':'Check back as independent sellers add their products.')+'<div class="empty-actions">'+button('Clear all filters '+icon('arrow',16),'exp-reset-all','btn-outline','data-exp="shop"')+'</div></div>');

  const countText = audienceProducts.length ? 'Showing <strong>'+list.length+'</strong> of '+audienceProducts.length+(audienceProducts.length===1?' product':' products') : '';
  const shopShelfSection = renderFilterShelfSection('shop', shopFilters, activeFilters, {
    categories: shopCategories,
    collections: visibleCollections,
    brands: shopBrands,
    countDraftMatches: draft => getFilteredShopProducts(audienceProducts, draft).length
  }, countText, shelfResultsHtml);

  return '<main>' +
    '<section class="shop-hero">' +
      '<div class="shop-hero-copy">' +
        '<p class="eyebrow line-eyebrow">BEAUTY SHOPPING</p>' +
        '<h1>'+(isMen?'Everyday grooming, <em>thoughtfully chosen.</em>':'Thoughtfully curated <em>beauty essentials.</em>')+'</h1>' +
        '<p>'+(isMen?'Explore skin care, hair care and personal care from independent sellers and brands on GlamGo.':'Explore skincare, makeup, haircare, and personal care from independent sellers and brands.')+'</p>' +
        button('Shop all products '+icon('arrow',18),'scroll','btn-primary','data-target="bestsellers"') +
      '</div>' +
      '<div class="shop-hero-image">'+image(isMen ? MEN_SHOP_IMG : SHOP_IMG,isMen ? 'An editorial arrangement of grooming and personal care products' : 'Skincare and beauty products')+'</div>' +
    '</section>' +
    audienceSwitcher() +
    '<section class="section" id="shop-categories">' +
      sectionHead('CATEGORIES','Shop by category.') +
      '<div class="shop-category-grid">'+(isMen ? ['Skincare','Haircare','Beard Care','Body Care','Fragrance','Beauty Tools'] : shopCategories.slice(1).filter(c=>c!=='Beard Care')).map((c,i)=>{
        const count = audienceProducts.filter(p => p.category === c).length;
        return '<button type="button" class="shop-category-card'+(state.shopCategory===c?' active':'')+'" data-action="shop-category" data-id="'+c+'"><div>'+image(isMen ? MEN_SHOP_CATEGORY_IMAGES[c] : [images.serum,images.lipstick,images.haircare,images.cream,images.fragrance,images.tools][i],shopCategoryLabel(c))+'</div><span><span class="cat-copy"><span class="cat-label">'+shopCategoryLabel(c)+'</span>'+(products.length?'<small class="cat-count">'+count+(count===1?' product':' products')+'</small>':'')+'</span>'+icon('arrow',16)+'</span></button>';
      }).join('')+'</div>' +
    '</section>' +
    '<section class="section soft-section" id="bestsellers">' +
      sectionHead('THE BEAUTY SHELF','Products.') +
      generalCatalogueNote() + shopShelfSection +
    '</section>' +
  '</main>';
}

function productDetail(){
  const p = products.find(x => String(x.id) === String(state.selectedProduct));
  if (!p) {
    return '<main class="detail-page">'+backButton('landing','Back to shop')+(state.catalogFeedsLoading.products?catalogLoadingState('product details'):catalogUnavailableState('Product details'))+'</main>';
  }
  const variants = Array.isArray(p.variants) && p.variants.length ? p.variants : [];
  const variant = state.productVariant || variants[0] || '';
  const stockInfo = getStockInfo(p, variant);
  const isSoldOut = stockInfo.soldOut || p.in_stock === false || p.soldOut === true;
  const isLoading = state.addingCartId === p.id;
  const isAdded = Boolean(state.addedCartIds?.[p.id]);
  const hasMrp = Boolean(p.old && Number(p.old) > Number(p.price));
  const discountPct = getDiscountPct(p);
  const detailBtnLabel = isSoldOut ? 'Sold out' : isLoading ? 'Adding...' : isAdded ? 'Added to Bag '+icon('check',17) : 'Add to Bag '+icon('bag',18);
  const offersData = state.productOffers ? state.productOffers[p.id] : null;
  const offers = (offersData && offersData.offers) || [];
  const primarySeller = offers.length === 1
    ? (offers[0].seller_name || '')
    : offers.length > 1
      ? `${offers.length} marketplace sellers`
      : (p.seller_name || '');
  const offersHtml = offers.length ? '<div class="product-offers"><p class="eyebrow">SELLER OFFERS ('+offers.length+')</p><p class="offers-sub">Choose an offer from available sellers.</p>'+offers.map(off=>{
    const offerVariant = off.variant_name || variant || '';
    const offOut = Number(off.stock) <= 0;
    return '<div class="offer-row"><div><strong>'+esc(off.seller_name||'Marketplace seller')+'</strong><small>'+(offerVariant?esc(offerVariant)+' · ':'')+(off.sku?'SKU: '+esc(off.sku)+' · ':'')+(offOut?'Out of stock':off.stock+' in stock')+'</small></div><div class="offer-row-right"><strong>'+money(off.price)+'</strong><button type="button" class="btn btn-outline btn-sm" data-action="add-cart" data-id="'+esc(p.id)+'" data-listing="'+off.id+'"'+(offerVariant?' data-variant="'+esc(offerVariant)+'"':'')+(offOut?' disabled':'')+'>'+(offOut?'Sold out':'Select offer')+'</button></div></div>';
  }).join('')+'</div>' : '';

  const ingredientItems = parseIngredientsList(p.ingredients);
  const reviewState = state.productReviews?.[p.id];
  const liveReviews = Array.isArray(reviewState?.items) ? reviewState.items : [];
  const activeTab = ['details','ingredients','delivery','reviews'].includes(state.pdpTab) ? state.pdpTab : 'details';

  let tabPanelHtml = '';
  if (activeTab === 'details') {
    tabPanelHtml = '<p class="pdp-tab-copy">'+esc(p.description)+'</p><dl class="pdp-specs"><div><dt>Brand</dt><dd>'+esc(p.brand)+'</dd></div><div><dt>Category</dt><dd>'+esc(shopCategoryLabel(p.category))+'</dd></div>'+(variants.length?'<div><dt>Options</dt><dd>'+esc(variants.join(', '))+'</dd></div>':'')+'<div><dt>Availability</dt><dd>'+esc(stockInfo.label)+'</dd></div>'+(primarySeller?'<div><dt>Seller</dt><dd>'+esc(primarySeller)+'</dd></div>':'')+'</dl>';
  } else if (activeTab === 'ingredients') {
    tabPanelHtml = ingredientItems.length
      ? '<div class="ingredient-chips">'+ingredientItems.map(ing=>'<span class="ingredient-chip">'+esc(ing)+'</span>').join('')+'</div><p class="pdp-tab-note">Full ingredient list: '+esc(p.ingredients)+'</p>'
      : '<p class="pdp-tab-copy">Ingredient details are listed on the product packaging.</p>';
  } else if (activeTab === 'delivery') {
    tabPanelHtml = '<div class="pdp-policy-list"><div><strong>Delivery</strong><p>Available delivery options and shipping charges are shown at checkout.</p></div><div><strong>Returns</strong><p>Return requests for delivered items can be submitted from My orders.</p></div></div>';
  } else {
    const reviewsBody = reviewState?.loading
      ? '<p class="pdp-tab-sub">Loading customer reviews…</p>'
      : reviewState?.error
        ? '<p class="pdp-tab-sub">Reviews could not be loaded right now.</p>'
        : liveReviews.length
          ? '<div class="pdp-review-list">'+liveReviews.map(r=>'<article class="pdp-review-item"><div class="pdp-review-head"><strong>'+esc(r.user_name||'GlamGo customer')+'</strong><span class="rating">'+icon('star',14)+' '+Number(r.rating||0)+'/5</span></div>'+(r.comment?'<p>'+esc(r.comment)+'</p>':'')+'</article>').join('')+'</div>'
          : '<p class="pdp-tab-sub">No customer reviews yet.</p>';
    tabPanelHtml = reviewsBody;
  }

  const related = getRelatedProducts(p, 3);
  const relatedHtml = related.length
    ? '<section class="pdp-related" aria-label="More in this category"><div class="pdp-related-head"><div><p class="eyebrow">SIMILAR PRODUCTS</p><h2>More in '+esc(shopCategoryLabel(p.category))+'</h2></div>'+button('Browse store '+icon('arrow',16),'shop-all','btn-outline')+'</div><div class="product-grid pdp-related-grid">'+related.map(productCard).join('')+'</div></section>'
    : '';

  return '<main class="detail-page">' +
    '<nav class="pdp-breadcrumb" aria-label="Breadcrumb"><button type="button" data-action="shop-all">Beauty Store</button><span>/</span><button type="button" data-action="shop-category" data-id="'+esc(p.category)+'">'+esc(shopCategoryLabel(p.category))+'</button><span>/</span><span aria-current="page">'+esc(p.name)+'</span></nav>' +
    '<div class="product-detail">' +
      '<div class="product-detail-image">'+image(p.img,p.name)+(discountPct>0?'<span class="pdp-discount-badge">'+discountPct+'% OFF</span>':'')+'</div>' +
      '<div class="product-detail-info">' +
        '<div class="pdp-brand-row"><button type="button" class="eyebrow pdp-brand-link" data-action="shop-brand" data-id="'+esc(p.brand)+'">'+esc(p.brand)+'</button></div>' +
        '<h1>'+esc(p.name)+'</h1>' +
        (primarySeller ? '<p class="pdp-seller-line">Sold by <strong>'+esc(primarySeller)+'</strong></p>' : '') +
        '<div class="pdp-rating-row"><button type="button" class="pdp-rating-jump" data-action="pdp-reviews-jump">Reviews'+(liveReviews.length?' ('+liveReviews.length+')':'')+'</button><span class="stock-pill '+(stockInfo.soldOut?'out':stockInfo.low?'low':'in')+'">'+esc(stockInfo.label)+'</span></div>' +
        '<div class="product-detail-price">'+money(p.price)+(hasMrp?'<del>'+money(p.old)+'</del><span>Save '+money(p.old-p.price)+' ('+discountPct+'% off)</span>':'')+'</div>' +
        '<p class="product-desc">'+esc(p.description)+'</p>' +
        (variants.length?'<div class="variant-select"><span>'+getVariantHeading(p,variants)+'</span><div>'+variants.map(v=>{
          const vStock = getStockInfo(p, v);
          return '<button type="button" class="'+(v===variant?'active':'')+(vStock.soldOut?' sold-out-var':'')+'" data-action="variant" data-id="'+esc(v)+'" aria-pressed="'+(v===variant)+'">'+esc(v)+(vStock.soldOut?' (Out of stock)':'')+'</button>';
        }).join('')+'</div></div>':'') +
        '<div class="detail-actions">'+button(detailBtnLabel,'add-cart','btn-primary'+(isAdded?' added':''),'data-id="'+esc(p.id)+'"'+(variant?' data-variant="'+esc(variant)+'"':'')+(isSoldOut||isLoading?' disabled':''))+button('Buy now '+icon('arrow',17),'buy-now','btn-outline','data-id="'+esc(p.id)+'"'+(variant?' data-variant="'+esc(variant)+'"':'')+(isSoldOut?' disabled':''))+'<button type="button" class="detail-wish '+(state.wishlist.includes(p.id)?'saved':'')+'" data-action="wish" data-id="'+esc(p.id)+'" aria-pressed="'+(state.wishlist.includes(p.id)?'true':'false')+'" aria-label="Add to wishlist">'+icon('heart',20)+'</button></div>' +
        offersHtml +
        '<div class="pdp-tabs" role="tablist" aria-label="Product information">'+[['details','Details'],['ingredients','Ingredients'],['delivery','Delivery & Returns'],['reviews','Reviews']].map(([tid,tlabel])=>'<button type="button" role="tab" id="pdp-tab-'+tid+'" aria-controls="pdp-tab-panel" aria-selected="'+(activeTab===tid?'true':'false')+'" class="pdp-tab '+(activeTab===tid?'active':'')+'" data-action="pdp-tab" data-id="'+tid+'">'+tlabel+'</button>').join('')+'</div>' +
        '<div class="pdp-tab-panel" id="pdp-tab-panel" role="tabpanel" aria-labelledby="pdp-tab-'+activeTab+'">'+tabPanelHtml+'</div>' +
      '</div>' +
    '</div>' +
    relatedHtml +
  '</main>';
}

function renderSupportChannelsHtml() {
  return '<div class="support-card">' +
    '<h3>Reach GlamGo Concierge</h3>' +
    '<p>Our dedicated Bengaluru customer care team assists with bookings, rescheduling, order deliveries, and refunds daily from <strong>8:00 AM – 9:00 PM IST</strong>.</p>' +
    '<div class="support-channels-grid">' +
      '<a class="support-channel-card" href="' + esc(conciergeWaUrl('Hi GlamGo Customer Care! I need help with my booking or order.')) + '" target="_blank" rel="noopener noreferrer">' +
        '<span>WHATSAPP SUPPORT</span><strong>+91 63608 49512</strong><small>Fastest response · Live chat ↗</small>' +
      '</a>' +
      '<a class="support-channel-card" href="tel:+916360849512">' +
        '<span>CALL CUSTOMER CARE</span><strong>+91 63608 49512</strong><small>Daily · 8:00 AM – 9:00 PM IST</small>' +
      '</a>' +
      '<a class="support-channel-card" href="mailto:care@glamgo.in?subject=' + encodeURIComponent('GlamGo Support Request') + '">' +
        '<span>EMAIL SUPPORT</span><strong>care@glamgo.in</strong><small>Replies within 2–4 hours</small>' +
      '</a>' +
      '<div class="support-channel-card">' +
        '<span>GLAMGO STUDIO HQ</span><strong>Indiranagar, Bengaluru</strong><small>100 Feet Road, Karnataka 560038</small>' +
      '</div>' +
    '</div>' +
    '<div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:10px">' +
      '<button type="button" class="btn btn-primary btn-sm" data-action="toggle-ai-chat">' + icon('spark', 15) + ' Ask GlamGo AI Concierge</button>' +
      '<a class="btn btn-outline btn-sm" href="' + esc(conciergeWaUrl('Hi GlamGo! I have a support question.')) + '" target="_blank" rel="noopener noreferrer">' + icon('whatsapp', 15) + ' Chat on WhatsApp</a>' +
    '</div>' +
    '<form id="support-ticket-form" class="support-ticket-form">' +
      '<h4 style="margin:2px 0 0">Submit a Support Ticket</h4>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px">' +
        '<input name="name" required placeholder="Your name" value="' + esc(state.user?.name || '') + '">' +
        '<input name="email" type="email" required placeholder="Email address" value="' + esc(state.user?.email || '') + '">' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px">' +
        '<select name="category"><option value="general">General</option><option value="booking">Booking</option><option value="order">Order</option><option value="payment">Payment</option><option value="refund">Refund</option><option value="partner">Partner</option><option value="technical">Technical</option></select>' +
        '<input name="subject" required minlength="3" placeholder="Short subject">' +
      '</div>' +
      '<textarea name="message" required minlength="5" rows="3" placeholder="Describe how our team can help..."></textarea>' +
      '<div><button type="submit" class="btn btn-primary btn-sm">Send Ticket</button></div>' +
    '</form>' +
    ((state.signedIn && Array.isArray(state.myTickets) && state.myTickets.length)
      ? '<div style="margin-top:16px"><h4>My Support Tickets</h4>' + state.myTickets.map(t => '<div class="inquiry-card"><strong>' + esc(t.subject) + '</strong> <span class="badge ' + adminBadgeClass(t.status === 'resolved' ? 'approved' : 'pending') + '">' + esc(t.status) + '</span><p style="margin:6px 0 0">' + esc(t.message) + '</p>' + (t.admin_reply ? '<p style="margin:6px 0 0;color:#1e6b45"><strong>GlamGo Reply:</strong> ' + esc(t.admin_reply) + '</p>' : '') + '</div>').join('') + '</div>'
      : '') +
  '</div>';
}

function renderDashSidebar({
  ariaLabel = 'Dashboard navigation',
  brandTitle = 'GlamGo',
  brandSubtitle = 'WORKSPACE',
  userName = 'Guest',
  userEmail = '',
  userRoleBadge = '',
  filterPlaceholder = 'Find a section...',
  roleSwitcherHtml = '',
  groups = [],
  footerHtml = ''
}) {
  const initials = String(userName || 'GG').split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'GG';
  const navHtml = groups.map(g => {
    const itemsHtml = (g.items || []).map(it => {
      const badgeVal = Number(it.badge || 0);
      const badgeHtml = badgeVal > 0
        ? '<span class="dash-nav-badge' + (it.badgeTone === 'danger' ? ' danger' : '') + '">' + badgeVal + '</span>'
        : '';
      const searchText = [it.label, it.subtitle || '', g.title || ''].join(' ').toLowerCase();
      return '<button type="button" class="dash-nav-btn' + (it.active ? ' active' : '') + '"' +
        (it.active ? ' aria-current="page"' : '') +
        ' data-action="' + esc(it.action) + '" data-id="' + esc(it.id) + '"' +
        ' data-nav-label="' + esc(searchText) + '">' +
        '<span class="dash-nav-ico">' + icon(it.icon || 'grid', 15) + '</span>' +
        '<span class="dash-nav-copy"><strong>' + esc(it.label) + '</strong>' + (it.subtitle ? '<small>' + esc(it.subtitle) + '</small>' : '') + '</span>' +
        badgeHtml +
        '</button>';
    }).join('');
    return '<div class="dash-nav-group-wrap">' +
      (g.title ? '<div class="dash-nav-group-label">' + esc(g.title) + '</div>' : '') +
      '<div class="dash-nav-list">' + itemsHtml + '</div>' +
      '</div>';
  }).join('');

  return '<div class="dash-drawer-backdrop" data-action="dash-drawer-close" aria-hidden="true"></div>' +
    '<aside id="dash-sidebar-drawer" class="dash-sidebar-v2" role="navigation" aria-label="' + esc(ariaLabel) + '">' +
      '<div class="dash-sb-top">' +
        '<div class="dash-sb-brand-row">' +
          '<button type="button" class="dash-sb-brand" data-action="landing">' +
            '<img src="./assets/glamgo-logo-light.png" alt="GLAMGO" class="brand-logo-img">' +
            '<span class="dash-sb-brand-meta"><strong>' + esc(brandTitle) + '</strong><small>' + esc(brandSubtitle) + '</small></span>' +
          '</button>' +
          '<button type="button" class="dash-drawer-close" data-action="dash-drawer-close" aria-label="Close navigation menu">' + icon('close', 18) + '</button>' +
        '</div>' +
        '<div class="dash-sb-identity">' +
          '<span class="dash-sb-avatar">' + esc(initials) + '</span>' +
          '<div class="dash-sb-identity-text"><strong>' + esc(userName) + '</strong>' + (userEmail ? '<small>' + esc(userEmail) + '</small>' : '') + '</div>' +
          (userRoleBadge ? '<span class="dash-sb-role-pill">' + esc(userRoleBadge) + '</span>' : '') +
        '</div>' +
        roleSwitcherHtml +
        '<label class="dash-sb-search">' + icon('search', 14) +
          '<input type="search" data-sidebar-filter placeholder="' + esc(filterPlaceholder) + '" aria-label="Filter dashboard sections" autocomplete="off">' +
        '</label>' +
      '</div>' +
      '<div class="dash-sb-scroll">' + navHtml + '<div class="dash-sb-empty" data-sidebar-empty hidden>No matching sections found.</div></div>' +
      (footerHtml ? '<div class="dash-sb-foot">' + footerHtml + '</div>' : '') +
    '</aside>';
}

function account(){
  const isAdmin = state.user?.role === 'admin';
  const isPartner = ['professional','salon_owner','seller','admin'].includes(String(state.user?.role || '').toLowerCase());
  const unreadCount = (state.notifications || []).filter(n => !n.is_read).length;
  const tabMeta = {
    'Overview': { icon: 'grid', sub: 'Summary & quick links' },
    'Personal information': { icon: 'user', sub: 'Name, email, phone & privacy' },
    'Saved addresses': { icon: 'pin', sub: 'Delivery & home-service pins' },
    'My bookings': { icon: 'calendar', sub: 'At-home & salon visits' },
    'My orders': { icon: 'bag', sub: 'Beauty store orders' },
    'Wishlist': { icon: 'heart', sub: 'Saved favourites' },
    'Notifications': { icon: 'bell', sub: 'Alerts & updates' },
    'Coupons & rewards': { icon: 'spark', sub: 'Wallet credits & codes' },
    'Payment methods': { icon: 'shield', sub: 'UPI, cards & cash' },
    'Reviews': { icon: 'star', sub: 'Ratings you shared' },
    'Customer support': { icon: 'whatsapp', sub: 'Help desk & tickets' }
  };
  const accountGroups = [
    {
      title: 'Account',
      items: [
        { id: 'Overview', action: 'account-tab', label: 'Overview', subtitle: 'Summary & quick links', icon: 'grid', active: state.accountTab === 'Overview' },
        { id: 'Personal information', action: 'account-tab', label: 'Personal information', subtitle: 'Profile, contact & privacy', icon: 'user', active: state.accountTab === 'Personal information' },
        { id: 'Saved addresses', action: 'account-tab', label: 'Saved addresses', subtitle: 'Delivery & visit pins', icon: 'pin', badge: state.addresses.length, active: state.accountTab === 'Saved addresses' }
      ]
    },
    {
      title: 'Activity',
      items: [
        { id: 'My bookings', action: 'account-tab', label: 'My bookings', subtitle: 'At-home & salon visits', icon: 'calendar', badge: state.bookings.length, active: state.accountTab === 'My bookings' },
        { id: 'My orders', action: 'account-tab', label: 'My orders', subtitle: 'Beauty store orders', icon: 'bag', badge: state.orders.length, active: state.accountTab === 'My orders' },
        { id: 'Wishlist', action: 'account-tab', label: 'Wishlist', subtitle: 'Saved favourites', icon: 'heart', badge: state.wishlist.length, active: state.accountTab === 'Wishlist' },
        { id: 'Notifications', action: 'account-tab', label: 'Notifications', subtitle: 'Alerts & updates', icon: 'bell', badge: unreadCount, badgeTone: 'danger', active: state.accountTab === 'Notifications' }
      ]
    },
    {
      title: 'Rewards & Help',
      items: [
        { id: 'Coupons & rewards', action: 'account-tab', label: 'Coupons & rewards', subtitle: 'Wallet credits & codes', icon: 'spark', active: state.accountTab === 'Coupons & rewards' },
        { id: 'Payment methods', action: 'account-tab', label: 'Payment methods', subtitle: 'UPI, cards & cash', icon: 'shield', active: state.accountTab === 'Payment methods' },
        { id: 'Reviews', action: 'account-tab', label: 'Reviews', subtitle: 'Ratings you shared', icon: 'star', active: state.accountTab === 'Reviews' },
        { id: 'Customer support', action: 'account-tab', label: 'Customer support', subtitle: 'Help desk & tickets', icon: 'whatsapp', active: state.accountTab === 'Customer support' }
      ]
    }
  ];
  let content = '';
  if(state.accountTab==='Overview') content='<div class="account-welcome"><p class="eyebrow">GOOD TO SEE YOU</p><h2>Hello, '+esc(state.user.name.split(' ')[0])+'.</h2><p>Every side of beauty, together in one place.</p></div>'+((isAdmin||isPartner)?'<div class="account-workspace-grid">'+(isAdmin?'<div class="account-block" style="border:1px solid var(--champagne);background:rgba(197,167,125,0.08);margin-bottom:0"><h3>Admin Command Centre</h3><p>Full governance over partners, users, bookings, orders, payouts &amp; CMS.</p>'+button('Open Command Centre '+icon('arrow',16),'admin','btn-primary')+'</div>':'')+'<div class="account-block" style="border:1px solid var(--border);margin-bottom:0"><h3>'+(isPartner?'Partner Studio':'Become a Partner')+'</h3><p>Manage services, products, appointments, stock, returns &amp; earnings.</p>'+button('Open Partner Studio '+icon('arrow',16),'partners','btn-outline')+'</div></div>':'')+'<div class="account-quick"><button data-action="account-tab" data-id="My bookings">'+icon('calendar',23)+'<strong>'+state.bookings.length+(state.bookings.length===1?' booking':' bookings')+'</strong><span>Appointments and home services</span>'+icon('arrow',17)+'</button><button data-action="account-tab" data-id="My orders">'+icon('bag',23)+'<strong>'+state.orders.length+(state.orders.length===1?' order':' orders')+'</strong><span>Your beauty store purchases</span>'+icon('arrow',17)+'</button><button data-action="account-tab" data-id="Wishlist">'+icon('heart',23)+'<strong>'+state.wishlist.length+' saved</strong><span>Things you love</span>'+icon('arrow',17)+'</button></div><div class="account-block"><h3>Your details</h3><p>'+esc(state.user.email)+' · '+esc(state.user.phone)+'</p><button data-action="account-tab" data-id="Personal information">Edit information '+icon('arrow',15)+'</button></div>';
  else if(state.accountTab==='Personal information') content='<div class="account-block"><h2>Personal information</h2><p>Keep your contact details current for bookings and orders.</p><form id="profile-form" class="form-grid"><label>Full name<input name="name" required value="'+esc(state.user.name)+'"></label><label>Email address<input name="email" type="email" required value="'+esc(state.user.email)+'"></label><label>Phone number<input name="phone" required value="'+esc(state.user.phone)+'"></label><button class="btn btn-primary" type="submit">Save changes</button></form>'+(state.user?.role!=='admin'?'<div class="account-danger-card"><h3>Delete Account</h3><p>Permanently deactivate and anonymize your account. Your audit record is retained for compliance.</p><form id="delete-my-account-form" class="form-grid" style="margin-top:10px"><label>Type <strong>DELETE</strong> to confirm<input name="confirmation" required placeholder="DELETE" autocomplete="off"></label><label>Reason (optional)<input name="reason" placeholder="Why are you leaving?"></label><button class="btn btn-danger btn-sm" type="submit">Permanently Delete Account</button></form></div>':'')+'</div>';
  else if(state.accountTab==='Saved addresses') content='<div class="account-block"><div class="account-heading"><h2>Saved addresses</h2>'+button('Add address '+icon('plus',17),'address-add','btn-outline')+'</div>'+state.addresses.map((a,i)=>'<div class="address-card"><div>'+icon('pin',20)+'<span><strong>'+esc(a.label)+'</strong><small>'+esc(a.text)+'</small></span></div><button data-action="address-delete" data-id="'+i+'">Remove</button></div>').join('')+'</div>';
  else if(state.accountTab==='My bookings') content='<div class="account-block"><h2>My bookings</h2><p>Home services and salon appointments, together.</p>'+(state.bookings.length?state.bookings.map(b=>{
    const rawStatus = String(b.status || '').toLowerCase();
    const rawPay = String(b.payment_status || '').toLowerCase();
    const isExpired = rawStatus === 'expired' || rawPay === 'expired';
    const isCancelled = !isExpired && rawStatus === 'cancelled';
    const isCompleted = !isExpired && !isCancelled && rawStatus === 'completed';
    const isPending = !isExpired && !isCancelled && !isCompleted && (rawStatus === 'pending' || rawPay === 'pending' || rawPay === 'failed');
    const isConfirmed = !isExpired && !isCancelled && !isCompleted && !isPending && rawStatus === 'confirmed';
    const statusLabel = isExpired ? 'Expired' : isCancelled ? 'Cancelled' : isCompleted ? 'Completed' : isPending ? 'Pending payment' : 'Confirmed';
    const statusCls = isExpired ? 'status-expired' : isCancelled ? 'status-cancelled' : isCompleted ? 'status-completed' : isPending ? 'status-pending' : 'status-confirmed';
    const rescheduleBtn = isConfirmed ? '<button type="button" class="text-action" data-action="booking-reschedule-open" data-id="'+esc(b.id)+'">Reschedule</button>' : '';
    const cancelBtn = (isConfirmed || isPending) ? '<button type="button" class="text-action text-action-danger" data-action="booking-cancel" data-id="'+esc(b.id)+'">Cancel appointment</button>' : '';
    const reviewBtn = isCompleted ? '<button type="button" class="text-action" data-action="review-add">Write a review</button>' : '';
    const otpLine = (isConfirmed && rawPay === 'completed' && b.arrival_otp) ? '<small class="booking-meta-note">Arrival PIN: <strong>'+esc(b.arrival_otp)+'</strong> (share with your specialist)</small>' : '';
    const pendingNote = isPending ? '<small class="booking-meta-note">Awaiting payment confirmation — not confirmed yet.</small>' : '';
    const addonsLine = (Array.isArray(b.addons) && b.addons.length) ? '<small class="booking-meta-note">Add-ons: '+esc(b.addons.map(x => x.name || x).join(', '))+'</small>' : '';
    const payStatus = b.payment_status ? '<small class="booking-meta-note">Payment: '+esc(b.payment_status)+'</small>' : '';
    return '<div class="history-card"><div class="history-icon">'+icon(b.type==='home'?'home':'salon',22)+'</div><div><span class="eyebrow">'+(b.type==='home'?'AT-HOME SERVICE':'SALON APPOINTMENT')+'</span><h3>'+esc(b.title)+'</h3><p>'+formatDate(b.date)+' · '+esc(b.time)+' · '+esc(b.location)+'</p>'+addonsLine+otpLine+pendingNote+payStatus+'<div class="booking-card-actions">'+rescheduleBtn+cancelBtn+reviewBtn+'</div></div><span class="status '+statusCls+'">'+esc(statusLabel)+'</span></div>';
  }).join(''):empty('calendar','No bookings yet','Choose a home service or salon appointment to see it here.',button('Explore services '+icon('arrow',16),'experience','btn-primary','data-id="home"')))+'</div>';
  else if(state.accountTab==='My orders') content='<div class="account-block"><h2>My orders</h2><p>Your beauty store purchases and delivery updates.</p>'+(state.orders.length?state.orders.map(o=>'<div class="history-card"><div class="history-icon">'+icon('bag',22)+'</div><div><span class="eyebrow">ORDER '+esc(o.id)+' · '+esc(String(o.status||'placed').replace('_',' ').toUpperCase())+'</span><h3>'+(o.items||[]).map(i=>esc(i.name)+(i.variant_name?' ('+esc(i.variant_name)+')':'')+' × '+i.qty).join(', ')+'</h3><p>'+formatDate(o.date)+' · '+money(o.total)+' · Payment: '+esc(o.payment_status||'pending')+'</p></div><button class="text-action" data-action="tracking" data-id="'+esc(o.id)+'">Track order '+icon('arrow',15)+'</button></div>').join(''):empty('bag','Your beauty bag is waiting','Discover your first favourite in the GlamGo beauty store.',button('Explore the store '+icon('arrow',16),'experience','btn-primary','data-id="shop"')))+'</div>';
  else if(state.accountTab==='Wishlist'){const liked=[...services,...products].filter(x=>state.wishlist.includes(x.id));content='<div class="account-block"><h2>Your wishlist</h2><p>A space for everything that catches your eye.</p>'+(liked.length?'<div class="wishlist-grid">'+liked.map(x=>x.brand?productCard(x):homeCard(x)).join('')+'</div>':empty('heart','Nothing saved yet','Tap the heart on a service or product to keep it close.'))+'</div>';}
  else if(state.accountTab==='Payment methods') content='<div class="account-block"><h2>Payment methods</h2>'+empty('bag','Pay the way you prefer','Choose UPI, card or cash when you confirm a booking or order.')+'</div>';
  else if(state.accountTab==='Notifications') content='<div class="account-block"><h2>Notifications</h2>'+(state.notifications.length?state.notifications.map(n=>'<div class="notification-row">'+icon(n.type==='order'?'bag':'calendar',20)+'<span>'+esc(n.text)+'</span></div>').join(''):empty('bell','All caught up','Booking confirmations and order updates will appear here.'))+'</div>';
  else if(state.accountTab==='Coupons & rewards') content='<div class="account-block"><h2>Coupons &amp; rewards</h2>' +
    '<div class="coupon-card" style="margin-bottom:16px"><p class="eyebrow">GLAMGO WALLET CREDITS</p><h3>'+money(state.walletCredits||0)+' available</h3><p>Apply wallet credits directly toward your Beauty Store order at checkout.</p>' +
    (state.referralCode ? '<p style="margin-top:8px">Your Referral Code: <strong>'+esc(state.referralCode)+'</strong> · Share with friends to earn ₹250 credit.</p>' : '') +
    '<form id="reward-redeem-form" class="coupon-form" style="margin-top:12px"><input name="code" required placeholder="Enter Gift Card (GLAM500, LUXE1000) or Referral Code"><button type="submit">Redeem</button></form></div>' +
    '<div class="coupon-card"><p class="eyebrow">WELCOME GIFT</p><h3>Take 10% off your first beauty store order.</h3><p>Use code <strong>GLAM10</strong> at checkout. Maximum discount ₹300.</p></div></div>';
  else if(state.accountTab==='Reviews') content='<div class="account-block"><div class="account-heading"><h2>My reviews</h2>'+button('Write a review '+icon('plus',17),'review-add','btn-outline')+'</div><p>Your reviews of services, salons, and products.</p>'+(state.reviews.length?state.reviews.map(r=>'<div class="history-card"><div class="history-icon">'+icon('star',22)+'</div><div><span class="eyebrow">'+r.rating+' ★ · '+esc(r.item_type).toUpperCase()+'</span><h3>'+esc(r.comment)+'</h3><p>Reviewed on '+formatDate(r.created_at)+'</p></div></div>').join(''):empty('star','No reviews yet','Share your experience on services you have booked or beauty products you have received.'))+'</div>';
  else content='<div class="account-block"><h2>Customer support</h2><p>We are here to make every experience feel effortless.</p>' + renderSupportChannelsHtml() + '</div>';
  const accountFooter =
    (isAdmin ? '<button type="button" class="dash-sb-foot-btn gold" data-action="admin">' + icon('shield', 15) + '<span>Admin Command Centre</span></button>' : '') +
    '<button type="button" class="dash-sb-foot-btn" data-action="partners">' + icon('spark', 15) + '<span>' + (isPartner ? 'Partner Studio' : 'Become a Partner') + '</span></button>' +
    '<button type="button" class="dash-sb-foot-btn" data-action="landing">' + icon('arrow', 15) + '<span>Back to Store</span></button>' +
    '<button type="button" class="dash-sb-foot-btn danger" data-action="logout">' + icon('logout', 15) + '<span>Log out</span></button>';
  const curMeta = tabMeta[state.accountTab] || { icon: 'grid', sub: 'Your GlamGo account' };
  const quickAccTabs = ['Overview', 'My bookings', 'My orders', 'Wishlist', 'Notifications'];
  const quickStrip = '<div class="dash-quick-strip" aria-label="Quick account sections">' +
    quickAccTabs.map(t => '<button type="button" class="dash-quick-pill' + (state.accountTab === t ? ' active' : '') + '" data-action="account-tab" data-id="' + esc(t) + '">' + esc(t === 'My bookings' ? 'Bookings' : t === 'My orders' ? 'Orders' : t) + (t === 'Notifications' && unreadCount > 0 ? '<b>' + unreadCount + '</b>' : '') + '</button>').join('') +
    '<button type="button" class="dash-quick-pill menu" data-action="dash-drawer-open">' + icon('menu', 14) + 'All Sections</button>' +
    '</div>';
  return '<div class="account-shell dash-shell-v2' + (state.dashDrawerOpen ? ' is-drawer-open' : '') + '">' +
    renderDashSidebar({
      ariaLabel: 'Account navigation',
      brandTitle: 'My Account',
      brandSubtitle: 'GLAMGO MEMBER',
      userName: state.user?.name || 'Member',
      userEmail: state.user?.email || '',
      userRoleBadge: String(state.user?.role || 'customer').replace('_', ' '),
      filterPlaceholder: 'Find account section...',
      groups: accountGroups,
      footerHtml: accountFooter
    }) +
    '<main class="dash-main-v2">' +
      '<header class="dash-topbar-v2">' +
        '<div class="dash-topbar-left">' +
          '<button type="button" id="dash-drawer-trigger" class="dash-menu-trigger" data-action="dash-drawer-open" aria-label="Open account menu" aria-expanded="' + Boolean(state.dashDrawerOpen) + '" aria-controls="dash-sidebar-drawer">' + icon('menu', 17) + '<span>Menu</span>' + (unreadCount > 0 ? '<span class="dot" aria-hidden="true"></span>' : '') + '</button>' +
          '<div class="dash-topbar-title"><span>GLAMGO / ACCOUNT</span><strong>' + esc(state.accountTab) + '</strong><small>' + esc(curMeta.sub) + '</small></div>' +
        '</div>' +
        '<div class="dash-topbar-actions">' +
          '<button type="button" class="dash-top-btn" data-action="landing">' + icon('home', 15) + '<span class="dash-top-btn-lbl">Store</span></button>' +
        '</div>' +
      '</header>' +
      quickStrip +
      '<div class="account-main-inner"><div class="account-content">' + content + '</div></div>' +
    '</main>' +
  '</div>';
}

function cartPage(){
  const savedCount = countCart();
  const entries = getCartEntries();
  const popularPicks = products.slice(0,3);
  const unavailableKeys = Object.keys(state.cart || {}).filter(key => Number(state.cart[key]) > 0 && !products.some(p => String(p.id) === parseCartKey(key).productId));
  const catalogReady = !state.catalogFeedsLoading.products && !state.catalogErrors.products;
  const unavailableHtml = catalogReady && unavailableKeys.length
    ? '<div class="unavailable-cart-items" role="status"><div><h3>Unavailable items</h3>'+(unavailableKeys.length>1?'<button type="button" class="text-action" data-action="cart-remove-unavailable">Remove all unavailable</button>':'')+'</div><p>These items are no longer available in the catalogue. Remove them before checkout.</p>'+unavailableKeys.map(key=>'<div><span>Item '+esc(parseCartKey(key).productId)+' · qty '+Number(state.cart[key])+'</span><button type="button" class="text-action" data-action="cart-remove" data-id="'+esc(key)+'">Remove</button></div>').join('')+'</div>'
    : '';
  if (unavailableHtml && !entries.length) return '<main class="cart-page"><div class="page-heading"><p class="eyebrow">THE BEAUTY STORE</p><h1>Your beauty bag.</h1></div>'+unavailableHtml+button('Explore the store '+icon('arrow',17),'shop-all','btn-outline')+'</main>';
  if (savedCount > 0 && !entries.length) {
    const noticeBody = state.catalogFeedsLoading.products
      ? catalogLoadingState('your saved beauty bag (' + savedCount + ' item' + (savedCount > 1 ? 's' : '') + ')')
      : catalogUnavailableState('Saved beauty bag pricing', 'Your bag keeps ' + savedCount + ' saved item' + (savedCount > 1 ? 's' : '') + ', but live catalog pricing could not be verified right now.');
    return '<main class="cart-page"><div class="page-heading"><p class="eyebrow">THE BEAUTY STORE</p><h1>Your beauty bag.</h1><p>Saved items remain preserved until the catalog is ready.</p></div>'+noticeBody+'</main>';
  }
  const subtotal = entries.reduce((sum, e) => sum + e.lineTotal, 0);
  return '<main class="cart-page"><div class="page-heading"><p class="eyebrow">THE BEAUTY STORE</p><h1>Your beauty bag.</h1></div>' +
    (entries.length
      ? '<div class="cart-layout"><div class="cart-items">'+unavailableHtml+entries.map(e=>'<div class="cart-item">'+image(e.product.img,e.product.name)+'<div><span class="product-brand">'+esc(e.product.brand)+'</span><h3>'+esc(e.product.name)+'</h3>'+(e.variant?'<p>Option: '+esc(e.variant)+'</p>':'')+(e.sellerName?'<p class="cart-seller">Sold by '+esc(e.sellerName)+'</p>':'')+'<p>'+money(e.unitPrice)+' each</p><button type="button" class="remove-link" data-action="cart-remove" data-id="'+esc(e.key)+'">Remove</button></div><div class="cart-item-end"><strong>'+money(e.lineTotal)+'</strong><div class="qty"><button type="button" data-action="cart-qty" data-id="'+esc(e.key)+'" data-delta="-1" aria-label="Decrease quantity of '+esc(e.product.name)+'">'+icon('minus',15)+'</button><span>'+e.qty+'</span><button type="button" data-action="cart-qty" data-id="'+esc(e.key)+'" data-delta="1" aria-label="Increase quantity of '+esc(e.product.name)+'">'+icon('plus',15)+'</button></div></div></div>').join('')+'</div><aside class="order-summary"><h3>Order summary</h3><div><span>Subtotal</span><strong>'+money(subtotal)+'</strong></div><div><span>Delivery</span><strong>Calculated at checkout</strong></div><div class="summary-total"><span>Estimated subtotal</span><strong>'+money(subtotal)+'</strong></div>'+button('Continue to checkout '+icon('arrow',17),'checkout','btn-primary full',unavailableKeys.length?'disabled aria-disabled="true"':'')+'<p>Shipping and payment options are confirmed at checkout.</p></aside></div>'
      : '<div class="empty-cart-wrap">'+empty('bag','Your bag is empty','Explore the beauty store to add products to your bag.',button('Explore the store '+icon('arrow',17),'shop-all','btn-primary'))+(popularPicks.length?'<section class="empty-cart-recs" aria-labelledby="empty-recs-title"><div class="empty-recs-head"><p class="eyebrow">BEAUTY STORE</p><h2 id="empty-recs-title">Browse products</h2></div><div class="product-grid empty-recs-grid">'+popularPicks.map(productCard).join('')+'</div></section>':(state.catalogErrors.products?catalogUnavailableState('Product recommendations','We could not load live product picks right now.'):''))+'</div>') +
  '</main>';
}

function checkoutPage(){
  if(!countCart()) return cartPage();
  const entries = getCartEntries();
  if (state.catalogFeedsLoading.products || state.catalogErrors.products || Object.keys(state.cart || {}).some(key => Number(state.cart[key]) > 0 && !products.some(p => String(p.id) === parseCartKey(key).productId))) return cartPage();

  const fp = getCartItemsFingerprint(entries);
  const resState = state.pendingReservation;
  const resData = (resState && resState.fingerprint === fp && resState.data) ? resState.data : null;
  const resError = (resState && resState.fingerprint === fp && resState.error) ? resState.error : null;
  const resLoading = Boolean(resState && resState.fingerprint === fp && resState.loading);

  const subtotal = resData ? Number(resData.total_subtotal) : entries.reduce((s, e) => s + e.lineTotal, 0);
  const shipping = resData ? Number(resData.total_shipping) : (subtotal >= 1500 ? 0 : 100);
  const discount = state.pendingCheckoutOrder?.order?.discount != null
    ? Number(state.pendingCheckoutOrder.order.discount)
    : (state.coupon ? Number(state.couponDiscount || (state.coupon === 'GLAM10' ? Math.min(300, Math.round(subtotal * 0.1)) : 0)) : 0);
  const preCreditTotal = Math.max(0, subtotal + shipping - discount);
  const availWallet = Math.max(0, Number(state.walletCredits || 0));
  const creditApplied = (state.applyWalletCredit && availWallet > 0) ? Math.min(availWallet, preCreditTotal) : 0;
  const payableTotal = Math.max(0, preCreditTotal - creditApplied);
  const addrIdx = Math.min(Number(state.selectedCheckoutAddressIdx || 0), Math.max(0, state.addresses.length - 1));

  const sellerPackagesHtml = resData && Array.isArray(resData.sellers) && resData.sellers.length
    ? '<div class="checkout-seller-packages">' +
        resData.sellers.map(s => '<div class="checkout-seller-card">' +
          '<div class="checkout-seller-head"><span><strong>'+esc(s.seller_name)+'</strong></span><span>Shipping: '+(Number(s.estimated_shipping_fee)===0?'Complimentary':money(s.estimated_shipping_fee))+'</span></div>' +
          (s.items||[]).map(it => '<div class="checkout-item-row"><span>'+esc(it.product_name)+(it.variant_name?' ('+esc(it.variant_name)+')':'')+' × '+it.qty+'</span><strong>'+money(it.line_total)+'</strong></div>').join('') +
        '</div>').join('') +
      '</div>'
    : '<div class="checkout-seller-packages">'+entries.map(e => '<div class="checkout-item-row"><span>'+esc(e.product.name)+(e.variant?' ('+esc(e.variant)+')':'')+(e.sellerName?' · '+esc(e.sellerName):'')+' × '+e.qty+'</span><strong>'+money(e.lineTotal)+'</strong></div>').join('')+'</div>';

  const resLoadingHtml = resLoading
    ? '<div class="payment-notice payment-notice-loading" role="status">Checking live seller availability &amp; shipping…</div>'
    : '';
  const resNoticeHtml = resError
    ? '<div class="payment-notice payment-notice-error" role="alert"><strong>Inventory check issue</strong><p>'+esc(resError)+'</p></div>'
    : '';
  const noticeHtml = state.paymentNotice
    ? '<div class="payment-notice payment-notice-'+esc(state.paymentNotice.type||'error')+'" role="alert"><strong>'+esc(state.paymentNotice.title)+'</strong><p>'+esc(state.paymentNotice.message)+'</p></div>'
    : '';
  const payLabel = state.checkoutBusy
    ? 'Processing...'
    : (state.paymentNotice && state.checkoutPayment !== 'Cash on delivery' ? 'Retry payment '+icon('arrow',17) : 'Place order '+icon('arrow',17));

  const addressBlockHtml = state.addresses.length
    ? '<label>Deliver to<select id="checkout-address">'+state.addresses.map((a,i)=>'<option value="'+i+'"'+(i===addrIdx?' selected':'')+'>'+esc(a.label)+' — '+esc(a.text)+'</option>').join('')+'</select></label><button type="button" class="text-action" data-action="address-add">+ Add another address</button>'
    : '<div class="checkout-address-empty"><p>No delivery address saved yet.</p>'+button('+ Add delivery address','address-add','btn-outline')+'</div>';

  const walletBtn = availWallet > 0
    ? '<div class="checkout-wallet-row"><button type="button" class="filter-chip '+(state.applyWalletCredit?'active':'')+'" data-action="checkout-toggle-credit" aria-pressed="'+(state.applyWalletCredit?'true':'false')+'">'+icon(state.applyWalletCredit?'check':'spark',14)+' Apply GlamGo Wallet Credit (Balance: '+money(availWallet)+')'+(state.applyWalletCredit?' · −'+money(creditApplied):'')+'</button></div>'
    : '';
  return '<main class="checkout-page">'+backButton('cart','Back to bag') +
    '<div class="page-heading"><p class="eyebrow">CHECKOUT</p><h1>Complete your order.</h1></div>' +
    '<div class="checkout-layout"><div>' +
      '<section class="checkout-block"><h2>01 &nbsp; Delivery address</h2>'+addressBlockHtml+'</section>' +
      '<section class="checkout-block"><h2>02 &nbsp; Payment method</h2><div class="payment-options">'+['UPI','Credit / debit card','Cash on delivery'].map(p=>'<button type="button" data-action="payment" data-id="'+p+'" class="'+(state.checkoutPayment===p?'active':'')+'"'+(state.checkoutBusy?' disabled':'')+'><span class="radio"></span>'+p+'</button>').join('')+'</div></section>' +
      '<section class="checkout-block"><h2>03 &nbsp; Coupon &amp; credits</h2><form id="coupon-form" class="coupon-form"><input name="coupon" placeholder="Enter coupon code" value="'+esc(state.coupon)+'"><button type="submit">Apply</button></form>'+(state.coupon && discount > 0?'<p class="success-note">'+icon('check',16)+' <span>'+esc(state.coupon)+' applied — save '+money(discount)+'</span> <button type="button" class="text-action" data-action="coupon-remove">Remove</button></p>':'')+walletBtn+'</section>' +
    '</div>' +
    '<aside class="order-summary"><h3>Order summary</h3>'+sellerPackagesHtml+'<hr><div><span>Subtotal</span><strong>'+money(subtotal)+'</strong></div>'+(discount?'<div><span>Discount</span><strong>−'+money(discount)+'</strong></div>':'')+'<div><span>Delivery &amp; shipping</span><strong>'+(shipping===0?'Complimentary':money(shipping))+'</strong></div>'+(creditApplied>0?'<div><span>Wallet credit</span><strong>−'+money(creditApplied)+'</strong></div>':'')+'<div class="summary-total"><span>Total payable</span><strong>'+money(payableTotal)+'</strong></div>'+resLoadingHtml+resNoticeHtml+noticeHtml+button(payLabel,'place-order','btn-primary full',(state.checkoutBusy || resLoading || Boolean(resError))?'disabled aria-disabled="true"':'')+'<p>Inventory and shipping are verified with sellers before payment.</p></aside></div></main>';
}

function orderSuccess(){
  const o = state.orders[0] || { id: 'GG000000', total: 0, address: { label: 'Home' } };
  return '<main class="success-page"><div class="success-mark">'+icon('check',34)+'</div><p class="eyebrow">ORDER CONFIRMED</p><h1>A beautiful delivery <em>is on its way.</em></h1><p>Thank you for shopping with GlamGo. Your order '+o.id+' has been placed and will be prepared with care.</p><div class="success-details"><span>ORDER TOTAL <strong>'+money(o.total)+'</strong></span><span>DELIVERING TO <strong>'+esc(o.address?.label||'Home')+'</strong></span></div><div class="success-actions">'+button('Track your order '+icon('arrow',17),'tracking','btn-primary','data-id="'+o.id+'"')+button('Continue shopping','experience','btn-outline','data-id="shop"')+'</div></main>';
}

function trackingPage(){
  const o = state.orders.find(x => x.id === state.trackingId) || state.orders[0];
  if(!o) return account();

  const stepOrder = ['placed', 'packed', 'in_transit', 'delivered'];
  const activeStepIdx = Math.max(0, stepOrder.indexOf(String(o.status || 'placed').toLowerCase()));

  let packagesHtml = '';
  if(o.suborders && o.suborders.length > 0) {
    packagesHtml = '<div class="tracking-packages"><h3>Seller packages (' + o.suborders.length + ')</h3>' +
      o.suborders.map(s => `
        <div class="package-card" style="border:1px solid #eaeaea;border-radius:8px;padding:16px;margin-bottom:14px;background:#faf9f8;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong>Package from ${esc(s.seller_name || 'Marketplace seller')}</strong>
            <span class="status-badge" style="background:#222;color:#fff;padding:3px 8px;border-radius:4px;font-size:11px;text-transform:uppercase;">${esc(s.status)}</span>
          </div>
          ${s.shipment ? `
            <p style="font-size:13px;color:#555;margin:4px 0;">
              Carrier: <strong>${esc(s.shipment.carrier_name)}</strong> · Tracking: <strong>${esc(s.shipment.tracking_number)}</strong>
              ${safeHttpUrl(s.shipment.tracking_url) ? `<a href="${esc(safeHttpUrl(s.shipment.tracking_url))}" target="_blank" rel="noopener noreferrer" style="margin-left:8px;color:#8f6d40;text-decoration:underline;">Track courier</a>` : ''}
            </p>
          ` : '<p style="font-size:13px;color:#888;margin:4px 0;">Package being prepared by seller.</p>'}
          <div style="margin-top:8px;border-top:1px solid #eee;padding-top:8px;">
            ${(s.items || []).map(it => `
              <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;">
                <span>${esc(it.name)}${it.variant_name ? ' (' + esc(it.variant_name) + ')' : ''}${it.sku ? ' · SKU: ' + esc(it.sku) : ''} × ${it.qty}</span>
                <span>₹${(Number(it.price) * Number(it.qty) - Number(it.allocated_discount || 0)).toFixed(2).replace(/\.00$/, '')}</span>
              </div>
              ${it.return_status ? `
                <div style="font-size:12px;color:#6f5230;margin:4px 0;">
                  Return: <strong>${esc(it.return_status)}</strong> · Refund: <strong>${esc(it.refund_status || 'PENDING')}</strong>${it.gateway_refund_id ? ' (' + esc(it.gateway_refund_id) + ')' : ''}
                </div>
              ` : (it.return_eligible || s.status === 'delivered') ? `
                <button class="btn-outline" style="font-size:11px;padding:4px 8px;margin-top:4px;" data-action="return-request" data-suborder="${esc(s.suborder_id)}" data-item="${it.order_item_id}" data-qty="${it.qty}">Request return</button>
              ` : ''}
            `).join('')}
          </div>
        </div>
      `).join('') + '</div>';
  }

  return '<main class="tracking-page">'+backButton('orders','Back to orders')+'<div class="page-heading"><p class="eyebrow">ORDER '+esc(o.id)+'</p><h1>Your order journey.</h1><p>Placed '+formatDate(o.date)+' · '+money(o.total)+' · Payment: '+esc(o.payment_method||'')+' ('+esc(o.payment_status||'pending')+')</p>'+(String(o.status||'').toLowerCase()==='placed'?'<button type="button" class="btn btn-outline btn-sm" style="margin-top:10px" data-action="cancel-order" data-id="'+esc(o.id)+'">Cancel order</button>':'')+'</div><div class="tracking-card"><div class="tracking-steps">'+[['Order placed','Your order is confirmed and being prepared.'],['Packed with care','Our seller is preparing your beauty essentials.'],['On its way','You will receive a delivery update here.'],['Delivered','Enjoy your new favourites.']].map((x,i)=>'<div class="'+(i<=activeStepIdx?'active':'')+'"><span>'+icon(i<=activeStepIdx?'check':'bag',17)+'</span><div><strong>'+x[0]+'</strong><p>'+x[1]+'</p></div></div>').join('')+'</div><div class="tracking-items">'+(packagesHtml || ('<h3>In this order</h3>'+(o.items||[]).map(i=>'<p>'+esc(i.name)+(i.variant_name?' ('+esc(i.variant_name)+')':'')+' × '+i.qty+'</p>').join('')))+'<p style="margin-top:16px;"><strong>Delivery address</strong><br>'+esc(o.address?.text||state.addresses[0]?.text||'')+'</p></div></div></main>';
}

let partnerLoadSequence = 0;
async function loadPartnerData(){
  const role = state.partnerRole;
  const token = tokenStorage.get();
  const requestId = ++partnerLoadSequence;
  const isCurrent = () => requestId === partnerLoadSequence && token === tokenStorage.get() && role === state.partnerRole;
  state.partnerDataReady = false;
  state.partnerDataError = '';
  try {
    if(state.user?.role === 'customer'){
      try {
        const drafts = await apiGetPartnerDrafts(role);
        if(!isCurrent()) return;
        state.partnerDrafts = drafts;
        const hasApproved = Array.isArray(drafts) && drafts.some(d => String(d.status || '').toUpperCase() === 'APPROVED');
        if (hasApproved) {
          try {
            const me = await apiGetMe();
            if (!isCurrent()) return;
            if (me && me.role && me.role !== 'customer') {
              state.user = { ...state.user, ...me };
              state.partnerTab = 'Overview';
              persist();
            }
          } catch {}
        }
        if (state.user?.role === 'customer') {
          state.partnerDataReady = true;
          render();
          return;
        }
      } catch {
        if(!isCurrent()) return;
        state.partnerDataError = 'Your application status could not be loaded. Please try again.';
        render();
        return;
      }
    }
    const [overviewRes, draftsRes, finRes] = await Promise.allSettled([
      apiGetPartnerOverview(role),
      apiGetPartnerDrafts(role),
      apiGetPartnerFinancials()
    ]);
    if(!isCurrent()) return;
    if(overviewRes.status === 'fulfilled') state.partnerOverview = overviewRes.value;
    if(draftsRes.status === 'fulfilled') state.partnerDrafts = draftsRes.value;
    if(finRes.status === 'fulfilled') state.partnerFinancials = finRes.value;
    const failures = [overviewRes, draftsRes, finRes].filter(r => r.status === 'rejected');

    if(role === 'Professional'){
      const [proRes, srvRes, bRes, catalogRes] = await Promise.allSettled([
        apiGetProfessionalProfile(),
        apiGetProfessionalServices(),
        apiGetProfessionalBookings(),
        apiGetServices()
      ]);
      if(!isCurrent()) return;
      if(proRes.status === 'fulfilled') state.partnerProProfile = proRes.value;
      if(srvRes.status === 'fulfilled') state.partnerProServices = srvRes.value;
      if(bRes.status === 'fulfilled') state.partnerProBookings = bRes.value;
      if(catalogRes.status === 'fulfilled') state.partnerServiceCatalog = catalogRes.value;
      failures.push(...[proRes, srvRes, bRes, catalogRes].filter(r => r.status === 'rejected'));
    } else if(role === 'Salon Owner'){
      const [salRes, salSrvRes, staffRes, bRes] = await Promise.allSettled([
        apiGetSalonProfile(),
        apiGetSalonServices(),
        apiGetSalonStaff(),
        apiGetSalonBookings()
      ]);
      if(!isCurrent()) return;
      if(salRes.status === 'fulfilled') state.partnerSalonProfile = salRes.value;
      if(salSrvRes.status === 'fulfilled') state.partnerSalonServices = salSrvRes.value;
      if(staffRes.status === 'fulfilled') state.partnerSalonStaff = staffRes.value;
      if(bRes.status === 'fulfilled') state.partnerSalonBookings = bRes.value;
      failures.push(...[salRes, salSrvRes, staffRes, bRes].filter(r => r.status === 'rejected'));
    } else if(role === 'Product Seller'){
      const [prodRes, ordRes, listRes, subRes, retRes, mvFinRes, catalogRes] = await Promise.allSettled([
        apiGetSellerProducts(),
        apiGetSellerOrders(),
        apiGetSellerListings(),
        apiGetSellerSuborders(),
        apiGetSellerReturns(),
        apiGetSellerMultiVendorFinancials(),
        apiGetProducts()
      ]);
      if(!isCurrent()) return;
      if(prodRes.status === 'fulfilled') state.partnerSellerProducts = prodRes.value;
      if(ordRes.status === 'fulfilled') state.partnerSellerOrders = ordRes.value;
      if(listRes.status === 'fulfilled') state.partnerSellerListings = listRes.value;
      if(subRes.status === 'fulfilled') state.partnerSellerSuborders = subRes.value;
      if(retRes.status === 'fulfilled') state.partnerSellerReturns = retRes.value;
      if(mvFinRes.status === 'fulfilled') state.partnerSellerMVFinancials = mvFinRes.value;
      if(catalogRes.status === 'fulfilled') state.partnerProductCatalog = catalogRes.value;
      failures.push(...[prodRes, ordRes, listRes, subRes, retRes, mvFinRes, catalogRes].filter(r => r.status === 'rejected'));
    }
    if(!isCurrent()) return;
    if(role !== 'Product Seller' && state.user?.role !== 'customer') {
      state.partnerAvailabilityReady = false;
      try { const days = await apiGetAvailability(); if(!isCurrent()) return; state.availability = days; state.partnerAvailabilityReady = true; } catch { if(!isCurrent()) return; failures.push({status:'rejected'}); }
    }
    state.partnerDataReady = failures.length === 0;
    state.partnerDataError = failures.length ? 'Some information could not be loaded. Please retry before making decisions based on this page.' : '';
    persist();
    render();
  } catch(err) {
    if(!isCurrent()) return;
    state.partnerDataError = 'Your workspace could not be loaded. Please try again.';
    render();
  }
}

const PARTNER_SERVICE_CATEGORIES = ['Hair','Skin','Nails','Makeup','Spa','Beard','Threading','Waxing','Packages'];
const partnerCustomServiceForm = ({ formId, editing = null, showCities = false, defaultCity = 'Mumbai' }) => {
  const catOptions = PARTNER_SERVICE_CATEGORIES.map(c =>
    '<option value="'+esc(c)+'"'+((editing?.category || 'Hair')===c?' selected':'')+'>'+esc(c)+'</option>'
  ).join('');
  return '<form id="'+formId+'" class="form-grid partner-service-form">' +
    (editing ? '<input type="hidden" name="service_id" value="'+esc(editing.id)+'">' : '') +
    '<label>Service name<input name="name" required minlength="2" placeholder="e.g. Signature Keratin Ritual" value="'+esc(editing?.name || '')+'"></label>' +
    '<label>Category<select name="category">'+catOptions+'</select></label>' +
    '<label>Price (₹)<input name="price" type="number" min="1" step="1" required placeholder="999" value="'+(editing?.price ?? '')+'"></label>' +
    '<label>Duration<input name="duration" required placeholder="e.g. 60 min" value="'+esc(editing?.duration || '45 min')+'"></label>' +
    audienceField(editing?.audience) +
    (showCities ? '<label>Cities (comma-separated)<input name="cities" placeholder="Mumbai, Bengaluru" value="'+esc((Array.isArray(editing?.cities) ? editing.cities.join(', ') : editing?.service_cities) || defaultCity)+'"></label>' : '') +
    '<label style="grid-column:1/-1">Service image URL (optional)<input name="img" placeholder="https://images.unsplash.com/..." value="'+esc(editing?.img || '')+'"></label>' +
    '<label style="grid-column:1/-1">Description<textarea name="desc" rows="2" placeholder="Describe what is included in this service…">'+esc(editing?.desc || '')+'</textarea></label>' +
    '<div class="partner-service-form-actions" style="grid-column:1/-1">' +
      '<button class="btn btn-primary" type="submit">'+(editing ? 'Save Service Changes ' : '+ Add Custom Service ')+icon('arrow',17)+'</button>' +
      (editing ? '<button class="btn btn-outline" type="button" data-action="partner-service-edit-cancel">Cancel edit</button>' : '') +
    '</div>' +
  '</form>';
};

const audienceOptions = value => ['unisex','women','men'].map(v => '<option value="'+v+'"'+((!value || value === 'unspecified' ? 'unisex' : value)===v?' selected':'')+'>'+({unisex:'Unisex',women:'Women',men:'Men'})[v]+'</option>').join('');
const audienceField = value => '<label>Suitable for<select name="audience">'+audienceOptions(value)+'</select></label>';

function partnerPage(){
  const role = state.partnerRole, tabs = roleSections[role] || ['Overview'];
  const tab = state.partnerTab;
  const overview = state.partnerOverview;

  const ready = state.partnerDataReady;
  const value = (v, format = false) => v == null ? '—' : (format ? money(v) : v);
  const bookings = role === 'Professional' ? state.partnerProBookings : state.partnerSalonBookings;
  const fallbackMetrics = role === 'Professional' ? [
    ['Upcoming appointments', value((bookings || []).filter(b => b.status === 'confirmed').length)],
    ['Services listed', value(state.partnerProServices?.length)],
    ['Recorded earnings', value(state.partnerFinancials?.net_earnings, true)]
  ] : role === 'Salon Owner' ? [
    ['Appointments', value(bookings?.length)],
    ['Staff members', value(state.partnerSalonStaff?.length)],
    ['Recorded earnings', value(state.partnerFinancials?.net_earnings, true)]
  ] : [
    ['Products', value(state.partnerSellerProducts?.length)],
    ['Orders to fulfill', value((state.partnerSellerSuborders || []).filter(o => ['placed','packed'].includes(o.status)).length)],
    ['Available balance', value(state.partnerSellerMVFinancials?.matured_balance_available, true)]
  ];
  const metrics = (Array.isArray(overview?.metrics) && overview.metrics.length)
    ? overview.metrics.map(m => [m.label, m.value ?? '—'])
    : fallbackMetrics;

  let body = '';

  if(tab === 'Overview'){
    const quick = role === 'Professional' ? ['Upcoming appointments','Availability calendar','Services & pricing','Profile management'] : role === 'Salon Owner' ? ['Appointments','Staff management','Salon profile','Availability'] : ['Orders & fulfillment','Products','Inventory & stock','Returns & refunds'];
    const sellerRecent = (state.partnerSellerSuborders && state.partnerSellerSuborders.length)
      ? state.partnerSellerSuborders.slice(0,4)
      : (state.partnerSellerOrders && state.partnerSellerOrders.length)
        ? state.partnerSellerOrders.slice(0,4)
        : (overview?.orders || []).slice(0,4);
    const bookingRecent = (bookings && bookings.length)
      ? bookings.filter(b => b.status === 'confirmed').slice(0,4)
      : (overview?.bookings || []).filter(b => !b.status || b.status === 'confirmed').slice(0,4);
    const recent = role === 'Product Seller' ? sellerRecent : bookingRecent;
    body = '<div class="dash-intro"><div><p class="dash-kicker">YOUR WORKSPACE</p><h3>Welcome'+(state.user?.name ? ', '+esc(state.user.name.split(' ')[0]) : '')+'.</h3><p>Here’s a look at what matters to your business.</p></div></div>' +
      '<div class="dashboard-metrics">'+metrics.map(x=>'<div><span>'+x[0]+'</span><strong>'+x[1]+'</strong></div>').join('')+'</div>' +
      '<div class="dash-overview-grid"><section class="dashboard-panel"><div class="dash-panel-heading"><div><span class="dash-kicker">STAY ON TOP OF YOUR DAY</span><h3>'+(role === 'Product Seller' ? 'Recent orders' : 'Upcoming appointments')+'</h3></div><button class="dash-link" data-action="partner-tab" data-id="'+(role === 'Product Seller'?'Orders & fulfillment':role === 'Professional'?'Upcoming appointments':'Appointments')+'">View all →</button></div>' +
      (recent.length ? recent.map(b => '<div class="dash-row"><div><strong>'+esc(role === 'Product Seller' ? 'Order #'+(b.suborder_id || b.id) : b.title)+'</strong><small>'+esc(role === 'Product Seller' ? String(b.created_at || b.date || '').slice(0,10) : formatDate(b.date)+' · '+b.time)+'</small></div><span class="dash-status">'+esc(b.status || '')+'</span></div>').join('') : '<div class="dash-empty"><strong>Nothing to show yet</strong><p>'+(ready || overview ? 'New activity will appear here.' : 'Your workspace data is not available yet.')+'</p></div>')+'</section>' +
      '<section class="dashboard-panel"><span class="dash-kicker">QUICK ACTIONS</span><h3>Get things done.</h3><p>Jump straight back into your work.</p><div class="dashboard-actions">'+quick.map(t => '<button data-action="partner-tab" data-id="'+t+'">'+esc(t)+' '+icon('arrow',16)+'</button>').join('')+'</div></section></div>';
  } else if(tab.toLowerCase().includes('registration') || tab === 'Partner application'){
    const drafts = (state.partnerDrafts || []).filter(d => (d.role || '').toLowerCase() === role.toLowerCase() || (d.role || '') === role);
    const pendingDraft = drafts.find(d => d.status === 'PENDING');
    const approvedDraft = drafts.find(d => String(d.status || '').toUpperCase() === 'APPROVED');
    const regConfig = role === 'Salon Owner' ? {
      title: 'Salon & Studio Registration',
      subtitle: 'Register your physical salon or parlour to accept in-salon bookings and manage your team.',
      nameLabel: 'Salon / studio name',
      namePlaceholder: 'e.g. The Ivory Room Studio',
      nameValue: '',
      phoneLabel: 'Studio reception phone',
      cityLabel: 'Salon city & neighbourhood',
      cityPlaceholder: 'e.g. Bandra West, Mumbai',
      priceLabel: 'Average service price (₹)',
      priceValue: '1500',
      descLabel: 'About your salon, chairs & service menu',
      descPlaceholder: 'Describe your studio ambience, number of styling chairs, and core disciplines (Hair, Skin, Nails, Spa)...',
      docsLabel: 'Trade license / GST / hygiene certificate URLs (comma-separated)',
      docsPlaceholder: 'https://example.com/salon-license.pdf, https://example.com/gst.pdf',
      portLabel: 'Salon interior photos or website URLs (comma-separated)',
      portPlaceholder: 'https://instagram.com/your-salon, https://yoursalon.com',
      cta: 'Submit Salon Application'
    } : role === 'Product Seller' ? {
      title: 'Beauty Brand & Seller Registration',
      subtitle: 'Onboard your beauty brand or authorised distributorship to list SKUs in the GlamGo Store.',
      nameLabel: 'Brand or company name',
      namePlaceholder: 'e.g. Lumière Botanicals Pvt. Ltd.',
      nameValue: '',
      phoneLabel: 'Business contact number',
      cityLabel: 'Warehouse / dispatch city',
      cityPlaceholder: 'e.g. Mumbai, Bengaluru, Delhi',
      priceLabel: 'Average product price (₹)',
      priceValue: '1200',
      descLabel: 'Brand story, hero SKUs & product categories',
      descPlaceholder: 'Share your skincare, makeup, haircare or fragrance line, manufacturing standards, and fulfillment SLA...',
      docsLabel: 'GST / cosmetic license / brand authorisation URLs (comma-separated)',
      docsPlaceholder: 'https://example.com/gst-cert.pdf, https://example.com/brand-auth.pdf',
      portLabel: 'Brand store / product catalog URLs (comma-separated)',
      portPlaceholder: 'https://yourbrand.com, https://instagram.com/yourbrand',
      cta: 'Submit Seller Application'
    } : {
      title: 'Independent Beauty Professional Registration',
      subtitle: 'Join GlamGo as a verified at-home specialist for skin, hair, makeup, nails, or spa rituals.',
      nameLabel: 'Full professional name',
      namePlaceholder: 'e.g. Nisha Kapoor',
      nameValue: state.user?.name || '',
      phoneLabel: 'Direct mobile number',
      cityLabel: 'Service city',
      cityPlaceholder: 'Mumbai, Bengaluru, Delhi',
      priceLabel: 'Starting doorstep visit fee (₹)',
      priceValue: '799',
      descLabel: 'Specialties, years of experience & training',
      descPlaceholder: 'Describe your beauty disciplines, years of client experience, and hygiene/kit standards...',
      docsLabel: 'ID proof & beauty certification URLs (comma-separated)',
      docsPlaceholder: 'https://example.com/id-proof.pdf, https://example.com/academy-cert.pdf',
      portLabel: 'Portfolio / Instagram work links (comma-separated)',
      portPlaceholder: 'https://instagram.com/yourwork, https://portfolio.com',
      cta: 'Submit Professional Application'
    };

    body = '<div class="dashboard-panel">' +
      '<div class="account-heading">' +
        '<div>' +
          '<h3>'+regConfig.title+'</h3>' +
          '<p style="color:var(--muted);font-size:12px;margin:4px 0 0">'+regConfig.subtitle+'</p>' +
        '</div>' +
      '</div>' +
      (state.user?.role === 'customer' && !state.partnerDataReady ? '<div class="dash-empty"><strong>Checking your application</strong><p>'+(state.partnerDataError ? 'Please retry to see your application status.' : 'Loading your application status…')+'</p></div>' : approvedDraft ?
        '<div style="background:var(--ivory);border:1px solid var(--champagne);padding:24px;margin-top:20px">' +
          '<span class="badge badge-approved">APPLICATION APPROVED</span>' +
          '<h4 style="font-family:var(--serif);font-size:24px;margin:12px 0 6px">'+esc(approvedDraft.name)+'</h4>' +
          '<p style="color:var(--muted);font-size:12px;line-height:1.6">Your '+esc(approvedDraft.role)+' workspace is approved and ready. Open your Partner Studio to manage listings, bookings, and payouts.</p>' +
          '<button type="button" class="btn btn-primary" style="margin-top:14px" data-action="partner-refresh">Open Partner Studio '+icon('arrow',16)+'</button>' +
        '</div>' : pendingDraft ?
        '<div style="background:var(--ivory);border:1px solid var(--champagne);padding:24px;margin-top:20px">' +
          '<span class="badge badge-pending">APPLICATION UNDER REVIEW</span>' +
          '<h4 style="font-family:var(--serif);font-size:24px;margin:12px 0 6px">'+esc(pendingDraft.name)+'</h4>' +
          '<p style="color:var(--muted);font-size:12px;line-height:1.6">'+esc(pendingDraft.description)+'</p>' +
          '<small style="color:var(--muted)">Submitted on '+new Date(pendingDraft.created_at).toLocaleDateString()+' · Reference #'+pendingDraft.id+'</small>' +
        '</div>' :
        role === 'Salon Owner' ?
          renderSalonOwnerRegistrationForm(ensureSalonRegForm()) :
        role === 'Professional' ?
          renderSpecialistRegistrationForm(ensureSpecialistRegForm()) :
        role === 'Product Seller' ?
          renderSellerRegistrationForm(ensureSellerRegForm()) :
        '<form id="partner-apply-form" class="form-grid" style="margin-top:20px">' +
          '<label>'+regConfig.nameLabel+' <em class="req-star">*</em><input name="name" required placeholder="'+esc(regConfig.namePlaceholder)+'" value="'+esc(regConfig.nameValue)+'"></label>' +
          '<label>'+regConfig.phoneLabel+' <em class="req-star">*</em><input name="phone" required placeholder="+91 98765 43210" value="'+esc(state.user?.phone||'')+'"></label>' +
          '<label>Email address <em class="req-star">*</em><input name="email" type="email" required placeholder="you@example.com" value="'+esc(state.user?.email||'')+'"></label>' +
          '<label>'+regConfig.cityLabel+' <em class="req-star">*</em><input name="city" required placeholder="'+esc(regConfig.cityPlaceholder)+'" value="Bengaluru"></label>' +
          '<label>'+regConfig.priceLabel+' <em class="req-star">*</em><input name="price" type="number" required placeholder="'+regConfig.priceValue+'" value="'+regConfig.priceValue+'"></label>' +
          '<label style="grid-column:1/-1">'+regConfig.descLabel+' <em class="req-star">*</em><textarea name="description" required rows="3" placeholder="'+esc(regConfig.descPlaceholder)+'"></textarea></label>' +
          '<label style="grid-column:1/-1">'+regConfig.docsLabel+'<input name="documents" placeholder="'+esc(regConfig.docsPlaceholder)+'"></label>' +
          '<label style="grid-column:1/-1">'+regConfig.portLabel+'<input name="portfolio" placeholder="'+esc(regConfig.portPlaceholder)+'"></label>' +
          '<button class="btn btn-primary" type="submit" style="grid-column:1/-1">'+regConfig.cta+' '+icon('arrow',17)+'</button>' +
        '</form>') +
      (drafts.length ? 
        '<div style="margin-top:35px;border-top:1px solid var(--border);padding-top:20px">' +
          '<h4>Application History</h4>' +
          drafts.map(d => '<div class="dash-row"><div><strong>#'+d.id+' · '+esc(d.name)+'</strong><small>'+money(d.price)+' · Submitted '+new Date(d.created_at).toLocaleDateString()+'</small></div><span class="badge badge-'+d.status.toLowerCase()+'">'+esc(d.status)+'</span></div>').join('') +
        '</div>' : '') +
    '</div>';
  } else if(tab === 'Profile management'){
    const pro = state.partnerProProfile || {};
    body = '<div class="dashboard-panel">' +
      '<h3>Professional Profile & Portfolio</h3>' +
      '<p>Keep your editorial bio, pricing, and certified specialty current for customer booking.</p>' +
      '<form id="partner-pro-profile-form" class="form-grid" style="margin-top:20px">' +
        '<label>Display name<input name="name" required value="'+esc(pro.name || state.user?.name || '')+'"></label>' +
        audienceField(pro.audience) +
        '<label>Specialty<input name="specialty" required placeholder="e.g. Bridal hair specialist" value="'+esc(pro.specialty || '')+'"></label>' +
        '<label>Experience level<input name="experience" required placeholder="e.g. 8 years of experience" value="'+esc(pro.experience || '')+'"></label>' +
        '<label>Base appointment price (₹)<input name="price" type="number" min="0" required value="'+(pro.price ?? '')+'"></label>' +
        '<label style="grid-column:1/-1">Portfolio image URL<input name="img" required value="'+esc(pro.img || '')+'"></label>' +
        '<button class="btn btn-primary" type="submit" style="grid-column:1/-1">Save Profile Updates '+icon('arrow',17)+'</button>' +
      '</form>' +
    '</div>';
  } else if(tab === 'Salon profile'){
    const sal = state.partnerSalonProfile || {};
    body = '<div class="dashboard-panel">' +
      '<h3>Salon Studio Profile</h3>' +
      '<p>Manage your studio details, neighborhood, operating hours, and photo assets.</p>' +
      '<form id="partner-salon-profile-form" class="form-grid" style="margin-top:20px">' +
        '<label>Studio name<input name="name" required value="'+esc(sal.name || '')+'"></label>' +
        '<label>Area / Locality<input name="area" required value="'+esc(sal.area || '')+'"></label>' +
        audienceField(sal.audience) +
        '<label>Operating hours<input name="hours" required placeholder="10:00 AM - 8:00 PM" value="'+esc(sal.hours || '')+'"></label>' +
        '<label>Starting price (₹)<input name="price" type="number" min="0" required value="'+(sal.price ?? '')+'"></label>' +
        '<label style="grid-column:1/-1">Studio exterior / Interior image URL<input name="img" required value="'+esc(sal.img || '')+'"></label>' +
        '<label style="grid-column:1/-1">About the studio<textarea name="about" required rows="3">'+esc(sal.about || '')+'</textarea></label>' +
        '<button class="btn btn-primary" type="submit" style="grid-column:1/-1">Save Studio Updates '+icon('arrow',17)+'</button>' +
      '</form>' +
    '</div>';
  } else if(tab === 'Staff management'){
    const staff = state.partnerSalonStaff || [];
    body = '<div class="dashboard-panel">' +
      '<div class="account-heading">' +
        '<div>' +
          '<h3>Salon Staff & Stylist Roster</h3>' +
          '<p style="color:var(--muted);font-size:12px;margin:4px 0 0">Add and manage stylists, therapists, and specialists available for client appointments.</p>' +
        '</div>' +
      '</div>' +
      '<form id="partner-staff-add-form" class="form-grid" style="margin:20px 0;padding:20px;background:var(--ivory);border:1px solid var(--border)">' +
        '<label>Stylist name<input name="name" required placeholder="Stylist full name"></label>' +
        '<label>Specialty<input name="specialty" required placeholder="e.g. Master Colorist, Skin Therapist"></label>' +
        '<label style="grid-column:1/-1">Avatar image URL<input name="img" placeholder="https://images.unsplash.com/..."></label>' +
        '<button class="btn btn-outline" type="submit" style="grid-column:1/-1">+ Add Stylist to Salon</button>' +
      '</form>' +
      (staff.length ? staff.map(st => '<div class="dash-row"><div><strong>'+esc(st.name)+'</strong><small>'+esc(st.specialty)+'</small></div><button class="btn btn-danger btn-sm" data-action="partner-staff-delete" data-id="'+st.id+'">Remove</button></div>').join('') : empty('user','No staff assigned yet','Add your stylists and specialists to allow customers to choose their expert.')) +
    '</div>';
  } else if(tab === 'Service catalogue'){
    const salonServices = state.partnerSalonServices || [];
    const legacyCats = state.partnerSalonProfile?.services || [];
    const editingSalonSvc = state.editingPartnerService?.role === 'Salon Owner' ? state.editingPartnerService.service : null;
    body = '<div class="dashboard-panel">' +
      '<div class="account-heading">' +
        '<div>' +
          '<h3>Salon Service Menu &amp; Pricing</h3>' +
          '<p style="color:var(--muted);font-size:12px;margin:4px 0 0">Add, price, and update the exact treatments customers can book at your salon.</p>' +
        '</div>' +
      '</div>' +
      partnerCustomServiceForm({ formId: 'partner-salon-service-form', editing: editingSalonSvc, showCities: false }) +
      (salonServices.length
        ? salonServices.map(s => '<div class="dash-row"><div><strong>'+esc(s.name)+' <span class="badge badge-info">'+esc(s.category)+'</span> <span class="badge badge-approved">'+esc((s.audience||'unisex').toUpperCase())+'</span></strong><small>'+esc(s.duration)+' · '+money(s.price)+(s.desc?' · '+esc(s.desc):'')+'</small></div><div class="partner-row-actions"><button class="btn btn-outline btn-sm" type="button" data-action="partner-salon-service-edit" data-id="'+esc(s.id)+'">Edit</button><button class="btn btn-danger btn-sm" type="button" data-action="partner-salon-service-delete" data-id="'+esc(s.id)+'">Remove</button></div></div>').join('')
        : '<div class="dash-empty"><strong>No custom menu services yet</strong><p>'+(legacyCats.length ? 'Customers currently see GlamGo category defaults ('+esc(legacyCats.join(', '))+'). Add your own salon services above to show custom pricing.' : 'Add your first salon service above so customers can book with your exact pricing.')+'</p></div>') +
    '</div>';
  } else if(tab.toLowerCase().includes('service')){
    const myServices = state.partnerProServices || [];
    const editingProSvc = state.editingPartnerService?.role === 'Professional' ? state.editingPartnerService.service : null;
    const proCity = state.partnerProProfile?.city || 'Mumbai';
    body = '<div class="dashboard-panel">' +
      '<div class="account-heading">' +
        '<div>' +
          '<h3>Offered Services &amp; Custom Menu</h3>' +
          '<p style="color:var(--muted);font-size:12px;margin:4px 0 0">Assign standard GlamGo treatments or publish your own custom at-home services with your pricing.</p>' +
        '</div>' +
      '</div>' +
      partnerCustomServiceForm({ formId: 'partner-pro-custom-service-form', editing: editingProSvc, showCities: true, defaultCity: proCity }) +
      '<div class="dash-service-picker" style="margin:20px 0;padding:15px;background:var(--ivory);border:1px solid var(--border);display:flex;gap:12px;align-items:center">' +
        '<select id="partner-service-select" aria-label="Choose a service" class="admin-role-select" style="flex:1;height:42px">' +
          (state.partnerServiceCatalog || []).map(s => '<option value="'+esc(s.id)+'">'+esc(s.name)+' ('+esc(s.category)+') — '+money(s.price)+'</option>').join('') +
        '</select>' +
        '<button class="btn btn-outline btn-sm" type="button" data-action="partner-pro-assign-service">Assign Master Service</button>' +
      '</div>' +
      (myServices.length ? myServices.map(s => '<div class="dash-row"><div><strong>'+esc(s.name)+' ('+esc(s.category)+') <span class="badge '+(s.is_custom?'badge-approved':'badge-info')+'">'+(s.is_custom?'Custom':'Catalog')+'</span></strong><small>'+esc(s.duration)+' · '+money(s.price)+(s.is_custom && s.audience?' · '+esc(s.audience.toUpperCase()):'')+'</small></div><div class="partner-row-actions">'+(s.is_custom?'<button class="btn btn-outline btn-sm" type="button" data-action="partner-pro-service-edit" data-id="'+esc(s.id)+'">Edit</button>':'')+'<button class="btn btn-danger btn-sm" type="button" data-action="partner-pro-unlink-service" data-id="'+esc(s.id)+'">'+(s.is_custom?'Remove':'Unlink')+'</button></div></div>').join('') : '<p style="color:var(--muted);padding:15px 0">No services added yet. Create a custom service above or assign one from the master catalog.</p>') +
    '</div>';
  } else if(tab === 'Availability calendar' || tab === 'Availability'){
    body = '<div class="dashboard-panel">' +
      '<h3>Weekly Working Days</h3>' +
      '<p>Select the days you accept client appointments. Changes sync in real time.</p>' +
      '<div class="availability-grid" style="margin-top:20px">' +
        ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day => '<button data-action="availability" data-id="'+day+'" '+(!state.partnerAvailabilityReady?'disabled':'')+' aria-pressed="'+state.availability.includes(day)+'" class="'+(state.availability.includes(day)?'active':'')+'"><strong>'+day+'</strong><span>'+(state.partnerAvailabilityReady ? (state.availability.includes(day)?'Available':'Unavailable') : 'Unavailable to load')+'</span></button>').join('') +
      '</div>' +
      '<p class="dashboard-note" style="margin-top:15px">Choose the days you are available. Individual time-slot controls are not available here yet.</p>' +
    '</div>';
  } else if(tab.toLowerCase().includes('booking') || tab.toLowerCase().includes('appointment')){
    let bList = role === 'Professional' ? (state.partnerProBookings || []) : (state.partnerSalonBookings || []);
    if(tab === 'Upcoming appointments') bList = bList.filter(b => b.status === 'confirmed');
    if(tab === 'Booking history') bList = bList.filter(b => ['completed','cancelled'].includes(b.status));
    if(tab === 'Booking requests') bList = bList.filter(b => b.status === 'pending');
    body = '<div class="dashboard-panel">' +
      '<div class="account-heading">' +
        '<div>' +
          '<h3>'+tab+'</h3>' +
          '<p style="color:var(--muted);font-size:12px;margin:4px 0 0">Review upcoming client bookings, update statuses, or mark appointments completed.</p>' +
        '</div>' +
      '</div>' +
      (bList.length ? '<label class="dash-search">Search appointments<input type="search" data-dashboard-search=".dash-row" placeholder="Search service, customer or date"></label>' : '') +
      (bList.length ? bList.map(b => '<div class="dash-row">' +
        '<div><strong>'+esc(b.title)+'</strong><small>'+formatDate(b.date)+' · '+b.time+(b.professional?' · Staff: '+esc(b.professional):'')+' · '+esc(b.customer_name||'Client')+' · '+money(b.price)+'</small><small style="color:var(--muted)">Location: '+esc(b.location)+'</small>'+((Array.isArray(b.addons)&&b.addons.length)?'<small style="color:var(--muted)">Add-ons: '+esc(b.addons.map(x=>x.name||x).join(', '))+'</small>':'')+'</div>' +
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
          '<span class="badge badge-'+b.status.toLowerCase()+'">'+esc(b.status)+'</span>' +
          (b.status === 'pending' ? '<button class="btn btn-danger btn-sm" data-action="'+(role==='Professional'?'partner-pro-cancel':'partner-salon-cancel')+'" data-id="'+b.id+'">Cancel</button>' : '') +
          (b.status === 'confirmed' ? 
            (role === 'Professional' ? (state.proVerifiedArrival?.[b.id] ? '<span class="badge badge-approved">Arrival verified</span>' : '<button class="btn btn-outline btn-sm" data-action="pro-verify-otp-open" data-id="'+b.id+'">Verify arrival PIN</button>') : '') +
            '<button class="btn btn-success btn-sm" data-action="'+(role==='Professional'?'partner-pro-complete':'partner-salon-complete')+'" data-id="'+b.id+'">Complete</button>' +
            '<button class="btn btn-danger btn-sm" data-action="'+(role==='Professional'?'partner-pro-cancel':'partner-salon-cancel')+'" data-id="'+b.id+'">Cancel</button>' : '') +
        '</div>' +
      '</div>').join('') : empty('calendar','No appointments yet','New client booking requests will appear here.')) +
    '</div>';
  } else if(tab === 'Marketplace listings' || tab === 'Marketplace Listings'){
    const listings = state.partnerSellerListings || [];
    body = '<div class="dashboard-panel">' +
      '<div class="account-heading">' +
        '<div>' +
          '<h3>Multi-Vendor Marketplace Listings</h3>' +
          '<p style="color:var(--muted);font-size:12px;margin:4px 0 0">List your stock on shared master catalog products. Compete with pricing, verified inventory, and express fulfillment.</p>' +
        '</div>' +
      '</div>' +
      '<form id="partner-seller-listing-form" class="form-grid" style="margin:20px 0;padding:20px;background:var(--ivory);border:1px solid var(--border)">' +
        '<label>Master Product' +
          '<select name="product_id" required class="admin-role-select" style="width:100%;height:42px">' +
            (state.partnerProductCatalog || []).map(p => '<option value="'+esc(p.id)+'">'+esc(p.name)+' ('+esc(p.brand)+') — Ref ₹'+p.price+'</option>').join('') +
          '</select>' +
        '</label>' +
        '<label>Merchant SKU<input name="sku" required placeholder="e.g. LUX-SERUM-001"></label>' +
        '<label>Your Offer Price (₹)<input name="price" type="number" step="0.01" required placeholder="2650" value="2650"></label>' +
        '<label>Allocated Stock<input name="stock" type="number" required placeholder="50" value="50"></label>' +
        '<label>Min Order Qty<input name="min_order_qty" type="number" required placeholder="1" value="1"></label>' +
        '<button class="btn btn-primary" type="submit" style="grid-column:1/-1">+ Create Marketplace Listing</button>' +
      '</form>' +
      (listings.length ? '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Product & SKU</th><th>Offer Price</th><th>Available Stock</th><th>Moderation</th><th>Active</th><th>Actions</th></tr></thead><tbody>' +
        listings.map(l => '<tr>' +
          '<td><strong>'+esc(l.product_name || l.product_id)+'</strong><br><small>SKU: '+esc(l.sku)+'</small></td>' +
          '<td><input type="number" id="listing-price-'+l.id+'" value="'+l.price+'" style="width:80px;padding:4px 6px;border:1px solid var(--border)"></td>' +
          '<td><input type="number" id="listing-stock-'+l.id+'" value="'+l.stock+'" style="width:70px;padding:4px 6px;border:1px solid var(--border)"></td>' +
          '<td>'+(l.moderation_status ? '<span class="badge badge-'+(l.moderation_status==='APPROVED'?'approved':l.moderation_status==='REJECTED'?'rejected':'pending')+'">'+esc(l.moderation_status)+'</span>' : 'Not available')+'</td>' +
          '<td><span class="badge badge-'+(l.is_active?'active':'suspended')+'">'+(l.is_active?'ACTIVE':'INACTIVE')+'</span></td>' +
          '<td><button class="btn btn-outline btn-sm" data-action="partner-listing-update" data-id="'+l.id+'">Save Changes</button></td>' +
        '</tr>').join('') +
      '</tbody></table></div>' : empty('bag','No marketplace listings yet','Attach an offer to any master product above to start selling.')) +
    '</div>';
  } else if(tab === 'Products'){
    const prods = state.partnerSellerProducts || [];
    body = '<div class="dashboard-panel">' +
      '<div class="account-heading">' +
        '<div>' +
          '<h3>Brand Product Catalog</h3>' +
          '<p style="color:var(--muted);font-size:12px;margin:4px 0 0">List and manage your bespoke beauty cosmetics, skincare, and haircare items.</p>' +
        '</div>' +
      '</div>' +
      '<form id="partner-seller-product-form" class="form-grid" style="margin:20px 0;padding:20px;background:var(--ivory);border:1px solid var(--border)">' +
        audienceField('unisex') +
        '<label>Brand name<input name="brand" required placeholder="e.g. Maison GlamGo"></label>' +
        '<label>Product title<input name="name" required placeholder="e.g. Botanical Facial Oil"></label>' +
        '<label>Category<input name="category" required placeholder="Skincare, Haircare, Cosmetics" value="Skincare"></label>' +
        '<label>Retail price (₹)<input name="price" type="number" required placeholder="2400" value="2400"></label>' +
        '<label>Initial stock<input name="stock" type="number" required placeholder="50" value="50"></label>' +
        '<label>Tag (optional)<input name="tag" placeholder="Bestseller, Organic"></label>' +
        '<label style="grid-column:1/-1">Product image URL<input name="img" required value="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=500"></label>' +
        '<label style="grid-column:1/-1">Description<textarea name="description" required rows="2" placeholder="Cold-pressed organic ingredients..."></textarea></label>' +
        '<button class="btn btn-primary" type="submit" style="grid-column:1/-1">+ Create & List Product</button>' +
      '</form>' +
      (prods.length ? prods.map(p => '<details class="dash-product"><summary><span><strong>'+esc(p.name)+'</strong><small>'+esc(p.brand)+' · '+esc(p.category)+' · '+money(p.price)+'</small></span><span>Edit product ↓</span></summary><form class="form-grid partner-product-edit-form" data-product-id="'+esc(p.id)+'">'+audienceField(p.audience)+'<label>Brand<input name="brand" required value="'+esc(p.brand)+'"></label><label>Product name<input name="name" required value="'+esc(p.name)+'"></label><label>Category<input name="category" required value="'+esc(p.category)+'"></label><label>Price (₹)<input name="price" type="number" min="0.01" step="0.01" required value="'+p.price+'"></label><label>Image URL<input name="img" required value="'+esc(p.img || '')+'"></label><label>Ingredients<input name="ingredients" value="'+esc(p.ingredients || '')+'"></label><label style="grid-column:1/-1">Description<textarea name="description" required>'+esc(p.description || '')+'</textarea></label><button class="btn btn-primary" type="submit">Save product</button></form></details>').join('') : '<p style="color:var(--muted)">No products created yet.</p>') +
    '</div>';
  } else if(tab === 'Inventory' || tab === 'Inventory & stock'){
    const prods = state.partnerSellerProducts || [];
    const listings = state.partnerSellerListings || [];
    body = '<div class="dashboard-panel">' +
      '<div class="account-heading">' +
        '<div>' +
          '<h3>Real-Time Inventory & Stock Alerts</h3>' +
          '<p style="color:var(--muted);font-size:12px;margin:4px 0 0">Live stock tracking across products and marketplace listings. Low stock warning fires at 5 units or below.</p>' +
        '</div>' +
      '</div>' +
      (listings.length ? '<div style="margin-top:16px"><h4 style="margin-bottom:10px">Multi-Vendor Listings Stock</h4><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Product & SKU</th><th>Current Stock</th><th>Status</th><th>Update Stock</th></tr></thead><tbody>' +
        listings.map(l => '<tr>' +
          '<td><strong>'+esc(l.product_name || l.product_id)+'</strong><br><small>SKU: '+esc(l.sku)+'</small></td>' +
          '<td><strong>'+l.stock+' units</strong></td>' +
          '<td>'+(l.stock <= 5 ? '<span class="badge badge-warning">LOW STOCK</span>' : '<span class="badge badge-approved">HEALTHY</span>')+'</td>' +
          '<td><div style="display:flex;gap:6px"><input type="number" id="listing-stock-'+l.id+'" value="'+l.stock+'" style="width:70px;padding:4px 8px;border:1px solid var(--border)"><button class="btn btn-outline btn-sm" data-action="partner-listing-update" data-id="'+l.id+'">Update</button></div></td>' +
        '</tr>').join('') +
      '</tbody></table></div></div>' : '') +
      (prods.length ? '<div style="margin-top:24px"><h4 style="margin-bottom:10px">Direct Products Stock</h4><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Current Stock</th><th>Status</th><th>Update Stock</th></tr></thead><tbody>' +
        prods.map(p => '<tr>' +
          '<td><strong>'+esc(p.name)+'</strong><br><small>'+esc(p.brand)+'</small></td>' +
          '<td>'+esc(p.category)+'</td>' +
          '<td><strong>'+p.stock+' units</strong></td>' +
          '<td>'+(p.stock <= 5 ? '<span class="badge badge-warning">LOW STOCK ALERT</span>' : '<span class="badge badge-approved">HEALTHY</span>')+'</td>' +
          '<td><div style="display:flex;gap:6px"><input type="number" id="stock-input-'+p.id+'" value="'+p.stock+'" style="width:70px;padding:4px 8px;border:1px solid var(--border)"><button class="btn btn-outline btn-sm" data-action="partner-stock-update" data-id="'+p.id+'">Update</button></div></td>' +
        '</tr>').join('') +
      '</tbody></table></div></div>' : '') +
      (!listings.length && !prods.length ? '<p style="color:var(--muted);padding:20px 0">No products or listings available in inventory.</p>' : '') +
    '</div>';
  } else if(tab === 'Orders & fulfillment' || tab === 'Orders & Shipping' || tab.toLowerCase().includes('order') || tab === 'Shipping'){
    const suborders = state.partnerSellerSuborders || [];
    const legacyOrders = state.partnerSellerOrders || [];
    body = '<div class="dashboard-panel">' +
      '<div class="account-heading">' +
        '<div>' +
          '<h3>Multi-Vendor Suborders & Fulfillment</h3>' +
          '<p style="color:var(--muted);font-size:12px;margin:4px 0 0">Manage your packages independently. Pack items, assign carrier AWB tracking, and mark delivery milestones.</p>' +
        '</div>' +
      '</div>' +
      (suborders.length ? suborders.map(s => '<div class="dash-row" style="flex-direction:column;align-items:stretch;gap:12px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center">' +
          '<div><strong>Suborder #'+esc(s.suborder_id)+'</strong><small>Parent: '+esc(s.parent_order_id)+' · '+(s.created_at?.slice(0,10)||'Recent')+' · '+money(s.subtotal)+' · Shipping: '+money(s.shipping_fee)+' · Payment: '+esc(s.payment_status||'pending')+'</small></div>' +
          '<span class="badge badge-'+(s.status==='delivered'?'approved':s.status==='cancelled'?'rejected':'info')+'">'+esc(s.status).toUpperCase()+'</span>' +
        '</div>' +
        '<div style="font-size:11px;color:var(--muted)">Deliver to: '+esc(s.shipping_address_label||'Home')+' — '+esc(s.shipping_address_text||'')+'</div>' +
        (s.shipment ? '<div style="background:var(--ivory);padding:10px;border:1px solid var(--border);font-size:12px">Carrier: <strong>'+esc(s.shipment.carrier_name)+'</strong> · Tracking AWB: <strong>'+esc(s.shipment.tracking_number)+'</strong>'+(safeHttpUrl(s.shipment.tracking_url)?' · <a href="'+esc(safeHttpUrl(s.shipment.tracking_url))+'" target="_blank" rel="noopener noreferrer" style="color:var(--champagne)">Live Courier Tracking</a>':'')+'</div>' : '') +
        '<div style="background:var(--ivory);padding:10px;border:1px solid var(--border)">' +
          (s.items || []).map(i => '<div style="font-size:11px">'+esc(i.name)+(i.variant_name?' ('+esc(i.variant_name)+')':'')+(i.sku?' · SKU: '+esc(i.sku):'')+' × '+i.qty+' ('+money(i.price)+')</div>').join('') +
        '</div>' +
        '<div style="display:flex;gap:8px;justify-content:flex-end">' +
          (s.status === 'placed' ? '<button class="btn btn-outline btn-sm" data-action="partner-suborder-pack" data-id="'+s.suborder_id+'">Pack Suborder</button>' : '') +
          (s.status === 'packed' ? '<button class="btn btn-primary btn-sm" data-action="partner-suborder-ship" data-id="'+s.suborder_id+'">Dispatch & Enter Tracking</button>' : '') +
          (s.status === 'in_transit' ? '<button class="btn btn-success btn-sm" data-action="partner-suborder-deliver" data-id="'+s.suborder_id+'">Confirm Delivery</button>' : '') +
        '</div>' +
      '</div>').join('') : (legacyOrders.length ? legacyOrders.map(o => '<div class="dash-row" style="flex-direction:column;align-items:stretch;gap:12px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center">' +
          '<div><strong>Order #'+esc(o.id)+'</strong><small>'+o.date+' · '+money(o.total)+' · Payment: '+esc(o.payment_status)+'</small></div>' +
          '<span class="badge badge-info">'+esc(o.status)+'</span>' +
        '</div>' +
        '<div style="font-size:11px;color:var(--muted)">Deliver to: '+esc(o.address_text)+'</div>' +
        '<div style="background:var(--ivory);padding:10px;border:1px solid var(--border)">' +
          (o.items || []).map(i => '<div style="font-size:11px">'+esc(i.name)+(i.variant_name?' ('+esc(i.variant_name)+')':'')+' × '+i.qty+' ('+money(i.price)+')</div>').join('') +
        '</div>' +
        '<div style="display:flex;gap:8px;justify-content:flex-end">' +
          (o.status === 'placed' ? '<button class="btn btn-outline btn-sm" data-action="partner-order-pack" data-id="'+o.id+'">Pack Order</button>' : '') +
          (o.status === 'packed' ? '<button class="btn btn-primary btn-sm" data-action="partner-order-ship" data-id="'+o.id+'">Ship Order</button>' : '') +
          (o.status === 'in_transit' ? '<button class="btn btn-success btn-sm" data-action="partner-order-deliver" data-id="'+o.id+'">Mark Delivered</button>' : '') +
        '</div>' +
      '</div>').join('') : empty('bag','No orders received yet','Customer purchases from your brand or listings will appear here.'))) +
    '</div>';
  } else if(tab === 'Returns & refunds' || tab.toLowerCase().includes('return')){
    const returns = state.partnerSellerReturns || [];
    body = '<div class="dashboard-panel">' +
      '<div class="account-heading">' +
        '<div>' +
          '<h3>Customer Returns & Reverse Logistics</h3>' +
          '<p style="color:var(--muted);font-size:12px;margin:4px 0 0">Inspect client return requests. Approved returns trigger gateway refund orchestration and optional restocking.</p>' +
        '</div>' +
      '</div>' +
      (returns.length ? returns.map(r => {
        const actionable = r.status === 'REQUESTED' || r.status === 'PENDING' || r.status === 'REFUND_FAILED';
        const badgeCls = (r.status==='REFUNDED'||r.status==='APPROVED') ? 'approved' : (r.status==='REJECTED'||r.status==='REFUND_FAILED') ? 'rejected' : 'pending';
        return '<div class="dash-row" style="flex-direction:column;align-items:stretch;gap:10px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center">' +
            '<div><strong>Return #'+esc(r.id)+' · Suborder #'+esc(r.suborder_id)+'</strong><small>Requested: '+(r.created_at?.slice(0,10)||'Recent')+' · Item #'+r.order_item_id+' (Qty: '+(r.return_qty||1)+') · Refund: '+money(r.refund_amount||0)+'</small></div>' +
            '<span class="badge badge-'+badgeCls+'">'+esc(r.status)+'</span>' +
          '</div>' +
          '<div style="background:var(--ivory);padding:10px;border:1px solid var(--border);font-size:12px">' +
            '<strong>Reason:</strong> '+esc(r.reason)+'<br>' +
            '<strong>Refund state:</strong> '+esc(r.refund_status||'NONE')+(r.gateway_refund_id ? ' (Gateway Ref: <code>'+esc(r.gateway_refund_id)+'</code>)' : '')+'<br>' +
            (r.detailed_explanation ? '<span style="color:var(--muted)"><strong>Customer note:</strong> '+esc(r.detailed_explanation)+'</span><br>' : '') +
            (r.rejection_reason ? '<span style="color:#721c24"><strong>Seller decision reason:</strong> '+esc(r.rejection_reason)+'</span>' : '') +
          '</div>' +
          (actionable ? '<div style="display:flex;gap:8px;justify-content:flex-end">' +
            '<button class="btn btn-success btn-sm" data-action="partner-return-approve" data-id="'+esc(r.id)+'">'+(r.status==='REFUND_FAILED'?'Retry Refund':'Approve & Restock')+'</button>' +
            (r.status!=='REFUND_FAILED' ? '<button class="btn btn-danger btn-sm" data-action="partner-return-reject" data-id="'+esc(r.id)+'">Reject Return</button>' : '') +
          '</div>' : '') +
        '</div>';
      }).join('') : empty('shield','No return requests','When customers submit reverse logistics requests, you can inspect and decision them here.')) +
    '</div>';
  } else if(tab === 'Escrow & settlement' || ['Earnings','Revenue analytics','Sales analytics','Analytics'].includes(tab)){
    const mvFin = state.partnerSellerMVFinancials;
    if(role === 'Product Seller' && mvFin){
      body = '<div class="admin-kpi-grid">' +
        '<div class="admin-kpi-card"><span>HELD IN ESCROW</span><strong>'+money(mvFin.funds_in_escrow ?? 0)+'</strong><small>Pending delivery + 7-day return window</small></div>' +
        '<div class="admin-kpi-card"><span>MATURED / CLEARED</span><strong>'+money(mvFin.matured_balance_available ?? 0)+'</strong><small>Eligible (T+7, no open returns)</small></div>' +
        '<div class="admin-kpi-card"><span>SETTLED LEDGER</span><strong>'+money(mvFin.total_disbursed ?? 0)+'</strong><small>Marked settled internally</small></div>' +
        '<div class="admin-kpi-card"><span>TOTAL SALES VOLUME</span><strong>'+money(mvFin.gross_sales ?? 0)+'</strong><small>Commission (15%): '+money(mvFin.platform_commission_15pct ?? 0)+' · Refunds: '+money(mvFin.refund_deductions ?? 0)+'</small></div>' +
      '</div>' +
      '<div class="dashboard-panel" style="margin-top:20px">' +
        '<div class="account-heading">' +
          '<div>' +
            '<h3>Multi-Vendor Escrow & Settlement Ledger</h3>' +
            '<p style="color:var(--muted);font-size:12px;margin:4px 0 0">GlamGo Escrow holds merchant funds for 7 days (T+7) after confirmed delivery and blocks maturity while any return remains unresolved.</p>' +
          '</div>' +
          '<span class="badge badge-info">Policy: T+7 Return-Aligned Cooling Period</span>' +
        '</div>' +
        (mvFin.escrow_batches && mvFin.escrow_batches.length ? 
          '<div class="admin-table-wrap" style="margin-top:20px"><table class="admin-table"><thead><tr><th>Suborder</th><th>Net Settlement</th><th>Refunded</th><th>Comm. Reversed</th><th>Status</th><th>Maturity Date</th></tr></thead><tbody>' +
            mvFin.escrow_batches.map(rec => '<tr>' +
              '<td><strong>'+esc(rec.suborder_id)+'</strong></td>' +
              '<td><strong>'+money(rec.net_amount)+'</strong></td>' +
              '<td>'+money(rec.refunded_amount || 0)+'</td>' +
              '<td>'+money(rec.reversed_commission || 0)+'</td>' +
              '<td><span class="badge badge-'+(rec.status==='MATURED'||rec.status==='SETTLED'?'approved':rec.status==='CLAWBACK_REFUND'?'rejected':'pending')+'">'+esc(rec.status)+'</span></td>' +
              '<td><small>'+(rec.matures_at ? new Date(rec.matures_at).toLocaleDateString() : 'Pending Delivery')+'</small></td>' +
            '</tr>').join('') +
          '</tbody></table></div>' : '<p style="color:var(--muted);padding:25px 0">No escrow records initiated yet.</p>') +
      '</div>';
    } else {
      const fin = state.partnerFinancials || {
        gross_sales: 0,
        platform_commission: 0,
        refund_deductions: 0,
        net_earnings: 0,
        settlement_summary: { settled_amount: 0, pending_payout: 0, payout_status: 'pending_cycle' },
        statements: []
      };
      body = '<div class="admin-kpi-grid">' +
        '<div class="admin-kpi-card"><span>GROSS SALES</span><strong>'+money(fin.gross_sales)+'</strong><small>Total booking / order value</small></div>' +
        '<div class="admin-kpi-card"><span>COMMISSION (15%)</span><strong>'+money(fin.platform_commission)+'</strong><small>Platform curation & fee</small></div>' +
        '<div class="admin-kpi-card"><span>REFUND DEDUCTIONS</span><strong>'+money(fin.refund_deductions)+'</strong><small>Cancelled transactions</small></div>' +
        '<div class="admin-kpi-card"><span>NET EARNINGS</span><strong>'+money(fin.net_earnings)+'</strong><small>Calculated net earnings</small></div>' +
      '</div>' +
      '<div class="dashboard-panel" style="margin-top:20px">' +
        '<div class="account-heading">' +
          '<div>' +
            '<h3>Settlement Ledger & Statements</h3>' +
            '<p style="color:var(--muted);font-size:12px;margin:4px 0 0">Recorded transactions and calculated earnings. Settlement status does not confirm a bank payout.</p>' +
          '</div>' +
          '<span class="badge badge-info">Status: '+esc(fin.settlement_summary?.payout_status || 'Pending cycle')+'</span>' +
        '</div>' +
        (fin.statements?.length ? 
          '<div class="admin-table-wrap" style="margin-top:20px"><table class="admin-table"><thead><tr><th>Txn ID</th><th>Date</th><th>Item / Service</th><th>Gross</th><th>15% Fee</th><th>Net earnings</th><th>Status</th></tr></thead><tbody>' +
            fin.statements.map(s => '<tr>' +
              '<td><code>'+esc(s.transaction_id)+'</code></td>' +
              '<td>'+esc(s.date)+'</td>' +
              '<td><strong>'+esc(s.title)+'</strong></td>' +
              '<td>'+money(s.gross_amount)+'</td>' +
              '<td>'+money(s.commission_amount)+'</td>' +
              '<td><strong>'+money(s.net_amount)+'</strong></td>' +
              '<td><span class="badge badge-'+s.status.toLowerCase()+'">'+esc(s.status)+'</span></td>' +
            '</tr>').join('') +
          '</tbody></table></div>' : '<p style="color:var(--muted);padding:25px 0">No transaction statements recorded yet.</p>') +
      '</div>';
    }
  } else if(tab === 'Customer reviews' || tab === 'Reviews'){
    body = '<div class="dashboard-panel"><h3>Customer reviews</h3><p>Partner-specific reviews are not available in this workspace yet.</p></div>';
  } else {
    body = '<div class="dashboard-panel"><h3>'+esc(tab)+'</h3><p>This feature is not available in the dashboard yet.</p></div>';
  }

  const applicant = state.user?.role === 'customer';
  const isAdminUser = state.user?.role === 'admin';
  const navTabs = applicant ? ['Registration'] : tabs;
  const pSectionInfo = {
    'Overview': { icon: 'grid', sub: 'Key numbers & today\'s tasks', group: 'Workspace' },
    'Registration': { icon: 'shield', sub: 'Apply & upload KYC documents', group: 'Workspace' },
    'Identity verification': { icon: 'shield', sub: 'Verification & approval status', group: 'Workspace' },
    'Profile management': { icon: 'user', sub: 'Photo, bio & service areas', group: 'Workspace' },
    'Salon profile': { icon: 'salon', sub: 'Salon details, photos & hours', group: 'Workspace' },
    'Branches': { icon: 'pin', sub: 'Manage studio locations', group: 'Catalog & Schedule' },
    'Services & pricing': { icon: 'spark', sub: 'Manage service menu & rates', group: 'Catalog & Schedule' },
    'Service catalogue': { icon: 'spark', sub: 'Salon treatments & pricing', group: 'Catalog & Schedule' },
    'Staff management': { icon: 'user', sub: 'Stylists, photos & roles', group: 'Catalog & Schedule' },
    'Availability calendar': { icon: 'calendar', sub: 'Working days & time slots', group: 'Catalog & Schedule' },
    'Availability': { icon: 'calendar', sub: 'Open days & booking hours', group: 'Catalog & Schedule' },
    'Booking requests': { icon: 'bell', sub: 'Pending customer requests', group: 'Customers & Orders' },
    'Upcoming appointments': { icon: 'calendar', sub: 'Confirmed visits & arrival PIN', group: 'Customers & Orders' },
    'Appointments': { icon: 'calendar', sub: 'Manage salon appointments', group: 'Customers & Orders' },
    'Booking history': { icon: 'clock', sub: 'Completed & past visits', group: 'Customers & Orders' },
    'Marketplace listings': { icon: 'grid', sub: 'Listed catalog & pricing', group: 'Catalog & Schedule' },
    'Products': { icon: 'bag', sub: 'Create & edit your products', group: 'Catalog & Schedule' },
    'Inventory & stock': { icon: 'truck', sub: 'Stock levels & variants', group: 'Catalog & Schedule' },
    'Orders & fulfillment': { icon: 'bag', sub: 'Pack, ship & tracking AWB', group: 'Customers & Orders' },
    'Returns & refunds': { icon: 'shield', sub: 'Approve or inspect returns', group: 'Customers & Orders' },
    'Earnings': { icon: 'spark', sub: 'Payouts & net statements', group: 'Money & Settings' },
    'Revenue analytics': { icon: 'spark', sub: 'Sales & net statements', group: 'Money & Settings' },
    'Escrow & settlement': { icon: 'shield', sub: 'Matured balance & payouts', group: 'Money & Settings' },
    'Customer reviews': { icon: 'star', sub: 'Customer feedback & ratings', group: 'Customers & Orders' }
  };
  const upcomingBCount = (bookings || []).filter(b => b.status === 'confirmed').length;
  const openOrdersCount = (state.partnerSellerSuborders || []).filter(o => ['placed', 'packed'].includes(String(o.status || '').toLowerCase())).length;
  const openReturnsCount = (state.partnerSellerReturns || []).filter(r => String(r.status || '').toLowerCase().includes('requested') || String(r.status || '').toLowerCase() === 'pending').length;
  const badgeForTab = (t) => {
    if (t === 'Upcoming appointments' || t === 'Appointments') return upcomingBCount;
    if (t === 'Orders & fulfillment') return openOrdersCount;
    if (t === 'Returns & refunds') return openReturnsCount;
    if (t === 'Products') return (state.partnerSellerProducts || []).length;
    return 0;
  };
  const groupOrder = ['Workspace', 'Catalog & Schedule', 'Customers & Orders', 'Money & Settings'];
  const groupedPartner = {};
  navTabs.forEach(t => {
    const info = pSectionInfo[t] || { icon: 'grid', sub: 'Manage section', group: 'Workspace' };
    if (!groupedPartner[info.group]) groupedPartner[info.group] = [];
    groupedPartner[info.group].push({
      id: t,
      action: 'partner-tab',
      label: t,
      subtitle: info.sub,
      icon: info.icon,
      badge: badgeForTab(t),
      badgeTone: (t === 'Orders & fulfillment' || t === 'Returns & refunds') ? 'danger' : 'accent',
      active: t === tab
    });
  });
  const partnerGroups = groupOrder.filter(g => groupedPartner[g]?.length).map(g => ({ title: g, items: groupedPartner[g] }));
  const roleSwitcherHtml = (isAdminUser || applicant)
    ? '<div class="dash-sb-roleswitch" role="tablist" aria-label="Switch partner workspace">' +
        roles.map(r => '<button type="button" class="' + (r === role ? 'active' : '') + '" data-action="partner-role" data-id="' + esc(r) + '">' + esc(r === 'Product Seller' ? 'Seller' : r === 'Professional' ? 'Specialist' : 'Salon') + '</button>').join('') +
      '</div>'
    : '';
  const partnerFooter =
    (isAdminUser ? '<button type="button" class="dash-sb-foot-btn gold" data-action="admin">' + icon('shield', 15) + '<span>Admin Command Centre</span></button>' : '') +
    '<button type="button" class="dash-sb-foot-btn" data-action="account">' + icon('user', 15) + '<span>My Account</span></button>' +
    '<button type="button" class="dash-sb-foot-btn" data-action="public-home">' + icon('arrow', 15) + '<span>Back to GlamGo</span></button>';
  const curPInfo = pSectionInfo[tab] || { icon: 'grid', sub: 'Partner workspace' };
  const partnerQuickTabs = navTabs.slice(0, 4);
  const partnerQuickStrip = navTabs.length > 1
    ? '<div class="dash-quick-strip" aria-label="Quick workspace sections">' +
        partnerQuickTabs.map(t => '<button type="button" class="dash-quick-pill' + (t === tab ? ' active' : '') + '" data-action="partner-tab" data-id="' + esc(t) + '">' + esc(t.replace('Orders & fulfillment', 'Orders').replace('Inventory & stock', 'Stock').replace('Upcoming appointments', 'Upcoming').replace('Services & pricing', 'Services').replace('Salon profile', 'Profile')) + (badgeForTab(t) > 0 ? '<b>' + badgeForTab(t) + '</b>' : '') + '</button>').join('') +
        '<button type="button" class="dash-quick-pill menu" data-action="dash-drawer-open">' + icon('menu', 14) + 'All ' + navTabs.length + '</button>' +
      '</div>'
    : '';
  const attentionP = openOrdersCount + openReturnsCount;

  return '<div class="partner-page dash-shell dash-shell-v2' + (state.dashDrawerOpen ? ' is-drawer-open' : '') + '">' +
    renderDashSidebar({
      ariaLabel: 'Partner workspace navigation',
      brandTitle: role + ' Studio',
      brandSubtitle: 'PARTNER WORKSPACE',
      userName: state.user?.name || 'Partner',
      userEmail: state.user?.email || '',
      userRoleBadge: role === 'Product Seller' ? 'SELLER' : role === 'Salon Owner' ? 'SALON' : 'PRO',
      filterPlaceholder: 'Find studio section...',
      roleSwitcherHtml,
      groups: partnerGroups,
      footerHtml: partnerFooter
    }) +
    '<main class="partner-main dash-main-v2">' +
      '<header class="dash-topbar-v2">' +
        '<div class="dash-topbar-left">' +
          '<button type="button" id="dash-drawer-trigger" class="dash-menu-trigger" data-action="dash-drawer-open" aria-label="Open partner menu" aria-expanded="' + Boolean(state.dashDrawerOpen) + '" aria-controls="dash-sidebar-drawer">' + icon('menu', 17) + '<span>Menu</span>' + (attentionP > 0 ? '<span class="dot" aria-hidden="true"></span>' : '') + '</button>' +
          '<div class="dash-topbar-title"><span>GLAMGO / ' + esc(role.toUpperCase()) + '</span><strong>' + esc(tab) + '</strong><small>' + esc(curPInfo.sub) + '</small></div>' +
        '</div>' +
        '<div class="dash-topbar-actions">' +
          '<button type="button" class="dash-top-btn" data-action="partner-refresh">' + icon('clock', 15) + '<span class="dash-top-btn-lbl">Refresh</span></button>' +
          '<button type="button" class="dash-account" data-action="account">' + icon('user', 16) + '<span>' + esc(state.user?.name || 'Account') + '</span></button>' +
        '</div>' +
      '</header>' +
      partnerQuickStrip +
      '<div class="dash-content">' +
        (applicant ? '<div class="role-picker" aria-label="Choose partner type">' + roles.map(r => '<button class="' + (r === role ? 'active' : '') + '" data-action="partner-role" data-id="' + r + '">' + r + '</button>').join('') + '</div>' : '') +
        (state.partnerDataError ? '<div class="dash-alert" role="status">' + esc(state.partnerDataError) + ' <button data-action="partner-refresh">Retry</button></div>' : '') +
        body +
      '</div>' +
    '</main>' +
  '</div>';
}

let adminLoadSequence = 0;
async function loadAdminData(){
  if(state.user?.role !== 'admin') return;
  const token = tokenStorage.get();
  const requestId = ++adminLoadSequence;
  try {
    const [stats, users, drafts, logs, bookings, orders, catalogRes, servicesRes, productsRes, pushRes, telRes, govRes, analyticsRes, deletedRes, bcHistRes, couponsRes, payoutsRes, inqRes, cmsRes] = await Promise.allSettled([
      apiGetAdminStats(),
      apiGetAdminUsers(),
      apiGetAdminDrafts(),
      apiGetAuditLogs(100),
      apiGetAdminBookings(),
      apiGetAdminOrders(),
      apiGetAdminCatalog(),
      apiGetServices(),
      apiGetProducts(),
      apiGetAdminPushStats(),
      apiGetAdminTelemetrySummary(7),
      apiGetAdminGovernance(),
      apiAdminGetAnalytics(state.adminAnalyticsDays || 30),
      apiAdminGetDeletedUsers(),
      apiAdminGetBroadcastHistory(),
      apiAdminGetCoupons(),
      apiAdminGetPayouts(),
      apiAdminGetInquiries(''),
      apiAdminGetCms()
    ]);
    if(requestId !== adminLoadSequence || token !== tokenStorage.get() || state.user?.role !== 'admin') return;
    if(stats.status === 'fulfilled') state.adminStats = stats.value;
    if(users.status === 'fulfilled') state.adminUsers = users.value;
    if(drafts.status === 'fulfilled') state.adminDrafts = drafts.value;
    if(logs.status === 'fulfilled') state.adminAuditLogs = logs.value;
    if(bookings.status === 'fulfilled') state.adminBookings = bookings.value;
    if(orders.status === 'fulfilled') state.adminOrders = orders.value;
    if(catalogRes.status === 'fulfilled' && catalogRes.value){
      state.adminCatalog = catalogRes.value;
      state.adminServices = catalogRes.value.services || [];
      state.adminProducts = catalogRes.value.products || [];
    } else {
      if(servicesRes.status === 'fulfilled') state.adminServices = servicesRes.value;
      if(productsRes.status === 'fulfilled') state.adminProducts = productsRes.value;
      state.adminCatalog = {
        services: servicesRes.status === 'fulfilled' ? (servicesRes.value || []) : (state.adminServices || []),
        salons: [],
        products: productsRes.status === 'fulfilled' ? (productsRes.value || []) : (state.adminProducts || []),
        professionals: []
      };
    }
    if(pushRes.status === 'fulfilled') state.adminPushStats = pushRes.value;
    if(telRes.status === 'fulfilled') state.adminTelemetry = telRes.value;
    if(govRes.status === 'fulfilled') state.adminGovernance = govRes.value;
    if(analyticsRes.status === 'fulfilled') state.adminAnalytics = analyticsRes.value;
    if(deletedRes.status === 'fulfilled') state.adminDeletedUsers = deletedRes.value;
    if(bcHistRes.status === 'fulfilled') state.adminBroadcastHistory = bcHistRes.value;
    if(couponsRes.status === 'fulfilled') state.adminCoupons = couponsRes.value;
    if(payoutsRes.status === 'fulfilled') state.adminPayouts = payoutsRes.value;
    if(inqRes.status === 'fulfilled') state.adminInquiries = inqRes.value;
    if(cmsRes.status === 'fulfilled') state.adminCms = cmsRes.value;
    const coreFailed = [stats, users, drafts, logs, bookings, orders].some(r => r.status === 'rejected');
    state.adminDataError = coreFailed ? 'Some information could not be loaded. Retry to refresh the dashboard.' : '';
    state.adminDataLoaded = true;
    render();
  } catch(err) {
    console.warn('[Admin] Live sync notice:', err);
  }
}

function adminBadgeClass(st){
  const s = String(st || '').toLowerCase();
  if(s.includes('cancel') || s.includes('reject') || s.includes('suspend')) return 'badge-cancelled';
  if(s.includes('pending')) return 'badge-pending';
  if(s.includes('transit')) return 'badge-in_transit';
  return 'badge-approved';
}

function adminPage(){
  if(state.user?.role !== 'admin'){
    return '<div class="admin-shell"><main class="admin-main"><div class="admin-panel"><h2>Access Restricted</h2><p>Administrator privileges are required to view this command centre.</p><button class="btn btn-primary" data-action="landing">Return to GlamGo Store</button></div></main></div>';
  }

  let tab = state.adminTab || 'overview';
  if(tab === 'services'){ tab = 'catalog'; state.adminCatalogKind = 'service'; }
  if(tab === 'products'){ tab = 'catalog'; state.adminCatalogKind = 'product'; }

  const pendingCount = (state.adminDrafts || []).filter(d => d.status === 'PENDING').length;
  const errCount = Number(state.adminTelemetry?.error_count || 0);
  const openInqCount = Number(state.adminInquiries?.counts?.open || 0);
  const pendingPayoutCount = Number(state.adminPayouts?.summary?.pending_count || 0);
  const attentionTotal = pendingCount + errCount + openInqCount;

  const adminGroups = [
    {
      title: 'Command',
      items: [
        { id: 'overview', action: 'admin-tab', label: 'Overview', subtitle: 'Marketplace pulse & KPIs', icon: 'grid', active: tab === 'overview' },
        { id: 'analytics', action: 'admin-tab', label: 'Analytics', subtitle: 'Growth trends & funnels', icon: 'spark', active: tab === 'analytics' },
        { id: 'diagnostics', action: 'admin-tab', label: 'Diagnostics', subtitle: 'Errors & system health', icon: 'shield', badge: errCount, badgeTone: 'danger', active: tab === 'diagnostics' },
        { id: 'broadcast', action: 'admin-tab', label: 'Broadcast Studio', subtitle: 'Push, in-app & email alerts', icon: 'bell', active: tab === 'broadcast' }
      ]
    },
    {
      title: 'Moderation & Growth',
      items: [
        { id: 'moderation', action: 'admin-tab', label: 'Applications', subtitle: 'Approve partners & KYC', icon: 'shield', badge: pendingCount, badgeTone: 'danger', active: tab === 'moderation' },
        { id: 'catalog', action: 'admin-tab', label: 'Catalog', subtitle: 'Services, salons & products', icon: 'truck', active: tab === 'catalog' },
        { id: 'coupons', action: 'admin-tab', label: 'Coupons', subtitle: 'Promo codes & discounts', icon: 'spark', active: tab === 'coupons' },
        { id: 'payouts', action: 'admin-tab', label: 'Payouts & Escrow', subtitle: 'Partner settlements', icon: 'calendar', badge: pendingPayoutCount, active: tab === 'payouts' }
      ]
    },
    {
      title: 'Operations',
      items: [
        { id: 'users', action: 'admin-tab', label: 'Users & Audit', subtitle: 'Accounts, roles & deleted log', icon: 'user', active: tab === 'users' },
        { id: 'bookings', action: 'admin-tab', label: 'Bookings', subtitle: 'At-home & salon visits', icon: 'calendar', active: tab === 'bookings' },
        { id: 'orders', action: 'admin-tab', label: 'Orders', subtitle: 'Store orders & refunds', icon: 'bag', active: tab === 'orders' },
        { id: 'support', action: 'admin-tab', label: 'Support Inbox', subtitle: 'Customer tickets & replies', icon: 'whatsapp', badge: openInqCount, badgeTone: 'danger', active: tab === 'support' }
      ]
    },
    {
      title: 'Governance',
      items: [
        { id: 'cms', action: 'admin-tab', label: 'Site CMS', subtitle: 'Hero copy & live banner', icon: 'grid', active: tab === 'cms' },
        { id: 'audit-logs', action: 'admin-tab', label: 'Audit log', subtitle: 'Immutable admin trail', icon: 'clock', active: tab === 'audit-logs' },
        { id: 'rights', action: 'admin-tab', label: 'Rights & Guardrails', subtitle: 'Role permissions matrix', icon: 'shield', active: tab === 'rights' }
      ]
    }
  ];

  const adminFooter =
    '<button type="button" class="dash-sb-foot-btn gold" data-action="partners">' + icon('spark', 15) + '<span>Partner Studio</span></button>' +
    '<button type="button" class="dash-sb-foot-btn" data-action="account">' + icon('user', 15) + '<span>My Account</span></button>' +
    '<button type="button" class="dash-sb-foot-btn" data-action="landing">' + icon('arrow', 15) + '<span>Exit to Store</span></button>';

  const sidebar = renderDashSidebar({
    ariaLabel: 'Admin command navigation',
    brandTitle: 'Command Centre',
    brandSubtitle: 'PLATFORM GOVERNANCE',
    userName: state.user?.name || 'Admin',
    userEmail: state.user?.email || '',
    userRoleBadge: 'ADMIN',
    filterPlaceholder: 'Find admin tool...',
    groups: adminGroups,
    footerHtml: adminFooter
  });

  let mainContent = '';

  if(tab === 'overview'){
    const stats = state.adminStats;
    const pending = (state.adminDrafts || []).filter(d => d.status === 'PENDING');
    const logs = (state.adminAuditLogs || []).slice(0,5);
    const pushStats = state.adminPushStats;
    const metric = (label, val, note) => '<div class="admin-kpi-card"><span>'+label+'</span><strong>'+(val == null ? '—' : val)+'</strong><small>'+note+'</small></div>';
    mainContent =
      '<div class="dash-intro"><div><p class="dash-kicker">YOUR MARKETPLACE</p><h3>Good to see you'+(state.user?.name ? ', '+esc(state.user.name.split(' ')[0]) : '')+'.</h3><p>Live snapshot of GlamGo operations, revenue, push reach, and governance.</p></div><button class="btn btn-outline btn-sm" data-action="admin-refresh">Refresh Data</button></div>' +
      '<div class="admin-quick-actions">' +
        '<button class="btn btn-primary btn-sm" data-action="admin-tab" data-id="moderation">Review Pending Apps ('+pending.length+')</button>' +
        '<button class="btn btn-outline btn-sm" data-action="admin-tab" data-id="broadcast">Send Broadcast</button>' +
        '<button class="btn btn-outline btn-sm" data-action="admin-tab" data-id="catalog">Moderate Catalog</button>' +
        '<button class="btn btn-outline btn-sm" data-action="admin-tab" data-id="diagnostics">View Diagnostics</button>' +
        '<button class="btn btn-outline btn-sm" data-action="admin-tab" data-id="rights">Admin Rights &amp; Guardrails</button>' +
      '</div>' +
      '<div class="admin-kpi-grid">' +
        metric('PENDING APPLICATIONS', state.adminDataLoaded && !state.adminDataError ? pending.length : null, 'Awaiting review') +
        metric('TOTAL GMV', stats ? money(stats.gross_merchandise_value || 0) : null, 'Active bookings &amp; orders') +
        metric('COMMISSION (15%)', stats ? money(stats.platform_commission || 0) : null, 'Estimated platform share') +
        metric('PUSH-READY PHONES', pushStats ? pushStats.registered_devices : null, pushStats ? (pushStats.signed_in_devices+' signed in · '+pushStats.guest_devices+' guest') : 'FCM registered') +
      '</div>' +
      '<div class="admin-v-grid">' +
        '<div class="admin-v-card"><span>At-Home Services GMV</span><strong>'+(stats ? money(stats.services_gmv || 0) : '—')+'</strong></div>' +
        '<div class="admin-v-card"><span>Partner Salons GMV</span><strong>'+(stats ? money(stats.salons_gmv || 0) : '—')+'</strong></div>' +
        '<div class="admin-v-card"><span>Beauty Store GMV</span><strong>'+(stats ? money(stats.ecommerce_gmv || 0) : '—')+'</strong></div>' +
      '</div>' +
      '<div class="admin-kpi-grid">' +
        metric('CUSTOMERS', stats?.customers_count, 'Registered accounts') +
        metric('BOOKINGS', stats?.total_bookings, 'All appointments') +
        metric('ORDERS', stats?.total_orders, 'Retail purchases') +
        metric('CLIENT ERRORS (7D)', state.adminTelemetry ? errCount : null, errCount > 0 ? 'Check Diagnostics tab' : 'Healthy') +
      '</div>' +
      '<div class="dash-overview-grid"><section class="admin-panel"><div class="dash-panel-heading"><div><span class="dash-kicker">NEEDS ATTENTION</span><h2>Partner applications</h2></div><button class="dash-link" data-action="admin-tab" data-id="moderation">View all</button></div>' +
      (pending.length ? pending.slice(0,5).map(d=>'<div class="dash-row"><div><strong>'+esc(d.name)+'</strong><small>'+esc(d.role)+' · '+esc(d.applicant_name || 'Applicant')+'</small></div><div class="admin-actions"><button class="dash-link" data-action="admin-view-draft" data-id="'+d.id+'">Inspect</button><button class="btn btn-success btn-sm" data-action="admin-approve-draft" data-id="'+d.id+'">Approve</button></div></div>').join('') : '<div class="dash-empty"><strong>'+(state.adminDataLoaded && !state.adminDataError ? 'All caught up' : state.adminDataError ? 'Applications unavailable' : 'Loading applications...')+'</strong><p>'+(state.adminDataLoaded && !state.adminDataError ? 'There are no pending applications.' : state.adminDataError ? 'Refresh to see the latest applications.' : 'Fetching latest partner applications.')+'</p></div>')+'</section>' +
      '<section class="admin-panel"><div class="dash-panel-heading"><div><span class="dash-kicker">PLATFORM ACTIVITY</span><h2>Recent audit activity</h2></div><button class="dash-link" data-action="admin-tab" data-id="audit-logs">View log</button></div>' +
      (logs.length ? logs.map(l=>'<div class="dash-row"><div><strong>'+esc(l.action)+'</strong><small>'+esc(l.target_type)+' #'+esc(l.target_id||'')+' · '+new Date(l.created_at).toLocaleString()+'</small></div></div>').join('') : '<div class="dash-empty"><strong>No activity to show</strong><p>Administrative actions will appear here when available.</p></div>')+'</section></div>';
  } else if(tab === 'moderation'){
    const filter = state.adminDraftFilter || 'ALL';
    const allDrafts = state.adminDrafts || [];
    const counts = {
      ALL: allDrafts.length,
      PENDING: allDrafts.filter(d => d.status === 'PENDING').length,
      APPROVED: allDrafts.filter(d => d.status === 'APPROVED').length,
      REJECTED: allDrafts.filter(d => d.status === 'REJECTED').length,
    };
    let drafts = filter === 'ALL' ? allDrafts : allDrafts.filter(d => d.status === filter);

    mainContent = '<div class="admin-panel">' +
      '<div class="admin-panel-head">' +
        '<div>' +
          '<h2>Partner Onboarding Moderation Queue</h2>' +
          '<p style="color:var(--muted);font-size:12px;margin:4px 0 0">Review applications from beauty professionals, salons, and product sellers.</p>' +
        '</div>' +
        '<div class="admin-actions">' +
          ['ALL','PENDING','APPROVED','REJECTED'].map(f => '<button class="btn btn-sm '+(filter===f?'btn-primary':'btn-outline')+'" data-action="admin-draft-filter" data-id="'+f+'">'+f+' ('+counts[f]+')</button>').join('') +
        '</div>' +
      '</div>' +
      (drafts.length ? '<label class="dash-search">Search applications<input type="search" data-dashboard-search="tbody tr" placeholder="Search by applicant, role or business name"></label><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>ID</th><th>Applicant</th><th>Role</th><th>Listing Title</th><th>Price</th><th>Status</th><th>Submitted</th><th>Action</th></tr></thead><tbody>' +
        drafts.map(d => '<tr><td>#'+d.id+'</td><td><strong>'+esc(d.applicant_name||d.user_id)+'</strong><br><small>'+esc(d.applicant_email||'')+'</small></td><td><span class="badge badge-info">'+esc(d.role)+'</span></td><td><strong>'+esc(d.name)+'</strong><br><small style="color:var(--muted)">'+esc(d.description||'').slice(0,55)+'</small><br><button class="dash-link" data-action="admin-view-draft" data-id="'+d.id+'">View full application</button></td><td><strong>'+money(d.price)+'</strong></td><td><span class="badge '+adminBadgeClass(d.status)+'">'+esc(d.status)+'</span>'+(d.rejection_reason?'<br><small style="color:#721c24">Note: '+esc(d.rejection_reason)+'</small>':'')+'</td><td><small>'+new Date(d.created_at).toLocaleDateString()+'</small></td><td>'+(d.status==='PENDING'?'<div class="admin-actions"><button class="btn btn-success btn-sm" data-action="admin-approve-draft" data-id="'+d.id+'">Approve</button><button class="btn btn-danger btn-sm" data-action="admin-reject-draft" data-id="'+d.id+'">Reject</button></div>':'<small style="color:var(--muted)">Moderated by #'+esc(d.reviewed_by||'Admin')+'</small>')+'</td></tr>').join('') +
      '</tbody></table></div>' : '<div style="padding:40px;text-align:center;color:var(--muted)"><p>No partner applications in "'+filter+'" status.</p></div>') +
    '</div>';
  } else if(tab === 'users'){
    const subTab = state.adminUserSubtab || 'active';
    const q = (state.adminUserSearch || '').toLowerCase().trim();
    const filter = state.adminUserFilter || 'ALL';
    const allUsers = state.adminUsers || [];
    const deletedData = state.adminDeletedUsers || { summary: { total_deleted: 0, self_deleted: 0, admin_deleted: 0 }, items: [] };
    let users = allUsers;
    if(filter !== 'ALL') users = users.filter(u => (u.role || '').toLowerCase() === filter.toLowerCase());
    if(q) users = users.filter(u => (u.name||'').toLowerCase().includes(q) || (u.email||'').toLowerCase().includes(q));

    mainContent = '<div class="admin-panel">' +
      '<div class="admin-panel-head">' +
        '<div>' +
          '<h2>Users &amp; Deleted Accounts Audit</h2>' +
          '<p style="color:var(--muted);font-size:12px;margin:4px 0 0">Manage active accounts, export CSV reports, or inspect self-deleted and admin-removed users.</p>' +
        '</div>' +
        '<div class="admin-actions">' +
          '<button class="btn btn-sm '+(subTab==='active'?'btn-primary':'btn-outline')+'" data-action="admin-user-subtab" data-id="active">Active Users ('+allUsers.length+')</button>' +
          '<button class="btn btn-sm '+(subTab==='deleted'?'btn-primary':'btn-outline')+'" data-action="admin-user-subtab" data-id="deleted">Deleted Users ('+(deletedData.summary?.total_deleted||0)+')</button>' +
          '<button class="btn btn-sm btn-outline" data-action="admin-export-users" data-id="'+subTab+'">Export CSV</button>' +
        '</div>' +
      '</div>' +
      (subTab === 'deleted'
        ? '<div class="admin-kpi-grid">' +
            '<div class="admin-kpi-card"><span>TOTAL DELETED</span><strong>'+(deletedData.summary?.total_deleted||0)+'</strong><small>Immutable audit records</small></div>' +
            '<div class="admin-kpi-card"><span>SELF DELETED</span><strong>'+(deletedData.summary?.self_deleted||0)+'</strong><small>From user profile</small></div>' +
            '<div class="admin-kpi-card"><span>ADMIN REMOVED</span><strong>'+(deletedData.summary?.admin_deleted||0)+'</strong><small>From Command Centre</small></div>' +
          '</div>' +
          ((deletedData.items||[]).length
            ? '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Original ID</th><th>User</th><th>Role</th><th>Deleted By</th><th>Source Panel</th><th>Reason</th><th>Deleted At</th></tr></thead><tbody>' +
              deletedData.items.map(d => '<tr><td>#'+d.original_user_id+'</td><td><strong>'+esc(d.full_name)+'</strong><br><small>'+esc(d.email)+(d.phone?' · '+esc(d.phone):'')+'</small></td><td><span class="badge badge-info">'+esc(d.role)+'</span></td><td>'+esc(d.deleted_by)+'</td><td>'+esc(d.source_panel)+'</td><td><small>'+esc(d.reason||'—')+'</small></td><td><small>'+esc(d.deleted_at?new Date(d.deleted_at).toLocaleString():'—')+'</small></td></tr>').join('') +
              '</tbody></table></div>'
            : '<p style="color:var(--muted);padding:20px">No deleted user audit records yet.</p>')
        : '<div class="admin-subtabs">' +
            ['ALL','CUSTOMER','PROFESSIONAL','SALON_OWNER','SELLER','ADMIN'].map(f => {
              const cnt = f === 'ALL' ? allUsers.length : allUsers.filter(u => (u.role||'').toUpperCase() === f).length;
              return '<button class="btn btn-sm '+(filter===f?'btn-primary':'btn-outline')+'" data-action="admin-user-filter" data-id="'+f+'">'+f.replace('_',' ')+' ('+cnt+')</button>';
            }).join('') +
          '</div>' +
          '<div class="admin-filter-bar">' +
            '<input id="admin-user-search" data-dashboard-search="tbody tr" value="'+esc(state.adminUserSearch || '')+'" placeholder="Search by name or email..." autocomplete="off">' +
            '<span style="font-size:11px;color:var(--muted);margin-left:auto">Displaying '+users.length+' accounts</span>' +
          '</div>' +
          (users.length ? '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>ID</th><th>Name &amp; Contact</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead><tbody>' +
            users.map(u => {
              const isProtectedAdmin = String(u.role || '').toLowerCase() === 'admin';
              const roleCell = isProtectedAdmin
                ? '<span class="badge badge-protected">Protected Admin</span>'
                : '<select class="admin-role-select" data-user-id="'+u.id+'"><option value="customer" '+(u.role==='customer'?'selected':'')+'>Customer</option><option value="professional" '+(u.role==='professional'?'selected':'')+'>Professional</option><option value="salon_owner" '+(u.role==='salon_owner'?'selected':'')+'>Salon Owner</option><option value="seller" '+(u.role==='seller'?'selected':'')+'>Product Seller</option></select>';
              const actionCell = isProtectedAdmin
                ? '<small style="color:var(--muted)">'+(u.id===state.user.id?'Your account (protected)':'Server-managed admin')+'</small>'
                : '<div class="admin-actions"><button class="btn btn-sm '+(u.is_active?'btn-outline':'btn-success')+'" data-action="admin-toggle-user" data-id="'+u.id+'">'+(u.is_active?'Suspend':'Reactivate')+'</button><button class="btn btn-sm btn-danger" data-action="admin-delete-user" data-id="'+u.id+'">Delete</button></div>';
              return '<tr><td>#'+u.id+'</td><td><strong>'+esc(u.name)+'</strong>'+(u.id===state.user.id?' <span class="badge badge-info">(You)</span>':'')+'<br><small>'+esc(u.email)+' · '+esc(u.phone||'N/A')+'</small></td><td>'+roleCell+'</td><td><span class="badge '+(u.is_active?'badge-active':'badge-suspended')+'">'+(u.is_active?'Active':'Suspended')+'</span></td><td>'+actionCell+'</td></tr>';
            }).join('') +
          '</tbody></table></div>' : '<div style="padding:40px;text-align:center;color:var(--muted)"><p>No user accounts found matching query.</p></div>')) +
    '</div>';
  } else if(tab === 'bookings'){
    const filter = state.adminBookingFilter || 'ALL';
    const allB = state.adminBookings || [];
    const bList = filter === 'ALL' ? allB : allB.filter(b => String(b.status||'').toUpperCase() === filter);
    mainContent = '<div class="admin-panel">' +
      '<div class="admin-panel-head">' +
        '<div><h2>Global Platform Bookings</h2><p style="color:var(--muted);font-size:12px;margin:4px 0 0">Arrival PINs are intentionally hidden from admin view for privacy.</p></div>' +
        '<div class="admin-actions">' +
          ['ALL','PENDING','CONFIRMED','COMPLETED','CANCELLED'].map(f => '<button class="btn btn-sm '+(filter===f?'btn-primary':'btn-outline')+'" data-action="admin-booking-filter" data-id="'+f+'">'+f+'</button>').join('') +
        '</div>' +
      '</div>' +
      (bList.length ? '<label class="dash-search">Search bookings<input type="search" data-dashboard-search="tbody tr" placeholder="Search by customer, service or status"></label>' : '') +
      (bList.length ? '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>ID</th><th>Service</th><th>Customer</th><th>Type</th><th>Date &amp; Time</th><th>Price</th><th>Payment</th><th>Status</th><th>Action</th></tr></thead><tbody>' +
        bList.map(b => {
          const st = String(b.status||'pending').toLowerCase();
          const canCancel = st === 'pending' || st === 'confirmed';
          return '<tr><td>#'+esc(b.id)+'</td><td><strong>'+esc(b.title)+'</strong><br><small style="color:var(--muted)">'+esc(b.location||'')+'</small></td><td>'+(b.customer_name ? '<strong>'+esc(b.customer_name)+'</strong><br><small style="color:var(--muted)">'+esc(b.customer_email || ('User #'+b.customer_id))+'</small>' : 'User #'+(b.customer_id||'-'))+'</td><td><span class="badge badge-info">'+esc(b.type)+'</span></td><td>'+formatDate(b.date)+' · '+esc(b.time)+'</td><td><strong>'+money(b.price)+'</strong></td><td><span class="badge '+adminBadgeClass(b.payment_status)+'">'+esc(b.payment_status||'pending')+'</span></td><td><span class="badge '+adminBadgeClass(st)+'">'+esc(st.toUpperCase())+'</span></td><td>'+(canCancel?'<button class="btn btn-danger btn-sm" data-action="admin-cancel-booking" data-id="'+esc(b.id)+'">Cancel</button>':'<small style="color:var(--muted)">—</small>')+'</td></tr>';
        }).join('') +
      '</tbody></table></div>' : '<p style="color:var(--muted);padding:20px">No bookings in "'+filter+'" status.</p>') +
    '</div>';
  } else if(tab === 'orders'){
    const filter = state.adminOrderFilter || 'ALL';
    const allO = state.adminOrders || [];
    const oList = filter === 'ALL' ? allO : allO.filter(o => String(o.status||'').toUpperCase() === filter);
    mainContent = '<div class="admin-panel">' +
      '<div class="admin-panel-head">' +
        '<div><h2>Global E-Commerce Orders</h2><p style="color:var(--muted);font-size:12px;margin:4px 0 0">Only placed or packed orders can be cancelled by Admin. In-transit and delivered orders are protected.</p></div>' +
        '<div class="admin-actions">' +
          ['ALL','PLACED','PACKED','IN_TRANSIT','DELIVERED','CANCELLED'].map(f => '<button class="btn btn-sm '+(filter===f?'btn-primary':'btn-outline')+'" data-action="admin-order-filter" data-id="'+f+'">'+f.replace('_',' ')+'</button>').join('') +
        '</div>' +
      '</div>' +
      (oList.length ? '<label class="dash-search">Search orders<input type="search" data-dashboard-search="tbody tr" placeholder="Search by order, customer or status"></label>' : '') +
      (oList.length ? '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Action</th></tr></thead><tbody>' +
        oList.map(o => {
          const st = String(o.status||'placed').toLowerCase();
          const canCancel = st === 'placed' || st === 'packed';
          const custHtml = o.customer_name
            ? '<strong>'+esc(o.customer_name)+'</strong><br><small style="color:var(--muted)">'+esc(o.customer_email || ('User #'+(o.customer_id || o.user_id || '')))+'</small>'
            : 'User #'+(o.customer_id || o.user_id || '-');
          const itemsHtml = (o.items && o.items.length)
            ? o.items.map(i=>esc(i.name)+' × '+i.qty).join(', ')
            : (o.items_count ? o.items_count + ' items' : '-');
          return '<tr><td><strong>'+esc(o.id)+'</strong><br><small style="color:var(--muted)">'+esc(o.address_label||'')+'</small></td><td>'+custHtml+'</td><td>'+itemsHtml+'</td><td><strong>'+money(o.total)+'</strong></td><td>'+esc(o.payment_method||'UPI')+'<br><small>'+esc(o.payment_status||'')+'</small></td><td><span class="badge '+adminBadgeClass(st)+'">'+esc(st.replace('_',' ').toUpperCase())+'</span></td><td>'+(canCancel?'<button class="btn btn-danger btn-sm" data-action="admin-cancel-order" data-id="'+esc(o.id)+'">Cancel</button>':'<small style="color:var(--muted)">Protected</small>')+'</td></tr>';
        }).join('') +
      '</tbody></table></div>' : '<p style="color:var(--muted);padding:20px">No orders in "'+filter+'" status.</p>') +
    '</div>';
  } else if(tab === 'catalog'){
    const kind = state.adminCatalogKind || 'service';
    const cat = state.adminCatalog || { services: state.adminServices || [], salons: [], products: state.adminProducts || [], professionals: [] };
    const map = {
      service: { label: 'Services', rows: cat.services || [] },
      salon: { label: 'Salons', rows: cat.salons || [] },
      product: { label: 'Products', rows: cat.products || [] },
      professional: { label: 'Specialists', rows: cat.professionals || [] }
    };
    const active = map[kind] || map.service;
    mainContent = '<div class="admin-panel">' +
      '<div class="admin-panel-head">' +
        '<div><h2>Unified Catalog Moderation</h2><p style="color:var(--muted);font-size:12px;margin:4px 0 0">Update audience visibility or safely remove/deactivate listings across all 4 verticals.</p></div>' +
        '<div class="admin-actions">' +
          Object.entries(map).map(([k, v]) => '<button class="btn btn-sm '+(kind===k?'btn-primary':'btn-outline')+'" data-action="admin-catalog-kind" data-id="'+k+'">'+v.label+' ('+v.rows.length+')</button>').join('') +
        '</div>' +
      '</div>' +
      '<label class="dash-search">Search '+active.label.toLowerCase()+'<input type="search" data-dashboard-search="tbody tr" placeholder="Filter by title, brand, category or city"></label>' +
      (active.rows.length ? '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>ID</th><th>Title</th><th>Details</th><th>Price</th><th>Status</th><th>Audience</th><th>Action</th></tr></thead><tbody>' +
        active.rows.map(item => {
          const id = String(item.id);
          const sub = [item.brand, item.category, item.specialty, item.area, item.city].filter(Boolean).join(' · ');
          const activeFlag = item.is_active === false ? 'Inactive' : (item.is_verified === false ? 'Unverified' : 'Live');
          return '<tr><td><small>'+esc(id)+'</small></td><td><strong>'+esc(item.name)+'</strong></td><td><small>'+esc(sub || '—')+'</small></td><td><strong>'+money(item.price || 0)+'</strong></td><td><span class="badge '+(activeFlag==='Live'?'badge-approved':'badge-cancelled')+'">'+activeFlag+'</span></td><td><select id="catalog-audience-'+esc(kind)+'-'+esc(id)+'" aria-label="Audience for '+esc(item.name)+'">'+audienceOptions(item.audience)+'</select> <button type="button" class="btn btn-outline btn-sm" data-action="admin-save-audience" data-kind="'+esc(kind)+'" data-id="'+esc(id)+'">Save</button></td><td><button type="button" class="btn btn-danger btn-sm" data-action="admin-delete-catalog" data-kind="'+esc(kind)+'" data-id="'+esc(id)+'">Remove</button></td></tr>';
        }).join('') +
      '</tbody></table></div>' : '<p style="color:var(--muted);padding:20px">No '+active.label.toLowerCase()+' loaded yet. Click Refresh if backend update is pending.</p>') +
    '</div>';
  } else if(tab === 'broadcast'){
    const ps = state.adminPushStats || { active_users: 0, registered_devices: 0, signed_in_devices: 0, guest_devices: 0 };
    const hist = state.adminBroadcastHistory || [];
    const activeUsers = (state.adminUsers || []).filter(u => u.is_active);
    const bcMode = state.adminBcMode || 'segment';
    mainContent = '<div class="admin-panel">' +
      '<div class="admin-panel-head"><div><h2>3-Step Multi-Channel Broadcast Studio</h2><p style="color:var(--muted);font-size:12px;margin:4px 0 0">Choose audience or hand-pick recipients, toggle Push / In-App / Email channels, preview live, and track campaign history.</p></div></div>' +
      '<div class="admin-kpi-grid">' +
        '<div class="admin-kpi-card"><span>ACTIVE USERS</span><strong>'+ps.active_users+'</strong><small>Eligible in-app &amp; email</small></div>' +
        '<div class="admin-kpi-card"><span>PUSH-READY PHONES</span><strong>'+ps.registered_devices+'</strong><small>'+ps.signed_in_devices+' signed in · '+ps.guest_devices+' guest</small></div>' +
        '<div class="admin-kpi-card"><span>CAMPAIGNS SENT</span><strong>'+hist.length+'</strong><small>Logged permanently</small></div>' +
      '</div>' +
      '<div class="admin-bc-grid">' +
        '<form id="admin-broadcast-form" class="admin-bc-form">' +
          '<div class="admin-subtabs">' +
            '<button type="button" class="btn btn-sm '+(bcMode==='segment'?'btn-primary':'btn-outline')+'" data-action="admin-bc-mode" data-id="segment">1A. Audience Segment</button>' +
            '<button type="button" class="btn btn-sm '+(bcMode==='selected'?'btn-primary':'btn-outline')+'" data-action="admin-bc-mode" data-id="selected">1B. Manual Select Users</button>' +
          '</div>' +
          (bcMode === 'selected'
            ? '<input type="hidden" name="target" value="selected"><div class="admin-bc-checklist">' +
                activeUsers.map(u => '<label class="admin-bc-checkrow"><input type="checkbox" name="recipient_ids" value="'+u.id+'"> <strong>'+esc(u.name)+'</strong> <small style="color:var(--muted)">'+esc(u.email)+' · '+esc(u.role)+'</small></label>').join('') +
              '</div>'
            : '<label>Target Audience<select name="target" id="admin-bc-target"><option value="all">All App Users (including Guests)</option><option value="customers">Customers Only</option><option value="partners">All Partners</option><option value="professionals">Specialists Only</option><option value="salon_owners">Salon Owners Only</option><option value="sellers">Product Sellers Only</option><option value="guests">Guest Devices Only</option><option value="email">Single Email Address</option></select></label>' +
              '<label id="admin-bc-email-wrap" hidden>Recipient Email<input name="target_email" type="email" placeholder="user@example.com"></label>') +
          '<div><strong style="font-size:12px">2. Delivery Channels</strong><div class="admin-channel-row">' +
            '<label><input type="checkbox" name="channels" value="push" checked> Push (FCM)</label>' +
            '<label><input type="checkbox" name="channels" value="in_app" checked> In-App Bell</label>' +
            '<label><input type="checkbox" name="channels" value="email"> Branded Email</label>' +
          '</div></div>' +
          '<label>3. Subject / Title<input name="title" id="bc-title-input" required maxlength="120" placeholder="e.g. Weekend Glow Offer"></label>' +
          '<label>Message Body <small style="color:var(--muted)">(supports {name} for Email)</small><textarea name="body" id="bc-body-input" required maxlength="1200" rows="4" placeholder="e.g. Hi {name}, use GLAM10 for 10% off facials today."></textarea></label>' +
          '<label>CTA Button Label (Email, optional)<input name="cta_label" placeholder="Open GlamGo"></label>' +
          '<div><button class="btn btn-primary" type="submit">Send Campaign Now</button></div>' +
        '</form>' +
        '<div class="admin-bc-preview">' +
          '<span class="dash-kicker">LIVE PREVIEW</span>' +
          '<div class="admin-bc-push-mock">' +
            '<div class="admin-bc-push-head"><span>✦ GLAMGO · PUSH</span><span>NOW</span></div>' +
            '<strong id="bc-prev-push-title">Weekend Glow Offer</strong>' +
            '<p id="bc-prev-push-body">Your lock-screen push notification preview updates as you type.</p>' +
          '</div>' +
          '<div class="admin-bc-preview-card"><span class="dash-kicker" style="font-size:9px">BRANDED EMAIL PREVIEW</span><strong id="bc-prev-title" style="display:block;margin-top:4px">Weekend Glow Offer</strong><p id="bc-prev-body" style="font-size:12.5px;color:var(--muted);margin:6px 0 0">Your email message preview updates as you type.</p></div>' +
        '</div>' +
      '</div>' +
      '<div style="margin-top:22px"><h3>Recent Campaign History</h3>' +
        (hist.length ? '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Title</th><th>Target</th><th>Channels</th><th>Recipients</th><th>Push</th><th>In-App</th><th>Email</th><th>Date</th></tr></thead><tbody>' +
          hist.map(h => '<tr><td><strong>'+esc(h.title)+'</strong></td><td>'+esc(h.target)+'</td><td>'+esc((h.channels||[]).join(', '))+'</td><td>'+h.recipient_count+'</td><td>'+h.push_sent+' ok / '+h.push_failed+' fail</td><td>'+h.in_app_sent+'</td><td>'+h.email_sent+' ok / '+h.email_failed+' fail</td><td><small>'+esc(h.created_at?new Date(h.created_at).toLocaleString():'')+'</small></td></tr>').join('') +
        '</tbody></table></div>' : '<p style="color:var(--muted)">No campaigns sent yet.</p>') +
      '</div>' +
    '</div>';
  } else if(tab === 'analytics'){
    const an = state.adminAnalytics || { days: 30, kpis: {}, daily: [], role_breakdown: [], category_breakdown: [], city_breakdown: [] };
    const k = an.kpis || {};
    const daily = an.daily || [];
    const maxAct = Math.max(1, ...daily.map(d => (d.signups||0) + (d.bookings||0) + (d.orders||0)));
    const maxRev = Math.max(1, ...daily.map(d => Number(d.revenue||0)));
    mainContent = '<div class="admin-panel">' +
      '<div class="admin-panel-head"><div><h2>Growth &amp; Platform Analytics</h2><p style="color:var(--muted);font-size:12px;margin:4px 0 0">Daily sign-ups, bookings, orders, revenue, categories, and top cities.</p></div>' +
        '<div class="admin-actions">' + [7,14,30,90].map(d => '<button class="btn btn-sm '+(Number(an.days)===d?'btn-primary':'btn-outline')+'" data-action="admin-analytics-days" data-id="'+d+'">'+d+'D</button>').join('') + '</div>' +
      '</div>' +
      '<div class="admin-kpi-grid">' +
        '<div class="admin-kpi-card"><span>SIGN-UPS ('+an.days+'D)</span><strong>'+(k.signups_window||0)+'</strong><small>'+(k.active_users||0)+' active total</small></div>' +
        '<div class="admin-kpi-card"><span>BOOKINGS ('+an.days+'D)</span><strong>'+(k.bookings_window||0)+'</strong><small>Home &amp; salon</small></div>' +
        '<div class="admin-kpi-card"><span>ORDERS ('+an.days+'D)</span><strong>'+(k.orders_window||0)+'</strong><small>Beauty store</small></div>' +
        '<div class="admin-kpi-card"><span>REVENUE ('+an.days+'D)</span><strong>'+money(k.revenue_window||0)+'</strong><small>'+(k.open_inquiries||0)+' open tickets</small></div>' +
      '</div>' +
      '<div class="dash-overview-grid">' +
        '<section class="admin-panel" style="margin:0"><h3>Daily Activity (Signups + Bookings + Orders)</h3><div class="admin-chart-bars">' +
          daily.slice(-21).map(d => { const tot=(d.signups||0)+(d.bookings||0)+(d.orders||0); const pct=Math.max(4,Math.round((tot/maxAct)*100)); return '<div class="admin-chart-col" title="'+esc(d.date)+': '+tot+'"><div class="admin-chart-bar" style="height:'+pct+'%"></div><span>'+esc((d.date||'').slice(5))+'</span></div>'; }).join('') +
        '</div></section>' +
        '<section class="admin-panel" style="margin:0"><h3>Daily Revenue (₹)</h3><div class="admin-chart-bars">' +
          daily.slice(-21).map(d => { const pct=Math.max(4,Math.round((Number(d.revenue||0)/maxRev)*100)); return '<div class="admin-chart-col" title="'+esc(d.date)+': '+money(d.revenue||0)+'"><div class="admin-chart-bar rev" style="height:'+pct+'%"></div><span>'+esc((d.date||'').slice(5))+'</span></div>'; }).join('') +
        '</div></section>' +
      '</div>' +
      '<div class="dash-overview-grid" style="margin-top:14px">' +
        '<section class="admin-panel" style="margin:0"><h3>Role Breakdown</h3>' + (an.role_breakdown||[]).map(x => '<div class="admin-funnel-row"><span>'+esc(x.label)+'</span><strong>'+x.count+'</strong></div>').join('') + '</section>' +
        '<section class="admin-panel" style="margin:0"><h3>Top Categories &amp; Cities</h3>' + (an.category_breakdown||[]).map(x => '<div class="admin-funnel-row"><span>'+esc(x.label)+'</span><strong>'+x.count+'</strong></div>').join('') + '<hr style="border:0;border-top:1px solid var(--border);margin:10px 0">' + (an.city_breakdown||[]).map(x => '<div class="admin-funnel-row"><span>'+esc(x.label)+'</span><strong>'+x.count+'</strong></div>').join('') + '</section>' +
      '</div>' +
    '</div>';
  } else if(tab === 'coupons'){
    const list = state.adminCoupons || [];
    mainContent = '<div class="admin-panel">' +
      '<div class="admin-panel-head"><div><h2>Promo Coupons</h2><p style="color:var(--muted);font-size:12px;margin:4px 0 0">Create, pause, and track promo codes across checkout.</p></div></div>' +
      '<form id="admin-coupon-form" class="form-grid" style="margin-bottom:18px">' +
        '<label>Code<input name="code" required placeholder="e.g. GLOW20" style="text-transform:uppercase"></label>' +
        '<label>Discount %<input name="discount_percent" type="number" min="1" max="90" required value="10"></label>' +
        '<label>Max Discount (₹)<input name="max_discount" type="number" min="0" required value="300"></label>' +
        '<label>Min Order (₹)<input name="min_order_amount" type="number" min="0" value="0"></label>' +
        '<label>Description<input name="description" placeholder="Weekend offer"></label>' +
        '<button class="btn btn-primary btn-sm" type="submit">Create Coupon</button>' +
      '</form>' +
      (list.length ? '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Code</th><th>Discount</th><th>Limits</th><th>Usage</th><th>Status</th><th>Action</th></tr></thead><tbody>' +
        list.map(c => '<tr><td><strong>'+esc(c.code)+'</strong><br><small>'+esc(c.description||'—')+'</small></td><td>'+c.discount_percent+'%</td><td>Max '+money(c.max_discount)+' · Min '+money(c.min_order_amount)+'</td><td>'+c.usage_count+' orders</td><td><span class="badge '+(c.is_active?'badge-active':'badge-suspended')+'">'+(c.is_active?'Active':'Paused')+'</span></td><td><div class="admin-actions"><button class="btn btn-outline btn-sm" data-action="admin-coupon-toggle" data-id="'+c.id+'" data-active="'+(c.is_active?'1':'0')+'">'+(c.is_active?'Pause':'Activate')+'</button><button class="btn btn-danger btn-sm" data-action="admin-coupon-delete" data-id="'+c.id+'">Delete</button></div></td></tr>').join('') +
      '</tbody></table></div>' : '<p style="color:var(--muted)">No coupons created yet.</p>') +
    '</div>';
  } else if(tab === 'payouts'){
    const pd = state.adminPayouts || { summary: {}, items: [] };
    const s = pd.summary || {};
    mainContent = '<div class="admin-panel">' +
      '<div class="admin-panel-head"><div><h2>Partner Escrow &amp; Payouts</h2><p style="color:var(--muted);font-size:12px;margin:4px 0 0">Mature eligible escrow batches and record verified bank/UTR settlement references.</p></div><button class="btn btn-primary btn-sm" data-action="admin-payout-mature">Run Maturity Check</button></div>' +
      '<div class="admin-kpi-grid">' +
        '<div class="admin-kpi-card"><span>HELD IN ESCROW</span><strong>'+money(s.held_total||0)+'</strong><small>'+(s.held_count||0)+' batches</small></div>' +
        '<div class="admin-kpi-card"><span>MATURED (READY)</span><strong>'+money(s.matured_total||0)+'</strong><small>'+(s.matured_count||0)+' batches</small></div>' +
        '<div class="admin-kpi-card"><span>DISBURSED</span><strong>'+money(s.disbursed_total||0)+'</strong><small>'+(s.disbursed_count||0)+' settled</small></div>' +
        '<div class="admin-kpi-card"><span>CLAWBACKS</span><strong>'+money(s.clawback_total||0)+'</strong><small>Refunded/cancelled</small></div>' +
      '</div>' +
      ((pd.items||[]).length ? '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Suborder</th><th>Seller</th><th>Gross</th><th>Fee</th><th>Net Payout</th><th>Status</th><th>UTR / Action</th></tr></thead><tbody>' +
        pd.items.map(it => {
          const canPay = it.status === 'MATURED' || (it.status === 'HELD_IN_ESCROW' && it.suborder_status === 'DELIVERED');
          return '<tr><td><strong>'+esc(it.suborder_id)+'</strong><br><small>Order '+esc(it.order_id)+'</small></td><td><strong>'+esc(it.seller_name)+'</strong><br><small>'+esc(it.seller_email)+'</small></td><td>'+money(it.gross_amount)+'</td><td>'+money(it.platform_fee)+'</td><td><strong>'+money(it.net_settlement)+'</strong></td><td><span class="badge '+adminBadgeClass(it.status)+'">'+esc(it.status)+'</span></td><td>'+(it.payout_reference ? '<code>'+esc(it.payout_reference)+'</code>' : canPay ? '<button class="btn btn-success btn-sm" data-action="admin-payout-disburse" data-id="'+it.id+'">Mark Disbursed</button>' : '<small style="color:var(--muted)">Pending</small>')+'</td></tr>';
        }).join('') +
      '</tbody></table></div>' : '<p style="color:var(--muted)">No escrow payout batches yet.</p>') +
    '</div>';
  } else if(tab === 'support'){
    const inq = state.adminInquiries || { counts: { all: 0, open: 0, in_progress: 0, resolved: 0 }, items: [] };
    const f = state.adminInquiryFilter || 'all';
    const items = f === 'all' ? (inq.items||[]) : (inq.items||[]).filter(x => x.status === f);
    mainContent = '<div class="admin-panel">' +
      '<div class="admin-panel-head"><div><h2>Support Inquiries Inbox</h2><p style="color:var(--muted);font-size:12px;margin:4px 0 0">Reply to customer and partner tickets and send instant push/in-app updates.</p></div>' +
        '<div class="admin-actions">' + ['all','open','in_progress','resolved'].map(st => '<button class="btn btn-sm '+(f===st?'btn-primary':'btn-outline')+'" data-action="admin-inquiry-filter" data-id="'+st+'">'+st.replace('_',' ').toUpperCase()+' ('+(inq.counts?.[st]||0)+')</button>').join('') + '</div>' +
      '</div>' +
      (items.length ? items.map(it => '<div class="inquiry-card"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><div><strong>'+esc(it.subject)+'</strong> <span class="badge badge-info">'+esc(it.category)+'</span><br><small>'+esc(it.name)+' · '+esc(it.email)+(it.created_at?' · '+new Date(it.created_at).toLocaleString():'')+'</small></div><span class="badge '+adminBadgeClass(it.status==='resolved'?'approved':'pending')+'">'+esc(it.status)+'</span></div><p style="margin:8px 0 0;font-size:13px">'+esc(it.message)+'</p><textarea id="inq-reply-'+it.id+'" rows="2" placeholder="Write a reply to the user...">'+esc(it.admin_reply||'')+'</textarea><div class="admin-actions" style="margin-top:8px"><button class="btn btn-outline btn-sm" data-action="admin-inquiry-save" data-id="'+it.id+'" data-status="in_progress">Save &amp; In Progress</button><button class="btn btn-success btn-sm" data-action="admin-inquiry-save" data-id="'+it.id+'" data-status="resolved">Reply &amp; Resolve</button></div></div>').join('') : '<p style="color:var(--muted)">No inquiries in this view.</p>') +
    '</div>';
  } else if(tab === 'cms'){
    const cms = state.adminCms || { announcement_enabled: 'false', announcement_text: '', featured_coupon: 'GLAM10', support_hours: 'Daily, 8:00 AM – 9:00 PM IST', support_phone: '+91 63608 49512', support_email: 'care@glamgo.in', maintenance_notice: '' };
    mainContent = '<div class="admin-panel">' +
      '<div class="admin-panel-head"><div><h2>Site CMS &amp; Live Banners</h2><p style="color:var(--muted);font-size:12px;margin:4px 0 0">Update storefront announcement banners, promo highlights, and support details live without redeploying.</p></div></div>' +
      '<form id="admin-cms-form" class="form-grid">' +
        '<label>Announcement Banner<select name="announcement_enabled"><option value="false" '+(cms.announcement_enabled!=='true'?'selected':'')+'>Hidden</option><option value="true" '+(cms.announcement_enabled==='true'?'selected':'')+'>Visible</option></select></label>' +
        '<label>Featured Promo Code<input name="featured_coupon" value="'+esc(cms.featured_coupon||'GLAM10')+'" placeholder="GLAM10"></label>' +
        '<label style="grid-column:1/-1">Announcement Text<input name="announcement_text" value="'+esc(cms.announcement_text||'')+'" placeholder="e.g. Festive Week: Flat 10% off at-home facials in Bengaluru"></label>' +
        '<label>Support Hours<input name="support_hours" value="'+esc(cms.support_hours||'')+'"></label>' +
        '<label>Support Phone<input name="support_phone" value="'+esc(cms.support_phone||'')+'"></label>' +
        '<label>Support Email<input name="support_email" value="'+esc(cms.support_email||'')+'"></label>' +
        '<label style="grid-column:1/-1">Maintenance Notice (optional)<input name="maintenance_notice" value="'+esc(cms.maintenance_notice||'')+'"></label>' +
        '<div><button class="btn btn-primary" type="submit">Publish CMS Settings</button></div>' +
      '</form>' +
    '</div>';
  } else if(tab === 'diagnostics'){
    const tm = state.adminTelemetry || { window_days: 7, funnel_counts: {}, error_count: 0, recent_errors: [] };
    const funnelEntries = Object.entries(tm.funnel_counts || {}).sort((a,b) => Number(b[1]) - Number(a[1]));
    const totalEvents = funnelEntries.reduce((acc, [,n]) => acc + Number(n || 0), 0);
    mainContent = '<div class="admin-panel">' +
      '<div class="admin-panel-head"><div><h2>Diagnostics &amp; Health ('+tm.window_days+'d)</h2><p style="color:var(--muted);font-size:12px;margin:4px 0 0">Live telemetry across mobile app and web clients. Sensitive values are automatically stripped server-side.</p></div><button class="btn btn-outline btn-sm" data-action="admin-refresh">Refresh</button></div>' +
      '<div class="admin-kpi-grid">' +
        '<div class="admin-kpi-card"><span>CLIENT ERRORS ('+tm.window_days+'D)</span><strong style="color:'+(tm.error_count>0?'#8f2720':'#1e6b45')+'">'+tm.error_count+'</strong><small>'+(tm.error_count>0?'Investigate below':'Zero crashes reported')+'</small></div>' +
        '<div class="admin-kpi-card"><span>TRACKED FUNNEL EVENTS</span><strong>'+totalEvents+'</strong><small>Across web &amp; mobile</small></div>' +
      '</div>' +
      '<div class="dash-overview-grid">' +
        '<section class="admin-panel" style="margin:0"><h3>Funnel Breakdown</h3>' +
          (funnelEntries.length ? funnelEntries.map(([name, cnt]) => '<div class="admin-funnel-row"><span>'+esc(name)+'</span><strong>'+cnt+'</strong></div>').join('') : '<p>No funnel events recorded in the last '+tm.window_days+' days.</p>') +
        '</section>' +
        '<section class="admin-panel" style="margin:0"><h3>Recent Client Errors</h3>' +
          ((tm.recent_errors||[]).length ? tm.recent_errors.map(err => '<div class="admin-gov-item"><strong>'+esc(err.event_name)+' · '+esc(err.platform)+(err.screen?' · '+esc(err.screen):'')+'</strong><p>'+esc((err.metadata && err.metadata.message) || '')+'</p><small style="color:var(--muted)">'+esc(err.created_at ? new Date(err.created_at).toLocaleString() : '')+'</small></div>').join('') : '<p style="color:#1e6b45;font-weight:700">Zero client crashes in the last '+tm.window_days+' days.</p>') +
        '</section>' +
      '</div>' +
    '</div>';
  } else if(tab === 'audit-logs'){
    const logs = state.adminAuditLogs || [];
    mainContent = '<div class="admin-panel">' +
      '<div class="admin-panel-head"><div><h2>Immutable Administrative Audit Log</h2><p style="color:var(--muted);font-size:12px;margin:4px 0 0">Append-only governance history. Records cannot be edited or deleted.</p></div><span class="badge badge-protected">Read-only · '+logs.length+' Events</span></div>' +
      (logs.length ? '<label class="dash-search">Search audit log<input type="search" data-dashboard-search="tbody tr" placeholder="Search by admin, action or target"></label><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Timestamp</th><th>Admin Actor</th><th>Action</th><th>Target</th><th>Client IP</th><th>Event Metadata</th></tr></thead><tbody>' +
        logs.map(l => '<tr><td><small>'+new Date(l.created_at).toLocaleString()+'</small></td><td><strong>'+esc(l.admin_name||('Admin #'+l.admin_id))+'</strong><br><small>'+esc(l.admin_email||'')+'</small></td><td><span class="badge badge-info">'+esc(l.action)+'</span></td><td>'+esc(l.target_type)+' #'+esc(l.target_id||'-')+'</td><td><code>'+esc(l.ip_address||'—')+'</code></td><td><pre style="margin:0;font-size:10px;font-family:monospace;max-width:240px;overflow-x:auto">'+esc(JSON.stringify(l.details||{}))+'</pre></td></tr>').join('') +
      '</tbody></table></div>' : '<p style="color:var(--muted);padding:20px">No audit events recorded yet.</p>') +
    '</div>';
  } else if(tab === 'rights'){
    const gov = state.adminGovernance || {
      allowed_rights: [
        { title: 'Partner Application Moderation', desc: 'Inspect KYC/salon submissions, approve partners, or reject with feedback.' },
        { title: 'Full Catalog Governance', desc: 'Moderate Services, Salons, Products, and Specialists; adjust audience tags or safely remove items.' },
        { title: 'Customer & Partner Access', desc: 'Search accounts, assign non-admin roles, and suspend or reactivate accounts.' },
        { title: 'Safe Booking & Order Cancellation', desc: 'Cancel active bookings or placed/packed orders with notifications and audit logs.' },
        { title: 'Broadcast & Push Alerts', desc: 'Send announcements to all app users, customers, partners, or a single email.' },
        { title: 'Diagnostics & Audit Oversight', desc: 'Monitor 7-day errors, funnel events, and the immutable audit log.' }
      ],
      restricted_guardrails: [
        { title: 'No Admin Creation or Modification', desc: 'Cannot promote accounts to admin, demote yourself, or suspend other admin accounts.' },
        { title: 'No Passwords, OTPs or Tokens', desc: 'Password hashes, login OTPs, Arrival PINs, and secrets are never exposed.' },
        { title: 'No User Impersonation', desc: 'Cannot silently sign in as customers or partners or place bookings on their behalf.' },
        { title: 'Immutable Audit Log', desc: 'Cannot edit or delete historical governance entries.' },
        { title: 'No Manual Payment Forgery', desc: 'Cannot mark unpaid bookings/orders as paid or mint wallet credits directly.' },
        { title: 'No Mid-Transit or Completed Cancellations', desc: 'In-transit/delivered orders, completed bookings, and pending payment reconciliations are protected.' }
      ]
    };
    mainContent = '<div class="admin-panel">' +
      '<div class="admin-panel-head"><div><h2>Admin Rights &amp; Platform Guardrails</h2><p style="color:var(--muted);font-size:12px;margin:4px 0 0">Transparent boundary between operational authority and protected system safety rules.</p></div></div>' +
      '<div class="admin-gov-grid">' +
        '<section class="admin-panel" style="margin:0;border-color:#c8decb"><span class="dash-kicker" style="color:#1e6b45">ENABLED RIGHTS</span><h3>What Admin Can Do</h3>' +
          gov.allowed_rights.map(r => '<div class="admin-gov-item"><strong>'+esc(r.title)+'</strong><p>'+esc(r.desc)+'</p></div>').join('') +
        '</section>' +
        '<section class="admin-panel" style="margin:0;border-color:#e8c7c4"><span class="dash-kicker" style="color:#8f2720">RESTRICTED GUARDRAILS</span><h3>What Admin Cannot Do</h3>' +
          gov.restricted_guardrails.map(r => '<div class="admin-gov-item"><strong>'+esc(r.title)+'</strong><p>'+esc(r.desc)+'</p></div>').join('') +
        '</section>' +
      '</div>' +
    '</div>';
  }

  const pageTitles = {
    overview: 'Marketplace overview',
    analytics: 'Growth analytics',
    moderation: 'Partner applications',
    users: 'Users & deleted audit',
    bookings: 'Bookings',
    orders: 'Orders',
    catalog: 'Catalog moderation',
    coupons: 'Promo coupons',
    payouts: 'Payouts & escrow',
    broadcast: 'Broadcast studio',
    support: 'Support inbox',
    cms: 'Site CMS',
    diagnostics: 'Diagnostics & health',
    'audit-logs': 'Audit log',
    rights: 'Rights & guardrails'
  };

  const pageSubtitles = {
    overview: 'Live marketplace pulse, KPIs, and pending approvals.',
    analytics: 'Growth trends, user signups, and conversion funnels.',
    moderation: 'Review partner applications, KYC docs, and approvals.',
    users: 'Manage customer/partner roles, status, and deleted accounts.',
    bookings: 'Monitor at-home services and salon appointments.',
    orders: 'Track beauty store orders, shipping, and refunds.',
    catalog: 'Moderate services, salons, products, and specialists.',
    coupons: 'Create and manage promotional discount codes.',
    payouts: 'Mature escrow balances and record partner payouts.',
    broadcast: 'Compose and send push, in-app, and email announcements.',
    support: 'Reply to and resolve customer support tickets.',
    cms: 'Control live site announcements and hero copy.',
    diagnostics: 'Track runtime errors, telemetry, and server health.',
    'audit-logs': 'Immutable record of every administrative action.',
    rights: 'Role permissions and platform governance guardrails.'
  };
  const adminQuickStrip = '<div class="dash-quick-strip" aria-label="Quick admin sections">' +
    [['overview','Overview',0],['moderation','Apps',pendingCount],['users','Users',0],['bookings','Bookings',0],['support','Support',openInqCount]].map(([id,lbl,cnt]) =>
      '<button type="button" class="dash-quick-pill' + (tab === id ? ' active' : '') + '" data-action="admin-tab" data-id="' + id + '">' + lbl + (cnt > 0 ? '<b>' + cnt + '</b>' : '') + '</button>'
    ).join('') +
    '<button type="button" class="dash-quick-pill menu" data-action="dash-drawer-open">' + icon('menu', 14) + 'All 15</button>' +
    '</div>';

  return '<div class="admin-shell dash-shell-v2' + (state.dashDrawerOpen ? ' is-drawer-open' : '') + '">' +
    sidebar +
    '<main class="admin-main dash-main-v2">' +
      '<header class="dash-topbar-v2">' +
        '<div class="dash-topbar-left">' +
          '<button type="button" id="dash-drawer-trigger" class="dash-menu-trigger" data-action="dash-drawer-open" aria-label="Open admin menu" aria-expanded="' + Boolean(state.dashDrawerOpen) + '" aria-controls="dash-sidebar-drawer">' + icon('menu', 17) + '<span>Menu</span>' + (attentionTotal > 0 ? '<span class="dot" aria-hidden="true"></span>' : '') + '</button>' +
          '<div class="dash-topbar-title"><span>GLAMGO / ADMIN</span><strong>' + esc(pageTitles[tab] || 'Marketplace') + '</strong><small>' + esc(pageSubtitles[tab] || 'Manage the marketplace cleanly with built-in governance guardrails.') + '</small></div>' +
        '</div>' +
        '<div class="dash-topbar-actions">' +
          '<button type="button" class="dash-top-btn" data-action="admin-refresh">' + icon('clock', 15) + '<span class="dash-top-btn-lbl">Refresh</span></button>' +
          '<button type="button" class="dash-account" data-action="account">' + icon('user', 16) + '<span>' + esc(state.user.name) + '</span></button>' +
        '</div>' +
      '</header>' +
      adminQuickStrip +
      '<div class="admin-main-inner">' +
        (state.adminDataError ? '<div class="dash-alert" role="status">' + esc(state.adminDataError) + ' <button data-action="admin-refresh">Retry</button></div>' : '') +
        mainContent +
      '</div>' +
    '</main>' +
  '</div>';
}

function modal(){
  if(!state.modal) return '';
  let inner = '';
  if(state.modal==='admin-view-draft'){
    const draft = (state.adminDrafts || []).find(d => d.id === state.selectedDraftId);
    inner = draft ? '<div class="modal-head"><p class="eyebrow">PARTNER APPLICATION · #'+esc(draft.id)+'</p><h2>'+esc(draft.name)+'</h2><p>'+esc(draft.role)+' · '+esc(draft.status)+'</p></div><div class="dash-application-detail"><p><strong>Applicant</strong><br>'+esc(draft.applicant_name || '—')+'<br>'+esc(draft.applicant_email || '')+'</p>'+(draft.application_data ? renderAdminSalonAppDetail(draft.application_data) : '<p><strong>Application details</strong><br>'+esc(draft.description || 'No details provided.')+'</p>')+(draft.rejection_reason?'<p><strong>Rejection reason</strong><br>'+esc(draft.rejection_reason)+'</p>':'')+'</div>'+(draft.status === 'PENDING' ? '<div class="admin-actions"><button class="btn btn-primary" data-action="admin-approve-draft" data-id="'+draft.id+'">Approve application</button><button class="btn btn-outline" data-action="admin-reject-draft" data-id="'+draft.id+'">Reject application</button></div>' : '') : '<p>Application not found.</p>';
  }
  if(state.modal==='admin-reject-draft'){
    const draft = (state.adminDrafts || []).find(d => d.id === state.selectedDraftId);
    inner='<div class="modal-head"><p class="eyebrow">PARTNER MODERATION</p><h2>Reject application.</h2><p>Please provide a formal rejection reason for '+esc(draft?.applicant_name || 'the applicant')+'.</p></div><form id="admin-reject-form"><label>Rejection reason<textarea name="reason" required placeholder="e.g. Incomplete training credentials or invalid salon trade license" style="min-height:90px"></textarea></label><button class="btn btn-danger full" type="submit">Confirm rejection '+icon('arrow',17)+'</button></form>';
  }
  if(state.modal==='partner-suborder-ship') inner='<div class="modal-head"><p class="eyebrow">SHIP ORDER</p><h2>Enter tracking details.</h2><p>For suborder '+esc(state.shipSuborderId || '')+'.</p></div><form id="partner-ship-form"><label>Courier name<input name="carrier" required maxlength="100" placeholder="Courier or delivery partner" autocomplete="off"></label><label>Tracking number<input name="tracking" required maxlength="100" placeholder="Tracking or AWB number" autocomplete="off"></label><label>Tracking link (optional)<input name="tracking_url" type="url" placeholder="https://"></label><button class="btn btn-primary full" type="submit">Confirm dispatch '+icon('arrow',17)+'</button></form>';
  else if(state.modal==='location') inner='<div class="modal-head"><p class="eyebrow">YOUR LOCATION</p><h2>Where should we find you?</h2><p>View city-available services, specialists, and distance-sorted salons.</p></div><div class="gg-location-map-bar"><span>Tap anywhere on the map to drop your pin</span><button type="button" class="btn btn-outline btn-sm gg-locate-btn" data-action="map-locate">'+icon('pin',14)+' Use my location</button></div><div id="location-picker-map" class="gg-map-modal" role="region" aria-label="Pick your location on the map"></div><form id="location-form"><label>Enter area or city<div class="gg-loc-field"><input id="location-search-input" name="location" required value="'+esc(locationDraft?.label || state.location)+'" placeholder="Search any area, street, or city…" autocomplete="off" autofocus><div id="location-autocomplete-list" class="gg-loc-dropdown" role="listbox" aria-label="Location suggestions" hidden></div></div></label><button class="btn btn-primary full" type="submit">Save location '+icon('arrow',17)+'</button></form><div class="location-suggestions"><span>POPULAR LOCATIONS</span>'+['Indiranagar, Bengaluru','Koramangala, Bengaluru','Whitefield, Bengaluru','Bandra West, Mumbai','Juhu, Mumbai','Hauz Khas, South Delhi'].map(l=>'<button data-action="location-set" data-id="'+l+'">'+icon('pin',16)+l+'</button>').join('')+'</div>';
  else if(state.modal==='date') inner='<div class="modal-head"><p class="eyebrow">PLAN YOUR VISIT</p><h2>Choose a date.</h2><p>Browse salons for the day that suits you.</p></div><div class="date-grid modal-dates">'+dateOptions().map(d=>'<button class="'+(state.salonDate===d.value?'selected':'')+'" data-action="date-set" data-id="'+d.value+'"><span>'+d.day+'</span><strong>'+d.date+'</strong><small>'+d.month+'</small></button>').join('')+'</div>';
  else if(state.modal==='search'){
    const q = state.query.toLowerCase().trim();
    const userCity = currentLocationCity();
    const searchable = [
      ...products.filter(matchesAudience).map(x=>({...x,type:'Product',inCity:true})),
      ...services.filter(matchesAudience).map(x=>({...x,type:'Service',inCity:isServiceAvailableInCity(x,userCity)})),
      ...salons.filter(matchesAudience).map(x=>({...x,type:'Salon',inCity:String(x.city||normalizeCity(x.area)||'').toLowerCase()===userCity.toLowerCase()}))
    ];
    const matched = searchable.filter(x=>{
      if(!q) return true;
      const hay = [x.name,x.category,x.area,x.city,x.brand,x.ingredients,x.tag,x.description].filter(Boolean).join(' ').toLowerCase();
      return hay.includes(q);
    });
    matched.sort((a, b) => (a.inCity === b.inCity ? 0 : a.inCity ? -1 : 1));
    const isSearchLoading = Boolean(
      (state.catalogFeedsLoading?.products || state.catalogFeedsLoading?.services || state.catalogFeedsLoading?.salons) &&
      matched.length === 0
    );
    const results = state.searchShowAll ? matched : matched.slice(0, 9);
    const hasMoreResults = matched.length > results.length;
    const popularTerms = ['Serum','Lipstick','Niacinamide','Haircare','Fragrance','Facial'];
    const suggestionsHtml = '<div class="search-chips-wrap"><span class="search-chips-label">'+(q?'TRY SEARCHING':'POPULAR SEARCHES')+'</span><div class="search-chips">'+popularTerms.map(t=>'<button class="search-chip" data-action="search-quick" data-id="'+t+'">'+t+'</button>').join('')+'</div></div>';
    const resultsMetaHtml = (!isSearchLoading && matched.length > 0)
      ? '<div class="search-results-meta"><span>Showing ' + results.length + ' of ' + matched.length + (matched.length === 1 ? ' result' : ' results') + '</span>' + (hasMoreResults ? '<button type="button" class="st-sec-link" data-action="search-view-all">View all</button>' : '') + '</div>'
      : '';
    const resultsBodyHtml = isSearchLoading
      ? '<div class="search-loading-box" role="status" aria-live="polite"><div class="gg-spinner" aria-hidden="true"></div><strong>Loading GlamGo catalog…</strong><span>Fetching live services, salons, and beauty products.</span></div>'
      : (results.length
          ? results.map(x=>'<button data-action="search-result" data-id="'+x.id+'" data-type="'+x.type+'"><span>'+icon(x.type==='Service'?'spark':x.type==='Salon'?'salon':'bag',20)+'</span><div><strong>'+esc(x.name)+(!x.inCity?' <small style="font-weight:500;color:var(--muted)">(Outside '+esc(userCity)+')</small>':'')+'</strong><small>'+x.type+(x.brand?' · '+esc(x.brand):'')+(x.category?' · '+esc(shopCategoryLabel(x.category)):'')+(x.area?' · '+esc(x.area):'')+(x.type==='Product'&&x.price?' · '+money(x.price):'')+'</small></div>'+icon('arrow',17)+'</button>').join('') +
            (hasMoreResults ? '<button type="button" class="search-view-all-btn" data-action="search-view-all">View all ' + matched.length + ' results ' + icon('arrow', 15) + '</button>' : '')
          : '<div class="search-empty-box">'+empty('search','No matches for "'+esc(state.query)+'"','Check spelling or explore popular beauty picks below.')+suggestionsHtml+'<div class="search-noresult-actions"><button class="btn btn-outline btn-sm" data-action="search-clear">Clear search</button><button class="btn btn-primary btn-sm" data-action="shop-all">Browse Beauty Store</button></div></div>');
    inner='<div class="modal-head"><p class="eyebrow">EXPLORE GLAMGO</p><h2>What are you looking for?</h2></div><div class="search-input">'+icon('search',21)+'<input id="global-search" value="'+esc(state.query)+'" placeholder="Search products, brands, ingredients or services" autocomplete="off" autofocus>'+(state.query?'<button class="search-clear-btn" data-action="search-clear" aria-label="Clear search">'+icon('close',16)+'</button>':'')+'</div>'+(!q?suggestionsHtml:'')+resultsMetaHtml+'<div class="search-results">'+resultsBodyHtml+'</div>';
  }
  else if(state.modal==='support'){
    inner='<div class="modal-head"><p class="eyebrow">CUSTOMER SUPPORT</p><h2>How can we help?</h2><p>Reach GlamGo customer care directly — no login required.</p></div>' + renderSupportChannelsHtml();
  }
  else if(state.modal==='quick-view'){
    const p = products.find(x => String(x.id) === String(state.quickViewProductId));
    if(!p){
      inner = empty('bag','Product unavailable','This product is no longer listed.');
    } else {
      const variants = Array.isArray(p.variants) && p.variants.length ? p.variants : [];
      const remembered = state.quickSelectedVariants?.[p.id];
      const variant = (remembered && variants.includes(remembered)) ? remembered : (variants[0] || '');
      const stockInfo = getStockInfo(p, variant);
      const isSoldOut = stockInfo.soldOut || p.in_stock === false || p.soldOut === true;
      const hasMrp = Boolean(p.old && Number(p.old) > Number(p.price));
      const discountPct = getDiscountPct(p);
      const offersData = state.productOffers ? state.productOffers[p.id] : null;
      const offers = (offersData && offersData.offers) || [];
      const sellerName = offers.length === 1 ? (offers[0].seller_name || '') : (p.seller_name || '');
      const btnLabel = isSoldOut ? 'Sold out' : 'Add to Bag ' + icon('bag', 17);
      inner = '<div class="quick-view-grid">' +
        '<div class="quick-view-image">' + image(p.img, p.name) + (discountPct > 0 ? '<span class="pdp-discount-badge">' + discountPct + '% OFF</span>' : '') + '</div>' +
        '<div class="quick-view-info">' +
          '<p class="eyebrow">' + esc(p.brand) + '</p>' +
          '<h2>' + esc(p.name) + '</h2>' +
          (sellerName ? '<p class="pdp-seller-line">Sold by <strong>' + esc(sellerName) + '</strong></p>' : '') +
          '<div class="pdp-rating-row"><span class="stock-pill ' + (stockInfo.soldOut ? 'out' : stockInfo.low ? 'low' : 'in') + '">' + esc(stockInfo.label) + '</span></div>' +
          '<div class="product-detail-price">' + money(p.price) + (hasMrp ? '<del>' + money(p.old) + '</del><span>' + discountPct + '% off</span>' : '') + '</div>' +
          (p.description ? '<p class="quick-view-desc">' + esc(p.description) + '</p>' : '') +
          (variants.length ? '<div class="variant-select"><span>' + getVariantHeading(p, variants) + '</span><div>' + variants.map(v => {
            const vOut = getStockInfo(p, v).soldOut;
            return '<button type="button" class="' + (v === variant ? 'active' : '') + (vOut ? ' sold-out-var' : '') + '" data-action="quick-view-variant" data-id="' + esc(v) + '" aria-pressed="' + (v === variant) + '">' + esc(v) + (vOut ? ' (Out of stock)' : '') + '</button>';
          }).join('') + '</div></div>' : '') +
          '<div class="quick-view-actions">' +
            '<button type="button" class="btn btn-primary full" data-action="add-cart" data-id="' + esc(p.id) + '"' + (variant ? ' data-variant="' + esc(variant) + '"' : '') + (isSoldOut ? ' disabled aria-disabled="true"' : '') + '>' + btnLabel + '</button>' +
            '<button type="button" class="btn btn-outline full" data-action="product-detail" data-id="' + esc(p.id) + '">View full details ' + icon('arrow', 16) + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }
  }
  else if(state.modal==='booking') inner=bookingModal();
  else if(state.modal==='booking-reschedule'){
    const rb = state.rescheduleBooking || {};
    inner='<div class="modal-head"><p class="eyebrow">1-TAP RESCHEDULE</p><h2>Pick a new date &amp; time.</h2><p>Rescheduling <strong>'+esc(rb.title||'Appointment')+'</strong> with '+esc(rb.professional||'your specialist')+'.</p></div>' +
      '<div class="date-grid modal-dates">'+dateOptions().map(d=>'<button type="button" class="'+(rb.date===d.value?'selected':'')+'" data-action="booking-reschedule-date" data-id="'+d.value+'"><span>'+d.day+'</span><strong>'+d.date+'</strong><small>'+d.month+'</small></button>').join('')+'</div>' +
      '<p class="slot-label" style="margin:14px 0 8px">PREFERRED TIMES</p>' +
      '<div class="time-grid" style="margin-bottom:18px">'+['9:00 AM','10:30 AM','12:00 PM','2:00 PM','3:30 PM','5:00 PM'].map(t=>'<button type="button" class="'+(rb.time===t?'selected':'')+'" data-action="booking-reschedule-time" data-id="'+t+'">'+t+'</button>').join('')+'</div>' +
      '<button type="button" class="btn btn-primary full" data-action="booking-reschedule-save">Confirm new slot '+icon('check',17)+'</button>';
  }
  else if(state.modal==='pro-verify-otp'){
    const bId = state.proVerifyBookingId || '';
    inner='<div class="modal-head"><p class="eyebrow">DOORSTEP ARRIVAL VERIFICATION</p><h2>Enter Customer Arrival PIN.</h2><p>Ask the client for the 4-digit Arrival PIN displayed in their My bookings card for booking <strong>#'+esc(bId)+'</strong>.</p></div>' +
      '<form id="pro-arrival-otp-form"><label>4-Digit Arrival PIN<input name="otp" inputmode="numeric" pattern="\\d{4}" minlength="4" maxlength="4" required placeholder="e.g. 4829" autocomplete="one-time-code" autofocus></label><button class="btn btn-primary full" type="submit">Verify Arrival PIN '+icon('shield',17)+'</button></form>';
  }
  else if(state.modal==='address') inner='<div class="modal-head"><p class="eyebrow">SAVED ADDRESS</p><h2>Add an address.</h2><p>For home services and thoughtful deliveries.</p></div><form id="address-form"><label>Label<input name="label" required placeholder="Home, Work..."></label><label>Full address<textarea name="text" required placeholder="Street, area, city and postal code"></textarea></label><button class="btn btn-primary full" type="submit">Save address '+icon('arrow',17)+'</button></form>';
  else if(state.modal==='notifications') inner='<div class="modal-head"><p class="eyebrow">YOUR UPDATES</p><h2>Notifications.</h2>'+(state.notifications.some(n=>!n.is_read)?'<button type="button" class="btn btn-outline btn-sm" data-action="notifications-mark-all" style="margin-top:8px">Mark all read</button>':'')+'</div>'+(state.notifications.length?state.notifications.map(n=>'<div class="notification-row">'+icon(n.type==='order'?'bag':'calendar',20)+'<span>'+esc(n.text)+'</span></div>').join(''):empty('bell','All caught up','Your booking and order updates will appear here.'));
  else if(state.modal==='partner-add') inner='<div class="modal-head"><p class="eyebrow">PARTNER STUDIO</p><h2>Add a new listing.</h2><p>Create a draft for your catalogue.</p></div><form id="listing-form"><label>Name<input name="name" required placeholder="Listing name"></label><label>Price (₹)<input name="price" type="number" min="1" required placeholder="Starting price"></label><label>Description<textarea name="description" required placeholder="What makes it special?"></textarea></label><button class="btn btn-primary full" type="submit">Save draft '+icon('arrow',17)+'</button></form>';
  else if(state.modal==='review-add'){
    const options = [
      ...state.bookings.map(b => ({ id: b.service_id || b.id, name: b.title, type: b.type === 'home' ? 'service' : 'salon' })),
      ...state.orders.flatMap(o => (o.items || []).map(i => ({ id: i.id || i.product_id, name: i.name, type: 'product' })))
    ];
    inner='<div class="modal-head"><p class="eyebrow">VERIFIED REVIEW</p><h2>Share your experience.</h2><p>Help other customers choose the best beauty experiences.</p></div><form id="review-form"><label>Select Experience or Product<select name="item_select" required>'+(options.length ? options.map((opt, i) => `<option value="${opt.id}:::${opt.type}">${esc(opt.name)} (${opt.type})</option>`).join('') : '<option value="s1:::service">Signature Glow Facial (service)</option><option value="b1:::product">The Daily Renewal Serum (product)</option>')+'</select></label><label>Rating (1-5 stars)<select name="rating"><option value="5">★★★★★ (5/5 Excellent)</option><option value="4">★★★★☆ (4/5 Great)</option><option value="3">★★★☆☆ (3/5 Average)</option><option value="2">★★☆☆☆ (2/5 Poor)</option><option value="1">★☆☆☆☆ (1/5 Needs improvement)</option></select></label><label>Your review<textarea name="comment" required placeholder="Tell us about the texture, specialist punctuality, or results..."></textarea></label><button class="btn btn-primary full" type="submit">Submit review '+icon('arrow',17)+'</button></form>';
  }
  return '<div class="modal-backdrop"><div class="modal '+(state.modal==='booking'?'booking-modal':state.modal==='quick-view'?'quick-view-modal':'')+'" role="dialog" aria-modal="true" aria-label="GlamGo dialog"><button class="modal-close" data-action="modal-close" aria-label="Close">'+icon('close',21)+'</button>'+inner+'</div></div>';
}

function bookingModal(){
  const b = state.booking, salon = b.type==='salon'?salons.find(x=>String(x.id)===String(b.itemId)):null;
  const salonMenu = Array.isArray(salon?.menu_services) ? salon.menu_services : [];
  const service = salonMenu.find(x => String(x.id) === String(b.serviceId)) || services.find(x => String(x.id) === String(b.serviceId));
  const selectedAddons = Array.isArray(b.addons) ? b.addons : [];
  const addonObjects = BOOKING_ADDONS.filter(a => selectedAddons.includes(a.id));
  const addonsSum = addonObjects.reduce((acc, a) => acc + Number(a.price || 0), 0);
  const basePrice = Number(service?.price || 0);
  const totalPrice = basePrice + addonsSum;
  const userCity = currentLocationCity();
  const steps = b.type==='home'?['Service','Specialist','Date & time','Review']:['Service','Staff','Date & time','Review'];
  const summaryParts = [];
  if (service) summaryParts.push(esc(service.name) + ' (' + money(basePrice) + ')');
  if (b.professional && b.step > 1) summaryParts.push(esc(b.professional));
  if (b.date && b.time && b.step > 2) summaryParts.push(formatDate(b.date) + ' · ' + esc(b.time));
  const stepSummaryHtml = summaryParts.length && b.step < 3
    ? '<div class="booking-step-summary" aria-label="Current selections"><span>Selected:</span> ' + summaryParts.join(' <i>·</i> ') + '</div>'
    : '';
  let body = '';
  if(b.step===0){
    const cityHomeServices = services.filter(s => !isPreviewId(s.id) && isServiceAvailableInCity(s, userCity) && matchesAudience(s));
    const salonMatched = salon
      ? (salonMenu.length
          ? salonMenu.filter(matchesAudience)
          : (cityHomeServices.filter(s => salon.services.includes(s.category)).length
              ? cityHomeServices.filter(s => salon.services.includes(s.category))
              : services.filter(s => !isPreviewId(s.id) && salon.services.includes(s.category) && matchesAudience(s))))
      : [];
    const list0 = b.type==='home'
      ? (cityHomeServices.length ? cityHomeServices : services.filter(s => !isPreviewId(s.id) && matchesAudience(s)))
      : (salonMatched.length ? salonMatched : services.filter(s => !isPreviewId(s.id) && matchesAudience(s)));
    body='<h3>Choose a service</h3>'+(salon?'<p class="booking-hint">'+(salonMenu.length?'Select a service from '+esc(salon.name)+'’s menu.':'Select a service in one of '+esc(salon.name)+'’s categories.')+'</p>':'<p class="booking-hint">Select the treatment you would like to book.</p>')+'<div class="booking-options">'+(list0.length?list0.map(s=>'<button type="button" class="'+(b.serviceId===s.id?'selected':'')+'" data-action="booking-service" data-id="'+esc(s.id)+'"><span><strong>'+esc(s.name)+'</strong><small>'+esc(s.duration)+' · '+esc(s.category)+(s.professional_name?' · By '+esc(s.professional_name):'')+'</small></span><b>'+money(s.price)+'</b></button>').join(''):'<p>No services are available for this selection right now.</p>')+'</div>';
  }
  if(b.step===1){
    const cityPros = professionals.filter(p => isProAvailableInCity(p, userCity) && matchesAudience(p));
    const ownerPro = (b.type === 'home' && service?.professional_id)
      ? professionals.find(p => Number(p.id) === Number(service.professional_id) && isProAvailableInCity(p, userCity))
      : null;
    const list1 = b.type==='home'
      ? (ownerPro ? [ownerPro, ...cityPros.filter(p => Number(p.id) !== Number(ownerPro.id))] : cityPros)
      : (Array.isArray(salon?.staff) ? salon.staff : []);
    body='<h3>'+(b.type==='home'?'Choose a specialist':'Choose a staff member')+'</h3><p class="booking-hint">Select a listed specialist or choose any available expert.</p><div class="booking-options"><button type="button" class="'+(b.professional==='Any available expert'?'selected':'')+'" data-action="booking-pro" data-id="Any available expert"><span><strong>Any available expert</strong><small>Match with an available specialist.</small></span></button>'+list1.map(p=>'<button type="button" class="'+(b.professional===p.name?'selected':'')+'" data-action="booking-pro" data-id="'+esc(p.name)+'">'+(p.img?image(p.img,p.name,'booking-avatar'):'')+'<span><strong>'+esc(p.name)+'</strong><small>'+esc(p.specialty || 'Beauty professional')+'</small></span></button>').join('')+'</div>';
  }
  if(b.step===2){
    body='<h3>Pick a preferred date &amp; time</h3><p class="booking-hint">Preferred times for '+esc(salon?salon.name:'your at-home appointment')+' are subject to availability.</p><div class="date-grid">'+dateOptions().map(d=>'<button type="button" class="'+(b.date===d.value?'selected':'')+'" data-action="booking-date" data-id="'+d.value+'"><span>'+d.day+'</span><strong>'+d.date+'</strong><small>'+d.month+'</small></button>').join('')+'</div><p class="slot-label">PREFERRED TIMES (SUBJECT TO AVAILABILITY)</p><div class="time-grid">'+['9:00 AM','10:30 AM','12:00 PM','2:00 PM','3:30 PM','5:00 PM'].map(t=>'<button type="button" class="'+(b.time===t?'selected':'')+'" data-action="booking-time" data-id="'+t+'">'+t+'</button>').join('')+'</div>';
  }
  if(b.step===3){
    const noticeHtml = state.bookingNotice
      ? '<div class="payment-notice payment-notice-'+esc(state.bookingNotice.type||'error')+'" role="alert"><strong>'+esc(state.bookingNotice.title)+'</strong><p>'+esc(state.bookingNotice.message)+'</p></div>'
      : '';
    const addonReviewRows = addonObjects.map(a => '<div><span>Add-on: '+esc(a.name)+' ('+esc(a.duration)+')</span><strong>+'+money(a.price)+'</strong></div>').join('');
    body='<h3>Review your booking</h3><div class="booking-review"><div><span>Service</span><strong>'+esc(service?.name||'Service')+' ('+money(basePrice)+')</strong></div>'+addonReviewRows+'<div><span>Specialist</span><strong>'+esc(b.professional)+'</strong></div><div><span>Preferred date &amp; time</span><strong>'+formatDate(b.date)+' · '+esc(b.time)+'</strong></div><div><span>Location</span><strong>'+esc(salon?salon.name+', '+salon.area:state.addresses[0]?.text||state.location)+'</strong></div><div><span>Total payable</span><strong>'+money(totalPrice)+'</strong></div></div>'+noticeHtml+'<p class="booking-hint">'+(totalPrice>0?'Your appointment is only confirmed once payment succeeds. Unpaid bookings remain pending until payment is completed.':'Confirm your booking to save this appointment.')+'</p>';
  }
  const confirmLabel = b.step===3
    ? (state.bookingBusy ? 'Processing...' : (state.bookingNotice ? 'Retry payment '+icon('arrow',16) : (totalPrice > 0 ? 'Pay & confirm '+icon('check',17) : 'Confirm booking '+icon('check',17))))
    : 'Continue '+icon('arrow',17);
  return '<div class="modal-head"><p class="eyebrow">'+(salon?'SALON APPOINTMENT':'AT-HOME SERVICE')+' · STEP '+(b.step+1)+' OF 4</p><h2>'+(salon?esc(salon.name):'Book at-home care')+'</h2></div><div class="booking-progress">'+steps.map((s,i)=>'<span class="'+(i<=b.step?'active':'')+'"><b>'+(i<b.step?'✓':i+1)+'</b>'+s+'</span>').join('')+'</div>'+stepSummaryHtml+'<div class="booking-step">'+body+'</div><div class="booking-footer">'+(b.step>0?button('Back','booking-back','btn-outline'):'<span></span>')+button(confirmLabel,b.step===3?'booking-confirm':'booking-next','btn-primary',(b.step===3 && state.bookingBusy)?'disabled aria-disabled="true"':'')+'</div>';
}

function bookingSuccess(){
  const b = state.bookings[0] || { title: 'Service', date: '2026-11-20', time: '10:00 AM', professional: 'Specialist', type: 'home', status: 'confirmed', payment_status: 'completed' };
  const rawStatus = String(b.status || '').toLowerCase();
  const rawPay = String(b.payment_status || '').toLowerCase();
  const isConfirmed = rawStatus === 'confirmed' && rawPay !== 'pending' && rawPay !== 'expired' && rawPay !== 'failed';
  const badgeText = isConfirmed ? 'BOOKING CONFIRMED' : rawPay === 'expired' ? 'BOOKING EXPIRED' : 'BOOKING PENDING PAYMENT';
  const headingHtml = isConfirmed ? 'Your appointment is <em>confirmed.</em>' : 'Your booking is <em>pending payment.</em>';
  return '<main class="success-page"><div class="success-mark">'+icon(isConfirmed?'check':'clock',34)+'</div><p class="eyebrow">'+badgeText+'</p><h1>'+headingHtml+'</h1><p>'+esc(b.title)+' for '+formatDate(b.date)+' at '+esc(b.time)+'.'+(isConfirmed?' Details are saved in My bookings.':' Complete payment before expiry to confirm.')+'</p><div class="success-details"><span>EXPERIENCE <strong>'+(b.type==='home'?'At-home service':'Salon &amp; parlour')+'</strong></span><span>SPECIALIST <strong>'+esc(b.professional)+'</strong></span>'+(isConfirmed && b.arrival_otp?'<span>ARRIVAL PIN <strong>'+esc(b.arrival_otp)+'</strong></span>':'')+'</div><div class="success-actions">'+button('View my bookings '+icon('arrow',17),'account-bookings','btn-primary')+button('Keep exploring','landing','btn-outline')+'</div></main>';
}

const CONCIERGE_WHATSAPP_NUMBER = '916360849512';
const conciergeWaUrl = text => 'https://wa.me/' + CONCIERGE_WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);

function getAiWelcomeMessage() {
  const city = currentLocationCity();
  const isMen = isMenExperience();
  const exp = state.experience || 'home';
  if (exp === 'shop') {
    return {
      sender: 'ai',
      text: `Welcome to GlamGo Beauty Store! Ask me for ${isMen ? 'men’s grooming, beard care, or skincare' : 'serums, clean makeup, or skincare'} tailored to your routine and budget.`,
      time: 'Just now',
      actions: [
        { label: isMen ? 'Beard & matte stylers' : 'Best serums under ₹1,500', prompt: isMen ? 'Recommend beard care and matte hair products' : 'Recommend a serum under ₹1500' },
        { label: 'Daily skincare routine', prompt: 'Build me a daily skincare routine from the Beauty Store' },
        { label: 'Chat on WhatsApp', url: conciergeWaUrl(`Hello GlamGo! I need skincare product advice from Beauty Store (${city}).`) }
      ]
    };
  }
  if (isMen) {
    return {
      sender: 'ai',
      text: `Welcome to GlamGo! I'm your AI Grooming Concierge for ${city}. Ask about at-home haircuts, beard sculpting, detox facials, or nearby grooming salons.`,
      time: 'Just now',
      actions: [
        { label: 'Beard sculpt & haircut', prompt: 'Recommend a haircut and beard sculpt at home' },
        { label: 'Men’s detox facial', prompt: 'Recommend a detox facial for men' },
        { label: `Salons in ${city}`, prompt: `Recommend top salons in ${city}` },
        { label: 'Chat on WhatsApp', url: conciergeWaUrl(`Hello GlamGo (${city})! I would like to inquire about men’s grooming services.`) }
      ]
    };
  }
  return {
    sender: 'ai',
    text: `Welcome to GlamGo! I'm your AI Beauty Concierge for ${city}. Ask for personalized skin, hair, bridal, or Beauty Store recommendations — or check your bookings.`,
    time: 'Just now',
    actions: [
      { label: 'Recommend a facial', prompt: 'Recommend a facial for glowing skin' },
      { label: 'Hair blowout at home', prompt: 'Tell me about at-home hair styling' },
      { label: `Salons in ${city}`, prompt: `Show me the best salons in ${city}` },
      { label: 'Chat on WhatsApp', url: conciergeWaUrl(`Hello GlamGo (${city})! I would like to inquire about booking a treatment.`) }
    ]
  };
}

function getAiQuickSuggestions() {
  const city = currentLocationCity();
  const isMen = isMenExperience();
  const exp = state.experience || 'home';
  const base = exp === 'shop'
    ? [
        [isMen ? 'Beard care' : 'Under ₹1,500 serums', isMen ? 'Recommend beard care products' : 'Best serums under ₹1500', 'spark'],
        ['Skincare routine', 'Build a skincare routine for glowing skin', 'sparkle'],
        ['Haircare picks', 'Best haircare products in the store', 'star']
      ]
    : isMen
      ? [
          ['Beard sculpt', 'Recommend a beard trim and haircut at home', 'spark'],
          ['Detox facial', 'Recommend a facial for men', 'sparkle'],
          [`Salons in ${city}`, `Top salons in ${city}`, 'salon'],
          ['Swedish massage', 'Tell me about massage packages', 'check']
        ]
      : [
          ['Glowing facial', 'Recommend a facial for glowing skin', 'spark'],
          ['Hair blowout', 'Tell me about at-home hair styling', 'sparkle'],
          ['Bridal makeup', 'Tell me about bridal and occasion makeup', 'star'],
          [`Salons in ${city}`, `Top salons in ${city}`, 'salon'],
          ['Beauty products', 'Recommend skincare products in the store', 'bag']
        ];
  if (state.signedIn) {
    base.push(['My bookings', 'Check my latest booking and Arrival PIN or orders', 'calendar']);
  }
  return base;
}

function conciergeContextWaUrl() {
  const city = currentLocationCity();
  const lastUser = [...(state.aiChatMessages || [])].reverse().find(m => m.sender === 'user');
  const note = lastUser
    ? `Hello GlamGo (${city})! Connecting from AI Concierge about: ${lastUser.text.slice(0, 120)}`
    : `Hello GlamGo (${city})! Connecting from AI chat for assistance.`;
  return conciergeWaUrl(note);
}

function floatingConciergeDock() {
  if (state.view === 'admin') return '';
  return '<aside class="floating-concierge-dock" aria-label="Customer concierge">' +
    '<div class="concierge-capsule-island">' +
      '<button type="button" class="capsule-ai-trigger ' + (state.aiChatOpen ? 'active' : '') + '" data-action="toggle-ai-chat" aria-label="Open GlamGo AI Beauty Concierge" title="GlamGo AI Beauty Concierge">' +
        '<span class="capsule-sparkle">✦</span>' +
        '<span class="capsule-label">AI Concierge</span>' +
        '<span class="capsule-badge">Ask AI</span>' +
      '</button>' +
      '<span class="capsule-divider"></span>' +
      '<a href="' + esc(conciergeWaUrl('Hello GlamGo! I would like to inquire about beauty services and salon appointments.')) + '" target="_blank" rel="noopener noreferrer" class="capsule-wa-trigger" aria-label="Chat with GlamGo on WhatsApp" title="WhatsApp Chat">' +
        icon('whatsapp', 16) +
        '<span class="capsule-wa-label">WhatsApp</span>' +
      '</a>' +
    '</div>' +
  '</aside>';
}

function aiChatDrawer() {
  if (state.view === 'admin') return '';
  const messages = (state.aiChatMessages && state.aiChatMessages.length) ? state.aiChatMessages : [getAiWelcomeMessage()];
  if (isStitchMobileMode()) {
    return renderStitchAiConcierge({
      state,
      messages,
      whatsappUrl: conciergeContextWaUrl(),
      icon,
      esc,
    });
  }
  const hasConversation = Boolean((state.aiChatMessages && state.aiChatMessages.some(m => m.sender === 'user')) || state.aiChatBusy);
  const suggestions = getAiQuickSuggestions();
  return '<div class="ai-chat-drawer ' + (state.aiChatOpen ? 'open' : '') + '" role="dialog" aria-modal="true" aria-label="GlamGo AI Concierge">' +
    '<div class="ai-chat-header">' +
      '<div class="ai-chat-profile">' +
        '<div class="ai-chat-avatar"><span>✦</span><i class="ai-online-dot"></i></div>' +
        '<div><h4>GlamGo AI Concierge</h4><p>Online · ' + esc(currentLocationCity()) + ' · Beauty Advisor</p></div>' +
      '</div>' +
      '<div class="ai-chat-actions">' +
        '<button type="button" id="ai-chat-reset-btn" class="ai-chat-reset-btn" data-action="ai-chat-reset" title="Start new chat"' + (hasConversation ? '' : ' style="display:none"') + '>New</button>' +
        '<a href="' + esc(conciergeContextWaUrl()) + '" target="_blank" rel="noopener noreferrer" class="ai-wa-link" title="Open WhatsApp">' + icon('whatsapp', 14) + ' WhatsApp</a>' +
        '<button type="button" class="ai-chat-close-btn" data-action="toggle-ai-chat" aria-label="Close chat">' + icon('close', 18) + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="ai-chat-body" id="ai-chat-body">' +
      renderDesktopAiMessagesHtml(messages) +
    '</div>' +
    '<div class="ai-chat-suggestions">' +
      suggestions.map(([label, prompt, ic]) =>
        '<button type="button" class="ai-sugg-pill" data-action="ai-prompt" data-prompt="' + esc(prompt) + '">' + icon(ic, 13) + ' ' + esc(label) + '</button>'
      ).join('') +
    '</div>' +
    '<form class="ai-chat-input-bar" id="ai-chat-form">' +
      '<input type="text" id="ai-chat-input" value="' + esc(state.aiChatDraft || '') + '" placeholder="Ask about treatments, salons, products, budget…" autocomplete="off" />' +
      '<button type="submit" id="ai-chat-send-btn" class="ai-send-btn" aria-label="Send message"' + (state.aiChatBusy ? ' disabled' : '') + '>' + icon('arrow', 18) + '</button>' +
    '</form>' +
  '</div>';
}

function renderDesktopAiMessagesHtml(messages) {
  return messages.map(m =>
    '<div class="ai-msg msg-' + m.sender + '">' +
      '<div class="ai-bubble">' + esc(m.text).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>') + '</div>' +
      (m.actions && m.actions.length ?
        '<div class="ai-actions-wrap">' +
          m.actions.map(act => {
            const url = act.url ? safeHttpUrl(act.url) : '';
            if (url) {
              return '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" class="ai-action-btn ai-action-wa">' + icon('whatsapp', 14) + ' ' + esc(act.label) + ' ↗</a>';
            }
            return '<button type="button" class="ai-action-btn" data-action="' + esc(act.action || 'ai-prompt') + '"' +
              (act.id ? ' data-id="' + esc(act.id) + '"' : '') +
              (act.service_id ? ' data-service-id="' + esc(act.service_id) + '"' : '') +
              (act.target ? ' data-target="' + esc(act.target) + '"' : '') +
              (act.prompt ? ' data-prompt="' + esc(act.prompt) + '"' : '') +
              '>' + esc(act.label) + ' →</button>';
          }).join('') +
        '</div>' : '') +
      '<span class="ai-time">' + esc(m.time || 'Just now') + '</span>' +
    '</div>'
  ).join('') +
  (state.aiChatBusy ? '<div class="ai-msg msg-ai"><div class="ai-bubble ai-typing-bubble">Curating the best match for you…</div></div>' : '');
}

function renderStitchAiMessagesHtml(messages) {
  return messages.map(m => {
    const isUser = m.sender === 'user' || m.role === 'user';
    return (
      '<div class="st-ai-bubble ' + (isUser ? 'user' : 'bot') + '">' +
        '<div>' + esc(m.text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>') + '</div>' +
        (Array.isArray(m.actions) && m.actions.length
          ? '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">' +
              m.actions.map(act => {
                const href = act.url || act.href;
                return href
                  ? '<a class="st-pill-cta" href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(act.label) + ' ↗</a>'
                  : '<button type="button" class="st-pill-cta" data-action="' + esc(act.action || 'ai-prompt') + '"' + (act.id ? ' data-id="' + esc(act.id) + '"' : '') + (act.prompt ? ' data-prompt="' + esc(act.prompt) + '"' : '') + '>' + esc(act.label) + ' →</button>';
              }).join('') +
            '</div>'
          : '') +
      '</div>'
    );
  }).join('') +
  (state.aiChatBusy ? '<div class="st-ai-bubble bot">Curating recommendations for you…</div>' : '');
}

let aiChatSessionToken = 0;
let aiChatAbortController = null;

function syncAiChatDom() {
  const bodyEl = document.getElementById('ai-chat-body');
  if (!bodyEl) {
    render();
    return;
  }
  const messages = (state.aiChatMessages && state.aiChatMessages.length)
    ? state.aiChatMessages
    : [getAiWelcomeMessage()];
  const isStitchOverlay = Boolean(bodyEl.closest('.st-ai-overlay'));
  bodyEl.innerHTML = isStitchOverlay
    ? renderStitchAiMessagesHtml(messages)
    : renderDesktopAiMessagesHtml(messages);
  bodyEl.scrollTop = bodyEl.scrollHeight;

  const hasConversation = Boolean((state.aiChatMessages && state.aiChatMessages.some(m => m.sender === 'user')) || state.aiChatBusy);
  const resetBtn = document.getElementById('ai-chat-reset-btn');
  if (resetBtn) resetBtn.style.display = hasConversation ? '' : 'none';

  const sendBtn = document.getElementById('ai-chat-send-btn');
  if (sendBtn) sendBtn.disabled = Boolean(state.aiChatBusy);
}

let otpResendTimerId = null;

function getOtpCooldownSeconds() {
  const remaining = Math.ceil((Number(state.otpResendUntil || 0) - Date.now()) / 1000);
  return remaining > 0 ? remaining : 0;
}

function syncOtpResendButtonDom() {
  const btn = document.getElementById('otp-resend-btn');
  const remaining = getOtpCooldownSeconds();
  if (btn) {
    const label = btn.dataset.resendLabel || 'Resend OTP';
    btn.disabled = remaining > 0;
    btn.textContent = remaining > 0 ? `${label} in ${remaining}s` : label;
  }
  if (remaining <= 0 && otpResendTimerId) {
    clearInterval(otpResendTimerId);
    otpResendTimerId = null;
  }
}

function startOtpCooldown(seconds = 30) {
  state.otpResendUntil = Date.now() + seconds * 1000;
  if (otpResendTimerId) clearInterval(otpResendTimerId);
  syncOtpResendButtonDom();
  otpResendTimerId = setInterval(syncOtpResendButtonDom, 1000);
}

function stopOtpCooldown() {
  state.otpResendUntil = 0;
  if (otpResendTimerId) {
    clearInterval(otpResendTimerId);
    otpResendTimerId = null;
  }
}

let waPollTimerId = null;
let waPollInFlight = false;
let waConfigRequested = false;
let waFocusBound = false;

function stopWaPolling() {
  if (waPollTimerId) {
    clearInterval(waPollTimerId);
    waPollTimerId = null;
  }
  waPollInFlight = false;
}

function ensureWaConfigLoaded() {
  if (waConfigRequested || state.authWaEnabled !== null) return;
  waConfigRequested = true;
  apiGetWhatsAppLoginConfig()
    .then(cfg => {
      state.authWaEnabled = Boolean(cfg?.enabled);
      if (state.view === 'auth' && (state.authMode || 'whatsapp') === 'whatsapp') {
        render();
      }
    })
    .catch(() => {
      waConfigRequested = false;
    });
}

async function pollWaOnce() {
  if (!state.authWaSessionId || state.authWaStage !== 'verify' || waPollInFlight) return;
  waPollInFlight = true;
  try {
    const res = await apiPollWhatsAppLoginStatus(state.authWaSessionId);
    if (res?.status === 'verified' && res.auth) {
      stopWaPolling();
      const authRes = res.auth;
      state.signedIn = true;
      state.user = {
        id: authRes.user_id,
        name: authRes.name,
        email: authRes.email,
        phone: authRes.phone || '',
        role: authRes.role
      };
      state.authMode = 'whatsapp';
      state.authWaStage = 'request';
      state.authWaSessionId = '';
      state.authWaCode = '';
      state.authWaUrl = '';
      state.authDevHint = '';
      state.authError = '';
      const bookingResume = applyPostAuthNavigation(authRes.role);
      const [myB, myO, myA, myN, myRw] = await Promise.allSettled([
        apiGetMyBookings(),
        apiGetMyOrders(),
        apiGetAddresses(),
        apiGetNotifications(),
        apiGetMyRewards()
      ]);
      if (myB.status === 'fulfilled') state.bookings = myB.value;
      if (myO.status === 'fulfilled') state.orders = myO.value;
      if (myA.status === 'fulfilled') state.addresses = myA.value;
      if (myN.status === 'fulfilled') state.notifications = myN.value;
      if (myRw.status === 'fulfilled' && myRw.value) {
        state.walletCredits = Number(myRw.value.wallet_credits || 0);
        state.referralCode = myRw.value.referral_code || state.referralCode;
      }
      persist();
      render();
      if (bookingResume) openBooking(...bookingResume.args);
      toast(`Welcome back, ${(authRes.name || 'Guest').split(' ')[0]}`);
      return;
    }
    if (res?.status === 'rejected') {
      stopWaPolling();
      state.authWaStage = 'request';
      state.authWaSessionId = '';
      state.authWaCode = '';
      state.authWaUrl = '';
      state.authError = res.detail || 'WhatsApp sign-in is unavailable for this number. Please use Email OTP or Password.';
      render();
      return;
    }
    if (res?.status === 'expired') {
      stopWaPolling();
      state.authWaStage = 'request';
      state.authWaSessionId = '';
      state.authWaCode = '';
      state.authWaUrl = '';
      state.authError = 'Verification link expired — click Continue with WhatsApp to try again.';
      render();
    }
  } catch {
    // Silent retry while waiting for WhatsApp confirmation
  } finally {
    waPollInFlight = false;
  }
}

function startWaPolling() {
  stopWaPolling();
  waPollTimerId = setInterval(() => { void pollWaOnce(); }, 2000);
  if (!waFocusBound && typeof window !== 'undefined') {
    waFocusBound = true;
    window.addEventListener('focus', () => { if (state.authWaStage === 'verify') void pollWaOnce(); });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && state.authWaStage === 'verify') void pollWaOnce();
    });
  }
}

function buildLocalAiReply(q) {
  const low = q.toLowerCase();
  const userCity = currentLocationCity();
  const mentionedNonBlr = ['mumbai', 'bombay', 'delhi', 'ncr', 'pune', 'hyderabad', 'chennai', 'kolkata', 'ahmedabad', 'jaipur', 'goa'].find(c => new RegExp('\\b' + c + '\\b', 'i').test(low));
  const isBengaluru = userCity.toLowerCase() === 'bengaluru' && !mentionedNonBlr;
  const serviceIntent = ['facial', 'skin', 'glow', 'hair', 'blowout', 'styling', 'nail', 'manicure', 'pedicure', 'makeup', 'bridal', 'wedding', 'party', 'massage', 'spa', 'relax', 'wax', 'waxing', 'thread', 'brow'].some(k => low.includes(k));
  if (serviceIntent && !isBengaluru) {
    const cityLabel = mentionedNonBlr ? (mentionedNonBlr.charAt(0).toUpperCase() + mentionedNonBlr.slice(1)) : userCity;
    return {
      reply: `GlamGo at-home services are currently available in **Bengaluru only** — not **${cityLabel}** yet. Switch to Bengaluru to browse treatments, or shop our Beauty Store which delivers across India.`,
      actions: [
        { label: 'Switch to Bengaluru', action: 'location-set', id: 'Indiranagar, Bengaluru' },
        { label: 'Explore Beauty Store', action: 'experience', id: 'shop' }
      ]
    };
  }
  if (low.includes('facial') || low.includes('skin') || low.includes('glow')) {
    return {
      reply: "For an instant radiant complexion, I recommend **The Signature Facial** (75 min, ₹1,499). It includes a gentle botanical cleanse, lymphatic massage, and an antioxidant vitamin infusion. Our verified specialists arrive with a sterile kit and fresh linens directly at your door.",
      actions: [
        { label: 'Book The Signature Facial (₹1,499)', action: 'book-home', id: 's1' },
        { label: 'View Skin Category', action: 'home-category', id: 'Skin' }
      ]
    };
  }
  if (low.includes('hair') || low.includes('blowout') || low.includes('styling')) {
    return {
      reply: "Our **Express Hair Styling** (45 min, ₹899) is ideal for polished blowouts, silk presses, or event curls. Our vetted hair stylists bring professional heat tools and styling serums to your home.",
      actions: [
        { label: 'Book Hair Styling (₹899)', action: 'book-home', id: 's2' },
        { label: 'View Hair Category', action: 'home-category', id: 'Hair' }
      ]
    };
  }
  if (low.includes('nail') || low.includes('manicure') || low.includes('pedicure')) {
    return {
      reply: "Treat your hands with the **Classic Manicure & Gel** (50 min, ₹699). Includes gentle cuticle care, shape refinement, nourishing hand massage, and long-wear chip-free polish.",
      actions: [
        { label: 'Book Classic Manicure (₹699)', action: 'book-home', id: 's3' },
        { label: 'View Nails Category', action: 'home-category', id: 'Nails' }
      ]
    };
  }
  if (low.includes('makeup') || low.includes('bridal') || low.includes('wedding') || low.includes('party')) {
    return {
      reply: "For special celebrations, our **Occasion & Bridal Makeup** (90 min, ₹2,499) provides bespoke high-definition looks using luxury, non-comedogenic cosmetics matched to your undertones.",
      actions: [
        { label: 'Book Occasion Makeup (₹2,499)', action: 'book-home', id: 's4' },
        { label: 'Explore Complete Glow Ritual', action: 'book-home', id: 's8' }
      ]
    };
  }
  if (low.includes('massage') || low.includes('spa') || low.includes('relax')) {
    return {
      reply: "Unwind with our **Relax & Restore Massage** (60 min, ₹1,799). A soothing, rhythmic full-body ritual using warm aromatic botanical oils.",
      actions: [{ label: 'Book Relax Massage (₹1,799)', action: 'book-home', id: 's5' }]
    };
  }
  if (low.includes('wax') || low.includes('waxing')) {
    return {
      reply: "Our **Smooth Botanical Waxing** (40 min, ₹599) uses gentle, low-heat strip-less peel wax and soothing aloe post-treatment care.",
      actions: [{ label: 'Book Botanical Waxing (₹599)', action: 'book-home', id: 's6' }]
    };
  }
  if (low.includes('thread') || low.includes('brow')) {
    return {
      reply: "Define your arches with the **Brow & Threading Precision Edit** (25 min, ₹299). Clean mapping and threading for a crisp, natural frame.",
      actions: [{ label: 'Book Brow Threading (₹299)', action: 'book-home', id: 's7' }]
    };
  }
  if (low.includes('package') || low.includes('complete glow')) {
    return {
      reply: "The **Complete Glow Ritual** (150 min, ₹3,299) is our premier head-to-toe package: combines a botanical facial, classic manicure, and polished salon blowout in a single visit.",
      actions: [{ label: 'Book Complete Glow (₹3,299)', action: 'book-home', id: 's8' }]
    };
  }
  if (low.includes('how') || low.includes('safe') || low.includes('sterile') || low.includes('hygiene') || low.includes('work')) {
    return {
      reply: "Booking with GlamGo takes 60 seconds: 1) Pick your treatment with upfront pricing, 2) Select your verified specialist, 3) Choose date, time slot & address, 4) Specialist arrives with hospital-grade sanitized tools in sealed pouches.",
      actions: [
        { label: 'Browse Treatments', action: 'scroll', target: 'popular' },
        { label: 'Chat with Support on WhatsApp', url: conciergeWaUrl('Hi GlamGo! I have a question about at-home treatments.') }
      ]
    };
  }
  if (low.includes('whatsapp') || low.includes('contact') || low.includes('call') || low.includes('human') || low.includes('support')) {
    return {
      reply: "Our dedicated customer care team is available on WhatsApp daily from 8:00 AM to 9:00 PM for custom bridal bookings, urgent questions, or personalized requests.",
      actions: [{ label: 'Chat on WhatsApp ↗', url: conciergeWaUrl('Hello GlamGo! Connecting from AI chat for assistance.') }]
    };
  }
  return {
    reply: "I'm delighted to assist you with GlamGo! We offer certified at-home beauty treatments, local salon chair bookings, and clean beauty store products across " + (state.location || 'your area') + ". What service can I help you book today?",
    actions: [
      { label: 'The Signature Facial (₹1,499)', action: 'book-home', id: 's1' },
      { label: 'Hair Blowout & Styling (₹899)', action: 'book-home', id: 's2' },
      { label: 'Chat on WhatsApp', url: conciergeWaUrl('Hi GlamGo! I would like more information.') }
    ]
  };
}

async function handleAiUserMessage(query) {
  const q = String(query || '').trim();
  if (!q || state.aiChatBusy) return;
  const myToken = aiChatSessionToken;
  if (aiChatAbortController) {
    try { aiChatAbortController.abort(); } catch {}
  }
  aiChatAbortController = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (!state.aiChatMessages) state.aiChatMessages = [getAiWelcomeMessage()];
  const history = state.aiChatMessages
    .slice(-8)
    .map(m => ({ role: m.sender === 'user' ? 'user' : 'ai', text: String(m.text || '').slice(0, 600) }))
    .filter(m => m.text);
  state.aiChatMessages.push({
    sender: 'user',
    text: q,
    time: now
  });
  state.aiChatBusy = true;
  syncAiChatDom();

  let replyPayload;
  try {
    replyPayload = await apiConciergeChat({
      message: q,
      location: state.location || '',
      city: currentLocationCity(),
      audience: state.audience || 'women',
      experience: state.experience || 'home',
      history,
      signal: aiChatAbortController?.signal,
    });
  } catch (err) {
    if (myToken !== aiChatSessionToken || err?.name === 'AbortError') return;
    replyPayload = buildLocalAiReply(q);
  }

  // If user started a New Chat while AI was responding, ignore stale reply completely
  if (myToken !== aiChatSessionToken) return;

  state.aiChatBusy = false;
  state.aiChatMessages.push({
    sender: 'ai',
    text: replyPayload?.reply || "I'm here to help you book beauty treatments or connect on WhatsApp.",
    actions: Array.isArray(replyPayload?.actions) ? replyPayload.actions : [],
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });

  syncAiChatDom();
}

const offlineBannerHtml = () => state.isOffline
  ? '<div class="offline-status-banner" role="status"><span>You appear offline. Check your connection to load live prices and bookings.</span><button type="button" class="offline-retry-btn" data-action="retry-connection">Retry</button></div>'
  : '';

function renderStitchFilterDrawer() {
  if (!state.filterDrawerOpen) return '';
  const exp = state.filterDrawerDraft?.exp || (state.mobileTab === 'shop' ? 'shop' : (state.experience || 'home'));
  const liveFilters = getFiltersForExp(exp);
  const draft = state.filterDrawerDraft || liveFilters;
  const userCity = currentLocationCity();
  const isMen = isMenExperience();
  let opts = {};
  if (exp === 'home') {
    const cityServices = services.filter(s => isServiceAvailableInCity(s, userCity) && isVisibleInAudience(s));
    opts = {
      categories: isMen ? ['All','Hair','Skin','Spa','Packages','Beard'] : homeCategories.filter(c => c !== 'Beard'),
      countDraftMatches: d => getFilteredHomeServices(cityServices, d).length,
    };
  } else if (exp === 'salon') {
    const citySalons = salons
      .filter(s => String(s.city || normalizeCity(s.area) || '').toLowerCase() === userCity.toLowerCase() && isVisibleInAudience(s))
      .map(enrichSalonWithDistance);
    opts = {
      categories: isMen ? ['All','Hair','Skin','Spa','Beard'] : salonCategories.filter(c => c !== 'Beard'),
      hasDistances: citySalons.some(s => s.distanceKm != null),
      countDraftMatches: d => getFilteredSalons(citySalons, d).length,
    };
  } else {
    const audienceProducts = products.filter(isVisibleInAudience);
    const brands = ['All', ...Array.from(new Set(audienceProducts.map(p => p.brand).filter(Boolean))).sort()];
    opts = {
      categories: isMen ? shopCategories : shopCategories.filter(c => c !== 'Beard Care'),
      collections: shopCollections,
      brands,
      countDraftMatches: d => getFilteredShopProducts(audienceProducts, d).length,
    };
  }
  const draftMatches = opts.countDraftMatches ? opts.countDraftMatches(draft) : null;
  return '<div class="filter-drawer-backdrop" data-action="exp-filter-drawer-close"></div>' +
    '<div id="exp-filter-drawer" class="filter-drawer" role="dialog" aria-modal="true" aria-labelledby="filter-drawer-title">' +
      '<div class="filter-drawer-head">' +
        '<h3 id="filter-drawer-title">Filter &amp; sort</h3>' +
        '<button type="button" class="filter-drawer-close" data-action="exp-filter-drawer-close" aria-label="Close filters">' + icon('close', 20) + '</button>' +
      '</div>' +
      '<div class="filter-drawer-body">' + renderFilterFieldsHtml(exp, draft, opts, true) + '</div>' +
      '<div class="filter-drawer-footer">' +
        '<button type="button" class="btn btn-outline" data-action="exp-filter-drawer-reset" data-exp="' + exp + '">Reset</button>' +
        '<button type="button" class="btn btn-primary" data-action="exp-filter-drawer-apply" data-exp="' + exp + '">Apply' + (draftMatches !== null ? ' (' + draftMatches + ')' : '') + '</button>' +
      '</div>' +
    '</div>';
}

function renderStitchMobileLanding() {
  const userCity = currentLocationCity();
  const isMen = isMenExperience();
  const tab = state.mobileTab || 'home';
  const cityServicesAll = services.filter(s => isServiceAvailableInCity(s, userCity) && isVisibleInAudience(s));
  const filteredServices = getFilteredHomeServices(cityServicesAll);
  const cityPros = professionals.filter(p => isProAvailableInCity(p, userCity) && isVisibleInAudience(p));
  const citySalonsAll = salons
    .filter(s => String(s.city || normalizeCity(s.area) || '').toLowerCase() === userCity.toLowerCase() && isVisibleInAudience(s))
    .map(enrichSalonWithDistance);
  const filteredSalons = getFilteredSalons(citySalonsAll);
  const audienceProducts = products.filter(isVisibleInAudience);
  const filteredProducts = getFilteredShopProducts(audienceProducts);
  const isServiceableCity = userCity.toLowerCase() === 'bengaluru' || cityServicesAll.length > 0 || citySalonsAll.length > 0;

  if (tab === 'shop') {
    const cats = isMen ? shopCategories : shopCategories.filter(c => c !== 'Beard Care');
    return renderStitchBeautyStore({
      state,
      products: filteredProducts,
      categories: cats,
      loading: !products.length && state.catalogFeedsLoading.products,
      error: !products.length && state.catalogErrors.products,
      money,
      icon,
      esc,
    });
  }

  if (tab === 'explore') {
    const mode = state.experience === 'salon' ? 'salon' : 'home';
    const cats = mode === 'salon'
      ? (isMen ? ['All','Hair','Skin','Spa',...(citySalonsAll.some(s => Array.isArray(s.services) && s.services.includes('Beard')) ? ['Beard'] : [])] : salonCategories.filter(c => c !== 'Beard'))
      : (isMen ? ['All','Hair','Skin','Spa','Packages',...(cityServicesAll.some(s => s.category === 'Beard') ? ['Beard'] : [])] : homeCategories.filter(c => c !== 'Beard'));
    return renderStitchExplore({
      state,
      services: filteredServices,
      salons: filteredSalons,
      categories: cats,
      userCity,
      isServiceableCity: mode === 'home' ? (userCity.toLowerCase() === 'bengaluru' || cityServicesAll.length > 0) : isServiceableCity,
      loading: mode === 'salon' ? (!salons.length && state.catalogFeedsLoading.salons) : (!services.length && state.catalogFeedsLoading.services),
      error: mode === 'salon' ? (!salons.length && state.catalogErrors.salons) : (!services.length && state.catalogErrors.services),
      money,
      icon,
      esc,
    });
  }

  return renderStitchHomeFeed({
    state,
    services: filteredServices.length ? filteredServices : cityServicesAll,
    professionals: cityPros,
    salons: filteredSalons.length ? filteredSalons : citySalonsAll,
    products: filteredProducts.length ? filteredProducts : audienceProducts,
    userCity,
    isServiceableCity,
    money,
    icon,
    esc,
  });
}

let lockedScrollY = 0;
let lockedScrollView = null;
let isScrollLocked = false;
function setBodyScrollLock(locked) {
  const shouldLock = Boolean(locked);
  document.documentElement.classList.toggle('modal-open', shouldLock);
  document.body.classList.toggle('modal-open', shouldLock);
  if (shouldLock && !isScrollLocked) {
    lockedScrollY = window.scrollY || window.pageYOffset || 0;
    lockedScrollView = state.view;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${lockedScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    isScrollLocked = true;
  } else if (!shouldLock && isScrollLocked) {
    const sameView = lockedScrollView === state.view;
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.width = '';
    isScrollLocked = false;
    window.scrollTo({ top: sameView ? lockedScrollY : 0, left: 0, behavior: 'instant' });
  }
}

function render(){
  const customerTheme = ['landing','service-detail','salon-detail','product-detail','account','cart','checkout','order-success','tracking','booking-success'].includes(state.view);
  const menThemeActive = customerTheme && isMenExperience();
  const stitchMobile = isStitchMobileMode();
  document.body.classList.toggle('theme-men', menThemeActive);
  document.body.classList.toggle('st-mobile-shell', stitchMobile);
  document.body.classList.toggle('st-splash-active', stitchMobile && state.view === 'splash');
  document.body.classList.toggle('is-detail-view', ['service-detail', 'product-detail', 'salon-detail', 'checkout', 'cart'].includes(state.view));
  void syncNativeStatusBar(menThemeActive ? 'men' : 'women');
  if (state.modal !== 'location' && locationDraft) { locationDraft = null; locationLookupSeq++; locationSearchSeq++; clearTimeout(locationSearchTimer); }
  destroyActiveMaps();
  if(state.view === 'public'){
    app.innerHTML = offlineBannerHtml() + renderAppDownloadBanner(state.appBannerDismissed) +
      publicLanding({ signedIn: state.signedIn, experience: state.experience, menu: state.publicMenu, icon }) +
      renderAppDownloadModal({
        open: state.appDownloadModal,
        phone: state.appSharePhone,
        statusMsg: state.appShareStatus,
        errorMsg: state.appShareError,
        esc
      });
    setBodyScrollLock(Boolean(state.appDownloadModal));
    return;
  }
  if(state.view === 'splash' && stitchMobile){
    void syncNativeStatusBar('men');
    app.innerHTML = renderStitchSplash();
    setBodyScrollLock(false);
    return;
  }
  if(state.view === 'auth' || (!state.signedIn && PROTECTED_VIEWS.has(state.view))){
    if ((state.authMode || 'whatsapp') === 'whatsapp') ensureWaConfigLoaded();
    app.innerHTML = offlineBannerHtml() + (stitchMobile ? renderStitchAuth({ state, otpCooldown: getOtpCooldownSeconds(), icon, esc }) : auth());
    setBodyScrollLock(false);
    return;
  }
  if(state.view === 'onboarding'){
    app.innerHTML = offlineBannerHtml() + (stitchMobile ? renderStitchOnboarding({ state, icon, esc }) : onboarding());
    setBodyScrollLock(false);
    return;
  }
  if(state.view === 'partner'){
    const partnerMobileWrap = '<div class="st-shell st-shell-dash">' +
      partnerPage() + '</div>' + renderStitchBottomNav({ state, cartCount: countCart(), icon });
    app.innerHTML = offlineBannerHtml() + (stitchMobile ? partnerMobileWrap : partnerPage()) + modal();
    setBodyScrollLock(Boolean(state.modal || state.dashDrawerOpen));
    return;
  }
  if(state.view === 'admin'){
    if(state.user?.role !== 'admin'){
      toast('Unauthorized access. Administrator privileges required.');
      state.view = 'landing';
    } else {
      const adminMobileWrap = '<div class="st-shell st-shell-dash">' +
        adminPage() + '</div>' + renderStitchBottomNav({ state, cartCount: countCart(), icon });
      app.innerHTML = offlineBannerHtml() + (stitchMobile ? adminMobileWrap : adminPage()) + modal();
      setBodyScrollLock(Boolean(state.modal || state.dashDrawerOpen));
      return;
    }
  }
  const activeExp = state.experience || 'home';
  const appBannerHtml = renderAppDownloadBanner(state.appBannerDismissed);
  const appModalHtml = renderAppDownloadModal({
    open: state.appDownloadModal,
    phone: state.appSharePhone,
    statusMsg: state.appShareStatus,
    errorMsg: state.appShareError,
    esc
  });
  const demoNoticeHtml = isDemoCatalogue
    ? '<div class="demo-catalogue-notice" role="status">Local demo catalogue · Sample listings and prices · Bookings and checkout are disabled</div>'
    : hasLocalDemo
      ? '<div class="demo-catalogue-notice" role="status">Local preview · DEMO listings and prices are samples and cannot be booked or purchased</div>'
      : '';

  if (stitchMobile) {
    const cartCount = countCart();
    const userCity = currentLocationCity();
    let stitchContent = '';
    let showBottomNav = true;
    let showConciergeDock = false;

    if (state.view === 'landing') {
      stitchContent = renderStitchTopBar({ state, userCity, cartCount, isShopTab: state.mobileTab === 'shop', icon, esc }) + renderStitchMobileLanding();
      showConciergeDock = true;
    } else if (state.view === 'service-detail') {
      const svc = services.find(x => String(x.id) === String(state.selectedService));
      stitchContent = renderStitchServiceDetail({
        service: svc,
        state,
        userCity,
        reviewsHtml: svc ? listingReviewSection('service', svc.id) : '',
        money,
        icon,
        esc,
      });
      showBottomNav = false;
    } else if (state.view === 'salon-detail') {
      const rawSalon = salons.find(x => String(x.id) === String(state.selectedSalon));
      const enriched = rawSalon ? enrichSalonWithDistance(rawSalon) : null;
      const gallery = enriched ? getSalonGalleryImages(enriched) : [];
      const activeIdx = gallery.length ? (((Number(state.salonGalleryIndex) || 0) % gallery.length + gallery.length) % gallery.length) : 0;
      const menuServices = enriched && Array.isArray(enriched.menu_services) ? enriched.menu_services.filter(matchesAudience) : [];
      stitchContent = renderStitchSalonDetail({
        salon: enriched,
        gallery,
        activeIdx,
        menuServices,
        reviewsHtml: enriched ? listingReviewSection('salon', enriched.id) : '',
        money,
        icon,
        esc,
      });
      showBottomNav = false;
    } else if (state.view === 'product-detail') {
      const prod = products.find(x => String(x.id) === String(state.selectedProduct));
      const prodRev = prod && state.productReviews?.[prod.id];
      const reviewsHtml = !prodRev || prodRev.loading
        ? '<p style="margin:0">Loading customer reviews…</p>'
        : !prodRev.items?.length
          ? '<p style="margin:0">No customer reviews yet.</p>'
          : prodRev.items.map(r => '<div style="padding:8px 0;border-bottom:1px solid var(--st-hairline)"><strong>' + esc(r.user_name || 'Verified Buyer') + ' · ' + esc(r.rating) + '★</strong>' + (r.comment ? '<p style="margin:4px 0 0">' + esc(r.comment) + '</p>' : '') + '</div>').join('');
      const sellerName = prod?.seller_name || state.productOffers?.[prod?.id]?.offers?.[0]?.seller_name || '';
      stitchContent = renderStitchProductDetail({
        product: prod,
        state,
        userCity,
        discountPct: prod ? getDiscountPct(prod) : 0,
        sellerName,
        reviewsHtml,
        money,
        icon,
        esc,
      });
      showBottomNav = false;
    } else if (state.view === 'cart') {
      const entries = getCartEntries();
      const subtotal = entries.reduce((sum, e) => sum + e.lineTotal, 0);
      const shipping = entries.length ? (subtotal >= 1500 ? 0 : 100) : 0;
      const discount = Math.min(subtotal, Number(state.couponDiscount || 0));
      const total = Math.max(0, subtotal + shipping - discount);
      stitchContent = renderStitchCart({ entries, state, subtotal, shipping, discount, total, money, icon, esc });
      showBottomNav = false;
    } else if (state.view === 'checkout') {
      const entries = getCartEntries();
      const fp = getCartItemsFingerprint(entries);
      const resState = state.pendingReservation;
      const resData = (resState && resState.fingerprint === fp && resState.data) ? resState.data : null;
      const resError = (resState && resState.fingerprint === fp && resState.error) ? resState.error : null;
      const resLoading = Boolean(resState && resState.fingerprint === fp && resState.loading);
      const subtotal = resData ? Number(resData.total_subtotal) : entries.reduce((sum, e) => sum + e.lineTotal, 0);
      const shipping = resData && resData.total_shipping != null ? Number(resData.total_shipping) : (entries.length ? (subtotal >= 1500 ? 0 : 100) : 0);
      const discount = Math.min(subtotal, Number(state.couponDiscount || 0));
      const afterCoupon = Math.max(0, subtotal + shipping - discount);
      const walletDeduction = state.applyWalletCredit ? Math.min(afterCoupon, Number(state.walletCredits || 0)) : 0;
      const total = Math.max(0, afterCoupon - walletDeduction);
      stitchContent = renderStitchCheckout({ entries, state, subtotal, shipping, discount, walletDeduction, total, resError, resLoading, money, icon, esc });
      showBottomNav = false;
    } else if (state.view === 'booking-success') {
      stitchContent = renderStitchConfirmation({ kind: 'booking', record: state.bookings?.[0] || null, formatDate, money, icon, esc });
      showBottomNav = false;
    } else if (state.view === 'order-success') {
      stitchContent = renderStitchConfirmation({ kind: 'order', record: state.orders?.[0] || null, formatDate, money, icon, esc });
      showBottomNav = false;
    } else if (state.view === 'tracking') {
      const ord = (state.orders || []).find(o => String(o.id) === String(state.trackingId)) || state.orders?.[0] || null;
      stitchContent = renderStitchTracking({ order: ord, formatDate, money, esc });
    } else if (state.view === 'account') {
      const subHeader = (title) =>
        '<header class="st-subhead"><div class="st-subhead-left"><button type="button" class="st-back-circle" data-action="account-tab" data-id="Overview">←</button><h1>' + esc(title) + '</h1></div></header>';
      if (state.accountTab === 'Overview') {
        stitchContent = renderStitchTopBar({ state, userCity, cartCount, isShopTab: false, icon, esc }) + renderStitchProfileHub({ state, money, icon, esc });
      } else if (state.accountTab === 'My bookings' || state.accountTab === 'My orders') {
        stitchContent = renderStitchTopBar({ state, userCity, cartCount, isShopTab: false, icon, esc }) + renderStitchBookingsOverview({ state, formatDate, money, icon, esc });
      } else if (state.accountTab === 'Wishlist') {
        stitchContent = subHeader('Saved & Wishlist') + renderStitchWishlist({ state, services, salons, products, money, icon, esc });
      } else if (state.accountTab === 'Notifications') {
        stitchContent = subHeader('Notifications') + renderStitchNotifications({ state, icon, esc });
      } else if (state.accountTab === 'Saved addresses') {
        stitchContent = subHeader('Saved Addresses') + renderStitchAddresses({ state, icon, esc });
      } else if (state.accountTab === 'Coupons & rewards') {
        stitchContent = subHeader('Wallet & Rewards') + renderStitchWalletRewards({ state, money, icon, esc });
      } else {
        stitchContent = account();
      }
    } else {
      stitchContent = renderStitchTopBar({ state, userCity, cartCount, isShopTab: false, icon, esc }) + renderStitchMobileLanding();
    }

    app.innerHTML = offlineBannerHtml() + demoNoticeHtml + '<div class="st-shell">' + stitchContent + '</div>' + (showBottomNav ? renderStitchBottomNav({ state, cartCount, icon }) : '') + renderStitchFilterDrawer() + modal() + appModalHtml + (showConciergeDock ? floatingConciergeDock() : '') + aiChatDrawer();
    setBodyScrollLock(Boolean(state.modal || state.mobileMenu || state.dashDrawerOpen || state.filterDrawerOpen || state.appDownloadModal || state.aiChatOpen));
    if (state.modal === 'location') {
      void mountLocationPickerMap();
    }
    return;
  }

  let page = state.view==='landing' ? (activeExp==='home'?homePage():activeExp==='salon'?salonPage():shopPage()) : state.view==='service-detail'?serviceDetail():state.view==='salon-detail'?salonDetail():state.view==='product-detail'?productDetail():state.view==='account'?account():state.view==='cart'?cartPage():state.view==='checkout'?checkoutPage():state.view==='order-success'?orderSuccess():state.view==='tracking'?trackingPage():state.view==='booking-success'?bookingSuccess():state.view==='partner'?partnerPage():homePage();
  app.innerHTML = offlineBannerHtml() + appBannerHtml + demoNoticeHtml + header() + page + footer() + mobileNav() + modal() + appModalHtml + floatingConciergeDock() + aiChatDrawer();
  setBodyScrollLock(Boolean(state.modal || state.mobileMenu || state.dashDrawerOpen || state.filterDrawerOpen || state.appDownloadModal));
  if(state.modal === 'location'){
    void mountLocationPickerMap();
  }
}

function openBooking(type, itemId, serviceId = null, pro = null){
  if (isPreviewId(itemId) || isPreviewId(serviceId)) { toast('Demo listings are for preview only and cannot be booked.'); return; }
  if(!requireAuth({ type: 'booking', args: [type, itemId, serviceId, pro] }, 'Sign in to book an appointment')) return;
  const selectedService = serviceId || (type === 'home' ? itemId : null);
  state.pendingBooking = null;
  state.pendingBookingKey = null;
  state.bookingNotice = null;
  state.bookingBusy = false;
  state.booking = {
    type,
    itemId,
    serviceId: selectedService,
    professional: pro || 'Any available expert',
    date: (type === 'salon' && state.salonDate) ? state.salonDate : (dateOptions()[0]?.value || null),
    time: null,
    addons: [],
    step: selectedService ? 1 : 0
  };
  state.modal = 'booking';
  render();
}

let scrollLockUntil = 0;
const addedCartTimers = {};
async function action(el){
  const a = el.dataset.action, id = el.dataset.id;
  if (el.closest('.ai-chat-drawer, .st-ai-overlay') && !['toggle-ai-chat', 'ai-prompt', 'ai-chat-reset'].includes(a)) {
    state.aiChatOpen = false;
  }
  if ((a === 'buy-now' && isPreviewId(id)) || (a === 'checkout' && Object.keys(state.cart || {}).some(key => isPreviewId(parseCartKey(key).productId)))) { toast('Remove demo items before checking out with real products.'); return; }
  if(isDemoCatalogue && ['book-home','book-salon','book-pro','checkout','buy-now'].includes(a)){ toast('Demo listings are for preview only. Booking and checkout are unavailable.'); return; }
  if(a==='ai-chat-reset'){
    aiChatSessionToken += 1;
    if (aiChatAbortController) {
      try { aiChatAbortController.abort(); } catch {}
      aiChatAbortController = null;
    }
    state.aiChatBusy = false;
    state.aiChatMessages = null;
    state.aiChatDraft = '';
    const inputEl = document.getElementById('ai-chat-input');
    if (inputEl) inputEl.value = '';
    syncAiChatDom();
    document.getElementById('ai-chat-input')?.focus();
    return;
  }
  if(a==='toggle-ai-chat'){
    state.aiChatOpen = !state.aiChatOpen;
    render();
    if(state.aiChatOpen){
      setTimeout(()=>{
        document.getElementById('ai-chat-input')?.focus();
        const b = document.getElementById('ai-chat-body');
        if(b) b.scrollTop = b.scrollHeight;
      }, 50);
    }
    return;
  }
  if(a==='ai-prompt'){
    const p = el.dataset.prompt;
    if(p) handleAiUserMessage(p);
    return;
  }
  if(a==='dash-drawer-open'){
    state.dashDrawerOpen = true;
    render();
    setTimeout(() => {
      document.querySelector('#dash-sidebar-drawer .dash-drawer-close')?.focus() || document.querySelector('#dash-sidebar-drawer [data-sidebar-filter]')?.focus();
    }, 30);
    return;
  }
  if(a==='dash-drawer-close'){
    state.dashDrawerOpen = false;
    render();
    document.getElementById('dash-drawer-trigger')?.focus();
    return;
  }
  if(a==='public-home'){
    state.dashDrawerOpen=false; pendingAuthResume=null; state.publicMenu=false; state.experience='home'; state.view='landing'; state.activeNav='landing'; persist();
    if(!isNativeApp() && window.location.protocol !== 'file:') window.history.replaceState(null, '', '/');
    render(); window.scrollTo({top:0,behavior:'instant'});
  }
  else if(a==='public-menu'){ state.publicMenu=!state.publicMenu; render(); document.querySelector('.public-menu-toggle')?.focus(); }
  else if(a==='public-scroll'){
    const target=el.dataset.target;
    if(state.publicMenu){ state.publicMenu=false; render(); }
    document.getElementById(target)?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  else if(a==='public-category'){
    const exp=el.dataset.experience;
    if(exp==='home') state.homeCategory=id;
    if(exp==='salon') state.salonCategory=id;
    if(exp==='shop') { state.shopCategory=id; state.shopCollection='All'; state.shopBrand='All'; }
    setExperience(exp);
    const target=exp==='home'?'popular':exp==='salon'?'salons':'bestsellers';
    setTimeout(()=>document.getElementById(target)?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}),80);
  }
  else if(a==='public-partner'){
    state.publicMenu=false;
    state.partnerRole=['Professional','Salon Owner','Product Seller'].includes(id)?id:'Professional';
    state.partnerTab='Registration';
    if(!requireAuth({view:'partner',partnerRole:state.partnerRole,partnerTab:'Registration'}, 'Sign in to apply as a GlamGo partner')) return;
    navigate('partner'); loadPartnerData();
  }
  else if(a==='onboarding'){ stopWaPolling(); pendingAuthResume=null; state.view='onboarding'; render(); }
  else if(a==='guest-browse'){ stopWaPolling(); pendingAuthResume=null; state.mobileMenu=false; state.menu=false; state.experience=state.experience||'home'; state.view='landing'; render(); window.scrollTo({top:0,behavior:'instant'}); }
  else if(a==='landing'){ state.dashDrawerOpen=false; state.activeNav='landing'; navigate('landing'); }
  else if(a==='experience') setExperience(id);
  else if(a==='toggle-password'){
    const input = el.closest('.password-field')?.querySelector('input');
    if(!input) return;
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    el.innerHTML = icon(show ? 'eyeOff' : 'eye', 18);
    el.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    el.setAttribute('aria-pressed', show ? 'true' : 'false');
    return;
  }
  else if(a==='app-download-open'){
    state.appDownloadModal = true;
    state.appShareError = '';
    state.appShareStatus = '';
    render();
  }
  else if(a==='app-download-close'){
    state.appDownloadModal = false;
    render();
  }
  else if(a==='app-download-dismiss'){
    dismissAppBanner();
    state.appBannerDismissed = true;
    render();
  }
  else if(a==='app-store-click'){
    e?.preventDefault?.();
    if (id === 'iOS') {
      state.appShareError = '';
      state.appShareStatus = 'iOS TestFlight is coming soon. On iPhone right now: open glamgo-um5p.vercel.app in Safari → tap Share → Add to Home Screen.';
      toast('iPhone: Safari → Share → Add to Home Screen');
      render();
    } else {
      toast((id || 'GlamGo App') + ' download link ready — scan QR or tap Download for Android.');
    }
  }
  else if(a==='app-copy-link'){
    const url = 'https://glamgo-4c1a4.web.app/';
    state.appShareError = '';
    state.appShareStatus = 'Download link copied: ' + url;
    try {
      await navigator.clipboard.writeText(url);
      toast('App link copied to clipboard');
    } catch {
      toast('Share link: ' + url);
    }
    render();
  }
  else if(a==='audience-set'){
    if (!['women','men'].includes(id)) return;
    state.audience = id;
    if (id === 'men' && !['All','Hair','Skin','Spa','Packages','Beard'].includes(state.homeCategory)) state.homeCategory = 'All';
    if (id === 'men' && !['All','Hair','Skin','Spa','Beard'].includes(state.salonCategory)) state.salonCategory = 'All';
    if (id === 'women' && state.homeCategory === 'Beard') state.homeCategory = 'All';
    if (id === 'women' && state.salonCategory === 'Beard') state.salonCategory = 'All';
    if (id === 'women' && state.shopCategory === 'Beard Care') state.shopCategory = 'All';
    state.filterDrawerOpen = false; state.filterDrawerDraft = null;
    persist(); render();
    document.querySelector('.audience-choice[data-id="'+id+'"]')?.focus({ preventScroll: true });
  }
  else if(a==='admin-save-audience'){
    const kind = el.dataset.kind || 'service';
    const value = document.getElementById('catalog-audience-'+kind+'-'+id)?.value || document.getElementById('service-audience-'+id)?.value;
    try {
      await apiUpdateCatalogAudience(kind, id, value);
      toast('Audience updated to '+value);
      await loadAdminData();
    } catch(err){ toast(err.message || 'Could not save audience'); }
  }
  else if(a==='admin-delete-catalog'){
    const kind = el.dataset.kind || 'service';
    if(!confirm('Remove or deactivate this '+kind+' listing?')) return;
    try {
      const res = await apiDeleteCatalogItem(kind, id);
      toast('Listing '+ (res?.status || 'removed'));
      await loadAdminData();
    } catch(err){ toast(err.message || 'Could not remove listing'); }
  }
  else if(a==='admin-catalog-kind'){
    state.adminCatalogKind = id;
    render();
  }
  else if(a==='admin-booking-filter'){
    state.adminBookingFilter = id;
    render();
  }
  else if(a==='admin-order-filter'){
    state.adminOrderFilter = id;
    render();
  }
  else if(a==='admin-cancel-booking'){
    if(!confirm('Cancel booking #'+id+'? Customer will be notified.')) return;
    try {
      await apiAdminCancelBooking(id, 'Cancelled by GlamGo Admin');
      toast('Booking cancelled');
      await loadAdminData();
    } catch(err){ toast(err.message || 'Could not cancel booking'); }
  }
  else if(a==='cancel-order'){
    if(!confirm('Cancel order #'+id+'?')) return;
    try {
      await apiCancelOrder(id);
      const [freshOrders, rw] = await Promise.allSettled([apiGetMyOrders(), apiGetRewards()]);
      if (freshOrders.status === 'fulfilled') state.orders = freshOrders.value;
      if (rw.status === 'fulfilled' && rw.value) state.walletCredits = Number(rw.value.wallet_credits || 0);
      persist();
      render();
      toast('Order cancelled');
    } catch(err){ toast(err.message || 'Could not cancel order'); }
  }
  else if(a==='admin-cancel-order'){
    if(!confirm('Cancel order #'+id+'? Only placed/packed orders can be cancelled.')) return;
    try {
      await apiAdminCancelOrder(id, 'Cancelled by GlamGo Admin');
      toast('Order cancelled');
      await loadAdminData();
    } catch(err){ toast(err.message || 'Could not cancel order'); }
  }
  else if(a==='discover-goal'){
    const experience = el.dataset.experience;
    const category = el.dataset.category;
    if(experience === 'home' && homeCategories.includes(category)) state.homeCategory = category;
    if(experience === 'salon') { state.salonCategory = 'All'; state.salonDistanceFilter = 'all'; }
    if(experience === 'shop' && shopCategories.includes(category)){ state.shopCategory = category; state.shopCollection = 'All'; state.shopBrand = 'All'; }
    setExperience(experience);
    const target = experience === 'home' ? 'popular' : experience === 'salon' ? 'salons' : 'bestsellers';
    setTimeout(()=>document.getElementById(target)?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'}),80);
  }
  else if(a==='switch-toggle'){
    state.mobileMenu=!state.mobileMenu; state.menu=false;
    render();
    if(state.mobileMenu) document.querySelector('#mobile-menu-drawer .mobile-menu-close')?.focus();
    else document.getElementById('mobile-menu-trigger')?.focus();
  }
  else if(a==='mobile-toggle'){
    state.mobileMenu=!state.mobileMenu;
    state.filterDrawerOpen=false;
    render();
    if(state.mobileMenu) document.querySelector('#mobile-menu-drawer .mobile-menu-close')?.focus();
    else document.getElementById('mobile-menu-trigger')?.focus();
  }
  else if(a==='mobile-close'){
    state.mobileMenu=false;
    render();
    document.getElementById('mobile-menu-trigger')?.focus();
  }
  else if(a==='exp-filter-toggle'){
    const exp = el.dataset.exp || state.experience || 'shop';
    state.mobileMenu = false;
    if(window.innerWidth <= 950){
      state.filterDrawerDraft = { ...getFiltersForExp(exp) };
      state.filterDrawerOpen = true;
      render();
      document.querySelector('#exp-filter-drawer .filter-drawer-close')?.focus();
    } else {
      if(!state.filterOpen) state.filterOpen = { home: false, salon: false, shop: false };
      state.filterOpen[exp] = !state.filterOpen[exp];
      render();
      document.getElementById('exp-filter-trigger')?.focus();
    }
  }
  else if(a==='exp-filter-drawer-close'){
    state.filterDrawerOpen = false;
    state.filterDrawerDraft = null;
    render();
    document.getElementById('exp-filter-trigger')?.focus({ preventScroll: true });
  }
  else if(a==='exp-filter-drawer-reset'){
    const exp = el.dataset.exp || state.filterDrawerDraft?.exp || state.experience || 'shop';
    state.filterDrawerDraft = defaultFiltersForExp(exp);
    render();
    document.querySelector('#exp-filter-drawer [data-action="exp-filter-drawer-reset"]')?.focus();
  }
  else if(a==='exp-filter-drawer-apply'){
    const exp = el.dataset.exp || state.filterDrawerDraft?.exp || state.experience || 'shop';
    if(state.filterDrawerDraft){
      applyFiltersToExp(exp, state.filterDrawerDraft);
    }
    state.filterDrawerOpen = false;
    state.filterDrawerDraft = null;
    persist();
    render();
    document.getElementById('exp-filter-trigger')?.focus();
  }
  else if(a==='exp-clear-filter'){
    const exp = el.dataset.exp || state.experience || 'shop';
    const key = el.dataset.key;
    const cur = getFiltersForExp(exp);
    if(key === 'price'){ cur.minPrice = ''; cur.maxPrice = ''; }
    else if(key === 'sort') cur.sort = exp === 'salon' ? 'distance-asc' : 'featured';
    else if(key === 'availability') cur.availability = 'all';
    else if(key === 'distance') cur.distance = 'all';
    else if(key === 'category') cur.category = 'All';
    else if(key === 'collection') cur.collection = 'All';
    else if(key === 'brand') cur.brand = 'All';
    applyFiltersToExp(exp, cur);
    persist();
    render();
  }
  else if(a==='exp-reset-all'){
    const exp = el.dataset.exp || state.experience || 'shop';
    applyFiltersToExp(exp, defaultFiltersForExp(exp));
    persist();
    render();
  }
  else if(a==='quick-view'){
    state.quickViewProductId = id;
    ensureProductExtras(id);
    state.modal = 'quick-view';
    render();
  }
  else if(a==='quick-view-variant'){
    if(!state.quickSelectedVariants) state.quickSelectedVariants = {};
    if(state.quickViewProductId) state.quickSelectedVariants[state.quickViewProductId] = id;
    render();
  }
  else if(a==='quick-add-variant'){
    const prod = products.find(p => String(p.id) === String(id));
    if(!prod) return;
    const variant = el.dataset.variant || '';
    const chosenListingId = (variant && prod.variant_listings?.[variant]) || prod.default_listing_id || null;
    if(getStockInfo(prod, variant).soldOut || prod.in_stock === false || prod.soldOut === true) return;
    if(!state.quickSelectedVariants) state.quickSelectedVariants = {};
    state.quickSelectedVariants[id] = variant;
    const cartKey = makeCartKey(id, variant, chosenListingId);
    state.cart[cartKey] = (state.cart[cartKey] || 0) + 1;
    invalidateCheckoutState(true);
    if(variant){
      if(!state.cartVariants) state.cartVariants = {};
      state.cartVariants[id] = variant;
    }
    state.addedCartIds = { ...(state.addedCartIds || {}), [id]: true };
    clearTimeout(addedCartTimers[id]);
    addedCartTimers[id] = setTimeout(() => {
      if(state.addedCartIds?.[id]){
        delete state.addedCartIds[id];
        if(canSafelyBackgroundRender()) render();
      }
    }, 1500);
    persist();
    render();
    toast((variant ? variant + ' added' : 'Added') + ' to your beauty bag');
  }
  else if(a==='location' || a==='location-open'){ state.mobileMenu=false; state.menu=false; locationDraft={ label: state.location, city: state.locationCity || '', coords: state.userCoords, pending: false }; state.modal='location'; render(); }
  else if(a==='switch-to-bengaluru'){
    state.location='Indiranagar, Bengaluru';
    state.locationCity='Bengaluru';
    state.locationManuallySet=true;
    state.locationPrompted=true;
    state.userCoords=AREA_COORDS.indiranagar || AREA_COORDS.bengaluru;
    state.salonDistanceFilter='all';
    state.modal=null;
    persist();
    void loadCatalogFeeds();
    render();
    toast('Switched to Indiranagar, Bengaluru');
  }
  else if(a==='stitch-tab'){
    state.mobileMenu=false; state.menu=false; state.modal=null;
    if(id==='home'){
      state.mobileTab='home';
      state.view='landing';
      render();
      window.scrollTo({top:0,behavior:'instant'});
    } else if(id==='explore'){
      state.mobileTab='explore';
      if(state.experience==='shop') state.experience='home';
      state.view='landing';
      persist();
      render();
      window.scrollTo({top:0,behavior:'instant'});
    } else if(id==='shop'){
      state.mobileTab='shop';
      state.experience='shop';
      state.view='landing';
      persist();
      render();
      window.scrollTo({top:0,behavior:'instant'});
    } else if(id==='bookings'){
      if(!requireAuth({ view: 'account', accountTab: 'My bookings' }, 'Sign in to view your bookings and orders')) return;
      state.mobileTab='bookings';
      state.accountTab='My bookings';
      navigate('account');
    } else if(id==='profile'){
      if(!requireAuth({ view: 'account', accountTab: 'Overview' }, 'Sign in to view your GlamGo profile')) return;
      state.mobileTab='profile';
      state.accountTab='Overview';
      navigate('account');
    }
  }
  else if(a==='stitch-explore-mode'){
    state.mobileTab='explore';
    state.experience=(id==='salon'?'salon':'home');
    state.view='landing';
    persist();
    render();
    window.scrollTo({top:0,behavior:'instant'});
  }
  else if(a==='stitch-open-filters'){
    const exp = state.mobileTab === 'shop' ? 'shop' : (state.experience || 'home');
    state.mobileMenu = false;
    state.filterDrawerDraft = { ...getFiltersForExp(exp) };
    state.filterDrawerOpen = true;
    render();
    document.querySelector('#exp-filter-drawer .filter-drawer-close')?.focus();
  }
  else if(a==='stitch-splash-continue'){
    clearTimeout(stitchSplashTimer);
    state.view = 'onboarding';
    state.onboardingStep = 1;
    render();
    window.scrollTo({top:0,behavior:'instant'});
  }
  else if(a==='stitch-onboard-next'){
    state.onboardingStep = 2;
    render();
    window.scrollTo({top:0,behavior:'instant'});
  }
  else if(a==='stitch-onboard-back'){
    state.onboardingStep = 1;
    render();
    window.scrollTo({top:0,behavior:'instant'});
  }
  else if(a==='stitch-onboard-pref'){
    state.onboardingPref = id || 'women';
    state.audience = id === 'men' ? 'men' : 'women';
    persist();
    render();
  }
  else if(a==='stitch-pick-hood'){
    const hood = id || 'Indiranagar';
    state.location = hood + ', Bengaluru';
    state.locationCity = 'Bengaluru';
    state.userCoords = AREA_COORDS[hood.toLowerCase()] || AREA_COORDS.bengaluru;
    persist();
    void loadCatalogFeeds();
    render();
  }
  else if(a==='stitch-onboard-skip'){
    try { localStorage.setItem('glamgo-stitch-intro-seen', '1'); } catch {}
    state.mobileTab = 'home';
    state.view = 'landing';
    render();
    window.scrollTo({top:0,behavior:'instant'});
    setTimeout(maybePromptLocationOnce, 350);
  }
  else if(a==='stitch-onboard-finish'){
    try { localStorage.setItem('glamgo-stitch-intro-seen', '1'); } catch {}
    if (!state.signedIn) {
      state.authMode = 'whatsapp';
      state.authWaStage = 'request';
      state.view = 'auth';
    } else {
      state.mobileTab = 'home';
      state.view = 'landing';
    }
    render();
    window.scrollTo({top:0,behavior:'instant'});
    if (state.view === 'landing') setTimeout(maybePromptLocationOnce, 350);
  }
  else if(a==='stitch-replay-intro'){
    try { localStorage.removeItem('glamgo-stitch-intro-seen'); } catch {}
    state.view = 'splash';
    state.onboardingStep = 1;
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
    clearTimeout(stitchSplashTimer);
    stitchSplashTimer = setTimeout(() => {
      if (state.view === 'splash') {
        state.view = 'onboarding';
        state.onboardingStep = 1;
        render();
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    }, 1700);
  }
  else if(a==='stitch-pick-city'){
    const cityMap = {
      Bengaluru: { label: 'Indiranagar, Bengaluru', coords: AREA_COORDS.indiranagar || AREA_COORDS.bengaluru },
      Mumbai: { label: 'Bandra West, Mumbai', coords: AREA_COORDS['bandra west'] || AREA_COORDS.mumbai },
      Delhi: { label: 'Hauz Khas, Delhi', coords: AREA_COORDS['hauz khas'] || AREA_COORDS.delhi },
    };
    const picked = cityMap[id] || cityMap.Bengaluru;
    state.location = picked.label;
    state.locationCity = id || 'Bengaluru';
    state.locationManuallySet = true;
    state.locationPrompted = true;
    state.userCoords = picked.coords;
    persist();
    void loadCatalogFeeds();
    render();
  }
  else if(a==='home-cat'){ state.homeCategory=id||'All'; persist(); render(); }
  else if(a==='salon-cat'){ state.salonCategory=id||'All'; persist(); render(); }
  else if(a==='shop-cat'){ state.shopCategory=id||'All'; persist(); render(); }
  else if(a==='location-set'){
    if(state.modal === 'location' && locationDraft){
      locationLookupSeq++; locationSearchSeq++; clearTimeout(locationSearchTimer); hideLocationAutocomplete();
      Object.assign(locationDraft, { label: id, city: normalizeCity(id), coords: null, pending: false });
      const input = document.getElementById('location-search-input');
      if(input) input.value = id;
      const save = document.querySelector('#location-form button[type="submit"]');
      if(save) save.disabled = false;
      const pinCoords = resolveSalonCoords({ area: id }) || AREA_COORDS.bengaluru;
      if(activeLocationMap) activeLocationMap.setView(pinCoords, 13);
      if(activeLocationMarker) activeLocationMarker.setLatLng(pinCoords);
      return;
    }
    state.location=id;
    state.locationCity=normalizeCity(id);
    state.locationManuallySet=true;
    state.locationPrompted=true;
    state.userCoords=null;
    state.salonDistanceFilter='all';
    state.modal=null;
    persist();
    void loadCatalogFeeds();
    render();
    toast('Location updated to ' + normalizeCity(id));
  }
  else if(a==='location-pick'){
    if (!locationDraft) return;
    const label = el.dataset.label || '';
    const city = el.dataset.city || '';
    locationSearchSeq++; clearTimeout(locationSearchTimer);
    const lat = Number(el.dataset.lat), lng = Number(el.dataset.lng);
    locationLookupSeq++;
    Object.assign(locationDraft, { label, city: city ? normalizeCity(city) : '', coords: Number.isFinite(lat) && Number.isFinite(lng) ? [lat, lng] : null, pending: false });
    if(locationDraft.coords){
      activeLocationMap?.setView(locationDraft.coords, 14);
      activeLocationMarker?.setLatLng(locationDraft.coords);
    }
    const input = document.getElementById('location-search-input');
    if(input) input.value = label;
    const save = document.querySelector('#location-form button[type="submit"]');
    if(save) save.disabled = false;
    hideLocationAutocomplete();
  }
  else if(a==='map-locate'){
    if(!navigator.geolocation){ toast('Geolocation is not supported in this browser.'); return; }
    const draft = locationDraft;
    const request = ++locationLookupSeq;
    if (!draft) return;
    draft.pending = true;
    const save = document.querySelector('#location-form button[type="submit"]');
    if (save) save.disabled = true;
    toast('Finding your location...');
    navigator.geolocation.getCurrentPosition(
      pos => {
        if (draft !== locationDraft || request !== locationLookupSeq || state.modal !== 'location') return;
        const { latitude: lat, longitude: lng } = pos.coords;
        activeLocationMap?.setView([lat, lng], 14);
        activeLocationMarker?.setLatLng([lat, lng]);
        void selectLocationCoords(lat, lng);
      },
      err => {
        if (draft !== locationDraft || request !== locationLookupSeq || state.modal !== 'location') return;
        draft.pending = false;
        if (save) save.disabled = false;
        toast(err?.code === 1 ? 'Location blocked in browser settings — tap the map or type your area.' : 'Unable to fetch GPS right now — tap the map or type your area.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }
  else if(a==='live-location'){ requestLiveLocation({ silent: false }); }
  else if(a==='salon-sort'){ state.salonSort=id||'distance-asc'; render(); }
  else if(a==='salon-distance'){ state.salonDistanceFilter=id||'all'; render(); }
  else if(a==='checkout-toggle-credit'){ state.applyWalletCredit=!state.applyWalletCredit; invalidateCheckoutState(false); render(); }
  else if(a==='search-open'){ state.mobileMenu=false; state.menu=false; state.modal='search'; state.query=''; state.searchShowAll=false; render(); setTimeout(()=>document.getElementById('global-search')?.focus(),20); }
  else if(a==='search-quick'){
    state.query = id || '';
    state.searchShowAll = false;
    render();
    const input = document.getElementById('global-search');
    if(input){ input.focus(); const len = input.value.length; input.setSelectionRange(len, len); }
  }
  else if(a==='search-clear'){
    state.query = '';
    state.searchShowAll = false;
    render();
    document.getElementById('global-search')?.focus();
  }
  else if(a==='search-view-all'){
    state.searchShowAll = true;
    render();
  }
  else if(a==='search-result'){
    state.modal=null;
    if(el.dataset.type==='Salon'){ state.experience='salon'; state.selectedSalon=id; state.salonGalleryIndex=0; navigate('salon-detail'); ensureListingReviews('salon',id); }
    else if(el.dataset.type==='Product'){ state.experience='shop'; state.selectedProduct=id; state.productVariant=null; state.pdpTab='details'; navigate('product-detail'); ensureProductExtras(id); }
    else { state.experience='home'; state.selectedService=id; navigate('service-detail'); ensureListingReviews('service',id); }
    persist();
  }
  else if(a==='scroll'){
    const target = el.dataset.target;
    state.activeNav = target || 'landing';
    scrollLockUntil = Date.now() + 700;
    if(state.view!=='landing'){
      navigate('landing');
      setTimeout(()=>document.getElementById(target)?.scrollIntoView({behavior:'smooth'}),80);
    } else {
      syncSubnavActive();
      document.getElementById(target)?.scrollIntoView({behavior:'smooth'});
    }
  }
  else if(a==='shop-all'){
    state.modal=null;
    state.experience='shop';
    applyFiltersToExp('shop', defaultFiltersForExp('shop'));
    state.activeNav='landing';
    scrollLockUntil = Date.now() + 700;
    persist();
    if(state.view!=='landing') navigate('landing'); else render();
    window.scrollTo({top:0,behavior:'smooth'});
  }
  else if(a==='explore-bestsellers'){
    state.experience='shop';
    applyFiltersToExp('shop', { ...defaultFiltersForExp('shop'), collection: 'BESTSELLER' });
    state.activeNav='bestsellers';
    scrollLockUntil = Date.now() + 800;
    persist();
    navigate('landing');
    setTimeout(()=>document.getElementById('bestsellers')?.scrollIntoView({behavior:'smooth'}),80);
  }
  else if(a==='home-category'){
    const fromShelf = Boolean(el.closest('#popular'));
    state.homeCategory=id; state.activeNav='popular'; state.view='landing'; render();
    if(!fromShelf) document.getElementById('popular')?.scrollIntoView({behavior:'smooth'});
  }
  else if(a==='salon-category'){
    const fromShelf = Boolean(el.closest('#salons'));
    state.salonCategory=id; state.activeNav='salons'; state.view='landing'; render();
    if(!fromShelf) document.getElementById('salons')?.scrollIntoView({behavior:'smooth'});
  }
  else if(a==='shop-category'){
    const fromShelf = Boolean(el.closest('#bestsellers'));
    const wasLanding = state.view === 'landing';
    state.experience='shop';
    state.shopCategory=id || 'All';
    state.activeNav = el.closest('#shop-categories') ? 'categories' : 'bestsellers';
    scrollLockUntil = Date.now() + 700;
    persist();
    if(!wasLanding) navigate('landing'); else render();
    if(!fromShelf || !wasLanding) setTimeout(()=>document.getElementById('bestsellers')?.scrollIntoView({behavior:'smooth'}),80);
  }
  else if(a==='shop-collection'){
    const col = el.dataset.collection || id || 'All';
    const fromSubnav = Boolean(el.closest('.subnav'));
    state.experience='shop';
    state.shopCollection = (!fromSubnav && state.shopCollection === col && col !== 'All') ? 'All' : col;
    state.activeNav = state.shopCollection === 'NEW' ? 'new-arrivals' : 'bestsellers';
    scrollLockUntil = Date.now() + 700;
    persist();
    if(state.view!=='landing') navigate('landing'); else render();
    if(fromSubnav || el.dataset.target) setTimeout(()=>document.getElementById(el.dataset.target||'bestsellers')?.scrollIntoView({behavior:'smooth'}),80);
  }
  else if(a==='shop-brand'){
    state.experience='shop';
    const nextBrand = (!el.classList.contains('pdp-brand-link') && state.shopBrand === id && id !== 'All') ? 'All' : (id || 'All');
    state.shopBrand = nextBrand;
    state.activeNav = 'bestsellers';
    scrollLockUntil = Date.now() + 700;
    persist();
    if(state.view!=='landing') navigate('landing'); else render();
    setTimeout(()=>document.getElementById('bestsellers')?.scrollIntoView({behavior:'smooth'}),80);
  }
  else if(a==='shop-sort-reset'){
    state.shopSort='featured';
    render();
  }
  else if(a==='shop-reset'){
    applyFiltersToExp('shop', defaultFiltersForExp('shop'));
    state.activeNav='bestsellers';
    scrollLockUntil = Date.now() + 700;
    persist();
    render();
    document.getElementById('bestsellers')?.scrollIntoView({behavior:'smooth'});
  }
  else if(a==='book-home') openBooking('home',id);
  else if(a==='book-pro') openBooking('home',null,null,professionals.find(p=>String(p.id)===String(id))?.name);
  else if(a==='service-detail'){ state.selectedService=id; navigate('service-detail'); ensureListingReviews('service',id); }
  else if(a==='salon-detail'){ state.selectedSalon=id; state.salonGalleryIndex=0; navigate('salon-detail'); ensureListingReviews('salon',id); }
  else if(a==='salon-gallery-prev'){
    const rawSalon = salons.find(x => String(x.id) === String(state.selectedSalon));
    const len = getSalonGalleryImages(rawSalon).length;
    state.salonGalleryIndex = ((Number(state.salonGalleryIndex) || 0) - 1 + len) % len;
    render();
  }
  else if(a==='salon-gallery-next'){
    const rawSalon = salons.find(x => String(x.id) === String(state.selectedSalon));
    const len = getSalonGalleryImages(rawSalon).length;
    state.salonGalleryIndex = ((Number(state.salonGalleryIndex) || 0) + 1) % len;
    render();
  }
  else if(a==='salon-gallery-dot'){
    state.salonGalleryIndex = Number(id) || 0;
    render();
  }
  else if(a==='book-salon'){
    const salonObj = salons.find(x => String(x.id) === String(id));
    const explicitId = el.dataset.serviceId || null;
    const catSvcId = el.dataset.service
      ? ((salonObj?.menu_services || []).find(s => s.category === el.dataset.service)?.id || services.find(s => s.category === el.dataset.service)?.id)
      : null;
    openBooking('salon', id, explicitId || catSvcId);
  }
  else if(a==='salon-date'){ state.mobileMenu=false; state.menu=false; state.modal='date'; render(); }
  else if(a==='date-set'){ state.salonDate=id; state.modal=null; render(); toast('Visit date selected'); }
  else if(a==='product-detail'){
    state.selectedProduct=id;
    state.productVariant=null;
    state.pdpTab='details';
    navigate('product-detail');
    ensureProductExtras(id);
  }
  else if(a==='variant'){ state.productVariant=id; render(); }
  else if(a==='pdp-tab'){ state.pdpTab=id||'details'; if(state.pdpTab==='reviews'&&state.selectedProduct) ensureProductExtras(state.selectedProduct); render(); }
  else if(a==='pdp-reviews-jump'){
    state.pdpTab='reviews';
    if(state.selectedProduct) ensureProductExtras(state.selectedProduct);
    render();
    setTimeout(()=>document.getElementById('pdp-tab-panel')?.scrollIntoView({behavior:'smooth',block:'nearest'}),50);
  }
  else if(a==='apply-pdp-coupon'){
    state.coupon = el.dataset.code || 'GLAM10';
    persist();
    render();
    toast('Code GLAM10 saved for checkout');
  }
  else if(a==='wish'){
    state.wishlist = state.wishlist.includes(id) ? state.wishlist.filter(x=>x!==id) : [...state.wishlist,id];
    persist();
    render();
    toast(state.wishlist.includes(id)?'Saved to your wishlist':'Removed from wishlist');
  }
  else if(a==='retry-catalog'){
    await loadCatalogFeeds();
    render();
    return;
  }
  else if(a==='retry-connection'){
    state.isOffline = typeof navigator !== 'undefined' ? navigator.onLine === false : false;
    if (state.isOffline) {
      toast('Still offline — check Wi-Fi or mobile data.');
    } else {
      toast('Connection restored — refreshing live catalog…');
      await loadCatalogFeeds();
    }
    render();
    return;
  }
  else if(a==='add-cart'){
    const prod = products.find(p => p.id === id);
    if(!prod) return;
    const chosenVariant = el.dataset.variant || (state.selectedProduct === id && state.productVariant) || prod?.variants?.[0] || '';
    const chosenListingId = el.dataset.listing ? Number(el.dataset.listing) : ((chosenVariant && prod.variant_listings?.[chosenVariant]) || prod.default_listing_id || null);
    if(getStockInfo(prod, chosenVariant).soldOut || prod.in_stock === false || prod.soldOut === true) return;
    const cartKey = makeCartKey(id, chosenVariant, chosenListingId);
    state.cart[cartKey] = (state.cart[cartKey] || 0) + 1;
    invalidateCheckoutState(true);
    if(chosenVariant){
      if(!state.cartVariants) state.cartVariants = {};
      state.cartVariants[id] = chosenVariant;
    }
    state.addedCartIds = { ...(state.addedCartIds || {}), [id]: true };
    clearTimeout(addedCartTimers[id]);
    addedCartTimers[id] = setTimeout(() => {
      if(state.addedCartIds?.[id]){
        delete state.addedCartIds[id];
        document.querySelectorAll('.add-bag-btn[data-id="'+id+'"]').forEach(btn => {
          btn.classList.remove('added');
          btn.textContent = 'Add to Bag';
        });
      }
    }, 1500);
    persist();
    render();
    toast('Added to your beauty bag');
  }
  else if(a==='buy-now'){
    const prod = products.find(p => p.id === id);
    if(!prod) return;
    const chosenVariant = el.dataset.variant || (state.selectedProduct === id && state.productVariant) || prod?.variants?.[0] || '';
    const chosenListingId = el.dataset.listing ? Number(el.dataset.listing) : ((chosenVariant && prod.variant_listings?.[chosenVariant]) || prod.default_listing_id || null);
    if(getStockInfo(prod, chosenVariant).soldOut || prod.in_stock === false || prod.soldOut === true) return;
    const cartKey = makeCartKey(id, chosenVariant, chosenListingId);
    state.cart[cartKey] = (state.cart[cartKey] || 0) + 1;
    invalidateCheckoutState(true);
    if(chosenVariant){
      if(!state.cartVariants) state.cartVariants = {};
      state.cartVariants[id] = chosenVariant;
    }
    persist();
    if(!requireAuth({ view: 'checkout' }, 'Sign in to proceed to checkout')) return;
    navigate('checkout');
    ensureCheckoutReservation();
  }
  else if(a==='cart') navigate('cart');
  else if(a==='cart-remove'){
    delete state.cart[id];
    const parsedRm = parseCartKey(id);
    if(state.cartVariants) delete state.cartVariants[parsedRm.productId];
    invalidateCheckoutState(true);
    persist();
    render();
  }
  else if(a==='cart-remove-unavailable'){
    Object.keys(state.cart || {}).forEach(key => {
      if (Number(state.cart[key]) > 0 && !products.some(p => String(p.id) === parseCartKey(key).productId)) {
        delete state.cart[key];
      }
    });
    invalidateCheckoutState(true);
    persist();
    render();
    toast('Unavailable items removed');
  }
  else if(a==='coupon-remove'){
    state.coupon = '';
    state.couponDiscount = 0;
    invalidateCheckoutState(false);
    persist();
    render();
    toast('Coupon removed');
  }
  else if(a==='cart-qty'){
    state.cart[id] = Math.max(0,(state.cart[id]||0)+Number(el.dataset.delta));
    if(!state.cart[id]){
      delete state.cart[id];
      const parsedQty = parseCartKey(id);
      if(state.cartVariants) delete state.cartVariants[parsedQty.productId];
    }
    invalidateCheckoutState(true);
    persist();
    render();
  }
  else if(a==='checkout'){
    if (Object.keys(state.cart || {}).some(key => Number(state.cart[key]) > 0 && !products.some(p => String(p.id) === parseCartKey(key).productId))) { toast('Remove unavailable items before checkout.'); return; }
    if(!requireAuth({ view: 'checkout' }, 'Sign in to proceed to checkout')) return;
    navigate('checkout');
    ensureCheckoutReservation();
  }
  else if(a==='payment'){ state.checkoutPayment=id; state.paymentNotice=null; render(); }
  else if(a==='place-order'){
    if(state.checkoutBusy) return;
    if (state.catalogFeedsLoading.products || state.catalogErrors.products || Object.keys(state.cart || {}).some(key => Number(state.cart[key]) > 0 && !products.some(p => String(p.id) === parseCartKey(key).productId))) { toast('Review your bag before checkout.'); navigate('cart'); return; }
    if(!requireAuth({ view: 'checkout' }, 'Sign in to place your order')) return;
    if(!state.addresses.length){
      state.modal='address';
      render();
      toast('Add a delivery address first');
      return;
    }
    const selIdx = Number(document.getElementById('checkout-address')?.value ?? state.selectedCheckoutAddressIdx ?? 0);
    state.selectedCheckoutAddressIdx = selIdx;
    const addr = state.addresses[selIdx] || state.addresses[0];
    const entries = getCartEntries();
    if(!entries.length){
      toast('Your bag is empty or catalog data is unavailable.');
      return;
    }
    const activeFp = getCartItemsFingerprint(entries);
    if (state.pendingReservation?.fingerprint === activeFp && state.pendingReservation?.error) {
      toast(state.pendingReservation.error);
      return;
    }
    const isCod = state.checkoutPayment === 'Cash on delivery';
    const itemsFingerprint = entries.map(e => ({ k: e.key, q: e.qty })).sort((a, b) => a.k.localeCompare(b.k));
    const fingerprint = JSON.stringify({
      items: itemsFingerprint,
      coupon: state.coupon || '',
      wallet: Boolean(state.applyWalletCredit),
      addr: (addr.label || '') + '|' + (addr.text || ''),
      mode: isCod ? 'cod' : 'online'
    });
    state.checkoutBusy = true;
    state.paymentNotice = null;
    render();
    try {
      let order;
      if (state.pendingCheckoutOrder && state.pendingCheckoutOrder.fingerprint === fingerprint && state.pendingCheckoutOrder.order?.status !== 'cancelled') {
        order = state.pendingCheckoutOrder.order;
      } else {
        const resData = await ensureCheckoutReservation();
        if (!resData || !resData.reservation_token) {
          state.paymentNotice = {
            type: 'error',
            title: 'Inventory reservation failed',
            message: (state.pendingReservation?.error || 'Could not reserve selected items from seller inventory.') + ' Your bag selection is preserved.'
          };
          toast(state.pendingReservation?.error || 'Could not reserve stock');
          return;
        }
        if (!state.pendingCheckoutKey || state.pendingCheckoutOrder?.fingerprint !== fingerprint) {
          state.pendingCheckoutKey = 'ord-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
          state.pendingPaymentKey = 'pay-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
        }
        order = await apiMultiVendorCheckout({
          reservation_token: resData.reservation_token,
          address_label: addr.label,
          address_text: addr.text,
          payment_method: state.checkoutPayment,
          coupon_code: state.coupon || null,
          idempotency_key: state.pendingCheckoutKey,
          apply_wallet_credit: Boolean(state.applyWalletCredit)
        });
        state.pendingCheckoutOrder = { fingerprint, order };
        if (Number(order?.wallet_credit_applied || 0) > 0) {
          state.walletCredits = Math.max(0, Number(state.walletCredits || 0) - Number(order.wallet_credit_applied));
        }
      }

      if (isCod || order.payment_status === 'completed' || Number(order.total) <= 0) {
        try {
          const freshOrders = await apiGetMyOrders();
          state.orders = freshOrders;
        } catch {
          if (!state.orders.some(o => o.id === order.id)) state.orders.unshift(order);
        }
        state.notifications.unshift({
          type: 'order',
          text: isCod
            ? `Your order ${order.id} is confirmed (Cash on Delivery).`
            : `Your order ${order.id} is confirmed with GlamGo Wallet Credits.`
        });
        state.cart = {};
        state.cartVariants = {};
        state.coupon = '';
        state.couponDiscount = 0;
        state.applyWalletCredit = false;
        invalidateCheckoutState(true);
        persist();
        navigate('order-success');
        return;
      }

      if (!state.pendingPaymentKey) {
        state.pendingPaymentKey = 'pay-' + order.id + '-' + Date.now();
      }
      const payOrder = await apiCreatePaymentOrder(order.total, order.id, null, state.pendingPaymentKey);
      const completeCheckoutWithResponse = async response => {
        try {
          const verifyRes = await apiVerifyPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            order_id: order.id
          });
          if (verifyRes?.payment_status === 'refunded_oos' || verifyRes?.payment_status === 'refund_pending_oos' || verifyRes?.success === false) {
            state.paymentNotice = {
              type: 'error',
              title: 'Stock sold out after hold expired',
              message: verifyRes.message || 'An automatic full refund has been initiated. Please review your bag before retrying.'
            };
            state.pendingCheckoutOrder = null;
            state.pendingReservation = null;
            state.checkoutBusy = false;
            persist();
            render();
            toast('Order out of stock; full refund initiated.');
            return;
          }
          try {
            const freshOrders = await apiGetMyOrders();
            state.orders = freshOrders;
          } catch {
            const paidOrder = { ...order, payment_status: 'completed', razorpay_order_id: payOrder.razorpay_order_id };
            if (!state.orders.some(o => o.id === order.id)) state.orders.unshift(paidOrder);
          }
          state.notifications.unshift({ type: 'order', text: `Your order ${order.id} is confirmed & paid.` });
          void apiSendTelemetryEvent({ event_name: 'order_completed', screen: 'checkout', metadata: { order_id: order.id, method: 'online' } });
          state.cart = {};
          state.cartVariants = {};
          state.coupon = '';
          state.couponDiscount = 0;
          state.applyWalletCredit = false;
          invalidateCheckoutState(true);
          state.checkoutBusy = false;
          persist();
          navigate('order-success');
          toast('Payment verified and order confirmed!');
        } catch (verifyErr) {
          state.paymentNotice = {
            type: 'error',
            title: 'Payment verification failed',
            message: (verifyErr.message || 'We could not verify your payment with the gateway.') + ' Your bag remains saved — retry payment or contact support with order #' + order.id + '.'
          };
          state.checkoutBusy = false;
          persist();
          render();
          toast(verifyErr.message || 'Payment verification failed');
        }
      };

      if (supportsNativeRazorpay()) {
        nativePaymentInFlight = true;
        try {
          const nativeRes = await openNativeRazorpayCheckout({
            key: payOrder.key_id || import.meta.env?.VITE_RAZORPAY_KEY_ID,
            amountPaise: payOrder.amount_paise ?? Math.round(payOrder.amount * 100),
            currency: payOrder.currency || 'INR',
            name: 'GlamGo Luxury Beauty',
            description: `Order #${order.id}`,
            orderId: payOrder.razorpay_order_id || payOrder.order_id,
            prefill: {
              name: state.user?.name || '',
              email: state.user?.email || '',
              contact: state.user?.phone || ''
            },
            themeColor: '#1E1C1A'
          });
          await completeCheckoutWithResponse(nativeRes);
        } catch (nativeErr) {
          state.paymentNotice = {
            type: nativeErr?.cancelled ? 'warn' : 'error',
            title: nativeErr?.cancelled ? 'Payment cancelled' : 'Payment failed',
            message: nativeErr?.cancelled
              ? 'You closed the payment window before completing payment. Your bag is preserved — click Retry payment whenever you are ready.'
              : ((nativeErr?.message || 'Payment was declined or interrupted.') + ' Your bag is still saved — please retry or choose another payment method.')
          };
          state.checkoutBusy = false;
          persist();
          render();
          toast(nativeErr?.cancelled ? 'Payment cancelled. Your bag is saved.' : 'Payment failed. Please retry.');
        } finally {
          nativePaymentInFlight = false;
        }
        return;
      }

      const rzpReady = await ensureRazorpayLoaded();
      if (!rzpReady || typeof window.Razorpay !== 'function') {
        state.paymentNotice = {
          type: 'error',
          title: 'Payment window unavailable',
          message: 'The payment script did not load. Please check your connection and retry payment, or switch to Cash on delivery. Your bag has been preserved.'
        };
        toast('Payment gateway script unavailable. Your bag is saved.');
        render();
        return;
      }

      let terminalOutcome = false;
      const rzp = new window.Razorpay({
        key: payOrder.key_id || import.meta.env?.VITE_RAZORPAY_KEY_ID,
        amount: payOrder.amount_paise ?? Math.round(payOrder.amount * 100),
        currency: payOrder.currency || 'INR',
        name: 'GlamGo Luxury Beauty',
        description: `Order #${order.id}`,
        order_id: payOrder.razorpay_order_id || payOrder.order_id,
        prefill: {
          name: state.user?.name || '',
          email: state.user?.email || '',
          contact: state.user?.phone || ''
        },
        theme: { color: '#1E1C1A' },
        handler: async function (response) {
          terminalOutcome = true;
          await completeCheckoutWithResponse(response);
        },
        modal: {
          ondismiss: function() {
            if (terminalOutcome) return;
            state.paymentNotice = {
              type: 'warn',
              title: 'Payment cancelled',
              message: 'You closed the payment window before completing payment. Your bag is preserved — click Retry payment whenever you are ready.'
            };
            state.checkoutBusy = false;
            persist();
            render();
            toast('Payment cancelled. Your bag is saved.');
          }
        }
      });
      if (typeof rzp.on === 'function') {
        rzp.on('payment.failed', function (failureResp) {
          terminalOutcome = true;
          const desc = failureResp?.error?.description || 'Payment was declined or interrupted.';
          state.paymentNotice = {
            type: 'error',
            title: 'Payment failed',
            message: desc + ' Your bag is still saved — please retry or choose another payment method.'
          };
          state.checkoutBusy = false;
          persist();
          render();
          toast('Payment failed. Please retry.');
        });
      }
      rzp.open();
    } catch (err) {
      state.paymentNotice = {
        type: 'error',
        title: 'Unable to complete checkout',
        message: (err.message || 'Payment initiation failed.') + ' Your bag has been preserved — please try again.'
      };
      toast(err.message || 'Unable to start payment');
      render();
    } finally {
      state.checkoutBusy = false;
      render();
    }
  }
  else if(a==='tracking'){ state.trackingId=id; navigate('tracking'); }
  else if(a==='return-request'){
    const suborderId = el.dataset.suborder;
    const itemId = parseInt(el.dataset.item, 10);
    const maxQty = parseInt(el.dataset.qty || '1', 10) || 1;
    let retQty = 1;
    if (maxQty > 1) {
      const qStr = prompt(`How many units are you returning? (1 to ${maxQty})`, String(maxQty));
      if (qStr === null) return;
      const parsedQty = parseInt(qStr, 10);
      if (!parsedQty || parsedQty < 1 || parsedQty > maxQty) {
        toast(`Please enter a valid quantity between 1 and ${maxQty}`);
        return;
      }
      retQty = parsedQty;
    }
    const reason = prompt('Please specify reason for return (e.g. Damaged in transit, Defective formula, Wrong shade, Unopened return):');
    if(!reason || !reason.trim()) return;
    const explanation = prompt('Additional details / notes for the seller (optional):') || '';
    try {
      await apiSubmitReturnRequest(suborderId, itemId, reason.trim(), explanation.trim(), '', retQty);
      toast('Return request submitted to the merchant for inspection & refund.');
      const myOrders = await apiGetMyOrders();
      state.orders = myOrders;
      persist();
      render();
    } catch(err) {
      toast(err.message || 'Failed to submit return request');
    }
  }
  else if(a==='account' || a==='account-bookings' || a==='orders' || a==='wishlist' || a==='support'){
    state.mobileMenu=false; state.menu=false;
    if(a==='support' && !state.signedIn){
      state.modal = 'support';
      render();
      return;
    }
    const tabMap = { account: 'Overview', 'account-bookings': 'My bookings', orders: 'My orders', wishlist: 'Wishlist', support: 'Customer support' };
    const targetTab = tabMap[a];
    if(!requireAuth({ view: 'account', accountTab: targetTab }, 'Sign in to access your account')) return;
    state.accountTab = targetTab;
    navigate('account');
  }
  else if(a==='account-tab'){ state.dashDrawerOpen=false; state.accountTab=id; render(); window.scrollTo({top:0,behavior:'instant'}); }
  else if(a==='booking-cancel'){
    if(!requireAuth({ view: 'account', accountTab: 'My bookings' }, 'Sign in to manage bookings')) return;
    if(confirm('Are you sure you wish to cancel this appointment?')){
      try {
        const updated = await apiUpdateBookingStatus(id, 'cancelled');
        const idx = state.bookings.findIndex(b => b.id === id);
        if(idx !== -1) state.bookings[idx] = updated;
        persist();
        render();
        toast('Appointment cancelled');
      } catch (err) {
        toast('Failed to cancel appointment: ' + (err.message || 'Server error'));
      }
    }
  }
  else if(a==='notifications'){ state.mobileMenu=false; state.menu=false; state.modal='notifications'; render(); }
  else if(a==='notifications-mark-all'){
    state.notifications = state.notifications.map(n => ({ ...n, is_read: true }));
    render();
    try { await apiMarkAllNotificationsRead(); toast('All notifications marked as read'); } catch { toast('Could not update notifications'); }
  }
  else if(a==='address-add'){ state.modal='address'; render(); }
  else if(a==='address-delete'){
    const addrObj = state.addresses[Number(id)];
    if(addrObj?.id){
      try {
        await apiDeleteAddress(addrObj.id);
        state.addresses.splice(Number(id),1);
        persist();
        render();
        toast('Address removed');
      } catch (err) {
        toast('Failed to remove address: ' + (err.message || 'Server error'));
      }
    } else {
      state.addresses.splice(Number(id),1);
      persist();
      render();
      toast('Address removed');
    }
  }
  else if(a==='logout'){
    state.dashDrawerOpen = false;
    partnerLoadSequence++;
    adminLoadSequence++;
    for (const key of ['partnerDrafts','partnerProServices','partnerProBookings','partnerSalonStaff','partnerSalonBookings','partnerSellerProducts','partnerSellerOrders','partnerSellerListings','partnerSellerSuborders','partnerSellerReturns','partnerServiceCatalog','partnerProductCatalog','adminUsers','adminDrafts','adminAuditLogs','adminBookings','adminOrders','adminServices','adminProducts']) state[key] = [];
    for (const key of ['partnerOverview','partnerFinancials','partnerProProfile','partnerSalonProfile','partnerSellerMVFinancials','adminStats']) state[key] = null;
    state.partnerDataReady = false;
    state.partnerAvailabilityReady = false;
    state.partnerDataError = '';
    state.proVerifiedArrival = {};
    state.adminDataError = '';
    state.adminDataLoaded = false;
    state.availability = [];
    tokenStorage.remove();
    tokenStorage.removeRefresh();
    pendingAuthResume = null;
    state.signedIn = false;
    state.view = 'auth';
    persist();
    render();
    toast('Signed out');
  }
  else if(a==='auth-toggle'){ stopWaPolling(); state.authMode=state.authMode==='signin'?'signup':'signin'; state.authDevHint=''; state.authError=''; render(); }
  else if(a==='auth-mode-set'){
    stopWaPolling();
    state.authMode = id || 'whatsapp';
    state.authDevHint = '';
    state.authError = '';
    if(state.authMode === 'whatsapp') { state.authWaStage = 'request'; state.authWaSessionId = ''; state.authWaCode = ''; state.authWaUrl = ''; }
    if(state.authMode === 'email_otp') state.authEmailOtpStage = 'request';
    if(state.authMode === 'reset') state.authResetStage = 'request';
    render();
  }
  else if(a==='auth-whatsapp-start'){
    state.authError = '';
    el.disabled = true;
    apiStartWhatsAppLogin()
      .then(res => {
        state.authWaEnabled = true;
        state.authWaSessionId = res.session_id;
        state.authWaCode = res.code;
        state.authWaUrl = res.wa_url;
        state.authWaStage = 'verify';
        render();
        startWaPolling();
        if (res.wa_url) window.open(res.wa_url, '_blank', 'noopener,noreferrer');
      })
      .catch(err => {
        const msg = String(err?.message || '');
        if (/activating|503/i.test(msg)) {
          state.authWaEnabled = false;
        } else {
          state.authError = msg || 'Could not start WhatsApp login. Try Email OTP.';
        }
        render();
      });
  }
  else if(a==='auth-whatsapp-open'){
    if (state.authWaUrl) window.open(state.authWaUrl, '_blank', 'noopener,noreferrer');
  }
  else if(a==='auth-whatsapp-cancel'){
    stopWaPolling();
    state.authWaStage = 'request';
    state.authWaSessionId = '';
    state.authWaCode = '';
    state.authWaUrl = '';
    state.authError = '';
    render();
  }
  else if(a==='auth-email-otp-restart'){ stopOtpCooldown(); state.authEmailOtpStage='request'; state.authDevHint=''; state.authDevOtpPrefill=''; state.authError=''; render(); }
  else if(a==='auth-reset-restart'){ stopOtpCooldown(); state.authResetStage='request'; state.authDevHint=''; state.authError=''; render(); }
  else if(a==='auth-reset-enter-code'){
    const typedEmail = document.querySelector('#auth-reset-request-form input[name="email"]')?.value?.trim();
    if (typedEmail) state.authResetEmail = typedEmail;
    if (!state.authResetEmail) {
      state.authError = 'Enter your account email first so we know which account to reset.';
      render();
      return;
    }
    state.authMode = 'reset';
    state.authResetStage = 'confirm';
    state.authError = '';
    render();
    setTimeout(() => document.getElementById('auth-reset-code-input')?.focus(), 40);
  }
  else if(a==='auth-email-otp-resend'){
    if (getOtpCooldownSeconds() > 0 || !state.authEmailOtpEmail) return;
    startOtpCooldown(30);
    apiRequestEmailOtp(state.authEmailOtpEmail)
      .then(res => toast(res?.message || 'New 6-digit OTP sent to your email.'))
      .catch(err => { stopOtpCooldown(); toast(err.message || 'Could not resend Email OTP'); });
  }
  else if(a==='auth-reset-resend'){
    if (getOtpCooldownSeconds() > 0 || !state.authResetEmail) return;
    startOtpCooldown(30);
    apiRequestPasswordReset(state.authResetEmail)
      .then(res => {
        if (res?.dev_code) state.authDevHint = `Dev Reset Code: ${res.dev_code}`;
        toast(res?.message || 'New 6-digit reset code sent.');
      })
      .catch(err => { stopOtpCooldown(); toast(err.message || 'Could not resend reset code'); });
  }
  else if(a==='autofill-otp'){
    state.authDevOtpPrefill = id;
    const input = document.getElementById('auth-otp-input');
    if (input) input.value = id;
    render();
  }
  else if(a==='pro-verify-otp-open'){
    state.proVerifyBookingId = id;
    state.modal = 'pro-verify-otp';
    render();
  }
  else if(a==='booking-reschedule-open'){
    const target = (state.bookings || []).find(b => String(b.id) === String(id));
    if(!target) return;
    state.rescheduleBooking = {
      id: target.id,
      title: target.title,
      professional: target.professional,
      date: target.date || dateOptions()[0]?.value,
      time: target.time || '10:30 AM'
    };
    state.modal = 'booking-reschedule';
    render();
  }
  else if(a==='booking-reschedule-date'){
    if(state.rescheduleBooking){ state.rescheduleBooking.date = id; render(); }
  }
  else if(a==='booking-reschedule-time'){
    if(state.rescheduleBooking){ state.rescheduleBooking.time = id; render(); }
  }
  else if(a==='booking-reschedule-save'){
    const rb = state.rescheduleBooking;
    if(!rb || !rb.date || !rb.time){
      toast('Please choose a new date and time slot.');
      return;
    }
    try {
      const updated = await apiRescheduleBooking(rb.id, rb.date, rb.time);
      const idx = (state.bookings || []).findIndex(b => String(b.id) === String(rb.id));
      if(idx !== -1) state.bookings[idx] = updated;
      state.modal = null;
      state.rescheduleBooking = null;
      persist();
      render();
      toast(`Appointment rescheduled to ${formatDate(updated.date)} at ${updated.time}`);
    } catch (err) {
      toast(err.message || 'Could not reschedule appointment');
    }
  }
  else if(a==='partners'){
    state.dashDrawerOpen = false;
    if(!requireAuth({ view: 'partner' }, 'Sign in to access the Salon & Partner Portal')) return;
    const roleMap = { seller: 'Product Seller', salon_owner: 'Salon Owner', professional: 'Professional' };
    if (roleMap[state.user?.role]) state.partnerRole = roleMap[state.user.role];
    state.partnerTab=state.user?.role === 'customer' ? 'Registration' : 'Overview';
    navigate('partner');
    loadPartnerData();
  }
  else if(a==='partner-role'){
    if(state.user?.role !== 'customer' && state.user?.role !== 'admin') return;
    state.dashDrawerOpen=false;
    state.partnerRole=id;
    state.partnerTab=state.user?.role === 'customer' ? 'Registration' : 'Overview';
    render();
    loadPartnerData();
  }
  else if(a==='partner-tab'){ state.dashDrawerOpen=false; state.partnerTab=id; render(); window.scrollTo({top:0,behavior:'instant'}); loadPartnerData(); }
  else if(a==='partner-refresh'){ await loadPartnerData(); }
  else if(a==='admin-refresh'){ await loadAdminData(); }
  else if(a==='partner-pro-assign-service'){
    const sEl = document.getElementById('partner-service-select');
    if(sEl && sEl.value){
      try {
        await apiAssignProfessionalService(sEl.value);
        const pool = (Array.isArray(state.partnerServiceCatalog) && state.partnerServiceCatalog.length) ? state.partnerServiceCatalog : services;
        const matched = pool.find(s => String(s.id) === String(sEl.value));
        if(matched && !(state.partnerProServices || []).some(s => String(s.id) === String(sEl.value))){
          state.partnerProServices = [...(state.partnerProServices || []), matched];
        }
        persist();
        render();
        toast('Service assigned to your profile');
        await loadPartnerData();
      } catch(err) {
        toast(err.message || 'Failed to assign service');
      }
    }
  }
  else if(a==='partner-pro-unlink-service'){
    try {
      await apiUnlinkProfessionalService(id);
      state.partnerProServices = (state.partnerProServices || []).filter(s => String(s.id) !== String(id));
      if(state.editingPartnerService?.service?.id === id) state.editingPartnerService = null;
      persist();
      render();
      toast('Service removed');
      await Promise.allSettled([loadPartnerData(), loadCatalogFeeds()]);
    } catch(err) {
      toast(err.message || 'Failed to remove service');
    }
  }
  else if(a==='partner-pro-service-edit'){
    const svc = (state.partnerProServices || []).find(s => String(s.id) === String(id));
    if(svc){
      state.editingPartnerService = { role: 'Professional', service: svc };
      render();
      document.getElementById('partner-pro-custom-service-form')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
  else if(a==='partner-salon-service-edit'){
    const svc = (state.partnerSalonServices || []).find(s => String(s.id) === String(id));
    if(svc){
      state.editingPartnerService = { role: 'Salon Owner', service: svc };
      render();
      document.getElementById('partner-salon-service-form')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
  else if(a==='partner-service-edit-cancel'){
    state.editingPartnerService = null;
    render();
  }
  else if(a==='salon-reg-add-service'){
    const form = ensureSalonRegForm();
    form.services_pricing.services.push({ name: '', category: 'Hair', price: '', duration: '45 min', audience: 'unisex' });
    render();
  }
  else if(a==='salon-reg-remove-service'){
    const form = ensureSalonRegForm();
    if (form.services_pricing.services.length > 1) {
      form.services_pricing.services.splice(Number(id), 1);
      render();
    }
  }
  else if(a==='salon-reg-add-staff'){
    const form = ensureSalonRegForm();
    form.staff_details.staff.push({ name: '', experience: '', specialization: '', photo: null, certificates: [] });
    render();
  }
  else if(a==='salon-reg-remove-staff'){
    const form = ensureSalonRegForm();
    if (form.staff_details.staff.length > 1) {
      form.staff_details.staff.splice(Number(id), 1);
      render();
    }
  }
  else if(a==='salon-reg-toggle-amenity'){
    const form = ensureSalonRegForm();
    const list = form.facilities.amenities || [];
    const pos = list.indexOf(id);
    if (pos === -1) list.push(id);
    else list.splice(pos, 1);
    form.facilities.amenities = list;
    render();
  }
  else if(a==='spec-reg-toggle-cat'){
    const form = ensureSpecialistRegForm();
    const list = form.skills_experience.categories || [];
    const pos = list.indexOf(id);
    if (pos === -1) list.push(id); else list.splice(pos, 1);
    form.skills_experience.categories = list;
    render();
  }
  else if(a==='spec-reg-toggle-day'){
    const form = ensureSpecialistRegForm();
    const list = form.availability_areas.working_days || [];
    const pos = list.indexOf(id);
    if (pos === -1) list.push(id); else list.splice(pos, 1);
    form.availability_areas.working_days = list;
    render();
  }
  else if(a==='seller-reg-toggle-cat'){
    const form = ensureSellerRegForm();
    const list = form.catalog_ops.categories || [];
    const pos = list.indexOf(id);
    if (pos === -1) list.push(id); else list.splice(pos, 1);
    form.catalog_ops.categories = list;
    render();
  }
  else if(a==='salon-reg-remove-file'){
    const formScope = el.dataset.formScope || 'salon';
    const bucket = el.dataset.bucket;
    const fIdx = Number(el.dataset.fileIdx || 0);
    if (formScope === 'specialist') {
      const form = ensureSpecialistRegForm();
      const cur = [...getSpecRegFilesAt(form, bucket)];
      cur.splice(fIdx, 1);
      setSpecRegFilesAt(form, bucket, cur);
    } else if (formScope === 'seller') {
      const form = ensureSellerRegForm();
      const cur = [...getSellerRegFilesAt(form, bucket)];
      cur.splice(fIdx, 1);
      setSellerRegFilesAt(form, bucket, cur);
    } else {
      const form = ensureSalonRegForm();
      const idx = el.dataset.idx === '' ? null : Number(el.dataset.idx);
      const cur = [...getSalonRegFilesAt(form, bucket, idx)];
      cur.splice(fIdx, 1);
      setSalonRegFilesAt(form, bucket, cur, idx);
    }
    render();
  }
  else if(a==='open-partner-upload'){
    try {
      const { blob, contentType } = await apiFetchPartnerUploadBlob(id);
      const blobUrl = URL.createObjectURL(blob);
      if (isNativeApp()) {
        const existing = document.getElementById('native-doc-backdrop');
        if (existing) existing.remove();
        const wrap = document.createElement('div');
        wrap.id = 'native-doc-backdrop';
        wrap.className = 'native-doc-backdrop';
        const isImg = String(contentType || '').startsWith('image/');
        wrap.innerHTML =
          '<div class="native-doc-bar">' +
            '<span>Partner document preview</span>' +
            '<button type="button" class="native-doc-close">Close</button>' +
          '</div>' +
          '<div class="native-doc-frame">' +
            (isImg
              ? `<img src="${blobUrl}" alt="Uploaded partner document">`
              : `<iframe src="${blobUrl}" title="Uploaded partner document"></iframe>`) +
          '</div>';
        const cleanup = () => {
          wrap.remove();
          setTimeout(() => URL.revokeObjectURL(blobUrl), 500);
        };
        wrap.querySelector('.native-doc-close')?.addEventListener('click', cleanup);
        document.body.appendChild(wrap);
      } else {
        window.open(blobUrl, '_blank', 'noopener');
        setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
      }
    } catch (err) {
      toast(err.message || 'Could not open uploaded document');
    }
  }
  else if(a==='partner-salon-service-delete'){
    if(!confirm('Remove this service from your salon menu?')) return;
    try {
      await apiDeleteSalonService(id);
      state.partnerSalonServices = (state.partnerSalonServices || []).filter(s => String(s.id) !== String(id));
      if(state.editingPartnerService?.service?.id === id) state.editingPartnerService = null;
      toast('Salon service removed');
      await Promise.allSettled([loadPartnerData(), loadCatalogFeeds()]);
    } catch(err) {
      toast(err.message || 'Failed to remove salon service');
    }
  }
  else if(a==='partner-pro-complete'){
    try {
      await apiUpdateProfessionalBookingStatus(id, 'completed');
      toast('Appointment marked completed');
      await loadPartnerData();
    } catch(err) {
      toast(err.message || 'Failed to complete appointment');
    }
  }
  else if(a==='partner-pro-cancel'){
    if(!confirm('Cancel this appointment?')) return;
    try {
      await apiUpdateProfessionalBookingStatus(id, 'cancelled');
      toast('Appointment cancelled & refund queued');
      await loadPartnerData();
    } catch(err) {
      toast(err.message || 'Failed to cancel appointment');
    }
  }
  else if(a==='partner-salon-complete'){
    try {
      await apiUpdateSalonBookingStatus(id, 'completed');
      toast('Salon appointment marked completed');
      await loadPartnerData();
    } catch(err) {
      toast(err.message || 'Failed to complete appointment');
    }
  }
  else if(a==='partner-salon-cancel'){
    if(!confirm('Cancel this appointment?')) return;
    try {
      await apiUpdateSalonBookingStatus(id, 'cancelled');
      toast('Salon appointment cancelled & refund queued');
      await loadPartnerData();
    } catch(err) {
      toast(err.message || 'Failed to cancel appointment');
    }
  }
  else if(a==='partner-staff-delete'){
    if(!confirm('Remove this staff member from your salon?')) return;
    try {
      await apiDeleteSalonStaff(id);
      toast('Staff member removed from salon');
      await loadPartnerData();
    } catch(err) {
      toast(err.message || 'Failed to remove staff member');
    }
  }
  else if(a==='partner-stock-update'){
    const stInput = document.getElementById(`stock-input-${id}`);
    if(stInput){
      const nextStock = parseInt(String(stInput.value), 10);
      if(!Number.isFinite(nextStock) || nextStock < 0){
        toast('Enter a valid stock quantity (0 or more)');
        return;
      }
      try {
        const res = await apiUpdateSellerStock(id, nextStock);
        const appliedStock = Number.isFinite(Number(res?.stock)) ? Number(res.stock) : nextStock;
        state.partnerSellerProducts = (state.partnerSellerProducts || []).map(p => String(p.id) === String(id) ? { ...p, stock: appliedStock } : p);
        state.partnerSellerListings = (state.partnerSellerListings || []).map(l => String(l.product_id) === String(id) ? { ...l, stock: appliedStock } : l);
        persist();
        render();
        toast('Stock updated');
        await loadPartnerData();
      } catch(err) {
        toast(err.message || 'Failed to update stock');
      }
    }
  }
  else if(a==='partner-order-pack'){
    try {
      await apiUpdateSellerOrderStatus(id, 'packed');
      toast('Order status updated: Packed');
      await loadPartnerData();
    } catch(err) {
      toast(err.message || 'Failed to update order');
    }
  }
  else if(a==='partner-order-ship'){
    try {
      await apiUpdateSellerOrderStatus(id, 'in_transit');
      toast('Order status updated: In Transit');
      await loadPartnerData();
    } catch(err) {
      toast(err.message || 'Failed to update order');
    }
  }
  else if(a==='partner-order-deliver'){
    try {
      await apiUpdateSellerOrderStatus(id, 'delivered');
      toast('Order status updated: Delivered');
      await loadPartnerData();
    } catch(err) {
      toast(err.message || 'Failed to update order');
    }
  }
  else if(a==='partner-suborder-pack'){
    try {
      await apiPackSellerSuborder(id);
      toast('Suborder status updated: Packed');
      await loadPartnerData();
    } catch(err) {
      toast(err.message || 'Failed to pack suborder');
    }
  }
  else if(a==='partner-suborder-ship'){
    state.shipSuborderId = id;
    state.modal = 'partner-suborder-ship';
    render();
  }
  else if(a==='partner-suborder-deliver'){
    try {
      await apiDeliverSellerSuborder(id);
      toast('Suborder delivered. Escrow maturity initiated.');
      await loadPartnerData();
    } catch(err) {
      toast(err.message || 'Failed to deliver suborder');
    }
  }
  else if(a==='partner-return-approve'){
    if(!confirm('Approve this return and initiate a customer refund?')) return;
    const restock = confirm('Restock the returned item? Choose Cancel to approve without restocking.');
    try {
      const res = await apiDecideSellerReturn(id, 'APPROVE', restock);
      toast(res?.status === 'REFUNDED' ? 'Return approved & gateway refund completed.' : `Return updated: ${res?.status || 'REFUND_PENDING'} (${res?.refund_status || 'PENDING'})`);
      await loadPartnerData();
    } catch(err) {
      toast(err.message || 'Failed to approve return');
    }
  }
  else if(a==='partner-return-reject'){
    const reason = prompt('Please specify the reason for rejecting this return:');
    if(!reason || !reason.trim()) return;
    try {
      await apiDecideSellerReturn(id, 'REJECT', false, reason.trim());
      toast('Return request rejected.');
      await loadPartnerData();
    } catch(err) {
      toast(err.message || 'Failed to reject return');
    }
  }
  else if(a==='partner-listing-update'){
    const priceInput = document.getElementById(`listing-price-${id}`);
    const stockInput = document.getElementById(`listing-stock-${id}`);
    if(stockInput){
      const nextStock = parseInt(String(stockInput.value), 10);
      const nextPrice = priceInput ? parseFloat(String(priceInput.value)) : null;
      if(!Number.isFinite(nextStock) || nextStock < 0 || (priceInput && (!Number.isFinite(nextPrice) || nextPrice <= 0))){
        toast('Enter valid listing price and stock values');
        return;
      }
      try {
        const update = { stock: nextStock };
        if(priceInput) update.price = nextPrice;
        await apiUpdateSellerListing(id, update);
        state.partnerSellerListings = (state.partnerSellerListings || []).map(l => String(l.id) === String(id) ? { ...l, ...update } : l);
        persist();
        render();
        toast('Listing updated successfully');
        await loadPartnerData();
      } catch(err) {
        toast(err.message || 'Failed to update listing');
      }
    }
  }
  else if(a==='admin'){
    state.dashDrawerOpen = false;
    if(state.user?.role !== 'admin'){
      toast('Unauthorized access. Administrator privileges required.');
      return;
    }
    state.view = 'admin';
    state.adminTab = 'overview';
    window.location.hash = 'admin';
    render();
    window.scrollTo({top:0,behavior:'instant'});
    loadAdminData();
  }
  else if(a==='admin-tab'){
    state.dashDrawerOpen = false;
    state.adminTab = id;
    render();
    window.scrollTo({top:0,behavior:'instant'});
  }
  else if(a==='admin-draft-filter'){
    state.adminDraftFilter = id;
    render();
  }
  else if(a==='admin-user-filter'){
    state.adminUserFilter = id;
    render();
  }
  else if(a==='admin-user-subtab'){
    state.adminUserSubtab = id;
    render();
  }
  else if(a==='admin-bc-mode'){
    state.adminBcMode = id;
    render();
  }
  else if(a==='admin-analytics-days'){
    state.adminAnalyticsDays = Number(id) || 30;
    try { state.adminAnalytics = await apiAdminGetAnalytics(state.adminAnalyticsDays); } catch (err) { toast(err.message || 'Could not load analytics'); }
    render();
  }
  else if(a==='admin-delete-user'){
    const reason = prompt('Reason for permanently deleting/anonymizing this account (optional):', '');
    if (reason === null) return;
    if (!confirm('Permanently delete this user account? An immutable Deleted User Audit record will be kept.')) return;
    try {
      await apiAdminDeleteUser(Number(id), reason);
      toast('User account removed and archived');
      await loadAdminData();
    } catch (err) {
      toast('Failed to delete user: ' + (err.message || 'Error'));
    }
  }
  else if(a==='admin-export-users'){
    try {
      const csvText = await apiAdminExportUsersCsv(id === 'deleted' ? 'deleted' : 'active');
      const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = id === 'deleted' ? 'glamgo-deleted-users.csv' : 'glamgo-users.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast('CSV exported');
    } catch (err) {
      toast('Export failed: ' + (err.message || 'Error'));
    }
  }
  else if(a==='admin-coupon-toggle'){
    const currentlyActive = el.dataset.active === '1';
    try {
      await apiAdminUpdateCoupon(Number(id), { is_active: !currentlyActive });
      state.adminCoupons = await apiAdminGetCoupons();
      toast(currentlyActive ? 'Coupon paused' : 'Coupon activated');
      render();
    } catch (err) { toast(err.message || 'Could not update coupon'); }
  }
  else if(a==='admin-coupon-delete'){
    if (!confirm('Delete this coupon permanently?')) return;
    try {
      await apiAdminDeleteCoupon(Number(id));
      state.adminCoupons = await apiAdminGetCoupons();
      toast('Coupon deleted');
      render();
    } catch (err) { toast(err.message || 'Could not delete coupon'); }
  }
  else if(a==='admin-payout-mature'){
    try {
      const res = await apiAdminMaturePayouts();
      state.adminPayouts = await apiAdminGetPayouts();
      toast('Matured ' + (res.matured_count || 0) + ' eligible escrow batches');
      render();
    } catch (err) { toast(err.message || 'Maturity check failed'); }
  }
  else if(a==='admin-payout-disburse'){
    const ref = prompt('Enter Bank / UTR payout reference:');
    if (!ref || ref.trim().length < 3) { if (ref !== null) toast('Reference must be at least 3 characters'); return; }
    try {
      await apiAdminDisbursePayout(Number(id), ref.trim());
      state.adminPayouts = await apiAdminGetPayouts();
      toast('Payout marked disbursed');
      render();
    } catch (err) { toast(err.message || 'Disbursement failed'); }
  }
  else if(a==='admin-inquiry-filter'){
    state.adminInquiryFilter = id;
    render();
  }
  else if(a==='admin-inquiry-save'){
    const nextStatus = el.dataset.status || 'in_progress';
    const box = document.getElementById('inq-reply-' + id);
    const admin_reply = box ? box.value.trim() : '';
    try {
      await apiAdminUpdateInquiry(Number(id), { status: nextStatus, admin_reply });
      state.adminInquiries = await apiAdminGetInquiries('');
      toast(nextStatus === 'resolved' ? 'Ticket resolved & user notified' : 'Ticket updated');
      render();
    } catch (err) { toast(err.message || 'Update failed'); }
  }
  else if(a==='admin-approve-draft'){
    if(!confirm('Approve this partner application and update their role?')) return;
    try {
      const res = await apiApprovePartnerDraft(Number(id));
      const idx = (state.adminDrafts || []).findIndex(d => d.id === Number(id));
      if (idx !== -1) state.adminDrafts[idx] = res;
      state.modal = null;
      toast('Partner application approved & user promoted!');
      const [uRes, aRes] = await Promise.allSettled([apiGetAdminUsers(), apiGetAuditLogs()]);
      if (uRes.status === 'fulfilled') state.adminUsers = uRes.value;
      if (aRes.status === 'fulfilled') state.adminAuditLogs = aRes.value;
      render();
    } catch (err) {
      toast('Failed to approve draft: ' + (err.message || 'Server error'));
    }
  }
  else if(a==='admin-reject-draft'){
    state.selectedDraftId = Number(id);
    state.modal = 'admin-reject-draft';
    render();
  }
  else if(a==='admin-view-draft'){
    state.selectedDraftId = Number(id);
    state.modal = 'admin-view-draft';
    render();
  }
  else if(a==='admin-toggle-user'){
    if(!confirm('Change this account’s access status?')) return;
    try {
      const updated = await apiToggleUserStatus(Number(id));
      const idx = state.adminUsers.findIndex(u => u.id === Number(id));
      if (idx !== -1) state.adminUsers[idx] = updated;
      toast(`User status updated: ${updated.is_active ? 'Active' : 'Suspended'}`);
      try {
        state.adminAuditLogs = await apiGetAuditLogs();
      } catch {}
      render();
    } catch (err) {
      toast('Failed to update user status: ' + (err.message || 'Error'));
    }
  }
  else if(a==='review-add'){ state.modal='review-add'; render(); }
  else if(a==='partner-add'){ state.modal='partner-add'; render(); }
  else if(a==='availability'){
    try {
      const updated = await apiToggleAvailability(id);
      state.availability = updated;
    } catch (err) {
      toast(err.message || 'Could not update availability. Please try again.');
    }
    persist();
    render();
  }
  else if(a==='modal-close'){ state.modal=null; render(); }
  else if(a==='booking-service'){ if(isPreviewId(id)){ toast('Demo services cannot be booked.'); return; } state.booking.serviceId=id; render(); }
  else if(a==='booking-addon-toggle'){
    if (!state.booking) return;
    const cur = Array.isArray(state.booking.addons) ? state.booking.addons : [];
    state.booking.addons = cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id];
    state.pendingBooking = null;
    state.pendingBookingKey = null;
    render();
  }
  else if(a==='booking-pro'){ state.booking.professional=id; render(); }
  else if(a==='booking-date'){ state.booking.date=id; render(); }
  else if(a==='booking-time'){ state.booking.time=id; render(); }
  else if(a==='booking-back'){ state.booking.step--; render(); }
  else if(a==='booking-next'){
    const b = state.booking;
    if(b.step===0&&!b.serviceId||b.step===1&&!b.professional||b.step===2&&(!b.date||!b.time)){
      toast('Please make a selection to continue');
      return;
    }
    b.step++;
    render();
  }
  else if(a==='booking-confirm'){
    if (isPreviewId(state.booking?.serviceId) || isPreviewId(state.booking?.itemId)) { toast('Demo listings cannot be booked.'); return; }
    if(state.bookingBusy) return;
    if(!requireAuth({ view: state.experience ? 'landing' : 'onboarding' }, 'Sign in to confirm your booking')) return;
    const b = state.booking;
    const salon = salons.find(x => String(x.id) === String(b.itemId));
    const s = (salon?.menu_services || []).find(x => String(x.id) === String(b.serviceId)) || services.find(x => String(x.id) === String(b.serviceId));
    const payload = {
      type: b.type,
      service_id: b.serviceId,
      professional: b.professional,
      salon_id: salon ? salon.id : null,
      date: b.date,
      time: b.time,
      location: salon ? `${salon.name}, ${salon.area}` : (state.addresses[0]?.text || state.location),
      addons: Array.isArray(b.addons) ? b.addons : []
    };
    const fingerprint = JSON.stringify(payload);
    state.bookingBusy = true;
    state.bookingNotice = null;
    render();
    try {
      let booked;
      if (state.pendingBooking && state.pendingBooking.fingerprint === fingerprint) {
        booked = state.pendingBooking.booked;
      } else {
        if (!state.pendingBookingKey || state.pendingBooking?.fingerprint !== fingerprint) {
          state.pendingBookingKey = 'bkg-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
        }
        booked = await apiCreateBooking({ ...payload, idempotency_key: state.pendingBookingKey });
        state.pendingBooking = { fingerprint, booked };
        const bookingIndex = state.bookings.findIndex(item => item.id === booked.id);
        if (bookingIndex < 0) state.bookings.unshift(booked); else state.bookings[bookingIndex] = booked;
        persist();
      }

      if (booked.price > 0) {
        const payOrder = await apiCreatePaymentOrder(booked.price, null, booked.id);
        const completeBookingWithResponse = async response => {
          try {
            await apiVerifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              booking_id: booked.id
            });
            let paidBooking = { ...booked, status: 'confirmed', payment_status: 'completed', razorpay_order_id: payOrder.razorpay_order_id };
            try { const refreshed = await apiGetMyBookings(); paidBooking = refreshed.find(item => item.id === booked.id) || paidBooking; } catch {}
            const bookingIndex = state.bookings.findIndex(item => item.id === booked.id);
            if (bookingIndex < 0) state.bookings.unshift(paidBooking); else state.bookings[bookingIndex] = { ...paidBooking, status: 'confirmed' };
            state.notifications.unshift({ type: 'booking', text: `Your ${s?.name||'service'} appointment #${booked.id} is confirmed & paid.` });
            state.modal = null;
            state.pendingBooking = null;
            state.pendingBookingKey = null;
            state.bookingNotice = null;
            state.bookingBusy = false;
            persist();
            navigate('booking-success');
            toast('Booking paid & confirmed!');
          } catch (verifyErr) {
            state.bookingNotice = {
              type: 'error',
              title: 'Booking payment verification failed',
              message: (verifyErr.message || 'Could not verify booking payment.') + ' Please retry payment.'
            };
            state.bookingBusy = false;
            render();
            toast(verifyErr.message || 'Booking payment verification failed');
          }
        };

        if (supportsNativeRazorpay()) {
          nativePaymentInFlight = true;
          try {
            const nativeRes = await openNativeRazorpayCheckout({
              key: payOrder.key_id || import.meta.env?.VITE_RAZORPAY_KEY_ID,
              amountPaise: payOrder.amount_paise ?? Math.round(payOrder.amount * 100),
              currency: payOrder.currency || 'INR',
              name: 'GlamGo Luxury Beauty',
              description: `Appointment #${booked.id} (${s?.name || 'Service'})`,
              orderId: payOrder.razorpay_order_id || payOrder.order_id,
              prefill: {
                name: state.user?.name || '',
                email: state.user?.email || '',
                contact: state.user?.phone || ''
              },
              themeColor: '#1E1C1A'
            });
            await completeBookingWithResponse(nativeRes);
          } catch (nativeErr) {
            state.bookingNotice = {
              type: nativeErr?.cancelled ? 'warn' : 'error',
              title: nativeErr?.cancelled ? 'Payment cancelled' : 'Booking payment failed',
              message: nativeErr?.cancelled
                ? 'Payment window was closed. Retry payment to finish booking #' + booked.id + '.'
                : ((nativeErr?.message || 'Payment declined.') + ' Please retry.')
            };
            state.bookingBusy = false;
            render();
            toast(nativeErr?.cancelled ? 'Booking payment cancelled.' : 'Booking payment failed.');
          } finally {
            nativePaymentInFlight = false;
          }
          return;
        }

        const rzpReady = await ensureRazorpayLoaded();
        if (!rzpReady || typeof window.Razorpay !== 'function') {
          state.bookingNotice = {
            type: 'error',
            title: 'Payment window unavailable',
            message: 'The payment gateway script failed to load. Please retry.'
          };
          state.bookingBusy = false;
          toast('Payment window unavailable. Please retry.');
          render();
          return;
        }
        let terminalOutcome = false;
        const rzp = new window.Razorpay({
          key: payOrder.key_id || import.meta.env?.VITE_RAZORPAY_KEY_ID,
          amount: payOrder.amount_paise ?? Math.round(payOrder.amount * 100),
          currency: payOrder.currency || 'INR',
          name: 'GlamGo Luxury Beauty',
          description: `Appointment #${booked.id} (${s?.name || 'Service'})`,
          order_id: payOrder.razorpay_order_id || payOrder.order_id,
          prefill: {
            name: state.user?.name || '',
            email: state.user?.email || '',
            contact: state.user?.phone || ''
          },
          theme: { color: '#1E1C1A' },
          handler: async function (response) {
            terminalOutcome = true;
            await completeBookingWithResponse(response);
          },
          modal: {
            ondismiss: function() {
              if (terminalOutcome) return;
              state.bookingNotice = {
                type: 'warn',
                title: 'Payment cancelled',
                message: 'Payment window was closed. Retry payment to finish booking #' + booked.id + '.'
              };
              state.bookingBusy = false;
              render();
              toast('Booking payment cancelled.');
            }
          }
        });
        if (typeof rzp.on === 'function') {
          rzp.on('payment.failed', function (failureResp) {
            terminalOutcome = true;
            state.bookingNotice = {
              type: 'error',
              title: 'Booking payment failed',
              message: (failureResp?.error?.description || 'Payment declined.') + ' Please retry.'
            };
            state.bookingBusy = false;
            render();
            toast('Booking payment failed.');
          });
        }
        rzp.open();
        return;
      }

      if (!state.bookings.some(item => item.id === booked.id)) state.bookings.unshift(booked);
      state.notifications.unshift({ type: 'booking', text: `Your ${s?.name||'service'} booking is confirmed for ${formatDate(b.date)}.` });
      void apiSendTelemetryEvent({ event_name: 'booking_completed', screen: 'booking', metadata: { booking_id: booked.id, type: b.type || 'home' } });
      state.modal = null;
      state.pendingBooking = null;
      state.pendingBookingKey = null;
      state.bookingNotice = null;
      persist();
      navigate('booking-success');
    } catch (err) {
      state.bookingNotice = {
        type: 'error',
        title: 'Unable to complete booking',
        message: err.message || 'Booking conflict or payment initiation error.'
      };
      toast(err.message || 'Booking conflict or error');
    } finally {
      state.bookingBusy = false;
      render();
    }
  }
}

let nativePaymentInFlight = false;

document.addEventListener('click', e => {
  if(e.target.classList.contains('modal-backdrop')){ state.modal=null; render(); return; }
  const el = e.target.closest('[data-action]');
  if(!el){
    if (isNativeApp()) {
      const anchor = e.target.closest('a[href]');
      const href = anchor?.getAttribute('href') || '';
      if (anchor && href && !href.startsWith('#')) {
        const lower = href.toLowerCase();
        if (lower.startsWith('http://') || lower.startsWith('https://') || lower.startsWith('tel:') || lower.startsWith('mailto:') || lower.startsWith('geo:') || anchor.target === '_blank') {
          e.preventDefault();
          void openExternalUrl(anchor.href || href, true);
        }
      }
    }
    return;
  }
  e.preventDefault();
  action(el);
});

function applyPostAuthNavigation(role) {
  const resume = pendingAuthResume;
  pendingAuthResume = null;
  if (role === 'admin' && (window.location.hash === '#admin' || resume?.view === 'admin')) {
    state.view = 'admin';
    loadAdminData();
    return null;
  }
  if (resume?.type === 'booking') {
    state.view = 'landing';
    return resume;
  }
  if (resume?.view) {
    if (resume.accountTab) state.accountTab = resume.accountTab;
    state.view = resume.view;
    if (resume.view === 'partner') {
      if (resume.partnerRole) state.partnerRole = resume.partnerRole;
      if (resume.partnerTab) state.partnerTab = resume.partnerTab;
      loadPartnerData();
    }
    if (resume.view === 'checkout') ensureCheckoutReservation();
    return null;
  }
  if (role !== 'admin' && window.location.hash === '#admin' && !isNativeApp()) {
    history.replaceState(null, '', '#home');
  }
  state.experience = state.experience || 'home';
  state.view = 'landing';
  return null;
}

document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, d = new FormData(f);
  if(f.id === 'ai-chat-form'){
    const input = document.getElementById('ai-chat-input');
    const msg = input ? input.value.trim() : '';
    if(msg && !state.aiChatBusy){
      input.value = '';
      state.aiChatDraft = '';
      handleAiUserMessage(msg);
    }
    return;
  }
  if(f.id === 'partner-ship-form'){
    const carrier = String(d.get('carrier') || '').trim();
    const tracking = String(d.get('tracking') || '').trim();
    const trackingUrl = String(d.get('tracking_url') || '').trim();
    if(!carrier || !tracking){ toast('Enter a courier name and tracking number.'); return; }
    if(trackingUrl && !/^https?:\/\//i.test(trackingUrl)){ toast('Enter a valid http or https tracking link.'); return; }
    const submitButton = f.querySelector('button[type="submit"]');
    if(submitButton) submitButton.disabled = true;
    try {
      await apiShipSellerSuborder(state.shipSuborderId, carrier, tracking, trackingUrl || null);
      state.modal = null;
      state.shipSuborderId = null;
      toast('Order dispatched with tracking details');
      await loadPartnerData();
    } catch(err) {
      if(submitButton) submitButton.disabled = false;
      toast(err.message || 'Failed to ship order');
    }
    return;
  }
  if(f.classList.contains('partner-product-edit-form')){
    try {
      await apiUpdateSellerProduct(f.dataset.productId, {
        brand: String(d.get('brand') || '').trim(),
        audience: String(d.get('audience')),
        name: String(d.get('name') || '').trim(),
        category: String(d.get('category') || '').trim(),
        price: Number(d.get('price')),
        img: String(d.get('img') || '').trim(),
        ingredients: String(d.get('ingredients') || '').trim(),
        description: String(d.get('description') || '').trim()
      });
      toast('Product updated');
      await loadPartnerData();
    } catch(err) { toast(err.message || 'Could not update product'); }
  }
  else if(f.id === 'pro-arrival-otp-form'){
    const otp = String(d.get('otp') || '').trim();
    const bId = state.proVerifyBookingId;
    if (!/^\d{4}$/.test(otp)) {
      toast('Please enter a valid 4-digit numeric Arrival PIN.');
      return;
    }
    try {
      await apiVerifyBookingArrivalOtp(bId, otp);
      state.proVerifiedArrival = { ...(state.proVerifiedArrival || {}), [bId]: true };
      state.modal = null;
      state.proVerifyBookingId = null;
      persist();
      render();
      toast(`Arrival PIN verified for booking #${bId}`);
    } catch (err) {
      toast(err.message || 'Invalid 4-digit Arrival PIN');
    }
    return;
  }
  if(f.id === 'auth-email-otp-request-form'){
    const email = String(d.get('email') || '').trim();
    const submitBtn = f.querySelector('button[type="submit"]');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending OTP…'; }
    try {
      state.authError = '';
      const res = await apiRequestEmailOtp(email);
      state.authMode = 'email_otp';
      state.authEmailOtpEmail = email;
      state.authEmailOtpStage = 'verify';
      state.authDevHint = '';
      state.authDevOtpPrefill = '';
      startOtpCooldown(30);
      render();
      setTimeout(() => document.getElementById('auth-otp-input')?.focus(), 40);
      toast(res?.message || 'Verification code sent to your email. Please check your inbox.');
    } catch (err) {
      state.authError = err.message || 'Could not send Email OTP';
      render();
      toast(state.authError);
    }
    return;
  }
  if(f.id === 'auth-email-otp-verify-form'){
    const otp = String(d.get('otp') || '').replace(/\D/g, '').slice(0, 6);
    if (otp.length !== 6) {
      state.authError = 'Please enter the exact 6-digit OTP.';
      render();
      toast(state.authError);
      return;
    }
    try {
      state.authError = '';
      const res = await apiVerifyEmailOtp(state.authEmailOtpEmail, otp);
      stopOtpCooldown();
      state.signedIn = true;
      state.user = { id: res.user_id, name: res.name, email: res.email || state.authEmailOtpEmail, phone: res.phone || '', role: res.role };
      state.authMode = 'signin';
      state.authEmailOtpStage = 'request';
      state.authDevHint = '';
      const bookingResume = applyPostAuthNavigation(res.role);
      const [myB, myO, myA, myN, myRw] = await Promise.allSettled([
        apiGetMyBookings(),
        apiGetMyOrders(),
        apiGetAddresses(),
        apiGetNotifications(),
        apiGetMyRewards()
      ]);
      if(myB.status==='fulfilled') state.bookings = myB.value;
      if(myO.status==='fulfilled') state.orders = myO.value;
      if(myA.status==='fulfilled') state.addresses = myA.value;
      if(myN.status==='fulfilled') state.notifications = myN.value;
      if(myRw.status==='fulfilled' && myRw.value){
        state.walletCredits = Number(myRw.value.wallet_credits || 0);
        state.referralCode = myRw.value.referral_code || state.referralCode;
      }
      persist();
      render();
      if (bookingResume) openBooking(...bookingResume.args);
      toast(`Welcome back, ${res.name.split(' ')[0]}`);
    } catch (err) {
      toast(err.message || 'Invalid or expired OTP');
    }
    return;
  }
  if(f.id === 'auth-reset-request-form'){
    const email = String(d.get('email') || '').trim();
    const submitBtn = f.querySelector('button[type="submit"]');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending reset code…'; }
    try {
      state.authError = '';
      const res = await apiRequestPasswordReset(email);
      state.authMode = 'reset';
      state.authResetEmail = email;
      state.authResetStage = 'confirm';
      state.authDevHint = res?.dev_code ? `Dev Reset Code: ${res.dev_code}` : '';
      startOtpCooldown(30);
      render();
      window.scrollTo({ top: 0, behavior: 'instant' });
      setTimeout(() => document.getElementById('auth-reset-code-input')?.focus(), 40);
      toast(res?.message || '6-digit reset code sent. Check your inbox.');
    } catch (err) {
      state.authError = err.message || 'Could not request password reset';
      render();
      toast(state.authError);
    }
    return;
  }
  if(f.id === 'auth-reset-confirm-form'){
    const code = String(d.get('code') || '').replace(/\D/g, '').slice(0, 6);
    const newPassword = String(d.get('new_password') || '').trim();
    if (code.length !== 6) {
      state.authError = 'Please enter the exact 6-digit reset code.';
      render();
      toast(state.authError);
      return;
    }
    try {
      state.authError = '';
      const res = await apiConfirmPasswordReset(state.authResetEmail, code, newPassword);
      stopOtpCooldown();
      state.authMode = 'signin';
      state.authResetStage = 'request';
      state.authDevHint = '';
      render();
      toast(res?.message || 'Password updated. Please sign in.');
    } catch (err) {
      state.authError = err.message || 'Password reset failed';
      render();
      toast(state.authError);
    }
    return;
  }
  if(f.id === 'auth-form'){
    const email = String(d.get('email')).trim();
    const password = String(d.get('password')).trim();
    const name = String(d.get('name') || '').trim();
    const phone = String(d.get('phone') || '').trim();

    if(state.authMode === 'signup'){
      try {
        state.authError = '';
        const res = await apiRegister(name, email, password, phone);
        state.signedIn = true;
        state.user = { id: res.user_id, name: res.name, email: res.email, phone: res.phone || phone || '', role: res.role };
        const bookingResume = applyPostAuthNavigation(res.role);
        persist();
        render();
        if (bookingResume) openBooking(...bookingResume.args);
        toast('Account created successfully');
      } catch (err) {
        state.authError = err.message || 'Registration failed';
        render();
        toast(state.authError);
      }
    } else {
      try {
        state.authError = '';
        const res = await apiLogin(email, password);
        state.signedIn = true;
        state.user = { id: res.user_id, name: res.name, email: res.email, phone: res.phone || state.user?.phone || '', role: res.role };
        const bookingResume = applyPostAuthNavigation(res.role);
        const [myB, myO, myA, myN, myRw] = await Promise.allSettled([
          apiGetMyBookings(),
          apiGetMyOrders(),
          apiGetAddresses(),
          apiGetNotifications(),
          apiGetMyRewards()
        ]);
        if(myB.status==='fulfilled') state.bookings = myB.value;
        if(myO.status==='fulfilled') state.orders = myO.value;
        if(myA.status==='fulfilled') state.addresses = myA.value;
        if(myN.status==='fulfilled') state.notifications = myN.value;
        if(myRw.status==='fulfilled' && myRw.value){
          state.walletCredits = Number(myRw.value.wallet_credits || 0);
          state.referralCode = myRw.value.referral_code || state.referralCode;
        }
        persist();
        render();
        if (bookingResume) openBooking(...bookingResume.args);
        toast(`Welcome back, ${res.name.split(' ')[0]}`);
      } catch (err) {
        state.authError = err.message || 'Login failed';
        render();
        toast(state.authError);
      }
    }
  }
  else if(f.id === 'location-form'){
    const nextLoc = String(d.get('location') || '').trim();
    if (!nextLoc || locationDraft?.pending) return;
    const matchesDraft = locationDraft && nextLoc === locationDraft.label;
    state.location = nextLoc;
    state.locationCity = matchesDraft ? (locationDraft.city || normalizeCity(nextLoc)) : normalizeCity(nextLoc);
    state.locationManuallySet = true;
    state.locationPrompted = true;
    state.userCoords = matchesDraft ? locationDraft.coords : null;
    state.salonDistanceFilter = 'all';
    state.modal = null;
    persist();
    void loadCatalogFeeds();
    render();
    toast('Location updated to ' + currentLocationCity());
  }
  else if(f.id === 'profile-form'){
    const name = String(d.get('name')).trim();
    const email = String(d.get('email')).trim();
    const phone = String(d.get('phone')).trim();
    try {
      const updated = await apiUpdateProfile({ name, email, phone });
      state.user = { ...state.user, name: updated.name, email: updated.email, phone: updated.phone };
      persist();
      render();
      toast('Profile updated');
    } catch (err) {
      toast(err.message || 'Failed to update profile');
    }
  }
  else if(f.id === 'address-form'){
    const label = String(d.get('label')).trim();
    const text = String(d.get('text')).trim();
    try {
      const added = await apiAddAddress({ label, text });
      state.addresses.push(added);
      state.modal = null;
      persist();
      render();
      toast('Address saved');
    } catch (err) {
      toast(err.message || 'Failed to save address');
    }
  }
  else if(f.id === 'app-download-share-form'){
    const raw = String(d.get('phone') || '').replace(/\D/g, '');
    state.appSharePhone = raw.slice(0, 10);
    if (!/^[6-9]\d{9}$/.test(state.appSharePhone)) {
      state.appShareStatus = '';
      state.appShareError = 'Please enter a valid 10-digit Indian mobile number.';
    } else {
      state.appShareError = '';
      state.appShareStatus = 'App download link sent via SMS to +91 ' + state.appSharePhone + '!';
      toast('App link sent to +91 ' + state.appSharePhone);
    }
    render();
    return;
  }
  else if(f.id === 'coupon-form'){
    const code = String(d.get('coupon')).trim().toUpperCase();
    try {
      const val = await apiValidateCoupon(code, cartTotal());
      if(val.valid){
        state.coupon = val.code;
        state.couponDiscount = Number(val.discount || 0);
        invalidateCheckoutState(false);
        toast(val.message);
      } else {
        state.coupon = '';
        state.couponDiscount = 0;
        invalidateCheckoutState(false);
        toast(val.message || 'This coupon is not available');
      }
      persist();
      render();
    } catch {
      toast('Coupon verification failed');
    }
  }
  else if(f.id === 'reward-redeem-form'){
    const code = String(d.get('code') || '').trim().toUpperCase();
    if (!code) return;
    try {
      const res = await apiRedeemRewardCode(code);
      state.walletCredits = Number(res.wallet_credits || 0);
      try { state.notifications = await apiGetNotifications(); } catch {}
      persist();
      render();
      toast(res.message || `Redeemed ${code} (+${money(res.credited_amount)})`);
    } catch (err) {
      toast(err.message || 'Could not redeem reward code');
    }
  }
  else if(f.id === 'salon-registration-form'){
    const sf = ensureSalonRegForm();
    const od = sf.owner_details;
    const si = sf.salon_info;
    const md = sf.media;
    const sp = sf.services_pricing;
    const sd = sf.staff_details;
    const pe = sf.products_equipment;
    const fc = sf.facilities;
    const bp = sf.booking_policies;
    const pd = sf.payment_details;

    if (!od.full_name.trim() || !od.mobile.trim() || !od.email.trim()) {
      toast('Section 1: Please complete owner full name, mobile number, and email ID.');
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(od.email.trim())) {
      toast('Section 1: Please enter a valid owner email ID.');
      return;
    }
    if (!od.govt_id_proof.length) {
      toast('Section 1: Please upload your Aadhaar or PAN Government ID proof.');
      return;
    }
    if (!si.salon_name.trim() || !si.logo || si.description.trim().length < 10 || !si.complete_address.trim() || !si.city.trim() || !si.google_maps_location.trim() || !si.contact_number.trim() || !si.working_hours.trim()) {
      toast('Section 3: Please complete all Salon Information fields including logo, address, Maps location, contact, and hours.');
      return;
    }
    if (!md.interior_exterior_photos.length || !md.reception_service_photos.length || !md.hygiene_photos.length) {
      toast('Section 4: Please upload Interior/Exterior, Reception/Service Area, and Hygiene & Cleanliness photos.');
      return;
    }
    if (!md.walkthrough_video && !md.walkthrough_video_url.trim()) {
      toast('Section 4: Please upload a short salon walkthrough video or provide a walkthrough video link.');
      return;
    }
    const cleanServices = (sp.services || []).filter(s => s.name.trim() && Number(s.price) > 0 && s.duration.trim());
    if (!cleanServices.length || cleanServices.length !== (sp.services || []).length) {
      toast('Section 5: Every service row needs a name, valid price (₹), and duration.');
      return;
    }
    if (!sp.packages_offers_discounts.trim()) {
      toast('Section 5: Please describe your salon packages, offers & discounts.');
      return;
    }
    const invalidStaff = (sd.staff || []).some(st => !st.name.trim() || !st.experience.trim() || !st.specialization.trim() || !st.photo);
    if (!(sd.staff || []).length || invalidStaff) {
      toast('Section 6: Please add at least one staff member with name, experience, specialization, and photograph.');
      return;
    }
    if (!pe.product_brands.trim() || !pe.equipment_tools.trim()) {
      toast('Section 7: Please list the product brands used and equipment/tools available.');
      return;
    }
    if (!(fc.amenities || []).length && !fc.other_amenities.trim()) {
      toast('Section 8: Please select at least one salon facility or enter other amenities.');
      return;
    }
    if (!bp.available_slots.trim() || !bp.cancellation_refund_policy.trim() || !bp.walkin_availability.trim()) {
      toast('Section 9: Please complete booking slots, cancellation & refund policies, and walk-in availability.');
      return;
    }
    const cleanIfsc = pd.ifsc_code.trim().toUpperCase();
    const cleanAcct = pd.account_number.replace(/\s+/g, '');
    if (!pd.bank_name.trim() || !pd.account_holder_name.trim() || !/^[A-Za-z0-9]{6,34}$/.test(cleanAcct) || !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(cleanIfsc)) {
      toast('Section 10: Please enter bank name, account holder name, valid account number, and an 11-character IFSC code (e.g. HDFC0001234).');
      return;
    }

    sf.submitting = true;
    render();
    try {
      const avgPrice = cleanServices.reduce((acc, s) => acc + Number(s.price || 0), 0) / cleanServices.length;
      const payload = {
        role: 'salon_owner',
        name: si.salon_name.trim(),
        phone: si.contact_number.trim(),
        city: si.city.trim(),
        price: Math.round(avgPrice || 800),
        description: si.description.trim(),
        salon_application: {
          owner_details: { ...od, full_name: od.full_name.trim(), mobile: od.mobile.trim(), email: od.email.trim() },
          business_documents: sf.business_documents,
          salon_info: {
            ...si,
            salon_name: si.salon_name.trim(),
            description: si.description.trim(),
            complete_address: si.complete_address.trim(),
            city: si.city.trim(),
            google_maps_location: si.google_maps_location.trim(),
            contact_number: si.contact_number.trim(),
            working_hours: si.working_hours.trim(),
          },
          media: { ...md, walkthrough_video_url: md.walkthrough_video_url.trim() },
          services_pricing: {
            services: cleanServices.map(s => ({ ...s, name: s.name.trim(), price: Number(s.price), duration: s.duration.trim() })),
            packages_offers_discounts: sp.packages_offers_discounts.trim(),
            rate_card_files: sp.rate_card_files || [],
          },
          staff_details: {
            staff: sd.staff.map(st => ({
              name: st.name.trim(),
              experience: st.experience.trim(),
              specialization: st.specialization.trim(),
              photo: st.photo,
              certificates: st.certificates || [],
            })),
          },
          products_equipment: {
            product_brands: pe.product_brands.trim(),
            equipment_tools: pe.equipment_tools.trim(),
          },
          facilities: {
            amenities: fc.amenities || [],
            other_amenities: (fc.other_amenities || '').trim(),
          },
          booking_policies: {
            available_slots: bp.available_slots.trim(),
            cancellation_refund_policy: bp.cancellation_refund_policy.trim(),
            walkin_availability: bp.walkin_availability.trim(),
          },
          payment_details: {
            bank_name: pd.bank_name.trim(),
            account_holder_name: pd.account_holder_name.trim(),
            account_number: cleanAcct,
            ifsc_code: cleanIfsc,
            upi_id: (pd.upi_id || '').trim(),
            bank_proof: pd.bank_proof || [],
          },
        },
      };
      const res = await apiApplyForPartner(payload);
      if (!state.partnerDrafts) state.partnerDrafts = [];
      state.partnerDrafts.unshift(res);
      state.salonRegForm = null;
      toast('Salon registration submitted for review!');
      await loadPartnerData();
    } catch (err) {
      sf.submitting = false;
      render();
      toast(err.message || 'Failed to submit salon registration');
    }
  }
  else if(f.id === 'specialist-registration-form'){
    const sf = ensureSpecialistRegForm();
    const pk = sf.personal_kyc, sk = sf.skills_experience, av = sf.availability_areas, kp = sf.kit_portfolio, pd = sf.payment_details;
    const cleanAcct = (pd.account_number || '').replace(/\s+/g, '');
    const cleanIfsc = (pd.ifsc_code || '').replace(/\s+/g, '').toUpperCase();
    if (!pk.full_name.trim() || !pk.mobile.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(pk.email.trim()) || !pk.profile_photo || !pk.govt_id_proof.length || pk.address.trim().length < 5 || !pk.pin_code.trim()) {
      toast('Section 1: Complete personal details, address, PIN, profile photo & Govt ID proof.'); return;
    }
    if (!sk.categories.length || !sk.experience_years.trim() || sk.bio.trim().length < 10 || !(Number(sk.visit_fee) > 0)) {
      toast('Section 2: Select categories, experience, bio (10+ chars) & valid visit fee.'); return;
    }
    if (!av.city.trim() || av.service_areas.trim().length < 3 || !av.working_days.length || !av.working_hours.trim()) {
      toast('Section 3: Complete service city, areas, working days & hours.'); return;
    }
    if (kp.product_brands.trim().length < 2) {
      toast('Section 4: List the product brands you carry in your kit.'); return;
    }
    if (!pd.bank_name.trim() || !pd.account_holder_name.trim() || !/^[A-Za-z0-9]{6,34}$/.test(cleanAcct) || !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(cleanIfsc)) {
      toast('Section 5: Enter valid bank name, account holder, account number & 11-char IFSC.'); return;
    }
    if (!sf.hygiene_agreement) {
      toast('Section 6: Please agree to the Hygiene & Doorstep Safety Pledge.'); return;
    }
    sf.submitting = true; render();
    try {
      const res = await apiApplyForPartner({
        role: 'professional',
        name: pk.full_name.trim(),
        phone: pk.mobile.trim(),
        city: av.city.trim(),
        price: Number(sk.visit_fee),
        description: sk.bio.trim(),
        specialist_application: {
          personal_kyc: { ...pk, full_name: pk.full_name.trim(), mobile: pk.mobile.trim(), email: pk.email.trim(), address: pk.address.trim(), city: pk.city.trim(), pin_code: pk.pin_code.trim() },
          skills_experience: { ...sk, experience_years: sk.experience_years.trim(), bio: sk.bio.trim(), visit_fee: Number(sk.visit_fee) },
          availability_areas: { ...av, city: av.city.trim(), service_areas: av.service_areas.trim(), working_hours: av.working_hours.trim() },
          kit_portfolio: { ...kp, product_brands: kp.product_brands.trim(), instagram_url: (kp.instagram_url || '').trim() },
          payment_details: { bank_name: pd.bank_name.trim(), account_holder_name: pd.account_holder_name.trim(), account_number: cleanAcct, ifsc_code: cleanIfsc, upi_id: (pd.upi_id || '').trim(), bank_proof: pd.bank_proof || [] },
          hygiene_agreement: true,
        },
      });
      if (!state.partnerDrafts) state.partnerDrafts = [];
      state.partnerDrafts.unshift(res);
      state.specialistRegForm = null;
      toast('Specialist application submitted for review!');
      await loadPartnerData();
    } catch (err) {
      sf.submitting = false; render();
      toast(err.message || 'Failed to submit specialist application');
    }
  }
  else if(f.id === 'seller-registration-form'){
    const sf = ensureSellerRegForm();
    const bo = sf.business_owner, tx = sf.tax_authenticity, wh = sf.warehouse_pickup, co = sf.catalog_ops, po = sf.policies, pd = sf.payment_details;
    const cleanPan = (tx.pan_number || '').replace(/\s+/g, '').toUpperCase();
    const cleanAcct = (pd.account_number || '').replace(/\s+/g, '');
    const cleanIfsc = (pd.ifsc_code || '').replace(/\s+/g, '').toUpperCase();
    if (!bo.brand_name.trim() || !bo.legal_business_name.trim() || !bo.contact_name.trim() || !bo.mobile.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(bo.email.trim()) || !bo.brand_logo || !bo.owner_id_proof.length) {
      toast('Section 1: Complete brand & legal info, logo & owner ID proof.'); return;
    }
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(cleanPan)) {
      toast('Section 2: Enter a valid 10-character PAN (e.g. ABCDE1234F).'); return;
    }
    if (tx.seller_type === 'Authorised Distributor' && !tx.brand_auth_docs.length) {
      toast('Section 2: Authorised Distributors must upload a Brand Authorisation Letter.'); return;
    }
    if (wh.address.trim().length < 5 || !wh.city.trim() || !wh.state.trim() || !wh.pin_code.trim() || !wh.pickup_contact_name.trim() || !wh.pickup_contact_phone.trim()) {
      toast('Section 3: Complete warehouse pickup address, city, state, PIN & contact.'); return;
    }
    if (!co.categories.length || !co.approx_skus.trim() || !(Number(co.avg_price) > 0)) {
      toast('Section 4: Select categories, approx SKUs & average price.'); return;
    }
    if (!po.min_shelf_life.trim() || !po.accept_7day_returns || !sf.authenticity_agreement) {
      toast('Section 5: Enter shelf life and accept both Return & Authenticity pledges.'); return;
    }
    if (!pd.bank_name.trim() || !pd.account_holder_name.trim() || !/^[A-Za-z0-9]{6,34}$/.test(cleanAcct) || !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(cleanIfsc)) {
      toast('Section 6: Enter valid bank name, account holder, account number & 11-char IFSC.'); return;
    }
    sf.submitting = true; render();
    try {
      const res = await apiApplyForPartner({
        role: 'seller',
        name: bo.brand_name.trim(),
        phone: bo.mobile.trim(),
        city: wh.city.trim(),
        price: Number(co.avg_price),
        description: `${bo.legal_business_name.trim()} (${tx.seller_type})`,
        seller_application: {
          business_owner: { ...bo, brand_name: bo.brand_name.trim(), legal_business_name: bo.legal_business_name.trim(), contact_name: bo.contact_name.trim(), mobile: bo.mobile.trim(), email: bo.email.trim() },
          tax_authenticity: { ...tx, pan_number: cleanPan, gstin: (tx.gstin || '').trim().toUpperCase() },
          warehouse_pickup: { ...wh, address: wh.address.trim(), city: wh.city.trim(), state: wh.state.trim(), pin_code: wh.pin_code.trim(), pickup_contact_name: wh.pickup_contact_name.trim(), pickup_contact_phone: wh.pickup_contact_phone.trim() },
          catalog_ops: { ...co, approx_skus: co.approx_skus.trim(), avg_price: Number(co.avg_price), website_or_instagram: (co.website_or_instagram || '').trim() },
          policies: { ...po, min_shelf_life: po.min_shelf_life.trim() },
          payment_details: { bank_name: pd.bank_name.trim(), account_holder_name: pd.account_holder_name.trim(), account_number: cleanAcct, ifsc_code: cleanIfsc, upi_id: (pd.upi_id || '').trim(), bank_proof: pd.bank_proof || [] },
          authenticity_agreement: true,
        },
      });
      if (!state.partnerDrafts) state.partnerDrafts = [];
      state.partnerDrafts.unshift(res);
      state.sellerRegForm = null;
      toast('Seller application submitted for review!');
      await loadPartnerData();
    } catch (err) {
      sf.submitting = false; render();
      toast(err.message || 'Failed to submit seller application');
    }
  }
  else if(f.id === 'partner-apply-form'){
    try {
      const docs = String(d.get('documents')||'').split(',').map(s=>s.trim()).filter(Boolean);
      const ports = String(d.get('portfolio')||'').split(',').map(s=>s.trim()).filter(Boolean);
      const res = await apiApplyForPartner({
        role: ({'Professional':'professional','Salon Owner':'salon_owner','Product Seller':'seller'})[state.partnerRole],
        name: String(d.get('name')).trim(),
        phone: String(d.get('phone')).trim(),
        city: String(d.get('city')).trim(),
        price: parseFloat(String(d.get('price')||'0')),
        description: String(d.get('description')).trim(),
        documents: docs,
        portfolio_links: ports
      });
      if(!state.partnerDrafts) state.partnerDrafts = [];
      state.partnerDrafts.unshift(res);
      toast('Application submitted for curation review!');
      await loadPartnerData();
    } catch (err) {
      toast(err.message || 'Failed to submit application');
    }
  }
  else if(f.id === 'partner-pro-profile-form'){
    try {
      const res = await apiUpdateProfessionalProfile({
        name: String(d.get('name')).trim(),
        audience: String(d.get('audience')),
        specialty: String(d.get('specialty')).trim(),
        experience: String(d.get('experience')).trim(),
        price: parseFloat(String(d.get('price')||'1500')),
        img: String(d.get('img')).trim()
      });
      state.partnerProProfile = res;
      toast('Professional profile updated!');
      await loadPartnerData();
    } catch(err) {
      toast(err.message || 'Failed to update profile');
    }
  }
  else if(f.id === 'partner-salon-service-form'){
    try {
      const editId = String(d.get('service_id') || '').trim();
      const payload = {
        name: String(d.get('name') || '').trim(),
        category: String(d.get('category') || 'Hair').trim(),
        price: parseFloat(String(d.get('price') || '0')),
        duration: String(d.get('duration') || '45 min').trim(),
        audience: String(d.get('audience') || 'unisex'),
        img: String(d.get('img') || '').trim() || null,
        desc: String(d.get('desc') || '').trim()
      };
      if(editId){
        await apiUpdateSalonService(editId, payload);
        toast('Salon service updated!');
      } else {
        await apiCreateSalonService(payload);
        toast('Salon service added to your menu!');
      }
      state.editingPartnerService = null;
      await Promise.allSettled([loadPartnerData(), loadCatalogFeeds()]);
    } catch(err) {
      toast(err.message || 'Failed to save salon service');
    }
  }
  else if(f.id === 'partner-pro-custom-service-form'){
    try {
      const editId = String(d.get('service_id') || '').trim();
      const payload = {
        name: String(d.get('name') || '').trim(),
        category: String(d.get('category') || 'Skin').trim(),
        price: parseFloat(String(d.get('price') || '0')),
        duration: String(d.get('duration') || '45 min').trim(),
        audience: String(d.get('audience') || 'unisex'),
        cities: String(d.get('cities') || '').trim() || null,
        img: String(d.get('img') || '').trim() || null,
        desc: String(d.get('desc') || '').trim()
      };
      if(editId){
        await apiUpdateProfessionalCustomService(editId, payload);
        toast('Custom service updated!');
      } else {
        await apiCreateProfessionalCustomService(payload);
        toast('Custom service published to your profile!');
      }
      state.editingPartnerService = null;
      await Promise.allSettled([loadPartnerData(), loadCatalogFeeds()]);
    } catch(err) {
      toast(err.message || 'Failed to save custom service');
    }
  }
  else if(f.id === 'partner-salon-profile-form'){
    try {
      const res = await apiUpdateSalonProfile({
        name: String(d.get('name')).trim(),
        area: String(d.get('area')).trim(),
        audience: String(d.get('audience')),
        hours: String(d.get('hours')).trim(),
        price: parseFloat(String(d.get('price')||'2000')),
        img: String(d.get('img')).trim(),
        about: String(d.get('about')).trim()
      });
      state.partnerSalonProfile = res;
      toast('Salon studio profile updated!');
      await loadPartnerData();
    } catch(err) {
      toast(err.message || 'Failed to update studio profile');
    }
  }
  else if(f.id === 'partner-staff-add-form'){
    try {
      const res = await apiAddSalonStaff({
        name: String(d.get('name')).trim(),
        specialty: String(d.get('specialty')).trim(),
        img: String(d.get('img')||'').trim() || null
      });
      if(!state.partnerSalonStaff) state.partnerSalonStaff = [];
      state.partnerSalonStaff.push(res);
      toast('Stylist added to salon roster!');
      await loadPartnerData();
    } catch(err) {
      toast(err.message || 'Failed to add stylist');
    }
  }
  else if(f.id === 'partner-seller-product-form'){
    try {
      const res = await apiCreateSellerProduct({
        brand: String(d.get('brand')).trim(),
        audience: String(d.get('audience')),
        name: String(d.get('name')).trim(),
        category: String(d.get('category')).trim(),
        price: parseFloat(String(d.get('price')||'0')),
        stock: parseInt(String(d.get('stock')||'50'), 10),
        tag: String(d.get('tag')||'').trim(),
        img: String(d.get('img')).trim(),
        description: String(d.get('description')).trim()
      });
      if(!state.partnerSellerProducts) state.partnerSellerProducts = [];
      state.partnerSellerProducts.unshift(res);
      render();
      toast('Product created and listed!');
      await loadPartnerData();
    } catch(err) {
      toast(err.message || 'Failed to create product');
    }
  }
  else if(f.id === 'partner-seller-listing-form'){
    try {
      const res = await apiCreateSellerListing({
        product_id: String(d.get('product_id')).trim(),
        sku: String(d.get('sku')).trim(),
        price: parseFloat(String(d.get('price')||'0')),
        stock: parseInt(String(d.get('stock')||'50'), 10),
        min_order_qty: parseInt(String(d.get('min_order_qty')||'1'), 10)
      });
      if(!state.partnerSellerListings) state.partnerSellerListings = [];
      state.partnerSellerListings.unshift(res);
      toast('Marketplace listing added and live!');
      await loadPartnerData();
    } catch(err) {
      toast(err.message || 'Failed to create marketplace listing');
    }
  }
  else if(f.id === 'partner-form'){
    state.partnerProfiles[state.partnerRole] = {
      name: String(d.get('name')).trim(),
      email: String(d.get('email')).trim(),
      phone: String(d.get('phone')).trim(),
      city: String(d.get('city')).trim()
    };
    persist();
    render();
    toast('Partner details saved');
  }
  else if(f.id === 'listing-form'){
    try {
      const draft = await apiCreatePartnerDraft({
        role: state.partnerRole,
        name: String(d.get('name')).trim(),
        price: Number(d.get('price')),
        description: String(d.get('description')).trim()
      });
      state.partnerDrafts.push(draft);
      state.modal = null;
      persist();
      render();
      toast('Draft listing saved');
    } catch (err) {
      toast(err.message || 'Failed to save draft');
    }
  }
  else if(f.id === 'review-form'){
    const [itemId, itemType] = (String(d.get('item_select') || 's1:::service')).split(':::');
    const rating = parseFloat(String(d.get('rating') || '5'));
    const comment = String(d.get('comment')).trim();
    try {
      const review = await apiCreateReview(itemId, itemType, rating, comment);
      state.reviews.unshift(review);
      state.modal = null;
      persist();
      render();
      toast('Thank you for sharing your review!');
    } catch (err) {
      toast(err.message || 'Failed to submit review');
    }
  }
  else if(f.id === 'delete-my-account-form'){
    const confirmation = String(d.get('confirmation') || '').trim();
    const reason = String(d.get('reason') || '').trim();
    if (confirmation.toUpperCase() !== 'DELETE') { toast('Type DELETE to confirm'); return; }
    try {
      await apiDeleteMyAccount({ confirmation, reason, source_panel: 'web_profile' });
      tokenStorage.remove();
      tokenStorage.removeRefresh();
      state.signedIn = false;
      state.user = null;
      state.view = 'landing';
      persist();
      render();
      toast('Your account has been deleted');
    } catch (err) {
      toast(err.message || 'Could not delete account');
    }
  }
  else if(f.id === 'support-ticket-form'){
    try {
      const created = await apiSubmitSupportInquiry({
        name: String(d.get('name') || '').trim(),
        email: String(d.get('email') || '').trim(),
        category: String(d.get('category') || 'general'),
        subject: String(d.get('subject') || '').trim(),
        message: String(d.get('message') || '').trim(),
      });
      if (state.signedIn) {
        state.myTickets = [created, ...(state.myTickets || [])];
      }
      f.reset();
      toast('Support ticket #' + created.id + ' submitted');
      render();
    } catch (err) {
      toast(err.message || 'Could not submit ticket');
    }
  }
  else if(f.id === 'admin-coupon-form'){
    try {
      await apiAdminCreateCoupon({
        code: String(d.get('code') || '').trim().toUpperCase(),
        discount_percent: Number(d.get('discount_percent') || 10),
        max_discount: Number(d.get('max_discount') || 300),
        min_order_amount: Number(d.get('min_order_amount') || 0),
        description: String(d.get('description') || '').trim(),
        is_active: true,
      });
      state.adminCoupons = await apiAdminGetCoupons();
      f.reset();
      toast('Coupon created');
      render();
    } catch (err) { toast(err.message || 'Coupon creation failed'); }
  }
  else if(f.id === 'admin-cms-form'){
    try {
      const updated = await apiAdminUpdateCms({
        announcement_enabled: String(d.get('announcement_enabled') || 'false'),
        announcement_text: String(d.get('announcement_text') || '').trim(),
        featured_coupon: String(d.get('featured_coupon') || 'GLAM10').trim().toUpperCase(),
        support_hours: String(d.get('support_hours') || '').trim(),
        support_phone: String(d.get('support_phone') || '').trim(),
        support_email: String(d.get('support_email') || '').trim(),
        maintenance_notice: String(d.get('maintenance_notice') || '').trim(),
      });
      state.adminCms = updated;
      state.siteCms = updated;
      toast('Site CMS settings published live');
      render();
    } catch (err) { toast(err.message || 'Could not save CMS settings'); }
  }
  else if(f.id === 'admin-broadcast-form'){
    const target = String(d.get('target') || 'all');
    const target_email = String(d.get('target_email') || '').trim();
    const title = String(d.get('title') || '').trim();
    const body = String(d.get('body') || '').trim();
    const cta_label = String(d.get('cta_label') || '').trim();
    const channels = d.getAll('channels').map(c => String(c));
    const recipient_ids = d.getAll('recipient_ids').map(x => Number(x)).filter(n => Number.isFinite(n));
    if(!title || !body){ toast('Title and message are required'); return; }
    if(!channels.length){ toast('Pick at least one channel'); return; }
    if(target === 'email' && !target_email.includes('@')){ toast('Enter a valid email address'); return; }
    if(target === 'selected' && !recipient_ids.length){ toast('Check at least one recipient'); return; }
    try {
      const res = await apiSendAdminBroadcast({
        target,
        target_email: target==='email'?target_email:undefined,
        recipient_ids: target==='selected'?recipient_ids:undefined,
        channels,
        cta_label: cta_label || undefined,
        title,
        body,
        type:'system'
      });
      toast('Sent: ' + res.users_notified + ' users · Push ' + res.push_accepted + ' · Email ' + (res.email_sent || 0));
      f.reset();
      await loadAdminData();
    } catch(err){
      toast('Broadcast failed: ' + (err.message || 'Server error'));
    }
  }
  else if(f.id === 'admin-reject-form'){
    const reason = String(d.get('reason')).trim();
    if(!state.selectedDraftId || !reason){
      toast('Rejection reason is required');
      return;
    }
    try {
      const res = await apiRejectPartnerDraft(state.selectedDraftId, reason);
      const idx = (state.adminDrafts || []).findIndex(d => d.id === state.selectedDraftId);
      if (idx !== -1) state.adminDrafts[idx] = res;
      state.modal = null;
      state.selectedDraftId = null;
      toast('Partner application rejected');
      try {
        state.adminAuditLogs = await apiGetAuditLogs();
      } catch {}
      render();
    } catch (err) {
      toast('Failed to reject application: ' + (err.message || 'Server error'));
    }
  }
});

let locationSearchTimer = null;
let locationSearchSeq = 0;
function hideLocationAutocomplete() {
  const dd = document.getElementById('location-autocomplete-list');
  if (dd) {
    dd.hidden = true;
  }
}

document.addEventListener('pointerdown', e => {
  const dd = document.getElementById('location-autocomplete-list');
  if (dd && !dd.hidden && !e.target.closest('.gg-loc-field')) {
    hideLocationAutocomplete();
  }
});

document.addEventListener('focusout', e => {
  if (e.target && e.target.id === 'location-search-input') {
    setTimeout(() => {
      if (!document.activeElement?.closest('.gg-loc-field')) {
        hideLocationAutocomplete();
      }
    }, 160);
  }
});

document.addEventListener('input', e => {
  if (e.target.matches('[data-sidebar-filter]')) {
    const q = e.target.value.trim().toLowerCase();
    const sidebar = e.target.closest('#dash-sidebar-drawer');
    if (!sidebar) return;
    let visibleTotal = 0;
    sidebar.querySelectorAll('.dash-nav-group-wrap').forEach(group => {
      let visibleInGroup = 0;
      group.querySelectorAll('.dash-nav-btn').forEach(btn => {
        const hay = btn.dataset.navLabel || '';
        const match = !q || hay.includes(q);
        btn.hidden = !match;
        if (match) { visibleInGroup++; visibleTotal++; }
      });
      group.hidden = visibleInGroup === 0;
    });
    const emptyEl = sidebar.querySelector('[data-sidebar-empty]');
    if (emptyEl) emptyEl.hidden = visibleTotal > 0;
    return;
  }
  if (e.target.id === 'bc-title-input') {
    const val = e.target.value.trim() || 'Weekend Glow Offer';
    const p1 = document.getElementById('bc-prev-title');
    const p2 = document.getElementById('bc-prev-push-title');
    if (p1) p1.textContent = val;
    if (p2) p2.textContent = val;
    return;
  }
  if (e.target.id === 'bc-body-input') {
    const val = e.target.value.trim() || 'Your message preview updates as you type.';
    const p1 = document.getElementById('bc-prev-body');
    const p2 = document.getElementById('bc-prev-push-body');
    if (p1) p1.textContent = val;
    if (p2) p2.textContent = val;
    return;
  }
  if (e.target.dataset.specField) {
    const form = ensureSpecialistRegForm();
    const parts = e.target.dataset.specField.split('.');
    if (parts.length === 2 && form[parts[0]]) {
      form[parts[0]][parts[1]] = parts[1] === 'ifsc_code' ? e.target.value.toUpperCase() : e.target.value;
    } else if (parts.length === 1) {
      form[parts[0]] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    }
    return;
  }
  if (e.target.dataset.sellerField) {
    const form = ensureSellerRegForm();
    const parts = e.target.dataset.sellerField.split('.');
    if (parts.length === 2 && form[parts[0]]) {
      const upper = parts[1] === 'ifsc_code' || parts[1] === 'pan_number' || parts[1] === 'gstin';
      form[parts[0]][parts[1]] = e.target.type === 'checkbox' ? e.target.checked : (upper ? e.target.value.toUpperCase() : e.target.value);
    } else if (parts.length === 1) {
      form[parts[0]] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    }
    return;
  }
  if (e.target.dataset.salonField) {
    const form = ensureSalonRegForm();
    const [sec, key] = e.target.dataset.salonField.split('.');
    if (form[sec] && key) {
      form[sec][key] = key === 'ifsc_code' ? e.target.value.toUpperCase() : e.target.value;
    }
    return;
  }
  if (e.target.dataset.salonService) {
    const form = ensureSalonRegForm();
    const [idxStr, key] = e.target.dataset.salonService.split('.');
    const row = form.services_pricing.services[Number(idxStr)];
    if (row && key) row[key] = e.target.value;
    return;
  }
  if (e.target.dataset.salonStaff) {
    const form = ensureSalonRegForm();
    const [idxStr, key] = e.target.dataset.salonStaff.split('.');
    const row = form.staff_details.staff[Number(idxStr)];
    if (row && key) row[key] = e.target.value;
    return;
  }
  if(e.target.id === 'location-search-input'){
    clearTimeout(locationSearchTimer);
    locationLookupSeq++;
    if (locationDraft) { locationDraft.pending = false; locationDraft.label = e.target.value; locationDraft.city = ''; locationDraft.coords = null; }
    const save = document.querySelector('#location-form button[type="submit"]');
    if (save) save.disabled = false;
    const seq = ++locationSearchSeq;
    const val = e.target.value;
    const dd = document.getElementById('location-autocomplete-list');
    if(!dd) return;
    if(val.trim().length < 2){
      dd.hidden = true;
      dd.innerHTML = '';
      return;
    }
    dd.hidden = false;
    dd.innerHTML = '<div class="gg-loc-status">Searching locations…</div>';
    locationSearchTimer = setTimeout(async () => {
      const results = await searchLocationSuggestions(val);
      if(seq !== locationSearchSeq) return;
      const box = document.getElementById('location-autocomplete-list');
      if(!box) return;
      if(!results.length){
        box.innerHTML = '<div class="gg-loc-status">No matching places found</div>';
        return;
      }
      box.innerHTML = results.map(item =>
        '<button type="button" class="gg-loc-option" role="option" data-action="location-pick" data-label="' + esc(item.full) + '" data-city="' + esc(item.city || '') + '" data-lat="' + item.lat + '" data-lng="' + item.lng + '">' +
          icon('pin', 15) +
          '<span><strong>' + esc(item.label) + '</strong>' + (item.sub ? '<small>' + esc(item.sub) + '</small>' : '') + '</span>' +
        '</button>'
      ).join('');
    }, 260);
    return;
  }
  if(e.target.dataset.dashboardSearch){
    const query = e.target.value.trim().toLowerCase();
    const panel = e.target.closest('.dashboard-panel, .admin-panel');
    panel?.querySelectorAll(e.target.dataset.dashboardSearch).forEach(row => { row.hidden = !row.textContent.toLowerCase().includes(query); });
  }
  if(e.target.id === 'ai-chat-input'){
    state.aiChatDraft = e.target.value;
    return;
  }
  if(e.target.id === 'auth-otp-input' || e.target.id === 'auth-reset-code-input'){
    const cleaned = String(e.target.value || '').replace(/\D/g, '').slice(0, 6);
    if (e.target.value !== cleaned) e.target.value = cleaned;
    return;
  }
  if(e.target.id === 'global-search'){
    state.query = e.target.value;
    state.searchShowAll = false;
    const focus = e.target.selectionStart;
    render();
    const input = document.getElementById('global-search');
    input?.focus();
    input?.setSelectionRange(focus, focus);
  }
  if(e.target.id === 'admin-user-search'){
    state.adminUserSearch = e.target.value;
    const focus = e.target.selectionStart;
    render();
    const input = document.getElementById('admin-user-search');
    input?.focus();
    input?.setSelectionRange(focus, focus);
  }
  if(e.target.dataset.filterExp && (e.target.dataset.filterField === 'minPrice' || e.target.dataset.filterField === 'maxPrice')){
    const exp = e.target.dataset.filterExp;
    const mode = e.target.dataset.filterMode;
    const field = e.target.dataset.filterField;
    const raw = String(e.target.value || '').replace(/[^0-9]/g, '');
    const pos = Math.min(raw.length, e.target.selectionStart ?? raw.length);
    const fid = e.target.id;
    if(mode === 'draft'){
      if(!state.filterDrawerDraft) state.filterDrawerDraft = { ...getFiltersForExp(exp) };
      state.filterDrawerDraft[field] = raw;
    } else {
      const cur = getFiltersForExp(exp);
      cur[field] = raw;
      applyFiltersToExp(exp, cur);
    }
    render();
    const restored = fid ? document.getElementById(fid) : null;
    if(restored){
      restored.focus();
      try { restored.setSelectionRange(pos, pos); } catch {}
    }
  }
});

document.addEventListener('change', async e => {
  if (e.target.dataset.specField) {
    const form = ensureSpecialistRegForm();
    const parts = e.target.dataset.specField.split('.');
    if (parts.length === 2 && form[parts[0]]) {
      form[parts[0]][parts[1]] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    } else if (parts.length === 1) {
      form[parts[0]] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    }
    return;
  }
  if (e.target.dataset.sellerField) {
    const form = ensureSellerRegForm();
    const parts = e.target.dataset.sellerField.split('.');
    if (parts.length === 2 && form[parts[0]]) {
      form[parts[0]][parts[1]] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
      if (e.target.dataset.sellerField === 'tax_authenticity.seller_type') render();
    } else if (parts.length === 1) {
      form[parts[0]] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    }
    return;
  }
  if (e.target.dataset.salonField || e.target.dataset.salonService || e.target.dataset.salonStaff) {
    const form = ensureSalonRegForm();
    if (e.target.dataset.salonField) {
      const [sec, key] = e.target.dataset.salonField.split('.');
      if (form[sec] && key) form[sec][key] = e.target.value;
    } else if (e.target.dataset.salonService) {
      const [idxStr, key] = e.target.dataset.salonService.split('.');
      const row = form.services_pricing.services[Number(idxStr)];
      if (row && key) row[key] = e.target.value;
    } else if (e.target.dataset.salonStaff) {
      const [idxStr, key] = e.target.dataset.salonStaff.split('.');
      const row = form.staff_details.staff[Number(idxStr)];
      if (row && key) row[key] = e.target.value;
    }
    return;
  }
  if (e.target.classList.contains('salon-file-input')) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const formScope = e.target.dataset.uploadForm || 'salon';
    const bucket = e.target.dataset.uploadBucket;
    const idx = e.target.dataset.uploadIdx === '' ? null : Number(e.target.dataset.uploadIdx);
    const multiple = e.target.dataset.uploadMultiple === '1';
    const form = formScope === 'specialist' ? ensureSpecialistRegForm() : formScope === 'seller' ? ensureSellerRegForm() : ensureSalonRegForm();
    form.uploadingKey = idx === null ? bucket : `${bucket}:${idx}`;
    render();
    try {
      const uploaded = [];
      for (const file of files) {
        const res = await apiUploadPartnerFile(file, bucket);
        uploaded.push(res);
      }
      if (formScope === 'specialist') {
        const existing = multiple ? [...getSpecRegFilesAt(form, bucket)] : [];
        setSpecRegFilesAt(form, bucket, multiple ? [...existing, ...uploaded] : [uploaded[0]]);
      } else if (formScope === 'seller') {
        const existing = multiple ? [...getSellerRegFilesAt(form, bucket)] : [];
        setSellerRegFilesAt(form, bucket, multiple ? [...existing, ...uploaded] : [uploaded[0]]);
      } else {
        const existing = multiple ? [...getSalonRegFilesAt(form, bucket, idx)] : [];
        setSalonRegFilesAt(form, bucket, multiple ? [...existing, ...uploaded] : [uploaded[0]], idx);
      }
      toast(`Uploaded ${uploaded.length} file${uploaded.length > 1 ? 's' : ''}`);
    } catch (err) {
      toast(err.message || 'File upload failed');
    } finally {
      form.uploadingKey = '';
      render();
    }
    return;
  }
  if(e.target.dataset.filterExp && e.target.dataset.filterField && e.target.dataset.filterField !== 'minPrice' && e.target.dataset.filterField !== 'maxPrice'){
    const exp = e.target.dataset.filterExp;
    const mode = e.target.dataset.filterMode;
    const field = e.target.dataset.filterField;
    const fid = e.target.id;
    let val = e.target.value;
    if(field === 'availability'){
      const scope = e.target.closest('.filter-sidebar, .filter-drawer') || document;
      const checked = Array.from(scope.querySelectorAll('input[data-filter-field="availability"]:checked')).map(x => x.value);
      val = checked.length === 1 ? checked[0] : 'all';
    }
    if(mode === 'draft'){
      if(!state.filterDrawerDraft) state.filterDrawerDraft = { ...getFiltersForExp(exp) };
      state.filterDrawerDraft[field] = val;
    } else {
      const cur = getFiltersForExp(exp);
      cur[field] = val;
      applyFiltersToExp(exp, cur);
      persist();
    }
    render();
    if(fid) document.getElementById(fid)?.focus();
    else {
      const match = document.querySelector((mode === 'draft' ? '#exp-filter-drawer' : '#exp-filter-panel-' + exp) + ' input[data-filter-field="' + field + '"][value="' + CSS.escape(e.target.value) + '"]');
      match?.focus();
    }
    return;
  }
  if(e.target.id === 'checkout-address'){
    state.selectedCheckoutAddressIdx = Number(e.target.value || 0);
    invalidateCheckoutState(false);
  }
  if(e.target.id === 'admin-bc-target'){
    const wrap = document.getElementById('admin-bc-email-wrap');
    if(wrap) wrap.hidden = e.target.value !== 'email';
  }
  if(e.target.classList.contains('admin-role-select') && e.target.dataset.userId){
    const userId = Number(e.target.dataset.userId);
    const newRole = e.target.value;
    if(!confirm('Change this user’s role to '+newRole+'?')) { render(); return; }
    try {
      const res = await apiUpdateUserRole(userId, newRole);
      const idx = (state.adminUsers || []).findIndex(u => u.id === userId);
      if (idx !== -1) state.adminUsers[idx] = res;
      toast(`User role updated to ${newRole}`);
      try {
        state.adminAuditLogs = await apiGetAuditLogs();
      } catch {}
      render();
    } catch (err) {
      toast('Failed to update role: ' + (err.message || 'Server error'));
      render();
    }
  }
});

window.addEventListener('scroll', () => {
  if (state.view !== 'landing' || Date.now() < scrollLockUntil) return;
  const targets = state.experience === 'shop'
    ? ['shop-categories', 'bestsellers']
    : state.experience === 'salon'
    ? ['salons', 'salon-categories']
    : ['categories', 'popular', 'professionals', 'how'];
  let current = 'landing';
  if (window.scrollY > 180) {
    for (const id of targets) {
      const sec = document.getElementById(id);
      if (sec && sec.getBoundingClientRect().top <= 160) current = id;
    }
  }
  if (state.activeNav !== current) {
    state.activeNav = current;
    syncSubnavActive();
  }
}, { passive: true });

window.addEventListener('hashchange', () => {
  if(applyRouteFromLocation()){
    render();
    return;
  }
  if(window.location.hash === '#admin'){
    if(state.user?.role === 'admin' && state.signedIn){
      state.view = 'admin';
      render();
      loadAdminData();
    } else {
      toast('Unauthorized access. Administrator privileges required.');
    }
  } else if(window.location.hash === '#salon' || window.location.hash === '#partner' || window.location.hash === '#partners'){
    if(!requireAuth({ view: 'partner' }, 'Sign in to access the Salon & Partner Portal')) return;
    state.view = 'partner';
    const roleMap = { seller:'Product Seller', salon_owner:'Salon Owner', professional:'Professional' };
    state.partnerRole = roleMap[state.user?.role] || (window.location.hash === '#salon' ? 'Salon Owner' : state.partnerRole);
    state.partnerTab = state.user?.role === 'customer' ? 'Registration' : 'Overview';
    render();
    loadPartnerData();
  }
});

document.addEventListener('keydown', e => {
  if(e.key === 'Tab'){
    const filterDrawer = state.filterDrawerOpen ? document.getElementById('exp-filter-drawer') : null;
    const dashDrawer = state.dashDrawerOpen ? document.getElementById('dash-sidebar-drawer') : null;
    const mobileDrawer = state.mobileMenu ? document.getElementById('mobile-menu-drawer') : null;
    const activeModal = state.modal ? document.querySelector('.modal') : null;
    if(filterDrawer) trapFocusIn(filterDrawer, e);
    else if(dashDrawer) trapFocusIn(dashDrawer, e);
    else if(mobileDrawer) trapFocusIn(mobileDrawer, e);
    else if(activeModal) trapFocusIn(activeModal, e);
  }
  if(e.key === 'Escape' && state.dashDrawerOpen){
    state.dashDrawerOpen = false;
    render();
    document.getElementById('dash-drawer-trigger')?.focus();
    return;
  }
  if(e.key === 'Escape' && state.view === 'public' && state.publicMenu){
    state.publicMenu = false;
    render();
    document.querySelector('.public-menu-toggle')?.focus();
  }
  if(e.key === 'Escape' && state.filterDrawerOpen){
    state.filterDrawerOpen = false;
    state.filterDrawerDraft = null;
    render();
    document.getElementById('exp-filter-trigger')?.focus();
    return;
  }
  if(e.key === 'Escape' && state.mobileMenu){
    state.mobileMenu = false;
    render();
    document.getElementById('mobile-menu-trigger')?.focus();
    return;
  }
  if(e.key === 'Escape'){
    const dd = document.getElementById('location-autocomplete-list');
    if (dd && !dd.hidden && document.activeElement?.id === 'location-search-input') {
      e.preventDefault();
      hideLocationAutocomplete();
      return;
    }
  }
  if(e.key === 'Escape' && (state.modal || state.menu)){
    state.modal = null;
    state.menu = false;
    render();
  }
  if((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'){
    e.preventDefault();
    state.modal = 'search';
    render();
    setTimeout(()=>document.getElementById('global-search')?.focus(),20);
  }
  if((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && document.activeElement?.classList?.contains('pdp-tab')){
    const tabs = Array.from(document.querySelectorAll('.pdp-tab'));
    const idx = tabs.indexOf(document.activeElement);
    if(idx !== -1){
      e.preventDefault();
      const next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.click();
      next.focus();
    }
  }
});

function applyDeepLinkRoute(route) {
  if (!route) return;
  if (route.productId) {
    state.experience = 'shop';
    state.selectedProduct = route.productId;
    state.productVariant = null;
    state.pdpTab = 'details';
    state.view = 'product-detail';
    ensureProductExtras(route.productId);
    render();
    return;
  }
  if (route.salonId) {
    state.experience = 'salon';
    state.selectedSalon = route.salonId;
    state.view = 'salon-detail';
    render();
    return;
  }
  if (route.serviceId) {
    state.experience = 'home';
    state.selectedService = route.serviceId;
    state.view = 'service-detail';
    render();
    return;
  }
  if (route.view === 'partner') {
    if (route.partnerRole) state.partnerRole = route.partnerRole;
    if (!requireAuth({ view: 'partner', partnerRole: state.partnerRole }, 'Sign in to access Partner Portal')) return;
    state.view = 'partner';
    render();
    void loadPartnerData();
    return;
  }
  if (route.experience) {
    state.experience = route.experience;
    state.view = 'landing';
    state.activeNav = 'landing';
    persist();
    render();
    return;
  }
  if (route.view) {
    state.view = route.view;
    render();
  }
}

function handleNativeBackButton() {
  const step = resolveBackNavigationStep({
    aiChatOpen: state.aiChatOpen,
    publicMenu: state.publicMenu,
    filterDrawerOpen: state.filterDrawerOpen,
    mobileMenu: state.mobileMenu,
    menu: state.menu,
    appDownloadModal: state.appDownloadModal,
    modal: state.modal,
    checkoutBusy: state.checkoutBusy,
    bookingBusy: state.bookingBusy,
    view: state.view,
  });
  switch (step.action) {
    case 'block_busy':
      toast('Please finish or cancel the active payment before leaving.');
      return step;
    case 'close_ai_chat':
      state.aiChatOpen = false;
      render();
      return step;
    case 'close_public_menu':
      state.publicMenu = false;
      render();
      return step;
    case 'close_filter_drawer':
      state.filterDrawerOpen = false;
      state.filterDrawerDraft = null;
      render();
      return step;
    case 'close_mobile_menu':
      state.mobileMenu = false;
      render();
      return step;
    case 'close_menu':
      state.menu = false;
      render();
      return step;
    case 'close_app_download':
      state.appDownloadModal = false;
      render();
      return step;
    case 'close_modal':
      state.modal = null;
      render();
      return step;
    case 'go_view':
      navigate(step.view);
      return step;
    default:
      return step;
  }
}

async function reconcileMobileStateOnResume() {
  if (!state.signedIn || nativePaymentInFlight) return;
  try {
    const [myB, myO, myN] = await Promise.allSettled([
      apiGetMyBookings(),
      apiGetMyOrders(),
      apiGetNotifications(),
    ]);
    if (myB.status === 'fulfilled' && Array.isArray(myB.value)) {
      state.bookings = myB.value;
      if (state.pendingBooking?.booked?.id) {
        const synced = myB.value.find(b => b.id === state.pendingBooking.booked.id);
        if (synced && (synced.payment_status === 'completed' || synced.status === 'confirmed')) {
          state.pendingBooking = null;
          state.pendingBookingKey = null;
          state.bookingNotice = null;
        }
      }
    }
    if (myO.status === 'fulfilled' && Array.isArray(myO.value)) {
      state.orders = myO.value;
      if (state.pendingCheckoutOrder?.id) {
        const syncedOrder = myO.value.find(o => o.id === state.pendingCheckoutOrder.id);
        if (syncedOrder && syncedOrder.payment_status === 'completed') {
          state.pendingCheckoutOrder = null;
          state.paymentNotice = null;
        }
      }
    }
    if (myN.status === 'fulfilled' && Array.isArray(myN.value)) {
      state.notifications = myN.value;
    }
    persist();
    if (canSafelyBackgroundRender()) render();
  } catch {}
}

let stitchSplashTimer = null;

function maybePromptLocationOnce() {
  if (state.locationPrompted || state.locationManuallySet) return;
  if (state.modal || state.view !== 'landing') return;
  state.locationPrompted = true;
  persist();
  locationDraft = {
    label: state.location,
    city: state.locationCity || 'Bengaluru',
    coords: state.userCoords,
    pending: false,
  };
  state.modal = 'location';
  render();
}

// Initial boot and background live sync
async function init() {
  await initSecureTokenStorage();
  if ((tokenStorage.get() || tokenStorage.getRefresh()) && saved.signedIn) {
    state.signedIn = true;
  } else if (isNativeApp() && !tokenStorage.get() && !tokenStorage.getRefresh()) {
    state.signedIn = false;
  }

  applyRouteFromLocation();
  if(window.location.hash === '#admin' && state.user?.role === 'admin' && state.signedIn){
    state.view = 'admin';
  } else if((window.location.hash === '#salon' || window.location.hash === '#partner' || window.location.hash === '#partners') && state.signedIn){
    state.view = 'partner';
    const roleMap = { seller:'Product Seller', salon_owner:'Salon Owner', professional:'Professional' };
    state.partnerRole = roleMap[state.user?.role] || (window.location.hash === '#salon' ? 'Salon Owner' : state.partnerRole);
    state.partnerTab = state.user?.role === 'customer' ? 'Registration' : 'Overview';
    loadPartnerData();
  } else if (isStitchMobileMode() && state.view === 'landing' && !window.location.hash) {
    let seenIntro = false;
    try { seenIntro = localStorage.getItem('glamgo-stitch-intro-seen') === '1'; } catch {}
    if (!seenIntro) {
      state.view = 'splash';
      state.onboardingStep = 1;
      clearTimeout(stitchSplashTimer);
      stitchSplashTimer = setTimeout(() => {
        if (state.view === 'splash') {
          state.view = 'onboarding';
          state.onboardingStep = 1;
          render();
        }
      }, 1700);
    }
  }
  render();
  setTimeout(maybePromptLocationOnce, 350);

  void initNativeShell({
    onBackButton: handleNativeBackButton,
    onExitHint: () => toast('Press back again to exit GlamGo'),
    onDeepLink: applyDeepLinkRoute,
    onNetworkChange: connected => {
      const wasOffline = state.isOffline;
      state.isOffline = !connected;
      if (!connected && !nativePaymentInFlight) {
        state.checkoutBusy = false;
        state.bookingBusy = false;
      }
      if (connected && (wasOffline || Object.values(state.catalogErrors || {}).some(Boolean))) {
        void loadCatalogFeeds();
      }
      if (canSafelyBackgroundRender()) render();
    },
    onAppResume: () => {
      const online = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
      state.isOffline = !online;
      if (!nativePaymentInFlight) {
        state.checkoutBusy = false;
        state.bookingBusy = false;
      }
      void reconcileMobileStateOnResume();
      if (online && Object.values(state.catalogErrors || {}).some(Boolean)) {
        void loadCatalogFeeds();
      }
    },
  });

  if (typeof window !== 'undefined' && !isNativeApp()) {
    window.addEventListener('offline', () => { state.isOffline = true; if (canSafelyBackgroundRender()) render(); });
    window.addEventListener('online', () => { state.isOffline = false; void loadCatalogFeeds(); if (canSafelyBackgroundRender()) render(); });
    let lastStitchMobile = isStitchMobileMode();
    let resizeRaf = null;
    window.addEventListener('resize', () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        const nextMode = isStitchMobileMode();
        if (nextMode !== lastStitchMobile) {
          lastStitchMobile = nextMode;
          render();
        }
      });
    });
  }

  try {
    const hydrateSession = async () => {
      if (!tokenStorage.get() && !tokenStorage.getRefresh()) return;
      try {
        const me = await apiGetMe();
        state.user = { id: me.id, name: me.name, email: me.email, phone: me.phone, role: me.role };
        state.addresses = me.addresses || state.addresses;
        state.signedIn = true;
        const [myB, myO, myN, myR, myRw, myTk] = await Promise.allSettled([
          apiGetMyBookings(),
          apiGetMyOrders(),
          apiGetNotifications(),
          apiGetMyReviews(),
          apiGetMyRewards(),
          apiGetMySupportInquiries()
        ]);
        if(myB.status === 'fulfilled') state.bookings = myB.value;
        if(myO.status === 'fulfilled') state.orders = myO.value;
        if(myN.status === 'fulfilled') state.notifications = myN.value;
        if(myR.status === 'fulfilled') state.reviews = myR.value;
        if(myTk.status === 'fulfilled' && Array.isArray(myTk.value)) state.myTickets = myTk.value;
        if(myRw.status === 'fulfilled' && myRw.value){
          state.walletCredits = Number(myRw.value.wallet_credits || 0);
          state.referralCode = myRw.value.referral_code || state.referralCode;
        }
        persist();

        if(me.role === 'admin'){
          if(window.location.hash === '#admin' || window.location.pathname === '/admin'){
            state.view = 'admin';
          }
          await loadAdminData();
        }
      } catch (sessionErr) {
        if (sessionErr?.authInvalid === true || (sessionErr?.status === 401 && !sessionErr?.isNetworkError && !tokenStorage.getRefresh())) {
          tokenStorage.remove();
          tokenStorage.removeRefresh();
          state.signedIn = false;
          persist();
        }
      }
      if (canSafelyBackgroundRender()) render();
    };

    apiGetPublicCms().then((cms) => {
      if (cms) {
        state.siteCms = cms;
        if (canSafelyBackgroundRender()) render();
      }
    }).catch(() => {});
    await Promise.allSettled([loadCatalogFeeds(), hydrateSession()]);
    if (canSafelyBackgroundRender()) render();
  } catch (err) {
    console.warn('[GlamGo] Live sync initialization notice:', err);
  } finally {
    void hideNativeSplash();
  }
}

// Global image fallback handler so broken/failed images never leave empty spaces
if (typeof document !== 'undefined') {
  document.addEventListener('error', (event) => {
    const img = event?.target;
    if (!img || img.tagName !== 'IMG' || img.dataset.fallbackApplied === '1') return;
    img.dataset.fallbackApplied = '1';
    const hint = `${img.className || ''} ${img.alt || ''} ${img.closest('[data-action]')?.dataset?.action || ''}`.toLowerCase();
    let fallback = './assets/home-editorial.webp';
    if (hint.includes('logo') || hint.includes('glamgo')) fallback = './assets/glamgo-logo.png';
    else if (hint.includes('salon') || hint.includes('parlour') || hint.includes('atelier')) fallback = './assets/salon-editorial.webp';
    else if (hint.includes('product') || hint.includes('shop') || hint.includes('serum') || hint.includes('lipstick') || hint.includes('oil') || hint.includes('cream')) fallback = './assets/shop-editorial.webp';
    img.src = fallback;
  }, true);
}

init();
