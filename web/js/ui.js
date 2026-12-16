/* ====== ตัวช่วย UI ====== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => `${Number(n).toLocaleString('th-TH')} บาท`;
const price = n => `฿${Number(n).toLocaleString('th-TH')}`;
const fmtDate = (iso, opt) => new Date(iso + 'T00:00:00').toLocaleDateString('th-TH', opt || { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const fmtDT = ts => new Date(ts).toLocaleString('th-TH', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' });
const go = h => { location.hash = h; };

/* ไอคอน SVG เส้นเรียบ (ไม่ใช้อิโมจิ) */
const ICON = {
  home: '<svg class="ico" viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5z"/></svg>',
  grid: '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  phone: '<svg class="ico" viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
  cart: '<svg class="ico" viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>',
  user: '<svg class="ico" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  truck: '<svg class="ico" viewBox="0 0 24 24"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
  gift: '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>',
  flame: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 22c4.4 0 8-3.2 8-7.5 0-4.4-3.3-7.3-5.8-10.3-.4-.5-1.2-.2-1.2.4 0 2-1.3 3.4-2.5 3.4-.9 0-1.4-.7-1.4-1.6 0-.7-.8-1-1.3-.5C5.6 8.3 4 11.2 4 14.5 4 18.8 7.6 22 12 22z"/></svg>',
  shield: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
  award: '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="8" r="6"/><path d="M15.5 12.9 17 22l-5-3-5 3 1.5-9.1"/></svg>',
  chat: '<svg class="ico" viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z"/></svg>',
  clock: '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
  pin: '<svg class="ico" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  mail: '<svg class="ico" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
  trash: '<svg class="ico" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>',
  upload: '<svg class="ico" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  calendar: '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  box: '<svg class="ico" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><polyline points="3.3 7 12 12 20.7 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg>',
  check: '<svg class="ico" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',
  checkCircle: '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="16 9 10.5 15 8 12.5"/></svg>',
  x: '<svg class="ico" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  search: '<svg class="ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
  plus: '<svg class="ico" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  note: '<svg class="ico" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  refresh: '<svg class="ico" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.5 15a9 9 0 1 1-2.1-9.4L23 10"/></svg>',
  warn: '<svg class="ico" viewBox="0 0 24 24"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  star: '<svg class="ico star-ico" viewBox="0 0 24 24"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>',
  starEmpty: '<svg class="ico star-empty" viewBox="0 0 24 24"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>'
};
const starsHTML = (n, max = 5) => `<span class="stars" aria-label="${n} จาก ${max} คะแนน">${ICON.star.repeat(n)}${ICON.starEmpty.repeat(Math.max(0, max - n))}</span>`;

function toast(msg, type = 'ok') {
  const el = document.createElement('div'); el.className = 'toast ' + type; el.textContent = msg;
  $('#toastRoot').appendChild(el); setTimeout(() => el.classList.add('show'), 10);
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, 3200);
}

function openModal(html, cls = '') {
  $('#modalRoot').innerHTML = `<div class="modal-back" data-act="modal-close-bg"><div class="modal ${cls}" role="dialog" aria-modal="true">
    <button class="icon-btn modal-x" data-act="modal-close" aria-label="ปิด">${ICON.x}</button>${html}</div></div>`;
  document.body.classList.add('no-scroll');
}
function closeModal() { $('#modalRoot').innerHTML = ''; document.body.classList.remove('no-scroll'); }

/* ---- ฟอร์ม ---- */
function field({ name, label, type = 'text', value = '', ph = '', req = true, attrs = '', hint = '' }) {
  return `<label class="field"><span>${label}${req ? ' <b class="req">*</b>' : ''}</span>
    <input name="${name}" type="${type}" value="${esc(value)}" placeholder="${esc(ph)}" ${attrs} autocomplete="off">
    ${hint ? `<small class="muted">${hint}</small>` : ''}<em class="err"></em></label>`;
}
function setErr(form, name, msg) {
  const f = form.querySelector(`[name="${name}"]`); if (!f) return;
  const wrap = f.closest('.field') || f.parentElement; wrap.classList.add('invalid');
  const e = wrap.querySelector('.err'); if (e) e.textContent = msg;
}
function clearErrs(form) { $$('.invalid', form).forEach(x => x.classList.remove('invalid')); $$('.err', form).forEach(x => x.textContent = ''); }
function firstErr(form) { const e = $('.invalid', form); if (e) { e.scrollIntoView({ behavior: 'smooth', block: 'center' }); const i = $('input,select,textarea', e); i && i.focus({ preventScroll: true }); } }
const fd = form => Object.fromEntries(new FormData(form).entries());

