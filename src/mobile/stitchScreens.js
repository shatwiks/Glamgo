const SHADE_SWATCHES = {
  Rosewood: '#A84B47',
  'Soft Nude': '#C99A84',
  'Deep Berry': '#6B2D3E',
};

/* 04 · Sign In & 1-Tap WhatsApp Login (Exact Stitch Layout) */
export function renderStitchAuth({ state, otpCooldown = 0, icon, esc }) {
  const mode = state.authMode || 'whatsapp';
  const isSignup = mode === 'signup';
  const isReset = mode === 'reset';
  const resendBtnHtml = (actionName, label = 'Resend OTP') =>
    '<div class="otp-resend-row">' +
      '<span>Didn\'t receive the code?</span>' +
      '<button type="button" id="otp-resend-btn" class="otp-resend-btn" data-action="' + actionName + '" data-resend-label="' + esc(label) + '"' + (otpCooldown > 0 ? ' disabled' : '') + '>' +
        (otpCooldown > 0 ? esc(label) + ' in ' + otpCooldown + 's' : esc(label)) +
      '</button>' +
    '</div>';

  const segTabs = !isSignup && !isReset
    ? '<div class="st-auth-seg" role="tablist" aria-label="Sign in method">' +
        '<button type="button" class="' + (mode === 'whatsapp' ? 'active' : '') + '" data-action="auth-mode-set" data-id="whatsapp">WhatsApp</button>' +
        '<button type="button" class="' + (mode === 'email_otp' ? 'active' : '') + '" data-action="auth-mode-set" data-id="email_otp">Email OTP</button>' +
        '<button type="button" class="' + (mode === 'signin' ? 'active' : '') + '" data-action="auth-mode-set" data-id="signin">Password</button>' +
      '</div>'
    : '';

  let formHtml = '';
  if (mode === 'whatsapp') {
    if (state.authWaEnabled === false) {
      formHtml =
        '<div class="st-wa-card" style="text-align:center;padding:18px;border:1px solid var(--st-border,#e7dfd3);border-radius:16px;background:var(--st-surface,#fff)">' +
          '<p style="margin:0 0 6px;font-weight:700;font-size:16px;color:var(--st-ink)">WhatsApp Login activating soon</p>' +
          '<p style="margin:0 0 14px;font-size:13px;color:var(--st-ink-2);line-height:1.5">1-Tap WhatsApp Login is being activated on this server — sign in instantly with Email OTP or Password right now.</p>' +
          '<button type="button" class="st-primary-btn" data-action="auth-mode-set" data-id="email_otp">Continue with Email OTP</button>' +
        '</div>';
    } else if (state.authWaStage === 'verify') {
      formHtml =
        '<div class="st-wa-card" style="text-align:center;padding:18px;border:1px solid var(--st-border,#e7dfd3);border-radius:16px;background:var(--st-surface,#fff)">' +
          '<p style="margin:0 0 6px;font-weight:700;font-size:16px;color:var(--st-ink)">Waiting for WhatsApp confirmation…</p>' +
          '<p style="margin:0 0 12px;font-size:13px;color:var(--st-ink-2);line-height:1.5">Tap <strong>Send</strong> in WhatsApp on the prefilled message containing this code. You’ll sign in automatically.</p>' +
          '<div style="display:inline-block;padding:9px 18px;border-radius:12px;border:1px solid var(--st-gold,#c6a15b);background:#faf6f0;font-weight:800;font-size:18px;letter-spacing:0.14em;margin-bottom:14px">' + esc(state.authWaCode || '') + '</div>' +
          '<button type="button" class="st-primary-btn" style="background:#1E8E4E;color:#fff" data-action="auth-whatsapp-open">Open WhatsApp Again</button>' +
          '<p style="text-align:center;margin:10px 0 0"><button type="button" class="st-sec-link" data-action="auth-whatsapp-cancel">Cancel</button></p>' +
        '</div>';
    } else {
      formHtml =
        '<div class="st-wa-card" style="text-align:center;padding:18px;border:1px solid var(--st-border,#e7dfd3);border-radius:16px;background:var(--st-surface,#fff)">' +
          '<p style="margin:0 0 6px;font-weight:700;font-size:16px;color:var(--st-ink)">1-Tap WhatsApp Login</p>' +
          '<p style="margin:0 0 14px;font-size:13px;color:var(--st-ink-2);line-height:1.5">No SMS fees or typing OTPs. Tap below to open WhatsApp and hit Send on the prefilled message — you’ll be signed in automatically.</p>' +
          '<button type="button" class="st-primary-btn" style="background:#1E8E4E;color:#fff" data-action="auth-whatsapp-start">Continue with WhatsApp</button>' +
          '<p style="text-align:center;margin:10px 0 0"><button type="button" class="st-sec-link" data-action="auth-mode-set" data-id="email_otp">Prefer Email OTP instead?</button></p>' +
        '</div>';
    }
  } else if (mode === 'email_otp') {
    formHtml = state.authEmailOtpStage === 'verify'
      ? '<form id="auth-email-otp-verify-form">' +
          '<p style="margin:0 0 12px;font-size:13px;color:var(--st-ink-2)">6-digit code sent to <strong style="color:var(--st-ink)">' + esc(state.authEmailOtpEmail) + '</strong></p>' +
          '<div class="st-field-group">' +
            '<label class="st-eyebrow" for="auth-otp-input">ENTER 6-DIGIT CODE</label>' +
            '<input id="auth-otp-input" class="st-input-box st-tabular" name="otp" inputmode="numeric" pattern="[0-9]{6}" minlength="6" maxlength="6" required placeholder="4 8 2 9 1 0" autocomplete="one-time-code" style="letter-spacing:.35em;text-align:center;font-weight:700;font-size:18px" />' +
          '</div>' +
          '<button type="submit" class="st-primary-btn">Verify &amp; Continue</button>' +
          resendBtnHtml('auth-email-otp-resend', 'Resend OTP') +
          '<p style="text-align:center;margin:10px 0 0"><button type="button" class="st-sec-link" data-action="auth-email-otp-restart">Use a different email</button></p>' +
        '</form>'
      : '<form id="auth-email-otp-request-form">' +
          '<div class="st-field-group">' +
            '<label class="st-eyebrow" for="st-email-otp-in">EMAIL ADDRESS</label>' +
            '<input id="st-email-otp-in" class="st-input-box" name="email" type="email" required placeholder="ananya@example.in" autocomplete="email" value="' + esc(state.authEmailOtpEmail || '') + '" />' +
          '</div>' +
          '<button type="submit" class="st-primary-btn">Send Email OTP</button>' +
        '</form>';
  } else if (mode === 'reset') {
    formHtml = state.authResetStage === 'confirm'
      ? '<form id="auth-reset-confirm-form">' +
          '<p style="margin:0 0 12px;font-size:13px;color:var(--st-ink-2)">6-digit reset code sent to <strong style="color:var(--st-ink)">' + esc(state.authResetEmail || 'your email') + '</strong></p>' +
          (state.authDevHint ? '<p style="margin:0 0 12px;font-size:12px;color:var(--st-accent-deep);font-weight:600">' + esc(state.authDevHint) + '</p>' : '') +
          '<div class="st-field-group"><label class="st-eyebrow" for="auth-reset-code-input">6-DIGIT RESET CODE</label><input id="auth-reset-code-input" class="st-input-box st-tabular" name="code" inputmode="numeric" pattern="[0-9]{6}" minlength="6" maxlength="6" required placeholder="4 8 2 9 1 0" autocomplete="one-time-code" style="letter-spacing:.35em;text-align:center;font-weight:700;font-size:18px" /></div>' +
          '<div class="st-field-group"><label class="st-eyebrow" for="auth-reset-newpass">NEW PASSWORD</label><input id="auth-reset-newpass" class="st-input-box" name="new_password" type="password" required minlength="6" placeholder="At least 6 characters" autocomplete="new-password" /></div>' +
          '<button type="submit" class="st-primary-btn">Update Password</button>' +
          resendBtnHtml('auth-reset-resend', 'Resend code') +
          '<p style="text-align:center;margin:10px 0 0"><button type="button" class="st-sec-link" data-action="auth-reset-restart">Use another email</button></p>' +
        '</form>'
      : '<form id="auth-reset-request-form">' +
          '<div class="st-field-group"><label class="st-eyebrow" for="st-reset-email-in">ACCOUNT EMAIL</label><input id="st-reset-email-in" class="st-input-box" name="email" type="email" required placeholder="you@example.in" autocomplete="email" value="' + esc(state.authResetEmail || '') + '" /></div>' +
          '<button type="submit" class="st-primary-btn">Send Reset Code</button>' +
          '<p style="text-align:center;margin:12px 0 0"><button type="button" class="st-sec-link" data-action="auth-reset-enter-code">Already have a 6-digit code? Enter it</button></p>' +
        '</form>';
  } else if (isSignup) {
    formHtml =
      '<form id="auth-form">' +
        '<div class="st-field-group"><label class="st-eyebrow">FULL NAME</label><input class="st-input-box" name="name" required placeholder="Aanya Mehta" autocomplete="name" /></div>' +
        '<div class="st-field-group"><label class="st-eyebrow">EMAIL ADDRESS</label><input class="st-input-box" name="email" type="email" required placeholder="aanya@example.in" autocomplete="email" /></div>' +
        '<div class="st-field-group"><label class="st-eyebrow">MOBILE NUMBER</label><input class="st-input-box" name="phone" type="tel" required placeholder="+91 98765 43210" autocomplete="tel" /></div>' +
        '<div class="st-field-group"><label class="st-eyebrow">PASSWORD</label><input class="st-input-box" name="password" type="password" required minlength="6" placeholder="At least 6 characters" autocomplete="new-password" /></div>' +
        '<button type="submit" class="st-primary-btn">Create GlamGo Account</button>' +
      '</form>';
  } else {
    formHtml =
      '<form id="auth-form">' +
        '<div class="st-field-group"><label class="st-eyebrow">EMAIL ADDRESS</label><input class="st-input-box" name="email" type="email" required placeholder="aanya@example.in" autocomplete="email" /></div>' +
        '<div class="st-field-group"><label class="st-eyebrow">PASSWORD</label><input class="st-input-box" name="password" type="password" required placeholder="Enter password" autocomplete="current-password" /></div>' +
        '<div style="display:flex;justify-content:flex-end;margin:-6px 0 14px"><button type="button" class="st-sec-link" data-action="auth-mode-set" data-id="reset">Forgot password?</button></div>' +
        '<button type="submit" class="st-primary-btn">Sign In &amp; Continue</button>' +
      '</form>';
  }

  return (
    '<main class="st-auth-page">' +
      '<div class="st-auth-top">' +
        '<img src="./assets/glamgo-logo.png" alt="GLAMGO" class="st-auth-logo" decoding="sync" loading="eager" />' +
        '<button type="button" class="st-sec-link" data-action="guest-browse">Continue as guest</button>' +
      '</div>' +
      '<div>' +
        '<h1 style="margin:0 0 8px;font-family:var(--serif);font-size:33px;line-height:1.1;font-weight:500">' +
          (isSignup ? 'Join GlamGo <em style="color:var(--st-accent-deep);font-style:italic">in seconds.</em>' : isReset ? 'Reset your <em style="color:var(--st-accent-deep);font-style:italic">password.</em>' : 'One account for every side of <em style="color:var(--st-accent-deep);font-style:italic">beauty.</em>') +
        '</h1>' +
        '<p style="margin:0;font-size:13.5px;color:var(--st-ink-2);line-height:1.5">Manage at-home bookings, salon reservations, and beauty orders in one place.</p>' +
      '</div>' +
      segTabs +
      (state.authError
        ? '<div class="st-city-notice" role="alert" style="background:#FFF2F2;border-color:#F1C4C4"><p style="color:#9A2C2C;font-weight:600">' + esc(state.authError) + '</p></div>'
        : '') +
      formHtml +
      '<div class="st-or-divider">OR</div>' +
      '<p style="margin:0;text-align:center;font-size:13.5px;color:var(--st-ink-2)">' +
        (isReset
          ? '<button type="button" class="st-sec-link" style="color:var(--st-ink)" data-action="auth-mode-set" data-id="signin">Back to Sign In</button>'
          : (isSignup ? 'Already have an account? ' : 'New to GlamGo? ') +
            '<button type="button" class="st-sec-link" style="color:var(--st-ink)" data-action="auth-toggle">' + (isSignup ? 'Sign in' : 'Create an account') + '</button>') +
      '</p>' +
    '</main>'
  );
}

