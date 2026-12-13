import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PRODUCTION_API_URL,
  resolveMobileApiBase,
  parseGlamGoDeepLink,
  sanitizeExternalHttpUrl,
  resolveBackNavigationStep,
} from '../src/mobile/helpers.js';

test('resolveMobileApiBase preserves Vercel proxy and uses configured URL on native origins', () => {
  assert.equal(
    resolveMobileApiBase({ hostname: 'glamgo-um5p.vercel.app', protocol: 'https:' }),
    '/api/v1'
  );

  assert.equal(
    resolveMobileApiBase({
      hostname: 'localhost',
      protocol: 'https:',
      envApiUrl: '',
      isNative: true,
    }),
    DEFAULT_PRODUCTION_API_URL
  );

  assert.equal(
    resolveMobileApiBase({
      hostname: 'localhost',
      protocol: 'capacitor:',
      envApiUrl: 'https://staging-api.glamgo.in/api/v1',
      isNative: true,
    }),
    'https://staging-api.glamgo.in/api/v1'
  );

  assert.equal(
    resolveMobileApiBase({
      hostname: 'localhost',
      protocol: 'http:',
      envApiUrl: '',
      isNative: false,
    }),
    '/api/v1'
  );
});

test('parseGlamGoDeepLink routes validated domains and custom schemes while rejecting untrusted hosts', () => {
  assert.deepEqual(
    parseGlamGoDeepLink('glamgo://product/p-silk-serum'),
    { view: 'product-detail', productId: 'p-silk-serum' }
  );

  assert.deepEqual(
    parseGlamGoDeepLink('https://glamgo-um5p.vercel.app/#salons'),
    { view: 'landing', experience: 'salon' }
  );

  assert.deepEqual(
    parseGlamGoDeepLink('https://glamgo-ricoz.vercel.app/salon/salon-42'),
    { view: 'salon-detail', salonId: 'salon-42' }
  );

  assert.equal(
    parseGlamGoDeepLink('https://evil.example.com/product/p1'),
    null
  );

  assert.equal(
    parseGlamGoDeepLink('javascript:alert(1)'),
    null
  );
});

test('sanitizeExternalHttpUrl blocks unsafe scripts and validates protocols', () => {
  assert.equal(
    sanitizeExternalHttpUrl('https://wa.me/919876543210?text=Hello'),
    'https://wa.me/919876543210?text=Hello'
  );
  assert.equal(sanitizeExternalHttpUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeExternalHttpUrl('tel:+919876543210', false), '');
  assert.equal(sanitizeExternalHttpUrl('tel:+919876543210', true), 'tel:+919876543210');
});

test('resolveBackNavigationStep prioritizes active payments, overlays, detail views, and exit confirmation', () => {
  assert.deepEqual(
    resolveBackNavigationStep({ checkoutBusy: true, modal: 'address', view: 'checkout' }),
    { action: 'block_busy' }
  );
  assert.deepEqual(
    resolveBackNavigationStep({ aiChatOpen: true, filterDrawerOpen: true, view: 'landing' }),
    { action: 'close_ai_chat' }
  );
  assert.deepEqual(
    resolveBackNavigationStep({ modal: 'booking', view: 'salon-detail' }),
    { action: 'close_modal' }
  );
  assert.deepEqual(
    resolveBackNavigationStep({ view: 'checkout' }),
    { action: 'go_view', view: 'cart' }
  );
  assert.deepEqual(
    resolveBackNavigationStep({ view: 'product-detail' }),
    { action: 'go_view', view: 'landing' }
  );
  assert.deepEqual(
    resolveBackNavigationStep({ view: 'landing' }),
    { action: 'exit_confirm' }
  );
});
