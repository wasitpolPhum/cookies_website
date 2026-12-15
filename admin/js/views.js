/* ====== Admin Portal Views & Monochrome SVG Icons ====== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => `${Number(n || 0).toLocaleString('th-TH')} บาท`;
const price = n => `฿${Number(n || 0).toLocaleString('th-TH')}`;
const fmtDT = ts => ts ? new Date(ts).toLocaleString('th-TH', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
const fmtDate = iso => iso ? new Date(iso + 'T00:00:00').toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const fmtAddr = a => a ? `${a.line} ${a.sub || a.sub_district || ''} ${a.dist || a.district || ''} ${a.prov || a.province || ''} ${a.zip || ''}` : '—';

const ICON = {
  dash: '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
  orders: '<svg class="ico" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  box: '<svg class="ico" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><polyline points="3.3 7 12 12 20.7 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg>',
  users: '<svg class="ico" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  chat: '<svg class="ico" viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z"/></svg>',
  settings: '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  plus: '<svg class="ico" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  refresh: '<svg class="ico" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.5 15a9 9 0 1 1-2.1-9.4L23 10"/></svg>',
  check: '<svg class="ico" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',
  x: '<svg class="ico" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  edit: '<svg class="ico" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  trash: '<svg class="ico" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>',
  upload: '<svg class="ico" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  search: '<svg class="ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
  send: '<svg class="ico" viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
  eye: '<svg class="ico" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
  ext: '<svg class="ico" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
  logout: '<svg class="ico" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
  menu: '<svg class="ico" viewBox="0 0 24 24"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
  img: '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
  pin: '<svg class="ico" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  phone: '<svg class="ico" viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
  mail: '<svg class="ico" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>'
};

const logoSVG = () => `<svg class="logo-svg" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="47" fill="var(--primary)"/>
  <circle cx="50" cy="50" r="40" fill="none" stroke="var(--soft)" stroke-width="1.8" opacity=".85"/>
  <text x="50" y="64" text-anchor="middle" font-family="SOV_PraePan,Georgia,serif" font-weight="700" font-size="42" fill="var(--bg)">CH</text>
</svg>`;

const pageLabel = h => {
  const k = (h || '').replace(/^#\/?/, '').split(/[/?]/)[0] || 'home';
  return ({ home: 'หน้าแรก', products: 'สินค้าทั้งหมด', cart: 'ตะกร้าสินค้า', checkout: 'เช็คเอาต์', payment: 'ชำระเงิน', upload: 'แจ้งโอนสลิป', orders: 'ประวัติคำสั่งซื้อ', order: 'ดูออเดอร์', profile: 'โปรไฟล์', contact: 'ติดต่อร้าน', 'admin-portal': 'หน้าแอดมิน' })[k] || k;
};

/* helpers */
const unreadChatTotal = () => State.chats.filter(c => c.sender_role === 'customer' && !c.read_by_admin).length;
const unreadChatFor = uid => State.chats.filter(c => c.customer_id === uid && c.sender_role === 'customer' && !c.read_by_admin).length;
const pendingSlipsCount = () => State.orders.filter(o => o.status === 'review').length;
const unreadContactCount = () => State.messages.filter(m => !m.handled).length;
const onlineList = () => Object.values(State.onlineMap);
const isOnline = uid => !!State.onlineMap[uid];

const Views = {};

/* ---------- 0. Login Screen ---------- */
Views.login = () => `
<div class="login-shell">
  <div class="login-card">
    <div class="login-brand">
      ${logoSVG()}
      <div><strong>${SHOP_NAME}</strong><small>ADMIN CONSOLE</small></div>
    </div>
    <h1>เข้าสู่ระบบผู้ดูแลร้าน</h1>
    <p class="muted">จำกัดสิทธิ์เฉพาะอีเมลผู้ดูแลร้านที่ได้รับอนุญาตเท่านั้น</p>
    <form id="adminLoginForm" novalidate>
      <label class="field"><span>อีเมลแอดมิน</span><input name="email" type="email" placeholder="กรอกอีเมลแอดมิน" autocomplete="username" required></label>
      <label class="field"><span>รหัสผ่าน</span><input name="password" type="password" placeholder="กรอกรหัสผ่าน" autocomplete="current-password" required></label>
      <em class="err block" id="loginErr"></em>
      <button class="btn btn-primary btn-block btn-lg" type="submit">เข้าสู่ระบบแอดมิน</button>
    </form>
    <div class="login-foot">
      <p class="muted sm" style="margin-bottom:8px">ยังไม่เคยตั้งรหัสผ่านสำหรับอีเมลแอดมิน? <a href="${STOREFRONT_URL}#/signup">สมัครสมาชิกที่นี่ก่อน</a></p>
      <a href="${STOREFRONT_URL}">${ICON.ext} กลับไปหน้าร้านลูกค้า</a>
    </div>
  </div>
</div>`;

