// ตู้สตูดิโอ: วาดเรา ตัวละคร และน้องลงภาพเดียวกันในเบราว์เซอร์ ไม่ส่งรูปออกไปไหน
const V = new URL(import.meta.url).search;
/** ช่องหนึ่งถ่ายอะไรได้บ้าง */
/**
 * จัดข้อความกลางหรือชิดขวาด้วยการวัดความกว้างเอง แทนการพึ่ง textAlign ของเบราว์เซอร์
 * Safari บน iPhone วางข้อความไทยที่สั่ง textAlign = 'center' เยื้องไปเริ่มที่จุดกึ่งกลาง
 */
export function steady(c) {
    if (!c || c.__steady) return c; c.__steady = true;
    for (const k of ['fillText', 'strokeText']) {
        const draw = c[k].bind(c);
        c[k] = (t, x, y, max) => {
            const a = c.textAlign, has = max != null;
            if (a !== 'center' && a !== 'right' && a !== 'end') return has ? draw(t, x, y, max) : draw(t, x, y);
            let w = c.measureText(t).width; if (has && w > max) w = max;
            const at = x - (a === 'center' ? w / 2 : w); c.textAlign = 'left';
            try { if (has) draw(t, at, y, max); else draw(t, at, y); } finally { c.textAlign = a; }
        };
    }
    return c;
}
export const SUBJECTS = { pair: 'เราสามคน', them: 'แฟน', me: 'เรา', pet: 'น้อง', close: 'หน้าน้องใกล้ ๆ', scene: 'น้องในบ้าน', own: 'รูปของเรา' };
export const LAYOUTS = {
    one: { label: '1 ช่อง', cols: 1, rows: 1, w: 648, h: 648, pad: 36, cells: ['pair'] },
    strip3: { label: 'แถบ 3', cols: 1, rows: 3, w: 400, h: 312, pad: 32, cells: ['them', 'pet', 'me'] },
    strip4: { label: 'แถบ 4', cols: 1, rows: 4, w: 372, h: 278, pad: 30, cells: ['them', 'pair', 'me', 'close'] },
    grid4: { label: '2 x 2', cols: 2, rows: 2, w: 344, h: 344, pad: 34, cells: ['them', 'me', 'pair', 'pet'] },
    grid6: { label: '2 x 3', cols: 2, rows: 3, w: 344, h: 270, pad: 34, cells: ['them', 'close', 'pet', 'me', 'pair', 'scene'] },
    wide3: { label: 'แถวนอน', cols: 3, rows: 1, w: 330, h: 420, pad: 34, cells: ['them', 'pet', 'me'] },
    // แบบมีลูกเล่น: right = ที่ว่างด้านขวา  below = ที่ว่างใต้ข้อความ  chrome = ของที่วาดเพิ่ม
    film: { label: 'ฟิล์ม', cols: 1, rows: 3, w: 400, h: 296, pad: 58, cells: ['them', 'pet', 'me'], chrome: 'film' },
    ticket: { label: 'ตั๋ว', cols: 1, rows: 1, w: 540, h: 372, pad: 34, right: 226, cells: ['pair'], chrome: 'ticket' },
    postcard: { label: 'โปสการ์ด', cols: 1, rows: 1, w: 430, h: 430, pad: 34, right: 396, cells: ['pair'], chrome: 'postcard' },
    calendar: { label: 'ปฏิทิน', cols: 1, rows: 1, w: 620, h: 372, pad: 36, below: 318, cells: ['pair'], chrome: 'calendar' },
};
export const TONES = { plain: 'สีจริง', warm: 'อบอุ่น', sweet: 'หวาน', film: 'ฟิล์มเก่า', cool: 'ฟ้าเย็น', vivid: 'สีสด', sepia: 'ซีเปีย', mono: 'ขาวดำ' };
export const FRAMES = {
    white: { label: 'ขาว', bg: '#FCFAF5', ink: '#3A2A2E', sub: '#7D666B' }, black: { label: 'ดำ', bg: '#17151A', ink: '#F7F2EC', sub: '#BDB3B7' },
    dots: { label: 'ชมพูจุด', bg: '#F9CFDC', ink: '#6B1F38', sub: '#8A3B55', art: 'dots', c: '#FFFFFF' }, check: { label: 'ตารางฟ้า', bg: '#F4F8FF', ink: '#24406F', sub: '#456292', art: 'check', c: '#A9C6EE' },
    felt: { label: 'ผ้าสักหลาด', bg: '#1F4F4A', ink: '#F3F8F5', sub: '#B9D2CB', art: 'stitch', c: '#9CC4BA' }, night: { label: 'คืนดาว', bg: '#1E2653', ink: '#FCEFC0', sub: '#BCC4EE', art: 'star', c: '#F8D777' },
    love: { label: 'หัวใจ', bg: '#C8466B', ink: '#FFFFFF', sub: '#FFDCE6', art: 'heart', c: '#E27A98' }, xmas: { label: 'คริสต์มาส', bg: '#7D1F2D', ink: '#FFF6E6', sub: '#F0CFC4', art: 'snow', c: '#FFFFFF' },
    cream: { label: 'ครีม', bg: '#F6EAD8', ink: '#4A3528', sub: '#7D6654' }, kraft: { label: 'กระดาษคราฟต์', bg: '#C9A77C', ink: '#3B2A1C', sub: '#5E4630', art: 'line', c: '#8C6A45' },
    mintdots: { label: 'มินต์จุด', bg: '#CDEBDD', ink: '#1F5A46', sub: '#3F7A66', art: 'dots', c: '#FFFFFF' }, lemondots: { label: 'เหลืองจุด', bg: '#FFE9A8', ink: '#6B4A0C', sub: '#8A6A1E', art: 'dots', c: '#FFFFFF' },
    pinkcheck: { label: 'ตารางชมพู', bg: '#FFF6F8', ink: '#7A2E4A', sub: '#96506A', art: 'check', c: '#F6B5C8' }, lilaccheck: { label: 'ตารางม่วง', bg: '#FAF6FF', ink: '#4B3A78', sub: '#6B5A98', art: 'check', c: '#CDBBEE' },
    greencheck: { label: 'ตารางเขียว', bg: '#F6FBF4', ink: '#2F5E3A', sub: '#4F7E5A', art: 'check', c: '#B4DDB4' }, candy: { label: 'ลูกกวาด', bg: '#FFFFFF', ink: '#8A2846', sub: '#A84A66', art: 'stripe', c: '#F7B7C8' },
    sailor: { label: 'กะลาสี', bg: '#FFFFFF', ink: '#1F3566', sub: '#3F5586', art: 'stripe', c: '#AFC3EE' }, ribbon: { label: 'ริบบิ้นมินต์', bg: '#F2FBF7', ink: '#1F5A46', sub: '#3F7A66', art: 'diag', c: '#A8DCC6' },
    graph: { label: 'สมุดกราฟ', bg: '#FDFCF7', ink: '#33424F', sub: '#5A6976', art: 'grid', c: '#B9D3E6' }, gold: { label: 'ขอบทอง', bg: '#FFFBF0', ink: '#5A430F', sub: '#8A6E2A', art: 'line', c: '#D9B14A' },
    lace: { label: 'ลูกไม้', bg: '#F8C9D6', ink: '#6B1F38', sub: '#8A3B55', art: 'scallop', c: '#FFFFFF' }, bluelace: { label: 'ลูกไม้ฟ้า', bg: '#BFD9F2', ink: '#1F3F6B', sub: '#3F5F8B', art: 'scallop', c: '#FFFFFF' },
    paws: { label: 'อุ้งเท้า', bg: '#F3E6D3', ink: '#5B3A22', sub: '#7D5A3C', art: 'paw', c: '#D8B48C', size: .85 }, clouds: { label: 'ก้อนเมฆ', bg: '#BEE0F7', ink: '#1F4A73', sub: '#3F6A93', art: 'cloud', c: '#FFFFFF', size: .95 },
    bows: { label: 'โบว์', bg: '#E9DDF7', ink: '#4B3A78', sub: '#6B5A98', art: 'bow', c: '#C3A7EA', size: .85 }, sparkle: { label: 'ประกาย', bg: '#3A2748', ink: '#FCEFC0', sub: '#D9C6E8', art: 'spark', c: '#F8D777', size: .75 },
    clover: { label: 'โคลเวอร์', bg: '#DCEFD2', ink: '#2F5E2A', sub: '#4F7E4A', art: 'clover', c: '#8CC57A', size: .85 }, bears: { label: 'หมีน้อย', bg: '#F1DDBE', ink: '#5B3A22', sub: '#7D5A3C', art: 'bear', c: '#C99A62', size: .85 },
    fishy: { label: 'ปลาน้อย', bg: '#CDEFEF', ink: '#1F5A60', sub: '#3F7A80', art: 'fish', c: '#6FC3C8', size: .85 }, berry: { label: 'เชอร์รี', bg: '#FFF4F1', ink: '#8A2836', sub: '#A84A56', art: 'cherry', c: '#E0607F', size: .8 },
    // กรอบจากกระปุกออม: ใช้ได้หลังออกทริปค้างคืนแล้ว
    trip: { label: 'ทริปของเรา', jar: 'trip', bg: '#FDE9C9', ink: '#5A3A1C', sub: '#8A6A3E', art: 'sun', c: '#F2A65A', size: .8 },
    // กรอบเทศกาล: ใช้ได้เมื่อถึงช่วงนั้น หรือเคยฉลองแล้ว
    newyear: { label: 'ปีใหม่', fest: 'newyear', bg: '#20264A', ink: '#FFF3C4', sub: '#C9CDF0', art: 'burst', c: '#F2C14E' }, cny: { label: 'ตรุษจีน', fest: 'cny', bg: '#B3261E', ink: '#FFE9B0', sub: '#F5C56B', art: 'coin', c: '#F2C14E' },
    songkran: { label: 'สงกรานต์', fest: 'songkran', bg: '#DFF3FA', ink: '#1F5873', sub: '#3F7F9C', art: 'drop', c: '#6FC3E0' }, halloween: { label: 'ฮาโลวีน', fest: 'halloween', bg: '#3A2A52', ink: '#FFE2B8', sub: '#E8A45A', art: 'bat', c: '#E8833A' },
    krathong: { label: 'ลอยกระทง', fest: 'krathong', bg: '#1B2350', ink: '#FCEFC0', sub: '#C9CDF0', art: 'lamp', c: '#F8A85A' },
    // กรอบของวันเล็ก ๆ: ใช้ได้เฉพาะช่วงสั้น ๆ รอบวันนั้น (day) รูปที่ถ่ายไว้แล้วยังอยู่
    kids: { label: 'วันเด็ก', day: 'kids', bg: '#FFE27A', ink: '#3B3A6B', sub: '#5B4A1E', art: 'balloon', c: '#F26D85', cs: ['#F26D85', '#5CA8F0', '#6CCB8A', '#FFFFFF'] }, sakura: { label: 'ซากุระ', day: 'sakura', bg: '#FBE1EA', ink: '#7A2E4A', sub: '#96506A', art: 'blossom', c: '#F28BAA', cs: ['#F7A8C0', '#FFFFFF', '#F28BAA'] },
    easter: { label: 'อีสเตอร์', day: 'easter', bg: '#DDF3E4', ink: '#2F5E46', sub: '#4B7A62', art: 'egg', c: '#F7A8C0', cs: ['#F7A8C0', '#F8D777', '#9CC9F2', '#C9B6E8', '#FFFFFF'] }, tanabata: { label: 'ทานาบาตะ', day: 'tanabata', bg: '#1D2456', ink: '#FDF0C0', sub: '#C3C9F0', art: 'strip', c: '#F8D777', cs: ['#F28BAA', '#F8D777', '#8FD3B8', '#9CC9F2'] },
    catday: { label: 'วันแมว', day: 'catday', bg: '#FFF1D6', ink: '#5A3A22', sub: '#7A5A3E', art: 'cat', c: '#F2A65A', cs: ['#F2A65A', '#8D8AA0', '#4A4658', '#FFFFFF'] }, mother: { label: 'วันแม่', day: 'mother', bg: '#CFE3F8', ink: '#24467A', sub: '#46689A', art: 'flower', c: '#FFFFFF', cs: ['#FFFFFF'], size: .75 },
    dogday: { label: 'วันหมา', day: 'dogday', bg: '#F3E3CC', ink: '#5B3A22', sub: '#7D5A3C', art: 'bone', c: '#C98B55', cs: ['#FFFFFF', '#C98B55'] }, moon: { label: 'ไหว้พระจันทร์', day: 'moon', bg: '#1F2A5C', ink: '#FCEFC0', sub: '#C9CDF0', art: 'disc', c: '#F8D777', cs: ['#F8D777', '#FCEFC0', '#F2B24C'] },
    father: { label: 'วันพ่อ', day: 'father', bg: '#FFF3B8', ink: '#6B4A0C', sub: '#8A6A1E', art: 'flower', c: '#F2B33D', cs: ['#F2B33D', '#FFFFFF'], size: .75 }, bday: { label: 'วันเกิด', day: 'bday', bg: '#FFF7E6', ink: '#7A2E4A', sub: '#96506A', art: 'confetti', c: '#F26D85', cs: ['#F26D85', '#5CA8F0', '#F8D777', '#6CCB8A', '#C9B6E8'] },
};
export const STICKERS = { none: 'ไม่ติด', heart: 'หัวใจ', star: 'ดาว', paw: 'อุ้งเท้า', spark: 'ประกาย', flower: 'ดอกไม้', bow: 'โบว์', clover: 'โคลเวอร์', cloud: 'เมฆ', crown: 'มงกุฎ', bear: 'หมี', fish: 'ปลา', cherry: 'เชอร์รี', butterfly: 'ผีเสื้อ' };

