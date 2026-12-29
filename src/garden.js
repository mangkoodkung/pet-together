// สวนหลังบ้าน: ปลูก รดน้ำวันละครั้ง เก็บเป็นวัตถุดิบให้ครัวของน้องและข้าวกล่อง
// กติกาล้วน ไม่ import อะไร ข้อมูลอยู่ที่ home.garden = { plots: [แปลง | null], bag: { วัตถุดิบ: จำนวน }, nib: วันที่น้องแอบซนล่าสุด }
const pad = (n) => String(n).padStart(2, '0');
const dayOf = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
export const PLOTS = 4, SEED = 4, YIELD = 2, MAX_BAG = 20;
/** พืชที่ปลูกได้ ชื่อตรงกับวัตถุดิบในครัว  need = จำนวนวันที่ต้องรดน้ำ */
export const CROPS = { veg: { label: 'ผัก', need: 2, c: '#6CCB8A' }, fruit: { label: 'ผลไม้', need: 3, c: '#F2798F' }, rice: { label: 'ข้าว', need: 3, c: '#E6C35A' } };
export function gardenOf(home) {
    const g = obj(home?.garden), plots = Array.from({ length: PLOTS }, (_, i) => { const p = obj((Array.isArray(g.plots) ? g.plots : [])[i]); return Object.hasOwn(CROPS, p.k) ? { k: p.k, t: Number(p.t) || 0, w: typeof p.w === 'string' ? p.w : '', n: Math.max(0, Math.min(9, Math.round(Number(p.n) || 0))) } : null; });
    const bag = Object.fromEntries(Object.keys(CROPS).map(k => [k, Math.max(0, Math.min(MAX_BAG, Math.round(Number(obj(g.bag)[k]) || 0)))]));
    return { plots, bag, nib: typeof g.nib === 'string' ? g.nib : '' };
}
const put = (home, g) => { home.garden = g; return g; };
export const ready = (p) => !!p && p.n >= CROPS[p.k].need;
/** ระยะการโต 0 ถึง 3 (3 = เก็บได้) */
export const stageOf = (p) => (!p ? -1 : ready(p) ? 3 : p.n === 0 ? 0 : p.n * 2 >= CROPS[p.k].need ? 2 : 1);
export function plant(home, i, k, now = Date.now()) { const g = gardenOf(home); if (!(i >= 0 && i < PLOTS) || g.plots[i] || !Object.hasOwn(CROPS, k)) return false; g.plots[i] = { k, t: now, w: '', n: 0 }; put(home, g); return true; }
/** แปลงที่รดน้ำได้วันนี้ */
export const thirsty = (home, now = Date.now()) => gardenOf(home).plots.map((p, i) => (p && !ready(p) && p.w !== dayOf(now) ? i : -1)).filter(i => i >= 0);
/** รดน้ำทั้งสวน คืนจำนวนแปลงที่รด */
export function water(home, now = Date.now()) { const g = gardenOf(home), d = dayOf(now); let n = 0; for (const p of g.plots) if (p && !ready(p) && p.w !== d) { p.w = d; p.n++; n++; } if (n) put(home, g); return n; }
/** เก็บผลผลิตของแปลงที่โตแล้ว คืน { k, n } */
export function harvest(home, i) { const g = gardenOf(home), p = g.plots[i]; if (!ready(p)) return null; g.bag[p.k] = Math.min(MAX_BAG, g.bag[p.k] + YIELD); g.plots[i] = null; put(home, g); return { k: p.k, n: YIELD }; }
/** ใช้วัตถุดิบจากสวนทำอาหาร: แต่ละอย่างที่มีลดราคาครึ่งหนึ่ง  คืน { price, used } โดยยังไม่หักของ (commit = true จึงหัก) */
export function useBag(home, a, b, price, commit = false) {
    const g = gardenOf(home), used = []; for (const k of [a, b]) if (Object.hasOwn(g.bag, k) && g.bag[k] - used.filter(x => x === k).length > 0) used.push(k);
    if (commit && used.length) { for (const k of used) g.bag[k]--; put(home, g); }
    return { price: Math.max(0, Math.round(price * (2 - used.length) / 2)), used };
}
/**
 * น้องแอบเข้าไปซนในสวน วันละไม่เกินครั้ง ราวหนึ่งในหกวัน เฉพาะน้องที่เดินเล่นในบ้านได้ (canRoam)
 * คืน { i, k } ของแปลงที่โดน หรือ null
 */
export function nibble(home, petName, canRoam, now = Date.now()) {
    const g = gardenOf(home), d = dayOf(now); if (!canRoam || g.nib === d) return null;
    g.nib = d; const growing = g.plots.map((p, i) => (p && !ready(p) && p.n > 0 ? i : -1)).filter(i => i >= 0);
    if (!growing.length || hash(`nib:${d}:${petName}`) % 6) { put(home, g); return null; }
    const i = growing[hash(`nibp:${d}`) % growing.length]; g.plots[i].n--; put(home, g); return { i, k: g.plots[i].k };
}