/* 11 · At-Home Service Detail & Hygiene Promise */
export function renderStitchServiceDetail({ service, state, userCity, reviewsHtml, money, icon, esc }) {
  if (!service) {
    return (
      '<div class="st-body">' +
        '<button type="button" class="st-pill-outline" style="width:fit-content" data-action="stitch-tab" data-id="explore">← Back</button>' +
        '<div class="st-row-card"><div class="st-row-info"><strong>Service unavailable</strong><small>Return to Explore to pick another treatment.</small></div></div>' +
      '</div>'
    );
  }
  const saved = (state.wishlist || []).includes(service.id);
  const inBengaluru = String(userCity || '').trim().toLowerCase() === 'bengaluru';
  const steps = service.category === 'Hair'
    ? ['Consultation & Scalp Prep', 'Nourishing Mask & Steam', 'Precision Styling & Blowout', 'Anti-Frizz Serum Seal']
    : service.category === 'Spa'
      ? ['Aromatic Welcome & Pressure Check', 'Warm Botanical Oil Application', 'Deep Tissue Release Ritual', 'Restorative Cool Towel Finish']
      : ['Botanical Double Cleanse', 'Enzyme Steam & Exfoliation', 'Lymphatic Sculpting Massage', 'Barrier Glow Mask'];

  return (
    '<div style="padding-bottom:96px">' +
      '<div class="st-detail-hero fade-bottom">' +
        '<img src="' + esc(service.img) + '" alt="' + esc(service.name) + '" decoding="sync" loading="eager" />' +
        '<div class="st-float-nav">' +
          '<button type="button" class="st-float-circle" data-action="stitch-tab" data-id="explore" aria-label="Go back">←</button>' +
          '<button type="button" class="st-float-circle' + (saved ? ' saved' : '') + '" data-action="wish" data-id="' + esc(service.id) + '" aria-label="Save ritual">' + icon('heart', 17) + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="st-body" style="padding-top:4px">' +
        (!inBengaluru
          ? '<div class="st-city-notice" role="status"><p><strong>Bengaluru only:</strong> At-home beauty rituals are currently available only in Bengaluru. Switch to Bengaluru to book, or browse Salons &amp; the Beauty Store in ' + esc(userCity || 'your city') + '.</p></div>'
          : '') +
        '<div>' +
          '<span class="st-eyebrow">AT-HOME ' + esc(service.category || 'RITUAL').toUpperCase() + ' &middot; BENGALURU</span>' +
          '<h1 style="margin:6px 0;font-family:var(--serif);font-size:32px;line-height:1.1;font-weight:500">' + esc(service.name) + '</h1>' +
          '<p class="st-tabular" style="margin:0;font-size:13.5px;color:var(--st-ink-2)">' +
            esc(service.duration || '60 min') + ' &middot; ' + esc(service.rating || '4.9') + '★' + (Number(service.reviews || 0) > 0 ? ' (' + esc(service.reviews) + ' reviews)' : '') + ' &middot; <strong style="color:var(--st-ink)">' + money(service.price) + '</strong>' +
          '</p>' +
          (service.desc ? '<p style="margin:10px 0 0;font-size:13.5px;color:var(--st-ink-2);line-height:1.5">' + esc(service.desc) + '</p>' : '') +
        '</div>' +

        '<section class="st-hygiene-card">' +
          '<h2>' + icon('shield', 18) + ' GlamGo Hygiene Promise</h2>' +
          '<ul class="st-hygiene-list">' +
            '<li><span style="color:var(--st-verified)">✓</span> Background-verified specialist</li>' +
            '<li><span style="color:var(--st-verified)">✓</span> Sealed single-use kit unboxed in front of you</li>' +
            '<li><span style="color:var(--st-verified)">✓</span> Hospital-grade tool sanitization</li>' +
          '</ul>' +
        '</section>' +

        '<section>' +
          '<div class="st-sec-head"><h2>What\'s Included</h2></div>' +
          '<div class="st-step-card">' +
            steps.map((st, idx) =>
              '<div class="st-step-row"><span class="st-step-num st-tabular">0' + (idx + 1) + '</span><span>' + esc(st) + '</span></div>'
            ).join('') +
          '</div>' +
        '</section>' +

        '<div class="st-row-card" style="background:rgba(239,234,225,0.7);flex-direction:column;align-items:flex-start;gap:4px">' +
          '<strong style="font-size:12.5px">Specialist brings everything — bed, fresh linens, and sealed kit.</strong>' +
          '<small style="font-size:12px;color:var(--st-ink-2)">Free reschedule up to 2 hrs prior.</small>' +
        '</div>' +

        reviewsHtml +
      '</div>' +

      '<footer class="st-sticky-cta">' +
        '<div>' +
          '<strong class="st-tabular" style="display:block;font-size:18px;font-weight:700">' + money(service.price) + '</strong>' +
          '<small style="font-size:11.5px;color:var(--st-ink-2)" class="st-tabular">' + esc(service.duration || '60 min') + ' &middot; At Home</small>' +
        '</div>' +
        (inBengaluru
          ? '<button type="button" class="st-primary-btn" style="flex:1;height:46px;font-size:14px" data-action="book-home" data-id="' + esc(service.id) + '">Choose Specialist &amp; Time</button>'
          : '<button type="button" class="st-primary-btn" style="flex:1;height:46px;font-size:14px" data-action="location-set" data-id="Indiranagar, Bengaluru">Switch to Bengaluru</button>') +
      '</footer>' +
    '</div>'
  );
}