const GAP = 16, FONT = "'Pet Mali', sans-serif";
const petals = (n, draw) => { const p = new Path2D(); for (let i = 0; i < n; i++) draw(p, i / n * Math.PI * 2); return p; };
const SHAPE = {
    heart: [new Path2D('M0 9C-9 3 -11 -1 -11 -5A5.800 5.800 0 0 1 0 -7A5.800 5.800 0 0 1 11 -5C11 -1 9 3 0 9Z')],
    star: [new Path2D('M0 -10L2.900 -3.500L10 -2.800L4.700 1.900L6.200 8.800L0 5.200L-6.200 8.800L-4.700 1.900L-10 -2.800L-2.900 -3.500Z')],
    burst: [new Path2D(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return `M${(c * 3.5).toFixed(2)} ${(s * 3.5).toFixed(2)}L${(c * 9 - s * 1.2).toFixed(2)} ${(s * 9 + c * 1.2).toFixed(2)}L${(c * 10.5).toFixed(2)} ${(s * 10.5).toFixed(2)}L${(c * 9 + s * 1.2).toFixed(2)} ${(s * 9 - c * 1.2).toFixed(2)}Z`; }).join(''))],
    coin: [new Path2D('M0 -9A9 9 0 1 0 0 9A9 9 0 1 0 0 -9ZM-3 -3H3V3H-3Z')],
    drop: [new Path2D('M0 -10C6 -2 8 2 8 5A8 8 0 0 1 -8 5C-8 2 -6 -2 0 -10Z')],
    bat: [new Path2D('M0 -3l1.800 2.400l1.800 -2.400l.6 3.600C8 -3.600 13 -4.800 18 -2.400C14 -1.200 13 1.800 13 4.800C10 2.400 8 3 6 6C3.600 4.200 1.800 4.800 0 7.800C-1.800 4.800 -3.600 4.200 -6 6C-8 3 -10 2.400 -13 4.800C-13 1.800 -14 -1.200 -18 -2.400C-13 -4.800 -8 -3.600 -4.200 .600l.6 -3.600l1.800 2.400Z')],
    lamp: [new Path2D('M-6 -8Q0 -12 6 -8L5 6H-5Z')],
    balloon: [new Path2D('M0 -10C6 -10 8 -5 8 -1C8 4 3 8 0 9C-3 8 -8 4 -8 -1C-8 -5 -6 -10 0 -10ZM-1.500 9h3l1.200 2.600h-5.400Z')],
    blossom: [petals(5, (p, a) => { const c = Math.cos(a), s = Math.sin(a), q = (x, y) => [x * c - y * s, x * s + y * c], [a1, a2] = q(-4.4, -3), [b1, b2] = q(-4.8, -8.2), [e1, e2] = q(-1.4, -10), [n1, n2] = q(0, -8.4), [f1, f2] = q(1.4, -10), [g1, g2] = q(4.8, -8.2), [h1, h2] = q(4.4, -3); p.moveTo(0, 0); p.bezierCurveTo(a1, a2, b1, b2, e1, e2); p.lineTo(n1, n2); p.lineTo(f1, f2); p.bezierCurveTo(g1, g2, h1, h2, 0, 0); })],
    flower: [petals(5, (p, a) => { p.moveTo(0, 0); p.ellipse(Math.sin(a) * 5.4, -Math.cos(a) * 5.4, 3.6, 5, a, 0, 7); })],
    egg: [new Path2D('M0 -10C5 -10 8 -3 8 2A8 8 0 0 1 -8 2C-8 -3 -5 -10 0 -10Z')],
    strip: [new Path2D('M-3.500 -9h7v16h-7ZM0 -9v-3.500')],
    cat: [new Path2D('M-9 -9L-4.500 -5Q0 -6.600 4.500 -5L9 -9V2A9 8 0 0 1 -9 2Z')],
    bone: [new Path2D('M-6.500 -2.200A2.800 2.800 0 1 1 -9.300 0A2.800 2.800 0 1 1 -6.500 2.200H6.500A2.800 2.800 0 1 1 9.300 0A2.800 2.800 0 1 1 6.500 -2.200Z')],
    disc: [(() => { const p = new Path2D(); p.arc(0, 0, 8, 0, 7); return p; })()],
    confetti: [new Path2D('M-5 -2h10v4h-10Z')],
    medal: [new Path2D('M-6 -11L-2 -2H-9ZM6 -11L2 -2H9Z'), new Path2D('M0 -4A7 7 0 1 1 0 10A7 7 0 1 1 0 -4Z')],
    crown: [new Path2D('M-10 7L-12 -6L-5 0L0 -9L5 0L12 -6L10 7Z')],
    bow: [new Path2D('M0 0C-4 -6 -10 -7 -11 -4C-12 0 -12 3 -10 5C-8 6 -4 4 0 1C4 4 8 6 10 5C12 3 12 0 11 -4C10 -7 4 -6 0 0Z')],
    spark: [new Path2D('M0 -10C1 -3 3 -1 10 0C3 1 1 3 0 10C-1 3 -3 1 -10 0C-3 -1 -1 -3 0 -10Z')],
    ears: [new Path2D('M-11 4L-8.500 -8L-1.500 -1.500Z'), new Path2D('M11 4L8.500 -8L1.500 -1.500Z'), new Path2D('M-11 5.500Q0 -3 11 5.500L10 2.500Q0 -5.500 -10 2.500Z')],
    cloud: [new Path2D('M-6.500 6H6.500A4 4 0 0 0 8 -1.600A5.200 5.200 0 0 0 -1.200 -5.200A4.600 4.600 0 0 0 -8.600 -1A3.700 3.700 0 0 0 -6.500 6Z')],
    leaf: [new Path2D('M0 10C-8 4 -8 -5 0 -10C8 -5 8 4 0 10Z')],
    clover: [petals(4, (p, a) => { p.moveTo(0, 0); p.ellipse(Math.sin(a + .785) * 4.6, -Math.cos(a + .785) * 4.6 - 1.5, 4, 4.4, a + .785, 0, 7); }), new Path2D('M-.900 2.500h1.800l2 8.500h-2.200Z')],
    fish: [new Path2D('M-10 0C-6 -6 3 -6 6 0C3 6 -6 6 -10 0ZM4.500 0L11 -5.500V5.500Z')],
    bear: [(() => { const p = new Path2D(); p.arc(0, 1.5, 7.6, 0, 7); return p; })(), ...[-6.4, 6.4].map(x => { const p = new Path2D(); p.arc(x, -5.4, 3.3, 0, 7); return p; })],
    bunny: [(() => { const p = new Path2D(); p.ellipse(0, 3.6, 7.2, 6.2, 0, 0, 7); return p; })(), ...[-3.7, 3.7].map(x => { const p = new Path2D(); p.ellipse(x, -5.2, 2.5, 6, x / 22, 0, 7); return p; })],
    moon: [new Path2D('M4 -9.500A9.800 9.800 0 1 0 9.500 4A7.600 7.600 0 0 1 4 -9.500Z')],
    cherry: [(() => { const p = new Path2D(); p.arc(-4.6, 5.2, 4.2, 0, 7); return p; })(), (() => { const p = new Path2D(); p.arc(4.8, 6, 4.2, 0, 7); return p; })(), new Path2D('M-4.900 1.800C-3.600 -4 -.500 -8 3 -10.500l1.100 1.100C1.200 -7 -2 -3 -3.300 2.200ZM4.300 2.200C4.500 -2 4.200 -6 3 -10.500l1.500.300C6 -5.500 6.200 -1.500 5.900 2.400Z')],
    gem: [new Path2D('M-7 -7H7L11 -1.500L0 10L-11 -1.500Z')],
    sun: [(() => { const p = new Path2D(); p.arc(0, 0, 5.4, 0, 7); return p; })(), new Path2D(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return `M${(c * 7.2 - s * 1.5).toFixed(2)} ${(s * 7.2 + c * 1.5).toFixed(2)}L${(c * 11).toFixed(2)} ${(s * 11).toFixed(2)}L${(c * 7.2 + s * 1.5).toFixed(2)} ${(s * 7.2 - c * 1.5).toFixed(2)}Z`; }).join(''))],
    butterfly: [new Path2D('M0 -1C-3 -9 -11 -9 -10 -3C-9.500 0 -6 1 -3 1C-7 2 -9 6 -6 8C-3 10 -1 6 0 2C1 6 3 10 6 8C9 6 7 2 3 1C6 1 9.500 0 10 -3C11 -9 3 -9 0 -1Z')],
    house: [new Path2D('M0 -10.500L11 0H8V9.500H-8V0H-11Z')],
    paw: [new Path2D('M0 0C4 0 7 3.500 7 6.500C7 10 3 9 0 9C-3 9 -7 10 -7 6.500C-7 3.500 -4 0 0 0Z'), ...[[-7.500, -1.500], [-3, -6], [3, -6], [7.500, -1.500]].map(([x, y]) => { const p = new Path2D(); p.ellipse(x, y, 2.300, 3.100, 0, 0, 7); return p; })],
};
export function shape(c, k, x, y, s, fill, rot = 0, edge = '') { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); for (const p of SHAPE[k]) { if (edge) { c.strokeStyle = edge; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(p); } } c.fillStyle = fill; for (const p of SHAPE[k]) c.fill(p); c.restore(); }

