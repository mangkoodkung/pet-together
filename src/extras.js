// ของเสริม: แบ่งเวรเลี้ยงน้อง คำขอประจำวัน ความฝัน ตราความสำเร็จ ครัวของน้อง
// กติกาล้วน ๆ ไม่เรียกโมเดล ไม่แตะ DOM และไม่พึ่งไฟล์อื่น (game.js เป็นคนเรียก)
const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
/** วันจันทร์ของสัปดาห์นั้น */
export const weekKey = (t) => { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dayKey(+d); };
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const sum = (o) => Object.values(obj(o)).reduce((a, b) => a + (Number(b) || 0), 0);

// ---------- แบ่งเวร: นับว่าสัปดาห์นี้ใครดูแลน้องกี่ครั้ง (u = ผู้เล่น c = ตัวละคร)
export const CHORES = { feed: 'ป้อนข้าว', play: 'เล่น', walk: 'พาเดินเล่น', bath: 'อาบน้ำ', sleep: 'พาเข้านอน' };
/** คืนสรุปของสัปดาห์ก่อน { u, c } เมื่อเป็นการดูแลครั้งแรกของสัปดาห์ใหม่ ไม่งั้นคืน null */
export function choreAdd(pet, act, item, by, now = Date.now()) {
    const kind = act === 'play' ? (item === 'walk' ? 'walk' : 'play') : act; if (!Object.hasOwn(CHORES, kind)) return null;
    const wk = weekKey(now); let ch = pet.chores && typeof pet.chores === 'object' ? pet.chores : (pet.chores = { k: wk, u: {}, c: {} }), done = null;
    if (ch.k !== wk) { const had = sum(ch.u) + sum(ch.c) > 0; if (had) done = { u: sum(ch.u), c: sum(ch.c) }; pet.chores = ch = { k: wk, u: {}, c: {}, ...(had ? { prev: { k: ch.k, u: obj(ch.u), c: obj(ch.c) } } : ch.prev ? { prev: ch.prev } : {}) }; }
    ch.u = obj(ch.u); ch.c = obj(ch.c);
    for (const w of by === 'both' ? ['u', 'c'] : [by === 'char' ? 'c' : 'u']) ch[w][kind] = (Number(ch[w][kind]) || 0) + 1;
    return done;
}
export function choreView(pet, now = Date.now()) {
    const ch = pet.chores && pet.chores.k === weekKey(now) ? pet.chores : { u: {}, c: {} }, prev = pet.chores?.prev && pet.chores.k === weekKey(now) ? pet.chores.prev : pet.chores && pet.chores.k !== weekKey(now) ? pet.chores : null;
    return { rows: Object.entries(CHORES).map(([k, label]) => ({ k, label, u: Number(obj(ch.u)[k]) || 0, c: Number(obj(ch.c)[k]) || 0 })), u: sum(ch.u), c: sum(ch.c), prev: prev && sum(prev.u) + sum(prev.c) > 0 ? { u: sum(prev.u), c: sum(prev.c) } : null };
}
export const choreVerdict = (d, char) => (d.u === d.c ? 'เท่ากันพอดี' : d.u > d.c ? 'คุณดูแลมากกว่า' : `${char}ดูแลมากกว่า`);
export const choreLine = (d, name, char) => `สัปดาห์ที่ผ่านมา คุณดูแล${name} ${d.u} ครั้ง ${char} ${d.c} ครั้ง ${choreVerdict(d, char)}`;

