// เรื่องประจำของคนเลี้ยงสัตว์: หาหมอ สมุดสุขภาพ ส่วนสูง รอยเท้า ฝากเลี้ยง และรายการที่อยากทำด้วยกัน
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const G = await import(`./game.js${V}`);
const S = await import(`./season.js${V}`);
const { PACKS, isPack } = await import(`./pet-art.js${V}`);

const HOUR = 3600e3, DAY = 24 * HOUR;
const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : null);
const fill = (s, who, p) => s.replaceAll('{p}', p).replaceAll('{c}', who.nick).replaceAll('{u}', who.user), fillEn = (s, who, p) => s.replaceAll('{p}', p).replaceAll('{c}', who.char).replaceAll('{u}', who.user);

// ---------- สมุดสุขภาพ ----------
/** ck = วันที่ตรวจสุขภาพ  vac = เข็มที่ฉีดแล้ว (เวลา)  ill = วันที่ป่วย  size = วันที่วัด: [ซม., กก.]  paws = วัย: เวลาที่ปั๊มรอยเท้า */
export function health(pet) { const h = obj(pet.health) || (pet.health = {}); for (const k of ['ck', 'vac', 'ill', 'size', 'paws']) if (!obj(h[k])) h[k] = {}; return h; }
export const CHECK = { price: 40, gap: 30 * DAY, immune: 14 * DAY }, SHOT_PRICE = 30, SHOT_IMMUNE = 60 * DAY;
/** วัคซีน: เข็มแรกเมื่ออยู่ด้วยกันครบ 3 วัน เข็มสองครบ 21 วัน แล้วกระตุ้นทุกปี */
export function shots(pet, now = Date.now()) {
    const age = Math.floor((now - pet.adoptedAt) / DAY), got = health(pet).vac, list = [{ k: 's1', label: 'วัคซีนเข็มแรก', day: 3 }, { k: 's2', label: 'วัคซีนเข็มสอง', day: 21 }];
    for (let y = 1; y <= Math.floor(age / 365) + 1; y++) list.push({ k: `y${y}`, label: `วัคซีนประจำปี ปีที่ ${y}`, day: y * 365 });
    return list.map(s => ({ ...s, t: Number(got[s.k]) || 0, in: Math.max(0, s.day - age) }));
}
export const lastCheck = (pet) => Object.keys(health(pet).ck).filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort().pop() || '';
const checkAt = (pet) => { const k = lastCheck(pet); return k ? +new Date(`${k}T00:00`) : 0; };
export const immune = (pet, now = Date.now()) => Number(pet.immune) > now;
/** เหตุผลที่ยังพาไปตรวจไม่ได้ หรือ '' */
export function cantCheck(pet, now = Date.now()) {
    const wait = Math.ceil((checkAt(pet) + CHECK.gap - now) / DAY);
    return pet.asleep ? `${pet.name}หลับอยู่ รอตื่นก่อนนะ` : !pet.sick && wait > 0 ? `ตรวจไปแล้ว นัดครั้งต่อไปอีก ${wait} วัน` : pet.coins < CHECK.price ? 'เหรียญไม่พอ' : '';
}
export function checkup(pet, who, now = Date.now()) {
    if (cantCheck(pet, now)) return null; const was = !!pet.sick, m = measure(pet, now, true);
    pet.coins -= CHECK.price; health(pet).ck[dayKey(now)] = 1; pet.immune = Math.max(Number(pet.immune) || 0, now + CHECK.immune); if (was) pet.sick = null;
    pet.stats.fun = G.clamp(pet.stats.fun - 6); pet.bondUser = G.clamp(pet.bondUser + 3); pet.bondChar = G.clamp(pet.bondChar + 3); pet.xp += 6; pet.lastCare = now;
    const th = G.space(`${who.user}กับ${who.nick}พา${pet.name}ไปหาหมอ ${was ? 'หมอให้ยามา อาการดีขึ้นทันที' : 'หมอบอกว่าแข็งแรงดี'} ชั่งได้ ${m.kg} กก. สูง ${m.cm} ซม.`);
    G.log(pet, 'care', th, who.nick, now);
    return { th, en: `${who.user} and ${who.char} took ${pet.name} to the vet together; ${was ? 'the vet gave it medicine and it perked up straight away' : 'the vet said it is in good health'} (${m.kg} kg, ${m.cm} cm tall)`, cured: was, ...m };
}
export function cantShot(pet, k, now = Date.now()) {
    const s = shots(pet, now).find(x => x.k === k);
    return !s ? 'ไม่มีเข็มนี้' : s.t ? 'ฉีดแล้ว' : s.in > 0 ? `ถึงกำหนดอีก ${s.in} วัน` : pet.sick ? `${pet.name}ไม่สบาย หายก่อนค่อยฉีด` : pet.asleep ? `${pet.name}หลับอยู่ รอตื่นก่อนนะ` : pet.coins < SHOT_PRICE ? 'เหรียญไม่พอ' : '';
}
export function shot(pet, k, who, now = Date.now()) {
    if (cantShot(pet, k, now)) return null; const s = shots(pet, now).find(x => x.k === k);
    pet.coins -= SHOT_PRICE; health(pet).vac[k] = now; pet.immune = Math.max(Number(pet.immune) || 0, now + SHOT_IMMUNE);
    pet.stats.fun = G.clamp(pet.stats.fun - 10); pet.bondUser = G.clamp(pet.bondUser + 3); pet.bondChar = G.clamp(pet.bondChar + 4); pet.xp += 6; pet.lastCare = now;
    const th = G.space(`${who.user}กับ${who.nick}พา${pet.name}ไปฉีด${s.label} ร้องนิดเดียว ${who.nick}อุ้มไว้ตลอด`);
    G.log(pet, 'care', th, who.nick, now);
    return { th, en: `${who.user} and ${who.char} took ${pet.name} for its vaccination; it whimpered once while ${who.char} held it the whole time` };
}

