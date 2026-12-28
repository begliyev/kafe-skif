(() => {
  const tg = window.Telegram?.WebApp || null;
  if (tg) {
    try { tg.ready(); tg.expand(); tg.setHeaderColor?.('#07080b'); tg.setBackgroundColor?.('#07080b'); } catch {}
  }

  const params = new URLSearchParams(location.search);
  const initialLangParam = params.get('lang');
  const savedLang = localStorage.getItem('skif_lang');
  const state = {
    lang: (initialLangParam === 'tk' || initialLangParam === 'ru') ? initialLangParam
      : (savedLang === 'tk' || savedLang === 'ru') ? savedLang : (window.SKIF_CONFIG?.DEFAULT_LANG || 'ru'),
    tab: params.get('tab') || 'menu',
    settings: { ...window.SKIF_DEMO_DATA.settings },
    categories: [],
    menu: [],
    payment_methods: [],
    user: null,
    is_admin: false,
    favorites: [],
    cart: JSON.parse(localStorage.getItem('skif_cart') || '[]'),
    search: '',
    categoryId: 'all',
    filter: 'all',
    orders: [],
    promo: null,
    useBonus: false,
  };

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const t = (key) => (window.SKIF_I18N[state.lang]?.[key]) ?? window.SKIF_I18N.ru[key] ?? key;
  const fmt = (n) => `${Number(n || 0).toFixed(2)} ${state.settings.currency || 'BYN'}`;
  const loc = (obj, field) => (state.lang === 'tk' ? (obj[`${field}_tk`] || obj[`${field}_ru`]) : (obj[`${field}_ru`] || obj[`${field}_tk`])) || '';
  const haptic = (type = 'light') => { try { tg?.HapticFeedback?.impactOccurred?.(type); } catch {} };

  function toast(msg, isErr = false) {
    const wrap = document.getElementById('toast-wrap');
    const div = document.createElement('div');
    div.className = 'toast' + (isErr ? ' err' : '');
    div.textContent = msg;
    wrap.appendChild(div);
    setTimeout(() => { div.style.opacity = '0'; setTimeout(() => div.remove(), 250); }, 2600);
  }

  function saveCart() {
    localStorage.setItem('skif_cart', JSON.stringify(state.cart));
    updateCartBar();
  }

  function cartTotals() {
    let qty = 0, subtotal = 0;
    for (const c of state.cart) {
      qty += Number(c.qty || 0);
      subtotal += Number(c.unit_price || 0) * Number(c.qty || 0);
    }
    subtotal = Math.round(subtotal * 100) / 100;
    let deliveryFee = Number(state.settings.delivery_fee_byn ?? 10);
    const freeFrom = Number(state.settings.free_delivery_from_byn || 0);
    if (freeFrom > 0 && subtotal >= freeFrom) deliveryFee = 0;

    let discount = 0;
    if (state.promo) {
      if (state.promo.discount_type === 'percent') discount = Math.round(((subtotal * Number(state.promo.value)) / 100) * 100) / 100;
      else if (state.promo.discount_type === 'fixed') discount = Math.min(subtotal, Number(state.promo.value));
      else if (state.promo.discount_type === 'free_delivery') deliveryFee = 0;
    }

    let bonusUsed = 0;
    if (state.useBonus && Number(state.user?.bonus_points || 0) > 0) {
      bonusUsed = Math.round(Math.min(Number(state.user.bonus_points), Math.max(0, (subtotal - discount) * 0.5)) * 100) / 100;
    }

    const total = Math.round((Math.max(0, subtotal - discount - bonusUsed) + (state.cart.length ? deliveryFee : 0)) * 100) / 100;
    return { qty, subtotal, deliveryFee, discount, bonusUsed, total };
  }

  function updateHeader() {
    document.getElementById('cafe-name').textContent = state.lang === 'tk' ? state.settings.cafe_name_tk : state.settings.cafe_name_ru;
    const isOpen = Boolean(state.settings.cafe_open);
    document.getElementById('cafe-dot').className = 'status-dot ' + (isOpen ? 'open' : 'closed');
    document.getElementById('cafe-status-text').textContent = isOpen ? t('open') : t('closed');

    document.querySelectorAll('.lang-pill button').forEach(b => b.classList.toggle('active', b.dataset.lang === state.lang));
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.getElementById('nav-admin-btn').classList.toggle('hidden', !state.is_admin);
    updateCartBar();
  }

  function updateCartBar() {
    const bar = document.getElementById('cart-bar');
    const { qty, total } = cartTotals();
    if (qty > 0 && state.tab === 'menu') {
      bar.classList.remove('hidden');
      document.getElementById('cart-bar-count').textContent = qty;
      document.getElementById('cart-bar-label').textContent = t('cart_btn');
      document.getElementById('cart-bar-total').textContent = fmt(total);
    } else {
      bar.classList.add('hidden');
    }
  }

  async function reload() {
    if (window.SkifApi.isLive) {
      const data = await window.SkifApi.get('/api/bootstrap');
      state.settings = data.settings;
      state.categories = data.categories || [];
      state.menu = data.menu || [];
      state.payment_methods = data.payment_methods || [];
      state.user = data.user || null;
      state.is_admin = Boolean(data.is_admin);
      state.favorites = data.favorites || [];
      if (data.user?.lang && !localStorage.getItem('skif_lang') && !initialLangParam) {
        state.lang = data.user.lang === 'tk' ? 'tk' : 'ru';
      }
      document.getElementById('demo-banner').classList.add('hidden');
    } else {
      // Demo / Preview Mode!
      state.settings = { ...window.SKIF_DEMO_DATA.settings };
      if (!state.categories.length) state.categories = [...window.SKIF_DEMO_DATA.categories];
      if (!state.menu.length) state.menu = [...window.SKIF_DEMO_DATA.menu];
      state.payment_methods = [...window.SKIF_DEMO_DATA.payment_methods];
      const localProfile = localStorage.getItem('skif_demo_user');
      state.user = localProfile ? JSON.parse(localProfile) : null;
      state.is_admin = true; // Allow owner to preview Admin Panel immediately in Demo Mode!
      state.favorites = JSON.parse(localStorage.getItem('skif_favs') || '[]');
      const db = document.getElementById('demo-banner');
      db.textContent = '✨ ' + t('demo_banner');
      db.classList.remove('hidden');
    }
    updateHeader();
  }

  function switchTab(tab) {
    if (tab === 'admin' && !state.is_admin) tab = 'menu';
    state.tab = tab;
    document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    ['menu', 'orders', 'profile', 'admin'].forEach(k => {
      document.getElementById(`view-${k}`).classList.toggle('hidden', k !== tab);
    });
    updateCartBar();
    if (tab === 'menu') renderMenu();
    else if (tab === 'orders') renderOrders();
    else if (tab === 'profile') renderProfile();
    else if (tab === 'admin') window.SkifAdmin.render({ state, t, lang: state.lang, toast, reload, updateHeader });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ===== MANDATORY FIRST-TIME REGISTRATION GATE =====
  function maybeOpenRegistrationGate() {
    if (state.user?.is_registered) return;
    // Always require profile data on first entry to Menu (as requested!)
    openProfileModal(true);
  }

  function openProfileModal(mandatory = false) {
    const u = state.user || {};
    let addrType = u.address_type === 'dorm' ? 'dorm' : 'apartment';
    const root = document.getElementById('modal-root');

    const draw = () => {
      root.innerHTML = `<div class="modal-backdrop">
        <div class="sheet">
          <div class="sheet-header">
            <h3 class="sheet-title">✨ ${esc(mandatory ? t('reg_title') : t('profile_edit_btn'))}</h3>
            ${mandatory ? '' : '<button type="button" class="sheet-close" id="pr-close">×</button>'}
          </div>
          <div class="sheet-body">
            ${mandatory ? `<p style="color:var(--text-muted);font-size:13px;margin:0 0 14px">${esc(t('reg_subtitle'))}</p>` : ''}
            <div class="form-group">
              <label class="form-label">${esc(t('field_fullname'))}</label>
              <input id="reg-name" class="input" placeholder="${esc(t('field_fullname_ph'))}" value="${esc(u.full_name || tg?.initDataUnsafe?.user?.first_name || '')}" />
            </div>
            <div class="form-group">
              <label class="form-label">${esc(t('field_phone'))}</label>
              <input id="reg-phone" class="input" type="tel" placeholder="${esc(t('field_phone_ph'))}" value="${esc(u.phone || '')}" />
            </div>
            <div class="seg-tabs">
              <button type="button" class="seg-tab ${addrType === 'apartment' ? 'active' : ''}" id="tab-apt">🏠 ${esc(t('addr_type_apt'))}</button>
              <button type="button" class="seg-tab ${addrType === 'dorm' ? 'active' : ''}" id="tab-dorm">🎓 ${esc(t('addr_type_dorm'))}</button>
            </div>
            ${addrType === 'dorm' ? `
              <div class="form-group">
                <label class="form-label">${esc(t('field_dorm_name'))}</label>
                <input id="reg-dorm-name" class="input" placeholder="${esc(t('field_dorm_name_ph'))}" value="${esc(u.dorm_name || '')}" />
              </div>
              <div class="form-group">
                <label class="form-label">${esc(t('field_dorm_address'))}</label>
                <input id="reg-dorm-addr" class="input" placeholder="${esc(t('field_dorm_address_ph'))}" value="${esc(u.dorm_address || u.address || '')}" />
              </div>
              <div class="form-row-3">
                <div class="form-group"><label class="form-label">${esc(t('field_dorm_room'))}</label><input id="reg-dorm-room" class="input" placeholder="${esc(t('field_dorm_room_ph'))}" value="${esc(u.dorm_room || '')}" /></div>
                <div class="form-group"><label class="form-label">${esc(t('field_entrance'))}</label><input id="reg-ent" class="input" value="${esc(u.entrance || '')}" /></div>
                <div class="form-group"><label class="form-label">${esc(t('field_floor'))}</label><input id="reg-floor" class="input" value="${esc(u.floor || '')}" /></div>
              </div>
            ` : `
              <div class="form-group">
                <label class="form-label">${esc(t('field_address'))}</label>
                <input id="reg-addr" class="input" placeholder="${esc(t('field_address_ph'))}" value="${esc(u.address || '')}" />
              </div>
              <div class="form-row">
                <div class="form-group"><label class="form-label">${esc(t('field_entrance'))}</label><input id="reg-ent" class="input" value="${esc(u.entrance || '')}" /></div>
                <div class="form-group"><label class="form-label">${esc(t('field_floor'))}</label><input id="reg-floor" class="input" value="${esc(u.floor || '')}" /></div>
              </div>
            `}
            <div class="form-group">
              <label class="form-label">${esc(t('field_landmark'))}</label>
              <input id="reg-land" class="input" placeholder="${esc(t('field_landmark_ph'))}" value="${esc(u.landmark || '')}" />
            </div>
            <div id="reg-err" style="color:#fda4af;font-size:12.5px;margin-bottom:10px"></div>
            <button type="button" class="btn-gold" id="reg-save">${esc(mandatory ? t('save_continue') : t('save_changes'))}</button>
          </div>
        </div>
      </div>`;

      const cl = root.querySelector('#pr-close');
      if (cl) cl.onclick = () => { root.innerHTML = ''; };
      root.querySelector('#tab-apt').onclick = () => { capture(); addrType = 'apartment'; draw(); };
      root.querySelector('#tab-dorm').onclick = () => { capture(); addrType = 'dorm'; draw(); };

      const capture = () => {
        u.full_name = root.querySelector('#reg-name')?.value ?? u.full_name;
        u.phone = root.querySelector('#reg-phone')?.value ?? u.phone;
        u.address = root.querySelector('#reg-addr')?.value ?? u.address;
        u.dorm_name = root.querySelector('#reg-dorm-name')?.value ?? u.dorm_name;
        u.dorm_address = root.querySelector('#reg-dorm-addr')?.value ?? u.dorm_address;
        u.dorm_room = root.querySelector('#reg-dorm-room')?.value ?? u.dorm_room;
        u.entrance = root.querySelector('#reg-ent')?.value ?? u.entrance;
        u.floor = root.querySelector('#reg-floor')?.value ?? u.floor;
        u.landmark = root.querySelector('#reg-land')?.value ?? u.landmark;
      };

      root.querySelector('#reg-save').onclick = async () => {
        capture();
        const errBox = root.querySelector('#reg-err');
        const fullName = String(u.full_name || '').trim();
        const phone = String(u.phone || '').trim();
        if (fullName.length < 2) { errBox.textContent = t('val_required_name'); return; }
        if (phone.replace(/\D/g, '').length < 7) { errBox.textContent = t('val_required_phone'); return; }
        if (addrType === 'dorm') {
          if (!String(u.dorm_address || u.dorm_name || '').trim() || !String(u.dorm_room || '').trim()) {
            errBox.textContent = t('val_required_dorm'); return;
          }
        } else if (!String(u.address || '').trim()) {
          errBox.textContent = t('val_required_addr'); return;
        }

        const payload = {
          full_name: fullName, phone, address_type: addrType,
          address: addrType === 'dorm' ? (u.dorm_address || u.dorm_name) : u.address,
          dorm_name: u.dorm_name || '', dorm_address: u.dorm_address || '', dorm_room: u.dorm_room || '',
          entrance: u.entrance || '', floor: u.floor || '', landmark: u.landmark || '',
          lang: state.lang,
        };
        try {
          if (window.SkifApi.isLive) {
            const res = await window.SkifApi.post('/api/profile', payload);
            state.user = res.user;
          } else {
            state.user = { ...payload, is_registered: 1, bonus_points: 12.5, total_orders: 3, total_spent: 118 };
            localStorage.setItem('skif_demo_user', JSON.stringify(state.user));
          }
          haptic('medium');
          root.innerHTML = '';
          toast('✅ ' + t('save_changes'));
          if (state.tab === 'profile') renderProfile();
        } catch (err) {
          errBox.textContent = err.message;
        }
      };
    };
    draw();
  }

  // ===== MENU CATALOG =====
  function renderMenu() {
    const el = document.getElementById('view-menu');
    const q = state.search.toLowerCase().trim();
    const filtered = state.menu.filter((m) => {
      if (state.categoryId !== 'all' && Number(m.category_id) !== Number(state.categoryId)) return false;
      if (state.filter === 'hit' && !m.is_bestseller) return false;
      if (state.filter === 'new' && !m.is_new) return false;
      if (state.filter === 'halal' && !m.is_halal) return false;
      if (state.filter === 'spicy' && !(Number(m.spicy_level) > 0)) return false;
      if (state.filter === 'veg' && !m.is_vegetarian) return false;
      if (state.filter === 'fav' && !state.favorites.includes(Number(m.id))) return false;
      if (q) {
        const hay = `${m.name_ru} ${m.name_tk} ${m.description_ru} ${m.description_tk} ${m.ingredients_ru} ${m.ingredients_tk}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const freeFrom = Number(state.settings.free_delivery_from_byn || 0);
    const cb = Number(state.settings.cashback_percent || 0);

    el.innerHTML = `
      ${!state.settings.cafe_open ? `<div class="closed-banner">🔴 ${esc(t('cafe_closed_notice'))}</div>` : ''}
      <section class="hero">
        <div class="hero-kicker">${esc(t('hero_kicker'))}</div>
        <h1 class="hero-title">${esc(t('hero_title'))}</h1>
        <p class="hero-desc">${esc(t('hero_desc'))}</p>
        <div class="hero-badges">
          <span class="hero-badge">🛵 ${esc(t('hero_delivery'))}: ${fmt(state.settings.delivery_fee_byn)}</span>
          ${freeFrom > 0 ? `<span class="hero-badge">🎁 ${esc(t('hero_free_from'))} ${fmt(freeFrom)}</span>` : ''}
          ${cb > 0 ? `<span class="hero-badge">✨ ${esc(t('hero_cashback'))} ${cb}%</span>` : ''}
        </div>
      </section>

      <div class="search-wrap">
        <span class="search-icon">🔍</span>
        <input id="menu-search" type="search" value="${esc(state.search)}" placeholder="${esc(t('search_placeholder'))}" />
        ${state.search ? `<button type="button" class="search-clear" id="search-clear">×</button>` : ''}
      </div>

      <div class="chips-row">
        <button type="button" class="chip ${state.categoryId === 'all' ? 'active' : ''}" data-cat="all">🍽 ${esc(t('cat_all'))}</button>
        ${state.categories.map(c => `<button type="button" class="chip ${Number(state.categoryId) === Number(c.id) ? 'active' : ''}" data-cat="${c.id}">${esc(c.icon)} ${esc(loc(c, 'name'))}</button>`).join('')}
      </div>

      <div class="chips-row" style="margin-bottom:10px">
        ${[
          ['all', t('filter_all')],
          ['hit', '⭐ ' + t('filter_hit')],
          ['new', '✨ ' + t('filter_new')],
          ['halal', '☪️ ' + t('filter_halal')],
          ['spicy', '🌶 ' + t('filter_spicy')],
          ['veg', '🥬 ' + t('filter_veg')],
          ['fav', '❤️ ' + t('filter_fav')],
        ].map(([k, lbl]) => `<button type="button" class="chip chip-sm ${state.filter === k ? 'active' : ''}" data-flt="${k}">${esc(lbl)}</button>`).join('')}
      </div>

      ${filtered.length === 0 ? `<div class="empty-state"><div class="empty-ico">🍽</div><div>${esc(t('empty_menu'))}</div></div>` : `
        <div class="menu-grid">
          ${filtered.map(renderDishCard).join('')}
        </div>
      `}
    `;

    el.querySelector('#menu-search').oninput = (e) => {
      state.search = e.target.value;
      const pos = e.target.selectionStart;
      renderMenu();
      const inp = document.getElementById('menu-search');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    };
    const clr = el.querySelector('#search-clear');
    if (clr) clr.onclick = () => { state.search = ''; renderMenu(); };

    el.querySelectorAll('[data-cat]').forEach(b => { b.onclick = () => { haptic(); state.categoryId = b.dataset.cat; renderMenu(); }; });
    el.querySelectorAll('[data-flt]').forEach(b => { b.onclick = () => { haptic(); state.filter = b.dataset.flt; renderMenu(); }; });
    el.querySelectorAll('[data-open-dish]').forEach(b => {
      b.onclick = () => {
        const d = state.menu.find(x => Number(x.id) === Number(b.dataset.openDish));
        if (d) openDishDetail(d);
      };
    });
    el.querySelectorAll('[data-fav]').forEach(b => {
      b.onclick = (e) => { e.stopPropagation(); toggleFav(Number(b.dataset.fav)); };
    });
    el.querySelectorAll('[data-quick-add]').forEach(b => {
      b.onclick = (e) => {
        e.stopPropagation();
        const d = state.menu.find(x => Number(x.id) === Number(b.dataset.quickAdd));
        if (d && d.is_available) {
          if ((d.variants && d.variants.length) || (d.addons && d.addons.length)) openDishDetail(d);
          else addToCart(d, 1, null, []);
        }
      };
    });
    el.querySelectorAll('[data-mini-delta]').forEach(b => {
      b.onclick = (e) => {
        e.stopPropagation();
        const [id, delta] = b.dataset.miniDelta.split(':').map(Number);
        const idx = state.cart.findIndex(c => Number(c.item_id) === id && c.variant_index === null && !c.addon_indices?.length);
        if (idx >= 0) {
          state.cart[idx].qty += delta;
          if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
          saveCart(); renderMenu();
        }
      };
    });
  }

  function renderDishCard(m) {
    const isFav = state.favorites.includes(Number(m.id));
    const discPct = m.old_price && Number(m.old_price) > Number(m.price) ? Math.round((1 - m.price / m.old_price) * 100) : 0;
    const simpleInCart = state.cart.find(c => Number(c.item_id) === Number(m.id) && c.variant_index === null && !c.addon_indices?.length);
    return `<article class="dish-card ${m.is_available ? '' : 'unavailable'}">
      <div class="dish-media" data-open-dish="${m.id}">
        <img src="${esc(m.image_url || 'assets/logo-512.png')}" alt="${esc(loc(m, 'name'))}" loading="lazy" onerror="this.src='assets/logo-512.png'" />
        <div class="dish-badges">
          ${!m.is_available ? `<span class="badge badge-stop">${esc(t('out_of_stock'))}</span>` : ''}
          ${discPct > 0 ? `<span class="badge badge-disc">-${discPct}%</span>` : ''}
          ${m.is_bestseller ? `<span class="badge badge-hit">${esc(t('badge_hit'))}</span>` : ''}
          ${m.is_new ? `<span class="badge badge-new">${esc(t('badge_new'))}</span>` : ''}
          ${m.is_halal ? `<span class="badge badge-halal">${esc(t('badge_halal'))}</span>` : ''}
        </div>
        <button type="button" class="fav-btn" data-fav="${m.id}" aria-label="Favorite">${isFav ? '❤️' : '🤍'}</button>
      </div>
      <div class="dish-body">
        <h3 class="dish-title" data-open-dish="${m.id}">${esc(loc(m, 'name'))}</h3>
        <div class="dish-meta">
          ${m.weight_g ? `<span>${esc(m.weight_g)}</span>` : ''}
          ${m.prep_time_min ? `<span>• ⏱ ${m.prep_time_min} ${esc(t('min_short'))}</span>` : ''}
          ${m.spicy_level > 0 ? `<span>${'🌶'.repeat(m.spicy_level)}</span>` : ''}
        </div>
        <div class="dish-footer">
          <div class="price-wrap tabular">
            <span class="price">${fmt(m.price)}</span>
            ${m.old_price ? `<span class="old-price">${fmt(m.old_price)}</span>` : ''}
          </div>
          ${!m.is_available ? '' : (simpleInCart ? `
            <div class="mini-qty">
              <button type="button" data-mini-delta="${m.id}:-1">−</button>
              <span class="tabular">${simpleInCart.qty}</span>
              <button type="button" data-mini-delta="${m.id}:1">+</button>
            </div>
          ` : `<button type="button" class="btn-add-mini" data-quick-add="${m.id}">+</button>`)}
        </div>
      </div>
    </article>`;
  }

  async function toggleFav(itemId) {
    haptic();
    const idx = state.favorites.indexOf(itemId);
    if (idx >= 0) state.favorites.splice(idx, 1); else state.favorites.push(itemId);
    if (window.SkifApi.isLive) {
      window.SkifApi.post('/api/favorites/toggle', { item_id: itemId }).catch(() => {});
    } else {
      localStorage.setItem('skif_favs', JSON.stringify(state.favorites));
    }
    renderMenu();
  }

  function openDishDetail(m) {
    let variantIdx = (m.variants && m.variants.length) ? 0 : null;
    const addonSet = new Set();
    let qty = 1;
    const maxQty = Math.max(1, Number(m.max_qty || 200));
    const root = document.getElementById('modal-root');

    const calcUnit = () => {
      let p = Number(m.price);
      if (variantIdx !== null && m.variants?.[variantIdx]) p += Number(m.variants[variantIdx].price_diff || 0);
      addonSet.forEach(i => { if (m.addons?.[i]) p += Number(m.addons[i].price || 0); });
      return Math.round(p * 100) / 100;
    };

    const draw = () => {
      const unit = calcUnit();
      const lineTotal = Math.round(unit * qty * 100) / 100;
      root.innerHTML = `<div class="modal-backdrop" id="dd-back">
        <div class="sheet">
          <div class="detail-hero">
            <img src="${esc(m.image_url || 'assets/logo-512.png')}" alt="" onerror="this.src='assets/logo-512.png'" />
            <button type="button" class="detail-close-float" id="dd-close">×</button>
          </div>
          <div class="sheet-body">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
              <h2 class="sheet-title" style="font-size:26px">${esc(loc(m, 'name'))}</h2>
              <span class="price tabular" style="font-size:19px">${fmt(m.price)}</span>
            </div>
            <div class="dish-meta" style="margin:6px 0 10px">
              ${m.weight_g ? `<span>⚖️ ${esc(m.weight_g)}</span>` : ''}
              ${m.prep_time_min ? `<span>• ⏱ ${m.prep_time_min} ${esc(t('min_short'))}</span>` : ''}
              ${m.spicy_level > 0 ? `<span>• ${'🌶'.repeat(m.spicy_level)}</span>` : ''}
              ${m.is_halal ? `<span>• ☪️ HALAL</span>` : ''}
            </div>
            <p style="color:var(--text-muted);margin:0 0 12px">${esc(loc(m, 'description'))}</p>

            ${(m.calories || m.protein || m.fats || m.carbs) ? `
              <div style="font-size:11.5px;color:var(--gold-2);font-weight:700">${esc(t('detail_nutrition'))}</div>
              <div class="macro-grid">
                <div class="macro-box"><div class="macro-val">${m.calories ?? '—'}</div><div class="macro-lbl">${esc(t('kcal'))}</div></div>
                <div class="macro-box"><div class="macro-val">${m.protein ?? '—'}g</div><div class="macro-lbl">${esc(t('protein'))}</div></div>
                <div class="macro-box"><div class="macro-val">${m.fats ?? '—'}g</div><div class="macro-lbl">${esc(t('fats'))}</div></div>
                <div class="macro-box"><div class="macro-val">${m.carbs ?? '—'}g</div><div class="macro-lbl">${esc(t('carbs'))}</div></div>
              </div>
            ` : ''}

            ${loc(m, 'ingredients') ? `<div class="card" style="padding:11px;margin-bottom:8px"><b style="color:var(--gold-1);font-size:12px">${esc(t('detail_ingredients'))}:</b> <span style="font-size:12.5px;color:var(--text-muted)">${esc(loc(m, 'ingredients'))}</span></div>` : ''}
            ${loc(m, 'allergens') ? `<div class="card" style="padding:11px;margin-bottom:12px"><b style="color:#fde68a;font-size:12px">${esc(t('detail_allergens'))}:</b> <span style="font-size:12.5px;color:var(--text-muted)">${esc(loc(m, 'allergens'))}</span></div>` : ''}

            ${(m.variants && m.variants.length) ? `
              <div class="form-label">${esc(t('detail_variants'))}</div>
              <div class="opt-list">
                ${m.variants.map((v, idx) => `
                  <div class="opt-row ${variantIdx === idx ? 'selected' : ''}" data-var="${idx}">
                    <span>${variantIdx === idx ? '🔘' : '⚪'} ${esc(loc(v, 'name'))}</span>
                    <span class="tabular" style="color:var(--gold-1);font-weight:700">${Number(v.price_diff) > 0 ? '+' + fmt(v.price_diff) : '—'}</span>
                  </div>
                `).join('')}
              </div>
            ` : ''}

            ${(m.addons && m.addons.length) ? `
              <div class="form-label">${esc(t('detail_addons'))}</div>
              <div class="opt-list">
                ${m.addons.map((a, idx) => `
                  <div class="opt-row ${addonSet.has(idx) ? 'selected' : ''}" data-add="${idx}">
                    <span>${addonSet.has(idx) ? '☑️' : '⬜'} ${esc(loc(a, 'name'))}</span>
                    <span class="tabular" style="color:var(--gold-1);font-weight:700">+${fmt(a.price)}</span>
                  </div>
                `).join('')}
              </div>
            ` : ''}

            <div class="form-group">
              <label class="form-label">${esc(t('detail_qty'))}</label>
              <div class="qty-box">
                <button type="button" class="qty-btn" id="dd-minus">−</button>
                <input type="number" id="dd-qty-inp" class="qty-input tabular" min="1" max="${maxQty}" value="${qty}" />
                <button type="button" class="qty-btn" id="dd-plus">+</button>
              </div>
              <div class="qty-presets">
                ${[1, 5, 10, 25, 50].filter(n => n <= maxQty).map(n => `<button type="button" class="preset-chip" data-pq="${n}">${n}×</button>`).join('')}
              </div>
            </div>

            <button type="button" class="btn-gold tabular" id="dd-add" ${m.is_available ? '' : 'disabled'}>
              ${m.is_available ? `${esc(t('detail_add_cart'))} (${qty}×) • ${fmt(lineTotal)}` : esc(t('out_of_stock'))}
            </button>
          </div>
        </div>
      </div>`;

      root.querySelector('#dd-close').onclick = () => { root.innerHTML = ''; };
      root.querySelector('#dd-back').onclick = (e) => { if (e.target.id === 'dd-back') root.innerHTML = ''; };
      root.querySelectorAll('[data-var]').forEach(r => { r.onclick = () => { haptic(); variantIdx = Number(r.dataset.var); draw(); }; });
      root.querySelectorAll('[data-add]').forEach(r => {
        r.onclick = () => {
          haptic();
          const i = Number(r.dataset.add);
          if (addonSet.has(i)) addonSet.delete(i); else addonSet.add(i);
          draw();
        };
      });
      root.querySelector('#dd-minus').onclick = () => { qty = Math.max(1, qty - 1); draw(); };
      root.querySelector('#dd-plus').onclick = () => { qty = Math.min(maxQty, qty + 1); draw(); };
      root.querySelectorAll('[data-pq]').forEach(b => { b.onclick = () => { haptic(); qty = Number(b.dataset.pq); draw(); }; });
      root.querySelector('#dd-qty-inp').onchange = (e) => { qty = Math.min(maxQty, Math.max(1, Math.floor(Number(e.target.value) || 1))); draw(); };
      root.querySelector('#dd-add').onclick = () => {
        const typedQty = Math.min(maxQty, Math.max(1, Math.floor(Number(root.querySelector('#dd-qty-inp').value) || qty)));
        addToCart(m, typedQty, variantIdx, Array.from(addonSet).sort((a, b) => a - b));
        root.innerHTML = '';
      };
    };
    draw();
  }

  function addToCart(m, qty, variantIndex, addonIndices) {
    let unitPrice = Number(m.price);
    let variantName = '';
    if (variantIndex !== null && m.variants?.[variantIndex]) {
      unitPrice += Number(m.variants[variantIndex].price_diff || 0);
      variantName = loc(m.variants[variantIndex], 'name');
    }
    const addonNames = [];
    for (const i of addonIndices) {
      if (m.addons?.[i]) {
        unitPrice += Number(m.addons[i].price || 0);
        addonNames.push(loc(m.addons[i], 'name'));
      }
    }
    unitPrice = Math.round(unitPrice * 100) / 100;
    const key = `${m.id}|${variantIndex ?? ''}|${addonIndices.join(',')}`;
    const existing = state.cart.find(c => c.key === key);
    if (existing) existing.qty = Math.min(Number(m.max_qty || 200), existing.qty + qty);
    else state.cart.push({
      key, item_id: m.id, name_ru: m.name_ru, name_tk: m.name_tk, image_url: m.image_url,
      variant_index: variantIndex, variant_name: variantName,
      addon_indices: addonIndices, addon_names: addonNames,
      unit_price: unitPrice, qty,
    });
    haptic('medium');
    saveCart();
    toast(`✅ ${t('added_to_cart')} (${qty}×)`);
    if (state.tab === 'menu') renderMenu();
  }

  // ===== CART & CHECKOUT SHEET =====
  function openCartCheckout() {
    const root = document.getElementById('modal-root');
    const u = state.user || {};
    let editingAddr = !u.is_registered;
    const ship = {
      customer_name: u.full_name || '',
      customer_phone: u.phone || '',
      address_type: u.address_type === 'dorm' ? 'dorm' : 'apartment',
      delivery_address: u.address || '',
      dorm_name: u.dorm_name || '',
      dorm_address: u.dorm_address || '',
      dorm_room: u.dorm_room || '',
      entrance: u.entrance || '',
      floor: u.floor || '',
      landmark: u.landmark || '',
      save_address: true,
    };
    let timeType = 'asap';
    let scheduledTime = '';
    let cutlery = 1;
    let comment = '';
    let selectedPmId = state.payment_methods[0]?.id || 1;
    let receiptMediaId = '';
    let receiptName = '';
    let submitting = false;

    const captureForm = () => {
      const g = (id) => root.querySelector('#' + id);
      if (g('co-name')) ship.customer_name = g('co-name').value;
      if (g('co-phone')) ship.customer_phone = g('co-phone').value;
      if (g('co-addr')) ship.delivery_address = g('co-addr').value;
      if (g('co-dorm-name')) ship.dorm_name = g('co-dorm-name').value;
      if (g('co-dorm-addr')) ship.dorm_address = g('co-dorm-addr').value;
      if (g('co-dorm-room')) ship.dorm_room = g('co-dorm-room').value;
      if (g('co-ent')) ship.entrance = g('co-ent').value;
      if (g('co-floor')) ship.floor = g('co-floor').value;
      if (g('co-land')) ship.landmark = g('co-land').value;
      if (g('co-save-addr')) ship.save_address = g('co-save-addr').checked;
      if (g('co-comment')) comment = g('co-comment').value;
      if (g('co-sched')) scheduledTime = g('co-sched').value;
    };

    const draw = () => {
      if (!state.cart.length) {
        root.innerHTML = `<div class="modal-backdrop" id="co-back"><div class="sheet">
          <div class="sheet-header"><h3 class="sheet-title">${esc(t('cart_title'))}</h3><button type="button" class="sheet-close" id="co-close">×</button></div>
          <div class="sheet-body empty-state">
            <div class="empty-ico">🛒</div>
            <h3>${esc(t('cart_empty_title'))}</h3>
            <p>${esc(t('cart_empty_desc'))}</p>
            <button type="button" class="btn-gold" id="co-go-menu">${esc(t('cart_go_menu'))}</button>
          </div>
        </div></div>`;
        root.querySelector('#co-close').onclick = () => { root.innerHTML = ''; };
        root.querySelector('#co-go-menu').onclick = () => { root.innerHTML = ''; };
        return;
      }

      const totals = cartTotals();
      const pm = state.payment_methods.find(p => Number(p.id) === Number(selectedPmId)) || state.payment_methods[0];
      const addrPreview = ship.address_type === 'dorm'
        ? `🎓 ${ship.dorm_name ? ship.dorm_name + ', ' : ''}${ship.dorm_address || ship.delivery_address} • ${state.lang === 'tk' ? 'Otag' : 'Комн.'} ${ship.dorm_room}`
        : `🏠 ${ship.delivery_address}`;

      root.innerHTML = `<div class="modal-backdrop" id="co-back">
        <div class="sheet">
          <div class="sheet-header">
            <h3 class="sheet-title">🛒 ${esc(t('cart_title'))} (${totals.qty}×)</h3>
            <button type="button" class="sheet-close" id="co-close">×</button>
          </div>
          <div class="sheet-body">
            ${state.cart.map((c, idx) => `
              <div class="cart-row">
                <img src="${esc(c.image_url || 'assets/logo-512.png')}" alt="" onerror="this.src='assets/logo-512.png'" />
                <div class="cart-row-info">
                  <div class="cart-row-name">${esc(loc(c, 'name'))}</div>
                  ${c.variant_name || c.addon_names?.length ? `<div class="cart-row-sub">${esc([c.variant_name, ...(c.addon_names || [])].filter(Boolean).join(', '))}</div>` : ''}
                  <div class="cart-row-price tabular">${fmt(c.unit_price * c.qty)}</div>
                </div>
                <div class="cart-qty-inline">
                  <button type="button" data-ci-d="${idx}:-1">−</button>
                  <input type="number" class="tabular" data-ci-inp="${idx}" min="1" max="200" value="${c.qty}" />
                  <button type="button" data-ci-d="${idx}:1">+</button>
                </div>
              </div>
            `).join('')}

            <!-- Delivery Address (ALWAYS editable right inside Checkout!) -->
            <div class="card">
              <div class="card-title">
                <span>📍 ${esc(t('checkout_address'))}</span>
                <button type="button" class="btn-outline-gold" style="padding:5px 10px;font-size:11.5px" id="co-toggle-addr">✏️ ${esc(t('change_address'))}</button>
              </div>
              ${!editingAddr ? `
                <div style="font-size:13px;color:var(--text-muted)">
                  <div><b>${esc(ship.customer_name)}</b> • ${esc(ship.customer_phone)}</div>
                  <div style="margin-top:3px;color:var(--text)">${esc(addrPreview)}</div>
                </div>
              ` : `
                <div class="form-row">
                  <div class="form-group"><label class="form-label">${esc(t('field_fullname'))}</label><input id="co-name" class="input" value="${esc(ship.customer_name)}" /></div>
                  <div class="form-group"><label class="form-label">${esc(t('field_phone'))}</label><input id="co-phone" class="input" type="tel" value="${esc(ship.customer_phone)}" /></div>
                </div>
                <div class="seg-tabs">
                  <button type="button" class="seg-tab ${ship.address_type === 'apartment' ? 'active' : ''}" id="co-apt">🏠 ${esc(t('addr_type_apt'))}</button>
                  <button type="button" class="seg-tab ${ship.address_type === 'dorm' ? 'active' : ''}" id="co-dorm">🎓 ${esc(t('addr_type_dorm'))}</button>
                </div>
                ${ship.address_type === 'dorm' ? `
                  <div class="form-group"><label class="form-label">${esc(t('field_dorm_name'))}</label><input id="co-dorm-name" class="input" value="${esc(ship.dorm_name)}" /></div>
                  <div class="form-row">
                    <div class="form-group"><label class="form-label">${esc(t('field_dorm_address'))}</label><input id="co-dorm-addr" class="input" value="${esc(ship.dorm_address || ship.delivery_address)}" /></div>
                    <div class="form-group"><label class="form-label">${esc(t('field_dorm_room'))}</label><input id="co-dorm-room" class="input" value="${esc(ship.dorm_room)}" /></div>
                  </div>
                ` : `
                  <div class="form-group"><label class="form-label">${esc(t('field_address'))}</label><input id="co-addr" class="input" value="${esc(ship.delivery_address)}" /></div>
                `}
                <div class="form-row-3">
                  <input id="co-ent" class="input" placeholder="${esc(t('field_entrance'))}" value="${esc(ship.entrance)}" />
                  <input id="co-floor" class="input" placeholder="${esc(t('field_floor'))}" value="${esc(ship.floor)}" />
                  <input id="co-land" class="input" placeholder="${esc(t('field_landmark'))}" value="${esc(ship.landmark)}" />
                </div>
                <label class="check-row" style="margin-top:10px"><input type="checkbox" id="co-save-addr" ${ship.save_address ? 'checked' : ''} /> ${esc(t('save_as_default'))}</label>
              `}
            </div>

            <!-- Time & Cutlery & Comment -->
            <div class="card">
              <div class="form-label">${esc(t('checkout_time'))}</div>
              <div class="seg-tabs">
                <button type="button" class="seg-tab ${timeType === 'asap' ? 'active' : ''}" id="co-asap">⚡ ${esc(t('time_asap'))}</button>
                <button type="button" class="seg-tab ${timeType === 'scheduled' ? 'active' : ''}" id="co-time-btn">⏰ ${esc(t('time_scheduled'))}</button>
              </div>
              ${timeType === 'scheduled' ? `<div class="form-group"><input id="co-sched" class="input" placeholder="${esc(t('time_placeholder'))}" value="${esc(scheduledTime)}" /></div>` : ''}
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
                <span>🍴 ${esc(t('checkout_cutlery'))}</span>
                <div class="cart-qty-inline"><button type="button" id="cut-m">−</button><input readonly value="${cutlery}" /><button type="button" id="cut-p">+</button></div>
              </div>
              <textarea id="co-comment" class="textarea" placeholder="${esc(t('checkout_comment_ph'))}">${esc(comment)}</textarea>
            </div>

            <!-- Promo & Bonus -->
            <div class="card">
              <div class="form-label">🏷 ${esc(t('checkout_promo'))}</div>
              <div style="display:flex;gap:8px">
                <input id="co-promo-inp" class="input" placeholder="${esc(t('checkout_promo_ph'))}" value="${esc(state.promo?.code || '')}" />
                <button type="button" class="btn-outline-gold" id="co-promo-btn">${esc(t('apply'))}</button>
              </div>
              ${Number(state.user?.bonus_points || 0) > 0 ? `
                <label class="check-row" style="margin-top:12px">
                  <input type="checkbox" id="co-bonus" ${state.useBonus ? 'checked' : ''} />
                  <span>⭐ ${esc(t('use_bonus'))} (${esc(t('available'))}: ${fmt(state.user.bonus_points)})</span>
                </label>
              ` : ''}
            </div>

            <!-- Payment Methods -->
            <div class="card">
              <div class="card-title">💳 ${esc(t('checkout_payment'))}</div>
              <div class="opt-list">
                ${state.payment_methods.map(p => `
                  <div class="opt-row ${Number(p.id) === Number(selectedPmId) ? 'selected' : ''}" data-pm="${p.id}">
                    <span>${p.type === 'card' ? '💳' : p.type === 'iban' ? '🏦' : '💵'} <b>${esc(loc(p, 'label'))}</b></span>
                    <span>${Number(p.id) === Number(selectedPmId) ? '✅' : ''}</span>
                  </div>
                `).join('')}
              </div>
              ${pm && pm.type !== 'cash' ? `
                <div class="pay-detail-box">
                  ${pm.bank_name ? `<div style="font-size:12px;color:var(--text-muted)">${esc(t('bank_label'))}: <b>${esc(pm.bank_name)}</b></div>` : ''}
                  ${pm.holder_name ? `<div style="font-size:12px;color:var(--text-muted)">${esc(t('holder_label'))}: <b>${esc(pm.holder_name)}</b></div>` : ''}
                  ${pm.card_number ? `<div class="copy-line"><span>${esc(pm.card_number)}</span><button type="button" class="btn-outline-gold" style="padding:4px 9px;font-size:11px" data-copy="${esc(pm.card_number)}">${esc(t('copy'))}</button></div>` : ''}
                  ${pm.iban ? `<div class="copy-line"><span>${esc(pm.iban)}</span><button type="button" class="btn-outline-gold" style="padding:4px 9px;font-size:11px" data-copy="${esc(pm.iban)}">${esc(t('copy'))}</button></div>` : ''}
                  ${loc(pm, 'instructions') ? `<div style="font-size:12px;color:var(--text-muted);margin-top:6px">${esc(loc(pm, 'instructions'))}</div>` : ''}
                  <label class="upload-box" style="margin-top:10px">
                    📎 ${esc(receiptName ? `${t('receipt_uploaded')}: ${receiptName}` : t('upload_receipt'))}
                    <input type="file" id="co-receipt-file" accept="image/*" />
                  </label>
                </div>
              ` : ''}
            </div>

            <!-- Breakdown -->
            <div class="card">
              <div class="sum-line"><span>${esc(t('summary_subtotal'))}</span><span class="tabular">${fmt(totals.subtotal)}</span></div>
              ${totals.discount > 0 ? `<div class="sum-line" style="color:var(--ok)"><span>${esc(t('summary_discount'))}</span><span class="tabular">-${fmt(totals.discount)}</span></div>` : ''}
              ${totals.bonusUsed > 0 ? `<div class="sum-line" style="color:var(--gold-1)"><span>${esc(t('summary_bonus'))}</span><span class="tabular">-${fmt(totals.bonusUsed)}</span></div>` : ''}
              <div class="sum-line"><span>🛵 ${esc(t('summary_delivery'))}</span><span class="tabular">${totals.deliveryFee === 0 ? esc(t('free')) : fmt(totals.deliveryFee)}</span></div>
              <div class="sum-total"><span>${esc(t('summary_total'))}</span><span class="tabular">${fmt(totals.total)}</span></div>
            </div>

            <div id="co-err" style="color:#fda4af;font-size:12.5px;margin-bottom:10px"></div>
            <button type="button" class="btn-gold tabular" id="co-submit" ${submitting ? 'disabled' : ''}>
              ${submitting ? esc(t('ordering')) : `✨ ${esc(t('place_order'))} • ${fmt(totals.total)}`}
            </button>
          </div>
        </div>
      </div>`;

      root.querySelector('#co-close').onclick = () => { root.innerHTML = ''; };
      root.querySelector('#co-back').onclick = (e) => { if (e.target.id === 'co-back') root.innerHTML = ''; };
      root.querySelectorAll('[data-ci-d]').forEach(b => {
        b.onclick = () => {
          const [idx, d] = b.dataset.ciD.split(':').map(Number);
          state.cart[idx].qty += d;
          if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
          saveCart(); draw();
        };
      });
      root.querySelectorAll('[data-ci-inp]').forEach(inp => {
        inp.onchange = () => {
          const idx = Number(inp.dataset.ciInp);
          state.cart[idx].qty = Math.min(200, Math.max(1, Math.floor(Number(inp.value) || 1)));
          saveCart(); draw();
        };
      });
      root.querySelector('#co-toggle-addr').onclick = () => { captureForm(); editingAddr = !editingAddr; draw(); };
      const aptB = root.querySelector('#co-apt'), dormB = root.querySelector('#co-dorm');
      if (aptB) aptB.onclick = () => { captureForm(); ship.address_type = 'apartment'; draw(); };
      if (dormB) dormB.onclick = () => { captureForm(); ship.address_type = 'dorm'; draw(); };
      root.querySelector('#co-asap').onclick = () => { captureForm(); timeType = 'asap'; draw(); };
      root.querySelector('#co-time-btn').onclick = () => { captureForm(); timeType = 'scheduled'; draw(); };
      root.querySelector('#cut-m').onclick = () => { captureForm(); cutlery = Math.max(0, cutlery - 1); draw(); };
      root.querySelector('#cut-p').onclick = () => { captureForm(); cutlery = Math.min(50, cutlery + 1); draw(); };
      root.querySelectorAll('[data-pm]').forEach(r => { r.onclick = () => { captureForm(); selectedPmId = Number(r.dataset.pm); draw(); }; });
      root.querySelectorAll('[data-copy]').forEach(b => {
        b.onclick = async () => {
          try { await navigator.clipboard.writeText(b.dataset.copy); } catch {
            const ta = document.createElement('textarea'); ta.value = b.dataset.copy; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
          }
          toast('✅ ' + t('copied'));
        };
      });
      const recFile = root.querySelector('#co-receipt-file');
      if (recFile) recFile.onchange = async (e) => {
        const f = e.target.files?.[0]; if (!f) return;
        try {
          const dataUrl = await window.SkifApi.compressImage(f, 1000, 0.78);
          if (window.SkifApi.isLive) {
            const up = await window.SkifApi.post('/api/media', { data_url: dataUrl });
            receiptMediaId = up.id;
          }
          receiptName = f.name;
          toast('📎 ' + t('receipt_uploaded'));
          captureForm(); draw();
        } catch (err) { toast(err.message, true); }
      };
      const bonusChk = root.querySelector('#co-bonus');
      if (bonusChk) bonusChk.onchange = () => { captureForm(); state.useBonus = bonusChk.checked; draw(); };
      root.querySelector('#co-promo-btn').onclick = async () => {
        captureForm();
        const code = root.querySelector('#co-promo-inp').value.trim();
        if (!code) return;
        if (!window.SkifApi.isLive) { toast('Промокоды работают при подключённом API'); return; }
        try {
          const r = await window.SkifApi.post('/api/promo/validate', { code, subtotal: cartTotals().subtotal });
          state.promo = r.promo;
          toast('🏷 ' + t('promo_applied'));
          draw();
        } catch (err) { toast(err.message, true); }
      };

      root.querySelector('#co-submit').onclick = async () => {
        captureForm();
        const errBox = root.querySelector('#co-err');
        if (!state.settings.cafe_open) { errBox.textContent = t('cafe_closed_notice'); return; }
        if (!ship.customer_name.trim() || ship.customer_phone.replace(/\D/g, '').length < 7) {
          editingAddr = true; draw(); root.querySelector('#co-err').textContent = t('val_required_phone'); return;
        }
        if (ship.address_type === 'dorm') {
          if (!String(ship.dorm_address || ship.dorm_name || '').trim() || !String(ship.dorm_room || '').trim()) {
            editingAddr = true; draw(); root.querySelector('#co-err').textContent = t('val_required_dorm'); return;
          }
        } else if (!String(ship.delivery_address || '').trim()) {
          editingAddr = true; draw(); root.querySelector('#co-err').textContent = t('val_required_addr'); return;
        }

        submitting = true; draw();
        try {
          let orderRes;
          if (window.SkifApi.isLive) {
            orderRes = await window.SkifApi.post('/api/orders', {
              items: state.cart.map(c => ({ item_id: c.item_id, qty: c.qty, variant_index: c.variant_index, addon_indices: c.addon_indices })),
              ...ship,
              delivery_time_type: timeType,
              scheduled_time: scheduledTime,
              cutlery_count: cutlery,
              comment,
              payment_method_id: selectedPmId,
              receipt_media_id: receiptMediaId,
              promo_code: state.promo?.code || '',
              use_bonus: state.useBonus,
              lang: state.lang,
            });
          } else {
            const totals = cartTotals();
            orderRes = { ok: true, order: { id: Date.now(), order_number: 'SK-DEMO', total: totals.total, delivery_fee: totals.deliveryFee, status: 'new', items: state.cart, created_at: Math.floor(Date.now() / 1000) } };
            state.orders.unshift(orderRes.order);
            toast(t('demo_order_note'));
          }
          state.cart = [];
          state.promo = null;
          state.useBonus = false;
          saveCart();
          haptic('heavy');
          showOrderSuccess(orderRes.order);
        } catch (err) {
          submitting = false;
          draw();
          root.querySelector('#co-err').textContent = err.message;
        }
      };
    };
    draw();
  }

  function showOrderSuccess(order) {
    const root = document.getElementById('modal-root');
    root.innerHTML = `<div class="modal-backdrop"><div class="sheet" style="text-align:center">
      <div class="sheet-body" style="padding:32px 24px">
        <div class="success-circle">✓</div>
        <h2 class="sheet-title" style="font-size:28px;margin-bottom:8px">${esc(t('order_success_title'))}</h2>
        <div style="font-size:16px;font-weight:800;color:var(--gold-2);margin-bottom:10px">#${esc(order.order_number)} • ${fmt(order.total)}</div>
        <p style="color:var(--text-muted);margin:0 0 22px">${esc(t('order_success_desc'))}</p>
        <button type="button" class="btn-gold" id="suc-orders" style="margin-bottom:10px">🧾 ${esc(t('track_order'))}</button>
        <button type="button" class="btn-ghost" style="width:100%" id="suc-menu">${esc(t('back_to_menu'))}</button>
      </div>
    </div></div>`;
    root.querySelector('#suc-orders').onclick = () => { root.innerHTML = ''; switchTab('orders'); };
    root.querySelector('#suc-menu').onclick = () => { root.innerHTML = ''; switchTab('menu'); };
  }

  // ===== ORDERS TAB =====
  async function renderOrders() {
    const el = document.getElementById('view-orders');
    el.innerHTML = `<h2 class="sheet-title" style="margin-bottom:14px">🧾 ${esc(t('nav_orders'))}</h2><div class="empty-state">⏳</div>`;
    if (window.SkifApi.isLive) {
      try {
        const res = await window.SkifApi.get('/api/orders/my');
        state.orders = res.orders || [];
      } catch {}
    }
    if (!state.orders.length) {
      el.innerHTML = `<h2 class="sheet-title" style="margin-bottom:14px">🧾 ${esc(t('nav_orders'))}</h2>
        <div class="empty-state"><div class="empty-ico">📦</div><div>${esc(t('orders_empty'))}</div></div>`;
      return;
    }
    const steps = ['new', 'confirmed', 'cooking', 'delivering', 'completed'];
    el.innerHTML = `<h2 class="sheet-title" style="margin-bottom:14px">🧾 ${esc(t('nav_orders'))}</h2>` + state.orders.map((o) => {
      const idx = steps.indexOf(o.status);
      return `<div class="card">
        <div class="card-title"><span>#${esc(o.order_number)}</span><span class="status-badge st-${esc(o.status)}">${esc(t('status_' + o.status))}</span></div>
        ${o.status !== 'cancelled' ? `<div class="stepper">${steps.map((st, i) => `<div class="step ${i <= idx ? 'done' : ''}"><div class="step-bar"></div>${esc(t('status_' + st))}</div>`).join('')}</div>` : ''}
        <div style="font-size:12.5px;color:var(--text-muted);margin:8px 0">
          ${(o.items || []).map(i => `<div><b>${i.qty}×</b> ${esc(loc(i, 'name') || i.name_ru)}</div>`).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;color:var(--gold-1);margin-top:8px">
          <span>${fmt(o.total)}</span>
          <button type="button" class="btn-outline-gold" data-repeat="${o.id}">🔁 ${esc(t('repeat_order'))}</button>
        </div>
        ${o.status === 'completed' ? `<div class="hr"></div><div style="font-size:12px;color:var(--text-muted)">${o.rating ? `${esc(t('rated'))}: ${'⭐'.repeat(o.rating)}` : esc(t('rate_order'))}</div>
          ${!o.rating ? `<div class="stars">${[1, 2, 3, 4, 5].map(s => `<button type="button" class="star-btn on" data-rate="${o.id}:${s}">⭐</button>`).join('')}</div>` : ''}
        ` : ''}
      </div>`;
    }).join('');

    el.querySelectorAll('[data-repeat]').forEach(b => {
      b.onclick = () => {
        const ord = state.orders.find(x => Number(x.id) === Number(b.dataset.repeat));
        if (!ord) return;
        for (const it of (ord.items || [])) {
          const m = state.menu.find(x => Number(x.id) === Number(it.item_id));
          if (m && m.is_available) addToCart(m, it.qty || 1, null, []);
        }
        openCartCheckout();
      };
    });
    el.querySelectorAll('[data-rate]').forEach(b => {
      b.onclick = async () => {
        const [id, stars] = b.dataset.rate.split(':').map(Number);
        if (window.SkifApi.isLive) await window.SkifApi.post(`/api/orders/${id}/rate`, { rating: stars });
        toast(`⭐ ${stars}/5`);
        renderOrders();
      };
    });
  }

  // ===== PROFILE TAB =====
  function renderProfile() {
    const el = document.getElementById('view-profile');
    const u = state.user || {};
    const addr = u.address_type === 'dorm'
      ? `🎓 ${u.dorm_name ? u.dorm_name + ', ' : ''}${u.dorm_address || u.address || '—'} • ${state.lang === 'tk' ? 'Otag' : 'Комн.'} ${u.dorm_room || '—'}`
      : `🏠 ${u.address || '—'}`;
    el.innerHTML = `
      <div class="loyalty-card">
        <div style="font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:var(--gold-2);margin-bottom:6px">${esc(t('profile_loyalty'))}</div>
        <div class="loyalty-pts tabular">${Number(u.bonus_points || 0).toFixed(2)} ${esc(state.settings.currency || 'BYN')}</div>
        <div style="display:flex;gap:18px;margin-top:12px;font-size:12.5px;color:var(--text-muted)">
          <span>📦 ${esc(t('profile_orders_count'))}: <b style="color:var(--text)">${u.total_orders || 0}</b></span>
          <span>💰 ${esc(t('profile_spent'))}: <b style="color:var(--text)">${fmt(u.total_spent || 0)}</b></span>
        </div>
      </div>
      <div class="card">
        <div class="card-title">👤 ${esc(u.full_name || 'SKIF')}</div>
        <div style="font-size:13px;color:var(--text-muted);line-height:1.8;margin-bottom:12px">
          <div>📱 ${esc(u.phone || '—')}</div>
          <div>${esc(addr)}</div>
        </div>
        <button type="button" class="btn-outline-gold" style="width:100%" id="pf-edit">✏️ ${esc(t('profile_edit_btn'))}</button>
      </div>
      <div class="card">
        <div class="card-title">🌐 ${esc(t('profile_lang'))}</div>
        <div class="seg-tabs" style="margin-bottom:0">
          <button type="button" class="seg-tab ${state.lang === 'ru' ? 'active' : ''}" data-setlang="ru">🇷🇺 Русский</button>
          <button type="button" class="seg-tab ${state.lang === 'tk' ? 'active' : ''}" data-setlang="tk">🇹🇲 Türkmençe</button>
        </div>
      </div>
      <div class="card">
        <div class="card-title">💬 ${esc(t('profile_cafe_info'))}</div>
        <div style="font-size:13px;color:var(--text-muted);line-height:1.8">
          <div>🕒 ${esc(t('profile_hours'))}: <b style="color:var(--text)">${esc(state.settings.working_hours)}</b></div>
          <div>📍 ${esc(state.lang === 'tk' ? state.settings.cafe_address_tk : state.settings.cafe_address_ru)}</div>
          <div>📞 <a href="tel:${esc(state.settings.cafe_phone)}">${esc(state.settings.cafe_phone)}</a></div>
          <div>🛵 ${esc(t('hero_delivery'))}: <b style="color:var(--gold-1)">${fmt(state.settings.delivery_fee_byn)}</b></div>
        </div>
      </div>
    `;
    el.querySelector('#pf-edit').onclick = () => openProfileModal(false);
    el.querySelectorAll('[data-setlang]').forEach(b => { b.onclick = () => setLanguage(b.dataset.setlang); });
  }

  async function setLanguage(newLang) {
    state.lang = newLang === 'tk' ? 'tk' : 'ru';
    localStorage.setItem('skif_lang', state.lang);
    if (window.SkifApi.isLive) window.SkifApi.post('/api/lang', { lang: state.lang }).catch(() => {});
    updateHeader();
    switchTab(state.tab);
  }

  // ===== INIT =====
  async function init() {
    document.querySelectorAll('.lang-pill button').forEach(b => { b.onclick = () => setLanguage(b.dataset.lang); });
    document.querySelectorAll('.nav-item').forEach(b => { b.onclick = () => { haptic(); switchTab(b.dataset.tab); }; });
    document.getElementById('cart-bar').onclick = () => { haptic('medium'); openCartCheckout(); };
    document.getElementById('brand-click').onclick = () => switchTab('menu');

    try {
      await reload();
    } catch (err) {
      toast(t('err_generic'), true);
      state.settings = { ...window.SKIF_DEMO_DATA.settings };
      state.categories = [...window.SKIF_DEMO_DATA.categories];
      state.menu = [...window.SKIF_DEMO_DATA.menu];
      state.payment_methods = [...window.SKIF_DEMO_DATA.payment_methods];
      updateHeader();
    }

    switchTab(state.tab);
    setTimeout(() => {
      document.getElementById('splash')?.classList.add('fade-out');
      // Open mandatory registration modal on first entry into Menu!
      if (state.tab === 'menu') maybeOpenRegistrationGate();
    }, 650);
  }

  init();
})();
