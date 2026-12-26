// ชื่อเรียกตัวละครแบบที่ใช้กันจริงในแชท แทนชื่อเต็มบนการ์ด
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const { space } = await import(`./game.js${V}`);

const TITLES = new Set(['mr', 'mrs', 'ms', 'miss', 'dr', 'prof', 'professor', 'sir', 'lady', 'lord', 'king', 'queen', 'prince', 'princess', 'captain', 'general', 'the', 'master', 'madam', 'detective', 'agent', 'นาย', 'นาง', 'นางสาว', 'คุณ', 'ดร']);
const latin = (s) => /[A-Za-zÀ-ɏ]/.test(s);
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const re = (w) => new RegExp(latin(w) ? `(?<![A-Za-zÀ-ɏ])${reEsc(w)}(?![A-Za-zÀ-ɏ])` : reEsc(w), 'g');
const count = (text, w) => (w ? (text.match(re(w)) || []).length : 0);
const clean = (s) => s.replace(/[^\p{L}\p{M}\p{N}\s'’.-]/gu, ' ').replace(/\s+/g, ' ').trim();

export function autoNick(name, { chat = [], card = '' } = {}) {
    const full = String(name || '').trim(), inside = [...full.matchAll(/[([（【](.+?)[)\]）】]/g)].map(m => clean(m[1]));
    const main = clean(full.replace(/[([（【].*?[)\]）】]/g, ' ').split(/\s[|/•~–—-]\s|[|/•,:]/)[0]) || clean(full) || full;
    const parts = main.split(' ').filter(w => !TITLES.has(w.toLowerCase().replace(/\./g, '')) && w.length > 1);
    const first = parts[0] || main;
    // ชื่อเล่นหรือชื่อไทยที่เขียนไว้ในการ์ด
    const said = [];
    for (const m of String(card).matchAll(/(ชื่อเล่น|nick\s?name|ชื่อ(?:ไทย|จริง|เต็ม)?|\bname)\s*["”*]*\s*[:：=(]+\s*["“'*]*([\p{L}\p{M}][\p{L}\p{M}'’-]{1,18})/giu)) said.push({ w: m[2], strong: /เล่น|nick/i.test(m[1]) });
    const text = chat.filter(m => m && !m.is_system && m.mes).slice(-80).map(m => String(m.mes).replace(/<[^>]+>/g, ' ')).join('\n').replace(re(full), ' ').replace(re(main), parts.length > 1 ? ' ' : '$&');
    const pool = [...parts.map((w, i) => ({ w, base: i ? 0 : .3 })), ...inside.filter(w => w && !w.includes(' ') && w.length <= 18).map(w => ({ w, base: 0 })), ...said.map(s => ({ w: s.w, base: s.strong ? .6 : 0 }))];
    let best = { w: first, s: .3 };
    for (const c of pool) { const s = count(text, c.w) + c.base; if (s > best.s) best = { w: c.w, s }; }
    return best.w.slice(0, 24);
}

/** เปลี่ยนชื่อเรียกในไดอารี่เก่าให้ตรงกัน ไม่แตะประโยคที่ใครพูดไว้ */
export function renameIn(pet, from, to) {
    if (!from || from === to) return;
    const r = re(from), thai = /^[\u0E00-\u0E7F]/.test(to);
    // ชื่อไทยเขียนติดกันได้ ชื่ออังกฤษต้องเว้นวรรค
    const tight = new RegExp(`(?<=[\\u0E00-\\u0E45\\u0E47-\\u0E7F]) ?${reEsc(to)} ?(?=[\\u0E00-\\u0E7F]|$)`, 'g');
    const fix = (s) => { const t = s.replace(r, to); return thai ? t.replace(tight, to) : space(t); };
    for (const d of pet.diary) { if (d.who === from) d.who = to; if (d.kind !== 'say') d.text = fix(d.text); }
    if (pet.line) { if (pet.line.who === from) pet.line.who = to; if (pet.line.kind === 'note') pet.line.text = fix(pet.line.text); }
}