/* 10 · Salon Detail & Guest Service Menu */
export function renderStitchSalonDetail({ salon, gallery, activeIdx, menuServices, reviewsHtml, money, icon, esc }) {
  if (!salon) {
    return (
      '<div class="st-body">' +
        '<button type="button" class="st-pill-outline" style="width:fit-content" data-action="stitch-explore-mode" data-id="salon">← Back to Salons</button>' +
        '<div class="st-row-card"><div class="st-row-info"><strong>Salon unavailable</strong><small>Return to Explore Salons.</small></div></div>' +
      '</div>'
    );
  }
  const cats = Array.isArray(salon.services) && salon.services.length ? salon.services : ['Hair', 'Skin', 'Nails', 'Makeup'];
  const staff = Array.isArray(salon.staff) ? salon.staff : [];
  const locLine = esc(salon.area || salon.city || 'Bengaluru') + (salon.distanceLabel ? ' &middot; ' + esc(salon.distanceLabel) : '');

  return (
    '<div style="padding-bottom:96px">' +
      '<div class="st-detail-hero rounded-bottom">' +
        '<img src="' + esc(gallery[activeIdx] || salon.img) + '" alt="' + esc(salon.name) + '" decoding="sync" loading="eager" />' +
        '<div class="st-float-nav">' +
          '<button type="button" class="st-float-circle" data-action="stitch-explore-mode" data-id="salon" aria-label="Go back">←</button>' +
          (gallery.length > 1
            ? '<div style="display:flex;gap:8px">' +
                '<button type="button" class="st-float-circle" data-action="salon-gallery-prev" aria-label="Previous photo">‹</button>' +
                '<button type="button" class="st-float-circle" data-action="salon-gallery-next" aria-label="Next photo">›</button>' +
              '</div>'
            : '') +
        '</div>' +
        '<span class="st-photo-counter st-tabular">' + (activeIdx + 1) + ' / ' + Math.max(1, gallery.length) + '</span>' +
      '</div>' +

      '<div class="st-body">' +
        '<section>' +
          '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px">' +
            '<h1 style="margin:0;font-family:var(--serif);font-size:28px;line-height:1.12;font-weight:600">' + esc(salon.name) + '</h1>' +
            '<span class="st-sage-pill st-tabular" style="flex-shrink:0">' + esc(salon.rating || '4.9') + '★' + (Number(salon.reviews || 0) > 0 ? ' (' + esc(salon.reviews) + ')' : '') + '</span>' +
          '</div>' +
          '<p class="st-tabular" style="margin:6px 0 4px;font-size:13px;color:var(--st-ink-2)">' + locLine + '</p>' +
          (salon.about ? '<p style="margin:0;font-size:12.5px;color:var(--st-ink-2);line-height:1.5">' + esc(salon.about) + '</p>' : '') +
        '</section>' +

        '<section>' +
          '<span class="st-eyebrow" style="display:block;margin-bottom:8px">SERVICE CATEGORIES</span>' +
          '<div class="st-salon-cat-4">' +
            cats.slice(0, 4).map((c, idx) =>
              '<button type="button" class="st-salon-cat-btn' + (idx === 0 ? ' active' : '') + '" data-action="book-salon" data-id="' + esc(salon.id) + '" data-service="' + esc(c) + '">' +
                icon(c.toLowerCase().includes('hair') ? 'spark' : 'salon', 16) +
                '<span>' + esc(c) + '</span>' +
              '</button>'
            ).join('') +
          '</div>' +
        '</section>' +

        (menuServices.length
          ? '<section style="display:flex;flex-direction:column;gap:10px">' +
              '<span class="st-eyebrow">SALON MENU</span>' +
              menuServices.map(svc =>
                '<article class="st-row-card" style="justify-content:space-between">' +
                  '<div class="st-row-info"><strong>' + esc(svc.name) + '</strong><small class="st-tabular">' + esc(svc.duration || '45 min') + ' &middot; ' + money(svc.price) + '</small></div>' +
                  '<button type="button" class="st-pill-cta" data-action="book-salon" data-id="' + esc(salon.id) + '" data-service-id="' + esc(svc.id) + '">+ Book</button>' +
                '</article>'
              ).join('') +
            '</section>'
          : '') +

        (staff.length
          ? '<section style="display:flex;flex-direction:column;gap:8px">' +
              '<span class="st-eyebrow">TEAM AT THIS SALON</span>' +
              staff.map(p =>
                '<div class="st-row-card">' +
                  (p.img ? '<div class="st-row-thumb" style="width:46px;height:46px;border-radius:999px"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" decoding="sync" loading="eager" /></div>' : '<span class="st-avatar-circle" style="width:46px;height:46px;font-size:17px">' + esc((p.name || 'S')[0]) + '</span>') +
                  '<div class="st-row-info"><strong>' + esc(p.name) + '</strong><small>' + esc(p.specialty || 'Senior Specialist') + '</small></div>' +
                '</div>'
              ).join('') +
            '</section>'
          : '') +

        reviewsHtml +
      '</div>' +

      '<footer class="st-sticky-cta">' +
        '<div>' +
          '<small style="display:block;font-size:11px;color:var(--st-ink-2)">' + esc(salon.hours || '10:00 AM – 8:30 PM') + '</small>' +
          '<strong class="st-tabular" style="font-size:17px">From ' + money(salon.price || 850) + '</strong>' +
        '</div>' +
        '<button type="button" class="st-primary-btn" style="flex:1;height:46px;font-size:14px" data-action="book-salon" data-id="' + esc(salon.id) + '">Book an Appointment</button>' +
      '</footer>' +
    '</div>'
  );
}

