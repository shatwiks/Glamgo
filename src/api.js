import { resolveMobileApiBase } from './mobile/helpers.js';
import { isNativeApp, secureTokenStorage } from './mobile/storage.js';

function resolveApiBase() {
  const hasWindow = typeof window !== 'undefined';
  const loc = hasWindow ? window.location : null;
  const envApiUrl = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL;
  return resolveMobileApiBase({
    hostname: loc?.hostname || '',
    protocol: loc?.protocol || '',
    windowApiUrl: hasWindow ? window.GLAMGO_API_URL : '',
    envApiUrl: envApiUrl || '',
    isNative: isNativeApp(),
  });
}

const API_BASE = resolveApiBase();
const HEALTH_LIVE_URL = API_BASE.replace(/\/api\/v1\/?$/, '') + '/health/live';
const DEFAULT_API_TIMEOUT_MS = 65000;
const WARM_WINDOW_MS = 10 * 60 * 1000;
const COLD_RETRY_DELAY_MS = 3500;

let lastWarmAt = 0;
let wakePromise = null;
let inFlightRefreshPromise = null;

async function refreshAccessTokenSingleFlight() {
  const refreshToken = tokenStorage.getRefresh();
  if (!refreshToken) return { status: 'invalid' };
  if (inFlightRefreshPromise) return inFlightRefreshPromise;

  inFlightRefreshPromise = (async () => {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const refreshRes = await fetchWithTimeout(`${API_BASE}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: refreshToken })
        });
        if (refreshRes.status === 401 || refreshRes.status === 403) {
          tokenStorage.remove();
          tokenStorage.removeRefresh();
          return { status: 'invalid' };
        }
        if (refreshRes.status === 429 || refreshRes.status >= 502) {
          if (attempt === 0) {
            await delay(COLD_RETRY_DELAY_MS);
            continue;
          }
          return { status: 'transient' };
        }
        if (!refreshRes.ok) {
          return { status: 'transient' };
        }
        const ct = String(refreshRes.headers?.get?.('content-type') || '').toLowerCase();
        if (ct.includes('text/html')) {
          if (attempt === 0) {
            await delay(COLD_RETRY_DELAY_MS);
            continue;
          }
          return { status: 'transient' };
        }
        const text = await refreshRes.text();
        if (text.trimStart().startsWith('<')) {
          if (attempt === 0) {
            await delay(COLD_RETRY_DELAY_MS);
            continue;
          }
          return { status: 'transient' };
        }
        const refreshData = text ? JSON.parse(text) : null;
        if (refreshData?.access_token) {
          tokenStorage.set(refreshData.access_token);
          tokenStorage.setRefresh(refreshData.refresh_token || refreshToken);
          lastWarmAt = Date.now();
          return { status: 'ok', token: refreshData.access_token };
        }
        return { status: 'transient' };
      } catch (refreshErr) {
        if (attempt === 0) {
          await delay(COLD_RETRY_DELAY_MS);
          continue;
        }
        return { status: 'transient', error: refreshErr };
      }
    }
    return { status: 'transient' };
  })().finally(() => {
    inFlightRefreshPromise = null;
  });

  return inFlightRefreshPromise;
}

function isBackendRecentlyWarm() {
  return lastWarmAt > 0 && Date.now() - lastWarmAt < WARM_WINDOW_MS;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function ensureBackendAwake(maxWaitMs = 60000) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
  if (isBackendRecentlyWarm()) return true;
  if (wakePromise) return wakePromise;

  wakePromise = (async () => {
    const deadline = Date.now() + maxWaitMs;
    while (Date.now() < deadline) {
      try {
        const res = await fetchWithTimeout(
          HEALTH_LIVE_URL,
          { method: 'GET', headers: { Accept: 'application/json' } },
          15000
        );
        if (res.ok) {
          lastWarmAt = Date.now();
          return true;
        }
        if (res.status === 429 || res.status >= 502) {
          await delay(COLD_RETRY_DELAY_MS);
          continue;
        }
        return false;
      } catch (err) {
        if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
        if (Date.now() + COLD_RETRY_DELAY_MS >= deadline) return false;
        await delay(COLD_RETRY_DELAY_MS);
      }
    }
    return false;
  })().finally(() => {
    wakePromise = null;
  });

  return wakePromise;
}

export const tokenStorage = {
  get: () => secureTokenStorage.get(),
  set: (token) => secureTokenStorage.set(token),
  remove: () => secureTokenStorage.remove(),
  getRefresh: () => secureTokenStorage.getRefresh(),
  setRefresh: (token) => secureTokenStorage.setRefresh(token),
  removeRefresh: () => secureTokenStorage.removeRefresh(),
};

function createNetworkAwareError(err) {
  if (err && err.name === 'AbortError') {
    const timeoutErr = new Error('Connection timed out. Please check your network and try again.');
    timeoutErr.isNetworkError = true;
    return timeoutErr;
  }
  const msg = String(err?.message || '');
  if (err?.name === 'TypeError' || /failed to fetch|networkerror|load failed|network request failed/i.test(msg)) {
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
    const netErr = new Error(
      offline
        ? 'You appear to be offline. Check your connection and tap Retry.'
        : 'Unable to reach GlamGo servers right now. Check your connection and try again.'
    );
    netErr.isNetworkError = true;
    return netErr;
  }
  return err;
}

async function fetchWithTimeout(url, fetchOptions = {}, timeoutMs = DEFAULT_API_TIMEOUT_MS) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    const offlineErr = new Error('You appear to be offline. Check your connection and tap Retry.');
    offlineErr.isNetworkError = true;
    throw offlineErr;
  }
  const hasAbort = typeof AbortController !== 'undefined' && !fetchOptions.signal && timeoutMs > 0;
  const controller = hasAbort ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    return await fetch(url, controller ? { ...fetchOptions, signal: controller.signal } : fetchOptions);
  } catch (err) {
    throw createNetworkAwareError(err);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function apiRequest(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const token = tokenStorage.get();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE}${endpoint}`;
  const { timeoutMs, _coldRetried, ...fetchOptions } = options;
  const method = String(fetchOptions.method || 'GET').toUpperCase();
  try {
    const res = await fetchWithTimeout(url, { ...fetchOptions, headers }, timeoutMs ?? DEFAULT_API_TIMEOUT_MS);

    // Polite single retry for idempotent GETs hitting Render cold-start 429/5xx interstitials
    if (
      method === 'GET' &&
      !_coldRetried &&
      (res.status === 429 || res.status === 502 || res.status === 503 || res.status === 504)
    ) {
      await delay(COLD_RETRY_DELAY_MS);
      return await apiRequest(endpoint, { ...options, _coldRetried: true, headers });
    }

    // MAJ-07: Intercept 401 Unauthorized for transparent token refresh (allow /auth/me; skip auth flows & /payments/ gateway errors)
    const isNonRefreshableAuth = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/otp/', '/auth/whatsapp/', '/auth/password-reset/'].some(p => endpoint.startsWith(p));
    if (res.status === 401 && !options._retry && !isNonRefreshableAuth && !endpoint.startsWith('/payments/')) {
      const refreshed = await refreshAccessTokenSingleFlight();
      if (refreshed.status === 'ok') {
        headers['Authorization'] = `Bearer ${refreshed.token}`;
        return await apiRequest(endpoint, { ...options, _retry: true, headers });
      }
      if (refreshed.status === 'transient') {
        const wakeErr = new Error('GlamGo servers are waking up. Please try again in a moment.');
        wakeErr.isNetworkError = true;
        wakeErr.status = 503;
        throw wakeErr;
      }
      const authErr = new Error('Session expired. Please sign in again.');
      authErr.status = 401;
      authErr.authInvalid = true;
      throw authErr;
    }

    if (!res.ok) {
      const ct = String(res.headers?.get?.('content-type') || '').toLowerCase();
      if (ct.includes('text/html') || res.status === 429 || res.status >= 502) {
        const wakeErr = new Error('GlamGo servers are waking up. Please try again in a moment.');
        wakeErr.isNetworkError = true;
        wakeErr.status = res.status;
        throw wakeErr;
      }
      let errMsg = `Request failed (HTTP ${res.status})`;
      try {
        const errData = await res.json();
        // MIN-04: Robust FastAPI 422 validation error parsing
        if (Array.isArray(errData.detail)) {
          errMsg = errData.detail.map(e => e.msg || `${e.loc?.slice(1).join('.')}: ${e.msg}`).join(', ');
        } else if (typeof errData.detail === 'string') {
          errMsg = errData.detail;
        } else if (errData.message) {
          errMsg = errData.message;
        }
      } catch {}
      const httpErr = new Error(errMsg);
      httpErr.status = res.status;
      throw httpErr;
    }

    const contentType = String(res.headers?.get?.('content-type') || '').toLowerCase();
    if (contentType.includes('text/html')) {
      const htmlErr = new Error('GlamGo servers are waking up. Please try again in a moment.');
      htmlErr.isNetworkError = true;
      throw htmlErr;
    }

    const text = await res.text();
    const trimmed = text.trimStart();
    if (trimmed.startsWith('<')) {
      const htmlErr = new Error('GlamGo servers are waking up. Please try again in a moment.');
      htmlErr.isNetworkError = true;
      throw htmlErr;
    }

    lastWarmAt = Date.now();
    return text ? JSON.parse(text) : null;
  } catch (err) {
    console.warn(`[GlamGo API] ${endpoint} failed:`, err.message);
    throw err;
  }
}

// Authentication
export async function apiLogin(email, password) {
  const data = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  tokenStorage.set(data.access_token);
  tokenStorage.setRefresh(data.refresh_token);
  return data;
}

export async function apiRegister(name, email, password, phone, role = 'customer') {
  const data = await apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, phone, role }),
  });
  tokenStorage.set(data.access_token);
  tokenStorage.setRefresh(data.refresh_token);
  return data;
}

