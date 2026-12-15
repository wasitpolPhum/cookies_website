/* ====== สินค้า + ภาพประกอบ SVG ====== */
const CATS = {
  single: { label: 'คุกกี้ขายแยกชิ้น', short: 'ขายแยกชิ้น', sub: 'เลือกได้ตามจำนวน', unit: 'ชิ้น' },
  small:  { label: 'คุกกี้กล่องเล็ก',  short: 'กล่องเล็ก',  sub: 'เหมาะสำหรับทานเอง', unit: 'กล่อง' },
  large:  { label: 'คุกกี้กล่องใหญ่',  short: 'กล่องใหญ่',  sub: 'เหมาะสำหรับเป็นของขวัญ', unit: 'กล่อง' }
};

const ALLERGENS = { wheat: 'แป้งสาลี', milk: 'นม', egg: 'ไข่', nuts: 'ถั่ว', soy: 'ถั่วเหลือง' };

const HERO_SLIDES = [
  {
    pid: 's1',
    lines: ['CLASSIC', 'CHOC CHIP'],
    tag: 'SIGNATURE BAKERY',
    cardTitle: 'โฮมเมด ช็อกโกแลตชิพ',
    sub: 'คุกกี้เนยแท้สูตรต้นตำรับ กรอบขอบนุ่มกลาง หอมคาราเมลและดาร์กช็อกโกแลตเยิ้ม ๆ อบสดใหม่ทุกวัน',
    cardDesc: 'รสชาติขายดีอันดับหนึ่ง หอมเนยฝรั่งเศสตัดรสเค็มบาง ๆ จากเกลือทะเล',
    img: 'img/hero/classic.jpg',
    scale: 1,
    bg: 'radial-gradient(circle at 82% 24%, #D98A3C 0%, rgba(217,138,60,0) 48%), radial-gradient(circle at 14% 78%, #8F4A1E 0%, rgba(143,74,30,0) 52%), linear-gradient(125deg, #2A1308 0%, #5E2E14 48%, #B86B29 100%)',
    glow: '#E69B49',
    ingredients: [
      { name: 'เนยแท้ฝรั่งเศส', color: '#F3C669', score: 5 },
      { name: 'ดาร์กช็อกชิพ', color: '#5A311E', score: 5 },
      { name: 'คาราเมลหอม', color: '#C97B32', score: 4 }
    ]
  },
  {
    pid: 's2',
    lines: ['DOUBLE', 'CHOCOLATE'],
    tag: 'RICH DARK COCOA',
    cardTitle: 'ดับเบิล ดาร์กช็อกโกแลต',
    sub: 'โกโก้เข้มข้นเนื้อหนึบแบบบราวนี่ ผสานช็อกโกแลตสองชั้นและกานาชเข้มข้นสำหรับคนรักช็อกโกแลตแท้',
    cardDesc: 'เข้มเต็มคำ ไม่หวานเลี่ยน ผิวกรอบนิด ๆ เนื้อในฉ่ำช็อกโกแลตละลายในปาก',
    img: 'img/hero/double-choc.jpg',
    scale: 1,
    bg: 'radial-gradient(circle at 82% 24%, #8E4B2E 0%, rgba(142,75,46,0) 50%), radial-gradient(circle at 16% 80%, #4E2214 0%, rgba(78,34,20,0) 54%), linear-gradient(125deg, #130805 0%, #31170E 50%, #6B3620 100%)',
    glow: '#B56A45',
    ingredients: [
      { name: 'โกโก้ดัตช์แท้', color: '#4B2416', score: 5 },
      { name: 'ไวท์ช็อกชังก์', color: '#F6E7CE', score: 4 },
      { name: 'กานาชเข้มข้น', color: '#7D4228', score: 5 }
    ]
  },
  {
    pid: 's3',
    lines: ['KYOTO', 'MATCHA'],
    tag: 'JAPANESE GREEN TEA',
    cardTitle: 'มัทฉะ ไวท์ช็อกโกแลต',
    sub: 'ชาเขียวมัทฉะเกรดพรีเมียมจากเกียวโต หอมเข้มข้นตัดกับไวท์ช็อกโกแลตครีมมี่หวานละมุนอย่างลงตัว',
    cardDesc: 'กลิ่นชาเขียวแท้ชัดเจน เนื้อคุกกี้นุ่มชุ่มฉ่ำ สอดแทรกชิ้นไวท์ช็อกโกแลตคำโต',
    img: 'img/hero/matcha.jpg',
    scale: 1,
    bg: 'radial-gradient(circle at 82% 24%, #88A84C 0%, rgba(136,168,76,0) 50%), radial-gradient(circle at 14% 78%, #345229 0%, rgba(52,82,41,0) 54%), linear-gradient(125deg, #111F10 0%, #274421 48%, #638236 100%)',
    glow: '#9FC260',
    ingredients: [
      { name: 'มัทฉะเกียวโต', color: '#6E8E3E', score: 5 },
      { name: 'ไวท์ช็อกครีม', color: '#FFF4DC', score: 5 },
      { name: 'เนยสดโฮมเมด', color: '#E8C984', score: 4 }
    ]
  },
  {
    pid: 's4',
    lines: ['RED VELVET', 'CREAM CHEESE'],
    tag: 'VELVET INDULGENCE',
    cardTitle: 'เรดเวลเวท ครีมชีส',
    sub: 'คุกกี้เนื้อกำมะหยี่สีแดงทับทิม สอดไส้ครีมชีสเนียนนุ่มเปรี้ยวหวานกำลังดี ละมุนตั้งแต่คำแรก',
    cardDesc: 'หอมกลิ่นโกโก้อ่อน ๆ ตัดกับไส้ครีมชีสสดแท้เยิ้ม ๆ อบร้อนสดใหม่ทุกชิ้น',
    img: 'img/hero/red-velvet.jpg',
    scale: 0.9,
    bg: 'radial-gradient(circle at 82% 24%, #C84B5C 0%, rgba(200,75,92,0) 50%), radial-gradient(circle at 14% 78%, #6E1826 0%, rgba(110,24,38,0) 54%), linear-gradient(125deg, #21080E 0%, #571522 48%, #A53445 100%)',
    glow: '#E06878',
    ingredients: [
      { name: 'แป้งเรดเวลเวท', color: '#9E2434', score: 5 },
      { name: 'ครีมชีสสดแท้', color: '#FFF5E8', score: 5 },
      { name: 'ไวท์ช็อกขูด', color: '#F3DFC1', score: 4 }
    ]
  }
];

