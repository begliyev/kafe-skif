// Kafe Skif - Telegram WebApp Frontend
// Bilingual: RU (default) / TM (switchable)
// Integrated with Cloudflare Worker + D1 API & hosted on GitHub Pages (*.github.io)

const tg = window.Telegram?.WebApp || null;
if (tg) {
  tg.ready();
  tg.expand();
  try {
    tg.setHeaderColor('#0c0a08');
    tg.setBackgroundColor('#0c0a08');
  } catch {}
}

const API_BASE = (window.APP_CONFIG?.API_BASE_URL || '').replace(/\/+$/, '');

const I18N = {
  ru: {
    open: '● Открыто',
    closed: '● Закрыто',
    hero_kicker: 'Восточная и европейская кухня',
    hero_title: 'Горячие блюда прямо к вашей двери',
    delivery_prefix: '🛵 Доставка',
    search_placeholder: 'Поиск блюд...',
    all_categories: 'Все',
    cart_title: 'Ваша корзина',
    clear: 'Очистить',
    cart_empty: 'Корзина пока пуста',
    cart_empty_sub: 'Добавьте вкусные блюда из меню',
    go_menu: 'Перейти в меню',
    delivery_details: 'Данные доставки',
    edit: 'Изменить',
    payment_method: 'Способ оплаты',
    comment_title: 'Комментарий к заказу',
    comment_placeholder: 'Без лука, позвонить у подъезда...',
    subtotal: 'Блюда',
    delivery_fee: 'Доставка',
    total: 'Итого к оплате',
    place_order: 'Оформить заказ',
    orders_title: 'Мои заказы',
    profile_title: 'Мой профиль',
    first_name: 'Имя *',
    last_name: 'Фамилия *',
    phone: 'Телефон *',
    address_type: 'Где вы проживаете?',
    type_home: 'Квартира / Дом',
    type_dorm: 'Общежитие',
    home_address: 'Полный адрес *',
    home_address_ph: 'ул. Примерная, д. 10, кв. 25',
    dorm_address: 'Адрес общежития *',
    dorm_address_ph: 'Общежитие №1, пр-т Независимости...',
    dorm_room: 'Номер комнаты *',
    save_profile: 'Сохранить данные',
    nav_menu: 'Меню',
    nav_cart: 'Корзина',
    nav_orders: 'Заказы',
    nav_profile: 'Профиль',
    onb_title: 'Добро пожаловать в Kafe Skif!',
    onb_sub: 'Заполните данные один раз для быстрой доставки',
    onb_save: 'Сохранить и открыть меню',
    add_to_cart: 'В корзину',
    ingredients: 'Состав',
    badge_hit: 'Хит',
    badge_new: 'Новинка',
    badge_spicy: 'Острое',
    room: 'Комната',
    dorm: 'Общежитие',
    no_orders: 'У вас пока нет заказов',
    saved_ok: 'Данные сохранены ✅',
    order_sent: 'Заказ отправлен администраторам! 🎉',
    fill_profile_first: 'Сначала заполните данные доставки',
    status: {
      new: '🆕 Новый',
      confirmed: '✅ Принят',
      cooking: '👨‍🍳 Готовится',
      delivering: '🛵 В пути',
      completed: '🎉 Доставлен',
      cancelled: '❌ Отменён',
    },
  },
  tm: {
    open: '● Açyk',
    closed: '● Ýapyk',
    hero_kicker: 'Gündogar we Ýewropa aşhanasy',
    hero_title: 'Gyzgyn naharlar göni gapyňyza',
    delivery_prefix: '🛵 Eltip bermek',
    search_placeholder: 'Nahar gözle...',
    all_categories: 'Hemmesi',
    cart_title: 'Sebediňiz',
    clear: 'Arassala',
    cart_empty: 'Sebet häzirlikçe boş',
    cart_empty_sub: 'Menýudan tagamly naharlary saýlaň',
    go_menu: 'Menýua geç',
    delivery_details: 'Eltip bermek maglumatlary',
    edit: 'Üýtget',
    payment_method: 'Töleg görnüşi',
    comment_title: 'Sargyt üçin bellik',
    comment_placeholder: 'Sogansyz, jaň ediň...',
    subtotal: 'Naharlar',
    delivery_fee: 'Eltip bermek',
    total: 'Jemi töleg',
    place_order: 'Sargyt et',
    orders_title: 'Sargytlarym',
    profile_title: 'Profilim',
    first_name: 'Adyňyz *',
    last_name: 'Familiýaňyz *',
    phone: 'Telefon belgisi *',
    address_type: 'Nirede ýaşaýarsyňyz?',
    type_home: 'Kwartira / Öý',
    type_dorm: 'Obşejitiýa',
    home_address: 'Doly salgyňyz *',
    home_address_ph: 'Köçe, jaý, kwartira...',
    dorm_address: 'Obşejitiýa salgysy *',
    dorm_address_ph: 'Obşejitiýa №1, köçe...',
    dorm_room: 'Otag belgisi *',
    save_profile: 'Maglumatlary ýatda sakla',
    nav_menu: 'Menýu',
    nav_cart: 'Sebet',
    nav_orders: 'Sargytlar',
    nav_profile: 'Profil',
    onb_title: 'Kafe Skif-e hoş geldiňiz!',
    onb_sub: 'Çalt eltip bermek üçin maglumatlary bir gezek dolduryň',
    onb_save: 'Ýatda sakla we menýuny aç',
    add_to_cart: 'Sebede goş',
    ingredients: 'Düzümi',
    badge_hit: 'Hit',
    badge_new: 'Täze',
    badge_spicy: 'Ajy',
    room: 'Otag',
    dorm: 'Obşejitiýa',
    no_orders: 'Häzirlikçe sargydyňyz ýok',
    saved_ok: 'Maglumatlar ýatda saklandy ✅',
    order_sent: 'Sargyt adminlere ugradyldy! 🎉',
    fill_profile_first: 'Ilki bilen eltip bermek maglumatlaryny dolduryň',
    status: {
      new: '🆕 Täze',
      confirmed: '✅ Kabul edildi',
      cooking: '👨‍🍳 Taýýarlanýar',
      delivering: '🛵 Ýolda',
      completed: '🎉 Gowşuryldy',
      cancelled: '❌ Ýatyryldy',
    },
  },
};

