/* ====== Admin Portal Controller & Modals ====== */
const UI = {
  tab: 'dash',
  menuOpen: false,
  orderFilter: 'all',
  orderQuery: '',
  openOrderId: null,
  prodCat: 'all',
  prodQuery: '',
  custQuery: '',
  chatQuery: '',
  chatUid: null,
  chatOrderId: null,
  chatMobileOpen: false
};

let pendingImgBlob = null;
let pendingImgRemove = false;

function toast(msg, type = 'ok') {
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = msg;
  $('#toastRoot').appendChild(el);
  setTimeout(() => el.classList.add('show'), 10);
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, 3200);
}

function openModal(html, cls = '') {
  $('#modalRoot').innerHTML = `<div class="modal-back" data-act="modal-bg"><div class="modal ${cls}" role="dialog" aria-modal="true">
    <button class="icon-btn modal-x" data-act="modal-close" aria-label="ปิด">${ICON.x}</button>${html}</div></div>`;
  document.body.classList.add('no-scroll');
}
function closeModal() {
  $('#modalRoot').innerHTML = '';
  document.body.classList.remove('no-scroll');
  pendingImgBlob = null;
  pendingImgRemove = false;
}

function render(preserveFocus = false) {
  let focusId = null, selStart = null;
  if (preserveFocus && document.activeElement?.id) {
    focusId = document.activeElement.id;
    selStart = document.activeElement.selectionStart;
  }
  const root = $('#root');
  if (!State.admin) {
    root.innerHTML = Views.login();
    return;
  }
  root.innerHTML = Views.shell(UI);

  if (UI.tab === 'chat') {
    const sc = $('#chatScroll');
    if (sc) sc.scrollTop = sc.scrollHeight;
  }
  if (focusId) {
    const el = $('#' + focusId);
    if (el) { el.focus(); if (selStart != null && el.setSelectionRange) try { el.setSelectionRange(selStart, selStart); } catch {} }
  }
}

/* ---- Product Add / Edit Modal ---- */
function nextProductId(cat) {
  const pre = cat === 'single' ? 's' : cat === 'small' ? 'b' : 'g';
  const nums = State.products.filter(p => p.id.startsWith(pre)).map(p => parseInt(p.id.slice(1), 10) || 0);
  return pre + ((nums.length ? Math.max(...nums) : 0) + 1);
}

