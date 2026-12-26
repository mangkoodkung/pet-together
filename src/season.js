// ฤดูกาลและเทศกาล: รู้ว่าวันนี้ตรงกับช่วงไหน ไม่แตะหน้าจอและไม่เรียกโมเดล
const DAY = 86400e3;
/** auto = ตามวันจริง  off = ไม่ใช้  หรือชื่อเทศกาลที่เลือกค้างไว้ (เปลี่ยนแค่หน้าตาห้อง) */
/** mode = 'auto' | 'off' | 'รหัสเทศกาล@ปี' (ธีมที่เลือกค้างไว้)  have = ธีมที่บ้านนี้เก็บไว้แล้ว */
export const cfg = { mode: 'auto', bday: '', have: [] };

export const FESTS = {
    newyear: { label: 'ปีใหม่', gift: 'cheers', wear: 'party', en: 'the New Year', th: 'สวัสดีปีใหม่ มาฉลองกัน', did: '{u}กับ{c}ฉลองปีใหม่ด้วยกัน อธิษฐานให้ปีนี้ได้อยู่กับ{p}แบบนี้ไปตลอด', doing: '{u} and {c} celebrated the New Year together at home and wished to stay like this with {p} all year' },
    valentine: { label: 'วาเลนไทน์', gift: 'roses', en: 'Valentine\'s season', th: 'วาเลนไทน์ปีนี้อยู่ด้วยกันครบเลย', did: '{u}กับ{c}แลกช็อกโกแลตกัน ส่วน{p}ได้ขนมรูปหัวใจ', doing: '{u} and {c} exchanged chocolates for Valentine\'s Day, and {p} got a heart-shaped treat of its own' },
    songkran: { label: 'สงกรานต์', gift: 'bowl', wear: 'malai', en: 'Songkran, the Thai New Year water festival', th: 'สงกรานต์แล้ว ไปเล่นน้ำกัน', did: '{u}กับ{c}เล่นน้ำสงกรานต์ด้วยกัน {p}เปียกกว่าใคร', doing: '{u} and {c} had a Songkran water fight, and {p} ended up the wettest of them all' },
    halloween: { label: 'ฮาโลวีน', gift: 'pumpkin', wear: 'witch', en: 'Halloween', th: 'ฮาโลวีนแล้ว มาแกะฟักทองกัน', did: '{u}กับ{c}แกะฟักทองเป็นหน้า{p} เหมือนบ้างไม่เหมือนบ้าง', doing: '{u} and {c} carved pumpkins into {p}\'s face, with mixed results' },
    krathong: { label: 'ลอยกระทง', gift: 'krathong', en: 'Loy Krathong, the Thai festival of floating candle-lit baskets', th: 'ลอยกระทงปีนี้ ไปด้วยกันนะ', did: '{u}กับ{c}ลอยกระทงด้วยกัน {p}นั่งมองแสงเทียนจนลับตา', doing: '{u} and {c} floated a krathong together while {p} watched the candle drift out of sight' },
    cny: { label: 'ตรุษจีน', gift: 'lantern', coins: 88, en: 'Chinese New Year', th: 'ตรุษจีนแล้ว มารับอั่งเปากัน', did: '{u}กับ{c}แลกอั่งเปากัน {p}ได้ซองแดงใบเล็กของตัวเองด้วย', doing: '{u} and {c} exchanged red envelopes for Chinese New Year, and {p} got a tiny one of its own' },
    whiteday: { label: 'ไวท์เดย์', gift: 'candyjar', en: 'White Day, when gifts are given in return for Valentine\'s', th: 'ไวท์เดย์แล้ว มีของตอบวาเลนไทน์รออยู่', did: '{c}ให้โหลลูกกวาดตอบวาเลนไทน์ ส่วน{p}ได้มาร์ชแมลโลว์ไปหนึ่งชิ้น', doing: '{c} gave {u} a jar of sweets in return for Valentine\'s Day, and {p} got a marshmallow' },
    xmas: { label: 'คริสต์มาส', gift: 'xtree', wear: 'santa', en: 'Christmas time', th: 'คริสต์มาสแล้ว มาแต่งต้นไม้กัน', did: '{u}กับ{c}แต่งต้นคริสต์มาสด้วยกัน {p}คาบลูกบอลประดับไปซ่อน', doing: '{u} and {c} decorated the Christmas tree together while {p} ran off with one of the baubles' },
};
/** ลอยกระทงคือคืนเพ็ญเดือนสิบสอง คิดจากรอบพระจันทร์เฉลี่ย คลาดได้ราวหนึ่งวัน จึงใช้เป็นช่วง */
const FULL = Date.UTC(2025, 10, 5, 13, 19), MOON = 29.530588853 * DAY;
export function loyKrathong(year) {
    const from = Date.UTC(year, 9, 31, 17), k = Math.ceil((from - FULL) / MOON), d = new Date(FULL + k * MOON + 7 * 3600e3);
    return new Date(year, d.getUTCMonth(), d.getUTCDate());
}
/** วันตรุษจีน: ใช้ตาราง ปีที่เลยตารางไปแล้วถามปฏิทินจีนของเบราว์เซอร์ */
const CNY = { 2025: [1, 29], 2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 3], 2031: [1, 23], 2032: [2, 11], 2033: [1, 31], 2034: [2, 19], 2035: [2, 8], 2036: [1, 28], 2037: [2, 15], 2038: [2, 4], 2039: [1, 24], 2040: [2, 12] }, lunar = new Map();
export function lunarNewYear(year) {
    if (!lunar.has(year)) {
        let hit = CNY[year] ? new Date(year, CNY[year][0] - 1, CNY[year][1]) : null; // ตัวคำนวณของเบราว์เซอร์คลาดได้หนึ่งวันในบางปี ใช้เฉพาะปีที่ไม่มีในตาราง
        if (!hit) try { const f = new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric' }); for (let d = new Date(year, 0, 20); d < new Date(year, 1, 22) && !hit; d.setDate(d.getDate() + 1)) { const p = Object.fromEntries(f.formatToParts(d).map(x => [x.type, x.value])); if (p.month === '1' && p.day === '1') hit = new Date(d); } } catch { /* ใช้ตาราง */ }
        lunar.set(year, hit);
    }
    return lunar.get(year);
}
/** เทศกาลตามวันจริง ใกล้วันจริงที่สุดมาก่อน  ห้องแต่งรอล่วงหน้าได้ แต่ฉลองได้เมื่อถึงวัน (open)  key ไม่ซ้ำกันในแต่ละปี */
export function festsOn(now = Date.now()) {
    const d = new Date(now), y = d.getFullYear(), n = (d.getMonth() + 1) * 100 + d.getDate(), day0 = new Date(y, d.getMonth(), d.getDate()), is = (a, b) => n >= a && n <= b, out = [];
    /** off = ผ่านวันจริงมากี่วัน (ติดลบ = ยังไม่ถึง)  from = ฉลองได้ตั้งแต่กี่วันก่อนวันจริง */
    const off = (date) => Math.round((day0 - date) / DAY), add = (id, k, year = y, from = 0) => out.push({ id, key: `fest:${id}:d:${year}`, far: Math.abs(k), off: k, open: k >= from });
    if (is(1227, 1231)) add('newyear', off(new Date(y + 1, 0, 1)), y + 1); if (is(101, 103)) add('newyear', off(new Date(y, 0, 1)));
    if (is(1210, 1226)) add('xmas', off(new Date(y, 11, 25)), y, -1); if (is(208, 215)) add('valentine', off(new Date(y, 1, 14))); if (is(312, 315)) add('whiteday', off(new Date(y, 2, 14)));
    if (is(410, 417)) add('songkran', off(new Date(y, 3, 13))); if (is(1024, 1031) || n === 1101) add('halloween', off(new Date(y, 9, 31)));
    const c = lunarNewYear(y), k = c ? off(c) : 99; if (k >= -5 && k <= 3) add('cny', k, y, -1);
    const l = off(loyKrathong(y)); if (l >= -4 && l <= 1) add('krathong', l, y, -1);
    return out.sort((a, b) => a.far - b.far);
}
export const festOn = (now = Date.now()) => festsOn(now)[0] || null;
/** เทศกาลที่กำลังฉลองได้ ปิดไว้หรือเลือกธีมค้างไว้ = ไม่ชวน */
export const lives = (now = Date.now()) => (cfg.mode === 'off' ? [] : festsOn(now));
export const live = (now = Date.now()) => lives(now)[0] || null;
/** เทศกาลที่ถึงวันจริงแล้ว: ฉลองได้ ห้องจึงแต่ง เดตและกรอบรูปของเทศกาลจึงเปิด ก่อนหน้านั้นมีแค่ป้ายนับวัน */
export const opens = (now = Date.now()) => lives(now).filter(f => f.open);
/** วันเล็ก ๆ ที่ถึงวันจริงแล้ว (ไม่นับช่วงก่อนวัน) */
export const daysHere = (now = Date.now()) => daysOn(now).filter(d => d.off >= 0);
/** วันเกิด 'MM-DD' ผ่านมากี่วันแล้ว (0 = วันนี้) กับปีของวันเกิดรอบนั้น  29 ก.พ. ในปีที่ไม่มี นับเป็น 1 มี.ค. */
export function bdayLate(md, now = Date.now()) {
    const m = /^(\d\d)-(\d\d)$/.exec(md || ''); if (!m) return null; const d = new Date(now), day0 = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    for (const y of [d.getFullYear(), d.getFullYear() - 1]) { const late = Math.round((day0 - new Date(y, m[1] - 1, +m[2])) / DAY); if (late >= 0) return { late, year: y }; }
    return null;
}
/** อีกกี่วันถึงวันเกิดรอบถัดไป */
export function bdayIn(md, now = Date.now()) {
    const m = /^(\d\d)-(\d\d)$/.exec(md || ''); if (!m) return null; const d = new Date(now), day0 = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    for (const y of [d.getFullYear(), d.getFullYear() + 1]) { const k = Math.round((new Date(y, m[1] - 1, +m[2]) - day0) / DAY); if (k > 0) return k; }
    return null;
}
// ---------- วันเล็ก ๆ ระหว่างปี: ไม่แต่งห้อง ไม่มีปุ่มฉลอง มีแค่กรอบรูปของวันนั้นให้ใช้ช่วงสั้น ๆ ----------
const nth = (y, m, wd, n) => { const d = new Date(y, m, 1); return new Date(y, m, 1 + (wd - d.getDay() + 7) % 7 + (n - 1) * 7); };
/** วันอีสเตอร์ (ปฏิทินเกรกอเรียน) */
export function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = (h + l - 7 * m + 114) % 31 + 1; return new Date(y, mo - 1, da); }
/** วันไหว้พระจันทร์: ใช้ตาราง ปีที่เลยตารางใช้คืนพระจันทร์เต็มดวงที่ใกล้ 21 ก.ย. ที่สุด (คลาดได้ราวหนึ่งวัน) */
const MOON_DAY = { 2026: [9, 25], 2027: [9, 15], 2028: [10, 3], 2029: [9, 22], 2030: [9, 12], 2031: [10, 1], 2032: [9, 19], 2033: [9, 8], 2034: [9, 27], 2035: [9, 16] };
export function midAutumn(y) { if (MOON_DAY[y]) return new Date(y, MOON_DAY[y][0] - 1, MOON_DAY[y][1]); const eq = Date.UTC(y, 8, 21), k = Math.round((eq - FULL) / MOON), d = new Date(FULL + k * MOON + 8 * 3600e3); return new Date(y, d.getUTCMonth(), d.getUTCDate()); }
/** before/after = ใช้กรอบได้ก่อนและหลังวันจริงกี่วัน */
export const DAYS = {
    kids: { label: 'วันเด็ก', when: (y) => nth(y, 0, 6, 2), before: 2, after: 1 },
    sakura: { label: 'ฤดูซากุระ', when: (y) => new Date(y, 3, 1), before: 7, after: 6 },
    easter: { label: 'อีสเตอร์', when: easter, before: 3, after: 1 },
    tanabata: { label: 'ทานาบาตะ', when: (y) => new Date(y, 6, 7), before: 3, after: 1 },
    catday: { label: 'วันแมวสากล', when: (y) => new Date(y, 7, 8), before: 2, after: 1 },
    mother: { label: 'วันแม่', when: (y) => new Date(y, 7, 12), before: 2, after: 1 },
    dogday: { label: 'วันหมาสากล', when: (y) => new Date(y, 7, 26), before: 2, after: 1 },
    moon: { label: 'ไหว้พระจันทร์', when: midAutumn, before: 3, after: 1 },
    father: { label: 'วันพ่อ', when: (y) => new Date(y, 11, 5), before: 2, after: 1 },
};
/** วันเล็ก ๆ ที่อยู่ในช่วงตอนนี้ คืน [{ id, label, key, until }] until = วันสุดท้ายที่ใช้กรอบได้ */
export function daysOn(now = Date.now()) {
    if (cfg.mode === 'off') return []; const d = new Date(now), y = d.getFullYear(), day0 = new Date(y, d.getMonth(), d.getDate()), out = [];
    for (const [id, o] of Object.entries(DAYS)) { const c = o.when(y), k = Math.round((day0 - c) / DAY); if (k >= -o.before && k <= o.after) out.push({ id, label: o.label, key: `${id}:${y}`, off: k, until: new Date(c.getFullYear(), c.getMonth(), c.getDate() + o.after) }); }
    return out;
}