// ---------- คำขอประจำวัน: วันละหนึ่งอย่าง เลือกจากรหัสน้องกับวันที่ จึงเหมือนกันทุกเครื่อง
export const WISH_COINS = 8;
export const WISHES = {
    fav: { th: 'อยากกินของโปรด', ok: (a) => a.act === 'feed' && a.loved },
    walk: { th: 'อยากออกไปเดินเล่น', ok: (a) => a.act === 'play' && a.item === 'walk' },
    ball: { th: 'อยากเล่นลูกบอล', ok: (a) => a.act === 'play' && a.item === 'ball' },
    hide: { th: 'อยากเล่นซ่อนแอบ', ok: (a) => a.act === 'play' && a.item === 'hide' },
    bath: { th: 'อยากอาบน้ำให้ตัวหอม', ok: (a) => a.act === 'bath' },
    tuck: { th: 'อยากให้พาเข้านอน', ok: (a) => a.act === 'sleep' },
    pat: { th: 'อยากให้ลูบหัว', ok: (a) => a.act === 'stroke' },
    charFeed: { th: 'อยากให้{c}เป็นคนป้อนข้าว', ok: (a) => a.act === 'feed' && a.by !== 'user' },
};
export function wishOf(pet, now = Date.now()) { const d = dayKey(now), keys = Object.keys(WISHES), k = keys[hash(`${pet.id}|${d}`) % keys.length]; return { k, d, th: WISHES[k].th, done: obj(pet.wish).d === d && pet.wish.done === true }; }
/** ถ้าการดูแลครั้งนี้ตรงกับคำขอของวันนี้ จดว่าทำแล้วและคืนคำขอนั้น */
export function wishCheck(pet, a, now = Date.now()) { const w = wishOf(pet, now); if (w.done || !WISHES[w.k].ok(a)) return null; pet.wish = { d: w.d, done: true }; pet.wishN = (Number(pet.wishN) || 0) + 1; return w; }

// ---------- ความฝัน: มาจากสิ่งที่ทำในวันนั้น
const DREAMS = [['เดินเล่น', 'ฝันว่าได้วิ่งในทุ่งหญ้ากว้างไม่มีที่สิ้นสุด'], ['ป้อน', 'ฝันถึงภูเขาขนมลูกโต'], ['อาบน้ำ', 'ฝันว่าลอยอยู่ในฟองสบู่ยักษ์'], ['ลูกบอล', 'ฝันว่าลูกบอลเด้งไปถึงดวงจันทร์'], ['ซ่อนแอบ', 'ฝันว่าซ่อนเก่งจนไม่มีใครหาเจอ'], ['สอนท่า', 'ฝันว่าได้โชว์ท่าใหม่แล้วทุกคนปรบมือ'], ['เดต', 'ฝันถึงที่ที่ไปเที่ยวด้วยกัน']];
const PLAIN = ['ฝันว่านอนอยู่บนเมฆนุ่ม ๆ', 'ฝันว่าตัวเองตัวใหญ่เท่าบ้าน', 'ฝันว่ามีปีกบินรอบห้อง', 'ฝันถึงทุกคนในบ้านนั่งล้อมวงกัน', 'ฝันว่าขนมตกลงมาจากฟ้า'];
export function dreamOf(pet, now = Date.now()) {
    const today = (Array.isArray(pet.diary) ? pet.diary : []).filter(d => d && d.t > now - 20 * 3600e3 && typeof d.text === 'string').map(d => d.text).join(' '), hit = DREAMS.filter(([k]) => today.includes(k)), h = hash(`${pet.id}|${dayKey(now)}`);
    const pal = Object.values(obj(pet.pals)).filter(v => v && v.n >= 3 && v.name).sort((a, b) => b.n - a.n)[0];
    return pal && h % 4 === 0 ? `ฝันว่าได้เล่นกับ${pal.name}ทั้งวัน` : hit.length ? hit[h % hit.length][1] : PLAIN[h % PLAIN.length];
}

