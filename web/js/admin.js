/* ====== หลังบ้านเจ้าของร้าน ====== */
let adminTab = 'dash'; let adminFilter = 'all'; let adminOpen = null;

Pages.admin = () => {
  if (!Store.isAllowedAdmin()) { toast('สงวนสิทธิ์เฉพาะอีเมลผู้ดูแลร้านที่ได้รับอนุญาตเท่านั้น', 'err'); DB.set('next', '#/admin'); go('#/home'); return ''; }
  const onlineCount = Store.onlineUsers().length;
  const tabs = [
    ['dash', 'ภาพรวม'],
    ['members', `สมาชิก & ออนไลน์ (${onlineCount})`],
    ['orders', 'คำสั่งซื้อ'],
    ['products', 'สินค้า & สต็อก'],
    ['slots', 'วันรับสินค้า']
  ];
  const body = { dash: adminDash, members: adminMembers, orders: adminOrders, products: adminProducts, slots: adminSlots }[adminTab]();
  return `<section class="page-head"><div class="wrap"><span class="eyebrow">Admin Dashboard · แบบย่อ</span><h1>หลังบ้านเจ้าของร้าน</h1><div class="row-gap mt-s" style="justify-content:center"><a class="btn btn-primary" href="/admin/">เปิดหน้าแอดมินแบบเต็ม</a><a class="btn btn-soft" href="#/profile">กลับหน้าโปรไฟล์</a></div></div></section>
  <section class="section tight"><div class="wrap">
    <div class="tabs">${tabs.map(([k, t]) => `<button class="tab ${adminTab === k ? 'on' : ''}" data-act="admin-tab" data-k="${k}">${t}</button>`).join('')}</div>
    <div class="admin-body">${body}</div></div></section>`;
};

function adminDash() {
  const os = Store.orders(); const ps = Store.products();
  const online = Store.onlineUsers(); const members = Store.members();
  const rev = os.filter(o => ['paid', 'preparing', 'packed', 'shipping', 'delivered'].includes(o.status)).reduce((n, o) => n + o.total, 0);
  const cnt = s => os.filter(o => o.status === s).length;
  const prepCnt = os.filter(o => ['paid', 'preparing', 'packed', 'shipping'].includes(o.status)).length;
  const sold = {}; os.filter(o => o.status !== 'cancelled').forEach(o => o.items.forEach(i => sold[i.name] = (sold[i.name] || 0) + i.qty));
  const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5); const mx = top[0]?.[1] || 1;
  const low = ps.filter(p => p.stock <= 10);
  return `<div class="stat-grid">
    <div class="stat ok"><b><span class="dot-live"></span> ${online.length}</b><span>ล็อกอินออนไลน์ตอนนี้</span></div>
    <div class="stat"><b>${members.length}</b><span>สมาชิกทั้งหมด</span></div>
    <div class="stat warn"><b>${cnt('review') + cnt('pending')}</b><span>รอตรวจสอบ / รอชำระ</span></div>
    <div class="stat ok"><b>${prepCnt}</b><span>กำลังเตรียม / จัดส่ง</span></div>
    <div class="stat wide"><b>${money(rev)}</b><span>รายได้ที่ยืนยันแล้ว</span></div></div>
  <div class="grid2 mt">
    <div class="card pad"><h3>สินค้าขายดี</h3>${top.length ? top.map(([n, c]) => `<div class="bar"><span>${esc(n)}</span><div><i style="width:${c / mx * 100}%"></i></div><b>${c}</b></div>`).join('') : '<p class="muted">ยังไม่มีข้อมูลยอดขาย</p>'}</div>
    <div class="card pad"><h3>สต็อกใกล้หมด</h3>${low.length ? low.map(p => `<div class="row-between low"><span>${esc(p.name)}</span><b>${p.stock <= 0 ? 'หมด' : 'เหลือ ' + p.stock}</b></div>`).join('') : '<p class="muted">สต็อกปกติทุกรายการ</p>'}</div>
  </div>`;
}