/** คืนส่งท้ายปี: วินาทีที่เหลือก่อนเที่ยงคืน  0 = เพิ่งข้ามปีมาไม่เกินครึ่งชั่วโมง  null = ไม่ใช่คืนนี้ */
export function countdown(now = Date.now()) {
    if (cfg.mode === 'off') return null; const d = new Date(now);
    if (d.getMonth() === 11 && d.getDate() === 31) return Math.ceil((new Date(d.getFullYear() + 1, 0, 1) - now) / 1000);
    return d.getMonth() === 0 && d.getDate() === 1 && d.getHours() === 0 && d.getMinutes() < 30 ? 0 : null;
}
/** ห้องแต่งเป็นเทศกาลอะไรอยู่ */
/** ธีมห้อง = เทศกาลหรือวันเล็ก ๆ ของปีใดปีหนึ่ง เขียนเป็น 'รหัส@ปี ค.ศ.' */
export const themeOf = (key) => { const m = /^([a-z]+)@(\d{4})$/.exec(typeof key === 'string' ? key : ''); return m && (Object.hasOwn(FESTS, m[1]) || Object.hasOwn(DAYS, m[1])) ? { id: m[1], year: +m[2] } : null; };
export const themeName = (key) => { const t = themeOf(key); return t ? `${(FESTS[t.id] || DAYS[t.id]).label} ${t.year + 543}` : ''; };
/** ธีมที่เลือกค้างไว้ ใช้ได้เฉพาะธีมที่บ้านนี้เก็บไว้แล้ว ไม่งั้นถือว่าตามวันจริง */
const pinned = () => (Array.isArray(cfg.have) && cfg.have.includes(cfg.mode) ? themeOf(cfg.mode) : null);
export const modeNow = () => (cfg.mode === 'off' ? 'off' : pinned() ? cfg.mode : 'auto');
/** ห้องแต่งเป็นเทศกาลอะไรอยู่: ธีมที่เลือกค้างไว้ เทศกาลใหญ่ที่ถึงแล้ว หรือวันเล็ก ๆ ของช่วงนี้ */
export const look = (now = Date.now()) => { const p = pinned(); return p ? p.id : cfg.mode === 'off' ? '' : opens(now)[0]?.id || daysHere(now)[0]?.id || ''; };
/** ธีมที่เห็นอยู่เป็นของปีไหน (ค.ศ.) */
export const lookYear = (now = Date.now()) => { const p = pinned(); if (p) return p.year; if (cfg.mode === 'off') return new Date(now).getFullYear(); const f = opens(now)[0], d = f ? null : daysHere(now)[0]; return +(f ? f.key.split(':').pop() : d ? d.key.split(':')[1] : new Date(now).getFullYear()); };
/** ปีที่กำลังจะฉลอง (พ.ศ.) */
export const newYear = (now = Date.now()) => { const d = new Date(now); return d.getFullYear() + (d.getMonth() > 5 ? 1 : 0) + 543; };

export const SEASONS = { hot: { label: 'หน้าร้อน ดอกคูนบาน' }, rain: { label: 'หน้าฝน' }, cool: { label: 'หน้าหนาว ลมเย็น' } };
export const seasonOf = (now = Date.now()) => { const m = new Date(now).getMonth() + 1; return m >= 3 && m <= 5 ? 'hot' : m >= 6 && m <= 10 ? 'rain' : 'cool'; };
/** อากาศวันนี้: ไม่ได้เป็นทุกวัน และทุกเครื่องเห็นตรงกัน คืน petals | rain | leaves | '' */
export function weather(now = Date.now()) {
    if (modeNow() !== 'auto') return '';
    const d = new Date(now), n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY), roll = Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
    return roll < .6 ? { hot: 'petals', rain: 'rain', cool: 'leaves' }[seasonOf(now)] : '';
}
export const weatherEn = { petals: 'golden shower blossoms are drifting down outside', rain: 'it is raining outside', leaves: 'a cool breeze is blowing outside' };