/* ---------- Main App Shell ---------- */
Views.shell = (ui) => {
  const revCount = pendingSlipsCount();
  const chatUnread = unreadChatTotal();
  const msgUnread = unreadContactCount();
  const onCount = onlineList().length;

  const nav = [
    { k: 'dash',      ico: ICON.dash,     label: 'ภาพรวม' },
    { k: 'orders',    ico: ICON.orders,   label: 'ออเดอร์ & สลิป', badge: revCount, tone: 'warn' },
    { k: 'products',  ico: ICON.box,      label: 'จัดการสินค้า',    badge: State.products.length, tone: 'muted' },
    { k: 'customers', ico: ICON.users,    label: 'ลูกค้า & ออนไลน์', badge: onCount, tone: 'ok' },
    { k: 'chat',      ico: ICON.chat,     label: 'แชทกับลูกค้า',    badge: chatUnread, tone: 'bad' },
    { k: 'settings',  ico: ICON.settings, label: 'ตั้งค่า & ข้อความ', badge: msgUnread, tone: 'info' }
  ];

  const titles = {
    dash: 'ภาพรวมร้านค้า',
    orders: 'จัดการออเดอร์ & ตรวจสอบสลิป',
    products: 'จัดการสินค้า รูปภาพ และจำนวนชิ้น',
    customers: 'ลูกค้า & ผู้ที่กำลังเข้าใช้งาน',
    chat: 'แชทสดกับลูกค้า',
    settings: 'ตั้งค่าวันรับสินค้า & ข้อความติดต่อ'
  };

  return `
  <div class="app-shell ${ui.menuOpen ? 'menu-open' : ''}">
    <div class="side-backdrop" data-act="menu-close"></div>
    <aside class="sidebar">
      <div class="side-head">
        <div class="brand-lock">
          ${logoSVG()}
          <div><strong>${SHOP_NAME}</strong><small>ADMIN CONSOLE</small></div>
        </div>
        <button class="icon-btn mobile-close" data-act="menu-close" aria-label="ปิดเมนู">${ICON.x}</button>
      </div>
      <nav class="side-nav">
        ${nav.map(n => `<button class="nav-item ${ui.tab === n.k ? 'active' : ''}" data-act="tab" data-k="${n.k}">
          ${n.ico}<span>${n.label}</span>
          ${n.badge > 0 ? `<b class="nav-badge ${n.tone}">${n.badge}</b>` : ''}
        </button>`).join('')}
      </nav>
      <div class="side-foot">
        <a class="side-link" href="${STOREFRONT_URL}" target="_blank" rel="noopener">${ICON.ext}<span>เปิดดูหน้าร้าน</span></a>
        <div class="admin-me">
          <div><b>${esc(State.admin.name)}</b><small>${esc(State.admin.email)}</small></div>
          <button class="icon-btn" data-act="logout" title="ออกจากระบบ" aria-label="ออกจากระบบ">${ICON.logout}</button>
        </div>
      </div>
    </aside>

    <div class="main-col">
      <header class="topbar">
        <div class="top-left">
          <button class="icon-btn burger-btn" data-act="menu-toggle" aria-label="เปิดเมนู">${ICON.menu}</button>
          <div>
            <h1>${titles[ui.tab] || 'Admin'}</h1>
            <span class="live-tag ${State.realtimeOk ? 'on' : ''}"><i class="dot-live"></i>${State.realtimeOk ? 'เชื่อมต่อ Supabase Realtime สด' : 'กำลังเชื่อมต่อ...'}</span>
          </div>
        </div>
        <div class="top-right">
          <button class="btn btn-soft btn-sm" data-act="refresh">${ICON.refresh}<span class="hide-sm">รีเฟรช</span></button>
          <button class="btn btn-primary btn-sm" data-act="prod-new">${ICON.plus}<span>เพิ่มสินค้า</span></button>
        </div>
      </header>

      <main class="content">
        ${Views[ui.tab](ui)}
      </main>
    </div>
  </div>`;
};