// ---------- ส่วนสูงและน้ำหนัก ----------
/** [สูง ซม., หนัก กก.] ของแต่ละวัย */
const SIZE = { cat: [[14, .5], [22, 2.4], [26, 4.4]], dog: [[18, 1.2], [36, 7], [52, 14]], bunny: [[9, .3], [16, 1.1], [21, 2.1]], fox: [[16, .8], [30, 3], [40, 5.5]], dragon: [[24, 2], [58, 12], [105, 40]], slime: [[11, .5], [20, 2], [31, 5]] };
const hash = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
/** ขนาดตอนนี้ คิดจากวัยและความคืบหน้าในวัยนั้น ตัวเดียวกันได้ค่าเดิมเสมอ */
export function sizeOf(pet, now = Date.now()) {
    const T = (!pet.image && isPack(pet) && PACKS[pet.pack].size) || SIZE[pet.image ? 'cat' : pet.species] || SIZE.cat, st = G.stageOf(pet), nx = G.STAGES[st + 1], f = nx ? G.clamp((pet.xp - G.STAGES[st].xp) / (nx.xp - G.STAGES[st].xp), 0, 1) : Math.min(1, (now - pet.adoptedAt) / (200 * DAY));
    const a = T[st], b = T[st + 1] || [a[0] * 1.06, a[1] * 1.1], own = .95 + (hash(pet.id || pet.name) % 100) / 1000, cm = (a[0] + (b[0] - a[0]) * f) * own, kg = (a[1] + (b[1] - a[1]) * f) * own * (.94 + pet.stats.food / 800);
    return { cm: Math.round(cm * 10) / 10, kg: Math.round(kg * 100) / 100 };
}
export const marks = (pet) => Object.entries(health(pet).size).filter(([k, v]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && Array.isArray(v) && v[0] > 0 && v[0] < 500).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, v]) => ({ day: k, cm: Number(v[0]), kg: Number(v[1]) || 0 }));
/** ขีดวัดส่วนสูง วันละครั้ง เก็บ 24 ครั้งล่าสุด */
export function measure(pet, now = Date.now(), force = false) {
    const h = health(pet), k = dayKey(now), m = sizeOf(pet, now); if (h.size[k] && !force) return null;
    h.size[k] = [m.cm, m.kg]; for (const old of Object.keys(h.size).sort().slice(0, -24)) delete h.size[old];
    return m;
}
/** ปั๊มรอยเท้าของวัยนี้ ครั้งเดียวต่อวัย */
export function stamp(pet, now = Date.now()) { const h = health(pet), st = G.stageOf(pet); if (Number(h.paws[st]) > 0) return false; h.paws[st] = now; return true; }
export const paws = (pet) => [0, 1, 2].map(st => ({ st, t: Number(health(pet).paws[st]) || 0 }));