// ---------- ครัวของน้อง: ผสมวัตถุดิบสองอย่างเป็นขนมหนึ่งสูตร
export const COOK_PRICE = 12;
export const INGR = { veg: ['ผัก', 'vegetables'], fruit: ['ผลไม้', 'fruit'], meat: ['เนื้อ', 'meat'], fish: ['ปลา', 'fish'], milk: ['นม', 'milk'], rice: ['ข้าว', 'rice'] };
export const RECIPES = { 'fruit+veg': 'สลัดผลไม้', 'meat+veg': 'สตูว์ผัก', 'fish+veg': 'ปลานึ่งผัก', 'milk+veg': 'ซุปครีมผัก', 'rice+veg': 'ข้าวผัดผัก', 'fruit+meat': 'เนื้ออบผลไม้', 'fish+fruit': 'ปลาซอสส้ม', 'fruit+milk': 'พุดดิ้งผลไม้', 'fruit+rice': 'ข้าวเหนียวผลไม้', 'fish+meat': 'ลูกชิ้นรวม', 'meat+milk': 'เนื้อตุ๋นนม', 'meat+rice': 'ข้าวหน้าเนื้อ', 'fish+milk': 'ซุปปลาครีม', 'fish+rice': 'ข้าวต้มปลา', 'milk+rice': 'ข้าวตุ๋นนม' };
const LIKES = { berry: ['fruit', 'veg'], meat: ['meat'], fish: ['fish'], cake: ['milk', 'fruit'] };
export const recipeKey = (a, b) => [a, b].sort().join('+');
export const cooked = (pet) => Object.keys(obj(pet.cook)).filter(k => Object.hasOwn(RECIPES, k) && Number(pet.cook[k]) > 0);
/** คืน { key, name, burnt, loved, first, fx } ตัวละครทำมีโอกาสไหม้หนึ่งในสี่ */
export function cook(pet, a, b, { by = 'user', fav = '', rnd = Math.random } = {}) {
    if (a === b || !Object.hasOwn(INGR, a) || !Object.hasOwn(INGR, b)) return null;
    const key = recipeKey(a, b), burnt = by === 'char' && rnd() < 0.25, loved = !burnt && (LIKES[fav] || []).some(x => x === a || x === b), book = pet.cook && typeof pet.cook === 'object' ? pet.cook : (pet.cook = {}), first = !burnt && !(Number(book[key]) > 0);
    if (!burnt) book[key] = (Number(book[key]) || 0) + 1;
    return { key, name: RECIPES[key], burnt, loved, first, fx: burnt ? { food: 8, fun: 12 } : { food: 30, fun: loved ? 20 : 8 } };
}

// ---------- ตราความสำเร็จ: คิดจากสิ่งที่มีอยู่ ไม่ต้องเก็บเพิ่ม  x = { days, stage, tricks, allTricks, dex, ill, sick }
export function badges(pet, x) {
    const pals = Object.values(obj(pet.pals)).some(v => v && v.n >= 3), w = Number(pet.wishN) || 0, r = cooked(pet).length;
    return [['d7', 'อยู่ด้วยกัน 7 วัน', x.days >= 7], ['d30', 'อยู่ด้วยกัน 1 เดือน', x.days >= 30], ['d100', 'อยู่ด้วยกัน 100 วัน', x.days >= 100], ['d365', 'อยู่ด้วยกัน 1 ปี', x.days >= 365],
        ['grow', 'โตเต็มวัย', x.stage >= 2], ['t3', 'ทำท่าเป็น 3 ท่า', x.tricks >= 3], ['tall', 'ทำท่าเป็นครบทุกท่า', x.tricks >= x.allTricks], ['pal', 'มีเพื่อนซี้', pals],
        ['w7', 'ทำตามคำขอ 7 ครั้ง', w >= 7], ['w30', 'ทำตามคำขอ 30 ครั้ง', w >= 30], ['well', 'ดูแลจนหายป่วย', x.ill > 0 && !x.sick], ['share', 'แบ่งเวรกันครบสัปดาห์', !!choreView(pet).prev || !!obj(pet.chores).prev],
        ['cook5', 'ทำขนมได้ 5 สูตร', r >= 5], ['cook15', 'ทำขนมครบทุกสูตร', r >= Object.keys(RECIPES).length], ['dex5', 'เลี้ยงมาแล้ว 5 ชนิด', x.dex >= 5], ['dex20', 'เลี้ยงมาแล้ว 20 ชนิด', x.dex >= 20],
    ].map(([k, label, on]) => ({ k, label, on: !!on }));
}