const state = {
  lang: localStorage.getItem('skif_lang') || 'ru',
  user: getTelegramUser(),
  customer: JSON.parse(localStorage.getItem('skif_customer') || 'null'),
  isAdmin: false,
  settings: { delivery_fee: '10', currency: 'BYN', work_hours: '10:00 - 23:00', is_open: '1' },
  categories: [],
  items: [],
  paymentMethods: [],
  selectedCategory: 'all',
  searchQuery: '',
  cart: JSON.parse(localStorage.getItem('skif_cart') || '{}'),
  selectedPaymentId: null,
  profAddrType: 'home',
  onbAddrType: 'home',
};

function getTelegramUser() {
  if (tg?.initDataUnsafe?.user) return tg.initDataUnsafe.user;
  let localId = Number(localStorage.getItem('skif_guest_id') || 0);
  if (!localId) {
    localId = Math.floor(100000000 + Math.random() * 899999999);
    localStorage.setItem('skif_guest_id', String(localId));
  }
  return { id: localId, first_name: '', last_name: '', username: '' };
}

function t(key) {
  return I18N[state.lang]?.[key] ?? I18N.ru[key] ?? key;
}

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

function getHeaders(extra = {}) {
  const h = { 'Content-Type': 'application/json', ...extra };
  if (tg?.initData) h['X-Telegram-Init-Data'] = tg.initData;
  if (state.user?.id) h['X-Admin-Id'] = String(state.user.id);
  return h;
}

async function apiFetch(path, opts = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...opts,
    headers: getHeaders(opts.headers || {}),
  });
  const data = await res.json().catch(() => ({ ok: false }));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

function applyLanguage() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.setAttribute('placeholder', t(key));
  });
  document.querySelector('.lang-ru')?.classList.toggle('active', state.lang === 'ru');
  document.querySelector('.lang-tm')?.classList.toggle('active', state.lang === 'tm');

  const isOpen = String(state.settings.is_open) !== '0';
  const badge = document.getElementById('statusBadge');
  badge.textContent = isOpen ? t('open') : t('closed');
  badge.className = `status-pill ${isOpen ? 'open' : 'closed'}`;

  const fee = Number(state.settings.delivery_fee ?? 10);
  const cur = state.settings.currency || 'BYN';
  document.getElementById('heroDelivery').textContent = `${t('delivery_prefix')}: ${fee} ${cur}`;
  document.getElementById('heroHours').textContent = `⏰ ${state.settings.work_hours || '10:00 - 23:00'}`;

  renderCategories();
  renderMenu();
  renderCart();
}

function switchTab(tabName) {
  document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
  document.getElementById(`tab-${tabName}`)?.classList.add('active');
  document.querySelector(`.nav-btn[data-tab="${tabName}"]`)?.classList.add('active');
  if (tabName === 'cart') renderCart();
  if (tabName === 'orders') loadMyOrders();
  if (tabName === 'profile') fillProfileForm();
  if (tabName === 'admin' && state.isAdmin) loadAdminData();
}