export async function apiGetMe() {
  return await apiRequest('/auth/me');
}

export async function apiRequestPasswordReset(email) {
  return await apiRequest('/auth/password-reset/request', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function apiConfirmPasswordReset(email, code, newPassword) {
  return await apiRequest('/auth/password-reset/confirm', {
    method: 'POST',
    body: JSON.stringify({ email, code, new_password: newPassword }),
  });
}

export async function apiRequestMobileOtp(phone) {
  return await apiRequest('/auth/otp/request', {
    method: 'POST',
    body: JSON.stringify({ phone }),
  });
}

export async function apiVerifyMobileOtp(phone, otp) {
  const data = await apiRequest('/auth/otp/verify', {
    method: 'POST',
    body: JSON.stringify({ phone, otp }),
  });
  if (data?.access_token) tokenStorage.set(data.access_token);
  if (data?.refresh_token) tokenStorage.setRefresh(data.refresh_token);
  return data;
}

export async function apiRequestEmailOtp(email) {
  return await apiRequest('/auth/otp/email/request', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function apiVerifyEmailOtp(email, otp) {
  const data = await apiRequest('/auth/otp/email/verify', {
    method: 'POST',
    body: JSON.stringify({ email, otp }),
  });
  if (data?.access_token) tokenStorage.set(data.access_token);
  if (data?.refresh_token) tokenStorage.setRefresh(data.refresh_token);
  return data;
}

export async function apiGetWhatsAppLoginConfig() {
  return await apiRequest('/auth/whatsapp/config');
}

export async function apiStartWhatsAppLogin() {
  return await apiRequest('/auth/whatsapp/start', {
    method: 'POST',
  });
}

export async function apiPollWhatsAppLoginStatus(sessionId) {
  const data = await apiRequest(`/auth/whatsapp/status/${encodeURIComponent(sessionId)}`);
  if (data?.status === 'verified' && data.auth?.access_token) {
    tokenStorage.set(data.auth.access_token);
    if (data.auth.refresh_token) tokenStorage.setRefresh(data.auth.refresh_token);
  }
  return data;
}

// Catalog
export async function apiGetServices(category = null, query = null, city = null) {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.append('category', category);
  if (query) params.append('query', query);
  if (city) params.append('city', city);
  const qStr = params.toString() ? `?${params.toString()}` : '';
  return await apiRequest(`/catalog/services${qStr}`);
}

export async function apiGetProfessionals(city = null, specialty = null) {
  const params = new URLSearchParams();
  if (city) params.append('city', city);
  if (specialty) params.append('specialty', specialty);
  const qStr = params.toString() ? `?${params.toString()}` : '';
  return await apiRequest(`/catalog/professionals${qStr}`);
}

export async function apiGetCatalogSalons(options = {}) {
  const params = new URLSearchParams();
  if (options.category && options.category !== 'All') params.append('category', options.category);
  if (options.sort) params.append('sort', options.sort);
  if (options.query) params.append('query', options.query);
  if (options.city) params.append('city', options.city);
  if (options.lat !== undefined && options.lat !== null && options.lat !== '') params.append('lat', String(options.lat));
  if (options.lng !== undefined && options.lng !== null && options.lng !== '') params.append('lng', String(options.lng));
  if (options.max_distance_km !== undefined && options.max_distance_km !== null) params.append('max_distance_km', String(options.max_distance_km));
  const qStr = params.toString() ? `?${params.toString()}` : '';
  return await apiRequest(`/catalog/salons${qStr}`);
}

export async function apiGetSalons(category = null, sort = 'featured', query = null, geo = null) {
  return await apiGetCatalogSalons({ category, sort, query, ...(geo || {}) });
}

export async function apiGetProducts(category = null, sort = 'featured', query = null) {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.append('category', category);
  if (sort) params.append('sort', sort);
  if (query) params.append('query', query);
  const qStr = params.toString() ? `?${params.toString()}` : '';
  return await apiRequest(`/products/${qStr}`);
}

// User Profile & Addresses
export async function apiUpdateProfile(payload) {
  return await apiRequest('/users/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function apiGetAddresses() {
  return await apiRequest('/users/addresses');
}

export async function apiAddAddress(payload) {
  return await apiRequest('/users/addresses', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiDeleteAddress(addressId) {
  return await apiRequest(`/users/addresses/${addressId}`, {
    method: 'DELETE',
  });
}

export async function apiGetNotifications() {
  return await apiRequest('/users/notifications');
}

export async function apiMarkAllNotificationsRead() {
  return await apiRequest('/users/notifications/read-all', { method: 'PATCH' });
}

export async function apiGetMyRewards() {
  return await apiRequest('/users/rewards');
}

export async function apiRedeemRewardCode(code) {
  return await apiRequest('/users/rewards/redeem', {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
}

// Bookings
export async function apiCreateBooking(payload) {
  return await apiRequest('/bookings/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiGetMyBookings() {
  return await apiRequest('/bookings/my');
}

export async function apiUpdateBookingStatus(bookingId, status) {
  return await apiRequest(`/bookings/${bookingId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function apiRescheduleBooking(bookingId, date, time) {
  return await apiRequest(`/bookings/${encodeURIComponent(bookingId)}/reschedule`, {
    method: 'PUT',
    body: JSON.stringify({ date, time }),
  });
}

export async function apiVerifyBookingArrivalOtp(bookingId, otp) {
  return await apiRequest(`/bookings/${encodeURIComponent(bookingId)}/verify-arrival-otp`, {
    method: 'POST',
    body: JSON.stringify({ otp }),
  });
}

// Orders & Checkout
export async function apiValidateCoupon(code, subtotal) {
  return await apiRequest('/orders/coupon/validate', {
    method: 'POST',
    body: JSON.stringify({ code, subtotal }),
  });
}

export async function apiCreateOrder(payload) {
  return await apiRequest('/orders/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiGetMyOrders() {
  return await apiRequest('/orders/my');
}

export async function apiCancelOrder(orderId) {
  return await apiRequest(`/orders/${encodeURIComponent(orderId)}/cancel`, {
    method: 'POST',
  });
}

// Partners
export async function apiGetPartnerOverview(role) {
  return await apiRequest(`/partners/overview?role=${encodeURIComponent(role)}`);
}

export async function apiGetPartnerDrafts(role) {
  return await apiRequest(`/partners/drafts?role=${encodeURIComponent(role)}`);
}

export async function apiCreatePartnerDraft(payload) {
  return await apiRequest('/partners/drafts', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiGetAvailability() {
  return await apiRequest('/partners/availability');
}

export async function apiToggleAvailability(day) {
  return await apiRequest(`/partners/availability/toggle?day=${encodeURIComponent(day)}`, {
    method: 'POST',
  });
}

export async function apiApplyForPartner(payload) {
  return await apiRequest('/partners/apply', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiUploadPartnerFile(file, category = 'document') {
  const form = new FormData();
  form.append('file', file);
  form.append('category', category);

  const runUpload = async (retry = false) => {
    const headers = {};
    const token = tokenStorage.get();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetchWithTimeout(`${API_BASE}/partners/uploads`, {
      method: 'POST',
      headers,
      body: form,
    }, 30000);

    if (res.status === 401 && !retry) {
      const refreshed = await refreshAccessTokenSingleFlight();
      if (refreshed.status === 'ok') {
        return await runUpload(true);
      }
    }

    if (!res.ok) {
      let errMsg = `Upload failed (HTTP ${res.status})`;
      try {
        const errData = await res.json();
        if (typeof errData.detail === 'string') errMsg = errData.detail;
      } catch {}
      throw new Error(errMsg);
    }
    return await res.json();
  };

  return await runUpload(false);
}

export async function apiFetchPartnerUploadBlob(uploadId) {
  const headers = {};
  const token = tokenStorage.get();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetchWithTimeout(`${API_BASE}/partners/uploads/${encodeURIComponent(uploadId)}`, { headers }, 30000);
  if (!res.ok) {
    let errMsg = `Could not open file (HTTP ${res.status})`;
    try {
      const errData = await res.json();
      if (typeof errData.detail === 'string') errMsg = errData.detail;
    } catch {}
    throw new Error(errMsg);
  }
  const blob = await res.blob();
  const contentType = res.headers.get('Content-Type') || blob.type || 'application/octet-stream';
  return { blob, contentType };
}

export async function apiGetProfessionalProfile() {
  return await apiRequest('/partners/professional/profile');
}

export async function apiUpdateProfessionalProfile(payload) {
  return await apiRequest('/partners/professional/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function apiGetProfessionalServices() {
  return await apiRequest('/partners/professional/services');
}

export async function apiAssignProfessionalService(serviceId) {
  return await apiRequest('/partners/professional/services', {
    method: 'POST',
    body: JSON.stringify({ service_id: serviceId }),
  });
}

export async function apiUnlinkProfessionalService(serviceId) {
  return await apiRequest(`/partners/professional/services/${encodeURIComponent(serviceId)}`, {
    method: 'DELETE',
  });
}

export async function apiCreateProfessionalCustomService(payload) {
  return await apiRequest('/partners/professional/services/custom', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiUpdateProfessionalCustomService(serviceId, payload) {
  return await apiRequest(`/partners/professional/services/custom/${encodeURIComponent(serviceId)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function apiGetSalonServices() {
  return await apiRequest('/partners/salon/services');
}

export async function apiCreateSalonService(payload) {
  return await apiRequest('/partners/salon/services', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiUpdateSalonService(serviceId, payload) {
  return await apiRequest(`/partners/salon/services/${encodeURIComponent(serviceId)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function apiDeleteSalonService(serviceId) {
  return await apiRequest(`/partners/salon/services/${encodeURIComponent(serviceId)}`, {
    method: 'DELETE',
  });
}

export async function apiGetProfessionalBookings() {
  return await apiRequest('/partners/professional/bookings');
}

export async function apiUpdateProfessionalBookingStatus(bookingId, status) {
  return await apiRequest(`/partners/professional/bookings/${encodeURIComponent(bookingId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function apiGetSalonProfile() {
  return await apiRequest('/partners/salon/profile');
}

export async function apiUpdateSalonProfile(payload) {
  return await apiRequest('/partners/salon/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function apiGetSalonStaff() {
  return await apiRequest('/partners/salon/staff');
}

export async function apiAddSalonStaff(payload) {
  return await apiRequest('/partners/salon/staff', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiDeleteSalonStaff(staffId) {
  return await apiRequest(`/partners/salon/staff/${encodeURIComponent(staffId)}`, {
    method: 'DELETE',
  });
}

export async function apiGetSalonBookings() {
  return await apiRequest('/partners/salon/bookings');
}

export async function apiUpdateSalonBookingStatus(bookingId, status) {
  return await apiRequest(`/partners/salon/bookings/${encodeURIComponent(bookingId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function apiGetSellerProducts() {
  return await apiRequest('/partners/seller/products');
}

export async function apiCreateSellerProduct(payload) {
  return await apiRequest('/partners/seller/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiUpdateSellerProduct(productId, payload) {
  return await apiRequest(`/partners/seller/products/${encodeURIComponent(productId)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function apiUpdateSellerStock(productId, stock) {
  return await apiRequest(`/partners/seller/products/${encodeURIComponent(productId)}/stock`, {
    method: 'PATCH',
    body: JSON.stringify({ stock: Number(stock) }),
  });
}

export async function apiAddSellerVariant(productId, payload) {
  return await apiRequest(`/partners/seller/products/${encodeURIComponent(productId)}/variants`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiGetSellerOrders() {
  return await apiRequest('/partners/seller/orders');
}

export async function apiUpdateSellerOrderStatus(orderId, status) {
  return await apiRequest(`/partners/seller/orders/${encodeURIComponent(orderId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function apiGetPartnerFinancials(startDate = null, endDate = null) {
  const params = new URLSearchParams();
  if (startDate) params.append('start_date', startDate);
  if (endDate) params.append('end_date', endDate);
  const q = params.toString() ? `?${params.toString()}` : '';
  return await apiRequest(`/partners/financials${q}`);
}

// Admin
export async function apiGetAdminStats() {
  return await apiRequest('/admin/stats');
}

export async function apiGetAdminUsers(role = null, search = null) {
  const params = new URLSearchParams();
  if (role) params.append('role', role);
  if (search) params.append('search', search);
  const q = params.toString() ? `?${params.toString()}` : '';
  return await apiRequest(`/admin/users${q}`);
}

export async function apiToggleUserStatus(userId) {
  return await apiRequest(`/admin/users/${userId}/toggle-status`, {
    method: 'PATCH',
  });
}

export async function apiUpdateUserRole(userId, role) {
  return await apiRequest(`/admin/users/${userId}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  });
}

export async function apiGetAdminDrafts(status = null) {
  const q = status ? `?status=${encodeURIComponent(status)}` : '';
  return await apiRequest(`/admin/partners/drafts${q}`);
}

export async function apiApprovePartnerDraft(draftId) {
  return await apiRequest(`/admin/partners/drafts/${draftId}/approve`, {
    method: 'PATCH',
  });
}

export async function apiRejectPartnerDraft(draftId, rejectionReason) {
  return await apiRequest(`/admin/partners/drafts/${draftId}/reject`, {
    method: 'PATCH',
    body: JSON.stringify({ rejection_reason: rejectionReason }),
  });
}

export async function apiGetAuditLogs(action = null, limit = 50, offset = 0) {
  const params = new URLSearchParams();
  if (action) params.append('action', action);
  params.append('limit', limit);
  params.append('offset', offset);
  return await apiRequest(`/admin/audit-logs?${params.toString()}`);
}

export async function apiGetAdminBookings() {
  return await apiRequest('/admin/bookings');
}

export async function apiGetAdminOrders() {
  return await apiRequest('/admin/orders');
}

export async function apiGetAdminCatalog() {
  return await apiRequest('/admin/catalog');
}

export async function apiUpdateCatalogAudience(kind, itemId, audience) {
  return await apiRequest(`/admin/catalog/${encodeURIComponent(kind)}/${encodeURIComponent(itemId)}/audience`, {
    method: 'PUT',
    body: JSON.stringify({ audience }),
  });
}

export async function apiDeleteCatalogItem(kind, itemId) {
  return await apiRequest(`/admin/catalog/${encodeURIComponent(kind)}/${encodeURIComponent(itemId)}`, {
    method: 'DELETE',
  });
}

export async function apiAdminCancelBooking(bookingId, reason = '') {
  return await apiRequest(`/admin/bookings/${encodeURIComponent(bookingId)}/cancel`, {
    method: 'PATCH',
    body: JSON.stringify({ reason: reason || undefined }),
  });
}

export async function apiAdminCancelOrder(orderId, reason = '') {
  return await apiRequest(`/admin/orders/${encodeURIComponent(orderId)}/cancel`, {
    method: 'PATCH',
    body: JSON.stringify({ reason: reason || undefined }),
  });
}

export async function apiGetAdminPushStats() {
  return await apiRequest('/admin/notifications/stats');
}

export async function apiSendAdminBroadcast(payload) {
  return await apiRequest('/admin/notifications/broadcast', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiGetAdminTelemetrySummary(days = 7) {
  return await apiRequest(`/telemetry/summary?days=${encodeURIComponent(days)}`);
}

export async function apiGetAdminGovernance() {
  return await apiRequest('/admin/governance');
}

// Payments
export async function apiCreatePaymentOrder(amount, orderId = null, bookingId = null, idempotencyKey = null) {
  return await apiRequest('/payments/razorpay/create-order', {
    method: 'POST',
    body: JSON.stringify({
      amount,
      order_id: orderId,
      booking_id: bookingId,
      idempotency_key: idempotencyKey || undefined,
    }),
  });
}

export async function apiVerifyPayment(payload) {
  return await apiRequest('/payments/razorpay/verify', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// Reviews
export async function apiCreateReview(itemId, itemType, rating, comment) {
  return await apiRequest('/reviews', {
    method: 'POST',
    body: JSON.stringify({ item_id: itemId, item_type: itemType, rating, comment }),
  });
}

export async function apiGetReviews(itemId = null, itemType = null) {
  const params = new URLSearchParams();
  if (itemId) params.append('item_id', itemId);
  if (itemType) params.append('item_type', itemType);
  const q = params.toString() ? `?${params.toString()}` : '';
  return await apiRequest(`/reviews${q}`);
}

export async function apiGetMyReviews() {
  return await apiRequest('/reviews/my');
}

// ===========================================================================
// Phase 5: Multi-Vendor Commerce & Fulfillment Engine Client APIs
// ===========================================================================

export async function apiGetProductOffers(productId) {
  return await apiRequest(`/catalog/products/${productId}/offers`);
}

export async function apiReserveInventory(items) {
  return await apiRequest('/orders/reserve', {
    method: 'POST',
    body: JSON.stringify({ items }),
  });
}

export async function apiMultiVendorCheckout(payload) {
  return await apiRequest('/orders/checkout', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiGetSellerListings() {
  return await apiRequest('/partners/seller/listings');
}

export async function apiCreateSellerListing(payload) {
  return await apiRequest('/partners/seller/listings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiUpdateSellerListing(listingId, payload) {
  return await apiRequest(`/partners/seller/listings/${listingId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function apiGetSellerSuborders(status = null) {
  const q = status ? `?status=${encodeURIComponent(status)}` : '';
  return await apiRequest(`/partners/seller/suborders${q}`);
}

export async function apiGetSellerSuborderDetail(suborderId) {
  return await apiRequest(`/partners/seller/suborders/${suborderId}`);
}

export async function apiPackSellerSuborder(suborderId) {
  return await apiRequest(`/partners/seller/suborders/${suborderId}/pack`, {
    method: 'POST',
  });
}

export async function apiShipSellerSuborder(suborderId, carrierName, trackingNumber, trackingUrl = null, notes = null) {
  return await apiRequest(`/partners/seller/suborders/${suborderId}/ship`, {
    method: 'POST',
    body: JSON.stringify({
      carrier_name: carrierName,
      tracking_number: trackingNumber,
      tracking_url: trackingUrl,
      notes,
    }),
  });
}

export async function apiDeliverSellerSuborder(suborderId) {
  return await apiRequest(`/partners/seller/suborders/${suborderId}/deliver`, {
    method: 'POST',
  });
}

export async function apiSubmitReturnRequest(suborderId, orderItemId, reason, detailedExplanation = '', evidenceImageUrl = '', qty = null) {
  const body = {
    order_item_id: orderItemId,
    reason,
    detailed_explanation: detailedExplanation,
    evidence_image_url: evidenceImageUrl,
  };
  if (qty !== null && qty !== undefined && Number(qty) > 0) {
    body.qty = Number(qty);
  }
  return await apiRequest(`/orders/suborders/${suborderId}/return`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function apiGetSellerReturns() {
  return await apiRequest('/partners/seller/returns');
}

export async function apiDecideSellerReturn(returnId, action, restockInventory = true, rejectionReason = '') {
  return await apiRequest(`/partners/seller/returns/${returnId}/decide`, {
    method: 'POST',
    body: JSON.stringify({
      action,
      restock_inventory: restockInventory,
      rejection_reason: rejectionReason,
    }),
  });
}

export async function apiGetSellerMultiVendorFinancials() {
  return await apiRequest('/partners/seller/financials');
}

export async function apiConciergeChat({ message, location = '', city = '', audience = 'women', experience = 'home', history = [], signal = undefined }) {
  return await apiRequest('/concierge/chat', {
    method: 'POST',
    body: JSON.stringify({ message, location, city, audience, experience, history }),
    ...(signal ? { signal } : {}),
  });
}

// Self-service account deletion, Support Inquiries & Public Site CMS
export async function apiDeleteMyAccount({ confirmation, reason = '', source_panel = 'profile' }) {
  return await apiRequest('/users/me/delete-account', {
    method: 'POST',
    body: JSON.stringify({ confirmation, reason, source_panel }),
  });
}

export async function apiSubmitSupportInquiry({ name, email, phone = '', category = 'general', subject, message }) {
  return await apiRequest('/support/inquiries', {
    method: 'POST',
    body: JSON.stringify({ name, email, phone, category, subject, message }),
  });
}

export async function apiGetMySupportInquiries() {
  return await apiRequest('/support/inquiries/my');
}

export async function apiGetPublicCms() {
  return await apiRequest('/cms/public');
}

// Admin Suite: Analytics, Deleted Users, CSV Export, Broadcast History, Coupons, Payouts, Support & CMS
export async function apiAdminDeleteUser(userId, reason = '', sourcePanel = 'admin_panel') {
  return await apiRequest(
    `/admin/users/${encodeURIComponent(userId)}?reason=${encodeURIComponent(reason)}&source_panel=${encodeURIComponent(sourcePanel)}`,
    { method: 'DELETE' }
  );
}

export async function apiAdminGetDeletedUsers() {
  return await apiRequest('/admin/users/deleted');
}

export async function apiAdminExportUsersCsv(scope = 'active') {
  const headers = {};
  const token = tokenStorage.get();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetchWithTimeout(`${API_BASE}/admin/users/export?scope=${encodeURIComponent(scope)}`, { headers }, 30000);
  if (!res.ok) throw new Error(`Export failed (HTTP ${res.status})`);
  return await res.text();
}

export async function apiAdminGetAnalytics(days = 30) {
  return await apiRequest(`/admin/analytics?days=${encodeURIComponent(days)}`);
}

export async function apiAdminGetBroadcastHistory() {
  return await apiRequest('/admin/notifications/history');
}

export async function apiAdminGetCoupons() {
  return await apiRequest('/admin/coupons');
}

export async function apiAdminCreateCoupon(payload) {
  return await apiRequest('/admin/coupons', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiAdminUpdateCoupon(couponId, payload) {
  return await apiRequest(`/admin/coupons/${encodeURIComponent(couponId)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function apiAdminDeleteCoupon(couponId) {
  return await apiRequest(`/admin/coupons/${encodeURIComponent(couponId)}`, {
    method: 'DELETE',
  });
}

export async function apiAdminGetPayouts() {
  return await apiRequest('/admin/payouts');
}

export async function apiAdminMaturePayouts() {
  return await apiRequest('/admin/payouts/mature', { method: 'POST' });
}

export async function apiAdminDisbursePayout(escrowId, payoutReference) {
  return await apiRequest(`/admin/payouts/${encodeURIComponent(escrowId)}/disburse`, {
    method: 'POST',
    body: JSON.stringify({ payout_reference: payoutReference }),
  });
}

export async function apiAdminGetInquiries(statusFilter = '') {
  const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : '';
  return await apiRequest(`/admin/inquiries${qs}`);
}

export async function apiAdminUpdateInquiry(inquiryId, { status, admin_reply }) {
  return await apiRequest(`/admin/inquiries/${encodeURIComponent(inquiryId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status, admin_reply }),
  });
}

export async function apiAdminGetCms() {
  return await apiRequest('/admin/cms');
}

export async function apiAdminUpdateCms(settingsObj) {
  return await apiRequest('/admin/cms', {
    method: 'PUT',
    body: JSON.stringify(settingsObj),
  });
}

let _webErrorReportsSent = 0;
export async function apiSendTelemetryEvent({ event_type = 'funnel', event_name, screen = '', metadata = null }) {
  try {
    if (!event_name) return;
    await fetch(`${API_BASE_URL}/telemetry/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(tokenStorage.getAccess() ? { Authorization: `Bearer ${tokenStorage.getAccess()}` } : {}),
      },
      body: JSON.stringify({
        event_type,
        event_name: String(event_name).slice(0, 100),
        platform: 'web',
        screen: screen ? String(screen).slice(0, 100) : null,
        metadata,
      }),
      keepalive: true,
    });
  } catch {
    // Telemetry must never interrupt user flows.
  }
}

if (typeof window !== 'undefined' && !window.__glamgoTelemetryWired) {
  window.__glamgoTelemetryWired = true;
  window.addEventListener('error', (ev) => {
    if (_webErrorReportsSent >= 3) return;
    _webErrorReportsSent += 1;
    void apiSendTelemetryEvent({
      event_type: 'client_error',
      event_name: 'WindowError',
      screen: window.location?.pathname || '/',
      metadata: {
        message: String(ev?.message || 'Unknown error').slice(0, 500),
        source: String(ev?.filename || '').slice(0, 200),
        line: ev?.lineno || 0,
      },
    });
  });
  window.addEventListener('unhandledrejection', (ev) => {
    if (_webErrorReportsSent >= 3) return;
    _webErrorReportsSent += 1;
    const reason = ev?.reason;
    void apiSendTelemetryEvent({
      event_type: 'client_error',
      event_name: 'UnhandledRejection',
      screen: window.location?.pathname || '/',
      metadata: {
        message: String(reason?.message || reason || 'Promise rejected').slice(0, 500),
      },
    });
  });
}