/* ---------- 1. Dashboard ---------- */
Views.dash = () => {
  const os = State.orders;
  const rev = os.filter(o => o.status === 'paid' || o.status === 'delivered').reduce((n, o) => n + o.total, 0);
  const reviewList = os.filter(o => o.status === 'review');
  const paidCount = os.filter(o => o.status === 'paid').length;
  const sold = {};
  os.filter(o => o.status !== 'cancelled').forEach(o => (o.order_items || []).forEach(i => { sold[i.name] = (sold[i.name] || 0) + i.qty; }));
  const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const mx = top[0]?.[1] || 1;
  const low = State.products.filter(p => p.stock <= 10);

  return `
  <div class="kpi-grid">
    <div class="kpi accent"><small>รายได้ที่อนุมัติแล้ว</small><b>${money(rev)}</b><span>จาก ${os.filter(o => o.status === 'paid' || o.status === 'delivered').length} ออเดอร์</span></div>
    <button class="kpi warn clickable" data-act="go-review"><small>รอตรวจ / อนุมัติสลิป</small><b>${reviewList.length}</b><span>คลิกเพื่อตรวจสลิปทันที</span></button>
    <div class="kpi ok"><small>เตรียมจัดส่ง</small><b>${paidCount}</b><span>ออเดอร์ที่ยืนยันยอดแล้ว</span></div>
    <button class="kpi clickable" data-act="tab" data-k="customers"><small>ออนไลน์ตอนนี้</small><b><i class="dot-live"></i>${onlineList().length}</b><span>สมาชิกทั้งหมด ${State.customers.length} คน</span></button>
    <button class="kpi clickable" data-act="tab" data-k="chat"><small>แชทลูกค้ายังไม่อ่าน</small><b>${unreadChatTotal()}</b><span>คลิกเพื่อตอบแชท</span></button>
  </div>

  <div class="grid2 mt">
    <section class="card pad">
      <div class="row-between"><h3>รายการรอตรวจสลิปล่าสุด</h3><button class="btn btn-ghost btn-sm" data-act="go-review">ดูทั้งหมด</button></div>
      ${reviewList.length ? `<div class="mini-list">${reviewList.slice(0, 5).map(o => `<div class="mini-row">
        <div><b>${o.id}</b> · ${esc(o.customer_name)}<small class="muted">แจ้งยอด ${money(o.slip_amount)} / ยอดจริง ${money(o.total)} · ${fmtDT(o.slip_at || o.created_at)}</small></div>
        <button class="btn btn-primary btn-sm" data-act="open-order" data-id="${o.id}">${ICON.eye} ตรวจสลิป</button>
      </div>`).join('')}</div>` : '<p class="empty-sm">ไม่มีสลิปรอตรวจสอบในขณะนี้</p>'}
    </section>

    <section class="card pad">
      <div class="row-between"><h3>สินค้าขายดี &amp; สต็อกใกล้หมด</h3><button class="btn btn-ghost btn-sm" data-act="tab" data-k="products">จัดการสินค้า</button></div>
      ${top.length ? top.map(([n, c]) => `<div class="bar"><span>${esc(n)}</span><div><i style="width:${(c / mx) * 100}%"></i></div><b>${c}</b></div>`).join('') : '<p class="muted sm">ยังไม่มีข้อมูลยอดขาย</p>'}
      ${low.length ? `<hr><h4 class="sm-head">สต็อกเหลือน้อย (≤ 10)</h4>${low.map(p => `<div class="low-row"><span>${esc(p.name)}</span><b class="${p.stock <= 0 ? 'bad-txt' : 'warn-txt'}">${p.stock <= 0 ? 'สินค้าหมด' : `เหลือ ${p.stock} ${CATS[p.cat]?.unit || ''}`}</b></div>`).join('')}` : ''}
    </section>
  </div>`;
};