/* ---- ฟอร์มที่อยู่ ---- */
function addrFields(p = '', v = {}, withLabel = false) {
  return `${withLabel ? field({ name: p + 'label', label: 'ชื่อที่อยู่', value: v.label || '', ph: 'เช่น บ้าน, หอพัก, ที่ทำงาน' }) : ''}
  <div class="grid2">
    ${field({ name: p + 'first', label: 'ชื่อ', value: v.first || '', ph: 'ชื่อผู้รับ' })}
    ${field({ name: p + 'last', label: 'นามสกุล', value: v.last || '', ph: 'นามสกุลผู้รับ' })}
  </div>
  ${field({ name: p + 'phone', label: 'เบอร์โทรศัพท์', type: 'tel', value: v.phone || '', ph: '08X-XXX-XXXX', attrs: 'inputmode="tel" maxlength="12"' })}
  ${field({ name: p + 'line', label: 'ที่อยู่ (บ้านเลขที่ ซอย ถนน อาคาร)', value: v.line || '', ph: 'เช่น 99/9 ซ.สุขใจ ถ.สุขุมวิท' })}
  <div class="grid2">
    ${field({ name: p + 'sub', label: 'แขวง/ตำบล', value: v.sub || '' })}
    ${field({ name: p + 'dist', label: 'เขต/อำเภอ', value: v.dist || '' })}
  </div>
  <div class="grid2">
    ${field({ name: p + 'prov', label: 'จังหวัด', value: v.prov || '' })}
    ${field({ name: p + 'zip', label: 'รหัสไปรษณีย์', value: v.zip || '', attrs: 'inputmode="numeric" maxlength="5"' })}
  </div>`;
}
function readAddr(form, p = '') {
  const g = k => (form.querySelector(`[name="${p}${k}"]`)?.value || '').trim();
  return { label: g('label'), first: g('first'), last: g('last'), phone: Store.cleanPhone(g('phone')), line: g('line'), sub: g('sub'), dist: g('dist'), prov: g('prov'), zip: g('zip') };
}
function validateAddr(form, p = '', withLabel = false) {
  const a = readAddr(form, p); let ok = true;
  const need = (k, msg) => { if (!a[k]) { setErr(form, p + k, msg); ok = false; } };
  if (withLabel) need('label', 'กรุณาตั้งชื่อที่อยู่');
  need('first', 'กรุณากรอกชื่อ'); need('last', 'กรุณากรอกนามสกุล');
  if (!a.phone) { setErr(form, p + 'phone', 'กรุณากรอกเบอร์โทรศัพท์'); ok = false; } else if (!Store.validPhone(a.phone)) { setErr(form, p + 'phone', 'เบอร์โทรไม่ถูกต้อง (เช่น 0812345678)'); ok = false; }
  need('line', 'กรุณากรอกที่อยู่'); need('sub', 'กรุณากรอกแขวง/ตำบล'); need('dist', 'กรุณากรอกเขต/อำเภอ'); need('prov', 'กรุณากรอกจังหวัด');
  if (!a.zip) { setErr(form, p + 'zip', 'กรุณากรอกรหัสไปรษณีย์'); ok = false; } else if (!/^\d{5}$/.test(a.zip)) { setErr(form, p + 'zip', 'รหัสไปรษณีย์ต้องมี 5 หลัก'); ok = false; }
  return ok;
}
const addrText = a => `${a.line} ${a.sub} ${a.dist} ${a.prov} ${a.zip}`;

/* ---- การ์ดสินค้า ---- */
function productCard(p) {
  const out = p.stock <= 0;
  const stockTag = out ? '<span class="tag tag-out">สินค้าหมด</span>' : p.stock <= 10 ? `<span class="tag tag-low">เหลือ ${p.stock} ${CATS[p.cat].unit}</span>` : '';
  return `<article class="card product ${out ? 'is-out' : ''}" data-pid="${p.id}">
    <button class="p-art" data-act="p-detail" data-id="${p.id}" aria-label="ดูรายละเอียด ${esc(p.name)}">
      ${p.best ? '<span class="tag tag-best">ขายดี</span>' : ''}${stockTag}
      ${productArt(p)}
      <span class="p-quick">ดูรายละเอียด</span>
    </button>
    <div class="p-body">
      <span class="p-cat">${CATS[p.cat].short}${p.pieces > 1 ? ` · ${p.pieces} ชิ้น` : ''}</span>
      <h3 class="p-name"><button type="button" class="p-name-btn" data-act="p-detail" data-id="${p.id}">${esc(p.name)}</button></h3>
      <p class="p-flavor">${esc(p.flavor)}</p>
      <p class="p-desc">${esc(p.desc)}</p>
      <div class="p-allergen">${p.allergens.map(a => `<span>${ALLERGENS[a]}</span>`).join('')}</div>
      <div class="p-foot">
        <div class="p-price">${price(p.price)}<small>/${CATS[p.cat].unit}</small></div>
        <div class="p-buy">
          <div class="qty" data-qty><button type="button" data-act="q-dec" aria-label="ลด">−</button><input value="1" inputmode="numeric" aria-label="จำนวน"><button type="button" data-act="q-inc" aria-label="เพิ่ม">+</button></div>
          <button class="btn btn-primary btn-sm" data-act="add" data-id="${p.id}" ${out ? 'disabled' : ''}>${ICON.cart} เพิ่ม</button>
        </div>
      </div>
    </div>
  </article>`;
}

