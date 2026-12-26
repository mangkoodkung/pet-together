// ผลจากข้อความในแชท จดไว้ว่ามาจากข้อความไหน ปัดคำตอบ (swipe) หรือลบข้อความแล้วคืนค่าได้
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const G = await import(`./game.js${V}`);
const NUM = ['xp', 'bondUser', 'bondChar', 'coins'];
const snap = (p) => ({ ...Object.fromEntries(NUM.map(k => [k, p[k]])), ...p.stats, asleep: p.asleep, ids: new Set(p.diary.map(d => d.id)) });

export function record(pet, key, fn) {
    const a = snap(pet), out = fn(), b = snap(pet), d = {};
    for (const k of [...NUM, ...Object.keys(pet.stats)]) if (Math.abs(b[k] - a[k]) > .001) d[k] = b[k] - a[k];
    const logs = [...b.ids].filter(i => !a.ids.has(i));
    if (!Object.keys(d).length && !logs.length && a.asleep === b.asleep) return out;
    const t = (pet.trail ||= []).find(x => x.id === key);
    if (t) { for (const k in d) t.d[k] = (t.d[k] || 0) + d[k]; t.logs.push(...logs); } else pet.trail.push({ id: key, d, logs, ...(a.asleep !== b.asleep ? { asleep: a.asleep } : {}) });
    if (pet.trail.length > 8) pet.trail.splice(0, pet.trail.length - 8);
    return out;
}
export function revert(pet, key) {
    const i = (pet.trail || []).findIndex(x => x.id === key); if (i < 0) return false;
    const [t] = pet.trail.splice(i, 1);
    for (const [k, v] of Object.entries(t.d)) { if (k in pet.stats) pet.stats[k] = G.clamp(pet.stats[k] - v); else pet[k] = G.clamp(pet[k] - v, 0, k.startsWith('bond') ? 100 : 1e9); }
    if ('asleep' in t) pet.asleep = t.asleep;
    // ที่ปักหมุดไว้คือผู้เล่นตั้งใจเก็บ ไม่ลบ
    pet.diary = pet.diary.filter(d => d.pin || !t.logs.includes(d.id));
    return true;
}
