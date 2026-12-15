// สมัครสมาชิกด้วยเบอร์โทร + รหัสผ่าน
// ใช้ service role (อยู่ฝั่งเซิร์ฟเวอร์เท่านั้น) สร้างบัญชีที่ยืนยันแล้ว โดยใช้อีเมลสังเคราะห์จากเบอร์โทร
// (โปรเจกต์ยังไม่มีผู้ให้บริการ SMS จึงยังยืนยันเบอร์ด้วย OTP จริงไม่ได้)
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: "invalid_json" }, 400); }

  const firstName = String(b.firstName ?? "").trim();
  const lastName = String(b.lastName ?? "").trim();
  const phone = String(b.phone ?? "").replace(/[\s-]/g, "");
  const password = String(b.password ?? "");

  if (!firstName || firstName.length > 60 || !lastName || lastName.length > 60) return json({ error: "invalid_name" }, 400);
  if (!/^0\d{8,9}$/.test(phone)) return json({ error: "invalid_phone" }, 400);
  if (password.length < 6 || password.length > 72) return json({ error: "invalid_password" }, 400);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: existing } = await admin.from("profiles").select("id").eq("phone", phone).maybeSingle();
  if (existing) return json({ error: "phone_taken" }, 409);

  const { error } = await admin.auth.admin.createUser({
    email: `${phone}@phone.cookiehouse.shop`,
    password,
    email_confirm: true,
    user_metadata: { first_name: firstName, last_name: lastName, phone },
  });
  if (error) {
    if (/already|registered|exists/i.test(error.message)) return json({ error: "phone_taken" }, 409);
    console.error("createUser failed", error.message);
    return json({ error: "create_failed" }, 400);
  }
  return json({ ok: true }, 201);
});