const cache = new Map(), inlined = new Map();
const dataURL = (u) => { if (!inlined.has(u)) inlined.set(u, fetch(u).then(r => (r.ok ? r.blob() : null)).then(b => b && new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = () => ok(''); f.readAsDataURL(b); })).catch(() => '')); return inlined.get(u); };
/** รูปที่ <svg> อ้างด้วยที่อยู่ (น้องชุดสติกเกอร์) ต้องฝังเป็นข้อมูลก่อน ไม่งั้นเบราว์เซอร์ไม่โหลดให้เมื่อวาด svg ลง canvas */
async function embed(svg) {
    const urls = [...new Set([...svg.matchAll(/<image[^>]*\shref="([^"]+)"/g)].map(m => m[1]).filter(u => !u.startsWith('data:')))];
    for (const u of urls) { const d = await dataURL(u.replace(/&amp;/g, '&')); if (d) svg = svg.split(`href="${u}"`).join(`href="${d}"`); }
    return svg;
}
/** src = ที่อยู่รูป หรือโค้ด <svg …>  โหลดไม่ได้คืน null */
export function load(src) {
    if (!src) return Promise.resolve(null);
    if (!cache.has(src)) {
        if (cache.size > 40) cache.delete(cache.keys().next().value);
        cache.set(src, new Promise((ok) => {
            const im = new Image(); im.onload = () => ok(im); im.onerror = () => { cache.delete(src); ok(null); };
            if (src.trimStart().startsWith('<svg')) embed(src).then((s) => { im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`; }, () => ok(null)); else im.src = src;
        }));
    }
    return cache.get(src);
}
/** ภาพ svg จากหน้าเว็บ แปลงให้ถูกหลัก XML และมีขนาด จึงวาดลงผ้าใบได้ */
export function solid(svg, w, h) {
    const el = new DOMParser().parseFromString(svg, 'text/html').querySelector('svg');
    el.setAttribute('width', w); el.setAttribute('height', h); el.setAttribute('preserveAspectRatio', 'xMidYMax slice');
    return new XMLSerializer().serializeToString(el);
}
/** รูปที่อัปโหลดหายไป กลับไปใช้รูปโปรไฟล์ */
const face = async (p) => await load(p.src) || await load(p.alt);
export function cover(c, im, x, y, w, h, fy = .5) { const s = Math.max(w / im.width, h / im.height), iw = w / s, ih = h / s; c.drawImage(im, (im.width - iw) / 2, (im.height - ih) * fy, iw, ih, x, y, w, h); }
function clip(c, x, y, w, h, draw) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); draw(); c.restore(); }
/** ตัวน้องพร้อมขอบขาวแบบสติกเกอร์ ฐานอยู่ที่ cx, base */
export function sticker(c, im, cx, base, w, h, edge = 7) {
    const s = Math.min(w / im.width, h / im.height), iw = Math.round(im.width * s), ih = Math.round(im.height * s), pad = edge + 2;
    const t = document.createElement('canvas'); t.width = iw + pad * 2; t.height = ih + pad * 2; const k = steady(t.getContext('2d'));
    if (edge) { for (let a = 0; a < 20; a++) k.drawImage(im, pad + Math.cos(a / 10 * Math.PI) * edge, pad + Math.sin(a / 10 * Math.PI) * edge, iw, ih); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#fff'; k.fillRect(0, 0, t.width, t.height); k.globalCompositeOperation = 'source-over'; }
    k.drawImage(im, pad, pad, iw, ih);
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 12; c.shadowOffsetY = 5; c.drawImage(t, cx - t.width / 2, base - ih - pad); c.restore();
}
function person(c, p, x, y, w, h, tint) {
    if (p.im) { cover(c, p.im, x, y, w, h, p.y ?? .12); return; }
    c.fillStyle = tint; c.fillRect(x, y, w, h); c.fillStyle = '#fff'; c.font = `700 ${Math.min(w, h) * .4}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.name.match(/[ก-ฮ\p{L}\p{N}]/u)?.[0] || '?', x + w / 2, y + h * .42);
}
function room(c, r, x, y, w, h) {
    c.fillStyle = '#8fb0b4'; c.fillRect(x, y, w, h);
    if (r.photo) cover(c, r.photo, x, y, w, h, r.y); else if (r.svg) cover(c, r.svg, x, y, w, h, 1);
    if (r.decor) cover(c, r.decor, x, y, w, h, 1);
}
function pets(c, list, cx, base, w, h) {
    list.slice(1, 3).forEach((im, i) => sticker(c, im, cx + (i ? 1 : -1) * w * .56, base - 4, w * .56, h * .6, 5));
    if (list[0]) sticker(c, list[0], cx, base, w, h, Math.max(4, Math.round(w / 42)));
}
const BACK = ['#F6B9C8', '#BFD9F2', '#F8DD9A', '#C5E3CC', '#DCCBEE', '#F8CDB0'];
/** ถ่ายหนึ่งช่อง */
function shot(c, kind, i, a, x, y, w, h) {
    const m = Math.min(w, h);
    if (kind === 'them') return person(c, a.them, x, y, w, h, '#A93555');
    if (kind === 'me') return person(c, a.me, x, y, w, h, '#3B5796');
    if (kind === 'pair') { const half = (w - 6) / 2; c.fillStyle = '#fff'; c.fillRect(x, y, w, h); clip(c, x, y, half, h, () => person(c, a.them, x, y, half, h, '#A93555')); clip(c, x + half + 6, y, half, h, () => person(c, a.me, x + half + 6, y, half, h, '#3B5796')); return pets(c, a.pets(i), x + w / 2, y + h - m * .02, m * .44, m * .5); }
    if (kind === 'close') { c.fillStyle = BACK[i % BACK.length]; c.fillRect(x, y, w, h); for (let k = 0; k < 14; k++) shape(c, k % 2 ? 'heart' : 'paw', x + ((k * 73 + 30) % 100) / 100 * w, y + ((k * 41 + 12) % 100) / 100 * h, m / 320, 'rgba(255,255,255,.55)', k); const im = a.pets(i, 'happy')[0]; if (im) sticker(c, im, x + w / 2, y + h * 1.32, w * 1.02, h * 1.24, 7); return undefined; }
    if (kind === 'own') { const im = a.own[i]; if (im) cover(c, im, x, y, w, h, .35); else { c.fillStyle = BACK[i % BACK.length]; c.fillRect(x, y, w, h); c.fillStyle = '#5B464C'; c.font = `700 ${Math.round(m * .085)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ใส่รูปช่องนี้', x + w / 2, y + h / 2); } if (a.withPet) pets(c, a.pets(i), x + w - m * .2, y + h - m * .02, m * .3, m * .34); return undefined; }
    room(c, a.room, x, y, w, h);
    if (kind === 'scene') { pets(c, a.pets(i), x + w / 2, y + h - m * .04, m * .42, m * .48); const q = m / 648; [[a.them, x + 116 * q, '#A93555', -.09], [a.me, x + w - 116 * q, '#3B5796', .09]].forEach(([p, cx, tint, r]) => { c.save(); c.translate(cx, y + 130 * q); c.rotate(r); c.scale(q, q); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 12; c.shadowOffsetY = 4; c.fillStyle = '#fff'; c.fillRect(-86, -98, 172, 200); c.shadowColor = 'transparent'; person(c, p, -77, -89, 154, 160, tint); c.fillStyle = 'rgba(237,185,59,.85)'; c.fillRect(-32, -110, 64, 24); c.restore(); }); return undefined; }
    return pets(c, a.pets(i), x + w / 2, y + h - m * .04, m * .6, m * .72);
}
let grain = null;
/** ฟิลเตอร์ ใช้การผสมสีแทน ctx.filter เพราะ Safari บางรุ่นไม่มี */
export function applyTone(c, tone, x, y, w, h) {
    const mix = (op, color, alpha = 1) => { c.globalCompositeOperation = op; c.globalAlpha = alpha; c.fillStyle = color; c.fillRect(x, y, w, h); };
    c.save();
    if (tone === 'warm') mix('soft-light', '#FFAA50', .5);
    if (tone === 'sweet') { mix('soft-light', '#FFC0D8', .6); mix('screen', '#FF8FB4', .2); }
    if (tone === 'cool') { mix('soft-light', '#5C9CFF', .5); mix('screen', '#3A6EA8', .14); }
    if (tone === 'vivid') { mix('saturation', '#FF0000', .32); mix('soft-light', '#FFFFFF', .16); }
    if (tone === 'mono' || tone === 'sepia') mix('saturation', '#808080');
    if (tone === 'sepia') { mix('color', '#8A6238', .62); mix('soft-light', '#FFE0B0', .35); }
    if (tone === 'film') {
        mix('saturation', '#808080', .28); mix('soft-light', '#FFD9A0', .45); mix('screen', '#4A3550', .42);
        if (!grain) { grain = document.createElement('canvas'); grain.width = grain.height = 160; const g = steady(grain.getContext('2d')), d = g.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }
        c.globalCompositeOperation = 'overlay'; c.globalAlpha = .2; c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(x, y, w, h);
    }
    c.restore();
}
function backdrop(c, f, W, H, top, pad) {
    c.fillStyle = f.bg; c.fillRect(0, 0, W, H); c.save();
    if (f.art === 'dots') { c.fillStyle = f.c; for (let y = 12, r = 0; y < H + 10; y += 24, r++) for (let x = r % 2 ? 24 : 10; x < W + 10; x += 28) { c.beginPath(); c.arc(x, y, 4.500, 0, 7); c.fill(); } }
    if (f.art === 'check') { c.fillStyle = f.c; c.globalAlpha = .55; for (let x = 0; x < W; x += 44) c.fillRect(x, 0, 22, H); for (let y = 0; y < H; y += 44) c.fillRect(0, y, W, 22); }
    if (f.art === 'stripe') { c.fillStyle = f.c; c.globalAlpha = .7; for (let x = 0; x < W; x += 36) c.fillRect(x, 0, 16, H); }
    if (f.art === 'diag') { c.strokeStyle = f.c; c.lineWidth = 13; c.globalAlpha = .8; for (let x = -H; x < W + 20; x += 38) { c.beginPath(); c.moveTo(x, H + 10); c.lineTo(x + H + 10, 0); c.stroke(); } }
    if (f.art === 'grid') { c.strokeStyle = f.c; c.lineWidth = 1.5; c.beginPath(); for (let x = 11; x < W; x += 22) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = 11; y < H; y += 22) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke(); }
    if (f.art === 'line') { c.strokeStyle = f.c; c.lineWidth = 4; c.strokeRect(10, 10, W - 20, H - 20); c.lineWidth = 1.5; c.strokeRect(17, 17, W - 34, H - 34); }
    if (f.art === 'scallop') { c.fillStyle = f.c; const r = 13, nx = Math.round(W / (r * 2)), ny = Math.round(H / (r * 2)); c.beginPath(); for (let i = 0; i <= nx; i++) { const x = i * W / nx; c.moveTo(x + r, 0); c.arc(x, 0, r, 0, 7); c.moveTo(x + r, H); c.arc(x, H, r, 0, 7); } for (let i = 0; i <= ny; i++) { const y = i * H / ny; c.moveTo(r, y); c.arc(0, y, r, 0, 7); c.moveTo(W + r, y); c.arc(W, y, r, 0, 7); } c.fill(); }
    if (f.art === 'stitch') { c.strokeStyle = f.c; c.lineWidth = 3; c.setLineDash([11, 9]); c.lineCap = 'round'; c.strokeRect(13, 13, W - 26, H - 26); }
    if (SHAPE[f.art] || f.art === 'snow') for (let i = 0; i < W * H / (f.day ? 3400 : 5200); i++) {
        const x = (i * 137.500) % W, y = (i * 89.300 + (i % 7) * 31) % H; if (y > top && x > pad - 14 && x < W - pad + 14) continue;
        if (f.art === 'snow') { c.fillStyle = f.c; c.globalAlpha = .75; c.beginPath(); c.arc(x, y, 2 + i % 3 * 1.300, 0, 7); c.fill(); continue; }
        const col = f.cs ? f.cs[i % f.cs.length] : i % 2 && f.art === 'burst' ? '#F08FA8' : i % 3 === 0 && f.art === 'bat' ? '#B79CE0' : f.c, turn = ['star', 'heart', 'burst', 'blossom', 'flower', 'confetti', 'spark', 'clover'].includes(f.art) ? i : ['bat', 'strip', 'balloon', 'egg', 'cat', 'bone', 'paw', 'bow', 'bear', 'fish', 'cherry', 'cloud'].includes(f.art) ? (i % 5 - 2) * .14 : 0;
        c.globalAlpha = f.cs ? .92 : ['bat', 'lamp', 'drop'].includes(f.art) ? .8 : 1; shape(c, f.art, x, y, (f.size || (f.day ? .7 : f.art === 'coin' ? .42 : .5)) + i % 3 * .28, col, turn);
    }
    c.restore();
}
export function wrapText(c, text, max, lines) {
    const seg = globalThis.Intl?.Segmenter ? [...new Intl.Segmenter('th', { granularity: 'word' }).segment(text)].map(s => s.segment) : [...text], out = ['']; let cut = false;
    for (const s of seg) { if (c.measureText(out.at(-1) + s).width > max && out.at(-1)) { if (out.length === lines) { cut = true; break; } out.push(s.trimStart()); } else out[out.length - 1] += s; }
    if (cut) { let l = out.at(-1).trimEnd(); while (l && c.measureText(`${l}…`).width > max) l = [...l].slice(0, -1).join(''); out[out.length - 1] = `${l}…`; }
    return out;
}
/** ตำแหน่งของแต่ละช่อง ใช้ทั้งตอนวาดและตอนแตะเลือก */
export function cellsOf(layout) { const L = LAYOUTS[layout]; return L.cells.map((_, i) => [L.pad + (i % L.cols) * (L.w + GAP), L.pad + Math.floor(i / L.cols) * (L.h + GAP), L.w, L.h]); }

/** รูปทรงของช่องรูป */
export const MASKS = { rect: 'เหลี่ยม', round: 'มุมมน', circle: 'วงรี', heart: 'หัวใจ', cloud: 'เมฆ', cat: 'หูแมว' };
function maskPath(k, x, y, w, h) {
    const p = new Path2D(), u = (a, b) => [x + a * w, y + b * h];
    if (k === 'round') p.roundRect(x, y, w, h, Math.min(w, h) * .16);
    else if (k === 'circle') p.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7);
    else if (k === 'heart') { p.moveTo(...u(.5, .98)); p.bezierCurveTo(...u(.12, .72), ...u(-.02, .46), ...u(.02, .27)); p.bezierCurveTo(...u(.06, .02), ...u(.4, -.04), ...u(.5, .2)); p.bezierCurveTo(...u(.6, -.04), ...u(.94, .02), ...u(.98, .27)); p.bezierCurveTo(...u(1.02, .46), ...u(.88, .72), ...u(.5, .98)); }
    else if (k === 'cloud') for (const [a, b, r] of [[.25, .62, .25], [.5, .42, .33], [.75, .6, .25], [.4, .71, .27], [.62, .72, .27]]) { p.moveTo(x + a * w + r * w, y + b * h); p.ellipse(x + a * w, y + b * h, r * w, r * h * 1.04, 0, 0, 7); }
    else if (k === 'cat') { p.roundRect(x, y + h * .14, w, h * .86, Math.min(w, h) * .2); for (const [a, b, e] of [[.04, .13, .42], [.58, .87, .96]]) { p.moveTo(...u(a, a < .5 ? .34 : .17)); p.lineTo(...u(b, 0)); p.lineTo(...u(e, a < .5 ? .17 : .34)); p.closePath(); } } // วนทางเดียวกันทั้งสองหู ไม่งั้นส่วนที่ซ้อนจะโหว่
    else p.rect(x, y, w, h);
    return p;
}

// ---------- สติกเกอร์รูปวาด (ไฟล์ในโฟลเดอร์ stick) ----------
export const PSTICK = { heart: 'หัวใจแดง', hearts3: 'หัวใจสามดวง', star: 'ดาวยิ้ม', sparkle: 'ประกายวิบวับ', paw: 'อุ้งเท้าชมพู', pawheart: 'หัวใจอุ้งเท้า', bow: 'โบว์ชมพู', crown: 'มงกุฎทอง', cloud: 'เมฆยิ้ม', rainbow: 'สายรุ้ง',
    sun: 'พระอาทิตย์ยิ้ม', moonstars: 'พระจันทร์กับดาว', bubbleheart: 'ฟองคำพูดหัวใจ', notes: 'ตัวโน้ต', balloon3: 'ลูกโป่งสามลูก', gift: 'กล่องของขวัญ', cake: 'เค้กสตรอว์เบอร์รี', donut: 'โดนัท', icecream: 'ไอศกรีม', milk: 'ขวดนม',
    bone: 'กระดูกผูกโบว์', fish: 'ปลา', strawberry: 'สตรอว์เบอร์รี', clover: 'โคลเวอร์สี่แฉก', blossom: 'ดอกซากุระ', daisy: 'ดอกเดซี', tulip: 'ทิวลิป', leafs: 'กิ่งใบไม้', camera: 'กล้องถ่ายรูป', tape: 'วาชิเทปลายตาราง',
    banner: 'ริบบิ้นป้าย', frame: 'กรอบโพลารอยด์จิ๋ว', wings: 'ปีกนางฟ้า', kiss: 'รอยจูบ', drops: 'หยดน้ำ', burst: 'ประกายตกใจ', sleepmoon: 'พระจันทร์ง่วง', flame: 'เปลวไฟยิ้ม', shell: 'เปลือกหอย', snow: 'เกล็ดหิมะ' };
/** ชิ้นที่กว้าง วางแล้วใหญ่กว่าปกติ */
export const PWIDE = ['tape', 'banner', 'wings', 'rainbow'];
const SROOT = new URL('../stick/', import.meta.url).href;
export const pstickURL = (k) => `${SROOT}${k}.webp${V}`;

// ---------- สติกเกอร์ที่วางเองบนรูป ----------
/** [สีตั้งต้น, ชื่อ] */
export const STICKER_SET = { heart: ['#E0607F', 'หัวใจ'], star: ['#F2C14E', 'ดาว'], spark: ['#FFFFFF', 'ประกาย'], paw: ['#8A6350', 'อุ้งเท้า'], bow: ['#F28BAA', 'โบว์'], ears: ['#3C3A48', 'หูแมว'], blossom: ['#F7A8C0', 'ซากุระ'], flower: ['#FFFFFF', 'ดอกไม้'], balloon: ['#5CA8F0', 'ลูกโป่ง'], cat: ['#F2A65A', 'หน้าแมว'], bone: ['#FFFFFF', 'กระดูก'], disc: ['#F8D777', 'พระจันทร์'], tape: ['#F4A7B9', 'วาชิเทป'], stamp: ['#C8466B', 'ตราวันที่'], bubble: ['#FFFFFF', 'ฟองคำพูด'], arrow: ['#3A2A2E', 'ลูกศร'], squiggle: ['#E0607F', 'เส้นขีด'],
    crown: ['#F2C14E', 'มงกุฎ'], medal: ['#F2C14E', 'เหรียญ'], gem: ['#5CA8F0', 'เพชร'], cloud: ['#FFFFFF', 'เมฆ'], sun: ['#F2C14E', 'พระอาทิตย์'], moon: ['#F8D777', 'จันทร์เสี้ยว'], leaf: ['#6CCB8A', 'ใบไม้'], clover: ['#6CCB8A', 'โคลเวอร์'], cherry: ['#E0607F', 'เชอร์รี'], butterfly: ['#C9B6E8', 'ผีเสื้อ'], fish: ['#5CA8F0', 'ปลา'], bear: ['#C99A62', 'หมี'], bunny: ['#FFFFFF', 'กระต่าย'], house: ['#F28BAA', 'บ้าน'], drop: ['#5CA8F0', 'หยดน้ำ'], banner: ['#E0607F', 'ป้ายริบบิ้น'], label: ['#FFFFFF', 'ป้ายชื่อ'] };
/** สติกเกอร์ที่กว้างกว่าปกติ และที่พิมพ์ข้อความได้ */
export const WIDE = ['tape', 'stamp', 'bubble', 'arrow', 'squiggle', 'banner', 'label'], TEXTED = ['stamp', 'bubble', 'banner', 'label'];
export const STICKER_COLORS = ['#E0607F', '#F2C14E', '#5CA8F0', '#6CCB8A', '#C9B6E8', '#FFFFFF', '#3C3A48', '#F28BAA', '#C99A62'];
const LIGHT = ['#FFFFFF', '#F2C14E', '#C9B6E8', '#6CCB8A', '#F8D777'];
/** กว้างราวเท่าไรของรูป ใช้ตอนแตะเลือก */
export const stickerReach = (s) => (s.s || 1) * (s.url || WIDE.includes(s.k) ? .12 : .075);
/** s = { k หรือ url, x, y (0 ถึง 1), s ขนาด, r มุม, c สี, text } */
export function drawSticker(c, s, W, H, im = null) {
    const X = s.x * W, Y = s.y * H, u = W * .012 * (s.s || 1);
    if (!im && !Object.hasOwn(STICKER_SET, s.k)) return;
    if (!im && Object.hasOwn(SHAPE, s.k)) { shape(c, s.k, X, Y, u * .42, s.c, s.r || 0, '#fff'); return; }
    c.save(); c.translate(X, Y); c.rotate(s.r || 0);
    if (im) { const w = W * .24 * (s.s || 1), h = w * im.height / im.width; c.drawImage(im, -w / 2, -h / 2, w, h); }
    else if (s.k === 'tape') { const w = u * 18, h = u * 4; c.globalAlpha = .82; c.fillStyle = s.c; c.fillRect(-w / 2, -h / 2, w, h); c.globalAlpha = .35; c.fillStyle = '#fff'; for (let x = -w / 2 + u; x < w / 2 - u; x += u * 2.4) c.fillRect(x, -h / 2, u, h); }
    else if (s.k === 'stamp') { const t = s.text || '', f = u * 2.6; c.font = `700 ${f}px ${FONT}`; const w = c.measureText(t).width + f * 1.4, h = f * 2; c.globalAlpha = .85; c.strokeStyle = c.fillStyle = s.c; c.lineWidth = u * .45; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, f * .4); c.stroke(); c.lineWidth = u * .18; c.beginPath(); c.roundRect(-w / 2 + u * .8, -h / 2 + u * .8, w - u * 1.6, h - u * 1.6, f * .25); c.stroke(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, f * .06); }
    else if (s.k === 'bubble') { const t = s.text || '', f = u * 2.8; c.font = `700 ${f}px ${FONT}`; const w = Math.max(f * 3, c.measureText(t).width + f * 1.6), h = f * 2.2; c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = u; c.shadowOffsetY = u * .3; c.fillStyle = s.c; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h / 2); c.moveTo(-w * .18, h / 2 - 1); c.lineTo(-w * .28, h / 2 + f * .8); c.lineTo(-w * .02, h / 2 - 1); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = ['#3C3A48', '#E0607F', '#5CA8F0'].includes(s.c) ? '#fff' : '#3A2A2E'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, f * .06); }
    else if (s.k === 'banner') { const t = s.text || '', f = u * 2.6; c.font = `700 ${f}px ${FONT}`; const w = Math.max(f * 3.5, c.measureText(t).width + f * 1.2), h = f * 2; c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = u; c.shadowOffsetY = u * .3; c.fillStyle = s.c; c.beginPath(); c.moveTo(-w / 2 - f, -h / 2); c.lineTo(w / 2 + f, -h / 2); c.lineTo(w / 2 + f * .4, 0); c.lineTo(w / 2 + f, h / 2); c.lineTo(-w / 2 - f, h / 2); c.lineTo(-w / 2 - f * .4, 0); c.closePath(); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = LIGHT.includes(s.c) ? '#3A2A2E' : '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, f * .06); }
    else if (s.k === 'label') { const t = s.text || '', f = u * 2.5; c.font = `700 ${f}px ${FONT}`; const w = Math.max(f * 3, c.measureText(t).width + f * 2.4), h = f * 2.1; c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = u; c.shadowOffsetY = u * .3; c.fillStyle = s.c; c.beginPath(); c.moveTo(-w / 2 + h * .45, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(w / 2, h / 2); c.lineTo(-w / 2 + h * .45, h / 2); c.lineTo(-w / 2, 0); c.closePath(); c.fill(); c.shadowColor = 'transparent'; const ink = LIGHT.includes(s.c) ? '#3A2A2E' : '#fff'; c.fillStyle = ink; c.beginPath(); c.arc(-w / 2 + h * .42, 0, u * .55, 0, 7); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, h * .2, f * .06); }
    else if (s.k === 'arrow' || s.k === 'squiggle') { c.strokeStyle = s.c; c.lineWidth = u * .7; c.lineCap = c.lineJoin = 'round'; c.beginPath(); if (s.k === 'arrow') { c.moveTo(-u * 7, -u * 2); c.quadraticCurveTo(-u, -u * 6, u * 6, u * 2); c.moveTo(u * 6, u * 2); c.lineTo(u * 1.8, u * 1.7); c.moveTo(u * 6, u * 2); c.lineTo(u * 5.6, -u * 2.4); } else { c.moveTo(-u * 8, 0); for (let i = 0; i < 8; i++) c.quadraticCurveTo(-u * 7 + i * u * 2, i % 2 ? u * 1.6 : -u * 1.6, -u * 6 + i * u * 2, 0); } c.stroke(); }
    c.restore();
}

// ---------- ของที่วาดเพิ่มในแบบมีลูกเล่น ----------
const FILM = { bg: '#17151A', ink: '#F7F2EC', sub: '#BDB3B7' };
const CHROME = {
    film(c, { W, H }) { c.fillStyle = '#F4EFE6'; for (let y = 16; y < H - 30; y += 42) for (const x of [16, W - 38]) { c.beginPath(); c.roundRect(x, y, 22, 26, 5); c.fill(); } },
    ticket(c, { W, H, L, F, inner, font, o }) {
        const x0 = L.pad + inner + 20, mid = (x0 + W - 12) / 2, n = Math.max(1, (o.pets.happy || []).length); c.strokeStyle = F.sub; c.lineWidth = 3; c.setLineDash([9, 9]); c.beginPath(); c.moveTo(x0, 14); c.lineTo(x0, H - 14); c.stroke(); c.setLineDash([]);
        c.textAlign = 'center'; c.textBaseline = 'top'; c.fillStyle = F.ink; c.font = font(21); c.fillText('บัตรผ่านเข้าบ้านเรา', mid, 44); c.font = font(64); c.fillText(`2 + ${n}`, mid, 82); c.font = font(19, 500); c.fillStyle = F.sub; c.fillText(`สองคน กับน้องอีก ${n} ตัว`, mid, 168); shape(c, 'heart', mid, 236, 2.6, '#E0607F'); c.fillStyle = F.ink; c.font = font(19); c.fillText('ใช้ได้ตลอดไป', mid, 276);
        let bx = x0 + 30; for (let i = 0; bx < W - 34; i++) { const w = [2, 4, 2, 6, 3][i % 5]; c.fillRect(bx, H - 76, w, 44); bx += w + [3, 2, 4][i % 3]; }
    },
    postcard(c, { W, H, L, F, inner, font, o }) {
        const x0 = L.pad + inner + 26, x1 = W - 30; c.strokeStyle = F.sub; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, 30); c.lineTo(x0, H - 30); c.stroke();
        c.save(); c.translate(x1 - 52, 88); c.rotate(.05); c.fillStyle = '#fff'; c.fillRect(-46, -54, 92, 108); c.setLineDash([4, 5]); c.strokeRect(-46, -54, 92, 108); c.setLineDash([]); c.fillStyle = '#F9CFDC'; c.fillRect(-36, -44, 72, 88); shape(c, 'paw', 0, 2, 2.600, '#C8466B'); c.restore();
        c.lineWidth = 2.500; for (let i = 0; i < 3; i++) { c.beginPath(); for (let x = x1 - 196; x <= x1 - 108; x += 4) c.lineTo(x, 66 + i * 14 + Math.sin(x / 9) * 4); c.stroke(); }
        c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineWidth = 1.500;
        [['ถึง', o.names?.[1]], ['', 'บ้านของเรา'], ['จาก', o.names?.[0]]].forEach(([l, v], i) => { const y = 226 + i * 64; c.font = font(19, 500); c.fillStyle = F.sub; c.fillText(l, x0 + 26, y - 7); c.font = font(27); c.fillStyle = F.ink; if (v) c.fillText(wrapText(c, v, x1 - x0 - 80, 1)[0], x0 + 76, y - 7); c.beginPath(); c.moveTo(x0 + 26, y + 4); c.lineTo(x1, y + 4); c.stroke(); });
    },
    calendar(c, { W, H, L, F, font, o }) {
        const d = new Date(), first = new Date(d.getFullYear(), d.getMonth(), 1).getDay(), n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), x0 = L.pad, cw = (W - L.pad * 2) / 7, y0 = H - L.below + 6, rh = (L.below - 104) / 6, marks = new Set(o.marks || []);
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = F.ink; c.font = font(30); c.fillText(d.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' }), W / 2, y0 + 18);
        c.font = font(18); c.fillStyle = F.sub; ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].forEach((t, i) => c.fillText(t, x0 + cw * (i + .5), y0 + 60));
        for (let k = 1; k <= n; k++) { const i = first + k - 1, cx = x0 + cw * (i % 7 + .5), cy = y0 + 94 + rh * Math.floor(i / 7), on = marks.has(k); if (on) shape(c, 'heart', cx, cy + 1, rh / 21, '#E0607F'); else if (k === d.getDate()) { c.strokeStyle = F.ink; c.lineWidth = 2.500; c.beginPath(); c.arc(cx, cy, rh * .46, 0, 7); c.stroke(); } c.fillStyle = on ? '#fff' : F.ink; c.font = font(on ? 19 : 21, on || k === d.getDate() ? 700 : 500); c.fillText(String(k), cx, cy); }
    },
};

/** o = { layout, cells, tone, frame, deco, mask, cap, names, date, brand, pets:{happy,normal,sleep}, people, own:[], withPet, room, overlay, stickers:[], marks:[] } */
export async function shoot(canvas, o) {
    const L = LAYOUTS[o.layout], F = L.chrome === 'film' ? FILM : FRAMES[o.frame] || FRAMES.white, box = cellsOf(o.layout), many = (a) => Promise.all((a || []).map(load)).then(l => l.filter(x => x?.width));
    const [them, me, svg, photo, decor, own, happy, normal, sleep, over, sims] = await Promise.all([face(o.people[0]), face(o.people[1]), load(o.room.svg), load(o.room.photo), load(o.room.decor), Promise.all(o.own.map(load)), many(o.pets.happy), many(o.pets.normal), many(o.pets.sleep), load(o.overlay), Promise.all((o.stickers || []).map(s => load(s.url))), document.fonts?.load(`700 40px ${FONT}`, 'กA').catch(() => {})]);
    const moods = [happy, normal, happy, sleep], a = { them: { ...o.people[0], im: them }, me: { ...o.people[1], im: me }, own, withPet: o.withPet, room: { svg, photo, decor, y: (o.room.y ?? 80) / 100 }, pets: (i, m) => (m === 'happy' || L.cells.length === 1 ? happy : moods[i % 4]) };
    const inner = L.cols * L.w + (L.cols - 1) * GAP, W = L.pad * 2 + inner + (L.right || 0), mid = L.pad + inner / 2, edge = L.pad + inner, top = L.pad + L.rows * L.h + (L.rows - 1) * GAP, c = steady(canvas.getContext('2d'));
    // วัดข้อความก่อน แล้วค่อยกำหนดความสูงของกระดาษ
    const size = Math.round(Math.min(44, (inner + L.pad * 2) * .062)), font = (n, w = 700) => `${w} ${Math.round(n)}px ${FONT}`; c.font = font(size);
    const lines = o.cap ? wrapText(c, o.cap, inner, 2) : [], nm = o.names || [], foot = o.date || o.brand;
    const H = Math.round(top + 18 + lines.length * size * 1.36 + (nm.length ? size * 1.120 : 0) + (foot ? size * .95 : 0) + (lines.length || nm.length || foot ? 14 : L.pad - 18) + (L.below || 0));
    canvas.width = W; canvas.height = H; backdrop(c, F, W, H, top, L.pad);
    const shaped = typeof o.mask === 'string' && o.mask !== 'rect' && Object.hasOwn(MASKS, o.mask);
    box.forEach(([x, y, w, h], i) => {
        const m = maskPath(shaped ? o.mask : 'rect', x, y, w, h); c.save();
        if (shaped) { c.strokeStyle = '#fff'; c.lineWidth = Math.max(10, w / 34); c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,.22)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.stroke(m); c.shadowColor = 'transparent'; } // ขอบขาวแบบสติกเกอร์: วาดก่อน แล้วให้รูปทับครึ่งใน
        c.clip(m); shot(c, o.cells[i] || 'pet', i, a, x, y, w, h); applyTone(c, o.tone, x, y, w, h);
        const g = c.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * .42, x + w / 2, y + h / 2, Math.hypot(w, h) * .56); g.addColorStop(0, 'rgba(30,15,20,0)'); g.addColorStop(1, 'rgba(30,15,20,.2)'); c.fillStyle = g; c.fillRect(x, y, w, h); c.restore();
    });
    // กรอบของวันเล็ก ๆ: ติดสติกเกอร์ลายของวันนั้นที่มุมรูป ให้เห็นชัดว่าเป็นกรอบของวันไหน
    if (F.day && SHAPE[F.art]) { const k = Math.min(1.300, W / 700), x0 = L.pad, x1 = edge, y0 = L.pad, y1 = top; [[x0 + 6, y0 + 8, 3.300, -.35], [x1 - 8, y0 + 6, 2.700, .3], [x0 + 4, y1 - 10, 2.900, .25], [x1 - 6, y1 - 8, 3.500, -.2], [x0 + 62 * k, y0 - 2, 1.900, .45], [x1 - 66 * k, y1 + 2, 2, -.45], [x1 - 4, y0 + 74 * k, 1.700, .15], [x0 + 2, y1 - 80 * k, 1.800, -.3]].forEach(([x, y, z, r], i) => shape(c, F.art, x, y, z * k, F.cs[i % F.cs.length], r, '#fff')); }
    if (SHAPE[o.deco]) { const col = ['#FF6F95', '#FFD34F', '#7FB4FF', '#8ED6A4', '#FFA36B']; box.forEach(([x, y, w, h], i) => [[x + 6, y + h - 8], [x + w - 8, y + 10], ...(i % 2 ? [[x + w - 34, y + 34]] : [[x + 34, y + h - 30]])].forEach(([sx, sy], k) => shape(c, o.deco, sx, sy, (k === 2 ? 1.300 : 2.100) * Math.min(1.200, w / 340), col[(i * 2 + k) % 5], (i * 5 + k * 3) % 7 / 7 - .5, '#fff'))); }
    // ข้อความใต้ภาพ
    let y = top + 18; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillStyle = F.ink; c.font = font(size); for (const l of lines) { c.fillText(l, mid, y); y += size * 1.36; }
    if (nm.length) {
        let s = size * .66; const gap = () => s * 1.500, total = () => { c.font = font(s); return nm.reduce((n, t) => n + c.measureText(t).width, 0) + gap() * (nm.length - 1); }; while (total() > inner && s > 9) s *= .94;
        let x = mid - total() / 2; c.textAlign = 'left'; nm.forEach((t, i) => { c.fillStyle = F.ink; c.font = font(s); c.fillText(t, x, y); x += c.measureText(t).width; if (i < nm.length - 1) { shape(c, 'heart', x + gap() / 2, y + s * .72, s / 26, F.art === 'heart' ? '#FFD34F' : '#E0607F'); x += gap(); } }); y += size * 1.120;
    }
    if (foot) {
        const s = Math.max(13, size * .46); c.fillStyle = F.sub; c.textBaseline = 'top'; y += size * .12;
        if (o.date && o.brand) { c.font = font(s, 500); c.textAlign = 'left'; c.fillText(o.date, L.pad, y); c.font = font(s); c.textAlign = 'right'; c.fillText(o.brand, edge, y); shape(c, 'paw', edge - c.measureText(o.brand).width - s * .9, y + s * .62, s / 21, F.sub); }
        else { c.font = font(s, o.brand ? 700 : 500); c.textAlign = 'center'; c.fillText(o.date || o.brand, mid, y); }
    }
    c.fillStyle = F.ink; c.strokeStyle = F.sub; CHROME[L.chrome]?.(c, { W, H, L, F, inner, font, o });
    if (over) c.drawImage(over, 0, 0, W, H);                                   // กรอบของผู้เล่นเอง ซ้อนทับทั้งใบ
    (o.stickers || []).forEach((s, i) => { if (!s.url || sims[i]) drawSticker(c, s, W, H, sims[i] || null); });
    return canvas;
}

// ---------- ส่งออก ----------
export const toBlob = (canvas, type = 'image/png', q = .94) => new Promise((ok, no) => canvas.toBlob(b => (b ? ok(b) : no(new Error('แปลงรูปไม่สำเร็จ'))), type, q));
/** แปลงรูปที่เก็บไว้เป็นชนิดที่เปิดได้ทุกที่ */
export async function convert(url, type = 'image/png', max = 4096) {
    const im = await load(url); if (!im) throw new Error('หาไฟล์รูปนี้ไม่เจอแล้ว'); const s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
    const x = steady(c.getContext('2d')); if (type === 'image/jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); } x.drawImage(im, 0, 0, c.width, c.height); return c;
}
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
/** รวมไฟล์เป็น zip แบบไม่บีบ (รูปบีบมาอยู่แล้ว) files = [{ name, blob }] */
export async function zip(files) {
    const enc = new TextEncoder(), parts = [], dir = []; let at = 0;
    for (const f of files) {
        const d = new Uint8Array(await f.blob.arrayBuffer()), n = enc.encode(f.name); let crc = ~0; for (const b of d) crc = CRC[(crc ^ b) & 255] ^ crc >>> 8; crc = ~crc >>> 0;
        const t = new Date(f.t || Date.now()), time = t.getHours() << 11 | t.getMinutes() << 5 | t.getSeconds() >> 1, date = t.getFullYear() - 1980 << 9 | t.getMonth() + 1 << 5 | t.getDate();
        const head = (sig, extra) => { const b = new DataView(new ArrayBuffer(extra ? 46 : 30)); let p = 0; const u2 = (v) => { b.setUint16(p, v, true); p += 2; }, u4 = (v) => { b.setUint32(p, v, true); p += 4; }; u4(sig); if (extra) u2(20); u2(20); u2(0x800); u2(0); u2(time); u2(date); u4(crc); u4(d.length); u4(d.length); u2(n.length); u2(0); if (extra) { u2(0); u2(0); u2(0); u4(0); u4(at); } return b.buffer; };
        parts.push(head(0x04034b50), n, d); dir.push(head(0x02014b50, true), n); at += 30 + n.length + d.length;
    }
    const size = dir.reduce((n, x) => n + x.byteLength, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
    return new Blob([...parts, ...dir, e.buffer], { type: 'application/zip' });
}
