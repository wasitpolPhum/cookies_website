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
  settings: { capacity: 80, lead_days: 1, closed_days: [1], times: [], auto_confirm_slip: false },
  dayUsage: {},
  onlineMap: {},
  slipUrls: {},
  channels: [],
  realtimeOk: false
};

const Api = {
  isoDate(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },

  /* ---- Auth (Admin Allowlist Only) ---- */
  isAllowedAdmin(user) {
    const email = (user?.email || '').trim().toLowerCase();
    return ALLOWED_ADMINS.includes(email) && user?.app_metadata?.role === 'admin';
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
      email: session.user.email,
      name: prof ? `${prof.first_name} ${prof.last_name}`.trim() : 'ผู้ดูแลร้าน'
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

  /* ---- Load All Data ---- */
  async loadAll() {
    if (!State.admin) return;
    const from = new Date(); from.setHours(0, 0, 0, 0);
    const to = new Date(from); to.setDate(from.getDate() + 14);
    const [oRes, pRes, cRes, aRes, chRes, mRes, sRes, uRes] = await Promise.all([
      sb.from('orders').select('*, order_items(*), order_events(*)').order('created_at', { ascending: false }),
      sb.from('products').select('*').order('sort', { ascending: true }).order('id', { ascending: true }),
      sb.from('profiles').select('*').order('last_seen', { ascending: false, nullsFirst: false }),
      sb.from('addresses').select('*').order('created_at', { ascending: false }),
      sb.from('chat_messages').select('*').order('created_at', { ascending: true }),
      sb.from('messages').select('*').order('created_at', { ascending: false }),
      sb.from('shop_settings').select('*').eq('id', 1).maybeSingle(),
      sb.rpc('day_usage', { p_from: Api.isoDate(from), p_to: Api.isoDate(to) })
    ]);
    if (oRes.data) State.orders = oRes.data;
    if (pRes.data) State.products = pRes.data;
    if (cRes.data) State.customers = cRes.data;
    if (aRes.data) State.addresses = aRes.data;
    if (chRes.data) State.chats = chRes.data;
    if (mRes.data) State.messages = mRes.data;
    if (sRes.data) State.settings = sRes.data;
    const usage = {};
    (uRes.data || []).forEach(r => { usage[r.day] = r.pieces; });
    State.dayUsage = usage;
  },

  /* ---- Realtime Subscriptions (Presence + Orders + Chat + Profiles) ---- */
  startRealtime(onUpdate) {
    Api.stopRealtime();
    if (!State.admin) return;

    // 1. Presence: ฟังว่าลูกค้าคนไหนออนไลน์อยู่หน้าร้านตอนนี้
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

    // 2. DB Changes: orders, chat_messages, profiles, messages
    const dbCh = sb.channel('admin-live-db')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, async () => {
        const { data } = await sb.from('orders').select('*, order_items(*), order_events(*)').order('created_at', { ascending: false });
        if (data) State.orders = data;
        onUpdate('orders');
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

  /* ---- Orders & Slip Approval ---- */
  async getSlipUrl(path) {
    if (!path) return '';
    if (State.slipUrls[path]) return State.slipUrls[path];
    const { data } = await sb.storage.from('slips').createSignedUrl(path, 3600);
    if (data?.signedUrl) State.slipUrls[path] = data.signedUrl;
    return State.slipUrls[path] || '';
  },

  async updateOrderStatus(order, status, note = '', notifyChat = true) {
    const patch = { status };
    if (note !== undefined) patch.admin_note = note;
    const { error } = await sb.from('orders').update(patch).eq('id', order.id);
    if (error) return { error: 'อัปเดตสถานะไม่สำเร็จ: ' + error.message };
    if (notifyChat && order.user_id) {
      const msgMap = {
        paid: `อนุมัติสลิปออเดอร์ ${order.id} เรียบร้อยแล้ว กำลังเตรียมอบและจัดส่งให้ครับ${note ? ' (' + note + ')' : ''}`,
        delivered: `ออเดอร์ ${order.id} ส่งมอบเรียบร้อยแล้ว ขอบคุณที่อุดหนุน The Cookie House ครับ`,
        cancelled: `ออเดอร์ ${order.id} ถูกยกเลิก${note ? ' เนื่องจาก: ' + note : ''}`
      };
      if (msgMap[status]) await Api.sendChat(order.user_id, msgMap[status], order.id);
    }
    await Api.loadAll();
    return { ok: true };
  },

  async rejectSlip(order, reason) {
    const cleanReason = reason.trim() || 'สลิปไม่ชัดเจนหรือยอดโอนไม่ตรง กรุณาอัปโหลดสลิปใหม่อีกครั้ง';
    const { error } = await sb.from('orders').update({
      status: 'pending',
      admin_note: cleanReason,
      slip_path: null,
      slip_amount: null,
      slip_at: null
    }).eq('id', order.id);
    if (error) return { error: 'ปฏิเสธสลิปไม่สำเร็จ: ' + error.message };
    if (order.user_id) {
      await Api.sendChat(order.user_id, `สลิปออเดอร์ ${order.id} ไม่ผ่านการตรวจสอบ: ${cleanReason} กรุณาเข้าหน้าคำสั่งซื้อเพื่ออัปโหลดสลิปใหม่ครับ`, order.id);
    }
    await Api.loadAll();
    return { ok: true };
  },

  /* ---- Products CRUD + Photo Upload ---- */
  async uploadProductImage(productId, blob) {
    const path = `${productId}-${Date.now()}.jpg`;
    const up = await sb.storage.from('products').upload(path, blob, { contentType: 'image/jpeg', upsert: true });
    if (up.error) return { error: 'อัปโหลดรูปสินค้าไม่สำเร็จ: ' + up.error.message };
    const { data } = sb.storage.from('products').getPublicUrl(path);
    return { url: data.publicUrl };
  },

  async saveProduct(prod, isNew) {
    const row = {
      id: prod.id,
      cat: prod.cat,
      name: prod.name,
      flavor: prod.flavor,
      description: prod.description,
      price: prod.price,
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
    await Api.loadAll();
    return { ok: true };
  },

  async quickUpdateProduct(id, patch) {
    const { error } = await sb.from('products').update(patch).eq('id', id);
    if (!error) {
      const p = State.products.find(x => x.id === id);
      if (p) Object.assign(p, patch);
    }
    return { error };
  },

  async deleteProduct(id) {
    const { error } = await sb.from('products').delete().eq('id', id);
    if (error) return { error: 'ลบสินค้าไม่สำเร็จ: ' + error.message };
    State.products = State.products.filter(x => x.id !== id);
    return { ok: true };
  },

  /* ---- Live Chat ---- */
  async sendChat(customerId, body, orderId = null) {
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

  /* ---- Settings & Contact Messages ---- */
  async updateSettings(patch) {
    const { error } = await sb.from('shop_settings').update(patch).eq('id', 1);
    if (!error) Object.assign(State.settings, patch);
    return { error };
  },

  async toggleMessageHandled(id, handled) {
    const { error } = await sb.from('messages').update({ handled }).eq('id', id);
    if (!error) {
      const m = State.messages.find(x => x.id === id);
      if (m) m.handled = handled;
    }
    return { error };
  }
};