/* ---------- 2. Orders & Slip Review ---------- */
Views.orders = (ui) => {
  const q = (ui.orderQuery || '').trim().toLowerCase();
  let list = State.orders;
  if (ui.orderFilter !== 'all') list = list.filter(o => o.status === ui.orderFilter);
  if (q) list = list.filter(o => `${o.id} ${o.customer_name} ${o.phone}`.toLowerCase().includes(q));

  const counts = s => s === 'all' ? State.orders.length : State.orders.filter(o => o.status === s).length;
  const filters = [['all', 'ทั้งหมด'], ['review', 'รอตรวจสลิป'], ['pending', 'รอชำระเงิน'], ['paid', 'เตรียมจัดส่ง'], ['delivered', 'ส่งมอบแล้ว'], ['cancelled', 'ยกเลิก']];

  return `
  <div class="toolbar">
    <div class="pills">${filters.map(([k, t]) => `<button class="pill ${ui.orderFilter === k ? 'on' : ''}" data-act="order-filter" data-k="${k}">${t} <b>${counts(k)}</b></button>`).join('')}</div>
    <div class="search-box">${ICON.search}<input id="orderSearch" placeholder="ค้นหาเลขออเดอร์ ชื่อ เบอร์โทร..." value="${esc(ui.orderQuery || '')}"></div>
  </div>

  <div class="order-stack">
    ${list.length ? list.map(o => {
      const open = ui.openOrderId === o.id;
      const st = STATUS[o.status] || { label: o.status, tone: '' };
      const slipUrl = o.slip_path ? State.slipUrls[o.slip_path] : '';
      const amtMatch = o.slip_amount != null && Math.abs(Number(o.slip_amount) - Number(o.total)) < 0.01;
      const pickupTime = o.pickup_time === 'สะดวกทุกเวลา' ? 'สะดวกทุกเวลา' : `เวลา ${esc(o.pickup_time)} น.`;
      return `<article class="card order-item ${o.status === 'review' ? 'is-review' : ''}">
        <div class="order-head" data-act="order-toggle" data-id="${o.id}">
          <div class="oh-left">
            <div class="oh-top"><strong>${o.id}</strong><span class="badge ${st.tone}">${st.label}</span>${o.slip_path ? '<span class="badge info">มีสลิป</span>' : ''}</div>
            <div class="oh-meta">${esc(o.customer_name)} · ${esc(o.phone)} · สั่งเมื่อ ${fmtDT(o.created_at)}</div>
            <div class="oh-sub">รับสินค้า: ${fmtDate(o.pickup_date)} ${pickupTime} · ${(o.order_items || []).reduce((n, i) => n + i.qty, 0)} รายการ</div>
          </div>
          <div class="oh-right">
            <b class="oh-total">${money(o.total)}</b>
            <span class="oh-chev">${open ? 'ซ่อนรายละเอียด' : 'ดูรายละเอียด / สลิป'}</span>
          </div>
        </div>

        ${open ? `<div class="order-body">
          <div class="order-cols">
            <div>
              <h4>รายการคุกกี้</h4>
              <div class="items-box">
                ${(o.order_items || []).map(i => `<div class="line-row"><span>${esc(i.name)} <small class="muted">(${esc(i.flavor)} · ${i.pieces} ชิ้น/หน่วย) × ${i.qty}</small></span><b>${money(i.price * i.qty)}</b></div>`).join('')}
                ${o.discount ? `<div class="line-row ok-txt"><span>ส่วนลด (${esc(o.coupon || '')})</span><b>−${money(o.discount)}</b></div>` : ''}
                <div class="line-row"><span>ค่าจัดส่ง</span><b class="ok-txt">ฟรี</b></div>
                <div class="line-row total-row"><span>ยอดรวมทั้งหมด</span><b>${money(o.total)}</b></div>
              </div>
              <div class="meta-box">
                <b>ที่อยู่จัดส่ง</b>
                <p>${esc(o.address?.first || '')} ${esc(o.address?.last || '')} · ${esc(o.address?.phone || '')}<br>${esc(fmtAddr(o.address))}</p>
                ${o.note ? `<p class="mt-xs"><b>หมายเหตุลูกค้า:</b> ${esc(o.note)}</p>` : ''}
                ${o.admin_note ? `<p class="mt-xs warn-txt"><b>หมายเหตุแอดมิน:</b> ${esc(o.admin_note)}</p>` : ''}
              </div>
            </div>

            <div class="slip-panel">
              <h4>หลักฐานการโอนเงิน (สลิป)</h4>
              ${o.slip_path ? `
                <div class="slip-meta">
                  <span>ยอดที่แจ้ง: <b>${money(o.slip_amount)}</b></span>
                  <span class="badge ${amtMatch ? 'ok' : 'bad'}">${amtMatch ? 'ยอดตรงกับออเดอร์' : 'ยอดไม่ตรง'}</span>
                </div>
                <div class="slip-thumb-wrap">
                  ${slipUrl ? `<img class="slip-thumb" src="${slipUrl}" alt="สลิป ${o.id}" data-act="zoom-img" data-src="${slipUrl}" title="คลิกเพื่อขยายดูสลิปเต็มจอ">` : '<div class="slip-loading">กำลังโหลดรูปสลิป...</div>'}
                </div>
                <small class="muted">อัปโหลดเมื่อ ${fmtDT(o.slip_at)} · คลิกที่รูปเพื่อขยายเต็มจอ</small>
              ` : '<div class="slip-empty">ลูกค้ายังไม่ได้อัปโหลดสลิป</div>'}
            </div>
          </div>

          <div class="order-actions">
            ${(o.status === 'review' || o.status === 'pending') ? `<button class="btn btn-ok" data-act="order-approve" data-id="${o.id}">${ICON.check} อนุมัติสลิป (เตรียมจัดส่ง)</button>` : ''}
            ${(o.status === 'review' && o.slip_path) ? `<button class="btn btn-warn" data-act="order-reject-modal" data-id="${o.id}">${ICON.x} ปฏิเสธสลิป / ขอส่งใหม่</button>` : ''}
            ${o.status === 'paid' ? `<button class="btn btn-primary" data-act="order-deliver" data-id="${o.id}">${ICON.box} ทำเครื่องหมายส่งมอบแล้ว</button>` : ''}
            ${o.user_id ? `<button class="btn btn-soft" data-act="chat-open" data-uid="${o.user_id}" data-oid="${o.id}">${ICON.chat} แชทบอกลูกค้า</button>` : ''}
            ${(o.status !== 'cancelled' && o.status !== 'delivered') ? `<button class="btn btn-ghost bad-txt" data-act="order-cancel" data-id="${o.id}">ยกเลิกออเดอร์</button>` : ''}
          </div>
        </div>` : ''}
      </article>`;
    }).join('') : '<div class="card pad empty">ไม่พบคำสั่งซื้อในหมวดนี้</div>'}
  </div>`;
};

