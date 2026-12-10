// Helper to produce YYYY-MM-DD offset from today so deadlines & Action Center stay fresh
export function offsetDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function formatTHB(amount) {
  const num = Number(amount || 0);
  return (
    '฿' +
    num.toLocaleString('th-TH', {
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    })
  );
}

export function calcWht(gross, hasWht3) {
  const g = Number(gross || 0);
  const wht = hasWht3 ? Math.round(g * 0.03 * 100) / 100 : 0;
  return {
    gross: g,
    wht,
    net: Math.round((g - wht) * 100) / 100,
  };
}

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + 'T00:00:00');
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

export function formatThaiDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: '2-digit',
  });
}

export const PLATFORMS = [
  'TikTok',
  'Instagram',
  'YouTube',
  'Facebook',
  'Lemon8',
  'ลงช่องแบรนด์',
];

export const JOB_STATUSES = [
  'รอรับบรีฟ',
  'กำลังถ่าย',
  'ส่งดราฟต์รอตรวจ',
  'รอแก้ไข',
  'รอลงคลิป',
  'ลงคลิปแล้ว',
];

export const AFFILIATE_PLATFORMS = ['Shopee', 'TikTok Shop', 'Lazada'];

export const SAMPLE_STATUSES = [
  'ขอตัวอย่างฟรี (Sample)',
  'ได้ของแล้ว',
  'กำลังถ่าย',
  'ปักตะกร้าแล้ว',
];

export const THEMES = [
  {
    id: 'custom',
    name: 'Coral & Mint (ธีมของคุณ)',
    desc: 'สดใส ทันสมัย อ่านง่าย (#E65747 • #F5C46B • #FAEB95 • #90DCCA)',
    swatches: ['#E65747', '#F5C46B', '#FAEB95', '#90DCCA'],
  },
  {
    id: 'earth',
    name: 'Minimal Earth & Slate',
    desc: 'มินิมอล เท่ คมชัด เรียบหรู',
    swatches: ['#2D3142', '#D99B78', '#F3E5D8', '#8FA998'],
  },
  {
    id: 'rose',
    name: 'Pastel Rose & Cream',
    desc: 'ชมพูละมุน หวานหรู สบายตา',
    swatches: ['#7A3550', '#E6A4B4', '#F9E6EB', '#8FC1B5'],
  },
  {
    id: 'matcha',
    name: 'Sage Matcha & Oat',
    desc: 'เขียวมัทฉะคลีนๆ พักสายตา',
    swatches: ['#2F5233', '#B1D8B7', '#F1F5E8', '#76B947'],
  },
];

