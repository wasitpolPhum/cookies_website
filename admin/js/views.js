/* ====== Admin Portal Views & Monochrome SVG Icons ====== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => `${Number(n || 0).toLocaleString('th-TH')} บาท`;
const baht = n => `฿${Number(n || 0).toLocaleString('th-TH')}`;
const fmtDT = ts => ts ? new Date(ts).toLocaleString('th-TH', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
const fmtDate = iso => iso ? new Date(iso + 'T00:00:00').toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const fmtAddr = a => a ? `${a.line} ${a.sub || a.sub_district || ''} ${a.dist || a.district || ''} ${a.prov || a.province || ''} ${a.zip || ''}` : '—';

const ICON = {
  dash:     '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
  orders:   '<svg class="ico" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  payment:  '<svg class="ico" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><line x1="6" y1="15" x2="10" y2="15"/></svg>',
  box:      '<svg class="ico" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><polyline points="3.3 7 12 12 20.7 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg>',
  stock:    '<svg class="ico" viewBox="0 0 24 24"><path d="M3 7h18"/><path d="M3 12h18"/><path d="M3 17h18"/><circle cx="7" cy="7" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="10" cy="17" r="1.5"/></svg>',
  users:    '<svg class="ico" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  chat:     '<svg class="ico" viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z"/></svg>',
  chart:    '<svg class="ico" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>',
  history:  '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>',
  settings: '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  bell:     '<svg class="ico" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
  trend:    '<svg class="ico" viewBox="0 0 24 24"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
  truck:    '<svg class="ico" viewBox="0 0 24 24"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
  alert:    '<svg class="ico" viewBox="0 0 24 24"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  shield:   '<svg class="ico" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  plus:     '<svg class="ico" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  refresh:  '<svg class="ico" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.5 15a9 9 0 1 1-2.1-9.4L23 10"/></svg>',
  check:    '<svg class="ico" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',
  x:        '<svg class="ico" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  edit:     '<svg class="ico" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  trash:    '<svg class="ico" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>',
  upload:   '<svg class="ico" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  search:   '<svg class="ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
  send:     '<svg class="ico" viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
  eye:      '<svg class="ico" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
  ext:      '<svg class="ico" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
  logout:   '<svg class="ico" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
  menu:     '<svg class="ico" viewBox="0 0 24 24"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
  img:      '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
  phone:    '<svg class="ico" viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
  mail:     '<svg class="ico" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
  chevR:    '<svg class="ico" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>',
  chevL:    '<svg class="ico" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>'
};

const logoSVG = () => `<svg class="logo-svg" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="47" fill="var(--primary)"/>
  <circle cx="50" cy="50" r="40" fill="none" stroke="var(--soft)" stroke-width="2" opacity=".88"/>
  <text x="50" y="64" text-anchor="middle" font-family="SOV_PraePan,Georgia,serif" font-weight="700" font-size="42" fill="var(--bg)">CH</text>
</svg>`;

const pageLabel = h => {
  const k = (h || '').replace(/^#\/?/, '').split(/[/?]/)[0] || 'home';
  return ({ home: 'หน้าแรก', products: 'สินค้าทั้งหมด', cart: 'ตะกร้าสินค้า', checkout: 'เช็คเอาต์', payment: 'ชำระเงิน', upload: 'แจ้งโอนสลิป', orders: 'ประวัติคำสั่งซื้อ', order: 'ดูออเดอร์', profile: 'โปรไฟล์', contact: 'ติดต่อร้าน', 'admin-portal': 'หน้าแอดมิน' })[k] || k;
};

/* ---- Helpers ---- */
const unreadChatTotal = () => State.chats.filter(c => c.sender_role === 'customer' && !c.read_by_admin).length;
const unreadChatFor = uid => State.chats.filter(c => c.customer_id === uid && c.sender_role === 'customer' && !c.read_by_admin).length;
const reviewOrders = () => State.orders.filter(o => o.status === 'review');
const cancelReqOrders = () => State.orders.filter(o => o.status === 'cancel_requested');
const lowStockProducts = () => State.products.filter(p => p.stock <= (p.low_stock_threshold ?? 10));
const unreadContactCount = () => State.messages.filter(m => !m.handled).length;
const onlineList = () => Object.values(State.onlineMap);
const isOnline = uid => !!State.onlineMap[uid];
const customerOf = uid => State.customers.find(c => c.id === uid) || null;
const isPaidOrder = o => PAID_STATUSES.includes(o.status);