/* ---------- 3. Products CRUD ---------- */
Views.products = (ui) => {
  const q = (ui.prodQuery || '').trim().toLowerCase();
  let list = State.products;
  if (ui.prodCat !== 'all') list = list.filter(p => p.cat === ui.prodCat);
  if (q) list = list.filter(p => `${p.id} ${p.name} ${p.flavor} ${p.description}`.toLowerCase().includes(q));

  const cats = [['all', 'ทั้งหมด'], ...Object.entries(CATS).map(([k, v]) => [k, v.short])];

  return `
  <div class="toolbar">
    <div class="pills">${cats.map(([k, t]) => `<button class="pill ${ui.prodCat === k ? 'on' : ''}" data-act="prod-cat" data-k="${k}">${t}</button>`).join('')}</div>
    <div class="row-gap">
      <div class="search-box">${ICON.search}<input id="prodSearch" placeholder="ค้นหาชื่อสินค้า รสชาติ..." value="${esc(ui.prodQuery || '')}"></div>
      <button class="btn btn-primary" data-act="prod-new">${ICON.plus} เพิ่มสินค้าใหม่</button>
    </div>
  </div>

  <div class="prod-grid">
    ${list.length ? list.map(p => `<article class="card prod-card ${p.active ? '' : 'is-hidden'}">
      <div class="prod-media">
        ${p.image_url ? `<img src="${esc(p.image_url)}" alt="${esc(p.name)}">` : `<div class="prod-noimg" style="--d:${esc(p.dough || '#DDA864')}">${ICON.img}<span>ใช้ภาพเวกเตอร์เดิม</span></div>`}
        <span class="p-cat-tag">${CATS[p.cat]?.short || p.cat}</span>
        ${p.best ? '<span class="p-best-tag">ขายดี</span>' : ''}
      </div>
      <div class="prod-body">
        <div class="row-between">
          <div><h4>${esc(p.name)}</h4><small class="accent-txt">${esc(p.flavor)}</small></div>
          <small class="muted">#${esc(p.id)}</small>
        </div>
        <p class="prod-desc">${esc(p.description || '—')}</p>

        <div class="quick-grid">
          <label><span>ราคา (฿)</span><input type="number" min="0" value="${p.price}" data-qprod="${p.id}" data-f="price"></label>
          <label><span>จำนวนชิ้น</span><input type="number" min="1" value="${p.pieces}" data-qprod="${p.id}" data-f="pieces"></label>
          <label><span>สต็อก</span><input type="number" min="0" value="${p.stock}" data-qprod="${p.id}" data-f="stock"></label>
        </div>

        <div class="prod-foot">
          <label class="switch"><input type="checkbox" ${p.active ? 'checked' : ''} data-qprod="${p.id}" data-f="active"><span>${p.active ? 'เปิดขาย' : 'ซ่อนอยู่'}</span></label>
          <div class="row-gap">
            <button class="btn btn-soft btn-sm" data-act="prod-edit" data-id="${p.id}">${ICON.edit} แก้ไข / รูป</button>
            <button class="icon-btn bad-txt" data-act="prod-del" data-id="${p.id}" title="ลบสินค้า">${ICON.trash}</button>
          </div>
        </div>
      </div>
    </article>`).join('') : '<div class="card pad empty">ไม่พบสินค้า</div>'}
  </div>`;
};