/* 14 · Product Detail (PDP) & Shade/Size Selector */
export function renderStitchProductDetail({ product, state, userCity, discountPct, sellerName, reviewsHtml, money, icon, esc }) {
  if (!product) {
    return (
      '<div class="st-body">' +
        '<button type="button" class="st-pill-outline" style="width:fit-content" data-action="stitch-tab" data-id="shop">← Back to Store</button>' +
        '<div class="st-row-card"><div class="st-row-info"><strong>Product unavailable</strong><small>Browse other essentials in Beauty Store.</small></div></div>' +
      '</div>'
    );
  }
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const selectedVariant = state.productVariant || variants[0] || '';
  const hasShadeSwatches = variants.some(v => SHADE_SWATCHES[v]);
  const saved = (state.wishlist || []).includes(product.id);

  return (
    '<div style="padding-bottom:96px">' +
      '<div class="st-detail-hero">' +
        '<img src="' + esc(product.img) + '" alt="' + esc(product.name) + '" decoding="sync" loading="eager" />' +
        '<div class="st-float-nav">' +
          '<button type="button" class="st-float-circle" data-action="stitch-tab" data-id="shop" aria-label="Back to Store">←</button>' +
          '<button type="button" class="st-float-circle' + (saved ? ' saved' : '') + '" data-action="wish" data-id="' + esc(product.id) + '" aria-label="Save product">' + icon('heart', 17) + '</button>' +
        '</div>' +
      '</div>' +

      '<div class="st-body">' +
        '<section>' +
          '<span class="st-eyebrow">' + esc(product.brand || 'GLAMGO') + (product.tag ? ' &middot; ' + esc(product.tag) : '') + '</span>' +
          '<h1 style="margin:6px 0;font-family:var(--serif);font-size:31px;line-height:1.1;font-weight:500">' + esc(product.name) + '</h1>' +
          '<div style="display:flex;align-items:center;gap:8px;margin-top:4px">' +
            '<strong class="st-tabular" style="font-size:20px;font-weight:700">' + money(product.price) + '</strong>' +
            (Number(product.old) > Number(product.price) ? '<s class="st-tabular" style="font-size:13.5px;color:var(--st-ink-muted)">' + money(product.old) + '</s>' : '') +
            (discountPct > 0 ? '<span class="st-sage-pill" style="background:var(--st-accent-soft);color:var(--st-ink)">' + discountPct + '% off</span>' : '') +
          '</div>' +
          '<small class="st-tabular" style="display:block;margin-top:4px;font-size:12px;color:var(--st-ink-2)">' + esc(product.rating || '4.8') + '★' + (Number(product.reviews || 0) > 0 ? ' (' + esc(product.reviews) + ' verified reviews)' : '') + '</small>' +
        '</section>' +

        '<div class="st-row-card" style="justify-content:space-between">' +
          '<div class="st-row-info">' +
            '<strong style="font-size:12.5px">Sold by ' + esc(sellerName || product.brand || 'GlamGo Studio') + ' &middot; Fulfilled by GlamGo</strong>' +
            '<small style="color:var(--st-verified);font-weight:600">✓ 100% Authentic &middot; Easy 7-day returns</small>' +
          '</div>' +
        '</div>' +

        (variants.length
          ? '<section style="display:flex;flex-direction:column;gap:9px">' +
              '<div style="display:flex;justify-content:space-between;align-items:center">' +
                '<span class="st-eyebrow">' + (hasShadeSwatches ? 'SHADE' : 'OPTION / SIZE') + '</span>' +
                '<strong style="font-size:13px">' + esc(selectedVariant) + '</strong>' +
              '</div>' +
              (hasShadeSwatches
                ? '<div class="st-swatch-row">' + variants.map(v =>
                    '<button type="button" class="st-swatch-circle' + (selectedVariant === v ? ' active' : '') + '" data-action="variant" data-id="' + esc(v) + '" aria-label="' + esc(v) + '">' +
                      '<span style="background:' + (SHADE_SWATCHES[v] || '#B86B52') + '"></span>' +
                    '</button>'
                  ).join('') + '</div>'
                : '<div class="st-cat-pills">' + variants.map(v =>
                    '<button type="button" class="st-cat-pill' + (selectedVariant === v ? ' active' : '') + '" data-action="variant" data-id="' + esc(v) + '">' + esc(v) + '</button>'
                  ).join('') + '</div>') +
            '</section>'
          : '') +

        '<section class="st-accordion">' +
          '<details open><summary>Details <span>▾</span></summary><div>' + esc(product.description || product.desc || 'Crafted for gentle, luminous daily care across Indian skin & hair types.') + '</div></details>' +
          (product.ingredients ? '<details open><summary>Key Ingredients <span>▾</span></summary><div>' + esc(product.ingredients) + '</div></details>' : '') +
          '<details><summary>Delivery to ' + esc(userCity) + ' (Express, Free) <span>▾</span></summary><div>Complimentary express delivery across Bengaluru, Mumbai &amp; Delhi with 7-day return protection.</div></details>' +
          '<details><summary>' + (Number(product.reviews || 0) > 0 ? 'Reviews (' + esc(product.reviews) + ')' : 'Reviews') + ' <span>▾</span></summary><div>' + reviewsHtml + '</div></details>' +
        '</section>' +
      '</div>' +

      '<footer class="st-sticky-cta">' +
        '<button type="button" class="st-pill-outline" style="height:46px;padding:0 16px;font-size:13.5px;border-radius:10px" data-action="buy-now" data-id="' + esc(product.id) + '" data-variant="' + esc(selectedVariant) + '">Buy Now</button>' +
        '<button type="button" class="st-primary-btn" style="flex:1;height:46px;font-size:14px" data-action="add-cart" data-id="' + esc(product.id) + '" data-variant="' + esc(selectedVariant) + '">Add to Bag &middot; ' + money(product.price) + '</button>' +
      '</footer>' +
    '</div>'
  );
}