/* ---- ตัวแสดงขั้นตอน ---- */
function stepper(step) {
  const s = ['ตะกร้า', 'ที่อยู่ & วันรับ', 'ชำระเงิน', 'แจ้งโอน', 'เสร็จสิ้น'];
  return `<ol class="steps">${s.map((n, i) => `<li class="${i + 1 < step ? 'done' : ''} ${i + 1 === step ? 'now' : ''}"><i>${i + 1 < step ? ICON.check : i + 1}</i><span>${n}</span></li>`).join('')}</ol>`;
}

/* ---- PromptPay QR ---- */
function crc16(s) { let c = 0xFFFF; for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = (c & 0x8000) ? ((c << 1) ^ 0x1021) : (c << 1); c &= 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, '0'); }
const tlv = (id, v) => id + String(v.length).padStart(2, '0') + v;
function promptPayPayload(id, amount) {
  let t = id.replace(/\D/g, ''); if (t.startsWith('0')) t = '66' + t.slice(1); t = t.padStart(13, '0');
  const merchant = tlv('00', 'A000000677010111') + tlv('01', t);
  let p = tlv('00', '01') + tlv('01', amount ? '12' : '11') + tlv('29', merchant) + tlv('53', '764') + (amount ? tlv('54', Number(amount).toFixed(2)) : '') + tlv('58', 'TH');
  p += '6304'; return p + crc16(p);
}
function qrSVG(amount) {
  if (typeof qrcode === 'undefined') return `<div class="qr-fallback">ไม่สามารถโหลด QR ได้<br>กรุณาโอนผ่านเลขบัญชีด้านข้าง</div>`;
  const q = qrcode(0, 'M'); q.addData(promptPayPayload(SHOP.bank.promptpay, amount)); q.make();
  return q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
}