/* ---------- 4. Customers & Online Visitors ---------- */
Views.customers = (ui) => {
  const q = (ui.custQuery || '').trim().toLowerCase();
  const online = onlineList();
  let list = State.customers;
  if (q) list = list.filter(c => `${c.first_name} ${c.last_name} ${c.email || ''} ${c.phone || ''}`.toLowerCase().includes(q));

  return `
  <section class="card pad">
    <div class="row-between">
      <div><h3><i class="dot-live"></i> ผู้ที่กำลังเข้าใช้งานหน้าร้านตอนนี้ (${online.length} คน)</h3><p class="muted sm">อัปเดตอัตโนมัติแบบ Realtime ผ่าน Supabase Presence</p></div>
    </div>
    ${online.length ? `<div class="online-grid mt-s">${online.map(u => `<div class="online-card">
      <i class="dot-live"></i>
      <div class="oc-info"><b>${esc(u.name || 'ผู้ใช้งาน')}</b> ${u.role === 'admin' ? '<span class="badge info">แอดมิน</span>' : '<span class="badge ok">ลูกค้า</span>'}
      <small class="muted">${esc(u.phone || '')} · กำลังดู: ${esc(pageLabel(u.page))}</small></div>
      ${u.role !== 'admin' ? `<button class="btn btn-soft btn-sm" data-act="chat-open" data-uid="${u.id}">${ICON.chat} แชท</button>` : ''}
    </div>`).join('')}</div>` : '<p class="muted sm mt-s">ยังไม่มีผู้ใช้งานออนไลน์ในขณะนี้</p>'}
  </section>

  <section class="card mt">
    <div class="pad toolbar" style="padding-bottom:14px">
      <div><h3>รายชื่อลูกค้าและผู้สมัครสมาชิกทั้งหมด (${list.length} คน)</h3><p class="muted sm">แสดงชื่อ อีเมล เบอร์โทร ที่อยู่ที่บันทึกไว้ และยอดสั่งซื้อ</p></div>
      <div class="search-box">${ICON.search}<input id="custSearch" placeholder="ค้นหาชื่อ อีเมล เบอร์โทร..." value="${esc(ui.custQuery || '')}"></div>
    </div>
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>สถานะ</th><th>ลูกค้า</th><th>อีเมล</th><th>เบอร์โทร</th><th>ออเดอร์ / ยอดรวม</th><th>ล็อกอินล่าสุด</th><th>จัดการ</th></tr></thead>
        <tbody>
          ${list.length ? list.map(c => {
            const cOrders = State.orders.filter(o => o.user_id === c.id);
            const spent = cOrders.filter(o => o.status === 'paid' || o.status === 'delivered').reduce((n, o) => n + o.total, 0);
            const cAddrs = State.addresses.filter(a => a.user_id === c.id);
            const on = isOnline(c.id);
            const unread = unreadChatFor(c.id);
            return `<tr>
              <td>${on ? '<span class="badge ok"><i class="dot-live"></i>ออนไลน์</span>' : '<span class="badge">ออฟไลน์</span>'}</td>
              <td><b>${esc(c.first_name)} ${esc(c.last_name)}</b><br><small class="muted">ที่อยู่ ${cAddrs.length} แห่ง · สมัคร ${fmtDT(c.created_at)}</small></td>
              <td>${esc(c.email || '—')}</td>
              <td>${esc(c.phone || '—')}</td>
              <td><b>${cOrders.length} ออเดอร์</b><br><small class="muted">${money(spent)}</small></td>
              <td>${fmtDT(c.last_login_at)}<br><small class="muted">ล่าสุด: ${fmtDT(c.last_seen)}</small></td>
              <td>
                <div class="row-gap">
                  <button class="btn btn-ghost btn-sm" data-act="cust-detail" data-uid="${c.id}">${ICON.eye} ข้อมูล</button>
                  <button class="btn btn-soft btn-sm" data-act="chat-open" data-uid="${c.id}">${ICON.chat} แชท${unread ? ` (${unread})` : ''}</button>
                </div>
              </td>
            </tr>`;
          }).join('') : '<tr><td colspan="7" class="empty">ไม่พบข้อมูลลูกค้า</td></tr>'}
        </tbody>
      </table>
    </div>
  </section>`;
};