function getNotifications() {
  const list = [];
  const revs = reviewOrders();
  if (revs.length) {
    list.push({
      tone: 'warn', ico: ICON.payment,
      title: `มีสลิปรอตรวจสอบ ${revs.length} รายการ`,
      sub: `ล่าสุด ${revs[0].id} · ${revs[0].customer_name} (${baht(revs[0].total)})`,
      act: 'tab', k: 'payments'
    });
  }
  const cancels = cancelReqOrders();
  if (cancels.length) {
    list.push({
      tone: 'bad', ico: ICON.alert,
      title: `คำขอยกเลิกออเดอร์ ${cancels.length} รายการ`,
      sub: `${cancels[0].id} · ${cancels[0].cancel_reason || 'รอการพิจารณาจากแอดมิน'}`,
      act: 'go-cancels'
    });
  }
  const lows = lowStockProducts();
  if (lows.length) {
    const out = lows.filter(p => p.stock <= 0).length;
    list.push({
      tone: out ? 'bad' : 'warn', ico: ICON.stock,
      title: out ? `สินค้าหมด ${out} / ใกล้หมด ${lows.length} รายการ` : `สินค้าสต็อกใกล้หมด ${lows.length} รายการ`,
      sub: lows.slice(0, 2).map(p => `${p.name} (เหลือ ${p.stock})`).join(', '),
      act: 'tab', k: 'stock'
    });
  }
  const chatU = unreadChatTotal();
  if (chatU) {
    list.push({
      tone: 'info', ico: ICON.chat,
      title: `แชทลูกค้ายังไม่อ่าน ${chatU} ข้อความ`,
      sub: 'คลิกเพื่อเปิดห้องแชทและตอบกลับลูกค้า',
      act: 'tab', k: 'chat'
    });
  }
  const msgU = unreadContactCount();
  if (msgU) {
    list.push({
      tone: 'info', ico: ICON.mail,
      title: `ข้อความหน้าติดต่อร้าน ${msgU} รายการ`,
      sub: 'รอการติดต่อกลับจากทีมงาน',
      act: 'tab', k: 'settings'
    });
  }
  return list;
}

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
  const revCount = reviewOrders().length;
  const cancelCount = cancelReqOrders().length;
  const orderAlert = revCount + cancelCount;
  const lowCount = lowStockProducts().length;
  const chatUnread = unreadChatTotal();
  const msgUnread = unreadContactCount();
  const onCount = onlineList().length;
  const alerts = getNotifications();
  const alertTotal = revCount + cancelCount + lowCount + chatUnread + msgUnread;

  const nav = [
    { k: 'dash',      ico: ICON.dash,     label: 'ภาพรวมร้านค้า' },
    { k: 'orders',    ico: ICON.orders,   label: 'จัดการคำสั่งซื้อ',    badge: orderAlert, tone: cancelCount ? 'bad' : 'warn' },
    { k: 'payments',  ico: ICON.payment,  label: 'ตรวจสอบการชำระเงิน', badge: revCount,   tone: 'warn' },
    { k: 'products',  ico: ICON.box,      label: 'จัดการสินค้า' },
    { k: 'stock',     ico: ICON.stock,    label: 'จัดการสต็อก',         badge: lowCount,   tone: 'bad' },
    { k: 'customers', ico: ICON.users,    label: 'จัดการลูกค้า',        badge: onCount,    tone: 'ok' },
    { k: 'chat',      ico: ICON.chat,     label: 'แชทกับลูกค้า',        badge: chatUnread, tone: 'bad' },
    { k: 'reports',   ico: ICON.chart,    label: 'รายงานยอดขาย' },
    { k: 'logs',      ico: ICON.history,  label: 'ประวัติการทำรายการ' },
    { k: 'settings',  ico: ICON.settings, label: 'ตั้งค่าร้านค้า',       badge: msgUnread,  tone: 'info' }
  ];

  const meta = {
    dash:      ['ภาพรวมร้านค้า',         'จัดการออเดอร์ ดูแลลูกค้า และบริหารร้านได้ในที่เดียว'],
    orders:    ['จัดการคำสั่งซื้อ',        'ติดตามสถานะจัดส่ง ตรวจสอบออเดอร์ และจัดการคำขอยกเลิก'],
    payments:  ['ตรวจสอบการชำระเงิน',     'ตรวจสอบหลักฐานการโอนเงินและอนุมัติสลิปจากลูกค้า'],
    products:  ['จัดการสินค้า',           'เพิ่ม แก้ไขรูปภาพ จำนวนชิ้น ราคา และรายละเอียดสินค้า'],
    stock:     ['จัดการสต็อกสินค้า',       'ติดตามจำนวนคงเหลือ แจ้งเตือนสินค้าใกล้หมด และประวัติตัดสต็อก'],
    customers: ['จัดการลูกค้า',           'รายชื่อสมาชิก ผู้ที่กำลังออนไลน์ และประวัติการสั่งซื้อ'],
    chat:      ['แชทกับลูกค้า',           'ตอบแชทแบบเรียลไทม์พร้อมดูออเดอร์ของลูกค้าในหน้าเดียว'],
    reports:   ['รายงานยอดขาย',           'สรุปยอดขาย กำไรโดยประมาณ สินค้าขายดี และช่วงเวลายอดนิยม'],
    logs:      ['ประวัติการทำรายการ',      'บันทึกการทำงานของแอดมินทุกรายการเพื่อความโปร่งใส'],
    settings:  ['ตั้งค่าร้านค้า',          'ตั้งค่าวันรับสินค้า สิทธิ์แอดมิน และข้อความจากหน้าติดต่อร้าน']
  };
  const [title, sub] = meta[ui.tab] || ['Admin Console', ''];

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
        <a class="side-link" href="${STOREFRONT_URL}" target="_blank" rel="noopener">${ICON.ext}<span>เปิดดูหน้าร้านลูกค้า</span></a>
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
          <div class="top-title">
            <div class="top-title-row">
              <h1>${title}</h1>
              <span class="live-pill ${State.realtimeOk ? 'on' : ''}" title="${State.realtimeOk ? 'เชื่อมต่อ Realtime แล้ว' : 'กำลังเชื่อมต่อ'}"><i class="dot-live"></i>${State.realtimeOk ? 'สด' : '...'}</span>
            </div>
            <p class="top-sub hide-sm">${sub}</p>
          </div>
        </div>
        <div class="top-right">
          <form class="search-box global-search hide-md" id="globalSearchForm">
            ${ICON.search}
            <input id="globalSearch" placeholder="ค้นหาเลขออเดอร์, ชื่อลูกค้า..." value="${esc(ui.globalQuery || '')}">
          </form>
          <div class="notif-wrap">
            <button class="icon-btn notif-btn ${ui.notifOpen ? 'on' : ''}" data-act="notif-toggle" aria-label="การแจ้งเตือน" title="การแจ้งเตือน">
              ${ICON.bell}
              ${alertTotal > 0 ? `<b class="notif-dot">${alertTotal > 99 ? '99+' : alertTotal}</b>` : ''}
            </button>
            ${ui.notifOpen ? `<div class="notif-pop card">
              <div class="notif-head"><strong>การแจ้งเตือน</strong><span class="muted sm">${alerts.length} หัวข้อ</span></div>
              ${alerts.length ? `<div class="notif-list">${alerts.map(a => `<button class="notif-item" data-act="${a.act}" ${a.k ? `data-k="${a.k}"` : ''}>
                <span class="ni-ico ${a.tone}">${a.ico}</span>
                <div><b>${esc(a.title)}</b><small class="muted">${esc(a.sub)}</small></div>
              </button>`).join('')}</div>` : '<p class="empty-sm">ทุกอย่างเรียบร้อย ไม่มีรายการแจ้งเตือน</p>'}
            </div>` : ''}
          </div>
          <button class="icon-btn" data-act="refresh" title="รีเฟรชข้อมูลล่าสุด" aria-label="รีเฟรช">${ICON.refresh}</button>
          <button class="admin-chip hide-sm" data-act="tab" data-k="settings" title="${esc(State.admin.email)}">
            <span class="ac-av">${esc((State.admin.name || 'A').charAt(0).toUpperCase())}</span>
            <span>${esc(Api.myPerms().display_name || State.admin.name.split(' ')[0] || 'Admin')}</span>
          </button>
        </div>
      </header>

      <main class="content">
        ${Views[ui.tab](ui)}
      </main>
    </div>
  </div>`;
};

/* ---------- 1. Dashboard (ภาพรวมร้านค้า) ---------- */
Views.dash = (ui) => {
  const os = State.orders;
  const todayIso = Api.isoDate(new Date());
  const yestDate = new Date(); yestDate.setDate(yestDate.getDate() - 1);
  const yestIso = Api.isoDate(yestDate);

  const isDay = (o, iso) => o.created_at && Api.isoDate(new Date(o.created_at)) === iso;
  const todayOrders = os.filter(o => isDay(o, todayIso));
  const todaySales = todayOrders.filter(isPaidOrder).reduce((n, o) => n + Number(o.total || 0), 0);
  const yestSales = os.filter(o => isDay(o, yestIso) && isPaidOrder(o)).reduce((n, o) => n + Number(o.total || 0), 0);
  const totalSales = os.filter(isPaidOrder).reduce((n, o) => n + Number(o.total || 0), 0);
  const salesDelta = yestSales > 0 ? Math.round(((todaySales - yestSales) / yestSales) * 100) : null;

  const revList = reviewOrders();
  const cancelList = cancelReqOrders();
  const lowList = lowStockProducts();
  const activeProds = State.products.filter(p => p.active).length;

  // Slip preview index on right card
  const slipIdx = Math.min(ui.dashSlipIdx || 0, Math.max(0, revList.length - 1));
  const slipOrder = revList[slipIdx] || null;
  const slipCust = slipOrder ? customerOf(slipOrder.user_id) : null;
  const slipUrl = slipOrder?.slip_path ? State.slipUrls[slipOrder.slip_path] : '';
  const slipMatch = slipOrder && slipOrder.slip_amount != null && Math.abs(Number(slipOrder.slip_amount) - Number(slipOrder.total)) < 0.01;

  // Best-selling product
  const soldMap = {};
  os.filter(o => o.status !== 'cancelled').forEach(o => (o.order_items || []).forEach(i => {
    const key = i.product_id || i.name;
    if (!soldMap[key]) soldMap[key] = { id: i.product_id, name: i.name, qty: 0, rev: 0 };
    soldMap[key].qty += Number(i.qty || 0);
    soldMap[key].rev += Number(i.price || 0) * Number(i.qty || 0);
  }));
  const topList = Object.values(soldMap).sort((a, b) => b.qty - a.qty);
  const top1 = topList[0] || null;
  const top1Prod = top1 ? State.products.find(p => p.id === top1.id || p.name === top1.name) : null;

  // Latest customer (non-admin)
  const latestCust = State.customers.find(c => !ALLOWED_ADMINS.includes((c.email || '').toLowerCase())) || State.customers[0] || null;
  const latestCustOrders = latestCust ? os.filter(o => o.user_id === latestCust.id).length : 0;

  // Latest customer chat thread
  const custChats = State.chats.filter(c => c.customer_id !== State.admin.id);
  const lastChatMsg = custChats[custChats.length - 1] || null;
  const lastChatUid = lastChatMsg?.customer_id || null;
  const lastChatCust = lastChatUid ? customerOf(lastChatUid) : null;
  const lastChatPair = lastChatUid ? State.chats.filter(m => m.customer_id === lastChatUid).slice(-2) : [];

  return `
  ${cancelList.length ? `<div class="alert-strip bad">
    <div class="row-gap">${ICON.alert}<span>มีคำขอยกเลิกออเดอร์รอพิจารณา <b>${cancelList.length} รายการ</b></span></div>
    <button class="btn btn-sm btn-ghost" data-act="go-cancels">ตรวจสอบคำขอยกเลิก</button>
  </div>` : ''}

  <section class="kpi-row">
    <div class="kpi-card">
      <div class="kpi-ico cocoa">${ICON.trend}</div>
      <div class="kpi-body">
        <small>ยอดขายวันนี้</small>
        <b>${baht(todaySales)}</b>
        <span class="${salesDelta !== null && salesDelta < 0 ? 'bad-txt' : 'ok-txt'}">${salesDelta !== null ? `${salesDelta >= 0 ? '+' : ''}${salesDelta}% เทียบเมื่อวาน` : `ยอดขายรวม ${baht(totalSales)}`}</span>
      </div>
    </div>

    <button class="kpi-card clickable" data-act="tab" data-k="orders">
      <div class="kpi-ico info">${ICON.orders}</div>
      <div class="kpi-body">
        <small>ออเดอร์ใหม่วันนี้</small>
        <b>${todayOrders.length} <em>รายการ</em></b>
        <span>ทั้งหมด ${os.length} ออเดอร์</span>
      </div>
    </button>

    <button class="kpi-card clickable" data-act="tab" data-k="payments">
      <div class="kpi-ico warn">${ICON.payment}</div>
      <div class="kpi-body">
        <small>รอตรวจสอบสลิป</small>
        <b>${revList.length} <em>รายการ</em></b>
        <span class="${revList.length ? 'warn-txt' : ''}">${revList.length ? 'คลิกเพื่อตรวจสลิป' : 'ตรวจสอบครบแล้ว'}</span>
      </div>
    </button>

    <button class="kpi-card clickable" data-act="tab" data-k="stock">
      <div class="kpi-ico soft">${ICON.box}</div>
      <div class="kpi-body">
        <small>สินค้าทั้งหมด</small>
        <b>${State.products.length} <em>รายการ</em></b>
        <span class="${lowList.length ? 'bad-txt' : 'ok-txt'}">${lowList.length ? `สต็อกใกล้หมด ${lowList.length} รายการ` : `เปิดขาย ${activeProds} รายการ`}</span>
      </div>
    </button>
  </section>

  <section class="dash-mid mt">
    <div class="card pad-m">
      <div class="sec-head">
        <div class="sec-title">${ICON.orders}<h2>คำสั่งซื้อล่าสุด</h2></div>
        <button class="link-btn" data-act="tab" data-k="orders">ดูทั้งหมด ${ICON.chevR}</button>
      </div>
      <div class="table-wrap mt-s">
        <table class="table compact">
          <thead><tr><th>เลขที่ออเดอร์</th><th>ลูกค้า</th><th>วันที่สั่งซื้อ</th><th>ยอดชำระ</th><th>สถานะ</th><th>จัดการ</th></tr></thead>
          <tbody>
            ${os.length ? os.slice(0, 6).map(o => {
              const st = STATUS[o.status] || { short: o.status, tone: '' };
              const c = customerOf(o.user_id);
              const needsAct = o.status === 'review' || o.status === 'cancel_requested';
              return `<tr>
                <td><strong class="ord-id">${o.id}</strong></td>
                <td>
                  <div class="t-cust"><b>${esc(o.customer_name)}</b>
                  <small class="muted">${esc(c?.email || '')}${c?.email && o.phone ? ' · ' : ''}${esc(o.phone || '')}</small></div>
                </td>
                <td class="nowrap">${fmtDT(o.created_at)}</td>
                <td class="nowrap"><b>${baht(o.total)}</b></td>
                <td><span class="badge ${st.tone}">${st.short}</span></td>
                <td><button class="btn btn-sm ${needsAct ? 'btn-primary' : 'btn-ghost'}" data-act="open-order" data-id="${o.id}">${needsAct ? 'ตรวจสอบ' : 'ดูรายละเอียด'}</button></td>
              </tr>`;
            }).join('') : '<tr><td colspan="6" class="empty-sm">ยังไม่มีคำสั่งซื้อ</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card pad-m slip-spotlight">
      <div class="sec-head">
        <div class="sec-title">${ICON.payment}<h2>รอตรวจสอบการชำระเงิน</h2></div>
        <button class="link-btn" data-act="tab" data-k="payments">ดูทั้งหมด ${ICON.chevR}</button>
      </div>

      ${slipOrder ? `
        ${revList.length > 1 ? `<div class="slip-pager">
          <span class="muted sm">รายการที่ ${slipIdx + 1} จาก ${revList.length}</span>
          <div class="row-gap">
            <button class="icon-btn xs" data-act="dash-slip-prev" aria-label="ก่อนหน้า">${ICON.chevL}</button>
            <button class="icon-btn xs" data-act="dash-slip-next" aria-label="ถัดไป">${ICON.chevR}</button>
          </div>
        </div>` : ''}
        <div class="spot-grid mt-s">
          <div class="spot-img-box">
            ${slipUrl
              ? `<img src="${slipUrl}" alt="สลิป ${slipOrder.id}" data-act="zoom-img" data-src="${slipUrl}" title="คลิกเพื่อขยายเต็มจอ">`
              : '<div class="slip-loading">กำลังโหลดสลิป...</div>'}
          </div>
          <div class="spot-info">
            <div class="spot-oid">เลขที่ออเดอร์: <b>${slipOrder.id}</b></div>
            <div class="spot-name">${esc(slipOrder.customer_name)}</div>
            <div class="spot-meta">${ICON.phone}<span>${esc(slipOrder.phone || '—')}</span></div>
            <div class="spot-meta">${ICON.mail}<span>${esc(slipCust?.email || '—')}</span></div>
            <div class="spot-amt">
              <div><small class="muted">ยอดออเดอร์</small><b>${baht(slipOrder.total)}</b></div>
              <div><small class="muted">ยอดที่แจ้ง</small><b>${baht(slipOrder.slip_amount)}</b></div>
            </div>
            <span class="badge ${slipMatch ? 'ok' : 'bad'}">${slipMatch ? 'ยอดโอนตรงกัน' : 'ยอดโอนไม่ตรง'}</span>
            <div class="spot-btns">
              <button class="btn btn-primary btn-block" data-act="order-approve" data-id="${slipOrder.id}" ${Api.can('can_approve_slip') ? '' : 'disabled'}>${ICON.check} อนุมัติการชำระเงิน</button>
              <button class="btn btn-ghost btn-block" data-act="order-reject-modal" data-id="${slipOrder.id}" ${Api.can('can_approve_slip') ? '' : 'disabled'}>${ICON.x} ปฏิเสธ</button>
            </div>
          </div>
        </div>
      ` : `<div class="empty-box">
        <div class="eb-ico">${ICON.check}</div>
        <b>ไม่มีสลิปรอตรวจสอบ</b>
        <p class="muted sm">สลิปทั้งหมดได้รับการตรวจสอบเรียบร้อยแล้ว</p>
      </div>`}
    </div>
  </section>

  <section class="dash-bot mt">
    <div class="card pad-m">
      <div class="sec-head">
        <div class="sec-title">${ICON.chart}<h3>สินค้าขายดีประจำร้าน</h3></div>
        <button class="link-btn" data-act="tab" data-k="reports">ดูทั้งหมด ${ICON.chevR}</button>
      </div>
      ${top1 ? `<div class="best-box mt-s">
        <div class="best-thumb">
          ${top1Prod?.image_url ? `<img src="${esc(top1Prod.image_url)}" alt="${esc(top1.name)}">` : `<div class="best-fallback">${ICON.box}</div>`}
        </div>
        <div class="best-info">
          <b>${esc(top1.name)}</b>
          <p class="muted sm">ยอดขาย <strong>${top1.qty.toLocaleString('th-TH')}</strong> รายการ · ${baht(top1.rev)}</p>
          <span class="badge warn">ขายดีอันดับ 1</span>
        </div>
      </div>` : '<p class="empty-sm">ยังไม่มีข้อมูลยอดขาย</p>'}
    </div>

    <div class="card pad-m">
      <div class="sec-head">
        <div class="sec-title">${ICON.users}<h3>ข้อมูลลูกค้าล่าสุด</h3></div>
        <button class="link-btn" data-act="tab" data-k="customers">ดูทั้งหมด ${ICON.chevR}</button>
      </div>
      ${latestCust ? `<div class="cust-mini mt-s">
        <div class="cm-left">
          <div class="cm-av">${esc((latestCust.first_name || 'C').charAt(0))}</div>
          <div class="cm-det">
            <b>${esc(latestCust.first_name)} ${esc(latestCust.last_name)}</b>
            <small class="muted">${esc(latestCust.email || '—')}</small>
            <small class="muted">${esc(latestCust.phone || '—')}</small>
          </div>
        </div>
        <div class="cm-stat">
          <small class="muted">ออเดอร์ทั้งหมด</small>
          <b>${latestCustOrders} ครั้ง</b>
        </div>
      </div>` : '<p class="empty-sm">ยังไม่มีข้อมูลลูกค้า</p>'}
    </div>

    <div class="card pad-m">
      <div class="sec-head">
        <div class="sec-title">${ICON.chat}<h3>แชทจากลูกค้า</h3></div>
        <button class="link-btn" data-act="tab" data-k="chat">ดูทั้งหมด ${ICON.chevR}</button>
      </div>
      ${lastChatPair.length ? `<div class="chat-mini mt-s">
        <div class="cm-who"><b>${esc(lastChatCust ? `${lastChatCust.first_name} ${lastChatCust.last_name}` : 'ลูกค้า')}</b>
          <button class="link-btn sm" data-act="chat-open" data-uid="${lastChatUid}">ตอบแชท</button>
        </div>
        ${lastChatPair.map(m => `<div class="mini-bub ${m.sender_role === 'admin' ? 'me' : 'them'}">
          <span>${esc(m.body)}</span><small>${new Date(m.created_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.</small>
        </div>`).join('')}
      </div>` : '<p class="empty-sm">ยังไม่มีข้อความแชทจากลูกค้า</p>'}
    </div>
  </section>`;
};

/* ---------- 2. Orders & Shipment Tracking (จัดการคำสั่งซื้อ) ---------- */
Views.orders = (ui) => {
  const q = (ui.orderQuery || '').trim().toLowerCase();
  let list = State.orders;
  if (ui.orderFilter !== 'all') {
    if (ui.orderFilter === 'preparing') list = list.filter(o => o.status === 'preparing' || o.status === 'paid');
    else list = list.filter(o => o.status === ui.orderFilter);
  }
  if (q) list = list.filter(o => {
    const c = customerOf(o.user_id);
    return `${o.id} ${o.customer_name} ${o.phone} ${c?.email || ''}`.toLowerCase().includes(q);
  });

  const countOf = k => {
    if (k === 'all') return State.orders.length;
    if (k === 'preparing') return State.orders.filter(o => o.status === 'preparing' || o.status === 'paid').length;
    return State.orders.filter(o => o.status === k).length;
  };
  const filters = [
    ['all', 'ทั้งหมด'],
    ['review', 'รอตรวจสลิป'],
    ['cancel_requested', 'คำขอยกเลิก'],
    ['pending', 'รอชำระเงิน'],
    ['preparing', 'กำลังเตรียม'],
    ['packed', 'แพ็กแล้ว'],
    ['shipping', 'จัดส่งแล้ว'],
    ['delivered', 'สำเร็จ'],
    ['cancelled', 'ยกเลิก']
  ];

  const nextStepFor = st => {
    if (st === 'paid') return TRACKING_STEPS[0];
    const i = TRACKING_STEPS.findIndex(s => s.key === st);
    return i >= 0 && i < TRACKING_STEPS.length - 1 ? TRACKING_STEPS[i + 1] : null;
  };

  return `
  <div class="toolbar">
    <div class="pills">${filters.map(([k, t]) => {
      const cnt = countOf(k);
      const urgent = k === 'cancel_requested' && cnt > 0 ? 'urgent' : '';
      return `<button class="pill ${ui.orderFilter === k ? 'on' : ''} ${urgent}" data-act="order-filter" data-k="${k}">${t} <b>${cnt}</b></button>`;
    }).join('')}</div>
    <div class="search-box">${ICON.search}<input id="orderSearch" placeholder="ค้นหาเลขออเดอร์ ชื่อ อีเมล เบอร์โทร..." value="${esc(ui.orderQuery || '')}"></div>
  </div>

  <div class="order-stack">
    ${list.length ? list.map(o => {
      const open = ui.openOrderId === o.id;
      const st = STATUS[o.status] || { label: o.status, tone: '', step: 0 };
      const c = customerOf(o.user_id);
      const slipUrl = o.slip_path ? State.slipUrls[o.slip_path] : '';
      const amtMatch = o.slip_amount != null && Math.abs(Number(o.slip_amount) - Number(o.total)) < 0.01;
      const pickupTime = o.pickup_time === 'สะดวกทุกเวลา' ? 'สะดวกทุกเวลา' : `เวลา ${esc(o.pickup_time)} น.`;
      const nextStep = nextStepFor(o.status);
      const canManage = Api.can('can_manage_orders');
      const canSlip = Api.can('can_approve_slip');

      return `<article class="card order-item ${o.status === 'review' ? 'is-review' : ''} ${o.status === 'cancel_requested' ? 'is-cancel' : ''}">
        <div class="order-head" data-act="order-toggle" data-id="${o.id}">
          <div class="oh-left">
            <div class="oh-top">
              <strong>${o.id}</strong>
              <span class="badge ${st.tone}">${st.label}</span>
              ${o.slip_path ? '<span class="badge info">มีสลิป</span>' : ''}
              ${o.tracking_note ? `<span class="badge">${ICON.truck} ${esc(o.tracking_note)}</span>` : ''}
            </div>
            <div class="oh-meta">${esc(o.customer_name)} · ${esc(c?.email || '—')} · ${esc(o.phone || '—')}</div>
            <div class="oh-sub">สั่งเมื่อ ${fmtDT(o.created_at)} · รับสินค้า: ${fmtDate(o.pickup_date)} ${pickupTime} · ${(o.order_items || []).reduce((n, i) => n + i.qty, 0)} รายการ</div>
          </div>
          <div class="oh-right">
            <b class="oh-total">${baht(o.total)}</b>
            <span class="oh-chev">${open ? 'ซ่อนรายละเอียด' : 'ดูรายละเอียด / จัดการ'}</span>
          </div>
        </div>

        ${open ? `<div class="order-body">
          ${o.status === 'cancel_requested' ? `<div class="cancel-review-box">
            <div>
              <b>ลูกค้าส่งคำขอยกเลิกออเดอร์นี้</b>
              <p class="sm">เหตุผลจากลูกค้า: "${esc(o.cancel_reason || 'ไม่ระบุเหตุผล')}" (สถานะก่อนหน้า: ${STATUS[o.prev_status]?.label || o.prev_status || '—'})</p>
            </div>
            <div class="row-gap">
              <button class="btn btn-bad btn-sm" data-act="cancel-approve" data-id="${o.id}" ${canManage ? '' : 'disabled'}>${ICON.check} อนุมัติการยกเลิก (คืนสต็อก)</button>
              <button class="btn btn-ghost btn-sm" data-act="cancel-decline" data-id="${o.id}" ${canManage ? '' : 'disabled'}>${ICON.x} ปฏิเสธคำขอยกเลิก</button>
            </div>
          </div>` : ''}

          ${st.step >= 2 ? `<div class="track-box">
            <div class="row-between">
              <span class="track-title">${ICON.truck} <b>สถานะการจัดส่ง (ลูกค้าเห็นแบบเรียลไทม์)</b></span>
              ${nextStep ? `<button class="btn btn-primary btn-sm" data-act="order-step" data-id="${o.id}" data-s="${nextStep.key}" ${canManage ? '' : 'disabled'}>${nextStep.nextBtn} ${ICON.chevR}</button>` : '<span class="badge ok">ส่งมอบสำเร็จแล้ว</span>'}
            </div>
            <div class="track-steps">
              ${TRACKING_STEPS.map(ts => {
                const tsStep = STATUS[ts.key].step;
                const done = st.step >= tsStep;
                const current = o.status === ts.key || (o.status === 'paid' && ts.key === 'preparing');
                return `<button type="button" class="t-step ${done ? 'done' : ''} ${current ? 'cur' : ''}" data-act="order-step" data-id="${o.id}" data-s="${ts.key}" ${canManage ? '' : 'disabled'}>
                  <i>${done ? ICON.check : ''}</i><span>${ts.label}</span>
                </button>`;
              }).join('')}
            </div>
            <form class="track-note-form" data-track-form="${o.id}">
              <input name="tracking_note" value="${esc(o.tracking_note || '')}" placeholder="บันทึกเลขพัสดุ / ชื่อขนส่ง / หมายเหตุการจัดส่ง (ลูกค้าจะเห็นในหน้าติดตามออเดอร์)..." ${canManage ? '' : 'disabled'}>
              <button class="btn btn-soft btn-sm" type="submit" ${canManage ? '' : 'disabled'}>บันทึกข้อมูลจัดส่ง</button>
            </form>
          </div>` : ''}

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
              ${(o.order_events || []).length ? `<div class="ev-list">
                <b>ประวัติสถานะ</b>
                <ul>${o.order_events.slice().sort((a, b) => new Date(b.at) - new Date(a.at)).map(e => `<li><span>${STATUS[e.status]?.label || e.status}</span><small class="muted">${fmtDT(e.at)}</small></li>`).join('')}</ul>
              </div>` : ''}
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
            ${(o.status === 'review' || o.status === 'pending') ? `<button class="btn btn-ok" data-act="order-approve" data-id="${o.id}" ${canSlip ? '' : 'disabled'}>${ICON.check} อนุมัติสลิป (กำลังเตรียมสินค้า)</button>` : ''}
            ${(o.status === 'review' && o.slip_path) ? `<button class="btn btn-warn" data-act="order-reject-modal" data-id="${o.id}" ${canSlip ? '' : 'disabled'}>${ICON.x} ปฏิเสธสลิป / ขอส่งใหม่</button>` : ''}
            ${o.user_id ? `<button class="btn btn-soft" data-act="chat-open" data-uid="${o.user_id}" data-oid="${o.id}">${ICON.chat} แชทบอกลูกค้า</button>` : ''}
            ${(o.status !== 'cancelled' && o.status !== 'delivered' && o.status !== 'cancel_requested') ? `<button class="btn btn-ghost bad-txt" data-act="order-cancel" data-id="${o.id}" ${canManage ? '' : 'disabled'}>ยกเลิกออเดอร์</button>` : ''}
          </div>
        </div>` : ''}
      </article>`;
    }).join('') : '<div class="card pad empty">ไม่พบคำสั่งซื้อในหมวดนี้</div>'}
  </div>`;
};

/* ---------- 3. Payment Slip Review Queue (ตรวจสอบการชำระเงิน) ---------- */
Views.payments = (ui) => {
  const mode = ui.payTab || 'pending';
  const pending = reviewOrders();
  const checked = State.orders.filter(o => o.slip_path && o.status !== 'review');
  const list = mode === 'pending' ? pending : checked;
  const canSlip = Api.can('can_approve_slip');

  return `
  <div class="toolbar">
    <div class="pills">
      <button class="pill ${mode === 'pending' ? 'on' : ''}" data-act="pay-tab" data-k="pending">รอตรวจสอบ <b>${pending.length}</b></button>
      <button class="pill ${mode === 'checked' ? 'on' : ''}" data-act="pay-tab" data-k="checked">ตรวจแล้วทั้งหมด <b>${checked.length}</b></button>
    </div>
  </div>

  ${list.length ? `<div class="pay-grid">${list.map(o => {
    const c = customerOf(o.user_id);
    const slipUrl = o.slip_path ? State.slipUrls[o.slip_path] : '';
    const match = o.slip_amount != null && Math.abs(Number(o.slip_amount) - Number(o.total)) < 0.01;
    const st = STATUS[o.status] || { label: o.status, tone: '' };
    return `<article class="card pay-card">
      <div class="pay-img">
        ${slipUrl ? `<img src="${slipUrl}" alt="สลิป ${o.id}" data-act="zoom-img" data-src="${slipUrl}" title="คลิกเพื่อขยาย">` : '<div class="slip-loading">กำลังโหลดสลิป...</div>'}
      </div>
      <div class="pay-body">
        <div class="row-between">
          <div><strong class="ord-id">${o.id}</strong><span class="badge ${st.tone}" style="margin-left:8px">${st.label}</span></div>
          <small class="muted">${fmtDT(o.slip_at || o.created_at)}</small>
        </div>
        <div class="pay-cust">
          <b>${esc(o.customer_name)}</b>
          <span class="muted sm">${esc(c?.email || '—')} · ${esc(o.phone || '—')}</span>
        </div>
        <div class="pay-items">${(o.order_items || []).map(i => `${esc(i.name)} × ${i.qty}`).join(', ')}</div>
        <div class="pay-compare">
          <div><small class="muted">ยอดออเดอร์จริง</small><b>${money(o.total)}</b></div>
          <div><small class="muted">ยอดที่ลูกค้าแจ้ง</small><b>${money(o.slip_amount)}</b></div>
          <span class="badge ${match ? 'ok' : 'bad'}">${match ? 'ยอดตรงกัน' : 'ยอดไม่ตรง'}</span>
        </div>
        <div class="row-gap mt-s">
          ${o.status === 'review' ? `
            <button class="btn btn-primary" data-act="order-approve" data-id="${o.id}" ${canSlip ? '' : 'disabled'}>${ICON.check} อนุมัติการชำระเงิน</button>
            <button class="btn btn-ghost" data-act="order-reject-modal" data-id="${o.id}" ${canSlip ? '' : 'disabled'}>${ICON.x} ปฏิเสธสลิป</button>
          ` : ''}
          <button class="btn btn-soft btn-sm" data-act="open-order" data-id="${o.id}">${ICON.eye} ดูออเดอร์</button>
          ${o.user_id ? `<button class="btn btn-ghost btn-sm" data-act="chat-open" data-uid="${o.user_id}" data-oid="${o.id}">${ICON.chat} แชท</button>` : ''}
        </div>
      </div>
    </article>`;
  }).join('')}</div>` : `<div class="card pad empty">${mode === 'pending' ? 'ไม่มีสลิปรอตรวจสอบในขณะนี้' : 'ยังไม่มีประวัติการตรวจสลิป'}</div>`}`;
};

/* ---------- 4. Products CRUD (จัดการสินค้า) ---------- */
Views.products = (ui) => {
  const q = (ui.prodQuery || '').trim().toLowerCase();
  let list = State.products;
  if (ui.prodCat !== 'all') list = list.filter(p => p.cat === ui.prodCat);
  if (q) list = list.filter(p => `${p.id} ${p.name} ${p.flavor} ${p.description}`.toLowerCase().includes(q));

  const cats = [['all', 'ทั้งหมด'], ...Object.entries(CATS).map(([k, v]) => [k, v.short])];
  const canProd = Api.can('can_manage_products');
  const canStock = Api.can('can_manage_stock');

  return `
  <div class="toolbar">
    <div class="pills">${cats.map(([k, t]) => `<button class="pill ${ui.prodCat === k ? 'on' : ''}" data-act="prod-cat" data-k="${k}">${t}</button>`).join('')}</div>
    <div class="row-gap">
      <div class="search-box">${ICON.search}<input id="prodSearch" placeholder="ค้นหาชื่อสินค้า รสชาติ..." value="${esc(ui.prodQuery || '')}"></div>
      <button class="btn btn-primary" data-act="prod-new" ${canProd ? '' : 'disabled'}>${ICON.plus} เพิ่มสินค้าใหม่</button>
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
          <label><span>ราคา (฿)</span><input type="number" min="0" value="${p.price}" data-qprod="${p.id}" data-f="price" ${canProd ? '' : 'disabled'}></label>
          <label><span>จำนวนชิ้น</span><input type="number" min="1" value="${p.pieces}" data-qprod="${p.id}" data-f="pieces" ${canProd ? '' : 'disabled'}></label>
          <label><span>สต็อก</span><input type="number" min="0" value="${p.stock}" data-qprod="${p.id}" data-f="stock" ${canStock ? '' : 'disabled'}></label>
        </div>

        <div class="prod-foot">
          <label class="switch"><input type="checkbox" ${p.active ? 'checked' : ''} data-qprod="${p.id}" data-f="active" ${canProd ? '' : 'disabled'}><span>${p.active ? 'เปิดขาย' : 'ซ่อนอยู่'}</span></label>
          <div class="row-gap">
            <button class="btn btn-soft btn-sm" data-act="prod-edit" data-id="${p.id}" ${canProd ? '' : 'disabled'}>${ICON.edit} แก้ไข / รูป</button>
            <button class="icon-btn bad-txt" data-act="prod-del" data-id="${p.id}" title="ลบสินค้า" ${canProd ? '' : 'disabled'}>${ICON.trash}</button>
          </div>
        </div>
      </div>
    </article>`).join('') : '<div class="card pad empty">ไม่พบสินค้า</div>'}
  </div>`;
};

/* ---------- 5. Stock & Inventory Logs (จัดการสต็อก) ---------- */
Views.stock = (ui) => {
  const q = (ui.stockQuery || '').trim().toLowerCase();
  const outList = State.products.filter(p => p.stock <= 0);
  const lowOnly = State.products.filter(p => p.stock > 0 && p.stock <= (p.low_stock_threshold ?? 10));
  const okList = State.products.filter(p => p.stock > (p.low_stock_threshold ?? 10));
  const canStock = Api.can('can_manage_stock');

  let prods = State.products;
  if (ui.stockFilter === 'low') prods = lowStockProducts();
  else if (ui.stockFilter === 'out') prods = outList;
  if (q) prods = prods.filter(p => `${p.id} ${p.name} ${p.flavor}`.toLowerCase().includes(q));

  return `
  <section class="kpi-row">
    <div class="kpi-card"><div class="kpi-ico cocoa">${ICON.box}</div><div class="kpi-body"><small>สินค้าทั้งหมด</small><b>${State.products.length}</b><span>รายการในระบบ</span></div></div>
    <div class="kpi-card"><div class="kpi-ico ok">${ICON.check}</div><div class="kpi-body"><small>สต็อกปกติ</small><b>${okList.length}</b><span>พร้อมจำหน่าย</span></div></div>
    <button class="kpi-card clickable" data-act="stock-filter" data-k="low"><div class="kpi-ico warn">${ICON.alert}</div><div class="kpi-body"><small>สต็อกใกล้หมด</small><b>${lowOnly.length}</b><span>ถึงเกณฑ์แจ้งเตือน</span></div></button>
    <button class="kpi-card clickable" data-act="stock-filter" data-k="out"><div class="kpi-ico bad">${ICON.x}</div><div class="kpi-body"><small>สินค้าหมด</small><b>${outList.length}</b><span>ไม่สามารถสั่งซื้อได้</span></div></button>
  </section>

  ${(lowOnly.length + outList.length) ? `<div class="alert-strip warn mt">
    <div class="row-gap">${ICON.alert}<span>ระบบตัดสต็อกอัตโนมัติเมื่อลูกค้าสั่งซื้อ และคืนสต็อกเมื่อยกเลิก · ตอนนี้มีสินค้าใกล้หมด/หมด <b>${lowOnly.length + outList.length} รายการ</b></span></div>
  </div>` : ''}

  <section class="card mt">
    <div class="pad-m toolbar" style="margin-bottom:0">
      <div class="pills">
        <button class="pill ${(ui.stockFilter || 'all') === 'all' ? 'on' : ''}" data-act="stock-filter" data-k="all">ทั้งหมด <b>${State.products.length}</b></button>
        <button class="pill ${ui.stockFilter === 'low' ? 'on' : ''}" data-act="stock-filter" data-k="low">ใกล้หมด/หมด <b>${lowOnly.length + outList.length}</b></button>
        <button class="pill ${ui.stockFilter === 'out' ? 'on' : ''}" data-act="stock-filter" data-k="out">สินค้าหมด <b>${outList.length}</b></button>
      </div>
      <div class="search-box">${ICON.search}<input id="stockSearch" placeholder="ค้นหาสินค้าในคลัง..." value="${esc(ui.stockQuery || '')}"></div>
    </div>
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>สินค้า</th><th>ประเภท</th><th>คงเหลือ</th><th>เกณฑ์แจ้งเตือน</th><th>สถานะ</th><th>จัดการสต็อก</th></tr></thead>
        <tbody>
          ${prods.length ? prods.map(p => {
            const th = p.low_stock_threshold ?? 10;
            const stTone = p.stock <= 0 ? 'bad' : p.stock <= th ? 'warn' : 'ok';
            const stTxt = p.stock <= 0 ? 'สินค้าหมด' : p.stock <= th ? 'ใกล้หมด' : 'ปกติ';
            const pct = Math.min(100, Math.round((p.stock / Math.max(th * 3, 20)) * 100));
            return `<tr>
              <td><div class="row-gap">
                ${p.image_url ? `<img class="mini-thumb" src="${esc(p.image_url)}" alt="">` : `<div class="mini-thumb fb">${ICON.box}</div>`}
                <div><b>${esc(p.name)}</b><br><small class="muted">${esc(p.flavor)} · #${esc(p.id)}</small></div>
              </div></td>
              <td>${CATS[p.cat]?.short || p.cat}</td>
              <td>
                <div class="stock-cell">
                  <b>${p.stock} ${CATS[p.cat]?.unit || ''}</b>
                  <div class="mini-bar"><i class="${stTone}" style="width:${pct}%"></i></div>
                </div>
              </td>
              <td><input class="sm-num" type="number" min="0" value="${th}" data-qprod="${p.id}" data-f="low_stock_threshold" ${canStock ? '' : 'disabled'}></td>
              <td><span class="badge ${stTone}">${stTxt}</span></td>
              <td>
                <div class="row-gap">
                  <button class="btn btn-primary btn-sm" data-act="stock-modal" data-id="${p.id}" data-mode="add" ${canStock ? '' : 'disabled'}>${ICON.plus} เติมสต็อก</button>
                  <button class="btn btn-ghost btn-sm" data-act="stock-modal" data-id="${p.id}" data-mode="sub" ${canStock ? '' : 'disabled'}>ปรับลด</button>
                </div>
              </td>
            </tr>`;
          }).join('') : '<tr><td colspan="6" class="empty-sm">ไม่พบสินค้า</td></tr>'}
        </tbody>
      </table>
    </div>
  </section>

  <section class="card mt">
    <div class="pad-m" style="padding-bottom:10px">
      <h3>ประวัติการตัด / เติมสต็อกล่าสุด (${State.inventoryLogs.length})</h3>
      <p class="muted sm">บันทึกอัตโนมัติทุกครั้งที่มีการสั่งซื้อ ยกเลิกออเดอร์ หรือแอดมินปรับยอดสต็อก</p>
    </div>
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>วัน-เวลา</th><th>สินค้า</th><th>เปลี่ยนแปลง</th><th>คงเหลือหลังปรับ</th><th>ประเภท</th><th>รายละเอียด / ออเดอร์</th><th>ผู้ดำเนินการ</th></tr></thead>
        <tbody>
          ${State.inventoryLogs.length ? State.inventoryLogs.slice(0, 40).map(l => {
            const rm = STOCK_REASONS[l.reason] || { label: l.reason, tone: '' };
            const pos = l.change_qty > 0;
            return `<tr>
              <td class="nowrap">${fmtDT(l.created_at)}</td>
              <td><b>${esc(l.product_name)}</b></td>
              <td><b class="${pos ? 'ok-txt' : 'bad-txt'}">${pos ? '+' : ''}${l.change_qty}</b></td>
              <td>${l.stock_after}</td>
              <td><span class="badge ${rm.tone}">${rm.label}</span></td>
              <td>${l.order_id ? `<button class="link-inline" data-act="open-order" data-id="${l.order_id}">${esc(l.order_id)}</button> · ` : ''}<span class="muted sm">${esc(l.note || '—')}</span></td>
              <td class="sm muted">${esc(l.actor_email || 'system')}</td>
            </tr>`;
          }).join('') : '<tr><td colspan="7" class="empty-sm">ยังไม่มีประวัติการเคลื่อนไหวสต็อก</td></tr>'}
        </tbody>
      </table>
    </div>
  </section>`;
};

/* ---------- 6. Customers & Online Visitors (จัดการลูกค้า) ---------- */
Views.customers = (ui) => {
  const q = (ui.custQuery || '').trim().toLowerCase();
  const online = onlineList();
  let list = State.customers;
  if (q) list = list.filter(c => `${c.first_name} ${c.last_name} ${c.email || ''} ${c.phone || ''}`.toLowerCase().includes(q));

  return `
  <section class="card pad-m">
    <div class="row-between">
      <div><h3><i class="dot-live"></i> ผู้ที่กำลังเข้าใช้งานหน้าร้านตอนนี้ (${online.length} คน)</h3><p class="muted sm">อัปเดตอัตโนมัติแบบเรียลไทม์ผ่าน Supabase Presence</p></div>
    </div>
    ${online.length ? `<div class="online-grid mt-s">${online.map(u => `<div class="online-card">
      <i class="dot-live"></i>
      <div class="oc-info"><b>${esc(u.name || 'ผู้ใช้งาน')}</b> ${u.role === 'admin' ? '<span class="badge info">แอดมิน</span>' : '<span class="badge ok">ลูกค้า</span>'}
      <small class="muted">${esc(u.phone || '')} · กำลังดู: ${esc(pageLabel(u.page))}</small></div>
      ${u.role !== 'admin' ? `<button class="btn btn-soft btn-sm" data-act="chat-open" data-uid="${u.id}">${ICON.chat} แชท</button>` : ''}
    </div>`).join('')}</div>` : '<p class="muted sm mt-s">ยังไม่มีผู้ใช้งานออนไลน์ในขณะนี้</p>'}
  </section>

  <section class="card mt">
    <div class="pad-m toolbar" style="margin-bottom:0">
      <div><h3>รายชื่อลูกค้าทั้งหมด (${list.length} คน)</h3><p class="muted sm">แสดงชื่อ อีเมล เบอร์โทร ที่อยู่ และยอดสั่งซื้อสะสม</p></div>
      <div class="search-box">${ICON.search}<input id="custSearch" placeholder="ค้นหาชื่อ อีเมล เบอร์โทร..." value="${esc(ui.custQuery || '')}"></div>
    </div>
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>สถานะ</th><th>ลูกค้า</th><th>อีเมล</th><th>เบอร์โทร</th><th>ออเดอร์ / ยอดรวม</th><th>ล็อกอินล่าสุด</th><th>จัดการ</th></tr></thead>
        <tbody>
          ${list.length ? list.map(c => {
            const cOrders = State.orders.filter(o => o.user_id === c.id);
            const spent = cOrders.filter(isPaidOrder).reduce((n, o) => n + Number(o.total || 0), 0);
            const cAddrs = State.addresses.filter(a => a.user_id === c.id);
            const on = isOnline(c.id);
            const unread = unreadChatFor(c.id);
            return `<tr>
              <td>${on ? '<span class="badge ok"><i class="dot-live"></i>ออนไลน์</span>' : '<span class="badge">ออฟไลน์</span>'}</td>
              <td><b>${esc(c.first_name)} ${esc(c.last_name)}</b><br><small class="muted">ที่อยู่ ${cAddrs.length} แห่ง · สมัคร ${fmtDT(c.created_at)}</small></td>
              <td>${esc(c.email || '—')}</td>
              <td>${esc(c.phone || '—')}</td>
              <td><b>${cOrders.length} ออเดอร์</b><br><small class="muted">${baht(spent)}</small></td>
              <td>${fmtDT(c.last_login_at)}<br><small class="muted">ล่าสุด: ${fmtDT(c.last_seen)}</small></td>
              <td>
                <div class="row-gap">
                  <button class="btn btn-ghost btn-sm" data-act="cust-detail" data-uid="${c.id}">${ICON.eye} ข้อมูล</button>
                  <button class="btn btn-soft btn-sm" data-act="chat-open" data-uid="${c.id}">${ICON.chat} แชท${unread ? ` (${unread})` : ''}</button>
                </div>
              </td>
            </tr>`;
          }).join('') : '<tr><td colspan="7" class="empty-sm">ไม่พบข้อมูลลูกค้า</td></tr>'}
        </tbody>
      </table>
    </div>
  </section>`;
};

/* ---------- 7. Live Chat Linked with Customer Orders (แชทกับลูกค้า) ---------- */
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
  const activeOrders = active ? State.orders.filter(o => o.user_id === active.c.id) : [];
  const activeSpent = activeOrders.filter(isPaidOrder).reduce((n, o) => n + Number(o.total || 0), 0);
  const canChat = Api.can('can_chat');

  return `
  <div class="chat-layout3 ${ui.chatMobileOpen ? 'mobile-thread' : ''}">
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
            <button class="icon-btn back-inbox" data-act="chat-back" aria-label="กลับ">${ICON.chevL}</button>
            <div>
              <h3>${esc(active.c.first_name)} ${esc(active.c.last_name)} ${isOnline(active.c.id) ? '<span class="badge ok">ออนไลน์</span>' : ''}</h3>
              <small class="muted">${esc(active.c.email || '—')} · ${esc(active.c.phone || '—')}</small>
            </div>
          </div>
          <button class="btn btn-ghost btn-sm" data-act="cust-detail" data-uid="${active.c.id}">${ICON.eye} โปรไฟล์</button>
        </div>

        <div class="ct-messages" id="chatScroll">
          ${active.msgs.length ? active.msgs.map(m => `<div class="bubble ${m.sender_role === 'admin' ? 'me' : 'them'}">
            ${m.order_id ? `<button type="button" class="b-order" data-act="open-order" data-id="${esc(m.order_id)}">ออเดอร์ ${esc(m.order_id)}</button>` : ''}
            <p>${esc(m.body)}</p>
            <small>${fmtDT(m.created_at)}${m.sender_role === 'admin' ? (m.read_by_customer ? ' · อ่านแล้ว' : ' · ส่งแล้ว') : ''}</small>
          </div>`).join('') : '<div class="empty-sm">ยังไม่มีข้อความ เริ่มพิมพ์เพื่อแจ้งสถานะหรือสอบถามลูกค้าได้เลย</div>'}
        </div>

        <div class="quick-replies">
          ${QUICK_REPLIES.map((txt, i) => `<button type="button" class="qr-chip" data-act="chat-quick" data-i="${i}">${esc(txt)}</button>`).join('')}
        </div>

        <form class="ct-composer" id="chatForm" data-uid="${active.c.id}">
          ${ui.chatOrderId ? `<span class="tag-pill">อ้างอิง ${esc(ui.chatOrderId)} <button type="button" data-act="chat-clear-order">×</button></span>` : ''}
          <input name="body" id="chatInput" placeholder="พิมพ์ข้อความแจ้งลูกค้า..." autocomplete="off" ${canChat ? 'required' : 'disabled'}>
          <button class="btn btn-primary" type="submit" ${canChat ? '' : 'disabled'}>${ICON.send} <span>ส่ง</span></button>
        </form>
      ` : '<div class="empty">เลือกลูกค้าทางซ้ายเพื่อเริ่มแชท</div>'}
    </section>

    <aside class="card chat-orders-pane">
      ${active ? `
        <div class="cop-head">
          <h3>ออเดอร์ของลูกค้า (${activeOrders.length})</h3>
          <small class="muted">ยอดซื้อสะสม ${baht(activeSpent)}</small>
        </div>
        <div class="cop-list">
          ${activeOrders.length ? activeOrders.map(o => {
            const st = STATUS[o.status] || { short: o.status, tone: '' };
            const tagged = ui.chatOrderId === o.id;
            return `<div class="cop-card ${tagged ? 'tagged' : ''}">
              <div class="row-between">
                <strong>${o.id}</strong>
                <span class="badge ${st.tone}">${st.short}</span>
              </div>
              <p class="muted sm mt-xs">${(o.order_items || []).map(i => `${esc(i.name)} ×${i.qty}`).join(', ')}</p>
              <div class="row-between mt-xs">
                <small class="muted">รับ ${fmtDate(o.pickup_date)}</small>
                <b>${baht(o.total)}</b>
              </div>
              <div class="row-gap mt-xs">
                <button class="btn btn-sm ${tagged ? 'btn-primary' : 'btn-soft'}" data-act="chat-tag-order" data-oid="${o.id}">${tagged ? 'กำลังอ้างอิง' : 'อ้างอิงในแชท'}</button>
                <button class="btn btn-sm btn-ghost" data-act="open-order" data-id="${o.id}">${o.status === 'review' ? 'ตรวจสลิป' : 'เปิดดู'}</button>
              </div>
            </div>`;
          }).join('') : '<p class="empty-sm">ลูกค้ารายนี้ยังไม่มีคำสั่งซื้อ</p>'}
        </div>
      ` : '<div class="empty-sm">เลือกลูกค้าเพื่อดูออเดอร์ที่เชื่อมกัน</div>'}
    </aside>
  </div>`;
};

/* ---------- 8. Sales Analytics & Reports (รายงานยอดขาย) ---------- */
Views.reports = (ui) => {
  const period = ui.reportPeriod || 'daily';
  const now = new Date();
  now.setHours(23, 59, 59, 999);

  const startDate = new Date(now);
  if (period === 'daily') startDate.setDate(startDate.getDate() - 6);
  else if (period === 'weekly') startDate.setDate(startDate.getDate() - 27);
  else if (period === 'monthly') startDate.setMonth(startDate.getMonth() - 5);
  else startDate.setFullYear(2020, 0, 1);
  startDate.setHours(0, 0, 0, 0);

  const inRange = State.orders.filter(o => new Date(o.created_at) >= startDate);
  const confirmed = inRange.filter(isPaidOrder);
  const rev = confirmed.reduce((n, o) => n + Number(o.total || 0), 0);
  const aov = confirmed.length ? Math.round(rev / confirmed.length) : 0;

  // Estimated profit using products.cost_price when set, else 50% margin fallback
  let hasRealCost = false;
  let estProfit = 0;
  confirmed.forEach(o => {
    let orderCost = 0;
    (o.order_items || []).forEach(i => {
      const p = State.products.find(x => x.id === i.product_id);
      if (p && p.cost_price > 0) {
        hasRealCost = true;
        orderCost += p.cost_price * i.qty;
      } else {
        orderCost += Math.round(i.price * 0.5) * i.qty;
      }
    });
    estProfit += Math.max(0, Number(o.total || 0) - orderCost);
  });

  // Build chart buckets
  const buckets = [];
  if (period === 'daily') {
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const iso = Api.isoDate(d);
      const val = confirmed.filter(o => Api.isoDate(new Date(o.created_at)) === iso).reduce((n, o) => n + Number(o.total || 0), 0);
      buckets.push({ label: d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }), val });
    }
  } else if (period === 'weekly') {
    for (let w = 3; w >= 0; w--) {
      const end = new Date(); end.setHours(23, 59, 59, 999); end.setDate(end.getDate() - w * 7);
      const start = new Date(end); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - 6);
      const val = confirmed.filter(o => { const t = new Date(o.created_at); return t >= start && t <= end; }).reduce((n, o) => n + Number(o.total || 0), 0);
      buckets.push({ label: `${start.getDate()}/${start.getMonth() + 1}–${end.getDate()}/${end.getMonth() + 1}`, val });
    }
  } else {
    for (let m = 5; m >= 0; m--) {
      const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const val = confirmed.filter(o => o.created_at && o.created_at.slice(0, 7) === ym).reduce((n, o) => n + Number(o.total || 0), 0);
      buckets.push({ label: d.toLocaleDateString('th-TH', { month: 'short', year: '2-digit' }), val });
    }
  }
  const maxVal = Math.max(1, ...buckets.map(b => b.val));

  // Best-selling products
  const prodStats = {};
  confirmed.forEach(o => (o.order_items || []).forEach(i => {
    if (!prodStats[i.name]) prodStats[i.name] = { name: i.name, qty: 0, rev: 0 };
    prodStats[i.name].qty += Number(i.qty || 0);
    prodStats[i.name].rev += Number(i.price || 0) * Number(i.qty || 0);
  }));
  const topProds = Object.values(prodStats).sort((a, b) => b.qty - a.qty).slice(0, 8);
  const maxQty = topProds[0]?.qty || 1;

  // Peak ordering hours (6 slots)
  const slots = [
    { label: '06:00 – 09:00', min: 6, max: 9, count: 0 },
    { label: '09:00 – 12:00', min: 9, max: 12, count: 0 },
    { label: '12:00 – 15:00', min: 12, max: 15, count: 0 },
    { label: '15:00 – 18:00', min: 15, max: 18, count: 0 },
    { label: '18:00 – 21:00', min: 18, max: 21, count: 0 },
    { label: '21:00 – 06:00', min: 21, max: 30, count: 0 }
  ];
  inRange.filter(o => o.status !== 'cancelled').forEach(o => {
    const h = new Date(o.created_at).getHours();
    const s = slots.find(x => x.max <= 24 ? (h >= x.min && h < x.max) : (h >= 21 || h < 6));
    if (s) s.count++;
  });
  const maxSlot = Math.max(1, ...slots.map(s => s.count));

  return `
  <div class="toolbar">
    <div class="pills">
      ${[['daily', 'รายวัน (7 วัน)'], ['weekly', 'รายสัปดาห์ (4 สัปดาห์)'], ['monthly', 'รายเดือน (6 เดือน)'], ['all', 'ทั้งหมด']].map(([k, t]) =>
        `<button class="pill ${period === k ? 'on' : ''}" data-act="report-period" data-k="${k}">${t}</button>`
      ).join('')}
    </div>
  </div>

  <section class="kpi-row">
    <div class="kpi-card"><div class="kpi-ico cocoa">${ICON.trend}</div><div class="kpi-body"><small>ยอดขายรวม</small><b>${baht(rev)}</b><span>จากออเดอร์ที่ชำระแล้ว</span></div></div>
    <div class="kpi-card"><div class="kpi-ico info">${ICON.orders}</div><div class="kpi-body"><small>ออเดอร์ที่ยืนยันแล้ว</small><b>${confirmed.length}</b><span>จากทั้งหมด ${inRange.length} ออเดอร์</span></div></div>
    <div class="kpi-card"><div class="kpi-ico ok">${ICON.chart}</div><div class="kpi-body"><small>กำไรโดยประมาณ</small><b>${baht(estProfit)}</b><span>${hasRealCost ? 'คำนวณจากต้นทุนที่ระบุ' : 'ประเมินที่กำไร ~50%'}</span></div></div>
    <div class="kpi-card"><div class="kpi-ico soft">${ICON.payment}</div><div class="kpi-body"><small>ยอดเฉลี่ยต่อออเดอร์</small><b>${baht(aov)}</b><span>Average Order Value</span></div></div>
  </section>

  <section class="card pad-m mt">
    <div class="row-between">
      <div><h3>แนวโน้มยอดขาย</h3><p class="muted sm">แสดงยอดขายจากออเดอร์ที่ยืนยันการชำระเงินแล้ว</p></div>
    </div>
    <div class="vchart mt">
      ${buckets.map(b => `<div class="vc-col">
        <span class="vc-val">${b.val > 0 ? baht(b.val) : ''}</span>
        <div class="vc-bar-wrap"><i class="vc-bar" style="height:${b.val > 0 ? Math.max(8, Math.round((b.val / maxVal) * 100)) : 3}%"></i></div>
        <small class="vc-lbl">${b.label}</small>
      </div>`).join('')}
    </div>
  </section>

  <div class="grid2 mt">
    <section class="card pad-m">
      <h3>สินค้าขายดีประจำช่วงเวลา</h3>
      <p class="muted sm">เรียงตามจำนวนหน่วยที่ขายได้</p>
      <div class="mt-s">
        ${topProds.length ? topProds.map(p => `<div class="bar-row">
          <div class="row-between sm"><b>${esc(p.name)}</b><span>${p.qty} หน่วย · ${baht(p.rev)}</span></div>
          <div class="bar-track"><i style="width:${Math.round((p.qty / maxQty) * 100)}%"></i></div>
        </div>`).join('') : '<p class="empty-sm">ยังไม่มีข้อมูลยอดขายในช่วงเวลานี้</p>'}
      </div>
    </section>

    <section class="card pad-m">
      <h3>ช่วงเวลาที่ลูกค้าสั่งซื้อเยอะ</h3>
      <p class="muted sm">ช่วยวางแผนรอบอบและกำลังการผลิตให้ตรงความต้องการ</p>
      <div class="mt-s">
        ${slots.map(s => `<div class="bar-row">
          <div class="row-between sm"><span>${s.label} น.</span><b>${s.count} ออเดอร์</b></div>
          <div class="bar-track"><i class="alt" style="width:${s.count ? Math.max(6, Math.round((s.count / maxSlot) * 100)) : 0}%"></i></div>
        </div>`).join('')}
      </div>
    </section>
  </div>`;
};

/* ---------- 9. Admin Activity Logs (ประวัติการทำรายการ) ---------- */
Views.logs = (ui) => {
  const q = (ui.logQuery || '').trim().toLowerCase();
  const who = ui.logAdmin || 'all';
  let list = State.adminLogs;
  if (who !== 'all') list = list.filter(l => (l.admin_email || '').toLowerCase() === who);
  if (q) list = list.filter(l => `${l.admin_email} ${l.action} ${l.target_id} ${l.details}`.toLowerCase().includes(q));

  return `
  <div class="toolbar">
    <div class="pills">
      <button class="pill ${who === 'all' ? 'on' : ''}" data-act="log-admin" data-k="all">แอดมินทั้งหมด <b>${State.adminLogs.length}</b></button>
      ${ALLOWED_ADMINS.map(em => `<button class="pill ${who === em ? 'on' : ''}" data-act="log-admin" data-k="${em}">${em}</button>`).join('')}
    </div>
    <div class="search-box">${ICON.search}<input id="logSearch" placeholder="ค้นหาการกระทำ เลขออเดอร์..." value="${esc(ui.logQuery || '')}"></div>
  </div>

  <section class="card">
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>วัน-เวลา</th><th>ผู้ดูแล (Admin)</th><th>การกระทำ</th><th>อ้างอิง</th><th>รายละเอียด</th></tr></thead>
        <tbody>
          ${list.length ? list.slice(0, 80).map(l => `<tr>
            <td class="nowrap">${fmtDT(l.created_at)}</td>
            <td><b>${esc(l.admin_email)}</b></td>
            <td><span class="badge info">${esc(l.action)}</span></td>
            <td>${l.target_type === 'order' && l.target_id ? `<button class="link-inline" data-act="open-order" data-id="${esc(l.target_id)}">${esc(l.target_id)}</button>` : `<span class="muted">${esc(l.target_id || '—')}</span>`}</td>
            <td class="sm">${esc(l.details || '—')}</td>
          </tr>`).join('') : '<tr><td colspan="5" class="empty-sm">ยังไม่มีประวัติการทำรายการ</td></tr>'}
        </tbody>
      </table>
    </div>
  </section>`;
};

/* ---------- 10. Settings, Admin Permissions & Contact Messages (ตั้งค่าร้านค้า) ---------- */
Views.settings = () => {
  const s = State.settings;
  const days = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  const up = [];
  for (let i = 0; i < 7; i++) { const d = new Date(); d.setDate(d.getDate() + i); up.push([d, State.dayUsage[Api.isoDate(d)] || 0]); }
  const canSet = Api.can('can_manage_settings');

  return `
  <div class="grid2">
    <section class="card pad-m">
      <h3>การตรวจสอบสลิปและวันรับสินค้า</h3>
      <label class="switch-row mt-s">
        <div><b>อนุมัติสลิปด้วยแอดมินเอง (แนะนำ)</b><small class="muted">สลิปทุกใบจะเข้าสถานะ "รอตรวจสลิป" ให้แอดมินกดอนุมัติก่อนเตรียมสินค้า</small></div>
        <input type="checkbox" ${!s.auto_confirm_slip ? 'checked' : ''} data-setting="manual_slip" ${canSet ? '' : 'disabled'}>
      </label>
      <hr>
      <div class="grid2">
        <label class="field"><span>กำลังผลิตสูงสุดต่อวัน (ชิ้น)</span><input type="number" min="0" value="${s.capacity}" data-setting="capacity" ${canSet ? '' : 'disabled'}></label>
        <label class="field"><span>สั่งล่วงหน้าอย่างน้อย (วัน)</span><input type="number" min="0" max="14" value="${s.lead_days}" data-setting="lead_days" ${canSet ? '' : 'disabled'}></label>
      </div>
      <div class="field"><span>วันที่ร้านปิดทำการ</span>
        <div class="day-chips">${days.map((d, i) => `<label class="day-chip"><input type="checkbox" data-closed-day="${i}" ${(s.closed_days || []).includes(i) ? 'checked' : ''} ${canSet ? '' : 'disabled'}><span>${d}</span></label>`).join('')}</div>
      </div>
    </section>

    <section class="card pad-m">
      <h3>คิวผลิต 7 วันข้างหน้า</h3>
      <div class="mt-s">
        ${up.map(([d, n]) => `<div class="bar-row">
          <div class="row-between sm"><span>${d.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric', month: 'short' })}</span><b>${n} / ${s.capacity} ชิ้น</b></div>
          <div class="bar-track"><i style="width:${Math.min(100, (n / Math.max(1, s.capacity)) * 100)}%"></i></div>
        </div>`).join('')}
      </div>
    </section>
  </div>

  <section class="card pad-m mt">
    <div class="row-between">
      <div>
        <div class="sec-title">${ICON.shield}<h3>จัดการสิทธิ์ Admin (Allowlist 2 บัญชี)</h3></div>
        <p class="muted sm">จำกัดการเข้าใช้งานระบบแอดมินเฉพาะอีเมล <b>wasitphum.k@gmail.com</b> และ <b>pornphum.k@gmail.com</b> เท่านั้น</p>
      </div>
    </div>
    <div class="perm-grid mt-s">
      ${State.permissions.map(p => `<div class="perm-card">
        <div class="row-between">
          <div>
            <b>${esc(p.email)}</b>
            <small class="muted block">${esc(p.role_label || 'ผู้ดูแลระบบ')}${p.email.toLowerCase() === State.admin.email ? ' · บัญชีของคุณ' : ''}</small>
          </div>
          <span class="badge ok">อนุญาตเข้าแอดมิน</span>
        </div>
        <div class="perm-list mt-s">
          ${PERM_LABELS.map(pl => `<label class="perm-row">
            <span>${pl.label}</span>
            <input type="checkbox" ${p[pl.key] ? 'checked' : ''} data-perm-email="${esc(p.email)}" data-perm-key="${pl.key}" ${canSet ? '' : 'disabled'}>
          </label>`).join('')}
        </div>
      </div>`).join('')}
    </div>
  </section>

  <section class="card mt">
    <div class="pad-m" style="padding-bottom:10px"><h3>ข้อความจากหน้าติดต่อร้าน (${State.messages.length})</h3><p class="muted sm">ข้อความที่ลูกค้าส่งจากแบบฟอร์มหน้าติดต่อร้าน</p></div>
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>สถานะ</th><th>ผู้ติดต่อ</th><th>เบอร์โทร</th><th>ข้อความ</th><th>เวลา</th><th>จัดการ</th></tr></thead>
        <tbody>
          ${State.messages.length ? State.messages.map(m => `<tr>
            <td><span class="badge ${m.handled ? 'ok' : 'warn'}">${m.handled ? 'ตอบกลับแล้ว' : 'รอดำเนินการ'}</span></td>
            <td><b>${esc(m.name)}</b></td>
            <td><a href="tel:${esc(m.phone)}">${esc(m.phone)}</a></td>
            <td class="msg-cell">${esc(m.body)}</td>
            <td class="nowrap">${fmtDT(m.created_at)}</td>
            <td><button class="btn btn-soft btn-sm" data-act="msg-toggle" data-id="${m.id}" data-h="${m.handled ? '0' : '1'}">${m.handled ? 'ตั้งเป็นรอตอบ' : 'ทำเครื่องหมายตอบแล้ว'}</button></td>
          </tr>`).join('') : '<tr><td colspan="6" class="empty-sm">ยังไม่มีข้อความติดต่อ</td></tr>'}
        </tbody>
      </table>
    </div>
  </section>`;
};