function renderCategories() {
  const bar = document.getElementById('categoryBar');
  const chips = [{ id: 'all', name: t('all_categories'), icon: '✨' }].concat(
    state.categories.map((c) => ({
      id: String(c.id),
      name: state.lang === 'tm' ? c.name_tm : c.name_ru,
      icon: c.icon || '🍽️',
    }))
  );
  bar.innerHTML = chips.map((c) => `
    <button type="button" class="cat-chip ${String(state.selectedCategory) === c.id ? 'active' : ''}" data-cat="${c.id}">
      ${c.icon} ${c.name}
    </button>
  `).join('');
  bar.querySelectorAll('.cat-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedCategory = btn.dataset.cat;
      renderCategories();
      renderMenu();
    });
  });
}

function getBadgeLabel(badge) {
  if (badge === 'hit') return t('badge_hit');
  if (badge === 'new') return t('badge_new');
  if (badge === 'spicy') return t('badge_spicy');
  return '';
}

function getCategoryEmoji(catId) {
  const c = state.categories.find((x) => Number(x.id) === Number(catId));
  return c?.icon || '🍽️';
}

function renderMenu() {
  const grid = document.getElementById('menuGrid');
  const q = state.searchQuery.trim().toLowerCase();
  const cur = state.settings.currency || 'BYN';

  const filtered = state.items.filter((it) => {
    if (state.selectedCategory !== 'all' && String(it.category_id) !== String(state.selectedCategory)) return false;
    if (q) {
      const text = `${it.name_ru} ${it.name_tm} ${it.description_ru} ${it.description_tm}`.toLowerCase();
      if (!text.includes(q)) return false;
    }
    return true;
  });

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><div class="empty-icon">🍽️</div><p>—</p></div>`;
    return;
  }

  grid.innerHTML = filtered.map((it) => {
    const title = state.lang === 'tm' ? it.name_tm : it.name_ru;
    const qty = state.cart[it.id] || 0;
    const badgeHtml = it.badge ? `<span class="dish-badge ${it.badge}">${getBadgeLabel(it.badge)}</span>` : '';
    const mediaHtml = it.image_url
      ? `<img src="${it.image_url}" alt="${title}" loading="lazy" />`
      : `<div class="dish-emoji">${getCategoryEmoji(it.category_id)}</div>`;
    const oldHtml = it.old_price ? `<span class="price-old">${Number(it.old_price).toFixed(2)}</span>` : '';

    return `
      <article class="dish-card ${it.is_available ? '' : 'unavailable'}">
        <div class="dish-media" data-open-dish="${it.id}">
          ${mediaHtml}
          ${badgeHtml}
        </div>
        <div class="dish-body">
          <h3 class="dish-title" data-open-dish="${it.id}">${title}</h3>
          <div class="dish-meta">${it.weight || ''} ${it.prep_time ? `• ${it.prep_time}` : ''}</div>
          <div class="dish-foot">
            <div class="price-box">
              ${oldHtml}
              <span class="price-now">${Number(it.price).toFixed(2)} ${cur}</span>
            </div>
            ${it.is_available ? (
              qty > 0
                ? `<div class="qty-mini">
                     <button type="button" data-dec="${it.id}">−</button>
                     <span>${qty}</span>
                     <button type="button" data-inc="${it.id}">+</button>
                   </div>`
                : `<button type="button" class="add-btn" data-inc="${it.id}">+</button>`
            ) : `<span style="font-size:11px;color:var(--danger);">—</span>`}
          </div>
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('[data-inc]').forEach((b) => b.addEventListener('click', () => updateCart(Number(b.dataset.inc), 1)));
  grid.querySelectorAll('[data-dec]').forEach((b) => b.addEventListener('click', () => updateCart(Number(b.dataset.dec), -1)));
  grid.querySelectorAll('[data-open-dish]').forEach((el) => el.addEventListener('click', () => openDishModal(Number(el.dataset.openDish))));
}

function updateCart(itemId, delta) {
  const next = (state.cart[itemId] || 0) + delta;
  if (next <= 0) delete state.cart[itemId];
  else state.cart[itemId] = Math.min(500, next);
  saveCart();
  renderMenu();
  renderCart();
}

function setCartExact(itemId, qty) {
  const n = Math.floor(Number(qty));
  if (!n || n <= 0) delete state.cart[itemId];
  else state.cart[itemId] = Math.min(500, n);
  saveCart();
  renderMenu();
  renderCart();
}

function saveCart() {
  localStorage.setItem('skif_cart', JSON.stringify(state.cart));
  const totalCount = Object.values(state.cart).reduce((a, b) => a + b, 0);
  const badge = document.getElementById('cartBadge');
  badge.textContent = String(totalCount);
  badge.classList.toggle('hidden', totalCount === 0);
}