/* ---- Header / Footer ---- */
function renderHeader() {
  const u = Store.me(); const n = Store.cartCount();
  const cur = (location.hash.replace(/^#\/?/, '').split(/[/?]/)[0]) || 'home';
  const link = (h, t) => `<a href="#/${h}" class="${cur === h ? 'active' : ''}">${t}</a>`;
  $('#siteHeader').innerHTML = `
  <div class="topbar"><div class="wrap topbar-in">
    <a class="top-phone" href="tel:${SHOP.phoneTel}" aria-label="โทรหาร้าน">${ICON.phone}<span>${SHOP.phoneDisplay}</span></a>
    <div class="top-ship">${ICON.flame}<span><b>BAKE ALL NIGHT</b> · อบสดใหม่ทุกวัน คัดสรรวัตถุดิบคุณภาพ</span></div>
    <nav class="top-links">
      ${u ? `<a href="#/profile">${ICON.user}<span>${esc(u.firstName)}</span></a>` : `<a href="#/login">${ICON.user}<span>เข้าสู่ระบบ</span></a>`}
      <a href="#/cart" class="cart-link">${ICON.cart}<span class="hide-xs">ตะกร้า</span><b class="badge" id="cartBadge">${n}</b></a>
    </nav>
  </div></div>
  <div class="mainbar"><div class="wrap mainbar-in">
    <a class="brand" href="#/home">${Theme.logoHTML()}<span class="brand-text"><strong>${SHOP.name}</strong><small>${SHOP.tagline}</small></span></a>
    <nav class="main-nav" id="mainNav" aria-label="เมนูหลัก">
      <div class="nav-pill">
        ${link('home', 'หน้าแรก')}
        ${link('products', 'สินค้าทั้งหมด')}
        ${link('cart', 'ตะกร้าสินค้า')}
        ${link('orders', 'คำสั่งซื้อ')}
        ${link('contact', 'ติดต่อร้าน')}
        ${Store.isAllowedAdmin() ? link('admin', 'หลังบ้าน') : ''}
      </div>
      ${u ? `<a href="#/products" class="nav-cta mobile-only">เลือกซื้อคุกกี้</a>` : `<a href="#/signup" class="nav-cta mobile-only">สมัครสมาชิก</a>`}
    </nav>
    <div class="nav-actions">
      ${u ? `<a href="#/products" class="btn btn-primary btn-sm">เลือกซื้อคุกกี้</a>` : `<a href="#/signup" class="btn btn-primary btn-sm">สมัครสมาชิก</a>`}
      <button class="burger" data-act="nav-toggle" aria-label="เมนู"><span></span><span></span><span></span></button>
    </div>
  </div></div>`;
  const strip = $('#shipStrip'); if (strip) strip.innerHTML = '';
  const dock = $('#mobileDock');
  if (dock) {
    const dLink = (h, ico, t, badge = '') => `<a href="#/${h}" class="${cur === h ? 'active' : ''}">${ico}<span>${t}</span>${badge}</a>`;
    dock.innerHTML =
      dLink('home', ICON.home, 'หน้าแรก') +
      dLink('products', ICON.grid, 'สินค้า') +
      dLink('cart', ICON.cart, 'ตะกร้า', n > 0 ? `<b class="dock-badge">${n}</b>` : '') +
      dLink('orders', ICON.box, 'ออเดอร์') +
      dLink('contact', ICON.phone, 'ติดต่อ');
  }
  const b = $('#cartBadge'); if (b) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
  renderChatWidget();
}

function renderChatWidget() {
  const fab = $('#chatFab'), drawer = $('#chatDrawer');
  if (!fab || !drawer) return;
  const u = Store.me();
  if (!u || u.role === 'admin') { fab.hidden = true; drawer.hidden = true; return; }
  const unread = Store.unreadChats();
  fab.hidden = false;
  fab.innerHTML = `${ICON.chat}${unread > 0 ? `<b class="chat-fab-badge">${unread}</b>` : ''}`;
  if (!drawer.hidden) {
    const msgs = Store.chats();
    drawer.innerHTML = `
      <div class="cd-head">
        <div><strong>แชทกับร้าน ${SHOP.name}</strong><small class="muted">สอบถามสถานะออเดอร์หรือสลิปได้ทันที</small></div>
        <button class="icon-btn" data-act="chat-close" aria-label="ปิดแชท">${ICON.x}</button>
      </div>
      <div class="cd-body" id="custChatScroll">
        ${msgs.length ? msgs.map(m => `<div class="cb ${m.sender_role === 'customer' ? 'me' : 'shop'}">
          ${m.order_id ? `<span class="cb-tag">ออเดอร์ ${esc(m.order_id)}</span>` : ''}
          <p>${esc(m.body)}</p>
          <small>${fmtDT(new Date(m.created_at).getTime())}</small>
        </div>`).join('') : '<p class="muted sm center" style="padding:24px 8px">สวัสดีค่ะ มีข้อสงสัยเรื่องคุกกี้หรือออเดอร์ พิมพ์คุยกับแอดมินได้เลย</p>'}
      </div>
      <form class="cd-form" id="custChatForm">
        <input name="body" id="custChatIn" placeholder="พิมพ์ข้อความถึงร้าน..." autocomplete="off" required>
        <button class="btn btn-primary btn-sm" type="submit">ส่ง</button>
      </form>`;
    const sc = $('#custChatScroll'); if (sc) sc.scrollTop = sc.scrollHeight;
  }
}

function renderFooter() {
  $('#siteFooter').innerHTML = `<div class="foot-wave" aria-hidden="true"><svg viewBox="0 0 1440 54" preserveAspectRatio="none"><path d="M0,26 C320,58 640,0 960,28 C1180,46 1340,14 1440,24 L1440,54 L0,54 Z"/></svg></div>
  <div class="wrap foot-grid">
    <div><a class="brand light" href="#/home">${Theme.logoHTML()}<span class="brand-text"><strong>${SHOP.name}</strong><small>${SHOP.tagline}</small></span></a>
      <p>คุกกี้โฮมเมด อบสดใหม่ทุกวัน คัดสรรวัตถุดิบคุณภาพเพื่อทุกช่วงเวลาพิเศษ</p></div>
    <div><h4>เมนู</h4><a href="#/products">สินค้าทั้งหมด</a><a href="#/orders">คำสั่งซื้อของฉัน</a><a href="#/contact">ติดต่อร้าน</a></div>
    <div><h4>ติดต่อ</h4><a class="foot-row" href="tel:${SHOP.phoneTel}">${ICON.phone}<span>${SHOP.phoneDisplay}</span></a><a class="foot-row" href="${SHOP.lineUrl}" target="_blank" rel="noopener">${ICON.chat}<span>LINE ${SHOP.lineId}</span></a><span class="foot-row">${ICON.clock}<span>${SHOP.hours}</span></span></div>
    <div><h4>บริการ</h4><span class="foot-row">${ICON.flame}<span>อบสดใหม่ทุกออเดอร์</span></span><span class="foot-row">${ICON.gift}<span>แพ็กของขวัญ + การ์ดอวยพร</span></span><span class="foot-row">${ICON.shield}<span>ชำระเงินปลอดภัย</span></span></div>
  </div><div class="copy">© ${new Date().getFullYear()} ${SHOP.website || SHOP.name} · Baked fresh &amp; made with love</div>`;
}