/* 15 · Beauty Bag & Checkout */
export function renderStitchCart({ entries, state, subtotal, shipping = 0, discount, total, money, icon, esc }) {
  if (!entries.length) {
    return (
      '<div style="padding-bottom:96px">' +
        '<header class="st-subhead"><div class="st-subhead-left"><button type="button" class="st-back-circle" data-action="stitch-tab" data-id="shop">←</button><h1>Beauty Bag</h1></div></header>' +
        '<div class="st-body"><div class="st-row-card" style="flex-direction:column;align-items:center;text-align:center;padding:30px 18px;gap:10px">' +
          icon('bag', 28) +
          '<strong style="font-size:17px;font-family:var(--serif)">Your beauty bag is empty</strong>' +
          '<small>Explore curated skincare, makeup &amp; grooming essentials.</small>' +
          '<button type="button" class="st-primary-btn" style="margin-top:8px" data-action="stitch-tab" data-id="shop">Explore Beauty Store</button>' +
        '</div></div>' +
      '</div>'
    );
  }
  const freeGap = Math.max(0, 1500 - subtotal);

  return (
    '<div style="padding-bottom:96px">' +
      '<header class="st-subhead">' +
        '<div class="st-subhead-left"><button type="button" class="st-back-circle" data-action="stitch-tab" data-id="shop">←</button><h1>Beauty Bag</h1></div>' +
        '<span class="st-tabular" style="font-size:12px;color:var(--st-ink-2);font-weight:600">' + (() => { const n = entries.reduce((s, e) => s + e.qty, 0); return n + (n === 1 ? ' item' : ' items'); })() + '</span>' +
      '</header>' +

      '<div class="st-body">' +
        (shipping === 0
          ? '<div class="st-hygiene-bar">✓ You\'ve unlocked complimentary express delivery</div>'
          : '<div class="st-city-notice"><p>Add <strong>' + money(freeGap) + '</strong> more for free express delivery (otherwise ' + money(shipping) + ').</p></div>') +

        '<section style="display:flex;flex-direction:column;gap:10px">' +
          entries.map(e =>
            '<article class="st-row-card" style="align-items:flex-start">' +
              '<div class="st-row-thumb"><img src="' + esc(e.product.img) + '" alt="' + esc(e.product.name) + '" decoding="sync" loading="eager" /></div>' +
              '<div class="st-row-info">' +
                '<strong>' + esc(e.product.name) + '</strong>' +
                '<small>' + esc(e.product.brand || 'GLAMGO') + (e.variant ? ' &middot; ' + esc(e.variant) : '') + '</small>' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px">' +
                  '<strong class="st-tabular" style="font-size:14px">' + money(e.lineTotal) + '</strong>' +
                  '<div style="display:flex;align-items:center;gap:8px">' +
                    '<div class="st-qty-pill">' +
                      '<button type="button" data-action="cart-qty" data-id="' + esc(e.key) + '" data-delta="-1" aria-label="Decrease">−</button>' +
                      '<span class="st-tabular" style="font-size:12.5px;font-weight:700">' + e.qty + '</span>' +
                      '<button type="button" data-action="cart-qty" data-id="' + esc(e.key) + '" data-delta="1" aria-label="Increase">+</button>' +
                    '</div>' +
                    '<button type="button" class="st-sec-link" style="color:var(--st-error);font-size:11.5px" data-action="cart-remove" data-id="' + esc(e.key) + '">Remove</button>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</article>'
          ).join('') +
        '</section>' +

        '<section class="st-hood-card">' +
          (state.coupon
            ? '<div style="display:flex;align-items:center;justify-content:space-between">' +
                '<div><strong style="display:block;font-size:13.5px">' + esc(state.coupon) + ' applied</strong><small style="color:var(--st-verified);font-weight:600">Saved ' + money(discount) + '</small></div>' +
                '<button type="button" class="st-sec-link" data-action="coupon-remove">Remove</button>' +
              '</div>'
            : '<form id="coupon-form" style="display:flex;gap:8px">' +
                '<input class="st-input-box" style="height:40px;flex:1" name="coupon" placeholder="Enter coupon (e.g. GLAM10)" value="" />' +
                '<button type="submit" class="st-pill-cta" style="border-radius:10px;padding:0 16px">Apply</button>' +
              '</form>') +
        '</section>' +

        '<section class="st-kv-card">' +
          '<div class="st-kv-row"><span style="color:var(--st-ink-2)">Subtotal</span><strong class="st-tabular">' + money(subtotal) + '</strong></div>' +
          (discount > 0 ? '<div class="st-kv-row"><span style="color:var(--st-ink-2)">Coupon (' + esc(state.coupon) + ')</span><strong class="st-tabular" style="color:var(--st-verified)">−' + money(discount) + '</strong></div>' : '') +
          '<div class="st-kv-row"><span style="color:var(--st-ink-2)">Delivery</span><strong class="st-tabular" style="color:' + (shipping === 0 ? 'var(--st-verified)' : 'var(--st-ink)') + '">' + (shipping === 0 ? 'Free' : money(shipping)) + '</strong></div>' +
          '<div class="st-kv-row"><strong>Total</strong><strong class="st-tabular" style="font-size:17px">' + money(total) + '</strong></div>' +
        '</section>' +
      '</div>' +

      '<footer class="st-sticky-cta">' +
        '<strong class="st-tabular" style="font-size:18px">' + money(total) + '</strong>' +
        '<button type="button" class="st-primary-btn" style="flex:1;height:46px;font-size:14px" data-action="checkout">Proceed to Checkout →</button>' +
      '</footer>' +
    '</div>'
  );
}

export function renderStitchCheckout({ entries, state, subtotal, shipping = 0, discount, walletDeduction, total, resError = null, resLoading = false, money, icon, esc }) {
  const addresses = state.addresses || [];
  const selectedIdx = Number(state.selectedCheckoutAddressIdx || 0);
  const payModes = [
    { id: 'UPI', label: 'Razorpay / UPI · GPay / PhonePe', badge: 'UPI' },
    { id: 'Card', label: 'Credit / Debit Card', badge: '' },
    { id: 'Cash on delivery', label: 'Cash on Delivery', badge: '' },
  ];

  return (
    '<div style="padding-bottom:96px">' +
      '<header class="st-subhead">' +
        '<div class="st-subhead-left"><button type="button" class="st-back-circle" data-action="cart">←</button><h1>Checkout</h1></div>' +
        '<span class="st-tabular" style="font-size:12px;color:var(--st-ink-2)">' + entries.length + (entries.length === 1 ? ' item' : ' items') + '</span>' +
      '</header>' +

      '<div class="st-body">' +
        (resLoading
          ? '<div class="st-city-notice" role="status"><p>Checking live seller availability &amp; shipping…</p></div>'
          : '') +
        (resError
          ? '<div class="st-city-notice" role="alert"><p><strong>Inventory check issue:</strong> ' + esc(resError) + '</p></div>'
          : '') +
        (state.paymentNotice
          ? '<div class="st-city-notice" role="alert"><p><strong>' + esc(state.paymentNotice.title) + ':</strong> ' + esc(state.paymentNotice.message) + '</p></div>'
          : '') +

        '<section style="display:flex;flex-direction:column;gap:8px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center"><span class="st-eyebrow">DELIVERY ADDRESS</span><button type="button" class="st-sec-link" data-action="address-add">+ Add new</button></div>' +
          (addresses.length
            ? '<select id="checkout-address" class="st-input-box" style="font-size:13px">' +
                addresses.map((a, idx) => '<option value="' + idx + '"' + (idx === selectedIdx ? ' selected' : '') + '>' + esc(a.label) + ' — ' + esc(a.text) + '</option>').join('') +
              '</select>'
            : '<div class="st-row-card"><div class="st-row-info"><strong>No delivery address</strong><small>Add an address to complete checkout.</small></div><button type="button" class="st-pill-cta" data-action="address-add">Add</button></div>') +
        '</section>' +

        (Number(state.walletCredits || 0) > 0
          ? '<div class="st-row-card" style="justify-content:space-between">' +
              '<div class="st-row-info"><strong>GlamGo Wallet Credit</strong><small class="st-tabular">Available: ' + money(state.walletCredits) + '</small></div>' +
              '<button type="button" class="' + (state.applyWalletCredit ? 'st-pill-cta' : 'st-pill-outline') + '" data-action="checkout-toggle-credit">' + (state.applyWalletCredit ? 'Applied ✓' : 'Apply') + '</button>' +
            '</div>'
          : '') +

        '<section style="display:flex;flex-direction:column;gap:8px">' +
          '<span class="st-eyebrow">PAYMENT METHOD</span>' +
          '<div class="st-pay-list">' +
            payModes.map(pm =>
              '<button type="button" class="st-pay-row' + (state.checkoutPayment === pm.id ? ' active' : '') + '" data-action="payment" data-id="' + esc(pm.id) + '">' +
                '<div style="display:flex;align-items:center;gap:10px"><span class="st-radio-dot"></span><strong style="font-size:13.5px">' + esc(pm.label) + '</strong></div>' +
                (pm.badge ? '<span class="st-pill-cta" style="font-size:10px;padding:3px 8px">' + pm.badge + '</span>' : '') +
              '</button>'
            ).join('') +
          '</div>' +
        '</section>' +

        '<section class="st-kv-card">' +
          '<div class="st-kv-row"><span style="color:var(--st-ink-2)">Subtotal</span><strong class="st-tabular">' + money(subtotal) + '</strong></div>' +
          (discount > 0 ? '<div class="st-kv-row"><span style="color:var(--st-ink-2)">Coupon (' + esc(state.coupon) + ')</span><strong class="st-tabular" style="color:var(--st-verified)">−' + money(discount) + '</strong></div>' : '') +
          (walletDeduction > 0 ? '<div class="st-kv-row"><span style="color:var(--st-ink-2)">Wallet credit</span><strong class="st-tabular" style="color:var(--st-verified)">−' + money(walletDeduction) + '</strong></div>' : '') +
          '<div class="st-kv-row"><span style="color:var(--st-ink-2)">Delivery</span><strong class="st-tabular" style="color:' + (shipping === 0 ? 'var(--st-verified)' : 'var(--st-ink)') + '">' + (shipping === 0 ? 'Free' : money(shipping)) + '</strong></div>' +
          '<div class="st-kv-row"><strong>Total Payable</strong><strong class="st-tabular" style="font-size:18px">' + money(total) + '</strong></div>' +
        '</section>' +
      '</div>' +

      '<footer class="st-sticky-cta">' +
        '<strong class="st-tabular" style="font-size:18px">' + money(total) + '</strong>' +
        '<button type="button" class="st-primary-btn" style="flex:1;height:46px;font-size:14px" data-action="place-order"' + (state.checkoutBusy || resLoading || Boolean(resError) ? ' disabled aria-disabled="true"' : '') + '>' +
          (state.checkoutBusy ? 'Processing…' : (state.checkoutPayment === 'Cash on delivery' ? 'Place COD Order · ' + money(total) : 'Pay ' + money(total) + ' via ' + esc(state.checkoutPayment || 'UPI'))) +
        '</button>' +
      '</footer>' +
    '</div>'
  );
}