function adminMembers() {
  const online = Store.onlineUsers();
  const members = Store.members();
  const fmtIso = s => s ? fmtDT(new Date(s).getTime()) : '—';
  const pageLabel = h => {
    const k = (h || '').replace(/^#\/?/, '').split(/[/?]/)[0] || 'home';
    return ({ home: 'หน้าแรก', products: 'สินค้า', cart: 'ตะกร้า', checkout: 'เช็คเอาต์', payment: 'ชำระเงิน', upload: 'แจ้งโอน', orders: 'คำสั่งซื้อ', order: 'ดูออเดอร์', profile: 'โปรไฟล์', contact: 'ติดต่อร้าน', admin: 'หลังบ้าน' })[k] || k;
  };
  return `<div class="card pad">
    <div class="row-between"><h3><span class="dot-live"></span> กำลังล็อกอินใช้งานอยู่ตอนนี้ (${online.length} คน)</h3><button class="btn btn-soft btn-sm" data-act="admin-refresh">${ICON.refresh} รีเฟรช</button></div>
    ${online.length ? `<div class="online-list">${online.map(u => `<div class="online-pill">
      <span class="dot-live"></span>
      <div><b>${esc(u.name || 'ไม่ระบุชื่อ')}</b> ${u.role === 'admin' ? '<span class="status info">แอดมิน</span>' : ''}
      <small class="muted">${esc(u.phone)} · กำลังดู: ${esc(pageLabel(u.page))}</small></div>
    </div>`).join('')}</div>` : '<p class="muted">ยังไม่มีผู้ใช้งานออนไลน์ในขณะนี้</p>'}
  </div>
  <div class="card table-wrap mt">
    <div class="pad" style="padding-bottom:10px"><h3>สมาชิกทั้งหมดในระบบ (${members.length} คน)</h3><p class="muted sm">ดึงข้อมูลสดจากตาราง profiles บน Supabase</p></div>
    <table class="table"><thead><tr><th>สถานะ</th><th>ชื่อ-นามสกุล</th><th>เบอร์โทร</th><th>ล็อกอินล่าสุด</th><th>ใช้งานล่าสุด</th><th>สมัครเมื่อ</th></tr></thead><tbody>
    ${members.length ? members.map(m => {
      const on = Store.isOnline(m.id);
      return `<tr>
        <td>${on ? '<span class="status ok"><span class="dot-live"></span> ออนไลน์</span>' : '<span class="status">ออฟไลน์</span>'}</td>
        <td><b>${esc(m.first_name)} ${esc(m.last_name)}</b>${m.email ? `<br><small class="muted">${esc(m.email)}</small>` : ''}</td>
        <td>${esc(m.phone)}</td>
        <td>${fmtIso(m.last_login_at)}</td>
        <td>${fmtIso(m.last_seen)}</td>
        <td>${fmtIso(m.created_at)}</td>
      </tr>`;
    }).join('') : '<tr><td colspan="6" class="empty">ยังไม่มีสมาชิก</td></tr>'}
    </tbody></table>
  </div>`;
}

function adminOrders() {
  let os = Store.orders(); if (adminFilter !== 'all') os = os.filter(o => o.status === adminFilter);
  const f = [['all', 'ทั้งหมด'], ...Object.entries(STATUS).map(([k, s]) => [k, s.label])];
  return `<div class="chips filter">${f.map(([k, t]) => `<button class="chip-btn ${adminFilter === k ? 'on' : ''}" data-act="admin-filter" data-k="${k}">${t}</button>`).join('')}</div>
  ${os.length ? os.map(o => `<div class="card pad admin-order">
    <div class="row-between" data-act="admin-open" data-id="${o.id}" style="cursor:pointer">
      <div><b>${o.id}</b> · ${esc(o.customer)} <small class="muted">${esc(o.phone)}</small><br><small class="ico-label">${ICON.calendar} รับ ${fmtDate(o.pickup.date, { day: 'numeric', month: 'short' })} ${esc(o.pickup.time)} · ${o.items.reduce((n, i) => n + i.qty, 0)} รายการ</small></div>
      <div class="oc-right"><span class="status ${STATUS[o.status]?.tone || ''}">${STATUS[o.status]?.label || o.status}</span><b>${money(o.total)}</b></div></div>
    ${adminOpen === o.id ? `<div class="admin-detail"><div class="grid2">
      <div>${o.items.map(i => `<div class="row-between"><span>${esc(i.name)} ×${i.qty}</span><span>${money(i.qty * i.price)}</span></div>`).join('')}
        ${o.discount ? `<div class="row-between disc"><span>ส่วนลด ${esc(o.coupon)}</span><span>−${money(o.discount)}</span></div>` : ''}
        <div class="row-between"><span>ค่าจัดส่ง</span><span class="muted">แจ้งเพิ่มเติมภายหลัง</span></div><div class="row-between total"><b>รวม</b><b>${money(o.total)}</b></div>
        <p class="sm"><b>ที่อยู่:</b> ${esc(o.address.first)} ${esc(o.address.last)} ${esc(o.address.phone)}<br>${esc(addrText(o.address))}</p>${o.note ? `<p class="sm"><b>หมายเหตุ:</b> ${esc(o.note)}</p>` : ''}</div>
      <div>${o.slip ? `<b>สลิป</b> (แจ้งยอด ${money(o.slip.amount)} ${Math.abs(o.slip.amount - o.total) < 0.01 ? '– ยอดตรง' : '– ยอดไม่ตรง'})<br>${Store.slipUrlCached(o.slip.path) ? `<img class="slip-img" src="${Store.slipUrlCached(o.slip.path)}" alt="สลิป">` : '<p class="muted sm">กำลังโหลดสลิป...</p>'}` : '<p class="muted">ยังไม่มีสลิป</p>'}</div></div>
      <div class="row-gap mt-s">
        ${o.status === 'review' || o.status === 'pending' ? `<button class="btn btn-primary btn-sm" data-act="admin-status" data-id="${o.id}" data-s="preparing">${ICON.check} อนุมัติสลิป (กำลังเตรียมสินค้า)</button>` : ''}
        ${o.status === 'paid' || o.status === 'preparing' ? `<button class="btn btn-soft btn-sm" data-act="admin-status" data-id="${o.id}" data-s="packed">แพ็กสินค้าแล้ว</button>` : ''}
        ${o.status === 'packed' ? `<button class="btn btn-soft btn-sm" data-act="admin-status" data-id="${o.id}" data-s="shipping">กำลังจัดส่ง</button>` : ''}
        ${o.status === 'shipping' || o.status === 'paid' ? `<button class="btn btn-primary btn-sm" data-act="admin-status" data-id="${o.id}" data-s="delivered">${ICON.box} จัดส่งสำเร็จ</button>` : ''}
        ${o.status !== 'cancelled' && o.status !== 'delivered' ? `<button class="btn btn-ghost btn-sm" data-act="admin-status" data-id="${o.id}" data-s="cancelled">ยกเลิกออเดอร์</button>` : ''}
      </div></div>` : ''}
  </div>`).join('') : '<p class="empty">ไม่มีคำสั่งซื้อ</p>'}`;
}

function adminProducts() {
  return `<div class="card table-wrap"><table class="table"><thead><tr><th>สินค้า</th><th>ประเภท</th><th>ราคา (บาท)</th><th>สต็อก</th><th>แสดงหน้าร้าน</th></tr></thead><tbody>
  ${Store.products().map(p => `<tr><td><b>${esc(p.name)}</b><br><small class="muted">${esc(p.flavor)}</small></td><td>${CATS[p.cat].short}</td>
    <td><input class="mini" type="number" min="0" value="${p.price}" data-admin-p="${p.id}" data-f="price"></td>
    <td><input class="mini" type="number" min="0" value="${p.stock}" data-admin-p="${p.id}" data-f="stock"></td>
    <td><input type="checkbox" ${p.active ? 'checked' : ''} data-admin-p="${p.id}" data-f="active"></td></tr>`).join('')}
  </tbody></table></div><p class="muted sm mt-s">แก้ไขแล้วบันทึกลง Supabase ทันที</p>`;
}

function adminSlots() {
  const s = Store.slots(); const days = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  const up = []; for (let i = 0; i < 7; i++) { const d = new Date(); d.setDate(d.getDate() + i); const iso = Store.isoDate(d); up.push([d, Store.usedPieces(iso)]); }
  return `<div class="grid2"><div class="card pad"><h3>ตั้งค่าวันรับสินค้า</h3>
    <label class="field"><span>กำลังผลิตสูงสุดต่อวัน (ชิ้น)</span><input type="number" min="0" value="${s.capacity}" data-slot="capacity"></label>
    <label class="field"><span>สั่งล่วงหน้าอย่างน้อย (วัน)</span><input type="number" min="0" max="7" value="${s.leadDays}" data-slot="leadDays"></label>
    <b>วันที่ร้านปิด</b><div class="chips">${days.map((d, i) => `<label class="chip sm-chip"><input type="checkbox" data-slot-day="${i}" ${s.closedDays.includes(i) ? 'checked' : ''}><b>${d}</b></label>`).join('')}</div>
    <p class="muted sm mt-s">ลูกค้าจะเลือกวันที่ปิด หรือที่เต็มกำลังผลิตไม่ได้</p></div>
    <div class="card pad"><h3>คิวผลิต 7 วันข้างหน้า</h3>${up.map(([d, n]) => `<div class="bar"><span>${d.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric', month: 'short' })}</span><div><i style="width:${Math.min(100, n / Math.max(1, s.capacity) * 100)}%"></i></div><b>${n}/${s.capacity}</b></div>`).join('')}</div></div>`;
}
