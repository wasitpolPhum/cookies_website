/* ====== ตั้งค่าข้อมูลร้าน & Supabase (แก้ตรงนี้ที่เดียว) ====== */
const SUPABASE_URL = 'https://qlxqxibsiaqelfcxyput.supabase.co';
const SUPABASE_KEY = 'sb_publishable_SrbfntY0Kdqb5uZsr8gC_A_cYc_UudY';

const SHOP = {
  name: 'THE COOKIE HOUSE',
  tagline: 'HOMEMADE WITH LOVE',
  phoneDisplay: '08X-XXX-XXXX',   // เบอร์ที่แสดงซ้ายบนทุกหน้า
  phoneTel: '0812345678',          // เบอร์จริงสำหรับกดโทร (ตัวอย่าง)
  lineId: '@cookiehouse',
  lineUrl: 'https://line.me/R/ti/p/@cookiehouse',
  hours: 'ทุกวัน อังคาร–อาทิตย์ 09:00 – 18:00 น. (หยุดวันจันทร์)',
  address: '123 ถนนสุขใจ แขวงบางนา เขตบางนา กรุงเทพฯ 10260',
  email: 'hello@cookiehouse.example',
  bank: {
    name: 'ธนาคารกสิกรไทย (KBank)',
    account: '123-4-56789-0',
    holder: 'บจก. เดอะ คุกกี้ เฮาส์',
    promptpay: '0812345678'        // พร้อมเพย์สำหรับสร้าง QR (เบอร์โทร / เลขบัตร ปชช.)
  }
};

/* บัญชีแอดมินเริ่มต้นบน Supabase */
const ADMIN_DEMO = { phone: '0899999999', password: 'admin1234' };