/* 16 · Booking & Order Confirmation */
export function renderStitchConfirmation({ kind, record, formatDate, money, icon, esc }) {
  const isBooking = kind === 'booking';
  const otp = isBooking ? String(record?.arrival_otp || '').trim() : '';
  const digits = otp ? otp.slice(0, 4).split('') : [];

  return (
    '<div class="st-body" style="padding-top:26px;padding-bottom:40px">' +
      '<section style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px">' +
        '<span class="st-confirm-seal">' + icon('check', 26) + '</span>' +
        '<h1 style="margin:0;font-family:var(--serif);font-size:32px;line-height:1.1;font-weight:500">' +
          (isBooking ? 'Your ritual is <em style="color:var(--st-accent);font-style:italic">confirmed.</em>' : 'Your order is <em style="color:var(--st-accent);font-style:italic">confirmed.</em>') +
        '</h1>' +
        (record?.id ? '<span class="st-cat-pill st-tabular" style="background:var(--st-subtle)">ID #' + esc(record.id) + '</span>' : '') +
      '</section>' +

      (digits.length === 4
        ? '<div class="st-otp-card">' +
            '<div class="st-otp-top"><span>✓ ARRIVAL SAFETY OTP</span><span>Share on arrival</span></div>' +
            '<div class="st-otp-digits">' + digits.map(d => '<span class="st-otp-digit">' + esc(d) + '</span>').join('') + '</div>' +
          '</div>'
        : '') +

      (record
        ? '<section class="st-kv-card">' +
            (isBooking
              ? '<div class="st-kv-row"><span class="st-eyebrow">SERVICE</span><strong style="text-align:right">' + esc(record.title) + '</strong></div>' +
                '<div class="st-kv-row"><span class="st-eyebrow">SPECIALIST</span><strong>' + esc(record.professional || 'Assigned Specialist') + '</strong></div>' +
                '<div class="st-kv-row"><span class="st-eyebrow">DATE &amp; TIME</span><strong class="st-tabular">' + formatDate(record.date) + ' &middot; ' + esc(record.time) + '</strong></div>' +
                '<div class="st-kv-row"><span class="st-eyebrow">LOCATION</span><strong style="text-align:right">' + esc(record.location) + '</strong></div>' +
                '<div class="st-kv-row"><span class="st-eyebrow">AMOUNT</span><strong class="st-tabular">' + money(record.price || 0) + '</strong></div>'
              : '<div class="st-kv-row"><span class="st-eyebrow">ITEMS</span><strong style="text-align:right">' + (record.items || []).map(i => esc(i.name) + ' × ' + i.qty).join(', ') + '</strong></div>' +
                '<div class="st-kv-row"><span class="st-eyebrow">PAYMENT</span><strong>' + esc(record.payment_method || 'Paid') + '</strong></div>' +
                '<div class="st-kv-row"><span class="st-eyebrow">TOTAL</span><strong class="st-tabular">' + money(record.total || 0) + '</strong></div>') +
          '</section>'
        : '') +

      '<div style="display:flex;flex-direction:column;gap:10px;margin-top:8px">' +
        '<button type="button" class="st-primary-btn" data-action="' + (isBooking ? 'stitch-tab' : 'tracking') + '" data-id="' + (isBooking ? 'bookings' : esc(record?.id || '')) + '">' +
          (isBooking ? 'View My Bookings' : 'Track Live Order →') +
        '</button>' +
        '<button type="button" class="st-sec-link" style="text-align:center;padding:8px" data-action="stitch-tab" data-id="home">Back to Home</button>' +
      '</div>' +
    '</div>'
  );
}