function renderCart() {
  const entries = Object.entries(state.cart).map(([id, qty]) => {
    const item = state.items.find((x) => Number(x.id) === Number(id));
    return item ? { item, qty } : null;
  }).filter(Boolean);

  const emptyEl = document.getElementById('cartEmpty');
  const filledEl = document.getElementById('cartFilled');
  if (!entries.length) {
    emptyEl.classList.remove('hidden');
    filledEl.classList.add('hidden');
    return;
  }
  emptyEl.classList.add('hidden');
  filledEl.classList.remove('hidden');

  const cur = state.settings.currency || 'BYN';
  let subtotal = 0;
  const listEl = document.getElementById('cartItems');
  listEl.innerHTML = entries.map(({ item, qty }) => {
    const lineTotal = Number(item.price) * qty;
    subtotal += lineTotal;
    const title = state.lang === 'tm' ? item.name_tm : item.name_ru;
    return `
      <div class="cart-item">
        <div class="cart-item-info">
          <h4>${title}</h4>
          <span>${lineTotal.toFixed(2)} ${cur} (${Number(item.price).toFixed(2)} × ${qty})</span>
        </div>
        <div class="qty-mini">
          <button type="button" data-cdec="${item.id}">−</button>
          <input type="number" min="1" max="500" class="cart-qty-input" data-cinput="${item.id}" value="${qty}" />
          <button type="button" data-cinc="${item.id}">+</button>
        </div>
      </div>
    `;
  }).join('');

  listEl.querySelectorAll('[data-cinc]').forEach((b) => b.addEventListener('click', () => updateCart(Number(b.dataset.cinc), 1)));
  listEl.querySelectorAll('[data-cdec]').forEach((b) => b.addEventListener('click', () => updateCart(Number(b.dataset.cdec), -1)));
  listEl.querySelectorAll('[data-cinput]').forEach((inp) => inp.addEventListener('change', () => setCartExact(Number(inp.dataset.cinput), inp.value)));

  // Address summary
  const addrBox = document.getElementById('checkoutAddressSummary');
  if (state.customer) {
    const c = state.customer;
    const addrLine = c.address_type === 'dorm'
      ? `🏢 ${t('dorm')}: ${c.dorm_address || c.address}, ${t('room')} ${c.dorm_room}`
      : `📍 ${c.address}`;
    addrBox.innerHTML = `<div><b>${c.first_name} ${c.last_name}</b> • ${c.phone}</div><div>${addrLine}</div>`;
  } else {
    addrBox.innerHTML = `<span style="color:var(--danger);">${t('fill_profile_first')}</span>`;
  }

  // Payment methods
  const payBox = document.getElementById('paymentMethodsList');
  if (!state.selectedPaymentId && state.paymentMethods.length) {
    state.selectedPaymentId = state.paymentMethods[0].id;
  }
  payBox.innerHTML = state.paymentMethods.map((pm) => {
    const title = state.lang === 'tm' ? pm.title_tm : pm.title_ru;
    const selected = Number(state.selectedPaymentId) === Number(pm.id);
    const accHtml = pm.account_number ? `<code>${pm.account_number} ${pm.holder_name ? '• ' + pm.holder_name : ''}</code>` : '';
    return `
      <div class="payment-option ${selected ? 'selected' : ''}" data-pay-id="${pm.id}">
        <input type="radio" name="payment" ${selected ? 'checked' : ''} />
        <div>
          <strong>${title}</strong>
          ${pm.bank_name ? `<div style="font-size:11px;color:var(--muted);">${pm.bank_name}</div>` : ''}
          ${accHtml}
        </div>
      </div>
    `;
  }).join('');
  payBox.querySelectorAll('.payment-option').forEach((el) => {
    el.addEventListener('click', () => {
      state.selectedPaymentId = Number(el.dataset.payId);
      renderCart();
    });
  });

  const fee = Number(state.settings.delivery_fee ?? 10);
  document.getElementById('subtotalVal').textContent = `${subtotal.toFixed(2)} ${cur}`;
  document.getElementById('deliveryFeeVal').textContent = `${fee.toFixed(2)} ${cur}`;
  document.getElementById('grandTotalVal').textContent = `${(subtotal + fee).toFixed(2)} ${cur}`;
}