// ---------- ฝากเลี้ยง ----------
const MOMENTS = [
    { th: '{p}นั่งเฝ้าหน้าประตูอยู่พักใหญ่ กว่า{c}จะชวนไปเล่นได้', en: '{p} sat by the door waiting for {u} for a long while before {c} managed to distract it' },
    { th: '{p}หลับคาตัก{c}จน{c}ไม่กล้าลุก', en: "{p} fell asleep on {c}'s lap, and {c} did not dare get up" },
    { th: '{c}แอบให้ขนมเกินไปหนึ่งชิ้น', en: '{c} sneaked {p} one treat too many' },
    { th: '{p}ขโมยหมอนของ{u}ไปนอนกอด', en: "{p} stole {u}'s pillow and slept hugging it" },
    { th: '{c}ถ่ายรูป{p}ไว้เต็มเครื่อง', en: '{c} filled their phone with pictures of {p}' },
    { th: '{p}เดินตาม{c}ไปทุกห้อง แม้แต่ห้องน้ำ', en: '{p} followed {c} into every room, even the bathroom' },
];
export const sitting = (home) => (Number(obj(home?.sit)?.t) > 0 ? home.sit : null);
export function sitStart(home, now = Date.now()) { if (sitting(home)) return false; home.sit = { t: now }; home.sitlog = null; return true; }
/** กลับมาแล้ว: สรุปว่าระหว่างนั้นน้องทำอะไรบ้าง ไม่ถึงครึ่งชั่วโมงถือว่ายังไม่ได้ฝาก */
export function sitEnd(home, pets, who, now = Date.now(), rnd = Math.random) {
    const s = sitting(home); if (!s) return null; home.sit = null; const hours = Math.min(96, (now - s.t) / HOUR); if (hours < .5) return { short: true };
    const meals = Math.max(1, Math.round(hours / 6)), walks = hours >= 3 ? 1 + Math.floor(hours / 10) : 0, naps = Math.max(1, Math.round(hours / 5)), m = Math.floor(rnd() * MOMENTS.length) % MOMENTS.length, names = pets.map(p => p.name);
    for (const p of pets) { const st = p.stats; st.food = Math.max(st.food, 72); st.fun = Math.max(st.fun, 66); st.clean = Math.max(st.clean, 60); if (!p.asleep) st.energy = Math.max(st.energy, 60); p.bondChar = G.clamp(p.bondChar + Math.min(10, 2 + hours / 3)); p.lastCare = now; if (p.sick) p.sick.care = (p.sick.care || 0) + 1; }
    home.sitlog = { t: now, from: s.t, meals, walks, naps, m, pets: names.slice(0, 6) };
    const p = names.join(' กับ '), h = Math.max(1, Math.round(hours));
    G.log(pets[0], 'care', G.space(`${who.nick}ดูแล${p}ให้ ${h} ชั่วโมงตอน${who.user}ไม่อยู่ ${fill(MOMENTS[m].th, who, p)}`), who.nick, now);
    return { th: G.space(`${who.user}กลับมาแล้ว ${who.nick}ดูแล${p}ให้ ${h} ชั่วโมง ${fill(MOMENTS[m].th, who, p)}`), en: `${who.user} came back after leaving ${names.join(' and ')} with ${who.char} for about ${h} hour(s); ${fillEn(MOMENTS[m].en, who, names.join(' and '))}` };
}
/** บรรทัดของรายงาน ใช้แสดงผลและส่งให้โมเดลตอนขอให้เล่าเอง */
export function sitLines(home, who) {
    const l = obj(home?.sitlog); if (!l || !(l.t > 0)) return null; const p = (Array.isArray(l.pets) ? l.pets : []).map(x => String(x)).join(' กับ ') || 'น้อง', h = Math.max(1, Math.round((l.t - l.from) / HOUR)), M = MOMENTS[l.m] || MOMENTS[0];
    return { hours: h, rows: [`ป้อนข้าว ${Number(l.meals) || 1} มื้อ`, ...(l.walks > 0 ? [`พาเดินเล่น ${Number(l.walks)} รอบ`] : []), `นอนกลางวัน ${Number(l.naps) || 1} รอบ`], moment: G.space(fill(M.th, who, p)), en: `${who.char} looked after ${p} for about ${h} hour(s) while ${who.user} was away: ${Number(l.meals) || 1} meal(s), ${Number(l.walks) || 0} walk(s), ${Number(l.naps) || 1} nap(s). ${fillEn(M.en, who, p)}.`, text: typeof l.text === 'string' ? l.text : '' };
}