/* 26 · Live Order Tracking & Return Request */
export function renderStitchTracking({ order, formatDate, money, esc }) {
  if (!order) {
    return (
      '<div class="st-body">' +
        '<button type="button" class="st-pill-outline" style="width:fit-content" data-action="stitch-tab" data-id="bookings">← Back</button>' +
        '<div class="st-row-card"><div class="st-row-info"><strong>Order not found</strong><small>Check My Orders under Bookings tab.</small></div></div>' +
      '</div>'
    );
  }
  const st = String(order.status || 'placed').toLowerCase();
  const stepIdx = st.includes('deliver') ? 4 : st.includes('out') ? 3 : st.includes('ship') || st.includes('transit') ? 2 : st.includes('pack') || st.includes('confirm') ? 1 : 0;
  const stages = ['Order Confirmed', 'Packed by Seller', 'Shipped', 'Out for Delivery', 'Delivered'];
  const addressText = typeof order.address === 'string'
    ? order.address
    : [order.address?.label, order.address?.text].filter(Boolean).join(' — ');
  const suborders = Array.isArray(order.suborders) ? order.suborders : [];

  return (
    '<div style="padding-bottom:96px">' +
      '<header class="st-subhead">' +
        '<div class="st-subhead-left">' +
          '<button type="button" class="st-back-circle" data-action="account-tab" data-id="My orders">←</button>' +
          '<div><h1>Order #' + esc(order.id) + '</h1><small class="st-tabular" style="font-size:11px;color:var(--st-ink-2)">' + formatDate(order.date) + ' &middot; ' + money(order.total) + '</small></div>' +
        '</div>' +
        '<span class="st-sage-pill">' + esc(st.replace('_', ' ')) + '</span>' +
      '</header>' +

      '<div class="st-body">' +
        '<section class="st-kv-card">' +
          (order.items || []).map(it =>
            '<div class="st-kv-row">' +
              '<div><strong style="display:block;font-size:13.5px">' + esc(it.name) + '</strong><small style="color:var(--st-ink-2)">Qty ' + esc(it.qty) + (it.variant || it.variant_name ? ' &middot; ' + esc(it.variant || it.variant_name) : '') + '</small></div>' +
              '<strong class="st-tabular">' + money((it.price || 0) * (it.qty || 1)) + '</strong>' +
            '</div>'
          ).join('') +
        '</section>' +

        '<section class="st-hood-card">' +
          '<span class="st-eyebrow">SHIPMENT TRACKING</span>' +
          '<ol class="st-track-ol">' +
            stages.map((label, idx) =>
              '<li>' +
                '<span class="st-track-dot' + (idx < stepIdx ? ' done' : idx === stepIdx ? ' active' : '') + '">' + (idx <= stepIdx ? '✓' : '') + '</span>' +
                '<strong style="font-size:13.5px;color:' + (idx <= stepIdx ? 'var(--st-ink)' : 'var(--st-ink-muted)') + '">' + label + '</strong>' +
              '</li>'
            ).join('') +
          '</ol>' +
        '</section>' +

        (suborders.length
          ? suborders.map(s =>
              '<section class="st-hood-card">' +
                '<div style="display:flex;justify-content:space-between;align-items:center">' +
                  '<strong style="font-size:13.5px">Package · ' + esc(s.seller_name || 'GlamGo Seller') + '</strong>' +
                  '<span class="st-sage-pill">' + esc(s.status || 'placed') + '</span>' +
                '</div>' +
                (s.shipment ? '<small class="st-tabular" style="color:var(--st-ink-2)">' + esc(s.shipment.carrier_name) + ' &middot; AWB #' + esc(s.shipment.tracking_number) + '</small>' : '<small style="color:var(--st-ink-2)">Being prepared by seller</small>') +
                (s.items || []).map(it =>
                  '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:6px;border-top:1px solid var(--st-hairline)">' +
                    '<small style="color:var(--st-ink)">' + esc(it.name) + ' × ' + esc(it.qty) + '</small>' +
                    (it.return_status
                      ? '<span class="st-sage-pill">Return: ' + esc(it.return_status) + '</span>'
                      : (it.return_eligible || s.status === 'delivered')
                        ? '<button type="button" class="st-pill-outline" data-action="return-request" data-suborder="' + esc(s.suborder_id) + '" data-item="' + esc(it.order_item_id) + '" data-qty="' + esc(it.qty) + '">Request return</button>'
                        : '') +
                  '</div>'
                ).join('') +
              '</section>'
            ).join('')
          : '') +

        (addressText
          ? '<div class="st-row-card"><div class="st-row-info"><span class="st-eyebrow">DELIVERY ADDRESS</span><strong style="white-space:normal;line-height:1.4">' + esc(addressText) + '</strong></div></div>'
          : '') +
      '</div>' +
    '</div>'
  );
}

/* 18 · Saved & Wishlist */
export function renderStitchWishlist({ state, services, salons, products, money, icon, esc }) {
  const ids = state.wishlist || [];
  const savedServices = services.filter(s => ids.includes(s.id));
  const savedSalons = salons.filter(s => ids.includes(s.id));
  const savedProducts = products.filter(p => ids.includes(p.id));
  const totalCount = savedServices.length + savedSalons.length + savedProducts.length;

  return (
    '<div class="st-body">' +
      (totalCount === 0
        ? '<div class="st-row-card" style="flex-direction:column;text-align:center;padding:28px 18px;gap:8px">' +
            icon('heart', 26) +
            '<strong style="font-family:var(--serif);font-size:18px">No saved items yet</strong>' +
            '<small>Tap the heart on any ritual, salon, or product to save it here.</small>' +
            '<button type="button" class="st-primary-btn" style="margin-top:6px" data-action="stitch-tab" data-id="home">Discover GlamGo</button>' +
          '</div>'
        : '') +
      savedServices.map(s =>
        '<article class="st-row-card">' +
          '<div class="st-row-thumb"><img src="' + esc(s.img) + '" alt="' + esc(s.name) + '" decoding="sync" loading="eager" /></div>' +
          '<div class="st-row-info"><span class="st-eyebrow">AT HOME &middot; ' + esc(s.duration || '60 min') + '</span><strong>' + esc(s.name) + '</strong><strong class="st-tabular" style="font-size:13.5px">' + money(s.price) + '</strong></div>' +
          '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0">' +
            '<button type="button" class="st-icon-btn" style="width:32px;height:32px;color:var(--st-accent-deep)" data-action="wish" data-id="' + esc(s.id) + '" aria-label="Remove ' + esc(s.name) + '">' + icon('heart', 15) + '</button>' +
            '<button type="button" class="st-pill-cta" data-action="service-detail" data-id="' + esc(s.id) + '">Book</button>' +
          '</div>' +
        '</article>'
      ).join('') +
      savedSalons.map(s =>
        '<article class="st-row-card">' +
          '<div class="st-row-thumb"><img src="' + esc(s.img) + '" alt="' + esc(s.name) + '" decoding="sync" loading="eager" /></div>' +
          '<div class="st-row-info"><span class="st-eyebrow">SALON</span><strong>' + esc(s.name) + '</strong><small>' + esc(s.area || s.city) + '</small></div>' +
          '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0">' +
            '<button type="button" class="st-icon-btn" style="width:32px;height:32px;color:var(--st-accent-deep)" data-action="wish" data-id="' + esc(s.id) + '" aria-label="Remove ' + esc(s.name) + '">' + icon('heart', 15) + '</button>' +
            '<button type="button" class="st-pill-outline" data-action="salon-detail" data-id="' + esc(s.id) + '">Menu</button>' +
          '</div>' +
        '</article>'
      ).join('') +
      (savedProducts.length
        ? '<div class="st-grid-2">' + savedProducts.map(p =>
            '<article class="st-card">' +
              '<button type="button" class="st-card-media" data-action="product-detail" data-id="' + esc(p.id) + '"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" decoding="sync" loading="eager" /></button>' +
              '<button type="button" class="st-heart-btn saved" data-action="wish" data-id="' + esc(p.id) + '" aria-label="Remove ' + esc(p.name) + ' from wishlist">' + icon('heart', 15) + '</button>' +
              '<div class="st-card-body"><span class="st-card-brand">' + esc(p.brand || 'GLAMGO') + '</span><h3 class="st-card-title">' + esc(p.name) + '</h3>' +
                '<div class="st-card-foot"><strong class="st-tabular">' + money(p.price) + '</strong><button type="button" class="st-add-mini" data-action="add-cart" data-id="' + esc(p.id) + '">+ Bag</button></div>' +
              '</div>' +
            '</article>'
          ).join('') + '</div>'
        : '') +
    '</div>'
  );
}

/* 20 · Notifications Center */
export function renderStitchNotifications({ state, icon, esc }) {
  const list = state.notifications || [];
  const hasUnread = list.some(n => !n.is_read);
  return (
    '<div class="st-body">' +
      (hasUnread
        ? '<div style="display:flex;justify-content:flex-end;margin-bottom:10px"><button type="button" class="btn btn-outline btn-sm" data-action="notifications-mark-all">Mark all read</button></div>'
        : '') +
      (list.length
        ? '<div class="st-menu-list">' + list.map(n =>
            '<div class="st-menu-row" style="align-items:flex-start' + (n.is_read ? '' : ';background:var(--st-cream, #EFEAE1)') + '">' +
              '<div class="st-menu-row-left" style="align-items:flex-start">' +
                '<span style="width:34px;height:34px;border-radius:999px;background:var(--st-verified-bg);color:var(--st-verified);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">' + icon('bell', 16) + '</span>' +
                '<div><strong>' + esc(n.title || (n.type === 'order' ? 'Order Update' : 'Booking Update')) + '</strong><small style="margin-top:2px">' + esc(n.text || n.message) + '</small></div>' +
              '</div>' +
            '</div>'
          ).join('') + '</div>'
        : '<div class="st-row-card" style="flex-direction:column;text-align:center;padding:28px 18px;gap:6px">' + icon('bell', 24) + '<strong>All caught up</strong><small>Booking confirmations and shipment updates will appear here.</small></div>') +
    '</div>'
  );
}

