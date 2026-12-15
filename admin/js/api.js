/* ====== Supabase API + Realtime Layer สำหรับ Admin Portal ====== */
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const State = {
  admin: null,
  orders: [],
  products: [],
  customers: [],
  addresses: [],
  chats: [],
  messages: [],
  inventoryLogs: [],
  adminLogs: [],
  permissions: [],
  settings: { capacity: 80, lead_days: 1, closed_days: [1], times: [], auto_confirm_slip: false },
  dayUsage: {},
  onlineMap: {},
  slipUrls: {},
  channels: [],
  realtimeOk: false
};

const Api = {
  isoDate(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  },

  /* ---- Auth (Admin Allowlist Only) ---- */
  isAllowedAdmin(user) {
    const email = (user?.email || '').trim().toLowerCase();
    return ALLOWED_ADMINS.includes(email) && user?.app_metadata?.role === 'admin';
  },

  myPerms() {
    const email = (State.admin?.email || '').toLowerCase();
    const row = State.permissions.find(p => (p.email || '').toLowerCase() === email);
    return row || {
      email,
      display_name: State.admin?.name || 'ผู้ดูแลร้าน',
      role_label: 'ผู้ดูแลหลัก',
      can_approve_slip: true,
      can_manage_orders: true,
      can_manage_products: true,
      can_manage_stock: true,
      can_chat: true,
      can_manage_settings: true
    };
  },

  can(permKey) {
    return !!Api.myPerms()[permKey];
  },

  async checkSession() {
    const { data: { session } } = await sb.auth.getSession();
    if (!session?.user) { State.admin = null; return null; }
    if (!Api.isAllowedAdmin(session.user)) {
      await sb.auth.signOut();
      State.admin = null;
      return null;
    }
    const { data: prof } = await sb.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
    State.admin = {
      id: session.user.id,
      email: session.user.email.toLowerCase(),
      name: prof ? `${prof.first_name} ${prof.last_name}`.trim() || session.user.email : session.user.email
    };
    return State.admin;
  },

  async login(email, password) {
    const clean = String(email || '').trim().toLowerCase();
    if (!ALLOWED_ADMINS.includes(clean)) {
      return { error: 'อีเมลนี้ไม่ได้รับอนุญาตให้เข้าสู่ระบบผู้ดูแลร้าน' };
    }
    const { data, error } = await sb.auth.signInWithPassword({ email: clean, password });
    if (error) {
      if (/not confirmed/i.test(error.message || '')) return { error: 'กรุณายืนยันอีเมลก่อนเข้าสู่ระบบแอดมิน' };
      return { error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง (หากยังไม่เคยตั้งรหัสผ่าน กรุณาสมัครสมาชิกที่หน้าร้านด้วยอีเมลแอดมินก่อน)' };
    }
    if (!Api.isAllowedAdmin(data.user)) {
      await sb.auth.signOut();
      return { error: 'บัญชีนี้ไม่มีสิทธิ์ผู้ดูแลระบบ (Admin)' };
    }
    await Api.checkSession();
    await sb.from('profiles').update({ last_login_at: new Date().toISOString(), last_seen: new Date().toISOString() }).eq('id', State.admin.id);
    return { admin: State.admin };
  },

  async logout() {
    Api.stopRealtime();
    await sb.auth.signOut();
    State.admin = null;
  },

  /* ---- Audit Log ---- */
  async logAction(action, targetType = '', targetId = '', details = '') {
    if (!State.admin) return;
    const row = {
      admin_id: State.admin.id,
      admin_email: State.admin.email,
      action,
      target_type: targetType,
      target_id: String(targetId || ''),
      details: String(details || '').slice(0, 500)
    };
    const { data } = await sb.from('admin_logs').insert(row).select().single();
    if (data && !State.adminLogs.some(x => x.id === data.id)) State.adminLogs.unshift(data);
  },

  /* ---- Load All Data ---- */
  async loadAll() {
    if (!State.admin) return;
    const from = new Date(); from.setHours(0, 0, 0, 0);
    const to = new Date(from); to.setDate(from.getDate() + 14);
    const [oRes, pRes, cRes, aRes, chRes, mRes, sRes, uRes, invRes, logRes, permRes] = await Promise.all([
      sb.from('orders').select('*, order_items(*), order_events(*)').order('created_at', { ascending: false }),
      sb.from('products').select('*').order('sort', { ascending: true }).order('id', { ascending: true }),
      sb.from('profiles').select('*').order('last_seen', { ascending: false, nullsFirst: false }),
      sb.from('addresses').select('*').order('created_at', { ascending: false }),
      sb.from('chat_messages').select('*').order('created_at', { ascending: true }),
      sb.from('messages').select('*').order('created_at', { ascending: false }),
      sb.from('shop_settings').select('*').eq('id', 1).maybeSingle(),
      sb.rpc('day_usage', { p_from: Api.isoDate(from), p_to: Api.isoDate(to) }),
      sb.from('inventory_logs').select('*').order('created_at', { ascending: false }).limit(200),
      sb.from('admin_logs').select('*').order('created_at', { ascending: false }).limit(200),
      sb.from('admin_permissions').select('*').order('email', { ascending: true })
    ]);
    if (oRes.data) State.orders = oRes.data;
    if (pRes.data) State.products = pRes.data;
    if (cRes.data) State.customers = cRes.data;
    if (aRes.data) State.addresses = aRes.data;
    if (chRes.data) State.chats = chRes.data;
    if (mRes.data) State.messages = mRes.data;
    if (sRes.data) State.settings = sRes.data;
    if (invRes.data) State.inventoryLogs = invRes.data;
    if (logRes.data) State.adminLogs = logRes.data;
    if (permRes.data) State.permissions = permRes.data;
    const usage = {};
    (uRes.data || []).forEach(r => { usage[r.day] = r.pieces; });
    State.dayUsage = usage;

    // Preload signed URLs for pending review slips so dashboard & payment queue show immediately
    await Api.preloadPendingSlips();
  },

  async preloadPendingSlips() {
    const need = State.orders
      .filter(o => o.slip_path && !State.slipUrls[o.slip_path] && (o.status === 'review' || o.status === 'cancel_requested'))
      .slice(0, 10);
    if (!need.length) return;
    await Promise.all(need.map(o => Api.getSlipUrl(o.slip_path)));
  },

  /* ---- Realtime Subscriptions ---- */
  startRealtime(onUpdate) {
    Api.stopRealtime();
    if (!State.admin) return;

    const pres = sb.channel('shop-online', { config: { presence: { key: State.admin.id } } });
    pres.on('presence', { event: 'sync' }, () => {
      const st = pres.presenceState();
      const map = {};
      Object.entries(st).forEach(([k, arr]) => { if (arr && arr.length) map[k] = arr[arr.length - 1]; });
      State.onlineMap = map;
      onUpdate('presence');
    });
    pres.subscribe(async status => {
      if (status === 'SUBSCRIBED') {
        State.realtimeOk = true;
        await pres.track({ id: State.admin.id, name: State.admin.name, phone: '', role: 'admin', page: 'admin-portal', at: Date.now() });
        onUpdate('presence');
      }
    });

    const dbCh = sb.channel('admin-live-db')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, async payload => {
        const { data } = await sb.from('orders').select('*, order_items(*), order_events(*)').order('created_at', { ascending: false });
        if (data) State.orders = data;
        await Api.preloadPendingSlips();
        onUpdate('orders', payload);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, async () => {
        const { data } = await sb.from('products').select('*').order('sort', { ascending: true }).order('id', { ascending: true });
        if (data) State.products = data;
        onUpdate('products');
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'inventory_logs' }, payload => {
        if (payload.new && !State.inventoryLogs.some(x => x.id === payload.new.id)) {
          State.inventoryLogs.unshift(payload.new);
        }
        onUpdate('inventory');
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'admin_logs' }, payload => {
        if (payload.new && !State.adminLogs.some(x => x.id === payload.new.id)) {
          State.adminLogs.unshift(payload.new);
        }
        onUpdate('logs');
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'admin_permissions' }, async () => {
        const { data } = await sb.from('admin_permissions').select('*').order('email', { ascending: true });
        if (data) State.permissions = data;
        onUpdate('permissions');
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages' }, payload => {
        const row = payload.new;
        if (!State.chats.some(c => c.id === row.id)) State.chats.push(row);
        onUpdate('chat', row);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'chat_messages' }, payload => {
        const idx = State.chats.findIndex(c => c.id === payload.new.id);
        if (idx >= 0) State.chats[idx] = payload.new;
        onUpdate('chat-read');
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, async () => {
        const { data } = await sb.from('profiles').select('*').order('last_seen', { ascending: false, nullsFirst: false });
        if (data) State.customers = data;
        onUpdate('customers');
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, async () => {
        const { data } = await sb.from('messages').select('*').order('created_at', { ascending: false });
        if (data) State.messages = data;
        onUpdate('messages');
      })
      .subscribe();

    State.channels = [pres, dbCh];
  },

  stopRealtime() {
    State.channels.forEach(ch => sb.removeChannel(ch));
    State.channels = [];
    State.realtimeOk = false;
  },

  /* ---- Orders, Slips, Shipment Tracking & Cancel Requests ---- */
  async getSlipUrl(path) {
    if (!path) return '';
    if (State.slipUrls[path]) return State.slipUrls[path];
    const { data } = await sb.storage.from('slips').createSignedUrl(path, 3600);
    if (data?.signedUrl) State.slipUrls[path] = data.signedUrl;
    return State.slipUrls[path] || '';
  },

  async approveSlip(order, note = 'อนุมัติสลิปเรียบร้อย') {
    if (!Api.can('can_approve_slip')) return { error: 'บัญชีของคุณไม่มีสิทธิ์อนุมัติสลิป' };
    const { error } = await sb.from('orders').update({ status: 'preparing', admin_note: note }).eq('id', order.id);
    if (error) return { error: 'อนุมัติสลิปไม่สำเร็จ: ' + error.message };
    await Api.logAction('อนุมัติสลิปการโอนเงิน', 'order', order.id, `ยืนยันยอด ${Number(order.total || 0).toLocaleString('th-TH')} บาท และเปลี่ยนสถานะเป็นกำลังเตรียมสินค้า`);
    if (order.user_id) {
      await Api.sendChat(order.user_id, `อนุมัติสลิปออเดอร์ ${order.id} เรียบร้อยแล้ว กำลังเตรียมสินค้าและอบสดใหม่ให้ครับ`, order.id);
    }
    await Api.loadAll();
    return { ok: true };
  },

  async rejectSlip(order, reason) {
    if (!Api.can('can_approve_slip')) return { error: 'บัญชีของคุณไม่มีสิทธิ์ปฏิเสธสลิป' };
    const cleanReason = reason.trim() || 'สลิปไม่ชัดเจนหรือยอดโอนไม่ตรง กรุณาอัปโหลดสลิปใหม่อีกครั้ง';
    const { error } = await sb.from('orders').update({
      status: 'pending',
      admin_note: cleanReason,
      slip_path: null,
      slip_amount: null,
      slip_at: null
    }).eq('id', order.id);
    if (error) return { error: 'ปฏิเสธสลิปไม่สำเร็จ: ' + error.message };
    await Api.logAction('ปฏิเสธสลิปการโอนเงิน', 'order', order.id, cleanReason);
    if (order.user_id) {
      await Api.sendChat(order.user_id, `สลิปออเดอร์ ${order.id} ไม่ผ่านการตรวจสอบ: ${cleanReason} กรุณาเข้าหน้าคำสั่งซื้อเพื่ออัปโหลดสลิปใหม่ครับ`, order.id);
    }
    await Api.loadAll();
    return { ok: true };
  },

  async updateOrderStatus(order, status, note, trackingNote, notifyChat = true) {
    if (!Api.can('can_manage_orders')) return { error: 'บัญชีของคุณไม่มีสิทธิ์จัดการสถานะคำสั่งซื้อ' };
    const patch = { status };
    if (note !== undefined) patch.admin_note = note;
    if (trackingNote !== undefined) patch.tracking_note = trackingNote;
    const { error } = await sb.from('orders').update(patch).eq('id', order.id);
    if (error) return { error: 'อัปเดตสถานะไม่สำเร็จ: ' + error.message };
    const stLabel = STATUS[status]?.label || status;
    await Api.logAction('เปลี่ยนสถานะออเดอร์', 'order', order.id, `${STATUS[order.status]?.label || order.status} -> ${stLabel}${trackingNote ? ` (${trackingNote})` : ''}`);
    if (notifyChat && order.user_id) {
      const msgMap = {
        preparing: `ออเดอร์ ${order.id} กำลังเตรียมสินค้าและอบสดใหม่ให้ครับ`,
        packed:    `ออเดอร์ ${order.id} แพ็กสินค้าเรียบร้อยแล้ว เตรียมจัดส่งตามรอบครับ`,
        shipping:  `ออเดอร์ ${order.id} อยู่ระหว่างการจัดส่งแล้วครับ${trackingNote ? ' · ' + trackingNote : ''}`,
        delivered: `ออเดอร์ ${order.id} จัดส่งสำเร็จเรียบร้อยแล้ว ขอบคุณที่อุดหนุน The Cookie House ครับ`,
        cancelled: `ออเดอร์ ${order.id} ถูกยกเลิก${note ? ' เนื่องจาก: ' + note : ''}`
      };
      if (msgMap[status]) await Api.sendChat(order.user_id, msgMap[status], order.id);
    }
    await Api.loadAll();
    return { ok: true };
  },

  async saveTrackingNote(order, trackingNote) {
    if (!Api.can('can_manage_orders')) return { error: 'บัญชีของคุณไม่มีสิทธิ์แก้ไขข้อมูลจัดส่ง' };
    const clean = String(trackingNote || '').trim();
    const { error } = await sb.from('orders').update({ tracking_note: clean }).eq('id', order.id);
    if (error) return { error: 'บันทึกหมายเหตุจัดส่งไม่สำเร็จ' };
    order.tracking_note = clean;
    await Api.logAction('อัปเดตข้อมูลจัดส่ง', 'order', order.id, clean || 'ล้างข้อมูลจัดส่ง');
    return { ok: true };
  },

  async approveCancelRequest(order, note = '') {
    if (!Api.can('can_manage_orders')) return { error: 'บัญชีของคุณไม่มีสิทธิ์อนุมัติการยกเลิก' };
    const cleanNote = note.trim() || `อนุมัติคำขอยกเลิก (${order.cancel_reason || 'ตามคำขอลูกค้า'})`;
    const { error } = await sb.from('orders').update({ status: 'cancelled', admin_note: cleanNote }).eq('id', order.id);
    if (error) return { error: 'อนุมัติการยกเลิกไม่สำเร็จ: ' + error.message };
    await Api.logAction('อนุมัติคำขอยกเลิกออเดอร์', 'order', order.id, `${cleanNote} (คืนสต็อกอัตโนมัติ)`);
    if (order.user_id) {
      await Api.sendChat(order.user_id, `อนุมัติคำขอยกเลิกออเดอร์ ${order.id} เรียบร้อยแล้ว${note ? ' · ' + note : ''}`, order.id);
    }
    await Api.loadAll();
    return { ok: true };
  },

  async declineCancelRequest(order, note = '') {
    if (!Api.can('can_manage_orders')) return { error: 'บัญชีของคุณไม่มีสิทธิ์พิจารณาคำขอยกเลิก' };
    const restoreStatus = order.prev_status && order.prev_status !== 'cancel_requested' ? order.prev_status : 'preparing';
    const cleanNote = note.trim() || 'ไม่สามารถยกเลิกออเดอร์ได้ เนื่องจากอยู่ระหว่างดำเนินการ';
    const { error } = await sb.from('orders').update({ status: restoreStatus, admin_note: cleanNote }).eq('id', order.id);
    if (error) return { error: 'ปฏิเสธคำขอยกเลิกไม่สำเร็จ: ' + error.message };
    await Api.logAction('ปฏิเสธคำขอยกเลิกออเดอร์', 'order', order.id, `คืนสถานะเป็น ${STATUS[restoreStatus]?.label || restoreStatus}: ${cleanNote}`);
    if (order.user_id) {
      await Api.sendChat(order.user_id, `ไม่สามารถอนุมัติการยกเลิกออเดอร์ ${order.id} ได้: ${cleanNote}`, order.id);
    }
    await Api.loadAll();
    return { ok: true };
  },

  /* ---- Products & Stock Management ---- */
  async uploadProductImage(productId, blob) {
    const path = `${productId}-${Date.now()}.jpg`;
    const up = await sb.storage.from('products').upload(path, blob, { contentType: 'image/jpeg', upsert: true });
    if (up.error) return { error: 'อัปโหลดรูปสินค้าไม่สำเร็จ: ' + up.error.message };
    const { data } = sb.storage.from('products').getPublicUrl(path);
    return { url: data.publicUrl };
  },

  async saveProduct(prod, isNew) {
    if (!Api.can('can_manage_products')) return { error: 'บัญชีของคุณไม่มีสิทธิ์จัดการสินค้า' };
    const prev = !isNew ? State.products.find(x => x.id === prod.id) : null;
    const row = {
      id: prod.id,
      cat: prod.cat,
      name: prod.name,
      flavor: prod.flavor,
      description: prod.description,
      price: prod.price,
      cost_price: prod.cost_price ?? 0,
      low_stock_threshold: prod.low_stock_threshold ?? 10,
      pieces: prod.pieces,
      stock: prod.stock,
      allergens: prod.allergens,
      ingredients: prod.ingredients,
      dough: prod.dough || '#DDA864',
      chip: prod.chip || '#4A2A1A',
      best: !!prod.best,
      active: !!prod.active,
      image_url: prod.image_url || null,
      sort: prod.sort ?? State.products.length
    };
    const { error } = isNew
      ? await sb.from('products').insert(row)
      : await sb.from('products').update(row).eq('id', prod.id);
    if (error) return { error: error.code === '23505' ? 'รหัสสินค้านี้มีอยู่แล้ว' : 'บันทึกสินค้าไม่สำเร็จ: ' + error.message };

    if (isNew && row.stock > 0) {
      await sb.from('inventory_logs').insert({
        product_id: row.id, product_name: row.name, change_qty: row.stock, stock_after: row.stock,
        reason: 'restock', note: 'ตั้งสต็อกเริ่มต้นสินค้าใหม่', actor_email: State.admin.email
      });
    } else if (prev && prev.stock !== row.stock) {
      const diff = row.stock - prev.stock;
      await sb.from('inventory_logs').insert({
        product_id: row.id, product_name: row.name, change_qty: diff, stock_after: row.stock,
        reason: diff > 0 ? 'restock' : 'manual_adjust', note: 'แก้ไขสต็อกจากหน้าจัดการสินค้า', actor_email: State.admin.email
      });
    }
    await Api.logAction(isNew ? 'เพิ่มสินค้าใหม่' : 'แก้ไขข้อมูลสินค้า', 'product', row.id, `${row.name} (ราคา ${row.price}฿, ${row.pieces} ชิ้น, สต็อก ${row.stock})`);
    await Api.loadAll();
    return { ok: true };
  },

  async quickUpdateProduct(id, patch) {
    const needStockPerm = 'stock' in patch || 'low_stock_threshold' in patch;
    if (needStockPerm && !Api.can('can_manage_stock')) return { error: { message: 'ไม่มีสิทธิ์จัดการสต็อก' } };
    if (!needStockPerm && !Api.can('can_manage_products')) return { error: { message: 'ไม่มีสิทธิ์จัดการสินค้า' } };
    const prev = State.products.find(x => x.id === id);
    const { error } = await sb.from('products').update(patch).eq('id', id);
    if (!error && prev) {
      if ('stock' in patch && prev.stock !== patch.stock) {
        const diff = patch.stock - prev.stock;
        const { data: logRow } = await sb.from('inventory_logs').insert({
          product_id: id, product_name: prev.name, change_qty: diff, stock_after: patch.stock,
          reason: diff > 0 ? 'restock' : 'manual_adjust', note: 'แก้ไขสต็อกด่วน', actor_email: State.admin.email
        }).select().single();
        if (logRow && !State.inventoryLogs.some(x => x.id === logRow.id)) State.inventoryLogs.unshift(logRow);
      }
      const desc = Object.entries(patch).map(([k, v]) => `${k}=${v}`).join(', ');
      await Api.logAction('อัปเดตสินค้าด่วน', 'product', id, `${prev.name}: ${desc}`);
      Object.assign(prev, patch);
    }
    return { error };
  },

  async adjustStock(product, delta, reason = 'restock', note = '') {
    if (!Api.can('can_manage_stock')) return { error: 'บัญชีของคุณไม่มีสิทธิ์ปรับสต็อกสินค้า' };
    const nextStock = Math.max(0, Number(product.stock || 0) + Number(delta || 0));
    const actualDelta = nextStock - Number(product.stock || 0);
    if (actualDelta === 0) return { error: 'จำนวนสต็อกไม่มีการเปลี่ยนแปลง' };
    const { error } = await sb.from('products').update({ stock: nextStock }).eq('id', product.id);
    if (error) return { error: 'อัปเดตสต็อกไม่สำเร็จ: ' + error.message };
    const { data: invRow } = await sb.from('inventory_logs').insert({
      product_id: product.id,
      product_name: product.name,
      change_qty: actualDelta,
      stock_after: nextStock,
      reason,
      note: note.trim() || (STOCK_REASONS[reason]?.label || 'ปรับสต็อก'),
      actor_email: State.admin.email
    }).select().single();
    if (invRow && !State.inventoryLogs.some(x => x.id === invRow.id)) State.inventoryLogs.unshift(invRow);
    product.stock = nextStock;
    await Api.logAction('ปรับสต็อกสินค้า', 'stock', product.id, `${product.name}: ${actualDelta > 0 ? '+' : ''}${actualDelta} (คงเหลือ ${nextStock}) · ${note.trim() || STOCK_REASONS[reason]?.label || ''}`);
    return { ok: true };
  },

  async deleteProduct(id) {
    if (!Api.can('can_manage_products')) return { error: 'บัญชีของคุณไม่มีสิทธิ์ลบสินค้า' };
    const prev = State.products.find(x => x.id === id);
    const { error } = await sb.from('products').delete().eq('id', id);
    if (error) return { error: 'ลบสินค้าไม่สำเร็จ: ' + error.message };
    State.products = State.products.filter(x => x.id !== id);
    await Api.logAction('ลบสินค้า', 'product', id, prev ? prev.name : id);
    return { ok: true };
  },

  /* ---- Live Chat ---- */
  async sendChat(customerId, body, orderId = null) {
    if (!Api.can('can_chat')) return { error: 'บัญชีของคุณไม่มีสิทธิ์ส่งข้อความแชท' };
    if (!State.admin || !body.trim()) return { error: 'กรุณาพิมพ์ข้อความ' };
    const { data, error } = await sb.from('chat_messages').insert({
      customer_id: customerId,
      sender_id: State.admin.id,
      sender_role: 'admin',
      order_id: orderId || null,
      body: body.trim(),
      read_by_admin: true,
      read_by_customer: false
    }).select().single();
    if (error) return { error: 'ส่งข้อความไม่สำเร็จ' };
    if (data && !State.chats.some(c => c.id === data.id)) State.chats.push(data);
    return { data };
  },

  async markChatRead(customerId) {
    const unread = State.chats.filter(c => c.customer_id === customerId && c.sender_role === 'customer' && !c.read_by_admin);
    if (!unread.length) return;
    unread.forEach(c => { c.read_by_admin = true; });
    await sb.from('chat_messages').update({ read_by_admin: true })
      .eq('customer_id', customerId).eq('sender_role', 'customer').eq('read_by_admin', false);
  },

  /* ---- Settings, Permissions & Contact Messages ---- */
  async updateSettings(patch) {
    if (!Api.can('can_manage_settings')) return { error: { message: 'ไม่มีสิทธิ์แก้ไขการตั้งค่าร้าน' } };
    const { error } = await sb.from('shop_settings').update(patch).eq('id', 1);
    if (!error) {
      Object.assign(State.settings, patch);
      await Api.logAction('แก้ไขการตั้งค่าร้าน', 'settings', 'shop', JSON.stringify(patch));
    }
    return { error };
  },

  async updateAdminPermissions(email, patch) {
    if (!Api.can('can_manage_settings')) return { error: { message: 'ไม่มีสิทธิ์จัดการสิทธิ์ Admin' } };
    const cleanPatch = { ...patch, updated_at: new Date().toISOString() };
    const { error } = await sb.from('admin_permissions').update(cleanPatch).eq('email', email);
    if (!error) {
      const row = State.permissions.find(p => p.email === email);
      if (row) Object.assign(row, cleanPatch);
      const summary = Object.entries(patch).map(([k, v]) => `${k}=${v}`).join(', ');
      await Api.logAction('แก้ไขสิทธิ์ Admin', 'permission', email, summary);
    }
    return { error };
  },

  async toggleMessageHandled(id, handled) {
    const { error } = await sb.from('messages').update({ handled }).eq('id', id);
    if (!error) {
      const m = State.messages.find(x => x.id === id);
      if (m) m.handled = handled;
      await Api.logAction('อัปเดตข้อความติดต่อ', 'message', id, handled ? 'ทำเครื่องหมายตอบกลับแล้ว' : 'ตั้งเป็นรอตอบกลับ');
    }
    return { error };
  }
};