/* ---------- 5. Live Chat ---------- */
Views.chat = (ui) => {
  const q = (ui.chatQuery || '').trim().toLowerCase();
  const customers = State.customers.filter(c => c.id !== State.admin.id);
  const threads = customers.map(c => {
    const msgs = State.chats.filter(m => m.customer_id === c.id);
    const last = msgs[msgs.length - 1] || null;
    const unread = msgs.filter(m => m.sender_role === 'customer' && !m.read_by_admin).length;
    return { c, msgs, last, unread, sortAt: last ? new Date(last.created_at).getTime() : 0 };
  }).filter(t => !q || `${t.c.first_name} ${t.c.last_name} ${t.c.email || ''} ${t.c.phone || ''}`.toLowerCase().includes(q))
    .sort((a, b) => b.unread - a.unread || b.sortAt - a.sortAt);

  const activeId = ui.chatUid || threads[0]?.c.id || null;
  const active = threads.find(t => t.c.id === activeId) || null;
  const activeOrders = active ? State.orders.filter(o => o.user_id === active.c.id).slice(0, 4) : [];

  return `
  <div class="chat-layout ${ui.chatMobileOpen ? 'mobile-thread' : ''}">
    <aside class="card chat-inbox">
      <div class="ci-head">
        <h3>รายชื่อลูกค้า</h3>
        <div class="search-box full">${ICON.search}<input id="chatSearch" placeholder="ค้นหาลูกค้าเพื่อแชท..." value="${esc(ui.chatQuery || '')}"></div>
      </div>
      <div class="ci-list">
        ${threads.length ? threads.map(t => `<button class="ci-item ${t.c.id === activeId ? 'active' : ''}" data-act="chat-select" data-uid="${t.c.id}">
          <div class="ci-avatar">${esc((t.c.first_name || 'C').charAt(0))}${isOnline(t.c.id) ? '<i class="dot-live"></i>' : ''}</div>
          <div class="ci-info">
            <div class="row-between"><b>${esc(t.c.first_name)} ${esc(t.c.last_name)}</b><small class="muted">${t.last ? fmtDT(t.last.created_at) : ''}</small></div>
            <p class="ci-prev">${t.last ? `${t.last.sender_role === 'admin' ? 'ร้าน: ' : ''}${esc(t.last.body)}` : esc(t.c.email || t.c.phone || 'เริ่มบทสนทนาใหม่')}</p>
          </div>
          ${t.unread ? `<b class="nav-badge bad">${t.unread}</b>` : ''}
        </button>`).join('') : '<p class="empty-sm">ยังไม่มีลูกค้าในระบบ</p>'}
      </div>
    </aside>

    <section class="card chat-thread">
      ${active ? `
        <div class="ct-head">
          <div class="row-gap">
            <button class="icon-btn back-inbox" data-act="chat-back" aria-label="กลับ">←</button>
            <div>
              <h3>${esc(active.c.first_name)} ${esc(active.c.last_name)} ${isOnline(active.c.id) ? '<span class="badge ok">ออนไลน์</span>' : ''}</h3>
              <small class="muted">${esc(active.c.email || '—')} · ${esc(active.c.phone || '—')}</small>
            </div>
          </div>
          <button class="btn btn-ghost btn-sm" data-act="cust-detail" data-uid="${active.c.id}">${ICON.eye} ข้อมูลลูกค้า</button>
        </div>

        ${activeOrders.length ? `<div class="ct-orders">
          <span>ออเดอร์ล่าสุด:</span>
          ${activeOrders.map(o => `<button class="chip-sm ${ui.chatOrderId === o.id ? 'on' : ''}" data-act="chat-tag-order" data-oid="${o.id}">${o.id} (${STATUS[o.status]?.label || o.status})</button>`).join('')}
        </div>` : ''}

        <div class="ct-messages" id="chatScroll">
          ${active.msgs.length ? active.msgs.map(m => `<div class="bubble ${m.sender_role === 'admin' ? 'me' : 'them'}">
            ${m.order_id ? `<span class="b-order">อ้างอิงออเดอร์ ${esc(m.order_id)}</span>` : ''}
            <p>${esc(m.body)}</p>
            <small>${fmtDT(m.created_at)}${m.sender_role === 'admin' ? (m.read_by_customer ? ' · อ่านแล้ว' : ' · ส่งแล้ว') : ''}</small>
          </div>`).join('') : '<div class="empty-sm">ยังไม่มีข้อความ เริ่มพิมพ์เพื่อแจ้งสถานะหรือสอบถามลูกค้าได้เลย</div>'}
        </div>

        <div class="quick-replies">
          ${QUICK_REPLIES.map((txt, i) => `<button type="button" class="qr-chip" data-act="chat-quick" data-i="${i}">${esc(txt)}</button>`).join('')}
        </div>

        <form class="ct-composer" id="chatForm" data-uid="${active.c.id}">
          ${ui.chatOrderId ? `<span class="tag-pill">อ้างอิง ${esc(ui.chatOrderId)} <button type="button" data-act="chat-clear-order">×</button></span>` : ''}
          <input name="body" id="chatInput" placeholder="พิมพ์ข้อความแจ้งลูกค้า (เช่น สถานะสลิป หรือเวลาจัดส่ง)..." autocomplete="off" required>
          <button class="btn btn-primary" type="submit">${ICON.send} <span>ส่ง</span></button>
        </form>
      ` : '<div class="empty">เลือกลูกค้าทางซ้ายเพื่อเริ่มแชท</div>'}
    </section>
  </div>`;
};