export const INITIAL_STATE = {
  theme: 'custom',
  creatorProfile: {
    channelName: 'Nopna Studio',
    fullName: 'คุณครีเอเตอร์ (ตัวอย่าง)',
    address: '123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110',
    taxId: '1-1000-00123-45-6',
    bankInfo: 'กสิกรไทย 012-3-45678-9 (PromptPay 081-234-5678)',
    email: 'creator@example.com',
  },
  paidJobs: [
    {
      id: 'pj-1',
      code: 'PJ-2612-01',
      brand: 'GlowLab',
      campaign: 'รีวิวเซรั่มวิตามินซี 60 วิ',
      platform: 'TikTok',
      status: 'ส่งดราฟต์รอตรวจ',
      draftDate: offsetDate(0),
      postDate: offsetDate(3),
      grossAmount: 15000,
      hasWht3: true,
      payDueDate: offsetDate(14),
      isPaid: false,
      has50Tawi: false,
    },
    {
      id: 'pj-2',
      code: 'PJ-2612-02',
      brand: 'UrbanDesk',
      campaign: 'จัดโต๊ะคอม Ergonomic Setup',
      platform: 'YouTube',
      status: 'กำลังถ่าย',
      draftDate: offsetDate(1),
      postDate: offsetDate(7),
      grossAmount: 30000,
      hasWht3: true,
      payDueDate: offsetDate(21),
      isPaid: false,
      has50Tawi: false,
    },
    {
      id: 'pj-3',
      code: 'PJ-2612-03',
      brand: 'SiamSkin',
      campaign: 'คลีนซิ่งวอเตอร์สูตรอ่อนโยน',
      platform: 'ลงช่องแบรนด์',
      status: 'ลงคลิปแล้ว',
      draftDate: offsetDate(-10),
      postDate: offsetDate(-5),
      grossAmount: 8500,
      hasWht3: false,
      payDueDate: offsetDate(-2),
      isPaid: false,
      has50Tawi: false,
    },
    {
      id: 'pj-4',
      code: 'PJ-2611-08',
      brand: 'GlowLab',
      campaign: 'ครีมกันแดด Tone Up',
      platform: 'Instagram',
      status: 'ลงคลิปแล้ว',
      draftDate: offsetDate(-25),
      postDate: offsetDate(-18),
      grossAmount: 18000,
      hasWht3: true,
      payDueDate: offsetDate(-4),
      isPaid: true,
      has50Tawi: false,
    },
    {
      id: 'pj-5',
      code: 'PJ-2611-05',
      brand: 'KopiRoast',
      campaign: 'กาแฟดริปซองพกพา',
      platform: 'TikTok',
      status: 'ลงคลิปแล้ว',
      draftDate: offsetDate(-35),
      postDate: offsetDate(-28),
      grossAmount: 22000,
      hasWht3: true,
      payDueDate: offsetDate(-10),
      isPaid: true,
      has50Tawi: true,
    },
  ],
  affiliateJobs: [
    {
      id: 'aj-1',
      productName: 'มีดเชฟสแตนเลส 8 นิ้ว',
      platform: 'TikTok Shop',
      status: 'ปักตะกร้าแล้ว',
      commissionRate: 12,
      dueDate: offsetDate(-2),
      note: 'ขอตัวอย่างฟรี (Sample)',
    },
    {
      id: 'aj-2',
      productName: 'เซรั่มกันแดด SPF50',
      platform: 'Shopee',
      status: 'กำลังถ่าย',
      commissionRate: 15,
      dueDate: offsetDate(1),
      note: 'ได้ของแล้ว • คลิปสั้น 30 วิ',
    },
    {
      id: 'aj-3',
      productName: 'พัดลมพกพา Turbo Mini',
      platform: 'Lazada',
      status: 'ขอตัวอย่างฟรี (Sample)',
      commissionRate: 10,
      dueDate: offsetDate(5),
      note: 'รอพัสดุจัดส่ง',
    },
  ],
  affiliateEarnings: [
    { id: 'ae-1', month: '2026-09', platform: 'Shopee', amount: 6800 },
    { id: 'ae-2', month: '2026-09', platform: 'TikTok Shop', amount: 4200 },
    { id: 'ae-3', month: '2026-10', platform: 'Shopee', amount: 7450 },
    { id: 'ae-4', month: '2026-10', platform: 'TikTok Shop', amount: 5300 },
    { id: 'ae-5', month: '2026-11', platform: 'Shopee', amount: 4125 },
    { id: 'ae-6', month: '2026-11', platform: 'TikTok Shop', amount: 3900 },
    { id: 'ae-7', month: '2026-11', platform: 'Lazada', amount: 1850 },
    { id: 'ae-8', month: '2026-12', platform: 'Shopee', amount: 3450 },
    { id: 'ae-9', month: '2026-12', platform: 'TikTok Shop', amount: 2700 },
    { id: 'ae-10', month: '2026-12', platform: 'Lazada', amount: 1350 },
  ],
  brands: [
    {
      id: 'br-1',
      name: 'GlowLab',
      companyName: 'บริษัท โกลว์แล็บ (ประเทศไทย) จำกัด',
      taxId: '0105564001122',
      address: '88 อาคารเอ็มไพร์ ถนนสาทรใต้ กรุงเทพฯ 10120',
      contact: 'คุณแพรว (PR) • 089-111-2233',
      creditDays: 15,
      rating: 5,
      paymentTag: 'จ่ายไว',
    },
    {
      id: 'br-2',
      name: 'UrbanDesk',
      companyName: 'บริษัท เออร์บันเดสก์ เวิร์คสเปซ จำกัด',
      taxId: '0105561098765',
      address: '45 ซอยอารีย์ 4 ถนนพหลโยธิน กรุงเทพฯ 10400',
      contact: 'คุณต้น (Marketing) • LINE @urbandesk',
      creditDays: 30,
      rating: 4,
      paymentTag: 'ตรงเวลา',
    },
    {
      id: 'br-3',
      name: 'SiamSkin',
      companyName: 'ห้างหุ้นส่วนจำกัด สยามสกิน แคร์',
      taxId: '0103562004455',
      address: '19/2 ถนนนิมมานเหมินท์ เชียงใหม่ 50200',
      contact: 'คุณมิ้นท์ • mint@siamskin.co.th',
      creditDays: 30,
      rating: 3,
      paymentTag: 'ต้องทวง',
    },
    {
      id: 'br-4',
      name: 'KopiRoast',
      companyName: 'บริษัท โกปี๊โรสต์ คอฟฟี่ จำกัด',
      taxId: '0105559007788',
      address: '200 ถนนพระราม 9 กรุงเทพฯ 10310',
      contact: 'คุณเบสท์ • 082-999-8877',
      creditDays: 15,
      rating: 5,
      paymentTag: 'จ่ายไว',
    },
  ],
};
