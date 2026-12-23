import { isNativeApp } from './storage.js';

export function isStitchMobileMode() {
  if (typeof window === 'undefined') return false;
  return isNativeApp() || window.innerWidth <= 768;
}

const SHADE_SWATCHES = {
  Rosewood: '#9A4448',
  'Soft Nude': '#C89984',
  'Deep Berry': '#6B243A',
};

const cityBannerHtml = ({ isServiceableCity, userCity, esc }) => {
  if (isServiceableCity) return '';
  return (
    '<div class="st-city-notice" role="status">' +
      '<p>Currently only available in Bengaluru, Mumbai &amp; Delhi (showing ' + esc(userCity) + ').</p>' +
      '<button type="button" class="st-city-switch-btn" data-action="switch-to-bengaluru">Switch to Bengaluru</button>' +
    '</div>'
  );
};

export function renderStitchTopBar({
  state,
  userCity,
  cartCount,
  isShopTab = false,
  icon,
  esc,
}) {
  const isMen = state.audience === 'men';
  const locText = state.location || userCity || 'Bengaluru';
  const unreadCount = (state.notifications || []).length;

  if (isShopTab) {
    return (
      '<header class="st-topbar">' +
        '<div class="st-topbar-row">' +
          '<h1 style="margin:0;font-family:var(--serif);font-size:26px;font-weight:500;line-height:1.1">' +
            (isMen ? 'Grooming Store' : 'Beauty Store') +
          '</h1>' +
          '<div class="st-topbar-right">' +
            '<div class="st-aud-toggle" role="group" aria-label="Audience preference">' +
              '<button type="button" class="st-aud-btn' + (!isMen ? ' active' : '') + '" data-action="audience-set" data-id="women" aria-pressed="' + (!isMen) + '">Women</button>' +
              '<button type="button" class="st-aud-btn' + (isMen ? ' active' : '') + '" data-action="audience-set" data-id="men" aria-pressed="' + isMen + '">Men</button>' +
            '</div>' +
            '<button type="button" class="st-icon-btn" data-action="search-open" aria-label="Search store">' + icon('search', 17) + '</button>' +
            '<button type="button" class="st-icon-btn" data-action="cart" aria-label="Beauty bag">' +
              icon('bag', 17) +
              (cartCount > 0 ? '<span class="st-icon-badge st-tabular">' + cartCount + '</span>' : '') +
            '</button>' +
          '</div>' +
        '</div>' +
      '</header>'
    );
  }

  return (
    '<header class="st-topbar">' +
      '<div class="st-topbar-row">' +
        '<button type="button" class="st-loc-pill" data-action="location-open" aria-label="Change location">' +
          icon('pin', 14) +
          '<span>' + esc(locText) + '</span>' +
          '<span style="font-size:10px;opacity:.7">▾</span>' +
        '</button>' +
        '<div class="st-topbar-right">' +
          '<div class="st-aud-toggle" role="group" aria-label="Audience preference">' +
            '<button type="button" class="st-aud-btn' + (!isMen ? ' active' : '') + '" data-action="audience-set" data-id="women" aria-pressed="' + (!isMen) + '">Women</button>' +
            '<button type="button" class="st-aud-btn' + (isMen ? ' active' : '') + '" data-action="audience-set" data-id="men" aria-pressed="' + isMen + '">Men</button>' +
          '</div>' +
          '<button type="button" class="st-icon-btn" data-action="notifications" aria-label="Notifications">' +
            icon('bell', 17) +
            (unreadCount > 0 ? '<span class="st-icon-dot"></span>' : '') +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div class="st-search-pill">' +
        '<button type="button" class="st-search-pill-main" data-action="search-open">' +
          icon('search', 16) +
          '<span>' + (isMen ? 'Search grooming, barbers, beard care…' : 'Search facials, salons, serums…') + '</span>' +
        '</button>' +
        '<button type="button" class="st-filter-circle" data-action="stitch-open-filters" aria-label="Open filters">' +
          icon('filter', 15) +
        '</button>' +
      '</div>' +
    '</header>'
  );
}

export function renderStitchBottomNav({ state, cartCount, icon }) {
  const activeTab = state.view === 'cart' || state.view === 'checkout' || state.view === 'product-detail'
    ? 'shop'
    : state.view === 'account' && (state.accountTab === 'My bookings' || state.accountTab === 'My orders')
      ? 'bookings'
      : state.view === 'account' || state.view === 'partner' || state.view === 'admin'
        ? 'profile'
        : state.view === 'tracking' || state.view === 'booking-success' || state.view === 'order-success'
          ? 'bookings'
          : state.view === 'salon-detail' || state.view === 'service-detail'
            ? 'explore'
            : (state.mobileTab || 'home');

  return (
    '<nav class="st-bottom-nav" aria-label="Mobile navigation">' +
      '<button type="button" class="st-nav-item' + (activeTab === 'home' ? ' active' : '') + '" data-action="stitch-tab" data-id="home">' +
        icon('home', 20) + '<span>Home</span>' +
      '</button>' +
      '<button type="button" class="st-nav-item' + (activeTab === 'explore' ? ' active' : '') + '" data-action="stitch-tab" data-id="explore">' +
        icon('compass', 20) + '<span>Explore</span>' +
      '</button>' +
      '<button type="button" class="st-nav-item' + (activeTab === 'shop' ? ' active' : '') + '" data-action="stitch-tab" data-id="shop">' +
        icon('bag', 20) + (cartCount > 0 ? '<span class="st-nav-badge st-tabular">' + cartCount + '</span>' : '') + '<span>Shop</span>' +
      '</button>' +
      '<button type="button" class="st-nav-item' + (activeTab === 'bookings' ? ' active' : '') + '" data-action="stitch-tab" data-id="bookings">' +
        icon('calendar', 20) + '<span>Bookings</span>' +
      '</button>' +
      '<button type="button" class="st-nav-item' + (activeTab === 'profile' ? ' active' : '') + '" data-action="stitch-tab" data-id="profile">' +
        icon('user', 20) + '<span>Profile</span>' +
      '</button>' +
    '</nav>'
  );
}