/* ---------- 6. Settings & Contact Messages ---------- */
Views.settings = () => {
  const s = State.settings;
  const days = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  const up = [];
  for (let i = 0; i < 7; i++) { const d = new Date(); d.setDate(d.getDate() + i); up.push([d, State.dayUsage[Api.isoDate(d)] || 0]); }

  return `
  <div class="grid2">
    <section class="card pad">
      <h3>การตรวจสอบสลิปและวันรับสินค้า</h3>
      <label class="switch-row">
        <div><b>อนุมัติสลิปด้วยแอดมินเอง (แนะนำ)</b><small class="muted">เมื่อเปิดไว้ สลิปทุกใบจะเข้าสถานะ "รอตรวจสลิป" ให้แอดมินตรวจและกดอนุมัติก่อนเตรียมจัดส่ง</small></div>
        <input type="checkbox" ${!s.auto_confirm_slip ? 'checked' : ''} data-setting="manual_slip">
      </label>
      <hr>
      <div class="grid2">
        <label class="field"><span>กำลังผลิตสูงสุดต่อวัน (ชิ้น)</span><input type="number" min="0" value="${s.capacity}" data-setting="capacity"></label>
        <label class="field"><span>สั่งล่วงหน้าอย่างน้อย (วัน)</span><input type="number" min="0" max="14" value="${s.lead_days}" data-setting="lead_days"></label>
      </div>
      <div class="field"><span>วันที่ร้านปิดทำการ</span>
        <div class="day-chips">${days.map((d, i) => `<label class="day-chip"><input type="checkbox" data-closed-day="${i}" ${(s.closed_days || []).includes(i) ? 'checked' : ''}><span>${d}</span></label>`).join('')}</div>
      </div>
    </section>

    <section class="card pad">
      <h3>คิวผลิต 7 วันข้างหน้า</h3>
      ${up.map(([d, n]) => `<div class="bar"><span>${d.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric', month: 'short' })}</span><div><i style="width:${Math.min(100, (n / Math.max(1, s.capacity)) * 100)}%"></i></div><b>${n}/${s.capacity}</b></div>`).join('')}
    </section>
  </div>

  <section class="card mt">
    <div class="pad" style="padding-bottom:10px"><h3>ข้อความจากหน้าติดต่อร้าน (${State.messages.length})</h3><p class="muted sm">ข้อความที่ลูกค้าส่งจากแบบฟอร์มหน้าติดต่อร้าน</p></div>
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>สถานะ</th><th>ผู้ติดต่อ</th><th>เบอร์โทร</th><th>ข้อความ</th><th>เวลา</th><th>จัดการ</th></tr></thead>
        <tbody>
          ${State.messages.length ? State.messages.map(m => `<tr>
            <td><span class="badge ${m.handled ? 'ok' : 'warn'}">${m.handled ? 'ตอบกลับแล้ว' : 'รอดำเนินการ'}</span></td>
            <td><b>${esc(m.name)}</b></td>
            <td><a href="tel:${esc(m.phone)}">${esc(m.phone)}</a></td>
            <td class="msg-cell">${esc(m.body)}</td>
            <td>${fmtDT(m.created_at)}</td>
            <td><button class="btn btn-soft btn-sm" data-act="msg-toggle" data-id="${m.id}" data-h="${m.handled ? '0' : '1'}">${m.handled ? 'ตั้งเป็นรอตอบ' : 'ทำเครื่องหมายตอบแล้ว'}</button></td>
          </tr>`).join('') : '<tr><td colspan="6" class="empty">ยังไม่มีข้อความติดต่อ</td></tr>'}
        </tbody>
      </table>
    </div>
  </section>`;
};