function openDishModal(id) {
  const it = state.items.find((x) => Number(x.id) === id);
  if (!it) return;
  const cur = state.settings.currency || 'BYN';
  const title = state.lang === 'tm' ? it.name_tm : it.name_ru;
  const desc = state.lang === 'tm' ? it.description_tm : it.description_ru;
  const ing = state.lang === 'tm' ? it.ingredients_tm : it.ingredients_ru;
  const media = it.image_url
    ? `<img src="${it.image_url}" alt="${title}" />`
    : `<div style="font-size:74px;">${getCategoryEmoji(it.category_id)}</div>`;

  document.getElementById('dishModalBody').innerHTML = `
    <div class="dish-modal-img">${media}</div>
    <h2 style="margin:0 0 6px;font-family:'Playfair Display',serif;">${title}</h2>
    <div style="font-size:13px;color:var(--muted);margin-bottom:10px;">
      ${it.weight || ''} ${it.calories ? `• ${it.calories} ккал` : ''} ${it.prep_time ? `• ⏱ ${it.prep_time}` : ''}
    </div>
    ${desc ? `<p style="font-size:14px;line-height:1.5;margin:0 0 10px;">${desc}</p>` : ''}
    ${ing ? `<div style="font-size:12px;color:var(--muted);margin-bottom:14px;"><b>${t('ingredients')}:</b> ${ing}</div>` : ''}
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
      <strong style="font-size:20px;color:var(--gold-light);">${Number(it.price).toFixed(2)} ${cur}</strong>
      <button id="modalAddBtn" class="primary-btn" type="button" ${it.is_available ? '' : 'disabled'}>${t('add_to_cart')}</button>
    </div>
  `;
  document.getElementById('dishModal').classList.remove('hidden');
  document.getElementById('modalAddBtn')?.addEventListener('click', () => {
    updateCart(it.id, 1);
    document.getElementById('dishModal').classList.add('hidden');
    toast(`+1 ${title}`);
  });
}

function setupSegmented(groupId, homeId, dormId, onChange) {
  const grp = document.getElementById(groupId);
  const home = document.getElementById(homeId);
  const dorm = document.getElementById(dormId);
  grp.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      grp.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const type = btn.dataset.addrType;
      home.classList.toggle('hidden', type !== 'home');
      dorm.classList.toggle('hidden', type !== 'dorm');
      onChange(type);
    });
  });
}

function fillProfileForm() {
  if (!state.customer) return;
  const c = state.customer;
  document.getElementById('profFirstName').value = c.first_name || '';
  document.getElementById('profLastName').value = c.last_name || '';
  document.getElementById('profPhone').value = c.phone || '';
  document.getElementById('profAddress').value = c.address || '';
  document.getElementById('profDormAddress').value = c.dorm_address || '';
  document.getElementById('profDormRoom').value = c.dorm_room || '';
  state.profAddrType = c.address_type === 'dorm' ? 'dorm' : 'home';
  document.querySelector(`#profAddrTypeGroup .seg-btn[data-addr-type="${state.profAddrType}"]`)?.click();
}

async function saveCustomerProfile(payload) {
  localStorage.setItem('skif_customer', JSON.stringify({ ...payload, telegram_id: state.user.id }));
  state.customer = { ...payload, telegram_id: state.user.id };
  try {
    const res = await apiFetch('/api/profile', {
      method: 'POST',
      body: JSON.stringify({ ...payload, telegram_id: state.user.id, language: state.lang }),
    });
    if (res.customer) {
      state.customer = res.customer;
      localStorage.setItem('skif_customer', JSON.stringify(res.customer));
    }
  } catch (e) {
    console.warn('Profile sync warning:', e.message);
  }
}

async function loadMyOrders() {
  const box = document.getElementById('myOrdersList');
  const cur = state.settings.currency || 'BYN';
  try {
    const res = await apiFetch(`/api/my-orders?customer_id=${state.user.id}`);
    const orders = res.orders || [];
    if (!orders.length) {
      box.innerHTML = `<div class="empty-state"><div class="empty-icon">📦</div><p>${t('no_orders')}</p></div>`;
      return;
    }
    box.innerHTML = orders.map((o) => `
      <div class="order-card">
        <div class="order-head">
          <strong>#${o.order_code}</strong>
          <span class="status-chip">${t('status')[o.status] || o.status}</span>
        </div>
        <div style="font-size:13px;color:var(--muted);margin-bottom:4px;">${o.delivery_address}${o.dorm_room ? `, ${t('room')} ${o.dorm_room}` : ''}</div>
        <div style="font-size:14px;color:var(--gold-light);font-weight:700;">${Number(o.total).toFixed(2)} ${cur}</div>
      </div>
    `).join('');
  } catch {
    box.innerHTML = `<div class="empty-state"><p>${t('no_orders')}</p></div>`;
  }
}

// ---------------- ADMIN FUNCTIONS ----------------
async function loadAdminData() {
  try {
    const [ordRes, payRes, admRes] = await Promise.all([
      apiFetch('/api/admin/orders'),
      apiFetch('/api/admin/payments'),
      apiFetch('/api/admin/admins'),
    ]);
    renderAdminOrders(ordRes.orders || []);
    renderAdminMenu();
    renderAdminPayments(payRes.payment_methods || []);
    renderAdminUsers(admRes.admins || []);
    document.getElementById('setDeliveryFee').value = state.settings.delivery_fee || '10';
    document.getElementById('setWorkHours').value = state.settings.work_hours || '10:00 - 23:00';
    document.getElementById('setPhone').value = state.settings.cafe_phone || '';
    document.getElementById('setIsOpen').value = String(state.settings.is_open ?? '1');
  } catch (e) {
    toast('Admin API: ' + e.message);
  }
}