/* 28 · Saved Addresses */
export function renderStitchAddresses({ state, icon, esc }) {
  const list = state.addresses || [];
  return (
    '<div class="st-body">' +
      list.map((a, idx) =>
        '<article class="st-row-card" style="justify-content:space-between;align-items:flex-start;border-color:' + (idx === 0 ? 'var(--st-ink)' : 'var(--st-hairline)') + '">' +
          '<div class="st-row-info">' +
            '<div style="display:flex;align-items:center;gap:6px"><strong>' + esc(a.label || 'Home') + '</strong>' + (idx === 0 ? '<span class="st-pill-cta" style="font-size:10px;padding:2px 8px">Default</span>' : '') + '</div>' +
            '<small style="white-space:normal">' + esc(a.text) + '</small>' +
          '</div>' +
          '<button type="button" class="st-pill-outline" style="color:var(--st-error)" data-action="address-delete" data-id="' + idx + '">Remove</button>' +
        '</article>'
      ).join('') +

      '<section class="st-hood-card">' +
        '<h2 style="margin:0;font-family:var(--serif);font-size:21px">Add New Address</h2>' +
        '<form id="address-form" style="display:flex;flex-direction:column;gap:10px">' +
          '<div class="st-field-group" style="margin:0"><label class="st-eyebrow">LABEL</label><input class="st-input-box" style="height:42px" name="label" required placeholder="Home, Work, or Studio" value="Home" /></div>' +
          '<div class="st-field-group" style="margin:0"><label class="st-eyebrow">FULL ADDRESS</label><input class="st-input-box" style="height:42px" name="text" required placeholder="Flat, Street, Area, Bengaluru 560038" /></div>' +
          '<button type="submit" class="st-primary-btn" style="height:46px">Save Address</button>' +
        '</form>' +
      '</section>' +
    '</div>'
  );
}

/* 29 · Wallet, Rewards & Referrals */
export function renderStitchWalletRewards({ state, money, icon, esc }) {
  const refCode = state.referralCode || 'GLAM-WELCOME200';
  return (
    '<div class="st-body">' +
      '<section class="st-wallet-banner" style="flex-direction:column;align-items:flex-start;padding:20px">' +
        '<span class="st-eyebrow">GLAMGO WALLET CREDITS</span>' +
        '<strong class="st-tabular" style="font-size:34px;font-family:var(--serif)">' + money(state.walletCredits || 0) + '</strong>' +
        '<small style="font-size:12px;color:#D8CFC2">Usable automatically at At-Home booking &amp; Beauty Store checkout.</small>' +
      '</section>' +

      '<section class="st-hood-card">' +
        '<span class="st-eyebrow">REDEEM GIFT OR PROMO CODE</span>' +
        '<form id="reward-redeem-form" style="display:flex;gap:8px">' +
          '<input class="st-input-box" style="height:42px;flex:1" name="code" required placeholder="Enter code (e.g. GLAM10)" />' +
          '<button type="submit" class="st-pill-cta" style="border-radius:10px;padding:0 16px">Apply</button>' +
        '</form>' +
        '<div style="padding:10px 12px;border-radius:10px;background:var(--st-accent-soft);display:flex;justify-content:space-between;align-items:center">' +
          '<span style="font-size:12px"><strong>GLAM10</strong> &middot; 10% off up to ₹300</span>' +
          '<strong style="font-size:11px;color:var(--st-accent-deep)">Active</strong>' +
        '</div>' +
      '</section>' +

      '<section class="st-hood-card">' +
        '<span class="st-eyebrow" style="color:var(--st-accent-deep)">INVITE &amp; EARN</span>' +
        '<h2 style="margin:0;font-family:var(--serif);font-size:22px">Refer Friends &amp; Earn ₹250</h2>' +
        '<p style="margin:0;font-size:12.5px;color:var(--st-ink-2)">Friends get ₹200 off their first ritual; you earn ₹250 credits.</p>' +
        '<div class="st-ref-box"><strong class="st-tabular" style="letter-spacing:.08em">' + esc(refCode) + '</strong><span style="font-size:11.5px;color:var(--st-ink-2)">Your code</span></div>' +
        '<a class="st-wa-btn" href="https://wa.me/?text=' + encodeURIComponent('Join GlamGo with my code ' + refCode + ' for ₹200 off your first beauty ritual: https://glamgo-um5p.vercel.app/') + '" target="_blank" rel="noopener">' + icon('whatsapp', 16) + ' Share on WhatsApp</a>' +
      '</section>' +
    '</div>'
  );
}

/* 22 · AI Beauty Concierge Full-Screen Sheet */
export function renderStitchAiConcierge({ state, messages, whatsappUrl, icon, esc }) {
  if (!state.aiChatOpen) return '';
  const quickPrompts = ['Glowing facial', 'Hair blowout', 'Bridal makeup', 'Salons near me'];
  const hasConversation = Boolean((state.aiChatMessages && state.aiChatMessages.some(m => m.sender === 'user')) || state.aiChatBusy);

  return (
    '<div class="st-ai-overlay" role="dialog" aria-modal="true" aria-label="GlamGo AI Concierge">' +
      '<header class="st-ai-head">' +
        '<div style="display:flex;align-items:center;gap:10px;min-width:0">' +
          '<button type="button" class="st-back-circle" data-action="toggle-ai-chat" aria-label="Close concierge">←</button>' +
          '<div style="min-width:0"><h1 style="margin:0;font-family:var(--serif);font-size:21px;font-weight:600">GlamGo Concierge</h1><small style="font-size:11px;color:var(--st-verified);font-weight:600">● Online &middot; Beauty Advisor</small></div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0">' +
          '<button type="button" id="ai-chat-reset-btn" class="st-pill-outline" data-action="ai-chat-reset" title="Start new chat" style="' + (hasConversation ? '' : 'display:none;') + 'padding:6px 10px;font-size:11.5px">New</button>' +
          '<a class="st-pill-outline" style="color:var(--st-verified);border-color:var(--st-verified-bg);background:var(--st-verified-bg);padding:6px 10px;font-size:11.5px" href="' + esc(whatsappUrl) + '" target="_blank" rel="noopener">WhatsApp</a>' +
        '</div>' +
      '</header>' +

      '<div id="ai-chat-body" class="st-ai-messages">' +
        messages.map(m => {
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
        (state.aiChatBusy ? '<div class="st-ai-bubble bot">Curating recommendations for you…</div>' : '') +
      '</div>' +

      '<footer class="st-ai-footer">' +
        '<div class="st-cat-pills">' +
          quickPrompts.map(q => '<button type="button" class="st-cat-pill" data-action="ai-prompt" data-prompt="' + esc(q) + '">' + esc(q) + '</button>').join('') +
        '</div>' +
        '<form id="ai-chat-form" class="st-ai-form">' +
          '<input id="ai-chat-input" name="message" type="text" value="' + esc(state.aiChatDraft || '') + '" placeholder="Ask about rituals, shades, or salons…" autocomplete="off" />' +
          '<button type="submit" id="ai-chat-send-btn" class="st-ai-send" aria-label="Send"' + (state.aiChatBusy ? ' disabled' : '') + '>' + icon('send', 17) + '</button>' +
        '</form>' +
      '</footer>' +
    '</div>'
  );
}