// ---------- สิ่งที่อยากทำด้วยกัน ----------
const mags = (h, pre) => (Array.isArray(h.magnets) ? h.magnets : []).filter(k => typeof k === 'string' && k.startsWith(pre));
const seasonsOf = (h) => new Set((h.photos || []).map(p => S.seasonOf(p.t))).size;
/** 20 ข้อ  n = ทำไปแล้วเท่าไร  of = ต้องทำเท่าไร */
export const GOALS = {
    sea: { label: 'พาน้องไปทะเลครั้งแรก', n: (h) => +mags(h, 'd:').includes('d:sea'), of: 1 },
    home: { label: 'เดตอยู่บ้านด้วยกัน', n: (h) => +mags(h, 'd:').includes('d:home'), of: 1 },
    groom: { label: 'พาน้องไปตัดขน', n: (h) => +mags(h, 'd:').includes('d:groom'), of: 1 },
    places5: { label: 'ไปเดตครบ 5 ที่', n: (h) => mags(h, 'd:').length, of: 5 },
    places12: { label: 'ไปเดตครบ 12 ที่', n: (h) => mags(h, 'd:').length, of: 12 },
    fest: { label: 'ฉลองเทศกาลด้วยกัน', n: (h) => mags(h, 'f:').length, of: 1 },
    fest4: { label: 'ฉลองครบ 4 เทศกาล', n: (h) => mags(h, 'f:').length, of: 4 },
    photos: { label: 'ถ่ายรูปครบ 20 ใบ', n: (h) => (h.photos || []).length, of: 20 },
    seasons: { label: 'มีรูปครบทั้งสามฤดู', n: (h) => seasonsOf(h), of: 3 },
    card: { label: 'ทำการ์ดอวยพรให้กัน', n: (h) => +(h.photos || []).some(p => typeof p.desc === 'string' && p.desc.startsWith('a greeting card')), of: 1 },
    notes: { label: 'แปะโน้ตถึงกันครบ 10 ใบ', n: (h) => (h.notes || []).length, of: 10 },
    am7: { label: 'อรุณสวัสดิ์ติดกัน 7 วัน', n: (h) => Number(h.routine?.am?.n) || 0, of: 7 },
    pm7: { label: 'ราตรีสวัสดิ์ติดกัน 7 วัน', n: (h) => Number(h.routine?.pm?.n) || 0, of: 7 },
    walks: { label: 'พาเดินเล่นครบ 10 ครั้ง', n: (h) => Number(h.walks) || 0, of: 10 },
    trick3: { label: 'สอนน้องเป็น 3 ท่า', n: (h, pets) => Math.max(0, ...pets.map(p => G.knows(p).length)), of: 3 },
    tricks: { label: 'สอนน้องเป็นครบทุกท่า', n: (h, pets) => Math.max(0, ...pets.map(p => G.knows(p).length)), of: Object.keys(G.TRICKS).length },
    vet: { label: 'พาไปตรวจสุขภาพ', n: (h, pets) => +pets.some(p => lastCheck(p)), of: 1 },
    shots: { label: 'ฉีดวัคซีนครบสองเข็มแรก', n: (h, pets) => Math.max(0, ...pets.map(p => ['s1', 's2'].filter(k => health(p).vac[k] > 0).length)), of: 2 },
    height: { label: 'ขีดวัดส่วนสูงครบ 5 ครั้ง', n: (h, pets) => Math.max(0, ...pets.map(p => marks(p).length)), of: 5 },
    grown: { label: 'เลี้ยงจนโตเต็มวัย', n: (h, pets) => +pets.some(p => G.stageOf(p) >= 2), of: 1 },
};
export const goalsDone = (home) => Object.keys(GOALS).filter(k => Number(obj(home?.goals)?.[k]) > 0);
/** จดข้อที่เพิ่งทำสำเร็จ คืนรายการข้อใหม่ ข้อที่สำเร็จแล้วไม่หายแม้ข้อมูลเก่าถูกลบ */
export function collectGoals(home, pets, now = Date.now()) {
    const g = obj(home.goals) || (home.goals = {}), fresh = [];
    for (const [k, o] of Object.entries(GOALS)) if (!(Number(g[k]) > 0) && o.n(home, pets) >= o.of) { g[k] = now; fresh.push(k); }
    return fresh;
}
export const goalView = (home, pets) => Object.entries(GOALS).map(([k, o]) => { const t = Number(obj(home.goals)?.[k]) || 0; return { k, label: o.label, t, n: t ? o.of : Math.min(o.of, o.n(home, pets)), of: o.of }; });
/** ตราติดปกสมุดที่ปลดล็อกจากรายการนี้: ครบ 10 ข้อได้เหรียญ ครบทุกข้อได้มงกุฎ */
export const BADGE_AT = { medal: 10, crown: Object.keys(GOALS).length };
export const badgeOpen = (home, k) => !Object.hasOwn(BADGE_AT, k) || goalsDone(home).length >= BADGE_AT[k];

/** บรรทัดสำหรับให้ตัวละครรู้ */
export function careLines(home, pets, who, now = Date.now()) {
    const out = [], s = sitting(home);
    if (s) out.push(`${who.user} has left ${pets.map(p => p.name).join(' and ')} in ${who.char}'s care since ${Math.max(1, Math.round((now - s.t) / HOUR))} hour(s) ago; ${who.char} is the one looking after ${pets.length > 1 ? 'them' : 'it'} right now.`);
    return out;
}