const DEFAULT_PRODUCTS = [
  // ขายแยกชิ้น
  { id: 's1', cat: 'single', name: 'Classic Chocolate Chip', flavor: 'ช็อกโกแลตชิพ', desc: 'สูตรต้นตำรับ หอมเนย ช็อกโกแลตชิพเยิ้ม ๆ กรอบขอบนุ่มกลาง', price: 25, pieces: 1, stock: 60, allergens: ['wheat', 'milk', 'egg', 'soy'], ingredients: 'แป้งสาลี เนยแท้ น้ำตาลทรายแดง ไข่ไก่ ช็อกโกแลตชิพ วานิลลา', dough: '#DDA864', chip: '#4A2A1A', best: true },
  { id: 's2', cat: 'single', name: 'Double Chocolate', flavor: 'ดับเบิลช็อกโกแลต', desc: 'โกโก้เข้มข้น เพิ่มช็อกโกแลตสองชั้น สำหรับคนรักช็อกโกแลต', price: 28, pieces: 1, stock: 50, allergens: ['wheat', 'milk', 'egg', 'soy'], ingredients: 'แป้งสาลี โกโก้ เนยแท้ ไข่ไก่ ช็อกโกแลตชิพ น้ำตาล', dough: '#6B3F2A', chip: '#F1D9B5', best: true },
  { id: 's3', cat: 'single', name: 'Matcha White Choc', flavor: 'มัทฉะไวท์ช็อก', desc: 'ชาเขียวมัทฉะญี่ปุ่น หอมละมุน คู่กับไวท์ช็อกโกแลตหวานมัน', price: 28, pieces: 1, stock: 40, allergens: ['wheat', 'milk', 'egg', 'soy'], ingredients: 'แป้งสาลี ผงมัทฉะ เนยแท้ ไวท์ช็อกโกแลต ไข่ไก่', dough: '#A9BD7A', chip: '#FFF3D6', best: false },
  { id: 's4', cat: 'single', name: 'Red Velvet Cream Cheese', flavor: 'เรดเวลเวท ครีมชีส', desc: 'เนื้อนุ่มสีแดงสวย สอดไส้ครีมชีสเปรี้ยวหวานกำลังดี', price: 30, pieces: 1, stock: 35, allergens: ['wheat', 'milk', 'egg'], ingredients: 'แป้งสาลี เนยแท้ ครีมชีส โกโก้ ไข่ไก่ น้ำตาล', dough: '#B5413F', chip: '#FFF1DC', best: false },
  { id: 's5', cat: 'single', name: 'Oatmeal Raisin', flavor: 'โอ๊ตมีลลูกเกด', desc: 'ข้าวโอ๊ตอบหอม ลูกเกดฉ่ำหวาน อบอุ่นแบบโฮมเมด', price: 25, pieces: 1, stock: 45, allergens: ['wheat', 'milk', 'egg'], ingredients: 'ข้าวโอ๊ต แป้งสาลี เนยแท้ ลูกเกด อบเชย ไข่ไก่', dough: '#C99A5B', chip: '#5A2E3A', best: false },
  { id: 's6', cat: 'single', name: 'Peanut Butter', flavor: 'เนยถั่ว', desc: 'เนยถั่วเข้มข้น เค็มมันนิด ๆ ทานเพลินไม่รู้ตัว', price: 25, pieces: 1, stock: 30, allergens: ['wheat', 'milk', 'egg', 'nuts'], ingredients: 'แป้งสาลี เนยถั่ว เนยแท้ ไข่ไก่ น้ำตาลทรายแดง', dough: '#D6A04E', chip: '#8A5A2B', best: false },
  // กล่องเล็ก (4 ชิ้น)
  { id: 'b1', cat: 'small', name: 'Classic Box', flavor: 'ช็อกโกแลตชิพ 4 ชิ้น', desc: 'กล่องคุกกี้คลาสสิก 4 ชิ้น พกง่าย ทานคนเดียวกำลังดี', price: 89, pieces: 4, stock: 25, allergens: ['wheat', 'milk', 'egg', 'soy'], ingredients: 'Classic Chocolate Chip x4', dough: '#DDA864', chip: '#4A2A1A', best: true },
  { id: 'b2', cat: 'small', name: 'Chocolate Lovers Box', flavor: 'ช็อกโกแลต 4 ชิ้น', desc: 'ดับเบิลช็อก 2 + ช็อกโกแลตชิพ 2 สำหรับสายช็อกโกแลต', price: 99, pieces: 4, stock: 20, allergens: ['wheat', 'milk', 'egg', 'soy'], ingredients: 'Double Chocolate x2, Classic Chocolate Chip x2', dough: '#6B3F2A', chip: '#F1D9B5', best: false },
  { id: 'b3', cat: 'small', name: 'Mini Mix Box', flavor: 'คละรส 4 ชิ้น', desc: 'คละ 4 รสชาติยอดนิยม ลองครบในกล่องเดียว', price: 109, pieces: 4, stock: 20, allergens: ['wheat', 'milk', 'egg', 'soy', 'nuts'], ingredients: 'Classic, Double Chocolate, Matcha White Choc, Red Velvet', dough: '#A9BD7A', chip: '#FFF3D6', best: false },
  // กล่องใหญ่ (12 ชิ้น)
  { id: 'g1', cat: 'large', name: 'Assorted Gift Box', flavor: 'คละรส 12 ชิ้น', desc: 'คละ 6 รสชาติ รสละ 2 ชิ้น แพ็กในกล่องพรีเมียมพร้อมริบบิ้น', price: 250, pieces: 12, stock: 18, allergens: ['wheat', 'milk', 'egg', 'soy', 'nuts'], ingredients: 'ทุกรสชาติในร้าน รสละ 2 ชิ้น', dough: '#DDA864', chip: '#4A2A1A', best: true },
  { id: 'g2', cat: 'large', name: 'Chocolate Heaven Box', flavor: 'ช็อกโกแลต 12 ชิ้น', desc: 'ดับเบิลช็อก ช็อกโกแลตชิพ และเรดเวลเวท รวม 12 ชิ้น', price: 269, pieces: 12, stock: 15, allergens: ['wheat', 'milk', 'egg', 'soy'], ingredients: 'Double Chocolate x4, Classic x4, Red Velvet x4', dough: '#6B3F2A', chip: '#F1D9B5', best: false },
  { id: 'g3', cat: 'large', name: 'Premium Celebration Box', flavor: 'พรีเมียม 12 ชิ้น + การ์ด', desc: 'กล่องของขวัญพรีเมียม แถมการ์ดอวยพรเขียนมือ เหมาะกับทุกโอกาสพิเศษ', price: 320, pieces: 12, stock: 10, allergens: ['wheat', 'milk', 'egg', 'soy', 'nuts'], ingredients: 'คละรส 12 ชิ้น พร้อมการ์ดอวยพร', dough: '#B5413F', chip: '#FFF1DC', best: false }
];