function openProductModal(id = null) {
  const existing = id ? State.products.find(p => p.id === id) : null;
  const p = existing || {
    id: nextProductId('single'), cat: 'single', name: '', flavor: '', description: '',
    price: 25, pieces: 1, stock: 30, allergens: ['wheat', 'milk', 'egg'],
    ingredients: '', dough: '#DDA864', chip: '#4A2A1A', best: false, active: true, image_url: ''
  };
  pendingImgBlob = null;
  pendingImgRemove = false;

  openModal(`
    <h2>${existing ? 'แก้ไขสินค้า' : 'เพิ่มสินค้าใหม่'}</h2>
    <p class="muted sm">แก้ไขรูปภาพ จำนวนชิ้น แคปชัน และรายละเอียด แล้วจะอัปเดตขึ้นหน้าร้านทันที</p>
    <form id="prodForm" data-new="${existing ? '0' : '1'}" data-orig-id="${esc(p.id)}" novalidate class="mt-s">
      <div class="prod-form-img">
        <label class="img-drop" id="prodImgDrop">
          <input type="file" id="prodImgFile" accept="image/*" hidden>
          <div id="prodImgPrev">
            ${p.image_url ? `<img src="${esc(p.image_url)}" alt=""><span>คลิกเพื่อเปลี่ยนรูปสินค้า</span>` : `${ICON.upload}<b>อัปโหลดรูปสินค้า</b><small>JPG / PNG / WebP (แนะนำรูปสี่เหลี่ยมจัตุรัส)</small>`}
          </div>
        </label>
        ${p.image_url ? `<button type="button" class="btn btn-ghost btn-sm mt-xs" data-act="prod-img-clear">ลบรูป (กลับไปใช้ภาพเวกเตอร์)</button>` : ''}
      </div>

      <div class="grid2">
        <label class="field"><span>ชื่อสินค้า *</span><input name="name" value="${esc(p.name)}" placeholder="เช่น Classic Chocolate Chip" required></label>
        <label class="field"><span>ประเภท *</span>
          <select name="cat" id="prodCatSelect">
            ${Object.entries(CATS).map(([k, v]) => `<option value="${k}" ${p.cat === k ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
        </label>
      </div>

      <div class="grid2">
        <label class="field"><span>แคปชัน / รสชาติ *</span><input name="flavor" value="${esc(p.flavor)}" placeholder="เช่น ช็อกโกแลตชิพ หอมเนย" required></label>
        <label class="field"><span>รหัสสินค้า *</span><input name="id" value="${esc(p.id)}" ${existing ? 'readonly' : ''} required></label>
      </div>

      <div class="grid3">
        <label class="field"><span>ราคา (บาท) *</span><input name="price" type="number" min="0" value="${p.price}" required></label>
        <label class="field"><span>จำนวนชิ้นต่อหน่วย/กล่อง *</span><input name="pieces" type="number" min="1" value="${p.pieces}" required></label>
        <label class="field"><span>สต็อกคงเหลือ *</span><input name="stock" type="number" min="0" value="${p.stock}" required></label>
      </div>

      <label class="field"><span>รายละเอียดสินค้า (แคปชันยาว)</span><textarea name="description" rows="3" placeholder="บรรยายรสชาติ เนื้อสัมผัส ความพิเศษของสินค้า...">${esc(p.description || '')}</textarea></label>
      <label class="field"><span>ส่วนผสมหลัก</span><input name="ingredients" value="${esc(p.ingredients || '')}" placeholder="เช่น แป้งสาลี เนยแท้ ช็อกโกแลตชิพ ไข่ไก่"></label>

      <div class="field"><span>สารก่อภูมิแพ้</span>
        <div class="day-chips">
          ${Object.entries(ALLERGENS).map(([k, v]) => `<label class="day-chip"><input type="checkbox" name="allergen" value="${k}" ${(p.allergens || []).includes(k) ? 'checked' : ''}><span>${v}</span></label>`).join('')}
        </div>
      </div>

      <div class="row-gap mt-xs">
        <label class="check"><input type="checkbox" name="best" ${p.best ? 'checked' : ''}><span>ติดป้ายสินค้าขายดี</span></label>
        <label class="check"><input type="checkbox" name="active" ${p.active ? 'checked' : ''}><span>เปิดขายหน้าร้าน</span></label>
      </div>

      <div class="modal-foot">
        <button type="button" class="btn btn-ghost" data-act="modal-close">ยกเลิก</button>
        <button type="submit" class="btn btn-primary btn-lg" id="prodSaveBtn">บันทึกสินค้า</button>
      </div>
    </form>
  `, 'lg');
}

/* ---- Reject Slip Modal ---- */
function openRejectModal(orderId) {
  const o = State.orders.find(x => x.id === orderId);
  if (!o) return;
  openModal(`
    <h2>ปฏิเสธสลิปออเดอร์ ${o.id}</h2>
    <p class="muted sm">ระบบจะเปลี่ยนสถานะกลับเป็น "รอชำระเงิน" เพื่อให้ลูกค้าอัปโหลดสลิปใหม่ และส่งข้อความแจ้งเหตุผลไปในแชทของลูกค้าทันที</p>
    <form id="rejectSlipForm" data-id="${o.id}" class="mt-s">
      <label class="field"><span>เหตุผลที่แจ้งลูกค้า *</span>
        <textarea name="reason" rows="3" placeholder="เช่น ยอดโอนไม่ตรงกับยอดคำสั่งซื้อ / ภาพสลิปไม่ชัดเจน" required>ยอดโอนในสลิปไม่ตรงกับยอดคำสั่งซื้อ (${money(o.total)}) กรุณาตรวจสอบและส่งสลิปใหม่อีกครั้ง</textarea>
      </label>
      <div class="modal-foot">
        <button type="button" class="btn btn-ghost" data-act="modal-close">ยกเลิก</button>
        <button type="submit" class="btn btn-warn">ยืนยันปฏิเสธสลิป &amp; แจ้งลูกค้า</button>
      </div>
    </form>
  `, 'sm');
}

/* ---- Customer Detail Modal ---- */
function openCustomerModal(uid) {
  const c = State.customers.find(x => x.id === uid);
  if (!c) return;
  const addrs = State.addresses.filter(a => a.user_id === uid);
  const os = State.orders.filter(o => o.user_id === uid);
  const spent = os.filter(o => o.status === 'paid' || o.status === 'delivered').reduce((n, o) => n + o.total, 0);

  openModal(`
    <div class="row-between" style="padding-right:36px">
      <div><h2>${esc(c.first_name)} ${esc(c.last_name)}</h2><small class="muted">สมัครเมื่อ ${fmtDT(c.created_at)}</small></div>
      ${isOnline(c.id) ? '<span class="badge ok"><i class="dot-live"></i>ออนไลน์อยู่ตอนนี้</span>' : '<span class="badge">ออฟไลน์</span>'}
    </div>
    <div class="cust-meta-grid mt-s">
      <div><span>อีเมล</span><b>${esc(c.email || '—')}</b></div>
      <div><span>เบอร์โทร</span><b>${esc(c.phone || '—')}</b></div>
      <div><span>ยอดสั่งซื้อรวม</span><b>${money(spent)} (${os.length} ออเดอร์)</b></div>
      <div><span>ล็อกอินล่าสุด</span><b>${fmtDT(c.last_login_at)}</b></div>
    </div>

    <h4 class="mt">ที่อยู่ที่บันทึกไว้ (${addrs.length})</h4>
    ${addrs.length ? addrs.map(a => `<div class="info-tile">
      <b>${esc(a.label)}</b> · ${esc(a.first_name)} ${esc(a.last_name)} (${esc(a.phone)})
      <p class="muted sm">${esc(fmtAddr(a))}</p>
    </div>`).join('') : '<p class="muted sm">ยังไม่มีที่อยู่ที่บันทึกไว้</p>'}

    <h4 class="mt">ประวัติออเดอร์ (${os.length})</h4>
    ${os.length ? os.slice(0, 8).map(o => `<div class="info-tile row-between">
      <div><b>${o.id}</b> <span class="badge ${STATUS[o.status]?.tone || ''}">${STATUS[o.status]?.label || o.status}</span><small class="muted block">${fmtDT(o.created_at)} · รับ ${fmtDate(o.pickup_date)}</small></div>
      <div class="row-gap"><b>${money(o.total)}</b><button class="btn btn-soft btn-sm" data-act="open-order" data-id="${o.id}">ดูออเดอร์</button></div>
    </div>`).join('') : '<p class="muted sm">ยังไม่มีคำสั่งซื้อ</p>'}

    <div class="modal-foot">
      <button class="btn btn-primary" data-act="chat-open" data-uid="${c.id}">${ICON.chat} แชทกับลูกค้ารายนี้</button>
    </div>
  `, 'lg');
}

/* ---- Image resize helper ---- */
function resizeImage(file, max = 900) {
  return new Promise((res, rej) => {
    const rd = new FileReader(); rd.onerror = rej;
    rd.onload = () => {
      const img = new Image(); img.onerror = rej;
      img.onload = () => {
        const sc = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const dataUrl = c.toDataURL('image/jpeg', 0.84);
        c.toBlob(blob => res({ dataUrl, blob }), 'image/jpeg', 0.84);
      };
      img.src = rd.result;
    };
    rd.readAsDataURL(file);
  });
}

/* ---- Actions ---- */
const Actions = {
  'menu-toggle': () => { UI.menuOpen = !UI.menuOpen; render(); },
  'menu-close': () => { UI.menuOpen = false; render(); },
  'modal-close': () => closeModal(),
  'modal-bg': (el, e) => { if (e.target === el) closeModal(); },
  'tab': async el => {
    UI.tab = el.dataset.k;
    UI.menuOpen = false;
    if (UI.tab === 'chat') {
      const target = UI.chatUid || State.customers.find(c => c.id !== State.admin.id)?.id;
      if (target) { UI.chatUid = target; await Api.markChatRead(target); }
    }
    render();
  },
  'go-review': () => { UI.tab = 'orders'; UI.orderFilter = 'review'; UI.menuOpen = false; render(); },
  'refresh': async () => { await Api.loadAll(); toast('อัปเดตข้อมูลล่าสุดจาก Supabase แล้ว'); render(); },
  'logout': async () => { await Api.logout(); toast('ออกจากระบบแล้ว'); render(); },

  /* orders */
  'order-filter': el => { UI.orderFilter = el.dataset.k; render(); },
  'order-toggle': async el => {
    const id = el.dataset.id;
    UI.openOrderId = UI.openOrderId === id ? null : id;
    render();
    if (UI.openOrderId) {
      const o = State.orders.find(x => x.id === id);
      if (o?.slip_path && !State.slipUrls[o.slip_path]) {
        await Api.getSlipUrl(o.slip_path);
        render();
      }
    }
  },
  'open-order': async el => {
    closeModal();
    UI.tab = 'orders'; UI.orderFilter = 'all'; UI.openOrderId = el.dataset.id;
    const o = State.orders.find(x => x.id === el.dataset.id);
    render();
    if (o?.slip_path && !State.slipUrls[o.slip_path]) { await Api.getSlipUrl(o.slip_path); render(); }
  },
  'zoom-img': el => {
    openModal(`<div class="zoom-wrap"><img src="${esc(el.dataset.src)}" alt="สลิปเต็มจอ"></div>`, 'lg');
  },
  'order-approve': async el => {
    const o = State.orders.find(x => x.id === el.dataset.id);
    if (!o) return;
    el.disabled = true;
    const r = await Api.updateOrderStatus(o, 'paid', 'อนุมัติสลิปเรียบร้อย', true);
    if (r.error) toast(r.error, 'err'); else toast(`อนุมัติสลิป ${o.id} และแจ้งลูกค้าในแชทแล้ว`);
    render();
  },
  'order-reject-modal': el => openRejectModal(el.dataset.id),
  'order-deliver': async el => {
    const o = State.orders.find(x => x.id === el.dataset.id);
    if (!o) return;
    el.disabled = true;
    const r = await Api.updateOrderStatus(o, 'delivered', o.admin_note, true);
    if (r.error) toast(r.error, 'err'); else toast(`อัปเดต ${o.id} เป็นส่งมอบแล้ว`);
    render();
  },
  'order-cancel': async el => {
    const o = State.orders.find(x => x.id === el.dataset.id);
    if (!o || !confirm(`ต้องการยกเลิกออเดอร์ ${o.id} และคืนสต็อกสินค้าหรือไม่?`)) return;
    const r = await Api.updateOrderStatus(o, 'cancelled', 'ยกเลิกโดยแอดมิน', true);
    if (r.error) toast(r.error, 'err'); else toast(`ยกเลิกออเดอร์ ${o.id} แล้ว`);
    render();
  },

  /* products */
  'prod-cat': el => { UI.prodCat = el.dataset.k; render(); },
  'prod-new': () => openProductModal(null),
  'prod-edit': el => openProductModal(el.dataset.id),
  'prod-img-clear': () => {
    pendingImgBlob = null; pendingImgRemove = true;
    const prev = $('#prodImgPrev');
    if (prev) prev.innerHTML = `${ICON.upload}<b>อัปโหลดรูปสินค้า</b><small>ลบรูปเดิมแล้ว (จะกลับไปใช้ภาพเวกเตอร์เมื่อบันทึก)</small>`;
  },
  'prod-del': async el => {
    const p = State.products.find(x => x.id === el.dataset.id);
    if (!p || !confirm(`ต้องการลบสินค้า "${p.name}" ออกจากร้านหรือไม่?`)) return;
    const r = await Api.deleteProduct(p.id);
    if (r.error) toast(r.error, 'err'); else { toast('ลบสินค้าแล้ว'); render(); }
  },

  /* customers & chat */
  'cust-detail': el => openCustomerModal(el.dataset.uid),
  'chat-open': async el => {
    closeModal();
    UI.tab = 'chat';
    UI.chatUid = el.dataset.uid;
    UI.chatOrderId = el.dataset.oid || null;
    UI.chatMobileOpen = true;
    await Api.markChatRead(UI.chatUid);
    render();
    $('#chatInput')?.focus();
  },
  'chat-select': async el => {
    UI.chatUid = el.dataset.uid;
    UI.chatOrderId = null;
    UI.chatMobileOpen = true;
    await Api.markChatRead(UI.chatUid);
    render();
  },
  'chat-back': () => { UI.chatMobileOpen = false; render(); },
  'chat-tag-order': el => { UI.chatOrderId = UI.chatOrderId === el.dataset.oid ? null : el.dataset.oid; render(); },
  'chat-clear-order': () => { UI.chatOrderId = null; render(); },
  'chat-quick': el => {
    const inp = $('#chatInput');
    if (inp) { inp.value = QUICK_REPLIES[+el.dataset.i] || ''; inp.focus(); }
  },

  /* contact messages */
  'msg-toggle': async el => {
    const h = el.dataset.h === '1';
    await Api.toggleMessageHandled(+el.dataset.id, h);
    toast(h ? 'ทำเครื่องหมายตอบกลับแล้ว' : 'ตั้งเป็นรอดำเนินการ');
    render();
  }
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = Actions[el.dataset.act];
  if (fn) fn(el, e);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ---- Forms ---- */
document.addEventListener('submit', async e => {
  const f = e.target;
  if (f.id === 'adminLoginForm') {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(f).entries());
    const btn = $('button[type=submit]', f); btn.disabled = true;
    $('#loginErr').textContent = '';
    const r = await Api.login(fd.email, fd.password);
    btn.disabled = false;
    if (r.error) { $('#loginErr').textContent = r.error; return; }
    await bootAdmin();
  }

  if (f.id === 'prodForm') {
    e.preventDefault();
    const isNew = f.dataset.new === '1';
    const d = Object.fromEntries(new FormData(f).entries());
    const allergens = $$('input[name="allergen"]:checked', f).map(x => x.value);
    const id = (d.id || '').trim();
    if (!id || !d.name?.trim() || !d.flavor?.trim()) { toast('กรุณากรอกชื่อ รหัส และแคปชันสินค้า', 'err'); return; }

    const btn = $('#prodSaveBtn'); btn.disabled = true; btn.textContent = 'กำลังบันทึก...';
    const existing = State.products.find(x => x.id === id);
    let image_url = pendingImgRemove ? null : (existing?.image_url || null);
    if (pendingImgBlob) {
      const up = await Api.uploadProductImage(id, pendingImgBlob);
      if (up.error) { toast(up.error, 'err'); btn.disabled = false; btn.textContent = 'บันทึกสินค้า'; return; }
      image_url = up.url;
    }
    const r = await Api.saveProduct({
      id, cat: d.cat, name: d.name.trim(), flavor: d.flavor.trim(),
      description: (d.description || '').trim(),
      price: Math.max(0, parseInt(d.price, 10) || 0),
      pieces: Math.max(1, parseInt(d.pieces, 10) || 1),
      stock: Math.max(0, parseInt(d.stock, 10) || 0),
      allergens, ingredients: (d.ingredients || '').trim(),
      best: !!f.querySelector('[name="best"]').checked,
      active: !!f.querySelector('[name="active"]').checked,
      dough: existing?.dough || '#DDA864',
      chip: existing?.chip || '#4A2A1A',
      sort: existing?.sort ?? State.products.length,
      image_url
    }, isNew);
    btn.disabled = false; btn.textContent = 'บันทึกสินค้า';
    if (r.error) { toast(r.error, 'err'); return; }
    closeModal();
    toast(isNew ? 'เพิ่มสินค้าใหม่ขึ้นหน้าร้านแล้ว' : 'บันทึกการแก้ไขสินค้าแล้ว');
    render();
  }

  if (f.id === 'rejectSlipForm') {
    e.preventDefault();
    const o = State.orders.find(x => x.id === f.dataset.id);
    if (!o) return;
    const reason = (new FormData(f).get('reason') || '').toString().trim();
    const btn = $('button[type=submit]', f); btn.disabled = true;
    const r = await Api.rejectSlip(o, reason);
    btn.disabled = false;
    if (r.error) { toast(r.error, 'err'); return; }
    closeModal();
    toast(`ปฏิเสธสลิป ${o.id} และแจ้งลูกค้าในแชทแล้ว`);
    render();
  }

  if (f.id === 'chatForm') {
    e.preventDefault();
    const inp = $('#chatInput');
    const body = (inp?.value || '').trim();
    if (!body) return;
    inp.value = '';
    const r = await Api.sendChat(f.dataset.uid, body, UI.chatOrderId);
    if (r.error) { toast(r.error, 'err'); return; }
    UI.chatOrderId = null;
    render();
    $('#chatInput')?.focus();
  }
});

/* ---- Inputs & Quick Edits ---- */
document.addEventListener('change', async e => {
  const t = e.target;

  if (t.id === 'prodImgFile' && t.files[0]) {
    try {
      const out = await resizeImage(t.files[0]);
      pendingImgBlob = out.blob; pendingImgRemove = false;
      $('#prodImgPrev').innerHTML = `<img src="${out.dataUrl}" alt="ตัวอย่างรูป"><span>คลิกเพื่อเปลี่ยนรูปสินค้า</span>`;
    } catch { toast('อ่านไฟล์รูปไม่สำเร็จ', 'err'); }
  }

  if (t.id === 'prodCatSelect') {
    const f = t.closest('form');
    if (f?.dataset.new === '1') {
      const idIn = f.querySelector('[name="id"]');
      if (idIn) idIn.value = nextProductId(t.value);
      const pcsIn = f.querySelector('[name="pieces"]');
      if (pcsIn) pcsIn.value = t.value === 'single' ? 1 : t.value === 'small' ? 4 : 12;
    }
  }

  if (t.dataset.qprod) {
    const f = t.dataset.f;
    const val = f === 'active' ? t.checked : Math.max(f === 'pieces' ? 1 : 0, parseInt(t.value, 10) || 0);
    const r = await Api.quickUpdateProduct(t.dataset.qprod, { [f]: val });
    toast(r.error ? 'บันทึกไม่สำเร็จ' : 'อัปเดตสินค้าแล้ว', r.error ? 'err' : 'ok');
    if (f === 'active') render();
  }

  if (t.dataset.setting) {
    const k = t.dataset.setting;
    const patch = k === 'manual_slip' ? { auto_confirm_slip: !t.checked } : { [k]: Math.max(0, parseInt(t.value, 10) || 0) };
    const r = await Api.updateSettings(patch);
    toast(r.error ? 'บันทึกไม่สำเร็จ' : 'บันทึกการตั้งค่าแล้ว', r.error ? 'err' : 'ok');
  }

  if (t.dataset.closedDay !== undefined) {
    const d = +t.dataset.closedDay;
    const next = (State.settings.closed_days || []).filter(x => x !== d);
    if (t.checked) next.push(d);
    const r = await Api.updateSettings({ closed_days: next });
    toast(r.error ? 'บันทึกไม่สำเร็จ' : 'บันทึกวันหยุดร้านแล้ว', r.error ? 'err' : 'ok');
  }
});

document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'orderSearch') { UI.orderQuery = t.value; render(true); }
  if (t.id === 'prodSearch') { UI.prodQuery = t.value; render(true); }
  if (t.id === 'custSearch') { UI.custQuery = t.value; render(true); }
  if (t.id === 'chatSearch') { UI.chatQuery = t.value; render(true); }
});

/* ---- Boot ---- */
async function bootAdmin() {
  await Api.loadAll();
  Api.startRealtime(async (kind, payload) => {
    if (kind === 'chat' && payload?.sender_role === 'customer') {
      if (UI.tab === 'chat' && UI.chatUid === payload.customer_id) {
        await Api.markChatRead(payload.customer_id);
      } else {
        const cust = State.customers.find(c => c.id === payload.customer_id);
        toast(`ข้อความใหม่จาก ${cust ? cust.first_name : 'ลูกค้า'}: ${payload.body.slice(0, 40)}`);
      }
    }
    if (kind === 'orders' && UI.openOrderId) {
      const o = State.orders.find(x => x.id === UI.openOrderId);
      if (o?.slip_path && !State.slipUrls[o.slip_path]) await Api.getSlipUrl(o.slip_path);
    }
    render(true);
  });
  render();
}

(async () => {
  const admin = await Api.checkSession();
  if (admin) await bootAdmin();
  else render();
})();
