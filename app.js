/**
 * Kafe Skif v5.0 — Frontend WebApp (GitHub Pages -> Cloudflare Pages API)
 * Bilingual RU (default) / TM • Mandatory Onboarding • Bulk 50x Cart • Admin CRUD
 */
(function () {
  'use strict';

  const CONFIG = window.KAFE_CONFIG || { API_BASE_URL: '', DEFAULT_LANG: 'ru' };
  const API_BASE = String(CONFIG.API_BASE_URL || '').replace(/\/+$/, '');
  const tg = window.Telegram?.WebApp || null;

  if (tg) {
    try {
      tg.ready();
      tg.expand();
      tg.setHeaderColor?.('#0a0806');
      tg.setBackgroundColor?.('#080706');
    } catch {}
  }

  const I18N = {
    ru: {
      open: 'Открыто', closed: 'Закрыто',
      all: 'Все', menu: 'Меню', search_ph: 'Поиск блюд...',
      delivery_badge: fee => `🚚 Доставка ${fee} BYN`,
      closed_msg: '🔴 Кафе сейчас закрыто. Заказы временно не принимаются.',
      preview_msg: 'ℹ️ Режим предпросмотра. Для оформления заказа откройте приложение через Telegram-бота.',
      add: '+ Добавить', no_dishes: 'Блюда не найдены.',
      my_orders: 'Мои заказы', refresh: 'Обновить', profile: 'Профиль',
      admin_panel: 'Админ-панель',
      adm_orders: 'Заказы', adm_menu: 'Блюда', adm_payments: 'Оплата', adm_admins: 'Админы', adm_settings: 'Настройки',
      open_cart: 'Корзина', nav_menu: 'Меню', nav_orders: 'Заказы', nav_profile: 'Профиль', nav_admin: 'Админ',
      ob_title: 'Добро пожаловать в Kafe Skif', ob_sub: 'Заполните данные для быстрой доставки (один раз).',
      ob_edit_title: 'Изменить профиль и адрес', ob_edit_sub: 'Обновите контактные данные для доставки.',
      first_name: 'Имя *', last_name: 'Фамилия *', phone: 'Телефон *',
      address_type: 'Тип адреса *', addr_home: '🏠 Дом / Кв.', addr_dorm: '🏢 Общежитие',
      full_address: 'Улица, дом, подъезд, квартира *',
      dorm_name: 'Общежитие (номер / адрес) *', room_number: 'Номер комнаты / этаж *',
      cancel: 'Отмена', save_continue: 'Сохранить и открыть меню', save: 'Сохранить',
      cart_title: 'Ваш заказ', cart_empty: 'Корзина пуста. Добавьте вкусные блюда из меню!',
      delivery_addr: 'Адрес доставки', edit: 'Изменить', save_as_default: 'Сохранить как основной адрес',
      payment_method: 'Способ оплаты', copy: 'Копировать', copied: 'Скопировано!',
      order_comment: 'Комментарий к заказу', subtotal: 'Блюда', delivery: 'Доставка', total: 'Итого к оплате',
      confirm_order: 'Подтвердить заказ', submitting: 'Отправка...',
      order_success_title: 'Заказ принят!', great: 'Отлично',
      order_success_msg: 'Ваш чек отправлен администраторам. Вы получите уведомление о статусе в боте!',
      no_orders: 'У вас пока нет заказов.',
      ingredients: 'Состав', weight: 'Вес', calories: 'Ккал', prep: 'Время',
      add_to_cart: (qty, sum) => `В корзину • ${qty} шт • ${sum} BYN`,
      status: {
        new: 'Новый', accepted: 'Принят', cooking: 'Готовится',
        delivering: 'В пути', delivered: 'Доставлен', cancelled: 'Отменён',
      },
      badges: { hit: 'ХИТ', new: 'НОВИНКА', spicy: 'ОСТРОЕ', veg: 'ВЕГ' },
      edit_profile: 'Редактировать данные', tg_id: 'Telegram ID',
    },
    tm: {
      open: 'Açyk', closed: 'Ýapyk',
      all: 'Hemmesi', menu: 'Menýu', search_ph: 'Nahar gözle...',
      delivery_badge: fee => `🚚 Eltip bermek ${fee} BYN`,
      closed_msg: '🔴 Kafe häzir ýapyk. Sargytlar wagtlaýyn kabul edilmeýär.',
      preview_msg: 'ℹ️ Öňünden görmek tertibi. Sargyt etmek üçin Telegram botyň içinden açyň.',
      add: '+ Goş', no_dishes: 'Nahar tapylmady.',
      my_orders: 'Sargytlarym', refresh: 'Täzele', profile: 'Profil',
      admin_panel: 'Admin panel',
      adm_orders: 'Sargytlar', adm_menu: 'Naharlar', adm_payments: 'Töleg', adm_admins: 'Adminler', adm_settings: 'Sazlamalar',
      open_cart: 'Sebet', nav_menu: 'Menýu', nav_orders: 'Sargytlar', nav_profile: 'Profil', nav_admin: 'Admin',
      ob_title: 'Kafe Skif-e hoş geldiňiz', ob_sub: 'Çalt eltip bermek üçin maglumatlaryňyzy bir gezek dolduryň.',
      ob_edit_title: 'Profili we salgyny üýtgetmek', ob_edit_sub: 'Eltip bermek üçin maglumatlary täzeläň.',
      first_name: 'Ady *', last_name: 'Familiýasy *', phone: 'Telefon *',
      address_type: 'Salgy görnüşi *', addr_home: '🏠 Öý / Kwartira', addr_dorm: '🏢 Umumy ýaşaýyş',
      full_address: 'Köçe, jaý, podezd, öý *',
      dorm_name: 'Umumy ýaşaýyş jaýy (belgisi / salgysy) *', room_number: 'Otag belgisi / gat *',
      cancel: 'Ýatyr', save_continue: 'Ýatda sakla we menýuny aç', save: 'Ýatda sakla',
      cart_title: 'Siziň sargydyňyz', cart_empty: 'Sebet boş. Menýudan tagamly nahar saýlaň!',
      delivery_addr: 'Eltip bermek salgysy', edit: 'Üýtget', save_as_default: 'Esasy salgy hökmünde ýatda sakla',
      payment_method: 'Töleg görnüşi', copy: 'Göçür', copied: 'Göçürildi!',
      order_comment: 'Sargyt barada bellik', subtotal: 'Naharlar', delivery: 'Eltip bermek', total: 'Jemi töleg',
      confirm_order: 'Sargydy tassykla', submitting: 'Ugradylýar...',
      order_success_title: 'Sargyt kabul edildi!', great: 'Ajayyp',
      order_success_msg: 'Çegiňiz adminlere ugradyldy. Ýagdaýy barada botdan habar alarsyňyz!',
      no_orders: 'Häzirlikçe sargydyňyz ýok.',
      ingredients: 'Düzümi', weight: 'Agramy', calories: 'Kkal', prep: 'Wagty',
      add_to_cart: (qty, sum) => `Sebede • ${qty} sany • ${sum} BYN`,
      status: {
        new: 'Täze', accepted: 'Kabul edildi', cooking: 'Taýýarlanýar',
        delivering: 'Ýolda', delivered: 'Gowşuryldy', cancelled: 'Ýatyryldy',
      },
      badges: { hit: 'HIT', new: 'TÄZE', spicy: 'AJY', veg: 'WEG' },
      edit_profile: 'Maglumatlary üýtget', tg_id: 'Telegram ID',
    },
  };

  const state = {
    lang: localStorage.getItem('skif_lang') || CONFIG.DEFAULT_LANG || 'ru',
    settings: { cafe_name: 'Kafe Skif', delivery_fee: '10', cafe_open: '1', work_hours: '10:00 – 23:00' },
    categories: [],
    products: [],
    payment_methods: [],
    user: null,
    tgAuthed: false,
    isAdmin: false,
    isOwner: false,
    activeCategory: 'all',
    searchQuery: '',
    cart: safeLoadCart(),
    selectedPaymentId: null,
    adminSubTab: 'orders',
    adminData: null,
    obAddressType: 'home',
    coAddressType: 'home',
    obMandatory: false,
    activeOrdersCount: 0,
  };

  function t(key, ...args) {
    const val = I18N[state.lang]?.[key] ?? I18N.ru[key] ?? key;
    return typeof val === 'function' ? val(...args) : val;
  }

  function escHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function money(n) {
    const num = Number(n);
    return Number.isFinite(num) ? num.toFixed(2) : '0.00';
  }

  function haptic(type = 'light') {
    try { tg?.HapticFeedback?.impactOccurred?.(type); } catch {}
  }

  function showToast(msg, ms = 2400) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), ms);
  }

  function safeLoadCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem('skif_cart') || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch { return {}; }
  }
  function saveCart() {
    try { localStorage.setItem('skif_cart', JSON.stringify(state.cart)); } catch {}
    updateFloatingCart();
  }

  function resolveImg(raw) {
    const s = String(raw || '').trim();
    if (!s) return 'images/default-dish.png';
    if (/^javascript:/i.test(s)) return 'images/default-dish.png';
    if (s.startsWith('/api/')) return `${API_BASE}${s}`;
    return s;
  }

  function pName(p) { return (state.lang === 'tm' ? (p.name_tm || p.name_ru) : p.name_ru) || ''; }
  function pDesc(p) { return (state.lang === 'tm' ? (p.description_tm || p.description_ru) : p.description_ru) || ''; }
  function pIng(p) { return (state.lang === 'tm' ? (p.ingredients_tm || p.ingredients_ru) : p.ingredients_ru) || ''; }
  function cName(c) { return (state.lang === 'tm' ? (c.name_tm || c.name_ru) : c.name_ru) || ''; }
  function payLabel(p) { return (state.lang === 'tm' ? (p.label_tm || p.label_ru) : p.label_ru) || ''; }
  function payNote(p) { return (state.lang === 'tm' ? (p.note_tm || p.note_ru) : p.note_ru) || ''; }

  // Opened from the bot's keyboard button: no server calls, the order goes through Telegram
  const VIA_TG = new URLSearchParams(location.search).has('kb');
  async function api(path, options = {}) {
    if (!VIA_TG) return netApi(path, options);
    const saved = () => { try { return JSON.parse(localStorage.getItem('skif_user')); } catch { return null; } };
    if (path === '/api/bootstrap') {
      const r = await fetch(`menu.json?t=${Date.now()}`);
      if (!r.ok) throw new Error('menu.json: ' + r.status);
      return { ...(await r.json()), user: saved(), telegram_authenticated: true };
    }
    if (path === '/api/profile') {
      const user = { ...options.body, is_onboarded: 1 };
      try { localStorage.setItem('skif_user', JSON.stringify(user)); } catch {}
      return { ok: true, user };
    }
    if (path === '/api/orders') {
      const data = JSON.stringify({ p: saved(), o: options.body });
      if (new Blob([data]).size > 4096) throw new Error('Слишком большой заказ / Sargyt gaty uly');
      tg.sendData(data);
      return { ok: true, order: { order_code: '…' } };
    }
    return { ok: true, orders: [] };
  }

  async function netApi(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (options.body && typeof options.body !== 'string') {
      headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(options.body);
    }
    if (tg?.initData) headers['X-Telegram-Init-Data'] = tg.initData;
    const url = `${API_BASE}${path}`;
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({ ok: false, error: 'BAD_JSON' }));
    if (!res.ok || data.ok === false) {
      throw Object.assign(new Error(data.message || data.error || `HTTP ${res.status}`), { code: data.error, status: res.status });
    }
    return data;
  }

  // =====================================================================
  // Bootstrap & Language
  // =====================================================================
  async function bootstrap() {
    applyI18n();
    try {
      const data = await api('/api/bootstrap');
      state.settings = { ...state.settings, ...(data.settings || {}) };
      state.categories = data.categories || [];
      state.products = data.products || [];
      state.payment_methods = data.payment_methods || [];
      state.user = data.user || null;
      state.tgAuthed = Boolean(data.telegram_authenticated);
      state.isAdmin = Boolean(data.is_admin);
      state.isOwner = Boolean(data.is_owner);
      state.activeOrdersCount = Number(data.active_orders_count || 0);

      if (state.user?.lang && !localStorage.getItem('skif_lang')) {
        state.lang = state.user.lang === 'tm' ? 'tm' : 'ru';
      }
      if (!state.selectedPaymentId && state.payment_methods.length) {
        state.selectedPaymentId = state.payment_methods[0].id;
      }

      document.getElementById('navAdminBtn').classList.toggle('hidden', !state.isAdmin);
      document.getElementById('previewBanner').classList.toggle('hidden', state.tgAuthed);
      updateNavBadge();
      applyI18n();
      renderCategories();
      renderDishes();
      renderProfile();
      updateFloatingCart();

      // Mandatory First-Entry Registration inside Telegram WebApp!
      if (state.tgAuthed && (!state.user || !state.user.is_onboarded)) {
        openOnboarding(true);
      }
    } catch (err) {
      document.getElementById('dishesGrid').innerHTML = '';
      const empty = document.getElementById('menuEmptyState');
      empty.classList.remove('hidden');
      empty.innerHTML = `⚠️ ${escHtml(err.message)}<br><small style="opacity:.7">API: ${escHtml(API_BASE)}</small>`;
    }
  }

  function applyI18n() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === state.lang);
    });
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n;
      const val = I18N[state.lang]?.[k];
      if (typeof val === 'string') el.textContent = val;
    });
    const isOpen = state.settings.cafe_open === '1';
    document.getElementById('headerCafeName').textContent = state.settings.cafe_name || 'Kafe Skif';
    document.getElementById('headerHours').textContent = state.settings.work_hours || '10:00 – 23:00';
    document.getElementById('cafeStatusDot').classList.toggle('closed', !isOpen);
    document.getElementById('cafeStatusLabel').textContent = isOpen ? t('open') : t('closed');
    document.getElementById('closedBanner').textContent = t('closed_msg');
    document.getElementById('closedBanner').classList.toggle('hidden', isOpen);
    document.getElementById('previewBanner').textContent = t('preview_msg');
    document.getElementById('searchInput').placeholder = t('search_ph');
    document.getElementById('menuSectionTitle').textContent = t('menu');
    document.getElementById('deliveryChip').textContent = t('delivery_badge', state.settings.delivery_fee || '10');
  }

  async function switchLang(lang) {
    if (lang !== 'ru' && lang !== 'tm') return;
    state.lang = lang;
    localStorage.setItem('skif_lang', lang);
    haptic('light');
    applyI18n();
    renderCategories();
    renderDishes();
    renderProfile();
    if (!document.getElementById('cartModal').classList.contains('hidden')) renderCartModal();
    if (!document.getElementById('onboardingModal').classList.contains('hidden')) {
      document.getElementById('obTitle').textContent = state.obMandatory ? t('ob_title') : t('ob_edit_title');
      document.getElementById('obSub').textContent = state.obMandatory ? t('ob_sub') : t('ob_edit_sub');
      document.getElementById('obSaveBtn').textContent = state.obMandatory ? t('save_continue') : t('save');
    }
    if (state.tgAuthed) {
      api('/api/lang', { method: 'POST', body: { lang } }).catch(() => {});
    }
  }

  function updateNavBadge() {
    const b = document.getElementById('navOrdersBadge');
    b.textContent = String(state.activeOrdersCount);
    b.classList.toggle('hidden', state.activeOrdersCount <= 0);
  }

  // =====================================================================
  // Categories & Menu Rendering
  // =====================================================================
  function renderCategories() {
    const strip = document.getElementById('categoriesStrip');
    const items = [{ id: 'all', label: t('all') }, ...state.categories.map(c => ({ id: String(c.id), label: cName(c) }))];
    strip.innerHTML = items.map(it =>
      `<button class="cat-pill ${String(state.activeCategory) === it.id ? 'active' : ''}" data-cat="${escHtml(it.id)}">${escHtml(it.label)}</button>`
    ).join('');
    strip.querySelectorAll('.cat-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeCategory = btn.dataset.cat;
        haptic('light');
        renderCategories();
        renderDishes();
      });
    });
  }

  function renderDishes() {
    const grid = document.getElementById('dishesGrid');
    const empty = document.getElementById('menuEmptyState');
    const q = state.searchQuery.trim().toLowerCase();

    const filtered = state.products.filter(p => {
      if (state.activeCategory !== 'all' && String(p.category_id) !== String(state.activeCategory)) return false;
      if (q) {
        const hay = `${p.name_ru} ${p.name_tm} ${p.description_ru} ${p.description_tm}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      grid.innerHTML = '';
      empty.textContent = t('no_dishes');
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');

    grid.innerHTML = filtered.map(p => {
      const qty = Number(state.cart[p.id] || 0);
      const badgeKey = String(p.badge || '').toLowerCase();
      const badgeTxt = I18N[state.lang].badges[badgeKey];
      const badgeHtml = badgeTxt ? `<span class="dish-badge badge-${escHtml(badgeKey)}">${escHtml(badgeTxt)}</span>` : '';
      const weightHtml = p.weight ? `<span class="dish-weight-pill">${escHtml(p.weight)}</span>` : '';
      const oldHtml = p.old_price && Number(p.old_price) > Number(p.price)
        ? `<span class="price-old">${money(p.old_price)} BYN</span>` : '';

      const actionHtml = qty > 0
        ? `<div class="mini-stepper" data-pid="${p.id}">
             <button class="ms-dec" data-pid="${p.id}">−</button>
             <span>${qty}</span>
             <button class="ms-inc" data-pid="${p.id}">+</button>
           </div>`
        : `<button class="add-btn" data-pid="${p.id}">${escHtml(t('add'))}</button>`;

      return `
        <article class="dish-card">
          <div class="dish-img-wrap" data-open-dish="${p.id}">
            <img src="${escHtml(resolveImg(p.image_url))}" alt="${escHtml(pName(p))}" loading="lazy" onerror="this.src='images/default-dish.png'" />
            ${badgeHtml}
            ${weightHtml}
          </div>
          <div class="dish-body">
            <div class="dish-title" data-open-dish="${p.id}">${escHtml(pName(p))}</div>
            <div class="dish-desc">${escHtml(pDesc(p))}</div>
            <div class="dish-foot">
              <div class="price-box">
                <span class="price-now">${money(p.price)} BYN</span>
                ${oldHtml}
              </div>
              ${actionHtml}
            </div>
          </div>
        </article>`;
    }).join('');

    grid.querySelectorAll('[data-open-dish]').forEach(el => {
      el.addEventListener('click', () => openDishModal(Number(el.dataset.openDish)));
    });
    grid.querySelectorAll('.add-btn, .ms-inc').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        adjustCart(Number(btn.dataset.pid), 1);
      });
    });
    grid.querySelectorAll('.ms-dec').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        adjustCart(Number(btn.dataset.pid), -1);
      });
    });
  }

  function adjustCart(pid, delta) {
    const next = Math.max(0, Math.min(999, (Number(state.cart[pid]) || 0) + delta));
    if (next === 0) delete state.cart[pid];
    else state.cart[pid] = next;
    haptic('light');
    saveCart();
    renderDishes();
  }

  function setCartQty(pid, qty) {
    const clean = Math.max(0, Math.min(999, Math.floor(Number(qty) || 0)));
    if (clean === 0) delete state.cart[pid];
    else state.cart[pid] = clean;
    saveCart();
    renderDishes();
  }

  function getCartStats() {
    let count = 0, subtotal = 0;
    const rows = [];
    for (const [idStr, rawQty] of Object.entries(state.cart)) {
      const p = state.products.find(x => String(x.id) === String(idStr));
      const qty = Number(rawQty);
      if (!p || !qty) continue;
      count += qty;
      const line = Math.round(Number(p.price) * qty * 100) / 100;
      subtotal += line;
      rows.push({ p, qty, line });
    }
    subtotal = Math.round(subtotal * 100) / 100;
    const delivery = rows.length ? Math.max(0, Number(state.settings.delivery_fee || 10)) : 0;
    return { count, subtotal, delivery, total: Math.round((subtotal + delivery) * 100) / 100, rows };
  }

  function updateFloatingCart() {
    const { count, subtotal } = getCartStats();
    const btn = document.getElementById('floatingCartBtn');
    const menuActive = document.getElementById('tab-menu').classList.contains('active');
    btn.classList.toggle('hidden', count === 0 || !menuActive);
    document.getElementById('fcCount').textContent = String(count);
    document.getElementById('fcTotal').textContent = `${money(subtotal)} BYN`;
  }

  // =====================================================================
  // Dish Detail Modal (Supports Bulk 50x Selection!)
  // =====================================================================
  function openDishModal(pid) {
    const p = state.products.find(x => Number(x.id) === pid);
    if (!p) return;
    let qty = Math.max(1, Number(state.cart[pid] || 1));
    const chips = [
      p.weight ? `⚖️ ${p.weight}` : '',
      p.calories ? `🔥 ${p.calories} ${t('calories')}` : '',
      p.prep_time ? `⏱ ${p.prep_time}` : '',
    ].filter(Boolean);

    const body = document.getElementById('dishModalBody');
    body.innerHTML = `
      <img src="${escHtml(resolveImg(p.image_url))}" class="detail-img" alt="${escHtml(pName(p))}" onerror="this.src='images/default-dish.png'" />
      <h3 class="modal-title">${escHtml(pName(p))}</h3>
      <div style="font-size:20px;font-weight:800;color:var(--gold-bright)">${money(p.price)} BYN ${p.old_price ? `<span class="price-old" style="font-size:14px">${money(p.old_price)} BYN</span>` : ''}</div>
      ${chips.length ? `<div class="meta-chips">${chips.map(c => `<span class="meta-chip">${escHtml(c)}</span>`).join('')}</div>` : ''}
      ${pDesc(p) ? `<p class="modal-sub" style="margin-top:6px">${escHtml(pDesc(p))}</p>` : ''}
      ${pIng(p) ? `<div class="ing-box"><b>${escHtml(t('ingredients'))}:</b> ${escHtml(pIng(p))}</div>` : ''}
      <div class="bulk-row">
        <div class="qty-input-wrap">
          <button type="button" id="dmDec">−</button>
          <input type="number" id="dmQty" min="1" max="999" value="${qty}" />
          <button type="button" id="dmInc">+</button>
        </div>
        <button type="button" class="quick-qty-chip" data-qadd="5">+5</button>
        <button type="button" class="quick-qty-chip" data-qadd="10">+10</button>
        <button type="button" class="quick-qty-chip" data-qset="50">50×</button>
      </div>
      <button type="button" class="gold-btn full-btn" id="dmAddBtn"></button>
    `;

    const qtyInp = body.querySelector('#dmQty');
    const addBtn = body.querySelector('#dmAddBtn');
    const sync = () => {
      qty = Math.max(1, Math.min(999, Math.floor(Number(qtyInp.value) || 1)));
      qtyInp.value = qty;
      addBtn.textContent = t('add_to_cart', qty, money(qty * Number(p.price)));
    };
    body.querySelector('#dmDec').onclick = () => { qtyInp.value = Math.max(1, qty - 1); sync(); };
    body.querySelector('#dmInc').onclick = () => { qtyInp.value = Math.min(999, qty + 1); sync(); };
    qtyInp.oninput = sync;
    body.querySelectorAll('[data-qadd]').forEach(b => b.onclick = () => { qtyInp.value = Math.min(999, qty + Number(b.dataset.qadd)); sync(); });
    body.querySelectorAll('[data-qset]').forEach(b => b.onclick = () => { qtyInp.value = Number(b.dataset.qset); sync(); });
    addBtn.onclick = () => {
      setCartQty(pid, qty);
      haptic('medium');
      closeModal('dishModal');
      showToast(`${pName(p)} × ${qty}`);
    };
    sync();
    openModal('dishModal');
  }

  // =====================================================================
  // Onboarding / Profile Modal
  // =====================================================================
  function setSegAddrType(groupId, homeId, dormId, type) {
    document.querySelectorAll(`#${groupId} .seg-btn`).forEach(b => b.classList.toggle('active', b.dataset.type === type));
    document.getElementById(homeId).classList.toggle('hidden', type !== 'home');
    document.getElementById(dormId).classList.toggle('hidden', type !== 'dorm');
  }

  function openOnboarding(mandatory = false) {
    state.obMandatory = mandatory;
    const u = state.user || {};
    document.getElementById('obTitle').textContent = mandatory ? t('ob_title') : t('ob_edit_title');
    document.getElementById('obSub').textContent = mandatory ? t('ob_sub') : t('ob_edit_sub');
    document.getElementById('obSaveBtn').textContent = mandatory ? t('save_continue') : t('save');
    document.getElementById('obCancelBtn').classList.toggle('hidden', mandatory);

    document.getElementById('obFirstName').value = u.first_name || tg?.initDataUnsafe?.user?.first_name || '';
    document.getElementById('obLastName').value = u.last_name || tg?.initDataUnsafe?.user?.last_name || '';
    document.getElementById('obPhone').value = u.phone || '';
    state.obAddressType = u.address_type === 'dorm' ? 'dorm' : 'home';
    document.getElementById('obAddressText').value = u.address_text || '';
    document.getElementById('obDormName').value = u.dorm_name || '';
    document.getElementById('obRoomNumber').value = u.room_number || '';
    setSegAddrType('obAddrTypeGroup', 'obHomeFields', 'obDormFields', state.obAddressType);
    openModal('onboardingModal');
  }

  async function saveOnboarding(e) {
    e.preventDefault();
    if (!state.tgAuthed) {
      showToast(t('preview_msg'));
      return;
    }
    const payload = {
      first_name: document.getElementById('obFirstName').value.trim(),
      last_name: document.getElementById('obLastName').value.trim(),
      phone: document.getElementById('obPhone').value.trim(),
      address_type: state.obAddressType,
      address_text: document.getElementById('obAddressText').value.trim(),
      dorm_name: document.getElementById('obDormName').value.trim(),
      room_number: document.getElementById('obRoomNumber').value.trim(),
      lang: state.lang,
    };
    const btn = document.getElementById('obSaveBtn');
    btn.disabled = true;
    try {
      const res = await api('/api/profile', { method: 'POST', body: payload });
      state.user = res.user;
      closeModal('onboardingModal');
      renderProfile();
      showToast('✅ ' + t('save'));
    } catch (err) {
      showToast('⚠️ ' + err.message, 3200);
    } finally {
      btn.disabled = false;
    }
  }

  function renderProfile() {
    const card = document.getElementById('profileCard');
    const u = state.user;
    if (!u) {
      card.innerHTML = `<div class="empty-state">${escHtml(t('preview_msg'))}</div>`;
      return;
    }
    const addrLine = u.address_type === 'dorm'
      ? `🏢 ${u.dorm_name || '—'}, ${u.room_number || '—'}`
      : `🏠 ${u.address_text || '—'}`;
    card.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
        <img src="assets/logo.png" alt="Skif" style="width:52px;height:52px;border-radius:50%" />
        <div>
          <div style="font-size:17px;font-weight:800;color:var(--gold-bright)">${escHtml(`${u.first_name || ''} ${u.last_name || ''}`.trim() || 'Guest')}</div>
          <div style="font-size:12px;color:var(--text-dim)">${escHtml(t('tg_id'))}: <code>${escHtml(u.telegram_id)}</code></div>
        </div>
      </div>
      <div class="checkout-block" style="margin-bottom:12px">
        <div class="cb-preview">📞 ${escHtml(u.phone || '—')}</div>
        <div class="cb-preview" style="margin-top:6px">${escHtml(addrLine)}</div>
      </div>
      <button class="gold-btn full-btn" id="editProfileOpenBtn">${escHtml(t('edit_profile'))}</button>
    `;
    document.getElementById('editProfileOpenBtn').onclick = () => openOnboarding(false);
  }

  // =====================================================================
  // Cart & Checkout Modal
  // =====================================================================
  function renderCartModal() {
    const { rows, subtotal, delivery, total } = getCartStats();
    const list = document.getElementById('cartItemsList');
    if (!rows.length) {
      list.innerHTML = `<div class="empty-state">${escHtml(t('cart_empty'))}</div>`;
      document.getElementById('submitOrderBtn').disabled = true;
    } else {
      document.getElementById('submitOrderBtn').disabled = false;
      list.innerHTML = rows.map(({ p, qty, line }) => `
        <div class="cart-row">
          <img src="${escHtml(resolveImg(p.image_url))}" class="cart-thumb" onerror="this.src='images/default-dish.png'" />
          <div class="cart-info">
            <div class="cart-name">${escHtml(pName(p))}</div>
            <div class="cart-unit">${money(p.price)} × ${qty} = <b>${money(line)} BYN</b></div>
          </div>
          <div class="cart-qty-ctrl">
            <button type="button" data-cdec="${p.id}">−</button>
            <input type="number" min="0" max="999" value="${qty}" data-cinp="${p.id}" />
            <button type="button" data-cinc="${p.id}">+</button>
          </div>
        </div>
      `).join('');
      list.querySelectorAll('[data-cdec]').forEach(b => b.onclick = () => { adjustCart(Number(b.dataset.cdec), -1); renderCartModal(); });
      list.querySelectorAll('[data-cinc]').forEach(b => b.onclick = () => { adjustCart(Number(b.dataset.cinc), 1); renderCartModal(); });
      list.querySelectorAll('[data-cinp]').forEach(inp => {
        inp.onchange = () => { setCartQty(Number(inp.dataset.cinp), inp.value); renderCartModal(); };
      });
    }

    // Checkout Address preview + prefill editor
    const u = state.user || {};
    state.coAddressType = u.address_type === 'dorm' ? 'dorm' : 'home';
    document.getElementById('coAddressText').value = u.address_text || '';
    document.getElementById('coDormName').value = u.dorm_name || '';
    document.getElementById('coRoomNumber').value = u.room_number || '';
    document.getElementById('coPhone').value = u.phone || '';
    setSegAddrType('coAddrTypeGroup', 'coHomeFields', 'coDormFields', state.coAddressType);
    const addrText = u.address_type === 'dorm'
      ? `🏢 ${u.dorm_name || '—'}, ${u.room_number || '—'}`
      : `🏠 ${u.address_text || '—'}`;
    document.getElementById('checkoutAddrPreview').textContent = u.phone ? `${addrText} • ${u.phone}` : '—';

    // Payment methods with Copy IBAN/Card button
    const payList = document.getElementById('paymentMethodsList');
    if (!state.selectedPaymentId && state.payment_methods.length) state.selectedPaymentId = state.payment_methods[0].id;
    payList.innerHTML = state.payment_methods.map(pm => {
      const sel = Number(state.selectedPaymentId) === Number(pm.id);
      const accHtml = pm.account_number
        ? `<div class="pay-acc-row">
             <code>${escHtml(pm.account_number)}</code>
             <button type="button" class="ghost-btn-sm" data-copy="${escHtml(pm.account_number)}">${escHtml(t('copy'))}</button>
           </div>` : '';
      return `
        <div class="pay-card ${sel ? 'selected' : ''}" data-pay="${pm.id}">
          <div class="pay-top">
            <span>${escHtml(payLabel(pm))}</span>
            <span>${sel ? '●' : '○'}</span>
          </div>
          ${payNote(pm) ? `<div class="pay-note">${escHtml(payNote(pm))}</div>` : ''}
          ${accHtml}
        </div>`;
    }).join('');
    payList.querySelectorAll('[data-pay]').forEach(el => {
      el.onclick = e => {
        if (e.target.closest('[data-copy]')) return;
        state.selectedPaymentId = Number(el.dataset.pay);
        renderCartModal();
      };
    });
    payList.querySelectorAll('[data-copy]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        navigator.clipboard?.writeText(btn.dataset.copy).then(() => showToast(t('copied'))).catch(() => showToast(btn.dataset.copy));
      };
    });

    document.getElementById('coSubtotal').textContent = `${money(subtotal)} BYN`;
    document.getElementById('coDelivery').textContent = `${money(delivery)} BYN`;
    document.getElementById('coTotal').textContent = `${money(total)} BYN`;
  }

  async function submitOrder() {
    if (!state.tgAuthed) { showToast(t('preview_msg')); return; }
    if (state.user && !state.user.is_onboarded) {
      closeModal('cartModal'); openOnboarding(true); return;
    }
    const { rows } = getCartStats();
    if (!rows.length) return;

    const btn = document.getElementById('submitOrderBtn');
    const editing = !document.getElementById('checkoutAddrEditor').classList.contains('hidden');
    const payload = {
      items: rows.map(r => ({ product_id: r.p.id, qty: r.qty })),
      payment_method_id: state.selectedPaymentId,
      comment: document.getElementById('orderComment').value.trim(),
      lang: state.lang,
    };
    if (editing) {
      payload.address_type = state.coAddressType;
      payload.address_text = document.getElementById('coAddressText').value.trim();
      payload.dorm_name = document.getElementById('coDormName').value.trim();
      payload.room_number = document.getElementById('coRoomNumber').value.trim();
      payload.phone = document.getElementById('coPhone').value.trim();
      payload.save_address = document.getElementById('coSaveAddrCheck').checked;
    }

    btn.disabled = true;
    btn.textContent = t('submitting');
    try {
      const res = await api('/api/orders', { method: 'POST', body: payload });
      state.cart = {};
      saveCart();
      renderDishes();
      document.getElementById('orderComment').value = '';
      document.getElementById('checkoutAddrEditor').classList.add('hidden');
      closeModal('cartModal');
      document.getElementById('successOrderCode').textContent = `#${res.order.order_code}`;
      document.getElementById('successOrderMsg').textContent = t('order_success_msg');
      state.activeOrdersCount += 1;
      updateNavBadge();
      if (editing && payload.save_address) {
        const b = await api('/api/bootstrap');
        state.user = b.user;
        renderProfile();
      }
      openModal('successModal');
    } catch (err) {
      showToast('⚠️ ' + err.message, 3400);
    } finally {
      btn.disabled = false;
      btn.textContent = t('confirm_order');
    }
  }

  // =====================================================================
  // My Orders History + Status Timeline
  // =====================================================================
  async function loadMyOrders() {
    const list = document.getElementById('ordersList');
    if (!state.tgAuthed) {
      list.innerHTML = `<div class="empty-state">${escHtml(t('preview_msg'))}</div>`;
      return;
    }
    list.innerHTML = `<div class="skeleton-card" style="height:120px"></div>`;
    try {
      const res = await api('/api/my-orders');
      const orders = res.orders || [];
      state.activeOrdersCount = orders.filter(o => ['new','accepted','cooking','delivering'].includes(o.status)).length;
      updateNavBadge();
      if (!orders.length) {
        list.innerHTML = `<div class="empty-state">${escHtml(t('no_orders'))}</div>`;
        return;
      }
      const orderSteps = ['new','accepted','cooking','delivering','delivered'];
      list.innerHTML = orders.map(o => {
        const stepIdx = orderSteps.indexOf(o.status);
        const tl = o.status === 'cancelled' ? '' : `<div class="ord-timeline">${orderSteps.map((_, i) => `<div class="tl-step ${i <= stepIdx ? 'done' : ''}"></div>`).join('')}</div>`;
        const itemsTxt = (o.items || []).map(it =>
          `• ${escHtml(state.lang === 'tm' ? (it.name_tm || it.name_ru) : it.name_ru)} × ${it.qty} (${money(it.line_total)} BYN)`
        ).join('<br>');
        const stLabel = I18N[state.lang].status[o.status] || o.status;
        return `
          <div class="order-card">
            <div class="ord-head">
              <span class="ord-code">#${escHtml(o.order_code)}</span>
              <span class="status-pill status-${escHtml(o.status)}">${escHtml(stLabel)}</span>
            </div>
            ${tl}
            <div class="ord-items">${itemsTxt}</div>
            <div style="font-size:12px;color:var(--text-muted)">📍 ${escHtml(o.address_summary)} • 💳 ${escHtml(o.payment_label)}</div>
            <div class="ord-foot">
              <span style="color:var(--text-dim)">${escHtml(o.created_at)}</span>
              <strong style="color:var(--gold-bright)">${money(o.total)} BYN</strong>
            </div>
          </div>`;
      }).join('');
    } catch (err) {
      list.innerHTML = `<div class="empty-state">⚠️ ${escHtml(err.message)}</div>`;
    }
  }

  // =====================================================================
  // Admin Dashboard (Full CRUD + Analytics + Clear Samples + RBAC)
  // =====================================================================
  async function loadAdminDashboard() {
    if (!state.isAdmin) return;
    const content = document.getElementById('adminSubContent');
    content.innerHTML = `<div class="skeleton-card" style="height:120px"></div>`;
    try {
      state.adminData = await api('/api/admin/dashboard');
      const s = state.adminData.stats;
      document.getElementById('adminKpiGrid').innerHTML = `
        <div class="kpi-card"><div class="kpi-val">${s.active_orders}</div><div class="kpi-lbl">Активных</div></div>
        <div class="kpi-card"><div class="kpi-val">${money(s.today_revenue)}</div><div class="kpi-lbl">Сегодня BYN</div></div>
        <div class="kpi-card"><div class="kpi-val">${money(s.total_revenue)}</div><div class="kpi-lbl">Всего BYN</div></div>
        <div class="kpi-card"><div class="kpi-val">${s.customers}</div><div class="kpi-lbl">Клиентов</div></div>
      `;
      renderAdminSubTab();
    } catch (err) {
      content.innerHTML = `<div class="empty-state">⚠️ ${escHtml(err.message)}</div>`;
    }
  }

  function renderAdminSubTab() {
    document.querySelectorAll('#adminSubTabs .subtab-btn').forEach(b => b.classList.toggle('active', b.dataset.sub === state.adminSubTab));
    const el = document.getElementById('adminSubContent');
    const d = state.adminData;
    if (!d) return;

    if (state.adminSubTab === 'orders') {
      if (!d.orders.length) { el.innerHTML = `<div class="empty-state">Заказов пока нет.</div>`; return; }
      el.innerHTML = `<div class="admin-list">${d.orders.map(o => `
        <div class="order-card">
          <div class="ord-head">
            <span class="ord-code">#${escHtml(o.order_code)} — ${money(o.total)} BYN</span>
            <select class="status-select" data-ord-status="${o.id}">
              ${['new','accepted','cooking','delivering','delivered','cancelled'].map(st =>
                `<option value="${st}" ${o.status === st ? 'selected' : ''}>${I18N.ru.status[st]}</option>`
              ).join('')}
            </select>
          </div>
          <div style="font-size:12.5px;margin-bottom:6px">👤 <b>${escHtml(o.customer_name)}</b> • 📞 ${escHtml(o.customer_phone)}<br>📍 ${escHtml(o.address_summary)} • 💳 ${escHtml(o.payment_label)}</div>
          <div class="ord-items">${(o.items || []).map(it => `• ${escHtml(it.name_ru)} × ${it.qty} = ${money(it.line_total)}`).join('<br>')}</div>
          ${o.comment ? `<div style="font-size:12px;color:#fcd34d">💬 ${escHtml(o.comment)}</div>` : ''}
        </div>
      `).join('')}</div>`;
      el.querySelectorAll('[data-ord-status]').forEach(sel => {
        sel.onchange = async () => {
          try {
            await api(`/api/admin/orders/${sel.dataset.ordStatus}/status`, { method: 'POST', body: { status: sel.value } });
            showToast('✅ Статус обновлён + клиент уведомлён');
            loadAdminDashboard();
          } catch (err) { showToast('⚠️ ' + err.message); }
        };
      });
    }

    else if (state.adminSubTab === 'menu') {
      const sampCnt = d.stats.sample_products || 0;
      el.innerHTML = `
        <div class="admin-toolbar">
          <button class="gold-btn" id="admNewDishBtn" style="padding:9px 14px;font-size:13px">➕ Добавить блюдо</button>
          <button class="ghost-btn-sm" id="admAddCatBtn">📁 + Категория</button>
          ${sampCnt > 0 ? `<button class="danger-btn-sm" id="admClearSamplesBtn">🧹 Удалить примеры (${sampCnt})</button>` : ''}
        </div>
        <div class="admin-list">
          ${d.products.map(p => `
            <div class="admin-item-card">
              <img src="${escHtml(resolveImg(p.image_url))}" class="admin-thumb" onerror="this.src='images/default-dish.png'" />
              <div class="admin-item-meta">
                <div class="admin-item-title">${escHtml(p.name_ru)} ${p.is_sample ? '<span class="sample-tag">пример</span>' : ''}</div>
                <div class="admin-item-sub">${money(p.price)} BYN • ${p.is_available ? '🟢 В наличии' : '🔴 Скрыто'}</div>
              </div>
              <div class="admin-actions-col">
                <button class="ghost-btn-sm" data-ptog="${p.id}">${p.is_available ? 'Скрыть' : 'Показать'}</button>
                <button class="ghost-btn-sm" data-pedit="${p.id}">✏️</button>
                <button class="danger-btn-sm" data-pdel="${p.id}">🗑</button>
              </div>
            </div>
          `).join('') || '<div class="empty-state">Меню пустое.</div>'}
        </div>
      `;
      document.getElementById('admNewDishBtn').onclick = () => openAdminDishModal(null);
      document.getElementById('admAddCatBtn').onclick = async () => {
        const ru = prompt('Название категории (RU):');
        if (!ru) return;
        const tm = prompt('Ady (TM) — оставьте пустым, чтобы скопировать RU:') || ru;
        try {
          await api('/api/admin/categories', { method: 'POST', body: { name_ru: ru, name_tm: tm } });
          showToast('✅ Категория создана');
          await refreshCatalogAndAdmin();
        } catch (err) { showToast('⚠️ ' + err.message); }
      };
      const clr = document.getElementById('admClearSamplesBtn');
      if (clr) clr.onclick = async () => {
        if (!confirm(`Удалить все ${sampCnt} тестовых блюд? Ваши добавленные блюда останутся.`)) return;
        try {
          await api('/api/admin/products/clear-samples', { method: 'POST' });
          showToast('🧹 Примеры удалены');
          await refreshCatalogAndAdmin();
        } catch (err) { showToast('⚠️ ' + err.message); }
      };
      el.querySelectorAll('[data-ptog]').forEach(b => b.onclick = async () => {
        await api(`/api/admin/products/${b.dataset.ptog}/toggle`, { method: 'POST' });
        await refreshCatalogAndAdmin();
      });
      el.querySelectorAll('[data-pedit]').forEach(b => b.onclick = () => {
        const p = d.products.find(x => String(x.id) === b.dataset.pedit);
        if (p) openAdminDishModal(p);
      });
      el.querySelectorAll('[data-pdel]').forEach(b => b.onclick = async () => {
        if (!confirm('Удалить это блюдо?')) return;
        await api(`/api/admin/products/${b.dataset.pdel}`, { method: 'DELETE' });
        showToast('🗑 Удалено');
        await refreshCatalogAndAdmin();
      });
    }

    else if (state.adminSubTab === 'payments') {
      el.innerHTML = `
        <div class="glass-card" style="margin-bottom:12px">
          <form id="admPayForm" class="form-stack">
            <div style="font-weight:800;color:var(--gold-bright)">➕ Добавить карту / IBAN / счёт</div>
            <div class="form-row-2">
              <input class="input-dark" id="apLabelRu" required placeholder="Название (RU)" />
              <input class="input-dark" id="apLabelTm" placeholder="Ady (TM)" />
            </div>
            <input class="input-dark" id="apAccount" placeholder="BY00 XXXX ... или номер карты" />
            <input class="input-dark" id="apNote" placeholder="Комментарий клиенту" />
            <button type="submit" class="gold-btn">Добавить способ оплаты</button>
          </form>
        </div>
        <div class="admin-list">
          ${d.payment_methods.map(pm => `
            <div class="admin-item-card">
              <div class="admin-item-meta">
                <div class="admin-item-title">${escHtml(pm.label_ru)}</div>
                <div class="admin-item-sub">${pm.account_number ? `<code>${escHtml(pm.account_number)}</code>` : escHtml(pm.type)}</div>
              </div>
              <button class="danger-btn-sm" data-paydel="${pm.id}">🗑</button>
            </div>
          `).join('')}
        </div>
      `;
      document.getElementById('admPayForm').onsubmit = async e => {
        e.preventDefault();
        try {
          await api('/api/admin/payments', { method: 'POST', body: {
            type: 'iban',
            label_ru: document.getElementById('apLabelRu').value.trim(),
            label_tm: document.getElementById('apLabelTm').value.trim(),
            account_number: document.getElementById('apAccount').value.trim(),
            note_ru: document.getElementById('apNote').value.trim(),
          }});
          showToast('✅ Способ оплаты добавлен');
          await refreshCatalogAndAdmin();
        } catch (err) { showToast('⚠️ ' + err.message); }
      };
      el.querySelectorAll('[data-paydel]').forEach(b => b.onclick = async () => {
        if (!confirm('Удалить способ оплаты?')) return;
        await api(`/api/admin/payments/${b.dataset.paydel}`, { method: 'DELETE' });
        await refreshCatalogAndAdmin();
      });
    }

    else if (state.adminSubTab === 'admins') {
      el.innerHTML = `
        <div class="glass-card" style="margin-bottom:12px">
          <form id="admAddAdminForm" class="form-stack">
            <div style="font-weight:800;color:var(--gold-bright)">➕ Добавить админа по Telegram ID</div>
            <div class="form-row-2">
              <input class="input-dark" id="aaTid" required placeholder="123456789" inputmode="numeric" />
              <input class="input-dark" id="aaName" placeholder="Имя" />
            </div>
            <button type="submit" class="gold-btn">Назначить админом</button>
          </form>
        </div>
        <div class="admin-list">
          ${d.admins.map(a => `
            <div class="admin-item-card">
              <div class="admin-item-meta">
                <div class="admin-item-title">${a.role === 'owner' ? '👑' : '🛡'} ${escHtml(a.name || 'Admin')}</div>
                <div class="admin-item-sub">ID: <code>${escHtml(a.telegram_id)}</code> • ${escHtml(a.role)}</div>
              </div>
              ${a.role !== 'owner' ? `<button class="danger-btn-sm" data-admdel="${escHtml(a.telegram_id)}">Удалить</button>` : ''}
            </div>
          `).join('')}
        </div>
      `;
      document.getElementById('admAddAdminForm').onsubmit = async e => {
        e.preventDefault();
        try {
          await api('/api/admin/admins', { method: 'POST', body: {
            telegram_id: document.getElementById('aaTid').value.trim(),
            name: document.getElementById('aaName').value.trim() || 'Admin',
          }});
          showToast('✅ Админ добавлен');
          loadAdminDashboard();
        } catch (err) { showToast('⚠️ ' + err.message); }
      };
      el.querySelectorAll('[data-admdel]').forEach(b => b.onclick = async () => {
        if (!confirm('Удалить этого админа?')) return;
        await api(`/api/admin/admins/${b.dataset.admdel}`, { method: 'DELETE' });
        showToast('🗑 Админ удалён');
        loadAdminDashboard();
      });
    }

    else if (state.adminSubTab === 'settings') {
      const s = d.settings;
      el.innerHTML = `
        <div class="glass-card">
          <form id="admSettingsForm" class="form-stack">
            <label class="field"><span>Название кафе</span><input id="asName" value="${escHtml(s.cafe_name || 'Kafe Skif')}" /></label>
            <div class="form-row-2">
              <label class="field"><span>Доставка (BYN)</span><input type="number" step="0.5" min="0" id="asFee" value="${escHtml(s.delivery_fee || '10')}" /></label>
              <label class="field"><span>Мин. заказ (BYN)</span><input type="number" step="0.5" min="0" id="asMin" value="${escHtml(s.min_order || '0')}" /></label>
            </div>
            <div class="form-row-2">
              <label class="field"><span>Часы работы</span><input id="asHours" value="${escHtml(s.work_hours || '10:00 – 23:00')}" /></label>
              <label class="field"><span>Телефон</span><input id="asPhone" value="${escHtml(s.phone || '')}" /></label>
            </div>
            <label class="checkbox-row">
              <input type="checkbox" id="asOpen" ${s.cafe_open === '1' ? 'checked' : ''} />
              <span>Кафе открыто (принимать заказы)</span>
            </label>
            <button type="submit" class="gold-btn full-btn">Сохранить настройки</button>
          </form>
        </div>
      `;
      document.getElementById('admSettingsForm').onsubmit = async e => {
        e.preventDefault();
        try {
          await api('/api/admin/settings', { method: 'POST', body: {
            cafe_name: document.getElementById('asName').value.trim(),
            delivery_fee: document.getElementById('asFee').value.trim(),
            min_order: document.getElementById('asMin').value.trim(),
            work_hours: document.getElementById('asHours').value.trim(),
            phone: document.getElementById('asPhone').value.trim(),
            cafe_open: document.getElementById('asOpen').checked ? '1' : '0',
          }});
          showToast('✅ Настройки сохранены');
          await refreshCatalogAndAdmin();
        } catch (err) { showToast('⚠️ ' + err.message); }
      };
    }
  }

  async function refreshCatalogAndAdmin() {
    const b = await api('/api/bootstrap');
    state.settings = { ...state.settings, ...(b.settings || {}) };
    state.categories = b.categories || [];
    state.products = b.products || [];
    state.payment_methods = b.payment_methods || [];
    applyI18n();
    renderCategories();
    renderDishes();
    await loadAdminDashboard();
  }

  function openAdminDishModal(p = null) {
    document.getElementById('adminDishModalTitle').textContent = p ? 'Редактировать блюдо' : 'Добавить блюдо';
    const catSel = document.getElementById('adCategory');
    catSel.innerHTML = (state.adminData?.categories || state.categories).map(c =>
      `<option value="${c.id}">${escHtml(c.name_ru)}</option>`
    ).join('');
    document.getElementById('adId').value = p?.id || '';
    if (p?.category_id) catSel.value = p.category_id;
    document.getElementById('adNameRu').value = p?.name_ru || '';
    document.getElementById('adNameTm').value = p?.name_tm || '';
    document.getElementById('adPrice').value = p?.price ?? '';
    document.getElementById('adOldPrice').value = p?.old_price ?? '';
    document.getElementById('adWeight').value = p?.weight || '';
    document.getElementById('adCalories').value = p?.calories ?? '';
    document.getElementById('adPrepTime').value = p?.prep_time || '';
    document.getElementById('adBadge').value = p?.badge || '';
    document.getElementById('adDescRu').value = p?.description_ru || '';
    document.getElementById('adDescTm').value = p?.description_tm || '';
    document.getElementById('adIngRu').value = p?.ingredients_ru || '';
    document.getElementById('adIngTm').value = p?.ingredients_tm || '';
    document.getElementById('adImageUrl').value = p?.image_url || '';
    document.getElementById('adAvailable').checked = p ? p.is_available === 1 : true;
    const prev = document.getElementById('adImagePreview');
    if (p?.image_url) { prev.src = resolveImg(p.image_url); prev.classList.remove('hidden'); }
    else { prev.classList.add('hidden'); }
    openModal('adminDishModal');
  }

  function compressImageToDataUrl(file, maxW = 800, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const reader = new FileReader();
      reader.onload = ev => { img.src = ev.target.result; };
      reader.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width);
        const cv = document.createElement('canvas');
        cv.width = Math.round(img.width * scale);
        cv.height = Math.round(img.height * scale);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        resolve(cv.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function saveAdminDish(e) {
    e.preventDefault();
    const id = document.getElementById('adId').value;
    const body = {
      category_id: Number(document.getElementById('adCategory').value),
      name_ru: document.getElementById('adNameRu').value.trim(),
      name_tm: document.getElementById('adNameTm').value.trim(),
      price: Number(document.getElementById('adPrice').value),
      old_price: document.getElementById('adOldPrice').value.trim(),
      weight: document.getElementById('adWeight').value.trim(),
      calories: document.getElementById('adCalories').value.trim(),
      prep_time: document.getElementById('adPrepTime').value.trim(),
      badge: document.getElementById('adBadge').value,
      description_ru: document.getElementById('adDescRu').value.trim(),
      description_tm: document.getElementById('adDescTm').value.trim(),
      ingredients_ru: document.getElementById('adIngRu').value.trim(),
      ingredients_tm: document.getElementById('adIngTm').value.trim(),
      image_url: document.getElementById('adImageUrl').value.trim(),
      is_available: document.getElementById('adAvailable').checked ? 1 : 0,
    };
    try {
      if (id) await api(`/api/admin/products/${id}`, { method: 'PUT', body });
      else await api('/api/admin/products', { method: 'POST', body });
      closeModal('adminDishModal');
      showToast('✅ Блюдо сохранено');
      await refreshCatalogAndAdmin();
    } catch (err) {
      showToast('⚠️ ' + err.message, 3200);
    }
  }

  // =====================================================================
  // Modal & Tab Navigation Helpers
  // =====================================================================
  function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
  function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

  function switchTab(tab) {
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tab}`));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    updateFloatingCart();
    if (tab === 'orders') loadMyOrders();
    if (tab === 'admin') loadAdminDashboard();
    if (tab === 'profile') renderProfile();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // =====================================================================
  // Event Wiring
  // =====================================================================
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => switchLang(btn.dataset.lang));
  });
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => { haptic('light'); switchTab(btn.dataset.tab); });
  });
  document.getElementById('brandHomeBtn').onclick = () => switchTab('menu');
  document.getElementById('profileBtn').onclick = () => switchTab('profile');
  document.getElementById('floatingCartBtn').onclick = () => { renderCartModal(); openModal('cartModal'); };
  document.getElementById('submitOrderBtn').onclick = submitOrder;
  document.getElementById('refreshOrdersBtn').onclick = loadMyOrders;
  document.getElementById('adminRefreshBtn').onclick = loadAdminDashboard;
  document.getElementById('successCloseBtn').onclick = () => { closeModal('successModal'); switchTab('orders'); };
  document.getElementById('onboardingForm').onsubmit = saveOnboarding;
  document.getElementById('obCancelBtn').onclick = () => closeModal('onboardingModal');
  document.getElementById('adminDishForm').onsubmit = saveAdminDish;

  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });
  document.querySelectorAll('.modal-backdrop').forEach(bd => {
    bd.addEventListener('click', e => {
      if (e.target === bd && !(bd.id === 'onboardingModal' && state.obMandatory)) {
        closeModal(bd.id);
      }
    });
  });

  document.querySelectorAll('#obAddrTypeGroup .seg-btn').forEach(b => {
    b.onclick = () => { state.obAddressType = b.dataset.type; setSegAddrType('obAddrTypeGroup', 'obHomeFields', 'obDormFields', state.obAddressType); };
  });
  document.querySelectorAll('#coAddrTypeGroup .seg-btn').forEach(b => {
    b.onclick = () => { state.coAddressType = b.dataset.type; setSegAddrType('coAddrTypeGroup', 'coHomeFields', 'coDormFields', state.coAddressType); };
  });
  document.getElementById('toggleEditCheckoutAddrBtn').onclick = () => {
    document.getElementById('checkoutAddrEditor').classList.toggle('hidden');
  };

  document.querySelectorAll('#adminSubTabs .subtab-btn').forEach(b => {
    b.onclick = () => { state.adminSubTab = b.dataset.sub; renderAdminSubTab(); };
  });

  const searchInp = document.getElementById('searchInput');
  const clearBtn = document.getElementById('clearSearchBtn');
  searchInp.oninput = () => {
    state.searchQuery = searchInp.value;
    clearBtn.classList.toggle('hidden', !searchInp.value);
    renderDishes();
  };
  clearBtn.onclick = () => {
    searchInp.value = ''; state.searchQuery = ''; clearBtn.classList.add('hidden'); renderDishes();
  };

  document.getElementById('adImageFile').onchange = async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    document.getElementById('adImageHint').textContent = 'Сжатие...';
    try {
      const dataUrl = await compressImageToDataUrl(file, 800, 0.78);
      document.getElementById('adImageUrl').value = dataUrl;
      const prev = document.getElementById('adImagePreview');
      prev.src = dataUrl; prev.classList.remove('hidden');
      document.getElementById('adImageHint').textContent = `OK (~${Math.round(dataUrl.length / 1024)} KB)`;
    } catch {
      document.getElementById('adImageHint').textContent = 'Ошибка сжатия';
    }
  };
  document.getElementById('adImageUrl').oninput = e => {
    const prev = document.getElementById('adImagePreview');
    if (e.target.value.trim()) { prev.src = resolveImg(e.target.value.trim()); prev.classList.remove('hidden'); }
    else prev.classList.add('hidden');
  };

  bootstrap();
})();