/* ---- random แบบกำหนดผลลัพธ์ได้ เพื่อให้ภาพไม่เปลี่ยนทุกครั้งที่โหลด ---- */
function seeded(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

function cookieSVG(dough = '#DDA864', chip = '#4A2A1A', seed = 1, size = 100) {
  const r = seeded(seed + 3);
  const pts = [];
  const N = 20;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const rad = 43 + r() * 4;
    pts.push([50 + Math.cos(a) * rad, 50 + Math.sin(a) * rad]);
  }
  let d = '';
  for (let i = 0; i < N; i++) {
    const p = pts[i], q = pts[(i + 1) % N];
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    if (i === 0) { const l = pts[N - 1]; d += `M${((l[0] + p[0]) / 2).toFixed(1)},${((l[1] + p[1]) / 2).toFixed(1)}`; }
    d += ` Q${p[0].toFixed(1)},${p[1].toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
  }
  d += 'Z';
  let chips = '';
  for (let i = 0; i < 11; i++) {
    const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * 31;
    const x = 50 + Math.cos(a) * rad, y = 50 + Math.sin(a) * rad;
    const w = 4.5 + r() * 4, h = 3 + r() * 3, rot = r() * 180;
    chips += `<rect x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="1.6" transform="rotate(${rot.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${chip}"/>`;
  }
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="52" cy="58" rx="44" ry="40" fill="rgba(60,30,10,.14)"/>
    <path d="${d}" fill="${dough}"/>
    <path d="${d}" fill="none" stroke="rgba(0,0,0,.14)" stroke-width="2.5"/>
    <path d="${d}" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1.5" transform="translate(-1.4 -1.4) scale(.97) translate(1.5 1.5)"/>
    ${chips}</svg>`;
}

function boxSVG(p) {
  const big = p.cat === 'large';
  const cookies = (big ? [[32, 44, 1], [60, 40, 2], [88, 44, 3], [46, 34, 4], [74, 32, 5]] : [[40, 44, 1], [80, 44, 2], [60, 36, 3]])
    .map(([x, y, s]) => `<g transform="translate(${x - 22} ${y - 22}) scale(.44)">${cookieSVG(p.dough, p.chip, s + p.id.charCodeAt(1)).replace(/<svg[^>]*>|<\/svg>/g, '')}</g>`).join('');
  const w = big ? 104 : 88, x0 = (120 - w) / 2;
  const ribbon = big ? `<rect x="56" y="48" width="8" height="46" style="fill:var(--soft)"/><rect x="${x0}" y="64" width="${w}" height="7" style="fill:var(--soft)" opacity=".0"/>
    <path d="M60 48 C46 28 34 42 60 50 C86 42 74 28 60 48Z" style="fill:var(--soft)" stroke="rgba(0,0,0,.12)"/>` : `<rect x="${x0}" y="60" width="${w}" height="6" style="fill:var(--soft)" opacity=".85"/>`;
  return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="60" cy="94" rx="${w / 2 + 6}" ry="5" fill="rgba(60,30,10,.16)"/>
    ${cookies}
    <rect x="${x0}" y="48" width="${w}" height="44" rx="5" style="fill:var(--primary)"/>
    <rect x="${x0}" y="48" width="${w}" height="9" rx="4" style="fill:var(--accent)"/>
    ${ribbon}
    <text x="60" y="${big ? 82 : 80}" text-anchor="middle" font-family="SOV_PraePan,Cormorant Garamond,Georgia,serif" font-weight="700" font-size="7.2" style="fill:var(--bg)" textLength="${w - 24}" lengthAdjust="spacingAndGlyphs">THE COOKIE HOUSE</text>
  </svg>`;
}

function productArt(p) {
  if (p.imageUrl) return `<img class="p-photo" src="${esc(p.imageUrl)}" alt="${esc(p.name)}" loading="lazy">`;
  return p.cat === 'single' ? cookieSVG(p.dough, p.chip, p.id.charCodeAt(1) * 7) : boxSVG(p);
}

function logoMarkSVG() {
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="50" cy="50" r="47" style="fill:var(--primary)"/>
  <circle cx="50" cy="50" r="40" fill="none" style="stroke:var(--soft)" stroke-width="1.8" opacity=".85"/>
  <text x="50" y="64" text-anchor="middle" font-family="SOV_PraePan,serif" font-weight="700" font-size="42" style="fill:var(--bg)" letter-spacing="1">CH</text>
  </svg>`;
}