function renderAdminOrders(orders) {
  const box = document.getElementById('adminOrdersList');
  const cur = state.settings.currency || 'BYN';
  if (!orders.length) {
    box.innerHTML = `<div class="empty-state"><p>Заказов пока нет</p></div>`;
    return;
  }
  box.innerHTML = orders.map((o) => `
    <div class="order-card">
      <div class="order-head">
        <strong>#${o.order_code} • ${o.customer_name}</strong>
        <span class="status-chip">${I18N.ru.status[o.status] || o.status}</span>
      </div>
      <div style="font-size:12px;color:var(--muted);">📞 ${o.customer_phone} • 🆔 ${o.customer_id}</div>
      <div style="font-size:12px;margin:4px 0;">📍 ${o.address_type === 'dorm' ? `Общ: ${o.dorm_address}, ком. ${o.dorm_room}` : o.delivery_address}</div>
      <div style="font-size:12px;color:var(--gold-light);margin-bottom:6px;">
        ${(o.items || []).map((it) => `${it.name_ru} ×${it.quantity}`).join(', ')} — <b>${Number(o.total).toFixed(2)} ${cur}</b>
      </div>
      <div class="row-actions">
        <button class="ghost-btn" data-ord-st="${o.id}:confirmed">✅ Принять</button>
        <button class="ghost-btn" data-ord-st="${o.id}:cooking">👨‍🍳 Готовится</button>
        <button class="ghost-btn" data-ord-st="${o.id}:delivering">🛵 В пути</button>
        <button class="ghost-btn" data-ord-st="${o.id}:completed">🎉 Готов</button>
      </div>
    </div>
  `).join('');
  box.querySelectorAll('[data-ord-st]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const [id, status] = btn.dataset.ordSt.split(':');
      await apiFetch(`/api/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      toast('Статус обновлён');
      loadAdminData();
    });
  });
}

function renderAdminMenu() {
  const catSel = document.getElementById('admCategory');
  catSel.innerHTML = state.categories.map((c) => `<option value="${c.id}">${c.icon} ${c.name_ru}</option>`).join('');
  const box = document.getElementById('adminMenuList');
  box.innerHTML = state.items.map((it) => `
    <div class="admin-row-card">
      <div class="order-head">
        <strong>${it.name_ru}</strong>
        <span style="color:var(--gold-light);font-weight:700;">${Number(it.price).toFixed(2)} BYN</span>
      </div>
      <div style="font-size:12px;color:var(--muted);">${it.name_tm} • ${it.is_available ? 'В наличии' : 'Скрыто'}</div>
      <div class="row-actions">
        <button class="ghost-btn" data-edit-item="${it.id}">✏️ Редактировать</button>
        <button class="ghost-btn" data-toggle-item="${it.id}">${it.is_available ? '👁 Скрыть' : '👁 Показать'}</button>
        <button class="ghost-btn danger" data-del-item="${it.id}">🗑 Удалить</button>
      </div>
    </div>
  `).join('');

  box.querySelectorAll('[data-edit-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const it = state.items.find((x) => Number(x.id) === Number(btn.dataset.editItem));
      if (!it) return;
      document.getElementById('admItemId').value = it.id;
      document.getElementById('admNameRu').value = it.name_ru || '';
      document.getElementById('admNameTm').value = it.name_tm || '';
      document.getElementById('admPrice').value = it.price;
      document.getElementById('admOldPrice').value = it.old_price || '';
      document.getElementById('admCategory').value = it.category_id || 1;
      document.getElementById('admBadge').value = it.badge || '';
      document.getElementById('admWeight').value = it.weight || '';
      document.getElementById('admCalories').value = it.calories || '';
      document.getElementById('admPrepTime').value = it.prep_time || '';
      document.getElementById('admDescRu').value = it.description_ru || '';
      document.getElementById('admDescTm').value = it.description_tm || '';
      document.getElementById('admIngRu').value = it.ingredients_ru || '';
      document.getElementById('admIngTm').value = it.ingredients_tm || '';
      document.getElementById('admImgUrl').value = it.image_url || '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  box.querySelectorAll('[data-toggle-item]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const it = state.items.find((x) => Number(x.id) === Number(btn.dataset.toggleItem));
      if (!it) return;
      await apiFetch(`/api/admin/menu/${it.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ is_available: !it.is_available }),
      });
      await bootstrap();
      renderAdminMenu();
    });
  });

  box.querySelectorAll('[data-del-item]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('Удалить это блюдо?')) return;
      await apiFetch(`/api/admin/menu/${btn.dataset.delItem}`, { method: 'DELETE' });
      await bootstrap();
      renderAdminMenu();
      toast('Блюдо удалено');
    });
  });
}

