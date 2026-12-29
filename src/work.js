// งานของตัวละคร: เวลางาน ข้อความในมือถือ น้องคิดถึง และการกลับบ้าน
// กติกาล้วน ไม่ import อะไร ทดสอบด้วย node ได้ตรง ๆ  ข้อมูลอยู่ที่ home.work กับ home.phone
const MIN = 60e3, HOUR = 3600e3, pad = (n) => String(n).padStart(2, '0');
export const MAX_SMS = 80, STALE = 12 * HOUR;
export const dayOf = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
export const hm = (t) => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const toMin = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s)); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
export const fromMin = (n) => `${pad(Math.floor(n / 60))}:${pad(n % 60)}`;
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const pick = (list, seed) => list[hash(seed) % list.length];
const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
export const DAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

/** เวลางานที่ตั้งไว้ ค่าแปลกปลอมกลับเป็นค่าตั้งต้น (จันทร์ถึงศุกร์ 9:00 ถึง 18:00) */
export function planOf(home) {
    const w = obj(home?.work), ok = (n) => Number.isInteger(n) && n >= 0 && n < 1440;
    const days = Array.isArray(w.days) ? [...new Set(w.days.filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort() : [1, 2, 3, 4, 5];
    return { on: w.on === true, s: ok(w.s) ? w.s : 540, e: ok(w.e) ? w.e : 1080, days };
}
/** แก้เวลางาน เริ่มนับจากตอนนี้ กะที่ผ่านมาแล้วจะไม่ย้อนส่งข้อความ */
export function setPlan(home, patch, now = Date.now()) {
    const p = { ...planOf(home), ...patch }, w = home.work = obj(home.work);
    if (p.s === p.e) p.e = (p.s + 60) % 1440;
    Object.assign(w, { on: !!p.on, s: p.s, e: p.e, days: p.days, since: now });
    return planOf(home);
}
/** วันนั้นเลิกช้าหรือเร็วกว่ากำหนดกี่นาที ส่วนใหญ่ตรงเวลา */
export const drift = (id, len) => { const r = hash(`drift:${id}`) % 40, d = r < 5 ? [60, 90, 120][r % 3] : r < 9 ? -[60, 90][r % 2] : 0; return d < 0 ? -Math.min(-d, Math.floor(len / 3 / 30) * 30) : d; };

/** กะล่าสุดที่เริ่มไปแล้ว (กำลังทำอยู่หรือเพิ่งเลิก)  { id, from, plan, until, drift, manual } */
export function shiftOf(home, now = Date.now()) {
    const w = obj(home?.work), p = planOf(home), list = [];
    if (p.on) {
        const len = (p.e - p.s + 1440) % 1440 || 60;
        for (const back of [0, 1]) {
            const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - back);
            if (!p.days.includes(d.getDay())) continue;
            const from = +d + p.s * MIN; if (from > now) continue;
            const id = dayOf(from); if (w.off === id) continue; // วันลา
            const dr = drift(id, len), plan = from + len * MIN;
            list.push({ id, from, plan, until: plan + dr * MIN, drift: dr, manual: false }); break;
        }
    }
    const o = obj(w.out); if (o.from > 0 && o.until > o.from && o.from <= now) list.push({ id: `m${Math.round(o.from / MIN)}`, from: o.from, plan: o.until, until: o.until, drift: 0, manual: true });
    const s = list.sort((a, b) => b.from - a.from)[0]; if (!s) return null;
    const cut = obj(w.cut); if (cut.id === s.id && cut.t >= s.from) { s.until = Math.min(s.until, cut.t); s.cut = true; }
    if (!s.manual && w.since > s.from && w.since >= s.until) return null; // ตั้งเวลางานหลังกะนี้จบไปแล้ว
    return now - s.until > STALE ? null : s;
}
/** ตอนนี้อยู่ที่ทำงานไหม คืนกะที่กำลังทำอยู่ */
export const away = (home, now = Date.now()) => { const s = shiftOf(home, now); return s && now < s.until ? s : null; };
/** เวลาที่บอกผู้เล่นว่าจะกลับ: ก่อนเขาทักมาบอกว่าเลิกช้าหรือเร็ว ยังเป็นเวลาตามกำหนด */
export const eta = (s, now = Date.now()) => (s.drift && !s.cut && now < s.from + (s.plan - s.from) * .65 ? s.plan : s.until);

/** ส่งไปทำงานเองตอนนี้ */
export function sendOut(home, hours, now = Date.now()) { const w = home.work = obj(home.work); w.out = { from: now, until: now + Math.max(.5, Math.min(12, Number(hours) || 4)) * HOUR }; w.cut = null; return shiftOf(home, now); }
/** เรียกกลับบ้านก่อนเวลา */
export function callBack(home, now = Date.now()) { const s = away(home, now); if (!s) return null; (home.work = obj(home.work)).cut = { id: s.id, t: now }; return s; }

// ---------- ข้อความในมือถือ ----------
const SMS = {
    go: ['ไปทำงานก่อนนะ ฝาก{p}ด้วย', 'ออกมาแล้วนะ เดี๋ยวเจอกัน', 'ไปก่อนนะ ฝากลูบหัว{p}แทนด้วย'],
    arrive: ['ถึงที่ทำงานแล้ว', 'ถึงแล้วนะ วันนี้งานเยอะหน่อย', 'ถึงแล้ว {p}งอแงไหม'],
    hungry: ['{p}กินข้าวหรือยัง อย่าลืมป้อนนะ', 'ป่านนี้{p}น่าจะหิวแล้ว ฝากป้อนหน่อย'],
    dirty: ['ได้พักแล้ว {p}เลอะอีกหรือเปล่า ฝากอาบน้ำให้หน่อยนะ'],
    asleep: ['ได้พักแล้ว {p}หลับอยู่ใช่ไหม ปล่อยให้นอนไปนะ'],
    sick: ['{p}ดีขึ้นบ้างไหม เป็นห่วงทั้งวันเลย'],
    lunch: ['ได้พักแล้ว กินข้าวหรือยัง', 'กินข้าวยัง แล้ว{p}ทำอะไรอยู่', 'เพิ่งได้พัก ที่บ้านเป็นไงบ้าง'],
    ot: ['วันนี้ต้องอยู่ต่ออีกหน่อย น่าจะถึงบ้านราว {t} ฝาก{p}ด้วยนะ', 'งานยังไม่เสร็จเลย คงถึงบ้านราว {t} ไม่ต้องรอกินข้าวนะ'],
    early: ['วันนี้เลิกเร็ว น่าจะถึงบ้านราว {t} บอก{p}ไว้เลย', 'งานเสร็จไวกว่าที่คิด ถึงบ้านราว {t} นะ'],
    news: ['คิดถึง{p}จัง ส่งรูปให้ดูหน่อย', 'ง่วงมากเลย ขอดูหน้า{p}หน่อย', 'อีกไม่นานก็เลิกแล้ว อดทนอีกนิด'],
    leave: ['กำลังจะออกแล้ว เอาอะไรไหม', 'เลิกแล้ว กำลังกลับ', 'ออกแล้วนะ บอก{p}ว่ารอแป๊บเดียว'],
    box: ['{b}อร่อยมาก กินหมดกล่องเลย ขอบคุณนะ', 'เปิดกล่องมาเจอ{b} หายเหนื่อยเลย', 'เพื่อนร่วมงานแอบมอง{b}ในกล่อง ไม่แบ่งหรอกนะ'],
    nobox: ['วันนี้ไม่มีข้าวกล่อง คิดถึงฝีมือเธอจัง', 'พักแล้ว กินข้าวร้านข้างล่าง ไม่อร่อยเท่าข้าวกล่องที่บ้านเลย'],
};
/** อาการคิดถึง ใช้ได้กับทุกชนิด (ไม่มีวิ่งหรือนั่ง เพราะบางตัวเป็นปลาหรือนก) */
export const MISS = [
    { th: 'เอาแต่มองไปทางประตู เหมือนรอ{c}อยู่', me: 'เอาแต่มองไปทางประตูเลย เหมือนรออยู่', en: 'kept looking toward the door, as if waiting for {c}' },
    { th: 'เงียบผิดปกติ ไม่ค่อยเล่นเหมือนทุกวัน', me: 'เงียบผิดปกติเลย ไม่ค่อยเล่นเหมือนทุกวัน', en: 'was unusually quiet and did not play as much as on other days' },
    { th: 'หันไปทางประตูทุกครั้งที่มีเสียงข้างนอก', me: 'หันไปทางประตูทุกครั้งที่มีเสียงข้างนอกเลย', en: 'turned toward the door every time there was a sound outside' },
];
export const missOf = (home) => { const m = obj(obj(home?.work).miss); return m.id ? { ...MISS[m.v % MISS.length], ...m } : null; };
const fill = (t, v) => t.replace(/\{(\w)\}/g, (_, k) => v[k] ?? '');
function post(home, m) { const l = Array.isArray(home.phone) ? home.phone : []; if (l.some(x => x.id === m.id)) return false; home.phone = [...l, m].sort((a, b) => a.t - b.t).slice(-MAX_SMS); return true; }

/** ช่วงเวลาที่เขาทักมาในกะหนึ่ง */
function slots(s) {
    const L = s.plan - s.from, out = [['go', s.from], ['arrive', s.from + Math.min(40 * MIN, L * .1)], ['lunch', s.from + L * .45], ['news', s.from + L * .65]];
    if (s.until - s.from > 30 * MIN && !s.cut) out.push(['leave', s.until - 10 * MIN]);
    return out.filter(([, t]) => t < s.until);
}
/**
 * เรียกเป็นระยะ: ลงข้อความที่ถึงเวลา จดอาการคิดถึง และเตรียมการ์ดกลับบ้าน
 * คืน { fresh: [ข้อความใหม่], miss: อาการคิดถึงที่เพิ่งเกิด, back: เพิ่งกลับถึงบ้าน }
 */
export function sync(home, pet, nick, now = Date.now()) {
    const s = shiftOf(home, now), out = { fresh: [], miss: null, back: false }; if (!s || !pet) return out;
    const w = home.work = obj(home.work), since = s.manual ? 0 : Number(w.since) || 0, sent = obj(w.sent).id === s.id && Array.isArray(w.sent.k) ? w.sent.k : [], L = s.plan - s.from;
    for (const [k, t] of slots(s)) {
        if (t > now || sent.includes(k)) continue; sent.push(k); if (t < since) continue;
        const st = pet.sick ? 'sick' : pet.asleep ? 'asleep' : pet.stats?.food < 40 ? 'hungry' : pet.stats?.clean < 35 ? 'dirty' : 'lunch';
        let kind = k === 'lunch' ? st : k === 'news' ? (s.drift > 0 ? 'ot' : s.drift < 0 ? 'early' : 'news') : k, box = '';
        if (k === 'lunch') { const b = obj(w.box); if (b.name && b.t <= s.from + MIN) { kind = 'box'; box = b.name; w.box = null; w.ate = s.id; w.boxN = (Number(w.boxN) || 0) + 1; } else if (kind === 'lunch' && w.boxN > 0 && hash(`nobox:${s.id}`) % 2) kind = 'nobox'; }
        const m = { id: `w-${s.id}-${k}`, t: Math.round(t), by: 'c', text: fill(pick(SMS[kind], `${s.id}:${k}`), { p: pet.name, t: hm(s.until), b: box }) };
        if (post(home, m)) out.fresh.push(m);
    }
    w.sent = { id: s.id, k: sent };
    if (now >= s.from + L * .55 && now < s.until && obj(w.miss).id !== s.id && !pet.asleep && s.from + L * .55 >= since) { w.miss = { id: s.id, v: hash(`miss:${s.id}`) % MISS.length, pet: pet.name, told: false }; out.miss = missOf(home); }
    if (now >= s.until && w.backId !== s.id && s.until >= since) { w.backId = s.id; const g = hash(`gift:${s.id}`) % 20; const hours = Math.min(12, (s.until - s.from) / HOUR), pickup = obj(w.cut).id === s.id && w.cut.pick === true; w.back = { id: s.id, t: Math.round(s.until), from: Math.round(s.from), gift: w.ate === s.id ? 'treat' : g < 7 ? 'treat' : g < 10 ? 'toy' : '', pay: Math.round(hours * PAY) + (s.drift > 0 && !s.cut ? PAY_OT : 0), ...(pickup ? { pick: true } : {}), ...(w.ate === s.id ? { box: true } : {}) }; out.back = true; }
    return out;
}
/** จำนวนข้อความจากเขาที่ยังไม่ได้เปิดอ่าน */
export const unread = (home) => (Array.isArray(home?.phone) ? home.phone : []).filter(m => m.by === 'c' && m.t > (Number(home.phoneSeen) || 0)).length;
export const markRead = (home, now = Date.now()) => { const n = unread(home); if (n) home.phoneSeen = Math.max(now, ...home.phone.map(m => m.t)); return n; };

/** ข้อความสำเร็จรูปของผู้เล่น เขาตอบกลับทันทีโดยไม่เรียกโมเดล */
export const QUICK = {
    fed: { label: 'ป้อนข้าวแล้ว', th: 'ป้อนข้าว{p}แล้วนะ', re: ['ดีมาก ฝากลูบหัวให้ด้วย', 'ขอบคุณนะ กินเก่งไหม', 'เก่งทั้งคู่เลย'], home: ['เห็นแล้ว กินเก่งมาก', 'ขอบคุณนะ มื้อหน้าเดี๋ยวป้อนเอง', 'เก่งทั้งคู่เลย'] },
    miss: { label: 'คิดถึง', th: 'คิดถึงนะ', re: ['คิดถึงเหมือนกัน เดี๋ยวรีบกลับ', 'เหมือนกันเลย อีกแป๊บเดียวก็เจอกันแล้ว', 'รู้แล้ว รอที่บ้านนะ'], home: ['อยู่บ้านเดียวกันแท้ ๆ เดินมาหาสิ', 'คิดถึงเหมือนกัน ทั้งที่อยู่ใกล้แค่นี้', 'มานั่งด้วยกันไหม {p}ก็อยู่ตรงนี้'] },
    eat: { label: 'กินอะไรดี', th: 'มื้อนี้กินอะไรดี', re: ['อะไรก็ได้ที่ได้กินด้วยกัน', 'เดี๋ยวซื้อเข้าไป อยากกินอะไรบอกมา', 'สั่งมากินที่บ้านไหม จะได้อยู่กับ{p}'], home: ['อะไรก็ได้ที่ได้กินด้วยกัน', 'เดี๋ยวทำให้ อยากกินอะไรบอกมา', 'สั่งมากินที่บ้านไหม จะได้อยู่กับ{p}'] },
    love: { label: 'รักนะ', th: 'รักนะ', re: ['รักเหมือนกัน', 'รู้แล้ว รักมากกว่าอีก', 'พิมพ์มาแบบนี้ ทำงานต่อไม่ได้เลย'], home: ['รักเหมือนกัน', 'รู้แล้ว รักมากกว่าอีก', 'พูดต่อหน้าก็ได้นะ อยู่ตรงนี้เอง'] },
    work: { label: 'งานเป็นไง', th: 'งานเป็นไงบ้าง', re: ['ยุ่งนิดหน่อย แต่ไหว', 'เรื่อย ๆ อยากกลับบ้านแล้ว', 'ประชุมยาวมาก ขอกำลังใจหน่อย'] },
    when: { label: 'กลับกี่โมง', th: 'กลับกี่โมง', re: ['น่าจะถึงบ้านราว {t}', 'ราว {t} นะ จะรีบกลับ'] },
    pic: { label: 'ส่งรูปน้อง', th: '', re: [] },
    door: { label: 'เล่าว่าน้องคิดถึง', th: '{p}{m}', re: ['ใจจะขาด บอก{p}ว่าเดี๋ยวรีบกลับ', 'โธ่ ฝากกอดแทนหน่อย เลิกแล้วจะรีบกลับเลย', 'อยากกลับเดี๋ยวนี้เลย ฝากบอกว่าคิดถึงเหมือนกัน'] },
};
const PIC_RE = {
    happy: ['น่ารักเกิน อยากกลับไปกอด', 'ยิ้มแบบนี้หายเหนื่อยเลย'], sleep: ['หลับปุ๋ยเลย อย่าปลุกนะ', 'นอนน่ารักจัง เก็บรูปไว้ให้ด้วย'],
    sad: ['ทำไมหน้าหงอยแบบนั้น ฝากกอดแทนที', 'โธ่ เดี๋ยวรีบกลับไปหานะ'], normal: ['คิดถึงหน้านี้ที่สุด', 'ตั้งเป็นรูปหน้าจอแล้ว'],
};
const PIC_HOME = {
    happy: ['น่ารักเกิน เดี๋ยวเดินไปกอด', 'ยิ้มแบบนี้ต้องเก็บรูปไว้'], sleep: ['หลับปุ๋ยเลย อย่าปลุกนะ', 'นอนน่ารักจัง เก็บรูปไว้ให้ด้วย'],
    sad: ['ทำไมหน้าหงอยแบบนั้น เดี๋ยวไปดูให้', 'โธ่ เดี๋ยวไปกอดเอง'], normal: ['มุมนี้น่ารักดี', 'ตั้งเป็นรูปหน้าจอแล้ว'],
};
/** ปุ่มข้อความสำเร็จรูปที่ใช้ได้ตอนนี้: บางปุ่มมีเฉพาะตอนเขาไปทำงาน */
export function quickKeys(home, now = Date.now()) { const s = away(home, now), m = missOf(home); return s ? ['fed', 'pic', 'miss', 'work', 'when', 'eat', 'love', ...(m && m.id === s.id && !m.told ? ['door'] : [])] : ['fed', 'pic', 'miss', 'eat', 'love']; }
/** ผู้เล่นกดข้อความสำเร็จรูป: ลงข้อความของเรา แล้วตามด้วยคำตอบของเขา (ตอนเขาอยู่บ้านคำตอบเป็นอีกชุด) */
export function quick(home, k, pet, uid, now = Date.now(), pic = null, canned = true) {
    const q = Object.hasOwn(QUICK, k) ? QUICK[k] : null, s = away(home, now), w = obj(home.work); if (!q || !pet || !quickKeys(home, now).includes(k)) return null;
    const miss = missOf(home);
    const v = { p: pet.name, t: s ? hm(eta(s, now)) : '', m: miss ? miss.me : '' }, seed = `${k}:${s ? s.id : dayOf(now)}:${(home.phone || []).length}`;
    const mine = { id: uid(), t: now, by: 'u', text: fill(q.th, v), ...(k === 'pic' ? { pic: { pack: String(pet.pack || ''), species: String(pet.species || ''), color: Number(pet.color) || 0, stage: Number(pic?.stage) || 0, mood: String(pic?.mood || 'normal'), name: String(pet.name || '').slice(0, 24), ...(Array.isArray(pic?.group) && pic.group.length ? { group: pic.group.slice(0, 4).map(g => ({ pack: String(g.pack || ''), species: String(g.species || ''), color: Number(g.color) || 0, stage: Number(g.stage) || 0, mood: String(g.mood || 'normal'), name: String(g.name || '').slice(0, 24) })) } : {}) } } : {}) };
    const mood = k === 'pic' ? (Object.hasOwn(PIC_RE, mine.pic.mood) ? mine.pic.mood : 'normal') : '';
    const re = { id: uid(), t: now + 1, by: 'c', text: fill(pick(k === 'pic' ? (s ? PIC_RE : PIC_HOME)[mood] : s ? q.re : q.home, seed), v) };
    post(home, mine); if (canned) post(home, re); if (k === 'door' && w.miss) w.miss.told = true;
    return { mine, re: canned ? re : null };
}
/** ข้อความที่ผู้เล่นพิมพ์เอง (ไม่มีคำตอบจนกว่าจะกดให้ตอบ) */
export function say(home, text, uid, now = Date.now()) { const t = String(text).replace(/\s+/g, ' ').trim().slice(0, 300); if (!t) return null; const m = { id: uid(), t: now, by: 'u', text: t }; post(home, m); return m; }
/** รูปจริงที่เราส่งในแชท (จากอัลบั้มหรือจากเครื่อง)  desc = คำบรรยายภาพที่มีอยู่แล้ว (รูปจากอัลบั้ม) */
export function photo(home, url, cap, desc, uid, now = Date.now()) {
    const u = String(url || ''); if (!u) return null;
    const c = String(cap || '').replace(/\s+/g, ' ').trim().slice(0, 80), d = String(desc || '').replace(/\s+/g, ' ').trim().slice(0, 400);
    const m = { id: uid(), t: now, by: 'u', text: '', img: u, ...(c ? { cap: c } : {}), ...(d ? { desc: d } : {}) }; post(home, m); return m;
}
/** รูปล่าสุดของเราที่เขายังไม่ได้ตอบ (ไว้แนบให้โมเดลที่มองรูปได้) */
export const freshImg = (home) => { const l = Array.isArray(home?.phone) ? home.phone : [], i = l.findLastIndex(m => m.by === 'c'); return l.slice(i + 1).findLast(m => m.by === 'u' && m.img) || null; };
/** บันทึกสายโทรลงแชท  dir = 'out' เราโทรหา | 'in' เขาโทรมา  lines = สิ่งที่เขาพูดในสาย */
export function callLog(home, dir, lines, secs, uid, now = Date.now()) {
    const t = (Array.isArray(lines) ? lines : []).map(x => String(x).replace(/\s+/g, ' ').trim()).filter(Boolean).join(' ').slice(0, 1200); if (!t) return null;
    const m = { id: uid(), t: now, by: 'c', text: t, call: { dir: dir === 'in' ? 'in' : 'out', secs: Math.max(1, Math.min(86400, Math.round(Number(secs) || 0))) }, ai: 1 }; post(home, m); return m;
}
export const mmss = (secs) => { const s = Math.max(0, Math.round(Number(secs) || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// ---------- ความจำของมือถือ: สรุปเรื่องที่เคยคุย เก็บไว้แม้ข้อความเก่าจะหลุดไป ----------
export const MEMO_MAX = 900, MEMO_EVERY = 40;
export const memoOf = (home) => { const m = obj(home?.phoneMemo); return typeof m.text === 'string' && m.text.trim() ? { text: m.text, t: Number(m.t) || 0, upto: Number(m.upto) || 0 } : null; };
/** ข้อความที่ยังไม่ได้สรุป */
export const memoNew = (home) => { const up = memoOf(home)?.upto || 0; return (Array.isArray(home?.phone) ? home.phone : []).filter(m => m.t > up); };
export const memoDue = (home) => memoNew(home).length >= MEMO_EVERY;
/** ข้อความที่จะส่งให้โมเดลสรุป (เฉพาะที่ยังไม่ได้สรุป มากสุด 80 ฟอง) */
export const memoThread = (home, who) => memoNew(home).slice(-MAX_SMS).map(m => lineOf(m, who)).join('\n');
export function setMemo(home, text, now = Date.now(), upto = null) {
    const t = String(text || '').replace(/[ \t]+/g, ' ').replace(/\n{2,}/g, '\n').trim().slice(0, MEMO_MAX), old = memoOf(home);
    if (!t) { delete home.phoneMemo; return null; }
    home.phoneMemo = { text: t, t: now, upto: upto ?? old?.upto ?? 0 }; return home.phoneMemo;
}
/** คำตอบจากโมเดล */
export function answer(home, text, uid, now = Date.now()) { const t = String(text).replace(/\s+/g, ' ').trim().slice(0, 400); if (!t) return null; const m = { id: uid(), t: now, by: 'c', text: t, ai: 1 }; post(home, m); return m; }
/** คำตอบจากโมเดลแบบหลายบรรทัด: บรรทัดละหนึ่งฟองข้อความ ไม่เกินสามฟอง */
export function answers(home, text, uid, now = Date.now()) {
    const lines = String(text).split(/\n+/).map(t => t.replace(/\s+/g, ' ').replace(/^[-•*"“”'\s]+|["“”'\s]+$/g, '').trim()).filter(Boolean), keep = lines.slice(0, 3); if (lines.length > 3) keep[2] = lines.slice(2).join(' ');
    return keep.map((t, i) => answer(home, t, uid, now + i)).filter(Boolean);
}
const MOOD_TH = { happy: 'หน้าดีใจ', normal: 'หน้านิ่ง', sad: 'หน้างอน', sleep: 'หน้าง่วง' }, MOOD_EN = { happy: 'happy', normal: 'calm', sad: 'sulky', sleep: 'sleepy' };
/** ข้อความของเราที่ยังไม่ได้ส่งเข้าแชทหลัก (โหมดเล่นในแชท) */
export const unsent = (home) => { const l = Array.isArray(home?.phone) ? home.phone : [], i = l.findLastIndex(m => m.by === 'c' || m.via); return l.slice(i + 1).filter(m => m.by === 'u'); };
/** ประกอบข้อความของเราเป็นบทสำหรับแชทหลัก แล้วทำเครื่องหมายว่าส่งแล้ว */
export function toChat(home, who, petName, english) {
    const list = unsent(home); if (!list.length) return null;
    const pm = list.findLast(m => m.pic), sm = list.findLast(m => m.stk); petName = pm ? (pm.pic.group?.length ? (english ? 'all the pets' : 'น้องทุกตัว') : pm.pic.name || petName) : sm?.stk.name || petName;
    const im = list.findLast(m => m.img), pics = list.filter(m => m.pic).length, stk = sm, texts = list.filter(m => !m.pic && !m.stk && !m.img).map(m => `"${m.text}"`), feel = stk ? MOOD_TH[stk.stk.mood] || '' : '', feelEn = stk ? MOOD_EN[stk.stk.mood] || 'cute' : '';
    const lead = english ? (texts.length ? `*texts ${who.nick}${pics ? ` and sends a photo of ${petName}` : stk ? ` with a ${feelEn} ${petName} sticker` : ''}*` : pics ? `*sends ${who.nick} a photo of ${petName} by text*` : `*sends ${who.nick} a ${feelEn} ${petName} sticker*`) : (texts.length ? `*พิมพ์ข้อความหา${who.nick}ทางมือถือ${pics ? ` พร้อมส่งรูป${petName}ไปด้วย` : stk ? ` พร้อมสติกเกอร์${petName}${feel}` : ''}*` : pics ? `*ส่งรูป${petName}ให้${who.nick}ทางมือถือ*` : `*ส่งสติกเกอร์${petName}${feel}ให้${who.nick}ทางมือถือ*`);
    const shot = im ? (english ? `*sends ${who.nick} a photo by text${im.cap ? `, captioned "${im.cap}"` : ''}*` : `*ส่งรูปให้${who.nick}ทางมือถือ${im.cap ? ` เขียนใต้รูปว่า "${im.cap}"` : ''}*`) : '';
    const only = im && !pics && !stk; // มีแต่รูปจริง (กับข้อความ) ไม่ต้องพูดถึงรูปน้อง
    for (const m of list) m.via = 'chat';
    return { text: [...(only && !texts.length ? [] : [only ? (english ? `*texts ${who.nick}*` : `*พิมพ์ข้อความหา${who.nick}ทางมือถือ*`) : lead]), ...(shot ? [shot] : []), ...texts].join('\n'), n: list.length, ...(im ? { media: { url: im.img, title: im.cap || '' } } : {}), facts: list.map(m => (m.img ? `${who.user} sent ${who.char} a photo by text message${m.cap ? ` captioned "${m.cap}"` : ''}${m.desc ? `; the photo shows: ${m.desc}` : ''}` : m.pic?.group?.length ? `${who.user} sent ${who.char} a group photo of ${[m.pic, ...m.pic.group].map(g => g.name).filter(Boolean).join(', ')} together by text message` : m.pic ? `${who.user} sent ${who.char} a photo of ${petName} (${m.pic.mood === 'sleep' ? 'asleep' : `looking ${m.pic.mood}`}) by text message` : m.stk ? `${who.user} sent ${who.char} a chat sticker of ${petName} looking ${MOOD_EN[m.stk.mood] || 'cute'}` : '')).filter(Boolean) };
}
/** คืนสถานะยังไม่ได้ส่ง เมื่อส่งเข้าแชทหลักไม่สำเร็จ */
export const untell = (home, n) => { const l = (Array.isArray(home?.phone) ? home.phone : []).filter(m => m.by === 'u' && m.via === 'chat').slice(-n); for (const m of l) delete m.via; };
/** ดึงข้อความที่ตัวละครพิมพ์ตอบ ออกจากบทในแชทหลัก: บรรทัดที่ขึ้นต้นด้วย > ก่อน ไม่มีก็ใช้คำพูดในเครื่องหมายคำพูด */
export function textsFrom(mes) {
    const t = String(mes || '').replace(/<(think|thinking|reasoning)>[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, '');
    const clean = (x) => x.replace(/^[>\s]+/, '').replace(/[*_`]/g, '').replace(/^["“«「']+|["”»」']+$/g, '').replace(/\s+/g, ' ').trim();
    const quoted = t.split('\n').filter(l => /^\s*>/.test(l)).map(clean).filter(x => x.length > 0 && x.length <= 300);
    if (quoted.length) return quoted.slice(0, 4);
    return [...t.matchAll(/["“«「]([^"“”«»「」\n]{2,220})["”»」]/g)].map(m => clean(m[1])).filter(Boolean).slice(0, 3);
}
/** เก็บคำตอบจากแชทหลักลงมือถือ (แทนที่ของเดิมจากข้อความเดียวกัน เมื่อ swipe หรือเขียนใหม่) */
export function fromChat(home, src, texts, uid, now = Date.now()) {
    const l = Array.isArray(home.phone) ? home.phone : [], had = l.some(m => m.src === src); home.phone = l.filter(m => m.src !== src);
    const out = texts.map((t, i) => { const m = answer(home, t, uid, now + i); if (m) m.src = src; return m; }).filter(Boolean);
    return { out, had };
}
/** ข้อความในมือถือช่วงล่าสุดที่แชทหลักยังไม่เคยเห็น ไว้แนบให้ตัวละครรู้ */
export function recentLines(home, who, now = Date.now(), n = 6, hours = 12) {
    const l = (Array.isArray(home?.phone) ? home.phone : []).filter(m => !m.via && !m.src && now - m.t < hours * HOUR).slice(-n);
    return l.map(m => lineOf(m, who, false));
}
/** ข้อความล่าสุดเป็นของเรา และเขายังไม่ได้ตอบ */
export const owed = (home) => (Array.isArray(home?.phone) ? home.phone : []).at(-1)?.by === 'u';
/** ข้อความล่าสุดของเรา (นับสติกเกอร์และรูปด้วย) */
export const lastMine = (home) => (Array.isArray(home?.phone) ? home.phone : []).findLast(m => m.by === 'u') || null;
/** บทสนทนาช่วงท้ายเป็นข้อความธรรมดา ไว้ส่งให้โมเดล */
const short = (t, n) => (t.length > n ? `${t.slice(0, n)}…` : t);
/** ข้อความหนึ่งฟองเป็นบรรทัดอังกฤษสำหรับโมเดล  long = ใส่รายละเอียดเต็ม */
export function lineOf(m, who, long = true) {
    const by = m.by === 'u' ? who.user : who.char;
    if (m.call) return `(${m.call.dir === 'in' ? `${who.char} phoned ${who.user}` : `${who.user} phoned ${who.char}`}; on the call ${who.char} said: ${short(String(m.text || ''), long ? 420 : 110)})`;
    const body = m.stk ? (long ? `(sticker of ${m.stk.name || 'the pet'} looking ${m.stk.mood === 'sleep' ? 'sleepy' : m.stk.mood})` : '(sticker)')
        : m.pic?.group?.length ? (long ? `(sent a group photo of ${[m.pic, ...m.pic.group].map(g => g.name).filter(Boolean).join(', ') || 'all their pets'} together)` : '(photo of the pets)')
        : m.pic ? (long ? `(sent a photo of ${m.pic.name || 'the pet'}, looking ${m.pic.mood === 'sleep' ? 'asleep' : m.pic.mood})` : '(photo of the pet)')
        : m.img ? `(sent a photo${m.cap ? ` with the caption "${m.cap}"` : ''}${long && m.desc ? `; it shows: ${m.desc}` : ''})`
        : long ? m.text : short(m.text, 90);
    return `${by}: ${body}`;
}
export const tail = (home, who, n = 12) => (Array.isArray(home?.phone) ? home.phone : []).slice(-n).map(m => lineOf(m, who)).join('\n');

/** กลับถึงบ้าน: น้องดีใจ บางวันมีของฝาก  คืนข้อความสำหรับไดอารี่และแชท แล้วปิดการ์ด */
export function welcome(home, pets, who) {
    const w = obj(home.work), b = obj(w.back), pet = pets[0]; if (!b.id || !pet) return null;
    const n = pets.reduce((a, p) => a + (Array.isArray(p.diary) ? p.diary : []).filter(d => d.kind === 'act' && d.t >= b.from && d.t <= b.t).length, 0), names = pets.map(p => p.name);
    const giftTh = { treat: ` มีขนมติดมือมาฝาก${pet.name}ด้วย`, toy: ` ซื้อของเล่นใหม่มาฝาก${pet.name}ด้วย` }[b.gift] || '', giftEn = { treat: `, and brought home a treat for ${pet.name}`, toy: `, and brought home a new toy for ${pet.name}` }[b.gift] || '';
    const fx = b.gift === 'treat' ? { food: 15, fun: 6 } : b.gift === 'toy' ? { food: 0, fun: 18 } : { food: 0, fun: 5 };
    const er = errandOf(home), pay = Math.max(0, Math.round(b.pay) || 0); w.back = null; if (er) w.errand = null;
    const erTh = er ? ` หิ้ว${er.label}มาให้ตามที่ฝากด้วย` : '', erEn = er ? `, carrying ${er.en} that ${who.user} had asked for` : '', boxEn = b.box ? ` ${who.char} thanked ${who.user} for the homemade lunch box.` : '';
    return { gift: b.gift || '', n, fx, pay, errand: er, pick: !!b.pick, box: !!b.box,
        th: b.pick ? `คุณพา${names.join('กับ')}ไปรับ${who.nick}ถึงที่ทำงาน ${who.nick}ดีใจมากที่เห็นทั้งคู่${erTh}` : `${who.nick}กลับถึงบ้านแล้ว ${names.join('กับ')}ดีใจใหญ่${giftTh}${erTh}`,
        en: b.pick ? `${who.user} took ${names.join(' and ')} along to pick ${who.char} up from work, and ${who.char} was delighted to see them waiting${erEn}.${boxEn}` : `${who.char} has just come home from work and ${names.join(' and ')} ${names.length > 1 ? 'were' : 'was'} overjoyed${giftEn}${erEn}.${boxEn} While ${who.char} was out, ${who.user} stayed home and looked after ${names.join(' and ')}${n ? ` (${n} thing${n > 1 ? 's' : ''} done)` : ''}` };
}
/** จำนวนครั้งที่ผู้เล่นดูแลน้องระหว่างที่เขาไปทำงาน ไว้โชว์บนการ์ดกลับบ้าน */
export const backView = (home, pets) => { const b = obj(obj(home?.work).back); if (!b.id) return null; return { ...b, n: pets.reduce((a, p) => a + (Array.isArray(p.diary) ? p.diary : []).filter(d => d.kind === 'act' && d.t >= b.from && d.t <= b.t).length, 0), hours: Math.max(1, Math.round((b.t - b.from) / HOUR)) }; };

// ---------- ข้าวกล่อง ฝากซื้อของ ค่าแรง ไปรับที่ทำงาน ----------
export const PAY = 3, PAY_OT = 10, BOX_PRICE = 12, TREAT_PRICE = 8;
/** ทำข้าวกล่องไว้ให้ ติดมือไปตอนออกไปทำงานครั้งหน้า (ทำตอนเขาออกไปแล้วไม่ได้) */
export function packBox(home, name, now = Date.now()) { if (away(home, now) || !name) return false; (home.work = obj(home.work)).box = { name: String(name).slice(0, 40), t: now }; return true; }
export const boxOf = (home) => { const b = obj(obj(home?.work).box); return b.name ? b : null; };
/** ฝากซื้อของตอนกลับบ้าน กะละหนึ่งอย่าง  item = { kind: 'wear' | 'decor' | 'treat', k, label, en, price, pid } */
export const errandOf = (home) => { const e = obj(obj(home?.work).errand); return e.kind ? e : null; };
export function errand(home, item, uid, now = Date.now()) {
    const s = away(home, now), w = home.work = obj(home.work); if (!s || errandOf(home) || !item?.label) return null;
    w.errand = { id: s.id, kind: item.kind, k: String(item.k || ''), label: String(item.label).slice(0, 40), en: String(item.en || 'something').slice(0, 80), price: Math.max(0, Math.round(item.price) || 0), pid: String(item.pid || '') };
    const mine = { id: uid(), t: now, by: 'u', text: `ฝากซื้อ${w.errand.label}ตอนกลับหน่อยนะ` }, re = { id: uid(), t: now + 1, by: 'c', text: pick(['ได้ เดี๋ยวแวะซื้อให้ตอนกลับ', 'โอเค จดไว้แล้ว เดี๋ยวหิ้วกลับไป', 'ได้เลย รอรับของที่บ้านนะ'], `errand:${s.id}`) };
    post(home, mine); post(home, re); return { mine, re };
}
/** พาน้องไปรับที่ทำงานได้เมื่อใกล้เลิกงาน (ผ่านไปแล้วอย่างน้อยเจ็ดในสิบของกะ) */
export const canPick = (home, now = Date.now()) => { const s = away(home, now); return !!s && now >= s.from + (s.plan - s.from) * .7; };
export function pickUp(home, now = Date.now()) { const s = canPick(home, now) ? away(home, now) : null; if (!s) return null; (home.work = obj(home.work)).cut = { id: s.id, t: now, pick: true }; return s; }

// ---------- กดใจ สติกเกอร์ เก็บ และลบข้อความ ----------
const msgOf = (home, id) => (Array.isArray(home?.phone) ? home.phone : []).find(m => m.id === id) || null;
/** กดใจหรือเลิกกดใจข้อความ */
export function love(home, id) { const m = msgOf(home, id); if (!m) return null; if (m.love) delete m.love; else m.love = 1; return m; }
const STK_RE = { happy: ['อารมณ์ดีอะไรขนาดนั้น', 'เห็นแล้วยิ้มตามเลย', 'ดีใจด้วยคน'], normal: ['มองแบบนี้จะเอาอะไร', 'ว่าไง', 'น่ารักดี ส่งมาอีก'], sad: ['งอนอะไรอีก มานี่มา', 'ใครทำให้งอน บอกมา', 'โอ๋ ๆ เดี๋ยวไปง้อ'], sleep: ['ง่วงก็ไปนอน', 'ง่วงแล้วเหรอ พักได้แล้ว', 'หาวตามเลย'] };
/** ส่งสติกเกอร์หน้าน้อง บางครั้งเขากดใจให้  canned = ตอบด้วยข้อความสำเร็จรูปทันที (ไม่อย่างนั้นรอให้โมเดลตอบเหมือนข้อความปกติ) */
export function sticker(home, pet, mood, stage, uid, now = Date.now(), canned = false) {
    if (!pet || !['normal', 'happy', 'sad', 'sleep'].includes(mood)) return null;
    const m = { id: uid(), t: now, by: 'u', text: '', stk: { pack: String(pet.pack || ''), species: String(pet.species || ''), color: Number(pet.color) || 0, stage: Number(stage) || 0, mood, name: String(pet.name || '').slice(0, 24) } };
    if (hash(`stk:${m.id}`) % 3) m.liked = 1; post(home, m); if (canned) post(home, { id: uid(), t: now + 1, by: 'c', text: pick(STK_RE[mood], `stkre:${m.id}`) }); return m;
}
/** ทำเครื่องหมายว่าเก็บข้อความนี้เป็นความทรงจำแล้ว คืนข้อความ (คืน null ถ้าเก็บไปแล้วหรือไม่มีข้อความ) */
export function keep(home, id) { const m = msgOf(home, id); if (!m || m.kept || !m.text) return null; m.kept = 1; return m; }
export function drop(home, id) { const l = Array.isArray(home?.phone) ? home.phone : [], n = l.length; home.phone = l.filter(m => m.id !== id); return home.phone.length < n; }

// ---------- กล้องดูน้อง (ตอนเราเป็นฝ่ายออกไปข้างนอก) ----------
export const CAM = [
    { th: '{c}นั่งอยู่ข้าง ๆ {p} คอยมองไม่ห่าง', en: '{c} is sitting right next to {p}, keeping an eye on it', mood: 'normal' },
    { th: '{p}หลับปุ๋ย {c}เดินผ่านเบา ๆ กลัวจะตื่น', en: '{p} is fast asleep and {c} tiptoes past so as not to wake it', mood: 'sleep' },
    { th: '{c}กำลังเตรียมอาหารให้{p}', en: '{c} is getting food ready for {p}', mood: 'happy' },
    { th: '{c}ชวน{p}เล่น {p}สนุกใหญ่', en: '{c} is playing with {p}, who is having a great time', mood: 'happy' },
    { th: '{p}มองไปทางประตู เหมือนรอคุณกลับมา', en: '{p} keeps looking toward the door, as if waiting for {u} to come home', mood: 'sad' },
    { th: '{c}ถ่ายรูป{p}เก็บไว้ คงจะส่งให้คุณดู', en: '{c} is taking a photo of {p}, probably to send to {u}', mood: 'normal' },
    { th: '{c}เช็ดตัวให้{p} หลังเล่นจนเลอะ', en: '{c} is wiping {p} clean after it got messy playing', mood: 'normal' },
];
/** ภาพจากกล้องตอนนี้ เปลี่ยนทุก 20 นาที  seed = เวลาที่เริ่มฝากเลี้ยง */
export function camNow(seed, pet, who, now = Date.now()) {
    const slot = Math.floor(now / (20 * MIN)), c = CAM[hash(`cam:${seed}:${slot}`) % CAM.length], v = { c: who.nick, p: pet.name };
    return { th: fill(c.th, v), en: fill(c.en, { c: who.char, p: pet.name, u: who.user }), mood: pet.asleep ? 'sleep' : c.mood, next: (slot + 1) * 20 * MIN };
}
