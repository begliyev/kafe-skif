window.SkifAdmin = (() => {
  let subTab = 'dash';
  let dashData = null;
  let ordersData = [];
  let orderFilter = 'all';
  let adminsData = [];
  let paymentsData = [];
  let promosData = [];
  let settingsData = null;
  let menuSearch = '';

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const fmt = (n, curr = 'BYN') => `${Number(n || 0).toFixed(2)} ${curr}`;

  async function render(ctx) {
    const el = document.getElementById('view-admin');
    if (!el) return;
    const t = ctx.t;
    const tabs = [
      ['dash', '📊', t('admin_tab_dash')],
      ['orders', '🧾', t('admin_tab_orders')],
      ['menu', '🍽', t('admin_tab_menu')],
      ['admins', '👑', t('admin_tab_admins')],
      ['pay', '💳', t('admin_tab_pay')],
      ['settings', '⚙️', t('admin_tab_settings')],
    ];

    const navHtml = `<div class="chips-row" style="margin-bottom:14px">
      ${tabs.map(([k, ico, lbl]) => `<button type="button" class="chip ${subTab === k ? 'active' : ''}" data-atab="${k}">${ico} ${esc(lbl)}</button>`).join('')}
    </div>`;

    let bodyHtml = `<div class="empty-state">⏳</div>`;
    el.innerHTML = navHtml + bodyHtml;
    el.querySelectorAll('[data-atab]').forEach((b) => {
      b.onclick = () => { subTab = b.dataset.atab; render(ctx); };
    });

    try {
      if (subTab === 'dash') bodyHtml = await renderDash(ctx);
      else if (subTab === 'orders') bodyHtml = await renderOrders(ctx);
      else if (subTab === 'menu') bodyHtml = renderMenu(ctx);
      else if (subTab === 'admins') bodyHtml = await renderAdmins(ctx);
      else if (subTab === 'pay') bodyHtml = await renderPayments(ctx);
      else if (subTab === 'settings') bodyHtml = await renderSettings(ctx);
    } catch (err) {
      bodyHtml = `<div class="card" style="color:#fda4af">⚠️ ${esc(err.message)}</div>`;
    }

    el.innerHTML = navHtml + bodyHtml;
    el.querySelectorAll('[data-atab]').forEach((b) => {
      b.onclick = () => { subTab = b.dataset.atab; render(ctx); };
    });
    bindEvents(el, ctx);
  }

  async function renderDash(ctx) {
    const t = ctx.t;
    const curr = ctx.state.settings.currency || 'BYN';
    if (window.SkifApi.isLive) {
      dashData = await window.SkifApi.get('/api/admin/dashboard');
    } else {
      dashData = {
        stats: { total_orders: 48, total_revenue: 1420.5, avg_check: 29.6, today_orders: 7, today_revenue: 248.0, active_orders: 2, users_count: 112, menu_total: ctx.state.menu.length, menu_available: ctx.state.menu.filter(m => m.is_available).length },
        top_dishes: ctx.state.menu.slice(0, 4),
        chart_7d: [
          { label: 'Пн', revenue: 165 }, { label: 'Вт', revenue: 210 }, { label: 'Ср', revenue: 185 },
          { label: 'Чт', revenue: 240 }, { label: 'Пт', revenue: 312 }, { label: 'Сб', revenue: 380 }, { label: 'Вс', revenue: 248 },
        ],
        cafe_open: ctx.state.settings.cafe_open,
      };
    }
    const s = dashData.stats;
    const maxRev = Math.max(10, ...(dashData.chart_7d || []).map(x => Number(x.revenue || 0)));
    const bars = (dashData.chart_7d || []).map((d) => {
      const pct = Math.max(6, Math.round((Number(d.revenue || 0) / maxRev) * 100));
      return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:5px">
        <div style="font-size:10px;color:var(--gold-1);font-weight:700">${Math.round(d.revenue)}</div>
        <div style="width:100%;height:110px;display:flex;align-items:flex-end;justify-content:center">
          <div style="width:72%;height:${pct}%;border-radius:8px 8px 3px 3px;background:var(--gold-grad);box-shadow:0 4px 12px rgba(212,175,55,.22)"></div>
        </div>
        <div style="font-size:10px;color:var(--text-dim)">${esc(d.label)}</div>
      </div>`;
    }).join('');

    return `
      <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:12px">
        <div>
          <div style="font-weight:800;font-size:15px;color:var(--gold-1)">${esc(t('adm_cafe_status'))}</div>
          <div style="font-size:12px;color:var(--text-muted)">${dashData.cafe_open ? '🟢 ' + esc(t('open')) : '🔴 ' + esc(t('closed'))}</div>
        </div>
        <button type="button" class="switch ${dashData.cafe_open ? 'on' : ''}" id="adm-toggle-cafe" aria-label="Toggle Cafe"></button>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-lbl">${esc(t('adm_today_rev'))}</div><div class="kpi-val tabular">${fmt(s.today_revenue, curr)}</div></div>
        <div class="kpi-card"><div class="kpi-lbl">${esc(t('adm_total_rev'))}</div><div class="kpi-val tabular">${fmt(s.total_revenue, curr)}</div></div>
        <div class="kpi-card"><div class="kpi-lbl">${esc(t('adm_active_ord'))}</div><div class="kpi-val tabular">${s.active_orders}</div></div>
        <div class="kpi-card"><div class="kpi-lbl">${esc(t('adm_avg_check'))}</div><div class="kpi-val tabular">${fmt(s.avg_check, curr)}</div></div>
        <div class="kpi-card"><div class="kpi-lbl">${esc(t('adm_clients'))}</div><div class="kpi-val tabular">${s.users_count}</div></div>
        <div class="kpi-card"><div class="kpi-lbl">${esc(t('adm_dishes'))}</div><div class="kpi-val tabular">${s.menu_available}/${s.menu_total}</div></div>
      </div>
      <div class="card">
        <div class="card-title">📈 ${esc(t('adm_chart_title'))} (${esc(curr)})</div>
        <div style="display:flex;gap:6px;align-items:flex-end;padding-top:8px">${bars}</div>
      </div>
      <div class="card">
        <div class="card-title">🏆 ${esc(t('adm_top_dishes'))}</div>
        ${(dashData.top_dishes || []).map((d, i) => `
          <div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.06)">
            <span>${i + 1}. <b>${esc(ctx.lang === 'tk' ? (d.name_tk || d.name_ru) : d.name_ru)}</b></span>
            <span class="tabular" style="color:var(--gold-1)">${Number(d.order_count || 0)}×</span>
          </div>`).join('')}
      </div>
    `;
  }

  async function renderOrders(ctx) {
    const t = ctx.t;
    const curr = ctx.state.settings.currency || 'BYN';
    if (window.SkifApi.isLive) {
      const res = await window.SkifApi.get(`/api/admin/orders?status=${encodeURIComponent(orderFilter)}`);
      ordersData = res.orders || [];
    } else {
      ordersData = [];
    }
    const filters = ['all', 'new', 'confirmed', 'cooking', 'delivering', 'completed', 'cancelled'];
    const flHtml = `<div class="chips-row">${filters.map((f) => `<button type="button" class="chip chip-sm ${orderFilter === f ? 'active' : ''}" data-ofilter="${f}">${f === 'all' ? 'Все' : esc(t('status_' + f))}</button>`).join('')}</div>`;
    if (!ordersData.length) {
      return flHtml + `<div class="empty-state"><div class="empty-ico">🧾</div><div>${window.SkifApi.isLive ? 'Нет заказов в этой категории.' : 'Подключите API_BASE_URL для живого списка заказов.'}</div></div>`;
    }
    return flHtml + ordersData.map((o) => {
      const addr = o.address_type === 'dorm'
        ? `🎓 ${o.dorm_name ? o.dorm_name + ', ' : ''}${o.dorm_address || o.delivery_address} • Комн. ${o.dorm_room}`
        : `🏠 ${o.delivery_address}`;
      const itemsList = (o.items || []).map(i => `<div><b>${i.qty}×</b> ${esc(i.name_ru)}${i.variant_name ? ` (${esc(i.variant_name)})` : ''} — ${fmt(i.line_total, curr)}</div>`).join('');
      return `<div class="card">
        <div class="card-title">
          <span>#${esc(o.order_number)}</span>
          <span class="status-badge st-${esc(o.status)}">${esc(t('status_' + o.status))}</span>
        </div>
        <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px">
          <div>👤 <b>${esc(o.customer_name)}</b> (ID: <code>${o.user_id}</code>)</div>
          <div>📞 <a href="tel:${esc(o.customer_phone)}">${esc(o.customer_phone)}</a></div>
          <div>${esc(addr)}</div>
          <div>💳 ${esc(o.payment_label)} • <b style="color:${o.payment_status === 'paid' ? '#86efac' : '#fde68a'}">${esc(t('pay_' + o.payment_status))}</b></div>
          ${o.comment ? `<div>💬 ${esc(o.comment)}</div>` : ''}
        </div>
        <div style="background:rgba(0,0,0,.28);border-radius:11px;padding:9px 11px;font-size:12.5px;margin-bottom:8px">${itemsList}</div>
        <div style="display:flex;justify-content:space-between;font-weight:800;color:var(--gold-1);margin-bottom:10px">
          <span>Доставка: ${fmt(o.delivery_fee, curr)}</span>
          <span>ИТОГО: ${fmt(o.total, curr)}</span>
        </div>
        ${o.receipt_url ? `<a href="${esc(o.receipt_url)}" target="_blank" class="btn-outline-gold" style="margin-bottom:8px;width:100%">📎 Открыть чек оплаты</a>` : ''}
        <div style="display:flex;flex-wrap:wrap;gap:6px">
          ${o.status === 'new' ? `<button type="button" class="btn-ok" data-ord-act="${o.id}:confirmed">✅ Принять</button>` : ''}
          ${['new', 'confirmed'].includes(o.status) ? `<button type="button" class="btn-outline-gold" data-ord-act="${o.id}:cooking">👨‍🍳 Готовится</button>` : ''}
          ${['confirmed', 'cooking'].includes(o.status) ? `<button type="button" class="btn-outline-gold" data-ord-act="${o.id}:delivering">🛵 В пути</button>` : ''}
          ${o.status !== 'completed' && o.status !== 'cancelled' ? `<button type="button" class="btn-ok" data-ord-act="${o.id}:completed">🏁 Доставлен</button>` : ''}
          ${o.payment_status !== 'paid' && o.status !== 'cancelled' ? `<button type="button" class="btn-outline-gold" data-pay-act="${o.id}:paid">💚 Оплачено</button>` : ''}
          ${o.status !== 'cancelled' && o.status !== 'completed' ? `<button type="button" class="btn-danger" data-ord-act="${o.id}:cancelled">❌ Отменить</button>` : ''}
        </div>
      </div>`;
    }).join('');
  }

  function renderMenu(ctx) {
    const t = ctx.t;
    const curr = ctx.state.settings.currency || 'BYN';
    const q = menuSearch.toLowerCase();
    const list = ctx.state.menu.filter(m => !q || (m.name_ru + ' ' + m.name_tk).toLowerCase().includes(q));
    return `
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">
        <button type="button" class="btn-gold" style="flex:1;min-width:160px;padding:11px" id="adm-add-dish-btn">➕ ${esc(t('adm_add_dish'))}</button>
        <button type="button" class="btn-outline-gold" id="adm-cats-btn">📂 ${esc(t('adm_add_cat'))}</button>
        <button type="button" class="btn-danger" id="adm-del-samples-btn">🗑 ${esc(t('adm_del_samples'))}</button>
      </div>
      <div class="search-wrap"><span class="search-icon">🔍</span><input id="adm-menu-search" value="${esc(menuSearch)}" placeholder="${esc(t('search_placeholder'))}" /></div>
      ${list.map((m) => `
        <div class="card" style="display:flex;gap:11px;align-items:center;padding:11px">
          <img src="${esc(m.image_url || 'assets/logo-512.png')}" alt="" style="width:58px;height:58px;border-radius:12px;object-fit:cover;flex-shrink:0" onerror="this.src='assets/logo-512.png'" />
          <div style="flex:1;min-width:0">
            <div style="font-weight:700;font-size:13.5px;display:flex;gap:5px;align-items:center;flex-wrap:wrap">
              <span>#${m.id} ${esc(m.name_ru)}</span>
              ${m.is_sample ? `<span class="badge badge-sample">${esc(t('badge_sample'))}</span>` : ''}
            </div>
            <div style="font-size:12px;color:var(--gold-1);font-weight:700;margin:2px 0">
              ${fmt(m.price, curr)} ${m.old_price ? `<span style="color:var(--text-dim);text-decoration:line-through;font-weight:400">${fmt(m.old_price, curr)}</span>` : ''}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">
              <button type="button" class="btn-ghost" style="padding:5px 9px;font-size:11.5px" data-quick-price="${m.id}">💰 ${esc(t('adm_quick_price'))}</button>
              <button type="button" class="btn-outline-gold" style="padding:5px 9px;font-size:11.5px" data-edit-dish="${m.id}">✏️ ${esc(t('adm_edit'))}</button>
              <button type="button" class="${m.is_available ? 'btn-ok' : 'btn-danger'}" style="padding:5px 9px;font-size:11.5px" data-toggle-avail="${m.id}:${m.is_available ? 0 : 1}">${m.is_available ? '🟢 В наличии' : '⛔ Стоп'}</button>
              <button type="button" class="btn-danger" style="padding:5px 9px;font-size:11.5px" data-del-dish="${m.id}">🗑</button>
            </div>
          </div>
        </div>
      `).join('')}
    `;
  }

  async function renderAdmins(ctx) {
    const t = ctx.t;
    if (window.SkifApi.isLive) {
      const res = await window.SkifApi.get('/api/admin/admins');
      adminsData = res.admins || [];
    } else {
      adminsData = [{ telegram_id: 123456789, full_name: 'Владелец SKIF (демо)', role: 'superadmin' }];
    }
    return `
      <div class="card">
        <div class="card-title">➕ ${esc(t('adm_add_admin'))}</div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">${esc(t('adm_tg_id'))}</label><input id="new-adm-id" class="input" type="number" placeholder="123456789" /></div>
          <div class="form-group"><label class="form-label">${esc(t('adm_name'))}</label><input id="new-adm-name" class="input" placeholder="Имя" /></div>
        </div>
        <div class="form-group">
          <label class="form-label">${esc(t('adm_role'))}</label>
          <select id="new-adm-role" class="select">
            <option value="admin">Admin (может добавлять других админов)</option>
            <option value="kitchen">Кухня</option>
            <option value="courier">Курьер</option>
          </select>
        </div>
        <button type="button" class="btn-gold" id="adm-save-new-admin">👑 Добавить администратора</button>
      </div>
      ${adminsData.map((a) => `
        <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:10px">
          <div>
            <div style="font-weight:700">${esc(a.full_name || 'Админ')} <span class="badge badge-halal">${esc(a.role)}</span></div>
            <div style="font-size:12px;color:var(--text-muted)">Telegram ID: <code>${a.telegram_id}</code></div>
          </div>
          ${a.role === 'superadmin' ? '' : `<button type="button" class="btn-danger" data-del-admin="${a.telegram_id}">🗑</button>`}
        </div>
      `).join('')}
    `;
  }

  async function renderPayments(ctx) {
    const t = ctx.t;
    if (window.SkifApi.isLive) {
      const res = await window.SkifApi.get('/api/admin/payments');
      paymentsData = res.payment_methods || [];
    } else {
      paymentsData = ctx.state.payment_methods || [];
    }
    return `
      <button type="button" class="btn-gold" style="margin-bottom:12px" id="adm-add-pm-btn">➕ ${esc(t('adm_add_payment'))}</button>
      ${paymentsData.map((pm) => `
        <div class="card">
          <div class="card-title">
            <span>${pm.type === 'card' ? '💳' : pm.type === 'iban' ? '🏦' : '💵'} ${esc(pm.label_ru)}</span>
            <span class="badge ${pm.is_active ? 'badge-new' : 'badge-stop'}">${pm.is_active ? 'ВКЛ' : 'ВЫКЛ'}</span>
          </div>
          <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:10px">
            ${pm.bank_name ? `<div>Банк: ${esc(pm.bank_name)}</div>` : ''}
            ${pm.card_number ? `<div>Карта: <code>${esc(pm.card_number)}</code></div>` : ''}
            ${pm.iban ? `<div>IBAN: <code>${esc(pm.iban)}</code></div>` : ''}
            ${pm.holder_name ? `<div>Получатель: ${esc(pm.holder_name)}</div>` : ''}
          </div>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn-outline-gold" data-edit-pm="${pm.id}">✏️ ${esc(t('adm_edit'))}</button>
            <button type="button" class="btn-danger" data-del-pm="${pm.id}">🗑 ${esc(t('adm_delete'))}</button>
          </div>
        </div>
      `).join('')}
    `;
  }

  async function renderSettings(ctx) {
    const t = ctx.t;
    if (window.SkifApi.isLive) {
      const sRes = await window.SkifApi.get('/api/admin/settings');
      settingsData = sRes.settings || ctx.state.settings;
      const pRes = await window.SkifApi.get('/api/admin/promos');
      promosData = pRes.promos || [];
    } else {
      settingsData = ctx.state.settings;
      promosData = [];
    }
    const s = settingsData;
    return `
      <div class="card">
        <div class="card-title">⚙️ Основные настройки SKIF</div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">${esc(t('adm_settings_delivery'))}</label><input id="set-del-fee" class="input" type="number" step="0.5" value="${esc(s.delivery_fee_byn)}" /></div>
          <div class="form-group"><label class="form-label">${esc(t('adm_settings_free_del'))}</label><input id="set-free-del" class="input" type="number" step="1" value="${esc(s.free_delivery_from_byn || 0)}" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">${esc(t('adm_settings_min_ord'))}</label><input id="set-min-ord" class="input" type="number" step="0.5" value="${esc(s.min_order_byn || 0)}" /></div>
          <div class="form-group"><label class="form-label">${esc(t('adm_settings_cashback'))}</label><input id="set-cashback" class="input" type="number" step="0.5" value="${esc(s.cashback_percent || 0)}" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">${esc(t('adm_settings_hours'))}</label><input id="set-hours" class="input" value="${esc(s.working_hours || '')}" /></div>
          <div class="form-group"><label class="form-label">${esc(t('adm_settings_phone'))}</label><input id="set-phone" class="input" value="${esc(s.cafe_phone || '')}" /></div>
        </div>
        <div class="form-group"><label class="form-label">${esc(t('adm_settings_addr_ru'))}</label><input id="set-addr-ru" class="input" value="${esc(s.cafe_address_ru || '')}" /></div>
        <div class="form-group"><label class="form-label">${esc(t('adm_settings_addr_tk'))}</label><input id="set-addr-tk" class="input" value="${esc(s.cafe_address_tk || '')}" /></div>
        <button type="button" class="btn-gold" id="adm-save-settings">💾 ${esc(t('adm_save'))}</button>
      </div>

      <div class="card">
        <div class="card-title">🏷 ${esc(t('adm_promos'))}</div>
        <div class="form-row-3">
          <input id="pr-code" class="input" placeholder="SKIF10" />
          <select id="pr-type" class="select">
            <option value="percent">%</option>
            <option value="fixed">BYN</option>
            <option value="free_delivery">Free Del</option>
          </select>
          <input id="pr-val" class="input" type="number" placeholder="10" />
        </div>
        <button type="button" class="btn-outline-gold" style="width:100%;margin-top:8px" id="adm-add-promo">➕ ${esc(t('adm_add_promo'))}</button>
        <div style="margin-top:10px">
          ${promosData.map(p => `<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.06)">
            <span><b>${esc(p.code)}</b> • ${p.discount_type === 'percent' ? p.value + '%' : p.discount_type === 'free_delivery' ? 'Free Delivery' : p.value + ' BYN'} (${p.used_count}×)</span>
            <button type="button" class="btn-danger" style="padding:4px 8px" data-del-promo="${p.id}">🗑</button>
          </div>`).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-title">📢 ${esc(t('adm_broadcast'))}</div>
        <div class="form-group"><textarea id="bc-text" class="textarea" placeholder="Сегодня скидка 15% на всю шаурму!"></textarea></div>
        <div class="form-row">
          <select id="bc-lang" class="select">
            <option value="all">Все клиенты (RU + TM)</option>
            <option value="ru">Только Русский</option>
            <option value="tk">Только Türkmençe</option>
          </select>
          <button type="button" class="btn-gold" id="adm-send-bc">📨 ${esc(t('adm_send_broadcast'))}</button>
        </div>
      </div>
    `;
  }

  function bindEvents(el, ctx) {
    const toggleCafe = el.querySelector('#adm-toggle-cafe');
    if (toggleCafe) toggleCafe.onclick = async () => {
      if (!window.SkifApi.isLive) return ctx.toast('Демо-режим');
      const next = !dashData.cafe_open;
      await window.SkifApi.put('/api/admin/settings', { cafe_open: next });
      ctx.state.settings.cafe_open = next;
      ctx.updateHeader();
      render(ctx);
    };

    el.querySelectorAll('[data-ofilter]').forEach(b => { b.onclick = () => { orderFilter = b.dataset.ofilter; render(ctx); }; });
    el.querySelectorAll('[data-ord-act]').forEach(b => {
      b.onclick = async () => {
        const [id, st] = b.dataset.ordAct.split(':');
        await window.SkifApi.patch(`/api/admin/orders/${id}`, { status: st });
        ctx.toast('✅ Статус обновлён');
        render(ctx);
      };
    });
    el.querySelectorAll('[data-pay-act]').forEach(b => {
      b.onclick = async () => {
        const [id, ps] = b.dataset.payAct.split(':');
        await window.SkifApi.patch(`/api/admin/orders/${id}`, { payment_status: ps });
        ctx.toast('💚 Оплата подтверждена');
        render(ctx);
      };
    });

    const mSearch = el.querySelector('#adm-menu-search');
    if (mSearch) mSearch.oninput = (e) => { menuSearch = e.target.value; render(ctx); };

    const addDishBtn = el.querySelector('#adm-add-dish-btn');
    if (addDishBtn) addDishBtn.onclick = () => openDishEditor(ctx, null);

    const catsBtn = el.querySelector('#adm-cats-btn');
    if (catsBtn) catsBtn.onclick = () => openCategoriesModal(ctx);

    const delSamplesBtn = el.querySelector('#adm-del-samples-btn');
    if (delSamplesBtn) delSamplesBtn.onclick = async () => {
      if (!confirm(ctx.t('adm_confirm_del_samples'))) return;
      if (window.SkifApi.isLive) {
        await window.SkifApi.post('/api/admin/menu/delete-samples', {});
        await ctx.reload();
      } else {
        ctx.state.menu = ctx.state.menu.filter(m => !m.is_sample);
      }
      ctx.toast('🗑 Примеры удалены');
      render(ctx);
    };

    el.querySelectorAll('[data-edit-dish]').forEach(b => {
      b.onclick = () => {
        const dish = ctx.state.menu.find(m => Number(m.id) === Number(b.dataset.editDish));
        if (dish) openDishEditor(ctx, dish);
      };
    });
    el.querySelectorAll('[data-quick-price]').forEach(b => {
      b.onclick = async () => {
        const id = Number(b.dataset.quickPrice);
        const dish = ctx.state.menu.find(m => Number(m.id) === id);
        const val = prompt(`Новая цена для «${dish?.name_ru}» (BYN):`, dish?.price ?? '');
        if (val === null) return;
        const p = Number(String(val).replace(',', '.'));
        if (!Number.isFinite(p) || p < 0) return;
        if (window.SkifApi.isLive) {
          await window.SkifApi.patch(`/api/admin/menu/${id}`, { price: p });
          await ctx.reload();
        } else { dish.price = p; }
        ctx.toast('✅ Цена обновлена');
        render(ctx);
      };
    });
    el.querySelectorAll('[data-toggle-avail]').forEach(b => {
      b.onclick = async () => {
        const [id, av] = b.dataset.toggleAvail.split(':').map(Number);
        if (window.SkifApi.isLive) {
          await window.SkifApi.patch(`/api/admin/menu/${id}`, { is_available: av === 1 });
          await ctx.reload();
        } else {
          const d = ctx.state.menu.find(m => Number(m.id) === id);
          if (d) d.is_available = av === 1;
        }
        render(ctx);
      };
    });
    el.querySelectorAll('[data-del-dish]').forEach(b => {
      b.onclick = async () => {
        const id = Number(b.dataset.delDish);
        if (!confirm('Удалить это блюдо?')) return;
        if (window.SkifApi.isLive) {
          await window.SkifApi.del(`/api/admin/menu/${id}`);
          await ctx.reload();
        } else {
          ctx.state.menu = ctx.state.menu.filter(m => Number(m.id) !== id);
        }
        ctx.toast('🗑 Удалено');
        render(ctx);
      };
    });

    const saveAdmBtn = el.querySelector('#adm-save-new-admin');
    if (saveAdmBtn) saveAdmBtn.onclick = async () => {
      const tgId = Number(el.querySelector('#new-adm-id').value);
      const name = el.querySelector('#new-adm-name').value.trim();
      const role = el.querySelector('#new-adm-role').value;
      if (!tgId) return ctx.toast('Введите Telegram ID', true);
      if (!window.SkifApi.isLive) return ctx.toast('Демо-режим');
      await window.SkifApi.post('/api/admin/admins', { telegram_id: tgId, full_name: name, role });
      ctx.toast('👑 Администратор добавлен!');
      render(ctx);
    };
    el.querySelectorAll('[data-del-admin]').forEach(b => {
      b.onclick = async () => {
        if (!confirm('Удалить администратора?')) return;
        await window.SkifApi.del(`/api/admin/admins/${b.dataset.delAdmin}`);
        render(ctx);
      };
    });

    const addPmBtn = el.querySelector('#adm-add-pm-btn');
    if (addPmBtn) addPmBtn.onclick = () => openPaymentEditor(ctx, null);
    el.querySelectorAll('[data-edit-pm]').forEach(b => {
      b.onclick = () => {
        const pm = paymentsData.find(x => Number(x.id) === Number(b.dataset.editPm));
        if (pm) openPaymentEditor(ctx, pm);
      };
    });
    el.querySelectorAll('[data-del-pm]').forEach(b => {
      b.onclick = async () => {
        if (!confirm('Удалить способ оплаты?')) return;
        await window.SkifApi.del(`/api/admin/payments/${b.dataset.delPm}`);
        render(ctx);
      };
    });

    const saveSetBtn = el.querySelector('#adm-save-settings');
    if (saveSetBtn) saveSetBtn.onclick = async () => {
      if (!window.SkifApi.isLive) return ctx.toast('Демо-режим');
      const payload = {
        delivery_fee_byn: Number(el.querySelector('#set-del-fee').value || 10),
        free_delivery_from_byn: Number(el.querySelector('#set-free-del').value || 0),
        min_order_byn: Number(el.querySelector('#set-min-ord').value || 0),
        cashback_percent: Number(el.querySelector('#set-cashback').value || 0),
        working_hours: el.querySelector('#set-hours').value.trim(),
        cafe_phone: el.querySelector('#set-phone').value.trim(),
        cafe_address_ru: el.querySelector('#set-addr-ru').value.trim(),
        cafe_address_tk: el.querySelector('#set-addr-tk').value.trim(),
      };
      await window.SkifApi.put('/api/admin/settings', payload);
      await ctx.reload();
      ctx.toast('💾 Настройки сохранены!');
      render(ctx);
    };

    const addPromoBtn = el.querySelector('#adm-add-promo');
    if (addPromoBtn) addPromoBtn.onclick = async () => {
      if (!window.SkifApi.isLive) return ctx.toast('Демо-режим');
      await window.SkifApi.post('/api/admin/promos', {
        code: el.querySelector('#pr-code').value.trim().toUpperCase(),
        discount_type: el.querySelector('#pr-type').value,
        value: Number(el.querySelector('#pr-val').value || 10),
      });
      ctx.toast('🏷 Промокод создан!');
      render(ctx);
    };
    el.querySelectorAll('[data-del-promo]').forEach(b => {
      b.onclick = async () => { await window.SkifApi.del(`/api/admin/promos/${b.dataset.delPromo}`); render(ctx); };
    });

    const bcBtn = el.querySelector('#adm-send-bc');
    if (bcBtn) bcBtn.onclick = async () => {
      if (!window.SkifApi.isLive) return ctx.toast('Демо-режим');
      const msg = el.querySelector('#bc-text').value.trim();
      if (!msg) return;
      const r = await window.SkifApi.post('/api/admin/broadcast', { message_text: msg, target_lang: el.querySelector('#bc-lang').value });
      ctx.toast(`📨 Отправлено: ${r.sent} (ошибок: ${r.failed})`);
    };
  }

  function openDishEditor(ctx, dish) {
    const isEdit = Boolean(dish);
    const d = dish || {
      category_id: ctx.state.categories[0]?.id || 1,
      name_ru: '', name_tk: '', description_ru: '', description_tk: '',
      ingredients_ru: '', ingredients_tk: '', allergens_ru: '', allergens_tk: '',
      price: '', old_price: '', weight_g: '', prep_time_min: 15,
      calories: '', protein: '', fats: '', carbs: '',
      spicy_level: 0, is_vegetarian: false, is_halal: true, is_bestseller: false, is_new: true, is_available: true,
      max_qty: 200, image_url: '', variants: [], addons: [],
    };
    let uploadedRef = d.image_url || '';

    const html = `<div class="modal-backdrop" id="dish-edit-modal">
      <div class="sheet">
        <div class="sheet-header">
          <h3 class="sheet-title">${isEdit ? '✏️ Редактировать блюдо' : '➕ Новое блюдо'}</h3>
          <button type="button" class="sheet-close" id="close-de">×</button>
        </div>
        <div class="sheet-body">
          <div class="form-group">
            <label class="form-label">Категория</label>
            <select id="de-cat" class="select">${ctx.state.categories.map(c => `<option value="${c.id}" ${Number(d.category_id) === Number(c.id) ? 'selected' : ''}>${esc(c.icon)} ${esc(c.name_ru)}</option>`).join('')}</select>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">Название (RU) *</label><input id="de-name-ru" class="input" value="${esc(d.name_ru)}" /></div>
            <div class="form-group"><label class="form-label">Название (TM)</label><input id="de-name-tk" class="input" value="${esc(d.name_tk)}" /></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">Цена (BYN) *</label><input id="de-price" class="input" type="number" step="0.01" value="${esc(d.price)}" /></div>
            <div class="form-group"><label class="form-label">Старая цена (скидка)</label><input id="de-old-price" class="input" type="number" step="0.01" value="${esc(d.old_price ?? '')}" /></div>
          </div>
          <div class="form-row-3">
            <div class="form-group"><label class="form-label">Вес / объём</label><input id="de-weight" class="input" placeholder="400 г" value="${esc(d.weight_g)}" /></div>
            <div class="form-group"><label class="form-label">Готовка (мин)</label><input id="de-prep" class="input" type="number" value="${esc(d.prep_time_min)}" /></div>
            <div class="form-group"><label class="form-label">Макс. шт/заказ</label><input id="de-maxq" class="input" type="number" value="${esc(d.max_qty || 200)}" /></div>
          </div>
          <div class="form-group"><label class="form-label">Описание (RU)</label><textarea id="de-desc-ru" class="textarea">${esc(d.description_ru)}</textarea></div>
          <div class="form-group"><label class="form-label">Описание (TM)</label><textarea id="de-desc-tk" class="textarea">${esc(d.description_tk)}</textarea></div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">Состав (RU)</label><textarea id="de-ing-ru" class="textarea">${esc(d.ingredients_ru)}</textarea></div>
            <div class="form-group"><label class="form-label">Состав (TM)</label><textarea id="de-ing-tk" class="textarea">${esc(d.ingredients_tk)}</textarea></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">Аллергены (RU)</label><input id="de-all-ru" class="input" value="${esc(d.allergens_ru)}" /></div>
            <div class="form-group"><label class="form-label">Аллергены (TM)</label><input id="de-all-tk" class="input" value="${esc(d.allergens_tk)}" /></div>
          </div>
          <div class="form-row" style="grid-template-columns:repeat(4,1fr)">
            <div class="form-group"><label class="form-label">Ккал</label><input id="de-kcal" class="input" type="number" value="${esc(d.calories ?? '')}" /></div>
            <div class="form-group"><label class="form-label">Белки</label><input id="de-prot" class="input" type="number" step="0.1" value="${esc(d.protein ?? '')}" /></div>
            <div class="form-group"><label class="form-label">Жиры</label><input id="de-fat" class="input" type="number" step="0.1" value="${esc(d.fats ?? '')}" /></div>
            <div class="form-group"><label class="form-label">Углев.</label><input id="de-carb" class="input" type="number" step="0.1" value="${esc(d.carbs ?? '')}" /></div>
          </div>
          <div class="form-group">
            <label class="form-label">Острота (0–3 🌶)</label>
            <select id="de-spicy" class="select">
              <option value="0" ${Number(d.spicy_level) === 0 ? 'selected' : ''}>0 — Не острое</option>
              <option value="1" ${Number(d.spicy_level) === 1 ? 'selected' : ''}>1 — Слегка 🌶</option>
              <option value="2" ${Number(d.spicy_level) === 2 ? 'selected' : ''}>2 — Средне 🌶🌶</option>
              <option value="3" ${Number(d.spicy_level) === 3 ? 'selected' : ''}>3 — Острое 🌶🌶🌶</option>
            </select>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:14px;margin-bottom:14px">
            <label class="check-row"><input type="checkbox" id="de-halal" ${d.is_halal ? 'checked' : ''} /> Halal</label>
            <label class="check-row"><input type="checkbox" id="de-veg" ${d.is_vegetarian ? 'checked' : ''} /> Вегетарианское</label>
            <label class="check-row"><input type="checkbox" id="de-hit" ${d.is_bestseller ? 'checked' : ''} /> Хит</label>
            <label class="check-row"><input type="checkbox" id="de-new" ${d.is_new ? 'checked' : ''} /> Новое</label>
            <label class="check-row"><input type="checkbox" id="de-avail" ${d.is_available !== false ? 'checked' : ''} /> В наличии</label>
          </div>
          <div class="form-group">
            <label class="form-label">Фото блюда (URL или загрузите с телефона)</label>
            <input id="de-img-url" class="input" placeholder="https://..." value="${esc(d.image_url)}" style="margin-bottom:8px" />
            <label class="upload-box">📸 Загрузить фото блюда<input type="file" id="de-img-file" accept="image/*" /></label>
            <div id="de-img-status" style="font-size:12px;color:var(--ok);margin-top:4px"></div>
          </div>
          <div class="form-group">
            <label class="form-label">Варианты / размеры (по одному на строку: <code>RU | TM | +цена</code>)</label>
            <textarea id="de-variants" class="textarea" placeholder="Стандарт | Adaty | 0&#10;Большая | Uly | 5">${(d.variants || []).map(v => `${v.name_ru} | ${v.name_tk || v.name_ru} | ${v.price_diff || 0}`).join('\n')}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Добавки (по одной на строку: <code>RU | TM | цена</code>)</label>
            <textarea id="de-addons" class="textarea" placeholder="Двойной сыр | Goşa peýnir | 2.5">${(d.addons || []).map(a => `${a.name_ru} | ${a.name_tk || a.name_ru} | ${a.price || 0}`).join('\n')}</textarea>
          </div>
          <button type="button" class="btn-gold" id="de-save">💾 Сохранить блюдо</button>
        </div>
      </div>
    </div>`;

    const root = document.getElementById('modal-root');
    root.innerHTML = html;
    root.querySelector('#close-de').onclick = () => { root.innerHTML = ''; };
    root.querySelector('#de-img-file').onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const status = root.querySelector('#de-img-status');
      status.textContent = 'Сжатие и загрузка...';
      try {
        const dataUrl = await window.SkifApi.compressImage(file, 900, 0.78);
        if (window.SkifApi.isLive) {
          const up = await window.SkifApi.post('/api/media', { data_url: dataUrl });
          uploadedRef = up.ref;
          root.querySelector('#de-img-url').value = up.url;
          status.textContent = '✅ Фото загружено!';
        } else {
          uploadedRef = dataUrl;
          root.querySelector('#de-img-url').value = dataUrl;
          status.textContent = '✅ Фото выбрано (демо)';
        }
      } catch (err) {
        status.textContent = '⚠️ ' + err.message;
      }
    };

    root.querySelector('#de-save').onclick = async () => {
      const parseLines = (raw, priceKey) => raw.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
        const [ru, tk, pr] = l.split('|').map(x => x.trim());
        return { name_ru: ru, name_tk: tk || ru, [priceKey]: Number(String(pr || 0).replace(',', '.')) || 0 };
      });
      const rawUrl = root.querySelector('#de-img-url').value.trim();
      const payload = {
        category_id: Number(root.querySelector('#de-cat').value),
        name_ru: root.querySelector('#de-name-ru').value.trim(),
        name_tk: root.querySelector('#de-name-tk').value.trim() || root.querySelector('#de-name-ru').value.trim(),
        price: Number(String(root.querySelector('#de-price').value).replace(',', '.')),
        old_price: root.querySelector('#de-old-price').value ? Number(String(root.querySelector('#de-old-price').value).replace(',', '.')) : null,
        weight_g: root.querySelector('#de-weight').value.trim(),
        prep_time_min: Number(root.querySelector('#de-prep').value || 15),
        max_qty: Number(root.querySelector('#de-maxq').value || 200),
        description_ru: root.querySelector('#de-desc-ru').value.trim(),
        description_tk: root.querySelector('#de-desc-tk').value.trim(),
        ingredients_ru: root.querySelector('#de-ing-ru').value.trim(),
        ingredients_tk: root.querySelector('#de-ing-tk').value.trim(),
        allergens_ru: root.querySelector('#de-all-ru').value.trim(),
        allergens_tk: root.querySelector('#de-all-tk').value.trim(),
        calories: root.querySelector('#de-kcal').value ? Number(root.querySelector('#de-kcal').value) : null,
        protein: root.querySelector('#de-prot').value ? Number(root.querySelector('#de-prot').value) : null,
        fats: root.querySelector('#de-fat').value ? Number(root.querySelector('#de-fat').value) : null,
        carbs: root.querySelector('#de-carb').value ? Number(root.querySelector('#de-carb').value) : null,
        spicy_level: Number(root.querySelector('#de-spicy').value || 0),
        is_halal: root.querySelector('#de-halal').checked,
        is_vegetarian: root.querySelector('#de-veg').checked,
        is_bestseller: root.querySelector('#de-hit').checked,
        is_new: root.querySelector('#de-new').checked,
        is_available: root.querySelector('#de-avail').checked,
        image_url: uploadedRef.startsWith('media:') && rawUrl.includes('/api/media/') ? uploadedRef : rawUrl,
        variants: parseLines(root.querySelector('#de-variants').value, 'price_diff'),
        addons: parseLines(root.querySelector('#de-addons').value, 'price'),
      };
      if (!payload.name_ru || !Number.isFinite(payload.price)) return ctx.toast('Укажите название и цену', true);
      if (window.SkifApi.isLive) {
        if (isEdit) await window.SkifApi.put(`/api/admin/menu/${d.id}`, payload);
        else await window.SkifApi.post('/api/admin/menu', payload);
        await ctx.reload();
      } else {
        if (isEdit) Object.assign(d, payload);
        else ctx.state.menu.push({ ...payload, id: Date.now(), is_sample: false });
      }
      root.innerHTML = '';
      ctx.toast('✅ Блюдо сохранено!');
      render(ctx);
    };
  }

  function openCategoriesModal(ctx) {
    const root = document.getElementById('modal-root');
    const draw = () => {
      root.innerHTML = `<div class="modal-backdrop"><div class="sheet">
        <div class="sheet-header"><h3 class="sheet-title">📂 Категории</h3><button type="button" class="sheet-close" id="cl-cat">×</button></div>
        <div class="sheet-body">
          <div class="form-row-3" style="margin-bottom:8px">
            <input id="nc-ico" class="input" value="🍖" placeholder="Emoji" />
            <input id="nc-ru" class="input" placeholder="Название RU" />
            <input id="nc-tk" class="input" placeholder="Название TM" />
          </div>
          <button type="button" class="btn-gold" style="margin-bottom:14px" id="nc-add">➕ Добавить категорию</button>
          ${ctx.state.categories.map(c => `<div class="card" style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px">
            <span>${esc(c.icon)} <b>${esc(c.name_ru)}</b> / ${esc(c.name_tk)}</span>
            <button type="button" class="btn-danger" data-dc="${c.id}">🗑</button>
          </div>`).join('')}
        </div>
      </div></div>`;
      root.querySelector('#cl-cat').onclick = () => { root.innerHTML = ''; };
      root.querySelector('#nc-add').onclick = async () => {
        const icon = root.querySelector('#nc-ico').value.trim() || '🍽';
        const ru = root.querySelector('#nc-ru').value.trim();
        const tk = root.querySelector('#nc-tk').value.trim() || ru;
        if (!ru) return;
        if (window.SkifApi.isLive) {
          await window.SkifApi.post('/api/admin/categories', { icon, name_ru: ru, name_tk: tk });
          await ctx.reload();
        } else {
          ctx.state.categories.push({ id: Date.now(), icon, name_ru: ru, name_tk: tk });
        }
        draw(); render(ctx);
      };
      root.querySelectorAll('[data-dc]').forEach(b => {
        b.onclick = async () => {
          if (!confirm('Удалить категорию и её блюда?')) return;
          if (window.SkifApi.isLive) {
            await window.SkifApi.del(`/api/admin/categories/${b.dataset.dc}`);
            await ctx.reload();
          } else {
            ctx.state.categories = ctx.state.categories.filter(x => Number(x.id) !== Number(b.dataset.dc));
          }
          draw(); render(ctx);
        };
      });
    };
    draw();
  }

  function openPaymentEditor(ctx, pm) {
    const p = pm || { type: 'card', label_ru: '', label_tk: '', bank_name: '', card_number: '', iban: '', holder_name: '', instructions_ru: '', instructions_tk: '', requires_receipt: 1, is_active: 1 };
    const root = document.getElementById('modal-root');
    root.innerHTML = `<div class="modal-backdrop"><div class="sheet">
      <div class="sheet-header"><h3 class="sheet-title">${pm ? '✏️ Способ оплаты' : '➕ Добавить карту / IBAN'}</h3><button type="button" class="sheet-close" id="cl-pm">×</button></div>
      <div class="sheet-body">
        <div class="form-group"><label class="form-label">Тип оплаты</label>
          <select id="pm-type" class="select">
            <option value="card" ${p.type === 'card' ? 'selected' : ''}>💳 Карта</option>
            <option value="iban" ${p.type === 'iban' ? 'selected' : ''}>🏦 IBAN счёт</option>
            <option value="erip" ${p.type === 'erip' ? 'selected' : ''}>⚡ ЕРИП</option>
            <option value="cash" ${p.type === 'cash' ? 'selected' : ''}>💵 Наличные</option>
          </select>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Название (RU) *</label><input id="pm-ru" class="input" value="${esc(p.label_ru)}" placeholder="Карта Беларусбанк" /></div>
          <div class="form-group"><label class="form-label">Название (TM)</label><input id="pm-tk" class="input" value="${esc(p.label_tk)}" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Банк</label><input id="pm-bank" class="input" value="${esc(p.bank_name)}" /></div>
          <div class="form-group"><label class="form-label">Получатель</label><input id="pm-holder" class="input" value="${esc(p.holder_name)}" /></div>
        </div>
        <div class="form-group"><label class="form-label">Номер карты</label><input id="pm-card" class="input" placeholder="9112 0000 0000 0000" value="${esc(p.card_number)}" /></div>
        <div class="form-group"><label class="form-label">IBAN</label><input id="pm-iban" class="input" placeholder="BY00XXXX00000000000000000000" value="${esc(p.iban)}" /></div>
        <div class="form-group"><label class="form-label">Инструкция (RU)</label><textarea id="pm-iru" class="textarea">${esc(p.instructions_ru)}</textarea></div>
        <div class="form-group"><label class="form-label">Инструкция (TM)</label><textarea id="pm-itk" class="textarea">${esc(p.instructions_tk)}</textarea></div>
        <div style="display:flex;gap:16px;margin-bottom:14px">
          <label class="check-row"><input type="checkbox" id="pm-req" ${p.requires_receipt ? 'checked' : ''} /> Требовать чек</label>
          <label class="check-row"><input type="checkbox" id="pm-act" ${p.is_active ? 'checked' : ''} /> Активен</label>
        </div>
        <button type="button" class="btn-gold" id="pm-save">💾 Сохранить</button>
      </div>
    </div></div>`;
    root.querySelector('#cl-pm').onclick = () => { root.innerHTML = ''; };
    root.querySelector('#pm-save').onclick = async () => {
      if (!window.SkifApi.isLive) return ctx.toast('Демо-режим');
      const payload = {
        type: root.querySelector('#pm-type').value,
        label_ru: root.querySelector('#pm-ru').value.trim(),
        label_tk: root.querySelector('#pm-tk').value.trim() || root.querySelector('#pm-ru').value.trim(),
        bank_name: root.querySelector('#pm-bank').value.trim(),
        holder_name: root.querySelector('#pm-holder').value.trim(),
        card_number: root.querySelector('#pm-card').value.trim(),
        iban: root.querySelector('#pm-iban').value.trim(),
        instructions_ru: root.querySelector('#pm-iru').value.trim(),
        instructions_tk: root.querySelector('#pm-itk').value.trim(),
        requires_receipt: root.querySelector('#pm-req').checked,
        is_active: root.querySelector('#pm-act').checked,
      };
      if (pm) await window.SkifApi.put(`/api/admin/payments/${pm.id}`, payload);
      else await window.SkifApi.post('/api/admin/payments', payload);
      await ctx.reload();
      root.innerHTML = '';
      render(ctx);
    };
  }

  return { render };
})();