function renderAdminPayments(list) {
  const box = document.getElementById('adminPayList');
  box.innerHTML = list.map((pm) => `
    <div class="admin-row-card">
      <div class="order-head">
        <strong>${pm.title_ru} (${pm.type.toUpperCase()})</strong>
        <button class="ghost-btn danger" data-del-pay="${pm.id}">🗑</button>
      </div>
      <div style="font-size:12px;color:var(--gold-light);">${pm.account_number || '—'} ${pm.holder_name ? `• ${pm.holder_name}` : ''}</div>
    </div>
  `).join('');
  box.querySelectorAll('[data-del-pay]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await apiFetch(`/api/admin/payments/${btn.dataset.delPay}`, { method: 'DELETE' });
      await bootstrap();
      loadAdminData();
    });
  });
}

function renderAdminUsers(admins) {
  const box = document.getElementById('adminUsersList');
  box.innerHTML = admins.map((a) => `
    <div class="admin-row-card">
      <div class="order-head">
        <strong>${a.full_name || 'Admin'} (${a.role})</strong>
        ${a.role !== 'owner' ? `<button class="ghost-btn danger" data-del-adm="${a.telegram_id}">🗑</button>` : ''}
      </div>
      <div style="font-size:12px;color:var(--muted);">Telegram ID: <code>${a.telegram_id}</code></div>
    </div>
  `).join('');
  box.querySelectorAll('[data-del-adm]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await apiFetch(`/api/admin/admins/${btn.dataset.delAdm}`, { method: 'DELETE' });
      loadAdminData();
    });
  });
}

async function bootstrap() {
  try {
    const res = await apiFetch(`/api/bootstrap?user_id=${state.user.id}`);
    state.settings = res.settings || state.settings;
    state.categories = res.categories || [];
    state.items = res.items || [];
    state.paymentMethods = res.payment_methods || [];
    state.isAdmin = Boolean(res.is_admin);
    if (res.customer) {
      state.customer = res.customer;
      localStorage.setItem('skif_customer', JSON.stringify(res.customer));
    }
    document.getElementById('adminNavBtn').classList.toggle('hidden', !state.isAdmin);
  } catch (e) {
    console.warn('Bootstrap error (check API_BASE_URL):', e.message);
  }
  applyLanguage();
  saveCart();

  // Mandatory onboarding if profile not filled
  if (!state.customer || !state.customer.first_name || !state.customer.phone) {
    document.getElementById('onbFirstName').value = state.user.first_name || '';
    document.getElementById('onbLastName').value = state.user.last_name || '';
    document.getElementById('onboardingModal').classList.remove('hidden');
  }
}