export function renderStitchSplash() {
  return (
    '<main class="st-splash" data-action="stitch-splash-continue" role="button" tabindex="0" aria-label="Enter GlamGo">' +
      '<div></div>' +
      '<section class="st-splash-center">' +
        '<div class="st-splash-monogram" aria-hidden="true">G</div>' +
        '<img src="./assets/glamgo-logo-light.png" alt="GLAMGO" class="st-splash-logo" decoding="sync" loading="eager" />' +
        '<div class="st-splash-rule" aria-hidden="true"></div>' +
        '<p class="st-splash-tagline">Your Beauty. Your Way.</p>' +
      '</section>' +
      '<footer class="st-splash-foot">AT-HOME &middot; SALONS &middot; BEAUTY STORE</footer>' +
    '</main>'
  );
}

export function renderStitchOnboarding({ state, icon, esc }) {
  const step = state.onboardingStep || 1;
  if (step === 2) {
    const pref = state.onboardingPref || state.audience || 'women';
    const curLoc = String(state.location || 'Indiranagar, Bengaluru');
    const curCity = String(state.locationCity || 'Bengaluru');
    const hoods = ['Indiranagar', 'Koramangala', 'Whitefield', 'Jayanagar'];
    const activeHood = hoods.find(h => curLoc.toLowerCase().includes(h.toLowerCase())) || (curCity.toLowerCase() === 'bengaluru' ? 'Indiranagar' : '');

    return (
      '<div class="st-onboard">' +
        '<div class="st-onboard-top">' +
          '<button type="button" class="st-back-circle" data-action="stitch-onboard-back" aria-label="Go back">←</button>' +
          '<div class="st-progress-3" style="flex:1" role="progressbar" aria-valuenow="2" aria-valuemin="1" aria-valuemax="3"><span class="active"></span><span class="active"></span><span></span></div>' +
          '<span class="st-tabular" style="font-size:12px;color:var(--st-ink-2);font-weight:600">2/3</span>' +
        '</div>' +
        '<div class="st-onboard-body" style="padding-top:6px">' +
          '<div style="display:flex;flex-direction:column;gap:22px">' +
            '<div>' +
              '<h1>Tailor GlamGo <em>to you.</em></h1>' +
              '<p>You can adjust your preferences and neighbourhood anytime from Home.</p>' +
            '</div>' +

            '<section style="display:flex;flex-direction:column;gap:10px">' +
              '<span class="st-eyebrow">BROWSING PREFERENCE</span>' +
              '<div class="st-pref-grid-3">' +
                '<button type="button" class="st-pref-card' + (pref === 'women' ? ' active' : '') + '" data-action="stitch-onboard-pref" data-id="women">' +
                  '<div class="st-pref-top">' + icon('spark', 18) + '<span class="st-pref-check">' + (pref === 'women' ? '✓' : '') + '</span></div>' +
                  '<div><strong style="display:block;font-size:14px">Women</strong><small style="font-size:11px;color:var(--st-ink-2)">Full rituals</small></div>' +
                '</button>' +
                '<button type="button" class="st-pref-card' + (pref === 'men' ? ' active' : '') + '" data-action="stitch-onboard-pref" data-id="men">' +
                  '<div class="st-pref-top">' + icon('user', 18) + '<span class="st-pref-check">' + (pref === 'men' ? '✓' : '') + '</span></div>' +
                  '<div><strong style="display:block;font-size:14px">Men</strong><small style="font-size:11px;color:var(--st-ink-2)">Grooming</small></div>' +
                '</button>' +
                '<button type="button" class="st-pref-card' + (pref === 'both' ? ' active' : '') + '" data-action="stitch-onboard-pref" data-id="both">' +
                  '<div class="st-pref-top">' + icon('heart', 18) + '<span class="st-pref-check">' + (pref === 'both' ? '✓' : '') + '</span></div>' +
                  '<div><strong style="display:block;font-size:14px">Both</strong><small style="font-size:11px;color:var(--st-ink-2)">Unisex &amp; all</small></div>' +
                '</button>' +
              '</div>' +
            '</section>' +

            '<section style="display:flex;flex-direction:column;gap:10px">' +
              '<span class="st-eyebrow">YOUR NEIGHBOURHOOD</span>' +
              '<div class="st-hood-card">' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
                  '<div style="display:flex;align-items:center;gap:10px">' +
                    '<span style="width:32px;height:32px;border-radius:999px;background:var(--st-accent-soft);color:var(--st-accent);display:inline-flex;align-items:center;justify-content:center">' + icon('pin', 16) + '</span>' +
                    '<div><strong style="display:block;font-size:14.5px">Bengaluru</strong><small style="font-size:11.5px;color:var(--st-verified);font-weight:600">At-Home, Salons &amp; Shop live</small></div>' +
                  '</div>' +
                  '<span class="st-sage-pill">ACTIVE</span>' +
                '</div>' +
                '<div style="height:1px;background:var(--st-hairline)"></div>' +
                '<div class="st-hood-pills">' +
                  hoods.map(h =>
                    '<button type="button" class="st-hood-pill' + (activeHood === h ? ' active' : '') + '" data-action="stitch-pick-hood" data-id="' + h + '">' + h + '</button>'
                  ).join('') +
                '</div>' +
              '</div>' +
              '<div class="st-city-soon-grid">' +
                '<button type="button" class="st-city-soon-card' + (curCity.toLowerCase() === 'mumbai' ? ' active' : '') + '" data-action="stitch-pick-city" data-id="Mumbai">' +
                  '<strong style="display:block;font-size:13.5px">Mumbai</strong><small style="font-size:11px;color:var(--st-ink-2)">Salons &amp; Shop · At-Home soon</small>' +
                '</button>' +
                '<button type="button" class="st-city-soon-card' + (curCity.toLowerCase() === 'delhi' ? ' active' : '') + '" data-action="stitch-pick-city" data-id="Delhi">' +
                  '<strong style="display:block;font-size:13.5px">South Delhi</strong><small style="font-size:11px;color:var(--st-ink-2)">Salons &amp; Shop · At-Home soon</small>' +
                '</button>' +
              '</div>' +
            '</section>' +
          '</div>' +

          '<div style="padding-top:16px">' +
            '<button type="button" class="st-primary-btn" data-action="stitch-onboard-finish">Start Exploring</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  return (
    '<div class="st-onboard">' +
      '<div class="st-onboard-hero" style="height:58vh;min-height:380px">' +
        '<img src="./assets/home-editorial.webp" alt="GlamGo beauty care" decoding="sync" loading="eager" />' +
        '<button type="button" class="st-skip-pill" data-action="stitch-onboard-skip">Skip</button>' +
      '</div>' +
      '<div class="st-onboard-body">' +
        '<div>' +
          '<h1>Beauty made personal,<br/><em>wherever you are.</em></h1>' +
          '<p>Book background-verified beauty specialists at your doorstep, reserve local salons, and shop curated essentials.</p>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:16px">' +
          '<div class="st-progress-3" role="progressbar" aria-valuenow="1" aria-valuemin="1" aria-valuemax="3"><span class="active"></span><span></span><span></span></div>' +
          '<button type="button" class="st-primary-btn" data-action="stitch-onboard-next">Continue</button>' +
        '</div>' +
      '</div>' +
    '</div>'
  );
}

export function renderStitchHomeFeed({
  state,
  services,
  professionals,
  salons,
  products,
  userCity,
  isServiceableCity,
  money,
  icon,
  esc,
}) {
  const isMen = state.audience === 'men';
  const featuredService = services[0] || null;
  const featuredProducts = products.slice(0, 2);

  if (isMen) {
    return (
      '<div class="st-body">' +
        cityBannerHtml({ isServiceableCity, userCity, esc }) +
        '<article class="st-hero-card" style="background:#1E2D28;border-color:#1E2D28">' +
          '<div class="st-hero-media">' +
            '<img src="./assets/men-home-editorial.webp" alt="Men\'s At-Home Grooming" decoding="sync" loading="eager" />' +
            '<div class="st-hero-overlay">' +
              '<span class="st-eyebrow">MEN\'S GROOMING · AT HOME</span>' +
              '<h1>Precision grooming, delivered.</h1>' +
              '<div class="st-hero-men-bar">' +
                '<span>Sealed hygiene kits · Vetted specialists</span>' +
                '<button type="button" class="st-amber-pill" data-action="stitch-explore-mode" data-id="home">Book Now</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</article>' +

        '<section>' +
          '<div class="st-sec-head"><h2>At-Home Rituals</h2><button type="button" class="st-sec-link" data-action="stitch-explore-mode" data-id="home">See all</button></div>' +
          (services.length
            ? '<div class="st-hscroll">' + services.slice(0, 6).map(s =>
                '<article class="st-ritual-card">' +
                  '<div class="st-ritual-img"><img src="' + esc(s.img) + '" alt="' + esc(s.name) + '" decoding="sync" loading="eager" /></div>' +
                  '<div class="st-ritual-body">' +
                    '<small class="st-tabular">' + esc(s.duration || '60 min') + ' · ' + esc(s.category) + '</small>' +
                    '<strong>' + esc(s.name) + '</strong>' +
                    '<div class="st-ritual-foot">' +
                      '<span class="st-spec-price st-tabular">' + money(s.price) + '</span>' +
                      '<button type="button" class="st-pill-cta" data-action="service-detail" data-id="' + esc(s.id) + '">Book</button>' +
                    '</div>' +
                  '</div>' +
                '</article>'
              ).join('') + '</div>'
            : '<div class="st-row-card"><small>No rituals available in ' + esc(userCity) + ' yet.</small></div>') +
        '</section>' +

        '<section>' +
          '<div class="st-sec-head"><h2>Top Specialists &amp; Barbers</h2><button type="button" class="st-sec-link" data-action="stitch-explore-mode" data-id="salon">Salons</button></div>' +
          '<div style="display:flex;flex-direction:column;gap:10px">' +
            (professionals[0]
              ? '<div class="st-row-card">' +
                  '<div class="st-row-thumb"><img src="' + esc(professionals[0].img) + '" alt="' + esc(professionals[0].name) + '" decoding="sync" loading="eager" /></div>' +
                  '<div class="st-row-info">' +
                    '<strong>' + esc(professionals[0].name) + '</strong>' +
                    '<small class="st-tabular">' + esc(professionals[0].area || userCity) + ' · ★ ' + esc(professionals[0].rating || '4.9') + '</small>' +
                    '<small class="st-tabular">At-Home Specialist · From ' + money(professionals[0].price || 849) + '</small>' +
                  '</div>' +
                  '<button type="button" class="st-pill-cta" data-action="book-pro" data-id="' + esc(professionals[0].id) + '">Book</button>' +
                '</div>'
              : '') +
            salons.map(salon =>
              '<div class="st-row-card">' +
                '<div class="st-row-thumb"><img src="' + esc(salon.img) + '" alt="' + esc(salon.name) + '" decoding="sync" loading="eager" /></div>' +
                '<div class="st-row-info">' +
                  '<strong>' + esc(salon.name) + '</strong>' +
                  '<small class="st-tabular">' + esc(salon.area || userCity) + (salon.distanceLabel ? ' · ' + esc(salon.distanceLabel) : '') + ' · ★ ' + esc(salon.rating || '4.9') + '</small>' +
                  '<small class="st-tabular">Salon Visit · From ' + money(salon.price || 900) + '</small>' +
                '</div>' +
                '<button type="button" class="st-pill-outline" data-action="salon-detail" data-id="' + esc(salon.id) + '">Menu</button>' +
              '</div>'
            ).join('') +
          '</div>' +
        '</section>' +

        (featuredProducts.length
          ? '<section>' +
              '<div class="st-sec-head"><h2>Grooming Store</h2><button type="button" class="st-sec-link" data-action="stitch-tab" data-id="shop">Shop all</button></div>' +
              '<div class="st-grid-2">' + featuredProducts.map(p => renderStitchProductCard({ p, state, money, icon, esc })).join('') + '</div>' +
            '</section>'
          : '') +
      '</div>'
    );
  }

  return (
    '<div class="st-body">' +
      cityBannerHtml({ isServiceableCity, userCity, esc }) +
      '<div class="st-pillars">' +
        '<button type="button" class="st-pillar-card" data-action="stitch-explore-mode" data-id="home">' +
          '<div class="st-pillar-img"><img src="./assets/home-editorial.webp" alt="At Home" decoding="sync" loading="eager" /><span class="st-pillar-icon">' + icon('home', 13) + '</span></div>' +
          '<div class="st-pillar-copy"><strong>At Home</strong><span>Doorstep pros</span></div>' +
        '</button>' +
        '<button type="button" class="st-pillar-card" data-action="stitch-explore-mode" data-id="salon">' +
          '<div class="st-pillar-img"><img src="./assets/salon-editorial.webp" alt="Salons" decoding="sync" loading="eager" /><span class="st-pillar-icon">' + icon('salon', 13) + '</span></div>' +
          '<div class="st-pillar-copy"><strong>Salons</strong><span>' + salons.length + ' in ' + esc(userCity) + '</span></div>' +
        '</button>' +
        '<button type="button" class="st-pillar-card" data-action="stitch-tab" data-id="shop">' +
          '<div class="st-pillar-img"><img src="./assets/shop-editorial.webp" alt="Beauty Store" decoding="sync" loading="eager" /><span class="st-pillar-icon">' + icon('bag', 13) + '</span></div>' +
          '<div class="st-pillar-copy"><strong>Beauty Store</strong><span>Curated shop</span></div>' +
        '</button>' +
      '</div>' +

      (featuredService
        ? '<article class="st-hero-card">' +
            '<div class="st-hero-media">' +
              '<img src="' + esc(featuredService.img) + '" alt="' + esc(featuredService.name) + '" decoding="sync" loading="eager" />' +
              '<span class="st-hero-badge">✓ Hygiene Verified</span>' +
              '<div class="st-hero-overlay">' +
                '<span class="st-eyebrow">AT-HOME RITUALS · ' + esc(userCity).toUpperCase() + '</span>' +
                '<h1>' + esc(featuredService.name) + ', <em>at your doorstep.</em></h1>' +
              '</div>' +
            '</div>' +
            '<div class="st-hero-foot">' +
              '<div class="st-hero-price st-tabular"><strong>' + money(featuredService.price) + '</strong><span>· ' + esc(featuredService.duration || '75 min') + '</span></div>' +
              '<button type="button" class="st-circle-cta" data-action="service-detail" data-id="' + esc(featuredService.id) + '" aria-label="View ' + esc(featuredService.name) + '">' + icon('arrow', 16) + '</button>' +
            '</div>' +
          '</article>'
        : '') +

      (professionals.length
        ? '<section>' +
            '<div class="st-sec-head"><h2>Verified Specialists Near You</h2><button type="button" class="st-sec-link" data-action="stitch-explore-mode" data-id="home">See all</button></div>' +
            '<div class="st-hscroll">' + professionals.slice(0, 6).map(pro =>
              '<button type="button" class="st-spec-card" data-action="book-pro" data-id="' + esc(pro.id) + '">' +
                '<div class="st-spec-photo"><img src="' + esc(pro.img) + '" alt="' + esc(pro.name) + '" decoding="sync" loading="eager" /></div>' +
                '<strong>' + esc(pro.name) + '</strong>' +
                '<small>' + esc(pro.specialty || 'Specialist') + ' · ' + esc(pro.rating || '4.9') + '★</small>' +
                '<span class="st-spec-price st-tabular">From ' + money(pro.price || 699) + '</span>' +
              '</button>'
            ).join('') + '</div>' +
          '</section>'
        : '') +

      (salons.length
        ? '<section>' +
            '<div class="st-sec-head"><h2>Salons in ' + esc(userCity) + '</h2><button type="button" class="st-sec-link" data-action="stitch-explore-mode" data-id="salon">See all (' + salons.length + ')</button></div>' +
            '<div style="display:flex;flex-direction:column;gap:10px">' +
              salons.map(salon =>
                '<button type="button" class="st-row-card" data-action="salon-detail" data-id="' + esc(salon.id) + '">' +
                  '<div class="st-row-thumb"><img src="' + esc(salon.img) + '" alt="' + esc(salon.name) + '" decoding="sync" loading="eager" /></div>' +
                  '<div class="st-row-info">' +
                    '<strong>' + esc(salon.name) + '</strong>' +
                    '<small class="st-tabular">' + (salon.area ? esc(salon.area) + ' · ' : '') + (salon.distanceLabel ? esc(salon.distanceLabel) + ' · ' : '') + esc(salon.rating || '4.9') + '★ (' + esc(salon.reviews || 120) + ')</small>' +
                    '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:2px">' +
                      '<span class="st-sage-pill">Next slot today</span>' +
                      '<strong style="font-size:13px" class="st-tabular">From ' + money(salon.price || 850) + '</strong>' +
                    '</div>' +
                  '</div>' +
                '</button>'
              ).join('') +
            '</div>' +
          '</section>'
        : '') +
    '</div>'
  );
}

export function renderStitchProductCard({ p, state, money, icon, esc }) {
  const liked = (state.wishlist || []).includes(p.id);
  const shades = (p.variants || []).filter(v => SHADE_SWATCHES[v]);
  const firstVariant = (p.variants && p.variants[0]) || '';
  return (
    '<article class="st-card">' +
      '<button type="button" class="st-card-media" data-action="product-detail" data-id="' + esc(p.id) + '">' +
        '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" decoding="sync" loading="eager" />' +
        (p.tag ? '<span class="st-card-tag">' + esc(p.tag) + '</span>' : '') +
      '</button>' +
      '<button type="button" class="st-heart-btn' + (liked ? ' saved' : '') + '" data-action="wish" data-id="' + esc(p.id) + '" aria-label="Save ' + esc(p.name) + '">' + icon('heart', 15) + '</button>' +
      '<div class="st-card-body">' +
        '<span class="st-card-brand">' + esc(p.brand || 'GLAMGO') + '</span>' +
        '<h3 class="st-card-title">' + esc(p.name) + '</h3>' +
        (shades.length
          ? '<div class="st-shade-dots">' + shades.map(sh => '<span class="st-shade-dot" style="background:' + SHADE_SWATCHES[sh] + '" title="' + esc(sh) + '"></span>').join('') + '</div>'
          : '<span class="st-card-meta st-tabular">' + (firstVariant ? esc(firstVariant) + ' · ' : '') + '★ ' + esc(p.rating || '4.8') + ' (' + esc(p.reviews || 40) + ')</span>') +
        '<div class="st-card-foot">' +
          '<div class="st-price-stack st-tabular"><strong>' + money(p.price) + '</strong>' + (Number(p.old) > Number(p.price) ? '<s>' + money(p.old) + '</s>' : '') + '</div>' +
          '<button type="button" class="st-add-mini" data-action="add-cart" data-id="' + esc(p.id) + '" data-variant="' + esc(firstVariant) + '">+ Add</button>' +
        '</div>' +
      '</div>' +
    '</article>'
  );
}

export function renderStitchExplore({
  state,
  services,
  salons,
  categories,
  userCity,
  isServiceableCity,
  loading,
  error,
  money,
  icon,
  esc,
}) {
  const mode = state.experience === 'salon' ? 'salon' : 'home';
  const activeCat = mode === 'salon' ? (state.salonCategory || 'All') : (state.homeCategory || 'All');

  const headerRow =
    '<div class="st-explore-head">' +
      '<div class="st-seg-pill" role="tablist">' +
        '<button type="button" class="st-seg-btn' + (mode === 'home' ? ' active' : '') + '" data-action="stitch-explore-mode" data-id="home">At Home</button>' +
        '<button type="button" class="st-seg-btn' + (mode === 'salon' ? ' active' : '') + '" data-action="stitch-explore-mode" data-id="salon">Salons</button>' +
      '</div>' +
      '<button type="button" class="st-pill-outline" data-action="exp-filter-toggle" data-exp="' + mode + '">' + icon('filter', 13) + ' Filters</button>' +
    '</div>';

  const catRow =
    '<div class="st-cat-pills">' +
      categories.map(c =>
        '<button type="button" class="st-cat-pill' + (activeCat === c ? ' active' : '') + '" data-action="' + (mode === 'salon' ? 'salon-cat' : 'home-cat') + '" data-id="' + esc(c) + '">' + esc(c) + '</button>'
      ).join('') +
    '</div>';

  if (mode === 'salon') {
    return (
      '<div class="st-body">' +
        headerRow +
        cityBannerHtml({ isServiceableCity, userCity, esc }) +
        catRow +
        '<div class="st-sec-head" style="margin-bottom:0">' +
          '<h2 style="font-size:19px">' + salons.length + ' partner salons in ' + esc(userCity) + '</h2>' +
          '<span style="font-size:11.5px;color:var(--st-ink-2);font-weight:600">Distance: Near to Far</span>' +
        '</div>' +
        (loading
          ? '<div class="st-row-card"><small>Loading salons near ' + esc(userCity) + '…</small></div>'
          : error
            ? '<div class="st-row-card"><div class="st-row-info"><strong>Salons unavailable</strong><small>Tap retry to refresh live salons.</small></div><button type="button" class="st-pill-cta" data-action="retry-catalog">Retry</button></div>'
            : !salons.length
              ? '<div class="st-row-card"><div class="st-row-info"><strong>No salons matched</strong><small>Try clearing filters or switching to Bengaluru.</small></div><button type="button" class="st-pill-cta" data-action="switch-to-bengaluru">Bengaluru</button></div>'
              : salons.map(s =>
                  '<article class="st-salon-hero-card">' +
                    '<div class="st-salon-hero-media">' +
                      '<img src="' + esc(s.img) + '" alt="' + esc(s.name) + '" decoding="sync" loading="eager" data-action="salon-detail" data-id="' + esc(s.id) + '" style="cursor:pointer" />' +
                      '<span class="st-slot-badge">Next slot today</span>' +
                      '<button type="button" class="st-heart-btn' + ((state.wishlist || []).includes(s.id) ? ' saved' : '') + '" data-action="wish" data-id="' + esc(s.id) + '" aria-label="Save ' + esc(s.name) + '">' + icon('heart', 15) + '</button>' +
                    '</div>' +
                    '<div class="st-salon-hero-body">' +
                      '<div class="st-salon-hero-top">' +
                        '<h3 data-action="salon-detail" data-id="' + esc(s.id) + '" style="cursor:pointer">' + esc(s.name) + '</h3>' +
                        '<span class="st-tabular" style="font-size:12px;font-weight:700">' + esc(s.rating || '4.9') + '★ (' + esc(s.reviews || 120) + ')</span>' +
                      '</div>' +
                      '<small style="font-size:12px;color:var(--st-ink-2)">' + (s.area ? esc(s.area) + ' · ' : '') + (s.distanceLabel ? esc(s.distanceLabel) + ' · ' : '') + esc((s.services || []).join(' · ') || userCity) + '</small>' +
                      '<div class="st-salon-hero-foot">' +
                        '<strong class="st-tabular" style="font-size:15px">From ' + money(s.price || 850) + '</strong>' +
                        '<button type="button" class="st-sec-link" data-action="salon-detail" data-id="' + esc(s.id) + '">View menu →</button>' +
                      '</div>' +
                    '</div>' +
                  '</article>'
                ).join('')) +
      '</div>'
    );
  }

  return (
    '<div class="st-body">' +
      headerRow +
      cityBannerHtml({ isServiceableCity, userCity, esc }) +
      '<div class="st-hygiene-bar">✓ Background-verified pros · Sealed single-use hygiene kits</div>' +
      catRow +
      (loading
        ? '<div class="st-row-card"><small>Loading live At-Home services…</small></div>'
        : error
          ? '<div class="st-row-card"><div class="st-row-info"><strong>Catalog unavailable</strong><small>Server may be waking up — tap Retry.</small></div><button type="button" class="st-pill-cta" data-action="retry-catalog">Retry</button></div>'
          : !services.length
            ? (isServiceableCity
                ? '<div class="st-row-card"><div class="st-row-info"><strong>No treatments in this category</strong><small>Clear category or filter selection to see all ' + esc(userCity) + ' rituals.</small></div><button type="button" class="st-pill-cta" data-action="home-cat" data-id="All">Show All</button></div>'
                : '<div class="st-row-card"><div class="st-row-info"><strong>No treatments in ' + esc(userCity) + '</strong><small>Switch to Bengaluru to explore all live treatments.</small></div><button type="button" class="st-pill-cta" data-action="switch-to-bengaluru">Bengaluru</button></div>')
            : '<div class="st-grid-2">' + services.map(s => {
                const liked = (state.wishlist || []).includes(s.id);
                return (
                  '<article class="st-card">' +
                    '<button type="button" class="st-card-media" data-action="service-detail" data-id="' + esc(s.id) + '">' +
                      '<img src="' + esc(s.img) + '" alt="' + esc(s.name) + '" decoding="sync" loading="eager" />' +
                    '</button>' +
                    '<button type="button" class="st-heart-btn' + (liked ? ' saved' : '') + '" data-action="wish" data-id="' + esc(s.id) + '" aria-label="Save ' + esc(s.name) + '">' + icon('heart', 15) + '</button>' +
                    '<div class="st-card-body">' +
                      '<h3 class="st-card-title">' + esc(s.name) + '</h3>' +
                      '<span class="st-card-meta st-tabular">' + esc(s.duration || '60 min') + ' · ' + esc(s.rating || '4.9') + '★ (' + esc(s.reviews || 80) + ')</span>' +
                      '<div class="st-card-foot">' +
                        '<div class="st-price-stack st-tabular"><strong>' + money(s.price) + '</strong></div>' +
                        '<button type="button" class="st-add-mini" data-action="service-detail" data-id="' + esc(s.id) + '">Book</button>' +
                      '</div>' +
                    '</div>' +
                  '</article>'
                );
              }).join('') + '</div>') +
      '<div class="st-how-dark">' +
        '<span class="st-eyebrow">HOW AT-HOME WORKS</span>' +
        '<div class="st-how-steps">' +
          '<div><b>01</b><span>Choose</span></div>' +
          '<div><b>02</b><span>Pick Pro</span></div>' +
          '<div><b>03</b><span>Time</span></div>' +
          '<div><b>04</b><span>Confirm</span></div>' +
        '</div>' +
      '</div>' +
    '</div>'
  );
}

export function renderStitchBeautyStore({
  state,
  products,
  categories,
  loading,
  error,
  money,
  icon,
  esc,
}) {
  const activeCat = state.shopCategory || 'All';
  const heroProd = products.find(p => String(p.tag || '').toUpperCase().includes('BEST')) || products[0] || null;
  const gridProducts = heroProd && products.length > 4
    ? products.filter(p => p.id !== heroProd.id)
    : products;

  return (
    '<div class="st-body">' +
      '<div class="st-cat-pills">' +
        categories.map(c =>
          '<button type="button" class="st-cat-pill' + (activeCat === c ? ' active' : '') + '" data-action="shop-cat" data-id="' + esc(c) + '">' + esc(c) + '</button>'
        ).join('') +
      '</div>' +
      (heroProd
        ? '<div class="st-shop-banner">' +
            '<img src="' + esc(heroProd.img) + '" alt="' + esc(heroProd.name) + '" decoding="sync" loading="eager" />' +
            '<div class="st-shop-banner-copy">' +
              '<div><span class="st-eyebrow" style="color:#FBC27D">' + esc(heroProd.tag || 'FEATURED') + ' · ' + esc(heroProd.brand || 'GLAMGO') + '</span><h2>' + esc(heroProd.name) + '</h2></div>' +
              '<button type="button" class="st-white-pill" data-action="product-detail" data-id="' + esc(heroProd.id) + '">Shop now →</button>' +
            '</div>' +
          '</div>'
        : '') +
      (loading
        ? '<div class="st-row-card"><small>Loading curated Beauty Store…</small></div>'
        : error
          ? '<div class="st-row-card"><div class="st-row-info"><strong>Storefront unavailable</strong><small>Tap retry to load products.</small></div><button type="button" class="st-pill-cta" data-action="retry-catalog">Retry</button></div>'
          : '<div class="st-grid-2">' + gridProducts.map(p => renderStitchProductCard({ p, state, money, icon, esc })).join('') + '</div>') +
    '</div>'
  );
}

export function renderStitchBookingsOverview({ state, formatDate, money, icon, esc }) {
  const showOrders = state.accountTab === 'My orders';
  const bookings = state.bookings || [];
  const orders = state.orders || [];

  const body = showOrders
    ? (orders.length
        ? orders.map(o =>
            '<article class="st-row-card" style="flex-direction:column;align-items:stretch;gap:10px">' +
              '<div style="display:flex;justify-content:space-between;align-items:center">' +
                '<span class="st-eyebrow">ORDER ' + esc(o.id) + '</span>' +
                '<span class="st-sage-pill">' + esc(String(o.status || 'placed').replace('_', ' ')) + '</span>' +
              '</div>' +
              '<strong>' + (o.items || []).map(i => esc(i.name) + ' × ' + i.qty).join(', ') + '</strong>' +
              '<div style="display:flex;justify-content:space-between;align-items:center">' +
                '<small class="st-tabular">' + formatDate(o.date) + ' · ' + money(o.total) + '</small>' +
                '<button type="button" class="st-pill-cta" data-action="tracking" data-id="' + esc(o.id) + '">Track order →</button>' +
              '</div>' +
            '</article>'
          ).join('')
        : '<div class="st-row-card"><div class="st-row-info"><strong>No shop orders yet</strong><small>Discover curated essentials in the Beauty Store.</small></div><button type="button" class="st-pill-cta" data-action="stitch-tab" data-id="shop">Shop</button></div>')
    : (bookings.length
        ? bookings.map(b => {
            const otp = String(b.arrival_otp || '').trim();
            const digits = otp ? otp.slice(0, 4).split('') : [];
            const isConfirmed = String(b.status || '').toLowerCase() === 'confirmed';
            return (
              '<article style="display:flex;flex-direction:column;gap:10px">' +
                (digits.length === 4 && isConfirmed
                  ? '<div class="st-otp-card">' +
                      '<div class="st-otp-top"><span>✓ ARRIVAL SAFETY OTP</span><span>Share on arrival</span></div>' +
                      '<p style="margin:0;font-size:12px;color:#D8CFC2">Share this 4-digit code with your specialist when they arrive:</p>' +
                      '<div class="st-otp-digits">' + digits.map(d => '<span class="st-otp-digit">' + esc(d) + '</span>').join('') + '</div>' +
                    '</div>'
                  : '') +
                '<div class="st-row-card" style="flex-direction:column;align-items:stretch;gap:8px">' +
                  '<div style="display:flex;justify-content:space-between;align-items:center">' +
                    '<span class="st-eyebrow">' + (b.type === 'home' ? 'AT-HOME SERVICE' : 'SALON APPOINTMENT') + '</span>' +
                    '<span class="st-sage-pill">' + esc(b.status || 'Confirmed') + '</span>' +
                  '</div>' +
                  '<strong style="font-size:16px;font-family:var(--serif)">' + esc(b.title) + '</strong>' +
                  '<small class="st-tabular">' + formatDate(b.date) + ' · ' + esc(b.time) + ' · ' + esc(b.location) + '</small>' +
                  '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">' +
                    (isConfirmed ? '<button type="button" class="st-pill-outline" data-action="booking-reschedule-open" data-id="' + esc(b.id) + '">Reschedule</button>' : '') +
                    (isConfirmed ? '<button type="button" class="st-pill-outline" style="color:var(--st-error)" data-action="booking-cancel" data-id="' + esc(b.id) + '">Cancel</button>' : '') +
                    (String(b.status || '').toLowerCase() === 'completed' ? '<button type="button" class="st-pill-cta" data-action="review-add">Write a Review</button>' : '') +
                  '</div>' +
                '</div>' +
              '</article>'
            );
          }).join('')
        : '<div class="st-row-card"><div class="st-row-info"><strong>No bookings yet</strong><small>Book an At-Home ritual or nearby salon visit.</small></div><button type="button" class="st-pill-cta" data-action="stitch-tab" data-id="explore">Explore</button></div>');

  return (
    '<div class="st-body">' +
      '<div class="st-sec-head" style="margin-bottom:0"><h2>My Activity</h2></div>' +
      '<div class="st-seg-pill" style="width:fit-content">' +
        '<button type="button" class="st-seg-btn' + (!showOrders ? ' active' : '') + '" data-action="account-tab" data-id="My bookings">Bookings (' + bookings.length + ')</button>' +
        '<button type="button" class="st-seg-btn' + (showOrders ? ' active' : '') + '" data-action="account-tab" data-id="My orders">Shop Orders (' + orders.length + ')</button>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:12px">' + body + '</div>' +
    '</div>'
  );
}

export function renderStitchProfileHub({ state, money, icon, esc }) {
  const user = state.user || { name: 'Guest', email: 'Sign in to sync bookings & rewards' };
  const initials = (user.name || 'GG').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const isAdmin = user.role === 'admin';

  return (
    '<div class="st-body">' +
      '<div class="st-profile-hero">' +
        '<span class="st-avatar-circle">' + esc(initials) + '</span>' +
        '<div style="flex:1;min-width:0">' +
          '<strong style="display:block;font-size:17px;font-family:var(--serif)">' + esc(user.name) + '</strong>' +
          '<small style="display:block;font-size:12px;color:var(--st-ink-2);overflow:hidden;text-overflow:ellipsis">' + esc(user.email) + '</small>' +
        '</div>' +
        '<button type="button" class="st-pill-outline" data-action="account-tab" data-id="Personal information">Edit</button>' +
      '</div>' +

      '<div class="st-wallet-banner">' +
        '<div>' +
          '<span class="st-eyebrow">GLAMGO WALLET CREDITS</span>' +
          '<strong class="st-tabular">' + money(state.walletCredits || 0) + '</strong>' +
          '<small style="font-size:11px;color:#D8CFC2">Code GLAM10 · 10% off up to ₹300</small>' +
        '</div>' +
        '<button type="button" class="st-white-pill" data-action="account-tab" data-id="Coupons & rewards">Rewards →</button>' +
      '</div>' +

      '<section>' +
        '<span class="st-eyebrow" style="display:block;margin-bottom:8px">YOUR ACCOUNT</span>' +
        '<div class="st-menu-list">' +
          '<button type="button" class="st-menu-row" data-action="account-tab" data-id="Wishlist"><div class="st-menu-row-left">' + icon('heart', 18) + '<div><strong>Favorites &amp; Wishlist</strong><small>' + (state.wishlist || []).length + ' saved ' + ((state.wishlist || []).length === 1 ? 'item' : 'items') + '</small></div></div><span>→</span></button>' +
          '<button type="button" class="st-menu-row" data-action="account-tab" data-id="Saved addresses"><div class="st-menu-row-left">' + icon('pin', 18) + '<div><strong>Saved Addresses</strong><small>' + (state.addresses || []).length + ' ' + ((state.addresses || []).length === 1 ? 'location' : 'locations') + ' saved</small></div></div><span>→</span></button>' +
          '<button type="button" class="st-menu-row" data-action="account-tab" data-id="Notifications"><div class="st-menu-row-left">' + icon('bell', 18) + '<div><strong>Notifications Center</strong><small>' + (state.notifications || []).length + ' ' + ((state.notifications || []).length === 1 ? 'update' : 'updates') + '</small></div></div><span>→</span></button>' +
          '<button type="button" class="st-menu-row" data-action="account-tab" data-id="Reviews"><div class="st-menu-row-left">' + icon('star', 18) + '<div><strong>My Reviews &amp; Ratings</strong><small>Share feedback on services &amp; orders</small></div></div><span>→</span></button>' +
        '</div>' +
      '</section>' +

      '<section>' +
        '<span class="st-eyebrow" style="display:block;margin-bottom:8px">SUPPORT &amp; PARTNERS</span>' +
        '<div class="st-menu-list">' +
          '<button type="button" class="st-menu-row" data-action="support"><div class="st-menu-row-left">' + icon('shield', 18) + '<div><strong>Customer Support &amp; Help</strong><small>+91 63608 49512 · WhatsApp · care@glamgo.in</small></div></div><span>→</span></button>' +
          '<button type="button" class="st-menu-row" data-action="toggle-ai-chat"><div class="st-menu-row-left">' + icon('spark', 18) + '<div><strong>AI Beauty Concierge &amp; WhatsApp</strong><small>Instant ritual &amp; shade advice</small></div></div><span>→</span></button>' +
          '<button type="button" class="st-menu-row" data-action="partners"><div class="st-menu-row-left">' + icon('salon', 18) + '<div><strong>Partner Portal &amp; List Your Salon</strong><small>Salon Owner, At-Home Pro &amp; Seller hub</small></div></div><span>→</span></button>' +
          '<button type="button" class="st-menu-row" data-action="stitch-replay-intro"><div class="st-menu-row-left">' + icon('spark', 18) + '<div><strong>Replay Welcome Intro</strong><small>View Splash &amp; personalization setup</small></div></div><span>→</span></button>' +
          (isAdmin ? '<button type="button" class="st-menu-row" data-action="admin"><div class="st-menu-row-left">' + icon('spark', 18) + '<div><strong>Admin Command Centre</strong><small>Moderation, users &amp; economics</small></div></div><span>→</span></button>' : '') +
          '<button type="button" class="st-menu-row" style="color:var(--st-error)" data-action="logout"><div class="st-menu-row-left">' + icon('logout', 18) + '<div><strong>Log out</strong><small>Sign out of GlamGo on this device</small></div></div><span>→</span></button>' +
        '</div>' +
      '</section>' +
    '</div>'
  );
}