function initEvents() {
  document.getElementById('langToggle').addEventListener('click', () => {
    state.lang = state.lang === 'ru' ? 'tm' : 'ru';
    localStorage.setItem('skif_lang', state.lang);
    applyLanguage();
  });

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  document.querySelectorAll('[data-go-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.goTab));
  });

  document.getElementById('searchInput').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderMenu();
  });

  document.getElementById('clearCartBtn').addEventListener('click', () => {
    state.cart = {};
    saveCart();
    renderMenu();
    renderCart();
  });

  document.getElementById('editAddressInCartBtn').addEventListener('click', () => switchTab('profile'));
  document.getElementById('refreshOrdersBtn').addEventListener('click', loadMyOrders);

  setupSegmented('profAddrTypeGroup', 'profHomeFields', 'profDormFields', (v) => state.profAddrType = v);
  setupSegmented('onbAddrTypeGroup', 'onbHomeFields', 'onbDormFields', (v) => state.onbAddrType = v);

  document.getElementById('onboardingForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      first_name: document.getElementById('onbFirstName').value.trim(),
      last_name: document.getElementById('onbLastName').value.trim(),
      phone: document.getElementById('onbPhone').value.trim(),
      address_type: state.onbAddrType,
      address: document.getElementById('onbAddress').value.trim(),
      dorm_address: document.getElementById('onbDormAddress').value.trim(),
      dorm_room: document.getElementById('onbDormRoom').value.trim(),
    };
    if (payload.address_type === 'dorm' && (!payload.dorm_address || !payload.dorm_room)) {
      return toast(t('dorm_address'));
    }
    if (payload.address_type === 'home' && !payload.address) {
      return toast(t('home_address'));
    }
    await saveCustomerProfile(payload);
    document.getElementById('onboardingModal').classList.add('hidden');
    toast(t('saved_ok'));
    renderCart();
  });

  document.getElementById('profileForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      first_name: document.getElementById('profFirstName').value.trim(),
      last_name: document.getElementById('profLastName').value.trim(),
      phone: document.getElementById('profPhone').value.trim(),
      address_type: state.profAddrType,
      address: document.getElementById('profAddress').value.trim(),
      dorm_address: document.getElementById('profDormAddress').value.trim(),
      dorm_room: document.getElementById('profDormRoom').value.trim(),
    };
    await saveCustomerProfile(payload);
    toast(t('saved_ok'));
    renderCart();
  });

  document.getElementById('placeOrderBtn').addEventListener('click', async () => {
    if (!state.customer) {
      document.getElementById('onboardingModal').classList.remove('hidden');
      return;
    }
    const items = Object.entries(state.cart).map(([id, quantity]) => ({ id: Number(id), quantity }));
    if (!items.length) return;
    const btn = document.getElementById('placeOrderBtn');
    btn.disabled = true;
    try {
      await apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customer_id: state.user.id,
          customer_name: `${state.customer.first_name} ${state.customer.last_name}`.trim(),
          customer_phone: state.customer.phone,
          address_type: state.customer.address_type,
          delivery_address: state.customer.address,
          dorm_address: state.customer.dorm_address,
          dorm_room: state.customer.dorm_room,
          payment_method_id: state.selectedPaymentId,
          comment: document.getElementById('orderComment').value.trim(),
          language: state.lang,
          items,
        }),
      });
      state.cart = {};
      saveCart();
      document.getElementById('orderComment').value = '';
      toast(t('order_sent'));
      switchTab('orders');
    } catch (e) {
      toast('Ошибка: ' + e.message);
    } finally {
      btn.disabled = false;
    }
  });

  // Modal closes
  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', () => document.getElementById(el.dataset.closeModal).classList.add('hidden'));
  });

  // Admin subtabs
  document.querySelectorAll('.subtab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.subtab').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.admin-pane').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`admin-pane-${btn.dataset.adminPane}`).classList.add('active');
    });
  });

  document.getElementById('admMenuResetBtn').addEventListener('click', () => {
    document.getElementById('adminMenuForm').reset();
    document.getElementById('admItemId').value = '';
  });

  document.getElementById('adminMenuForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('admItemId').value;
    const body = {
      name_ru: document.getElementById('admNameRu').value.trim(),
      name_tm: document.getElementById('admNameTm').value.trim(),
      price: Number(document.getElementById('admPrice').value),
      old_price: document.getElementById('admOldPrice').value ? Number(document.getElementById('admOldPrice').value) : null,
      category_id: Number(document.getElementById('admCategory').value),
      badge: document.getElementById('admBadge').value,
      weight: document.getElementById('admWeight').value.trim(),
      calories: Number(document.getElementById('admCalories').value || 0),
      prep_time: document.getElementById('admPrepTime').value.trim(),
      description_ru: document.getElementById('admDescRu').value.trim(),
      description_tm: document.getElementById('admDescTm').value.trim(),
      ingredients_ru: document.getElementById('admIngRu').value.trim(),
      ingredients_tm: document.getElementById('admIngTm').value.trim(),
      image_url: document.getElementById('admImgUrl').value.trim(),
    };
    if (id) {
      await apiFetch(`/api/admin/menu/${id}`, { method: 'PUT', body: JSON.stringify(body) });
    } else {
      await apiFetch('/api/admin/menu', { method: 'POST', body: JSON.stringify(body) });
    }
    document.getElementById('adminMenuForm').reset();
    document.getElementById('admItemId').value = '';
    await bootstrap();
    renderAdminMenu();
    toast('Блюдо сохранено ✅');
  });

  document.getElementById('adminPayForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    await apiFetch('/api/admin/payments', {
      method: 'POST',
      body: JSON.stringify({
        type: document.getElementById('payType').value,
        bank_name: document.getElementById('payBank').value.trim(),
        title_ru: document.getElementById('payTitleRu').value.trim(),
        title_tm: document.getElementById('payTitleTm').value.trim(),
        account_number: document.getElementById('payAccount').value.trim(),
        holder_name: document.getElementById('payHolder').value.trim(),
      }),
    });
    document.getElementById('adminPayForm').reset();
    await bootstrap();
    loadAdminData();
    toast('Оплата добавлена ✅');
  });

  document.getElementById('adminAddForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    await apiFetch('/api/admin/admins', {
      method: 'POST',
      body: JSON.stringify({
        telegram_id: Number(document.getElementById('newAdminId').value),
        full_name: document.getElementById('newAdminName').value.trim(),
      }),
    });
    document.getElementById('adminAddForm').reset();
    loadAdminData();
    toast('Администратор добавлен ✅');
  });

  document.getElementById('adminSettingsForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    await apiFetch('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({
        delivery_fee: document.getElementById('setDeliveryFee').value,
        work_hours: document.getElementById('setWorkHours').value,
        cafe_phone: document.getElementById('setPhone').value,
        is_open: document.getElementById('setIsOpen').value,
      }),
    });
    await bootstrap();
    toast('Настройки сохранены ✅');
  });
}

initEvents();
bootstrap();
