// บ้านของเรา: โน้ต กิจวัตร วันสำคัญ เดต และของแต่งบ้าน  เป็นกติกาล้วน ๆ ไม่แตะหน้าจอและไม่เรียกโมเดล
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const G = await import(`./game.js${V}`);
const S = await import(`./season.js${V}`);
const HOUR = 3600e3, DAY = 86400e3;

export const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
export const blankHome = (since = Date.now()) => ({ since, visit: 0, mail: null, noteDay: '', notes: [], photos: [], routine: {}, days: [], done: [], party: '', owned: [], decor: {}, dates: [], date: null, framed: '', faces: {}, ask: null, guest: null, visits: [], nest: null, bdays: {}, journal: [], firsts: {}, recap: {}, magnets: [], wall: null, ribbons: [], goals: {}, walks: 0, themes: {} });
/** พาบ้านตามน้องไปอยู่ที่ใหม่ เรื่องที่ค้างอยู่ตอนนี้ไม่ตามไป */
export const moved = (home) => ({ ...JSON.parse(JSON.stringify(home)), date: null, mail: null, ask: null, guest: null, nest: null });
const pad = (n) => String(n).padStart(2, '0');
/** วันของบ้าน เริ่มนับตีห้า คนนอนดึกยังนับเป็นคืนเดิม */
export const dayKey = (now = Date.now(), shift = 5) => { const d = new Date(now - shift * HOUR); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const midnight = (t) => { const d = new Date(t); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
export const daysSince = (t, now = Date.now()) => Math.round((midnight(now) - midnight(t)) / DAY);
const fill = (s, v) => s.replaceAll('{u}', v.u).replaceAll('{c}', v.c).replaceAll('{p}', v.p);
const th = (s, who, p) => G.space(fill(s, { u: who.user, c: who.nick, p }));
const en = (s, who, p) => fill(s, { u: who.user, c: who.char, p });
export const andTh = (a) => (a.length > 1 ? `${a.slice(0, -1).join(' ')}กับ${a.at(-1)}` : a[0] || '');
export const andEn = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0] || '');

// ---------- โน้ตแปะตู้เย็น ----------
export const AWAY = 4 * HOUR, MAX_NOTES = 40;
/** กลับมาหลังหายไปนาน ตัวละครทิ้งโน้ตไว้ วันละใบ ตัวข้อความเขียนตอนกดเปิด */
export function arrive(home, now = Date.now()) {
    const gap = now - (home.visit || home.since), old = home.visit; let left = false;
    if (gap >= AWAY && home.noteDay !== dayKey(now) && !home.mail) { home.mail = { t: now, h: Math.min(720, Math.round(gap / HOUR)) }; home.noteDay = dayKey(now); left = true; }
    if (left || now - old > 0.5 * HOUR) { home.visit = now; return { left, saved: true }; }
    return { left, saved: false };
}
export function addNote(home, by, who, text, now = Date.now()) {
    const n = { id: uid(), t: now, by, who, text: String(text).trim().slice(0, 600) };
    home.notes = [...home.notes, n].slice(-MAX_NOTES); return n;
}

// ---------- กิจวัตร ----------
export const ROUTINES = {
    am: { label: 'อรุณสวัสดิ์', ask: 'เช้านี้ปลุกน้องยังไงดี', picks: {
        curtain: { label: 'เปิดม่านรับแดด', fx: { fun: 10, energy: 8 }, th: '{u}กับ{c}เปิดม่านให้แดดเช้าปลุก{p}', en: '{u} and {c} opened the curtains together and let the morning light wake {p}' },
        cuddle: { label: 'ขอกอดอีกห้านาที', fx: { energy: 16, fun: 6 }, th: '{u}กับ{c}นอนกอด{p}ต่ออีกห้านาที แล้วเลยเป็นครึ่งชั่วโมง', en: '{u} and {c} stayed in bed cuddling {p} for "five more minutes" that turned into half an hour' },
        breakfast: { label: 'ทำมื้อเช้าด้วยกัน', fx: { food: 34, fun: 4 }, th: '{u}กับ{c}ทำมื้อเช้าด้วยกัน มี{p}นั่งรออยู่ข้างเตา', en: '{u} and {c} made breakfast together while {p} waited eagerly by the stove' },
    } },
    pm: { label: 'ราตรีสวัสดิ์', ask: 'คืนนี้กล่อมน้องยังไงดี', picks: {
        story: { label: 'อ่านนิทานให้ฟัง', fx: { fun: 14 }, th: '{u}กับ{c}ผลัดกันอ่านนิทานจน{p}หลับ', en: '{u} and {c} took turns reading a bedtime story until {p} fell asleep' },
        hum: { label: 'ฮัมเพลงกล่อม', fx: { fun: 8, energy: 8 }, th: '{c}ฮัมเพลงเบา ๆ {u}ลูบหลัง{p}จนหลับ', en: '{c} hummed softly while {u} stroked {p} until it fell asleep' },
        hold: { label: 'นอนกอดกันเฉย ๆ', fx: { energy: 12 }, th: '{u}กับ{c}นอนกอดกันเงียบ ๆ มี{p}ขดอยู่ตรงกลาง', en: '{u} and {c} lay quietly in each other\'s arms with {p} curled up between them' },
    } },
};
const WALK = { ask: 'วันนี้เดินไปทางไหนดี', picks: {
    park: { label: 'รอบสวนใกล้บ้าน', fx: { fun: 16, energy: -6, clean: -4 }, th: '{u}กับ{c}พา{p}เดินรอบสวนใกล้บ้าน', en: '{u} and {c} walked {p} around the park near home' },
    street: { label: 'ไปร้านสะดวกซื้อ', fx: { fun: 12, food: 8, energy: -5 }, th: '{u}กับ{c}พา{p}เดินไปร้านสะดวกซื้อ ได้ขนมกลับมาคนละถุง', en: '{u} and {c} walked {p} to the corner shop and came back with a snack each' },
    river: { label: 'เลียบคลอง', fx: { fun: 18, energy: -8, clean: -5 }, th: '{u}กับ{c}จูง{p}เดินเลียบคลอง', en: '{u} and {c} walked {p} along the canal' },
} };
ROUTINES.wam = { label: 'เดินเล่นเช้า', ...WALK }; ROUTINES.wpm = { label: 'เดินเล่นเย็น', ...WALK };
/** ของที่เจอระหว่างเดินเล่น */
export const FINDS = [
    { th: 'เจอเหรียญตกอยู่ข้างทาง', en: 'they found a few coins on the pavement', coins: 4 }, { th: '{p}คาบกิ่งไม้กลับบ้านมาด้วย', en: '{p} insisted on carrying a stick all the way home' },
    { th: 'แมวจรตัวหนึ่งเดินตามมาครึ่งทาง', en: 'a stray cat followed them halfway home' }, { th: '{p}ได้ทักทายน้องหมาข้างบ้าน', en: "{p} said hello to the neighbour's dog", fun: 6 },
    { th: '{c}เด็ดดอกไม้ข้างทางมาให้', en: '{c} picked a roadside flower for {u}', bond: 2 }, { th: 'ฝนปรอยลงมานิดหนึ่ง เลยวิ่งกลับบ้านด้วยกัน', en: 'a light drizzle started and they ran home together', fun: 4 }, { th: 'เดินจับมือกันทั้งทาง', en: 'they held hands the whole way', bond: 3 },
];
/** ช่วงเวลาที่พาเดินเล่นได้ เช้า 5 ถึง 11 โมง เย็น 4 โมงถึง 3 ทุ่ม */
export const walkNow = (d = new Date()) => (d.getHours() >= 5 && d.getHours() < 11 ? 'wam' : d.getHours() >= 16 && d.getHours() < 21 ? 'wpm' : '');
export const phase = (d = new Date()) => (d.getHours() >= 4 && d.getHours() < 12 ? 'am' : d.getHours() >= 18 || d.getHours() < 4 ? 'pm' : '');
export const routineDone = (home, k, now = Date.now()) => home.routine[k]?.day === dayKey(now);
export const streak = (home, k, now = Date.now()) => { const r = home.routine[k]; return r && (r.day === dayKey(now) || r.day === dayKey(now - DAY)) ? r.n : 0; };
export function doRoutine(home, pets, k, pick, who, now = Date.now(), rnd = Math.random) {
    const R = ROUTINES[k], o = R && Object.hasOwn(R.picks, pick) && R.picks[pick]; if (!o || routineDone(home, k, now)) return null;
    const n = streak(home, k, now) + 1, coins = 5 + Math.min(n, 7), names = pets.map(p => p.name);
    home.routine[k] = { day: dayKey(now), n, pick };
    for (const p of pets) {
        for (const [s, v] of Object.entries(o.fx)) p.stats[s] = G.clamp(p.stats[s] + v);
        p.asleep = k === 'pm'; p.bondUser = G.clamp(p.bondUser + 3); p.bondChar = G.clamp(p.bondChar + 3); p.xp += 4; p.lastCare = now;
        G.log(p, 'act', th(o.th, who, andTh(names)), who.nick, now);
    }
    pets[0].coins += coins;
    if (k === 'wam' || k === 'wpm') { // เดินเล่น: เจออะไรระหว่างทางหนึ่งอย่าง
        const f = FINDS[Math.floor(rnd() * FINDS.length) % FINDS.length]; home.walks = (Number(home.walks) || 0) + 1; pets[0].coins += f.coins || 0;
        for (const p of pets) { p.asleep = false; if (f.fun) p.stats.fun = G.clamp(p.stats.fun + f.fun); if (f.bond) { p.bondUser = G.clamp(p.bondUser + f.bond); p.bondChar = G.clamp(p.bondChar + f.bond); } }
        return { th: `${th(o.th, who, andTh(names))} ${th(f.th, who, andTh(names))}`, en: `${en(o.en, who, andEn(names))}; ${en(f.en, who, andEn(names))}`, coins: coins + (f.coins || 0), n };
    }
    return { th: th(o.th, who, andTh(names)), en: en(o.en, who, andEn(names)), coins, n };
}
/** ห้องหรี่ไฟเมื่อพาเข้านอนด้วยกันคืนนี้ */
export const tucked = (home, pet, now = Date.now()) => !!pet?.asleep && routineDone(home, 'pm', now);

// ---------- วันสำคัญ ----------
export const markName = (d) => (d === 7 ? '1 สัปดาห์' : d === 30 ? '1 เดือน' : d % 365 === 0 ? `${d / 365} ปี` : `${d} วัน`);
const markEn = (d) => (d === 7 ? 'one week' : d === 30 ? 'one month' : d % 365 === 0 ? `${d / 365} year${d > 365 ? 's' : ''}` : `${d} days`);
const COINS = { 7: 25, 30: 60, 100: 120 };
const marksUpTo = (n) => [7, 30, 100, ...Array.from({ length: Math.max(1, Math.ceil(n / 365) + 1) }, (_, i) => (i + 1) * 365)];
export const MARK_GIFTS = ['garland', 'heartlamp', 'balloons', 'photowall'];
const parseDay = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
/** ปีนี้ตรงกับวันไหน (29 ก.พ. ในปีที่ไม่มี จะเป็น 1 มี.ค.) */
const inYear = (d, y) => new Date(y, d.getMonth(), d.getDate());
/** วันที่ฉลองได้ตอนนี้ ผ่านมาแล้วไม่กี่วันก็ยังฉลองย้อนหลังได้ */
export function celebrations(home, pets, now = Date.now(), who = null) {
    const out = [];
    for (const p of pets) {
        const n = daysSince(p.adoptedAt, now), m = marksUpTo(n).filter(x => x <= n).pop(); if (!m || n - m > (m === 7 ? 6 : 13)) continue;
        const key = `${p.id}:${m}`; if (!home.done.includes(key)) out.push({ key, th: G.space(`เลี้ยง${p.name}มาครบ ${markName(m)}`), en: `it has been ${markEn(m)} since ${p.name} came home`, coins: COINS[m] || 200 });
    }
    const today = new Date(now);
    // เทศกาล: ห้องแต่งรอไว้ก่อนได้ แต่ฉลองได้เมื่อถึงวันจริง (wait = อีกกี่วัน)
    for (const f of S.lives(now)) if (!home.done.includes(f.key)) out.push({ key: f.key, fest: f.id, wait: f.open ? 0 : -f.off, th: f.open ? S.FESTS[f.id].th : `${S.FESTS[f.id].label} อีก ${-f.off} วัน`, en: `it is ${S.FESTS[f.id].en}`, coins: S.FESTS[f.id].coins || 60 });
    for (const [k, md] of Object.entries(bdaysOf(home))) {
        const b = S.bdayLate(md, now), p = pets.find(x => x.id === k); if (!b || b.late > 2 || (k !== 'me' && k !== 'them' && !p)) continue;
        const key = `bday:${k}:${b.year}`; if (home.done.includes(key)) continue;
        out.push({ key, bday: k, th: G.space(k === 'me' ? 'วันเกิดของคุณ' : `วันเกิดของ${k === 'them' ? who?.nick || 'แฟน' : p.name}`), en: `it is ${k === 'me' ? who?.user || 'the user' : k === 'them' ? who?.char || 'the partner' : p.name}'s birthday${b.late ? ` (${b.late} day(s) ago, not celebrated yet)` : ' today'}`, coins: 100 });
    }
    for (const d of home.days) {
        const at = parseDay(d.date); if (!at || at > today) continue;
        const this_ = inYear(at, today.getFullYear()), late = daysSince(this_, now), key = `${d.id}:${today.getFullYear()}`;
        if (late < 0 || late > 2 || home.done.includes(key)) continue;
        const y = today.getFullYear() - at.getFullYear();
        out.push({ key, th: y ? `${d.name} ครบ ${y} ปี` : d.name, en: `today is "${d.name}"${y ? `, ${y} year${y > 1 ? 's' : ''} on` : ''}, a day the two of them celebrate`, coins: 100 });
    }
    return out;
}
export function celebrate(home, pet, key, who, pets, now = Date.now()) {
    const c = celebrations(home, pets, now, who).find(x => x.key === key); if (!c || c.wait) return null;
    if (c.fest) return festive(home, pet, c, who, pets, now);
    if (c.bday) return birthday(home, pet, c, who, pets, now);
    home.done = [...home.done, key].slice(-200); home.party = dayKey(now, 0); pet.coins += c.coins;
    const gift = MARK_GIFTS.find(g => !home.owned.includes(g)) || ''; if (gift) home.owned.push(gift);
    G.log(pet, 'grow', `ฉลองด้วยกันกับ${who.nick} ${c.th}`, '', now);
    return { ...c, gift, th: G.space(`${who.user}กับ${who.nick}ฉลองวันสำคัญด้วยกัน ${c.th}`), en: `${who.user} and ${who.char} are celebrating at home: ${c.en}` };
}
/** วันเกิด: ของเรา (me) ของตัวละคร (them) หรือรหัสของน้อง  วันเกิดของเราเก็บที่เดียวใช้ทุกบ้าน */
export const bdaysOf = (home) => ({ ...(home.bdays || {}), ...(S.cfg.bday ? { me: S.cfg.bday } : {}) });
function birthday(home, pet, c, who, pets, now) {
    const k = c.bday, star = pets.find(p => p.id === k), others = pets.filter(p => p !== star).map(p => p.name), all = pets.map(p => p.name);
    home.done = [...home.done, c.key].slice(-200); home.party = dayKey(now, 0); pet.coins += c.coins;
    for (const p of pets) { p.stats.fun = G.clamp(p.stats.fun + 20); p.bondUser = G.clamp(p.bondUser + 3); p.bondChar = G.clamp(p.bondChar + 3); p.xp += 6; p.asleep = false; }
    let cake = ''; if (star) { star.stats.food = G.clamp(star.stats.food + 25); if (!star.owned.includes('party')) star.owned.push('party'); if (!star.image && !star.wear.head) star.wear.head = 'party'; if (!home.owned.includes('petcake')) { home.owned.push('petcake'); cake = 'petcake'; } }
    const o = k === 'me' ? { th: '{c}พา{p}มาเซอร์ไพรส์วันเกิด{u} มีเค้กกับเทียนหนึ่งเล่ม', en: '{c} and {p} surprised {u} with a birthday cake and a single candle' }
        : k === 'them' ? { th: '{u}พา{p}มาเซอร์ไพรส์วันเกิด{c} มีเค้กกับเทียนหนึ่งเล่ม', en: '{u} and {p} surprised {c} with a birthday cake and a single candle' }
        : { th: `{u}กับ{c}ร้องเพลงวันเกิดให้${star.name} แล้วยกเค้กชิ้นเล็กมาให้${others.length ? ' {p}นั่งรอส่วนแบ่ง' : ''}`, en: `{u} and {c} sang happy birthday to ${star.name} and gave it a small cake of its own${others.length ? ' while {p} waited for a share' : ''}` };
    const names = star ? others : all, t = th(o.th, who, andTh(names)), d = G.log(star || pet, 'act', t, who.nick, now); d.pin = true; d.mark = 'bday';
    return { ...c, gift: cake, th: t, en: en(o.en, who, andEn(names)) };
}
/** ฉลองเทศกาล ได้ของแต่งบ้านกับของใส่ของเทศกาลนั้น */
function festive(home, pet, c, who, pets, now) {
    const F = S.FESTS[c.fest], names = pets.map(p => p.name), gift = home.owned.includes(F.gift) ? '' : F.gift;
    home.done = [...home.done, c.key].slice(-200); collectThemes(home, now); pet.coins += c.coins; if (gift) home.owned.push(gift);
    let wear = ''; if (F.wear) for (const p of pets) if (!p.owned.includes(F.wear)) { p.owned.push(F.wear); if (p === pet && !p.image) wear = F.wear; }
    for (const p of pets) { p.stats.fun = G.clamp(p.stats.fun + 20); p.bondUser = G.clamp(p.bondUser + 3); p.bondChar = G.clamp(p.bondChar + 3); p.xp += 6; }
    const t = th(F.did, who, andTh(names)), d = G.log(pet, 'act', t, who.nick, now); d.pin = true; d.mark = 'fest'; (home.firsts ||= {}).fest ||= { t: now, text: `${F.label} ${t}`.slice(0, 200) };
    return { ...c, gift, wear, th: t, en: en(F.doing, who, andEn(names)) };
}
export const partyOn = (home, now = Date.now()) => !!home.party && home.party === dayKey(now, 0);
/** นับถอยหลังวันถัดไปที่ใกล้ที่สุดก่อน */
export function upcoming(home, pets, now = Date.now(), who = null) {
    const out = pets.map(p => { const n = daysSince(p.adoptedAt, now), m = marksUpTo(n).find(x => x > n); return { in: m - n, th: `${p.name} ครบ ${markName(m)}` }; }), t = new Date(now);
    for (const d of home.days) { const at = parseDay(d.date); if (!at) continue; let next = at > t ? at : inYear(at, t.getFullYear()); if (daysSince(next, now) >= 0) next = inYear(at, t.getFullYear() + 1); out.push({ in: -daysSince(next, now), th: d.name }); }
    for (const [k, md] of Object.entries(bdaysOf(home))) { const n = S.bdayIn(md, now), p = pets.find(x => x.id === k); if (n && (p || k === 'me' || k === 'them')) out.push({ in: n, th: k === 'me' ? 'วันเกิดของคุณ' : `วันเกิดของ${k === 'them' ? who?.nick || 'แฟน' : p.name}` }); }
    return out.sort((a, b) => a.in - b.in);
}
export const elapsed = (d, now = Date.now()) => { const at = parseDay(d.date); return at ? daysSince(at, now) : 0; };

// ---------- ออกเดต ----------
const B = (text, a, b) => ({ text, a, b }), P = (label, t, e, fx) => ({ label, th: t, en: e, fx });
export const PLACES = {
    picnic: { label: 'ปิกนิกในสวน', price: 20, gift: 'basket', en: 'the park for a picnic', beats: [
        B('ปูผ้าเสร็จ {p}ก็มานอนทับตรงกลางพอดี', P('นั่งเบียดกันที่ขอบผ้า', 'นั่งเบียดกันที่ขอบผ้าเพราะ{p}ยึดตรงกลาง', '{p} claimed the middle of the blanket, so they squeezed together on its edge', { bondUser: 2, bondChar: 2 }), P('อุ้ม{p}มานั่งตัก', 'อุ้ม{p}มานั่งตัก', '{u} lifted {p} onto their lap', { bondUser: 4 })),
        B('{c}ป้อนแซนด์วิชให้คำหนึ่ง {p}มองตามตาไม่กะพริบ', P('แบ่งให้{p}ด้วย', 'แบ่งแซนด์วิชให้{p}', 'they shared a sandwich with {p}', { food: 16 }), P('รีบกินก่อนโดนแย่ง', 'รีบกินแซนด์วิชจน{c}หัวเราะ', '{u} wolfed the sandwich down before {p} could steal it, which made {c} laugh', { fun: 12 }))] },
    cafe: { label: 'คาเฟ่ริมหน้าต่าง', price: 25, gift: 'mugs', en: 'a small pet-friendly café', beats: [
        B('ที่นั่งริมหน้าต่างว่างอยู่ตัวเดียว เป็นโซฟาเล็กสำหรับสองคน', P('นั่งด้วยกัน', 'นั่งโซฟาเล็กริมหน้าต่างด้วยกัน', 'they shared the tiny two-seat sofa by the window', { bondUser: 2, bondChar: 2 }), P('ให้{p}นั่งคั่นกลาง', 'ให้{p}นั่งคั่นกลาง', 'they let {p} sit between them', { fun: 12 })),
        B('ลาเต้มาเสิร์ฟเป็นรูปหน้า{p}', P('ถ่ายรูปก่อนดื่ม', 'ถ่ายรูปลาเต้หน้า{p}อยู่นาน', 'the latte art looked exactly like {p}, so they took far too many pictures of it', { fun: 10 }), P('แลกแก้วกันชิม', 'แลกแก้วกันชิม', '{u} and {c} swapped cups to taste each other\'s drink', { bondChar: 4 }))] },
    sea: { label: 'ทะเลตอนเย็น', price: 30, gift: 'shell', en: 'the beach at sunset', beats: [
        B('คลื่นซัดมาแตะเท้า {p}วิ่งหนีแล้ววิ่งกลับไปท้าใหม่', P('วิ่งเล่นด้วยกัน', 'วิ่งหนีคลื่นกับ{p}จนเปียก', 'they ran from the waves with {p} until all of them were soaked', { fun: 18, clean: -12 }), P('จับมือเดินดู', 'จับมือกันเดินดู{p}เล่นน้ำ', 'they walked hand in hand and watched {p} play in the surf', { bondUser: 3, bondChar: 3 })),
        B('พระอาทิตย์กำลังจะตก {c}หยุดเดินแล้วหันมามอง', P('ซบไหล่ดูจนมืด', 'ซบไหล่กันดูพระอาทิตย์ตกจนมืด', 'they leaned on each other and watched the sunset until dark', { bondChar: 4 }), P('เขียนชื่อสามคนบนทราย', 'เขียนชื่อสามคนไว้บนทราย', 'they wrote all three names in the sand', { bondUser: 4 }))] },
    stars: { label: 'เนินดูดาว', price: 30, gift: 'starjar', en: 'a hill under the stars', beats: [
        B('อากาศเย็นกว่าที่คิด มีผ้าห่มผืนเดียว', P('ห่มด้วยกันสามคน', 'ห่มผ้าผืนเดียวกันสามคน', 'all three of them huddled under a single blanket', { bondUser: 3, bondChar: 3 }), P('ให้{p}ห่มไปเลย', 'ยกผ้าห่มให้{p} แล้วกอดกันแทน', 'they gave the blanket to {p} and held each other for warmth instead', { bondChar: 4 })),
        B('ดาวตกพอดี {p}หันมองตามไป', P('หลับตาอธิษฐาน', 'อธิษฐานกับดาวตก แต่ไม่ยอมบอกกัน', 'they each made a wish on a shooting star and refused to say what it was', { fun: 12 }), P('ถามว่า{c}ขออะไร', 'ถาม{c}ว่าขออะไรกับดาวตก', '{u} asked what {c} had wished for on the shooting star', { bondChar: 4 }))] },
    market: { label: 'ตลาดนัดกลางคืน', price: 35, gift: 'bear', en: 'a night market', beats: [
        B('ซุ้มยิงเป้ามีตุ๊กตาตัวใหญ่ {p}นั่งจ้องไม่ยอมไปไหน', P('ให้{c}ลองยิง', '{c}ยิงเป้าจนได้ตุ๊กตามา', '{c} won a plush toy at the shooting gallery', { bondChar: 4, fun: 8 }), P('ผลัดกันยิงแข่ง', 'ผลัดกันยิงเป้าแข่งกันจนได้ตุ๊กตา', 'they competed at the shooting gallery until one of them won a plush toy', { fun: 16 })),
        B('คนเริ่มแน่น', P('จับมือไว้', 'จับมือกันเดินฝ่าคนออกมา', 'they held hands so they would not lose each other in the crowd', { bondUser: 3, bondChar: 3 }), P('อุ้ม{p}ขึ้นบ่า', 'ให้{p}ขึ้นบ่าเดินฝ่าคนออกมา', '{p} rode on a shoulder above the crowd', { fun: 14 }))] },
    snow: { label: 'บ้านไม้กลางหิมะ', price: 45, gift: 'snowglobe', en: 'a wooden cabin in the snow', beats: [
        B('{p}เห็นหิมะแล้วพุ่งลงไปทั้งตัว เหลือแต่ปลายหูโผล่', P('กระโดดตามลงไป', 'กระโดดลงกองหิมะตาม{p}', '{u} jumped into the snowdrift after {p}', { fun: 18, clean: -4 }), P('ปั้นตุ๊กตาหิมะสามตัว', 'ปั้นตุ๊กตาหิมะสามตัวเรียงกัน', 'they built three snowmen side by side, one for each of them', { bondUser: 3, bondChar: 3 })),
        B('กลับเข้ามานั่งหน้าเตาผิง มือเย็นเฉียบ', P('ให้{c}กุมมือไว้', '{c}กุมมือไว้ให้อุ่นหน้าเตาผิง', '{c} warmed {u}\'s cold hands by the fireplace', { bondChar: 5 }), P('กอด{p}ให้อุ่น', 'กอด{p}หน้าเตาผิงจนหลับไปทั้งสามคน', 'all three fell asleep in a pile by the fireplace', { bondUser: 3, energy: 10 }))] },
};
/** ที่เที่ยวเฉพาะเทศกาล เปิดเมื่อถึงช่วงนั้น ไม่มีของที่ระลึก */
Object.assign(PLACES, {
    pier: { label: 'ท่าน้ำลอยกระทง', price: 30, fest: ['krathong'], en: 'a riverside pier on Loy Krathong night', beats: [
        B('กระทงใบเดียว เทียนเล่มเดียว {p}ดมดอกไม้บนกระทงไม่หยุด', P('อธิษฐานพร้อมกัน', 'จับกระทงคนละข้างแล้วอธิษฐานพร้อมกัน', '{u} and {c} held the krathong together and made a wish at the same time', { bondUser: 3, bondChar: 3 }), P('ให้{p}ช่วยดันลงน้ำ', 'ให้{p}เอาจมูกดันกระทงลงน้ำ', 'they let {p} nudge the krathong into the water with its nose', { fun: 14 })),
        B('กระทงลอยไปติดกับของอีกคู่หนึ่ง {c}หัวเราะ', P('บอกว่าเป็นลางดี', 'บอก{c}ว่ากระทงลอยคู่กันเป็นลางดี', '{u} told {c} that two krathongs drifting side by side is a good omen', { bondChar: 4 }), P('นั่งดูแสงเทียนจนลับตา', 'นั่งเบียดกันดูแสงเทียนลอยไปจนลับตา', 'they sat close and watched the candlelight drift out of sight', { bondUser: 2, bondChar: 2, energy: 6 }))] },
    fair: { label: 'งานวัด', price: 30, fest: ['newyear', 'cny', 'krathong'], en: 'a temple fair at night', beats: [
        B('ชิงช้าสวรรค์เปิดไฟสว่าง คิวไม่ยาว', P('ขึ้นด้วยกัน', 'ขึ้นชิงช้าสวรรค์ด้วยกัน {p}เกาะกระจกมองลงไปข้างล่าง', 'they rode the Ferris wheel together while {p} pressed its face to the glass', { fun: 14, bondChar: 2 }), P('ยืนดูจากข้างล่าง', 'ยืนกินสายไหมดูชิงช้าสวรรค์จากข้างล่าง', 'they shared cotton candy and watched the Ferris wheel from below', { food: 10, fun: 8 })),
        B('ซุ้มปาลูกโป่งมีของรางวัลเป็นตุ๊กตาหน้าเหมือน{p}', P('ปาเอง', 'ปาลูกโป่งจนได้ตุ๊กตาหน้าเหมือน{p}', '{u} popped enough balloons to win a doll that looked just like {p}', { fun: 12, bondUser: 3 }), P('ให้{c}ปาให้', 'เชียร์{c}ปาลูกโป่งจนได้ตุ๊กตามา', '{u} cheered while {c} won a doll at the balloon darts stall', { bondChar: 5 }))] },
    splash: { label: 'ถนนเล่นน้ำ', price: 25, fest: ['songkran'], en: 'a street full of Songkran water fights', beats: [
        B('เดินเข้าไปได้สามก้าวก็โดนสาดทั้งถัง {p}สะบัดขนใส่อีกรอบ', P('สาดกลับ', 'สาดน้ำกลับจนเปียกกันทั้งถนน', 'they fought back until the whole street was soaked', { fun: 18, clean: 8 }), P('หลบหลัง{c}', 'หลบหลัง{c} แต่ก็เปียกอยู่ดี', '{u} hid behind {c} and got soaked anyway', { bondChar: 4, fun: 8 })),
        B('มีคนยื่นแป้งดินสอพองมาให้', P('ปะแก้ม{c}เบา ๆ', 'ปะแป้งที่แก้ม{c}เบา ๆ', "{u} gently dabbed scented powder on {c}'s cheeks", { bondChar: 4 }), P('ปะจมูก{p}', 'ปะแป้งที่ปลายจมูก{p}จนจาม', "they dabbed powder on the tip of {p}'s nose until it sneezed", { fun: 12 }))] },
    dinner: { label: 'ดินเนอร์ใต้แสงเทียน', price: 45, fest: ['valentine', 'whiteday', 'xmas'], en: 'a candlelit dinner for two, with the pet under the table', beats: [
        B('โต๊ะริมหน้าต่าง เทียนหนึ่งเล่ม {p}นั่งอยู่ใต้โต๊ะ', P('ป้อนคำแรกให้{c}', 'ป้อนของหวานคำแรกให้{c}', '{u} fed {c} the first bite of dessert', { bondChar: 5 }), P('แอบส่งขนมให้{p}', 'แอบส่งขนมใต้โต๊ะให้{p}', '{u} sneaked a treat to {p} under the table', { food: 12, bondUser: 3 })),
        B('เพลงช้าดังขึ้น {c}วางช้อนลง', P('ลุกไปเต้นด้วยกัน', 'เต้นรำช้า ๆ ข้างโต๊ะ มี{p}เดินวนรอบเท้า', 'they slow-danced beside the table with {p} circling their feet', { bondUser: 3, bondChar: 3 }), P('จับมือกันบนโต๊ะ', 'จับมือกันบนโต๊ะจนเทียนเกือบหมดเล่ม', 'they held hands across the table until the candle burned low', { bondChar: 4 }))] },
    haunted: { label: 'บ้านผีสิง', price: 30, fest: ['halloween'], en: 'a haunted house attraction', beats: [
        B('ประตูเปิดเองดังเอี๊ยด {p}ขนตั้งทั้งตัว', P('จับมือ{c}แน่น', 'จับมือ{c}แน่นแล้วเดินเข้าไป', "{u} gripped {c}'s hand tightly and walked in", { bondChar: 4 }), P('อุ้ม{p}ไว้', 'อุ้ม{p}ไว้แนบอกแล้วเดินเข้าไป', '{u} carried {p} close and walked in', { bondUser: 4 })),
        B('ผีผ้าขาวโผล่มาจากตู้', P('กรี๊ดแล้วกอด{c}', 'กรี๊ดแล้วกอด{c}ไว้ทั้งตัว', '{u} screamed and clung to {c}', { bondChar: 5, fun: 6 }), P('หัวเราะใส่ผี', 'หัวเราะจนผีหลุดขำ ส่วน{p}ไล่งับชายผ้า', '{u} laughed so hard that the ghost broke character, while {p} chased the hem of its sheet', { fun: 16 }))] },
});
/** ที่เที่ยวแบบคนเลี้ยงสัตว์  cozy = ไม่ใช้เหรียญไม่ใช้พลัง ไปได้แม้น้องไม่สบาย  rain = เปิดเฉพาะวันฝนตก  after = ผลพิเศษตอนจบ */
Object.assign(PLACES, {
    petcafe: { label: 'คาเฟ่สัตว์เลี้ยง', price: 30, gift: 'treatjar', en: 'a pet café where animals get their own menu', beats: [
        B('เมนูมีหน้าสำหรับน้องโดยเฉพาะ {p}เอาเท้าแตะรูปพุดดิ้งไม่ยอมปล่อย', P('สั่งพุดดิ้งให้{p}', 'สั่งพุดดิ้งสำหรับน้องให้{p}หนึ่งถ้วย', 'they ordered {p} a pudding from the pet menu', { food: 20, fun: 8 }), P('สั่งมาแบ่งกันสามคน', 'สั่งจานใหญ่มาแบ่งกันสามคน', 'they ordered one big plate and shared it three ways', { food: 12, bondUser: 2, bondChar: 2 })),
        B('โต๊ะข้าง ๆ มีน้องอีกตัวเดินมาดม{p}', P('ปล่อยให้ทักทายกัน', 'ปล่อยให้{p}ทักทายเพื่อนใหม่โต๊ะข้าง ๆ', '{p} made a new friend at the next table', { fun: 16 }), P('อุ้ม{p}ขึ้นมานั่งตัก', 'อุ้ม{p}ขึ้นมานั่งตัก {c}หัวเราะว่าหวงจัง', '{u} scooped {p} onto their lap and {c} teased them for being possessive', { bondUser: 4, bondChar: 2 }))] },
    park: { label: 'สวนวิ่งเล่น', price: 15, gift: 'frisbee', en: 'an off-leash park', beats: [
        B('ปลดสายจูงปุ๊บ {p}วิ่งวนเป็นวงกลมสามรอบ', P('วิ่งตามไปด้วย', 'วิ่งไล่{p}จนหอบทั้งคู่', '{u} chased {p} around the field until both were out of breath', { fun: 18, energy: -6 }), P('ยืนดูกับ{c}', 'ยืนเกี่ยวแขน{c}ดู{p}วิ่งเล่น', '{u} stood arm in arm with {c}, watching {p} run', { bondChar: 4, fun: 8 })),
        B('{c}หยิบจานร่อนออกมาจากกระเป๋า', P('โยนให้{p}รับ', 'โยนจานร่อนให้{p}กระโดดรับกลางอากาศ', '{p} caught the frisbee in mid-air', { fun: 16, bondUser: 3 }), P('โยนให้{c}แทน', 'โยนจานร่อนใส่{c} แล้ว{p}วิ่งแย่งไปก่อน', '{u} threw the frisbee to {c}, but {p} stole it first', { fun: 12, bondChar: 3 }))] },
    groom: { label: 'ร้านอาบน้ำตัดขน', price: 40, gift: 'brush', after: 'groom', en: 'the grooming salon', beats: [
        B('{p}เห็นอ่างน้ำแล้วเกาะขา{c}ไม่ปล่อย', P('ลูบหลังปลอบ', 'ลูบหลังปลอบ{p}จนยอมลงอ่าง', '{u} soothed {p} until it agreed to get in the tub', { bondUser: 4 }), P('ให้{c}อุ้มส่งช่าง', 'ให้{c}อุ้ม{p}ส่งให้ช่าง', '{c} carried {p} over to the groomer', { bondChar: 4 })),
        B('นั่งรอด้วยกันหน้ากระจก เห็น{p}โดนเป่าขนจนฟู', P('แอบถ่ายคลิป', 'แอบถ่ายคลิป{p}ตอนขนฟูเป็นก้อนเมฆ', '{u} secretly filmed {p} puffed up like a cloud under the dryer', { fun: 10 }), P('เลือกโบว์ให้ด้วยกัน', 'เลือกโบว์ให้{p}ด้วยกันกับ{c}อยู่นาน', '{u} and {c} spent a long time choosing a bow for {p}', { bondUser: 2, bondChar: 3 }))] },
    petshop: { label: 'ร้านขายของสัตว์เลี้ยง', price: 10, gift: 'toybox', after: 'coupon', en: 'a pet supply shop', beats: [
        B('{p}เดินนำไปที่ชั้นขนมทันที', P('ให้เลือกเองหนึ่งถุง', 'ให้{p}เลือกขนมเองหนึ่งถุง', 'they let {p} pick one bag of treats by itself', { food: 14, fun: 8 }), P('พาไปชั้นของเล่นแทน', 'พา{p}ไปลองของเล่นทีละชิ้น', 'they tried every squeaky toy on the shelf with {p}', { fun: 16 })),
        B('{c}ถือปลอกคอสองเส้นมาถามว่าเส้นไหนเหมาะกว่า', P('ชี้เส้นที่{c}ชอบ', 'เลือกปลอกคอเส้นที่{c}ชอบ', '{u} chose the collar {c} liked best', { bondChar: 4 }), P('ลองใส่ให้{p}ทั้งสองเส้น', 'ลองปลอกคอให้{p}ทีละเส้นจนพนักงานยิ้ม', 'they tried both collars on {p} until the clerk smiled', { fun: 10, bondUser: 2 }))] },
    camp: { label: 'แคมป์ริมทะเลสาบ', price: 45, gift: 'tent', en: 'a campsite by a lake', beats: [
        B('กางเต็นท์เสร็จ {p}เข้าไปนอนเป็นคนแรก', P('มุดตามเข้าไป', 'มุดเข้าเต็นท์ไปนอนเบียดกับ{p}', 'they crawled into the tent and squeezed in beside {p}', { bondUser: 3, energy: 6 }), P('ก่อกองไฟกับ{c}', 'ช่วย{c}ก่อกองไฟจนติด', '{u} helped {c} get the campfire going', { bondChar: 4 })),
        B('ดึกแล้ว ไฟเหลือแต่ถ่านแดง ๆ {p}หลับอยู่ตรงกลาง', P('ย่างมาร์ชเมลโลว์อีกไม้', 'ย่างมาร์ชเมลโลว์ไม้สุดท้ายแบ่งกันคนละครึ่ง', 'they toasted one last marshmallow and split it in half', { fun: 10, bondChar: 3 }), P('นอนฟังเสียงน้ำ', 'นอนฟังเสียงน้ำในทะเลสาบ มี{p}ขดอยู่ระหว่างสองคน', 'they lay listening to the lake with {p} curled up between them', { bondUser: 3, bondChar: 3 }))] },
    bookcafe: { label: 'ร้านหนังสือวันฝนตก', price: 20, gift: 'books', rain: true, en: 'a bookshop café on a rainy day', beats: [
        B('ฝนตกหนักข้างนอก ในร้านมีแต่กลิ่นกาแฟกับกระดาษ', P('นั่งอ่านเล่มเดียวกัน', 'นั่งอ่านหนังสือเล่มเดียวกันกับ{c}', '{u} and {c} read the same book shoulder to shoulder', { bondChar: 5 }), P('ให้{p}เลือกหนังสือ', 'ให้{p}เอาจมูกแตะเลือกหนังสือให้', 'they let {p} choose a book by booping it with its nose', { fun: 12, bondUser: 2 })),
        B('{p}หลับอยู่บนตัก โกโก้ร้อนยังเหลือครึ่งแก้ว', P('ไม่ขยับจนฝนหยุด', 'นั่งนิ่งให้{p}หลับจนฝนหยุด', "{u} did not move an inch until the rain stopped, so {p} could sleep", { bondUser: 4, energy: 8 }), P('ป้อนโกโก้ให้{c}', 'ป้อนโกโก้ให้{c}เพราะมือไม่ว่าง', '{c} had to be fed cocoa because {p} had taken over both laps', { bondChar: 4 }))] },
    farm: { label: 'ไร่ดอกไม้กับสตรอว์เบอร์รี', price: 35, gift: 'flowerpot', en: 'a flower and strawberry farm', beats: [
        B('ทางเดินกลางไร่ยาวสุดตา {p}จามเพราะเกสรดอกไม้', P('เด็ดดอกไม้ทัดหู{c}', 'เด็ดดอกไม้ทัดหูให้{c}', "{u} tucked a flower behind {c}'s ear", { bondChar: 5 }), P('ทำมงกุฎให้{p}', 'ร้อยมงกุฎดอกไม้ให้{p}', 'they wove {p} a flower crown', { fun: 12, bondUser: 3 })),
        B('ได้ตะกร้ามาคนละใบ เก็บได้เท่าไหร่กินได้เท่านั้น', P('แข่งกันเก็บ', 'แข่งกันเก็บสตรอว์เบอร์รี {p}แอบกินจากตะกร้า', 'they raced to fill their baskets while {p} ate straight out of them', { food: 14, fun: 10 }), P('ป้อนลูกที่แดงที่สุดให้กัน', 'ป้อนลูกที่แดงที่สุดให้กัน', 'they fed each other the reddest strawberry they could find', { bondUser: 3, bondChar: 3 }))] },
    expo: { label: 'งานแฟร์สัตว์เลี้ยง', price: 35, gift: 'trophy', after: 'ribbon', en: 'a pet fair with a little contest', beats: [
        B('มีเวทีประกวดน้อง รับสมัครถึงบ่ายสอง', P('ลงชื่อ{p}เลย', 'ลงชื่อ{p}ประกวดทันที', 'they signed {p} up for the contest right away', { fun: 10, bondUser: 3 }), P('ให้{c}ตัดสินใจ', 'ให้{c}ตัดสินใจ แล้ว{c}ก็ลงชื่อให้', '{c} decided {p} was obviously going to win and signed it up', { bondChar: 4 })),
        B('ถึงคิว{p}ขึ้นเวที กรรมการสามคนจ้องอยู่', P('เชียร์เสียงดัง', 'ตะโกนเชียร์{p}จนคนหันมามอง', '{u} cheered so loudly for {p} that people turned to look', { fun: 14 }), P('จับมือ{c}ลุ้น', 'จับมือ{c}ลุ้นจนมือชื้น', '{u} squeezed {c}\'s hand through the whole judging', { bondChar: 5 }))] },
    aquarium: { label: 'พิพิธภัณฑ์สัตว์น้ำ', price: 40, gift: 'fishbowl', en: 'an aquarium', beats: [
        B('อุโมงค์กระจกมีปลากระเบนว่ายข้ามหัว {p}ตาโต', P('อุ้ม{p}ให้ดูใกล้ ๆ', 'อุ้ม{p}ขึ้นดูปลากระเบนใกล้ ๆ', '{u} lifted {p} up to watch a ray glide overhead', { fun: 16, bondUser: 3 }), P('ยืนดูเงียบ ๆ กับ{c}', 'ยืนดูแสงน้ำสีฟ้ากับ{c}เงียบ ๆ', '{u} and {c} stood quietly in the blue light of the tunnel', { bondChar: 5 })),
        B('ตู้แมงกะพรุนเปลี่ยนสีได้ {p}เอาเท้าแตะกระจกตาม', P('ถ่ายรูปเงาสามคน', 'ถ่ายรูปเงาสามคนหน้าตู้แมงกะพรุน', 'they took a silhouette photo of the three of them in front of the jellyfish', { fun: 10, bondUser: 2, bondChar: 2 }), P('ซื้อตุ๊กตาปลาให้{p}', 'ซื้อตุ๊กตาปลาให้{p}คาบกลับบ้าน', 'they bought {p} a plush fish to carry home', { fun: 14 }))] },
    home: { label: 'เดตอยู่บ้าน', price: 0, gift: 'popcorn', cozy: true, en: 'a cosy date at home', beats: [
        B('วันนี้ไม่ออกไปไหน เหลือแค่เลือกว่าจะทำอะไร', P('ดูหนังบนโซฟา', 'ดูหนังบนโซฟาใต้ผ้าห่มผืนเดียว มี{p}นอนทับขา', 'they watched a film on the sofa under one blanket with {p} sprawled across their legs', { bondUser: 3, bondChar: 3, energy: 6 }), P('ทำอาหารด้วยกัน', 'ทำอาหารด้วยกัน {p}นั่งรอของตกอยู่ข้างเตา', 'they cooked together while {p} waited by the stove for anything to fall', { food: 16, bondChar: 3 })),
        B('{p}หลับไปแล้ว บ้านเงียบจนได้ยินเสียงนาฬิกา', P('ซบไหล่{c}ต่ออีกหน่อย', 'ซบไหล่{c}ต่ออีกหน่อยโดยไม่พูดอะไร', "{u} rested on {c}'s shoulder a while longer without saying anything", { bondChar: 5 }), P('ห่มผ้าให้{p}', 'ห่มผ้าให้{p}แล้วปิดไฟด้วยกัน', 'they tucked a blanket over {p} and turned off the lights together', { bondUser: 4, energy: 8 }))] },
});
/** วันฝนตก: หน้าฝนตามอากาศของวันนั้น ฤดูอื่นมีบ้างประปราย */
export const rainyDay = (now = Date.now()) => { const d = new Date(now), n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); return S.weather(now) === 'rain' || Math.abs(Math.sin(n * 78.233) * 12543.21) % 1 < .22; };
export const RANKS = { gold: { label: 'ริบบิ้นทอง ชนะเลิศ', en: 'first prize, a gold ribbon' }, silver: { label: 'ริบบิ้นเงิน รองชนะเลิศ', en: 'second prize, a silver ribbon' }, joy: { label: 'ริบบิ้นขวัญใจกรรมการ', en: "the judges' favourite ribbon" } };
/** ที่นี้ไปได้ตอนนี้ไหม */
export const placeOpen = (k, now = Date.now()) => { const P0 = Object.hasOwn(PLACES, k) ? PLACES[k] : null, f = P0?.fest; return !!P0 && (!P0.rain || rainyDay(now)) && (!f || S.opens(now).some(x => f.includes(x.id))); }; // ธีมที่เลือกค้างไว้เป็นแค่หน้าตาห้อง ไม่เปิดที่เที่ยวของเทศกาล
export const DATE_ENERGY = 12;
export const cantDate = (pet, k, free = false) => (PLACES[k]?.cozy ? (pet.asleep ? `${pet.name}หลับอยู่ รอตื่นก่อนนะ` : '') : pet.asleep ? `${pet.name}หลับอยู่ รอตื่นก่อนนะ` : pet.sick ? `${pet.name}ไม่สบาย พักก่อนดีกว่า` : pet.stats.energy < 15 ? `${pet.name}หมดแรงแล้ว ให้นอนก่อนนะ` : !free && PLACES[k].price > pet.coins ? 'เหรียญไม่พอ คุยในแชทเพื่อเก็บเหรียญเพิ่ม' : '');
/** by = 'char' เมื่อตัวละครเป็นคนชวน เขาเลี้ยงเอง */
export function startDate(home, pets, k, now = Date.now(), by = '') {
    if (by !== 'char') pets[0].coins -= PLACES[k].price; for (const p of pets) { p.stats.energy = G.clamp(p.stats.energy - (PLACES[k].cozy ? 0 : DATE_ENERGY), 4); p.stats.fun = G.clamp(p.stats.fun + 15); p.lastCare = now; }
    home.date = { id: uid(), place: k, step: 0, picks: '', ...(by ? { by } : {}) };
}
export function beatView(home, names, who) {
    const d = home.date, b = PLACES[d.place]?.beats[d.step]; if (!b) return null; const p = andTh(names);
    return { text: th(b.text, who, p), a: th(b.a.label, who, p), b: th(b.b.label, who, p) };
}
export function pickBeat(home, pets, which, who, now = Date.now()) {
    const d = home.date, o = PLACES[d?.place]?.beats[d.step]?.[which]; if (!o) return null;
    for (const p of pets) for (const [k, v] of Object.entries(o.fx)) { if (k in p.stats) p.stats[k] = G.clamp(p.stats[k] + v, 4); else p[k] = G.clamp(p[k] + v); }
    d.picks += which; d.step++;
    const said = th(o.th, who, andTh(pets.map(p => p.name)));
    if (d.step < PLACES[d.place].beats.length) return { said };
    // จบเดต: ของที่ระลึกได้ครั้งแรกของแต่ละที่
    const names = pets.map(p => p.name), L = PLACES[d.place], picks = L.beats.map((b, i) => b[d.picks[i]] || b.a), gift = !L.gift || home.owned.includes(L.gift) ? '' : L.gift;
    if (gift) home.owned.push(gift);
    for (const p of pets) p.xp += 8;
    // ผลพิเศษของบางที่: ตัดขน คูปอง ริบบิ้นประกวด
    const extra = {}, tail = { th: '', en: '' };
    if (L.after === 'groom') { for (const p of pets) { p.stats.clean = 100; p.groomed = now + 3 * DAY; if (!p.owned.includes('ribbon')) { p.owned.push('ribbon'); if (!p.image && !p.wear.head) { p.wear.head = 'ribbon'; extra.wear = 'ribbon'; } } } tail.th = ` ${andTh(pets.map(p => p.name))}ออกมาขนฟูหอม ติดโบว์มาด้วย`; tail.en = `; ${andEn(pets.map(p => p.name))} came out fluffy, sweet-smelling and wearing a little bow`; }
    if (L.after === 'coupon') { home.coupon = 1; extra.coupon = true; }
    if (L.after === 'ribbon') { const p = pets[0], score = p.bondUser + p.bondChar + G.knows(p).length * 12 + (p.groomed > now ? 15 : 0) + p.stats.clean / 5, rank = score >= 190 ? 'gold' : score >= 130 ? 'silver' : 'joy'; home.ribbons = [...(Array.isArray(home.ribbons) ? home.ribbons : []), { id: uid(), t: now, pet: p.name, rank }].slice(-12); extra.rank = rank; if (rank === 'gold' && !p.owned.includes('medal')) p.owned.push('medal'); tail.th = ` ${p.name}ได้${RANKS[rank].label}`; tail.en = `; ${p.name} won ${RANKS[rank].en}`; }
    const asked = d.by === 'char', t = G.space(`${asked ? `${who.nick}ชวน${who.user}ไป${L.label} พา${andTh(names)}ไปด้วย` : `${who.user}กับ${who.nick}พา${andTh(names)}ไป${L.label}ด้วยกัน`} ${picks.map(o2 => th(o2.th, who, andTh(names))).join(' แล้ว')}`), e = `${asked ? `${who.char} asked ${who.user} out, and they went` : `${who.user} and ${who.char} went on a date`} to ${L.en} with ${andEn(names)}; ${picks.map(o2 => en(o2.en, who, andEn(names))).join('; then ')}`;
    G.log(pets[0], 'act', `${asked ? `${who.nick}ชวนไป${L.label}` : `ไป${L.label}กับ${who.nick}`} ${picks.map(o2 => th(o2.th, who, andTh(names))).join(' แล้ว')}`, who.nick, now).pin = true;
    home.dates = [...home.dates, { id: d.id, t: now, place: d.place }].slice(-60);
    return { said: said + tail.th, end: true, gift, ...extra, th: t + tail.th, en: e + tail.en };
}

// ---------- ของแต่งบ้าน ----------
/** wall = แขวนผนัง, from = ได้จากไหน (ซื้อไม่ได้) */
export const DECOR = {
    rug: { label: 'พรมกลม', price: 30, en: 'a round rug' }, sofa: { label: 'โซฟาสองที่นั่ง', price: 70, en: 'a two-seat sofa' }, lamp: { label: 'โคมตั้งพื้น', price: 35, en: 'a floor lamp' },
    table: { label: 'โต๊ะน้ำชา', price: 40, en: 'a tea table' }, shelf: { label: 'ชั้นหนังสือ', price: 55, en: 'a bookshelf' }, beanbag: { label: 'เบาะเม็ดโฟม', price: 40, en: 'a beanbag' },
    plant: { label: 'ต้นไม้ใหญ่', price: 25, en: 'a big potted plant' }, tower: { label: 'คอนโดน้อง', price: 50, en: 'a pet tower' }, fire: { label: 'เตาผิง', price: 90, en: 'a fireplace' },
    frame: { label: 'กรอบรูปเรา', price: 20, wall: true, en: 'a framed photo of the family' }, lights: { label: 'ไฟหยดน้ำ', price: 30, wall: true, en: 'string lights' }, clock: { label: 'นาฬิกาแมว', price: 25, wall: true, en: 'a cat-shaped clock' }, moon: { label: 'โคมพระจันทร์', price: 35, wall: true, en: 'a moon lamp' }, curtain: { label: 'ม่านลูกไม้', price: 45, wall: true, en: 'lace curtains' },
    basket: { label: 'ตะกร้าปิกนิก', from: 'ปิกนิกในสวน', en: 'a picnic basket from a date' }, mugs: { label: 'แก้วคู่', from: 'คาเฟ่', en: 'a pair of matching mugs from a café date' }, shell: { label: 'เปลือกหอย', from: 'ทะเล', en: 'a seashell from the beach' }, starjar: { label: 'โหลดาว', from: 'เนินดูดาว', en: 'a jar of stars from a stargazing date' }, bear: { label: 'ตุ๊กตาจากซุ้มยิงเป้า', from: 'ตลาดนัด', en: 'a plush toy won at the night market' }, snowglobe: { label: 'ลูกแก้วหิมะ', from: 'บ้านไม้กลางหิมะ', en: 'a snow globe' },
    garland: { label: 'ธงฉลอง', from: 'วันสำคัญ', wall: true, en: 'an anniversary garland' }, heartlamp: { label: 'โคมหัวใจ', from: 'วันสำคัญ', wall: true, en: 'a heart lamp' }, balloons: { label: 'ลูกโป่ง', from: 'วันสำคัญ', en: 'balloons' }, photowall: { label: 'ผนังรูปคู่', from: 'วันสำคัญ', wall: true, en: 'a wall of couple photos' },
    xtree: { label: 'ต้นคริสต์มาส', from: 'คริสต์มาส', en: 'a Christmas tree' }, cheers: { label: 'ขวดฉลองกับแก้วคู่', from: 'ปีใหม่', en: 'a bottle and two glasses from New Year\'s Eve' }, roses: { label: 'แจกันกุหลาบ', from: 'วาเลนไทน์', en: 'a vase of Valentine roses' }, bowl: { label: 'ขันน้ำลอยดอกมะลิ', from: 'สงกรานต์', en: 'a silver bowl of water with jasmine from Songkran' }, pumpkin: { label: 'ฟักทองแกะสลัก', from: 'ฮาโลวีน', en: 'a carved pumpkin' }, krathong: { label: 'กระทง', from: 'ลอยกระทง', en: 'a krathong they made together' }, lantern: { label: 'โคมแดงคู่', from: 'ตรุษจีน', wall: true, en: 'a pair of red lanterns from Chinese New Year' }, candyjar: { label: 'โหลลูกกวาด', from: 'ไวท์เดย์', en: 'a jar of sweets from White Day' },
};
Object.assign(DECOR, {
    treatjar: { label: 'โหลขนมน้อง', from: 'คาเฟ่สัตว์เลี้ยง', en: 'a jar of pet treats from the pet café' }, frisbee: { label: 'จานร่อน', from: 'สวนวิ่งเล่น', en: 'a frisbee from the park' }, brush: { label: 'แปรงขนของน้อง', from: 'ร้านตัดขน', en: 'a grooming brush' }, toybox: { label: 'กล่องของเล่น', from: 'ร้านของสัตว์เลี้ยง', en: 'a box of pet toys' }, tent: { label: 'เต็นท์จิ๋ว', from: 'แคมป์', en: 'a tiny tent from a camping trip' },
    books: { label: 'กองหนังสือ', from: 'ร้านหนังสือวันฝนตก', en: 'a stack of books from a rainy-day bookshop date' }, flowerpot: { label: 'กระถางดอกไม้', from: 'ไร่ดอกไม้', en: 'a pot of flowers from the farm' }, trophy: { label: 'ถ้วยที่ระลึก', from: 'งานแฟร์สัตว์เลี้ยง', en: 'a little trophy from the pet fair' }, fishbowl: { label: 'โหลปลา', from: 'พิพิธภัณฑ์สัตว์น้ำ', en: 'a fishbowl' }, popcorn: { label: 'ถังป๊อปคอร์น', from: 'เดตอยู่บ้าน', en: 'a popcorn bucket from a movie night at home' },
    petbed: { label: 'เบาะนอนของน้อง', price: 35, en: "the pet's own cushion bed" }, basketbed: { label: 'ตะกร้านอน', price: 45, en: "the pet's wicker basket bed" }, namebowl: { label: 'ชามสลักชื่อ', price: 30, en: "a food bowl engraved with the pet's name" }, petcake: { label: 'เค้กวันเกิดน้อง', from: 'วันเกิดน้อง', en: "the pet's birthday cake" },
});
// ของแต่งบ้านชุดรูปวาด (รุ่น 2.35.0) มีเฉพาะแบบรูปวาด ไม่มีภาพเส้น
Object.assign(DECOR, {
    armchair: { label: 'เก้าอี้นวม', price: 60, en: 'a plump cozy armchair' }, rocking: { label: 'เก้าอี้โยก', price: 60, en: 'a wooden rocking chair with a cushion' }, cushions: { label: 'กองเบาะรองนั่ง', price: 30, en: 'a small stack of floor cushions' },
    kotatsu: { label: 'โต๊ะโคทัตสึ', price: 80, en: 'a low kotatsu table with a quilt' }, tv: { label: 'ทีวีเครื่องเล็ก', price: 90, en: 'a small retro television on a low stand' }, record: { label: 'เครื่องเล่นแผ่นเสียง', price: 70, en: 'a record player on a small side table' },
    piano: { label: 'เปียโนตั้ง', price: 150, en: 'a small upright piano' }, guitar: { label: 'กีตาร์บนขาตั้ง', price: 60, en: 'an acoustic guitar on a stand' }, easel: { label: 'ขาตั้งวาดรูป', price: 55, en: 'a painting easel with a half-finished landscape painting' },
    mirror: { label: 'กระจกตั้งพื้น', price: 50, en: 'a standing full-length mirror with a wooden frame' }, fan: { label: 'พัดลมตั้งพื้น', price: 35, en: 'a pastel standing electric fan' }, globe: { label: 'ลูกโลกตั้งพื้น', price: 45, en: 'a globe on a floor stand' },
    telescope: { label: 'กล้องดูดาว', price: 80, en: 'a small telescope on a tripod' }, bigbear: { label: 'ตุ๊กตาหมีตัวใหญ่', price: 70, en: 'a giant sitting teddy bear plush' }, whale: { label: 'หมอนวาฬ', price: 45, en: 'a big whale-shaped plush cushion' },
    pethouse: { label: 'บ้านหลังเล็กของน้อง', price: 85, en: 'a little wooden pet house with a round door' }, scratcher: { label: 'เสาลับเล็บ', price: 40, en: 'a rope scratching post with a dangling toy' }, tunnel: { label: 'อุโมงค์ผ้า', price: 40, en: 'a fabric pet play tunnel' },
    feeder: { label: 'มุมชามอาหาร', price: 35, en: 'a raised pet feeding station with two bowls' }, fountain: { label: 'น้ำพุน้อง', price: 60, en: 'a small pet water fountain' }, toybasket: { label: 'ตะกร้าของเล่น', price: 35, en: 'a woven basket full of pet toys' },
    monstera: { label: 'ต้นมอนสเตอร่า', price: 40, en: 'a potted monstera plant' }, cactus: { label: 'กระบองเพชรสามกระถาง', price: 25, en: 'three small potted cacti in a row' }, sidetable: { label: 'โต๊ะข้างกับแจกัน', price: 40, en: 'a small round side table with a vase of flowers' },
    waterjar: { label: 'โอ่งมังกร', price: 45, en: 'a traditional Thai glazed water jar with a wooden lid' }, bench: { label: 'ตั่งไม้', price: 55, en: 'a low traditional Thai wooden bench with a triangle pillow' }, wallshelf: { label: 'ชั้นติดผนัง', price: 40, wall: true, en: 'a wall shelf with small plants and books' },
    hanging: { label: 'ต้นไม้แขวน', price: 30, wall: true, en: 'a hanging plant in a macrame holder' }, neon: { label: 'ป้ายไฟหัวใจ', price: 50, wall: true, en: 'a glowing neon heart sign' }, roundmirror: { label: 'กระจกกลม', price: 40, wall: true, en: 'a round wall mirror with a rattan frame' },
    dream: { label: 'ตาข่ายดักฝัน', price: 30, wall: true, en: 'a dreamcatcher with feathers' }, cuckoo: { label: 'นาฬิกานกกาเหว่า', price: 55, wall: true, en: 'a cuckoo clock' }, calendar: { label: 'ปฏิทินแขวน', price: 20, wall: true, en: 'a wall calendar with a paw-print picture' },
    starlamp: { label: 'โคมกระดาษรูปดาว', price: 35, wall: true, en: 'two paper star lanterns hanging on strings' },
});
export const MAX_ITEMS = 24;
export const roomKey = (pet) => (pet.bg ? 'photo' : pet.room || 'living');
export const itemsIn = (home, pet) => home.decor[roomKey(pet)] || [];
export function place(home, pet, k, r = Math.random) {
    const key = roomKey(pet), list = home.decor[key] ||= []; if (list.length >= MAX_ITEMS) return null;
    const it = { id: uid(), k, x: Math.round(110 + r() * 180), y: DECOR[k].wall ? 78 : k === 'rug' ? 236 : 206, s: 1, f: 0 }; list.push(it); return it;
}
export const clampItem = (it) => { it.x = Math.round(G.clamp(it.x, 0, 400)); it.y = Math.round(G.clamp(it.y, 20, 258)); it.s = Math.round(G.clamp(it.s, .5, 1.8) * 100) / 100; return it; };

// ---------- ให้ตัวละครรู้จักบ้านหลังนี้ ----------
/** today = เฉพาะเรื่องของวันนี้ ใช้กับแบบพอดี ๆ */
export function homeLines(home, pets, who, now = Date.now(), today = false) {
    if (!home) return '';
    const out = [], fresh = home.notes.filter(n => now - n.t < (today ? 1 : 3) * DAY).slice(today ? -1 : -3), c = celebrations(home, pets, now, who).filter(x => !x.fest), fest = S.live(now), sky = S.weather(now);
    if (fresh.length) out.push(`Notes on their fridge: ${fresh.map(n => `${n.by === 'char' ? n.who : who.user} wrote "${n.text.replace(/\s+/g, ' ').slice(0, 180)}"`).join('; ')}.`);
    const seen = [...new Set([framed(home), ...home.photos.filter(p => now - p.t < 7 * DAY).slice(-2)])].filter(Boolean);
    if (seen.length && !today) out.push(`Polaroids of theirs, ${seen.length > 1 ? 'the first one ' : ''}on the fridge door: ${seen.map(p => photoEn(p)).join('; ')}.`);
    if (partyOn(home, now)) out.push('They are celebrating a special day at home today.'); else if (c.length) out.push(`Worth remembering today: ${c.map(x => x.en).join('; ')}.`);
    if (fest) out.push(!fest.open ? `Coming up in ${-fest.off} day(s): ${S.FESTS[fest.id].en}. The day itself has not come yet, and the home is not decorated for it yet.` : `It is ${S.FESTS[fest.id].en}, and their home is decorated for it.`); else if (sky && !today) out.push(`Today ${S.weatherEn[sky]}.`);
    if (home.date && PLACES[home.date.place]) out.push(`Right now they are out on a date: ${PLACES[home.date.place].en}.`);
    else if (!today && home.dates.length && now - home.dates.at(-1).t < 3 * DAY) out.push(`Their latest date was ${PLACES[home.dates.at(-1).place]?.en || 'an outing'}, ${daysSince(home.dates.at(-1).t, now) || 'less than 1'} day(s) ago.`);
    const things = [...new Set(itemsIn(home, pets[0]).map(i => DECOR[i.k]?.en))].filter(Boolean).slice(0, 7); if (things.length && !today) out.push(`They decorated the place together with ${andEn(things)}.`);
    return out.join('\n');
}

// ---------- ธีมห้องตามเทศกาล ----------
/** เก็บธีมแยกเป็นปี: เทศกาลใหญ่ได้เมื่อฉลองแล้ว วันเล็ก ๆ ได้เมื่อเปิดบ้านในช่วงวันนั้น คืน true ถ้ามีธีมใหม่ */
export function collectThemes(home, now = Date.now()) {
    if (!home.themes || typeof home.themes !== 'object' || Array.isArray(home.themes)) home.themes = {};
    const t = home.themes, n = Object.keys(t).length, add = (k) => { if (S.themeOf(k) && !(t[k] > 0)) t[k] = now; };
    for (const k of home.done) { const m = /^fest:([a-z]+):(?:d:)?(\d{4})$/.exec(k); if (m && Object.hasOwn(S.FESTS, m[1])) add(`${m[1]}@${m[2]}`); }
    for (const d of S.daysHere(now)) add(`${d.id}@${d.key.split(':')[1]}`);
    return Object.keys(t).length !== n;
}
/** ธีมที่เก็บไว้แล้ว ใหม่สุดก่อน */
export const themesOf = (home) => { const t = home?.themes && typeof home.themes === 'object' && !Array.isArray(home.themes) ? home.themes : {}; return Object.keys(t).filter(k => S.themeOf(k) && t[k] > 0).sort((a, b) => t[b] - t[a]); };

// ---------- แม่เหล็กตู้เย็น ----------
/** ได้จากที่เที่ยวที่เคยไป (d:) และเทศกาลที่เคยฉลอง (f:) เก็บถาวร คืน true ถ้ามีอันใหม่ */
export function collectMagnets(home) {
    if (!Array.isArray(home.magnets)) home.magnets = []; const m = home.magnets, n = m.length, add = (k) => { if (!m.includes(k)) m.push(k); };
    for (const d of home.dates) if (PLACES[d.place]) add(`d:${d.place}`); if (PLACES[home.firsts?.date?.place]) add(`d:${home.firsts.date.place}`);
    for (const k of home.done) if (k.startsWith('fest:') && S.FESTS[k.split(':')[1]]) add(`f:${k.split(':')[1]}`);
    return m.length !== n;
}
/** แม่เหล็กที่มีจริงเท่านั้น ตามลำดับที่ได้มา */
export const magnetsOf = (home) => { const all = allMagnets(); return (Array.isArray(home?.magnets) ? home.magnets : []).filter(k => all.includes(k)); };
export const allMagnets = () => [...Object.keys(PLACES).map(k => `d:${k}`), ...Object.keys(S.FESTS).map(k => `f:${k}`)];

// ---------- ไดอารี่ของตัวละคร และสรุปปี ----------
export const journalDone = (home, now = Date.now()) => (home.journal || []).some(j => dayKey(j.t) === dayKey(now));
export function addJournal(home, who, text, now = Date.now()) { const j = { id: uid(), t: now, who, text: String(text).trim().slice(0, 1200) }; home.journal = [...(home.journal || []), j].slice(-100); return j; }
// ช่วงของสรุป: 'YYYY' = ทั้งปี  'YYYY-MM' = เดือนเดียว
export const rangeOf = (key) => { const [y, m] = String(key).split('-').map(Number); return m ? [+new Date(y, m - 1, 1), +new Date(y, m, 1) - 1] : [+new Date(y, 0, 1), +new Date(y + 1, 0, 1) - 1]; };
export const monthKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
/** นับสดจากข้อมูลที่บ้านยังเก็บอยู่ */
function countNow(home, pets, key, now) {
    const [a, end] = rangeOf(key), b = Math.min(now, end), inR = (t) => t >= a && t <= b, year = String(key).length === 4, pins = pets.flatMap(p => p.diary.filter(d => d.pin && inR(d.t) && d.kind !== 'grow')).sort((x, y) => x.t - y.t);
    const pick = pins.length <= 3 ? pins : [pins[0], pins[Math.floor(pins.length / 2)], pins.at(-1)];
    return {
        days: b < Math.max(a, home.since) ? 0 : daysSince(Math.max(a, home.since), b) + 1, dates: home.dates.filter(d => inR(d.t)).length, photos: home.photos.filter(p => inR(p.t)).length, notes: home.notes.filter(n => inR(n.t)).length, visits: (home.visits || []).filter(v => inR(v.t)).length,
        fests: year ? new Set(home.done.filter(k => k.startsWith('fest:') && k.endsWith(`:${key}`)).map(k => k.split(':')[1])).size : pins.filter(d => d.mark === 'fest').length,
        born: pets.filter(p => p.parents && inR(p.adoptedAt)).map(p => p.name), came: pets.filter(p => !p.parents && inR(p.adoptedAt)).map(p => p.name),
        best: pick.map(d => ({ t: d.t, text: (d.kind === 'say' ? `${d.who}: ${d.text.replace(/\*[^*]+\*/g, ' ').trim() || d.text}` : d.text).replace(/\s+/g, ' ').slice(0, 200) })),
    };
}
/** ตัวเลขของปีหรือเดือน  ช่วงที่จบแล้วใช้ค่าที่ล็อกไว้  ปีที่ยังไม่จบ = เดือนที่ล็อกแล้ว + เดือนที่ยังนับสด */
export function recapStats(home, pets, key, now = Date.now()) {
    const fz = home.recap?.[key]?.frozen; if (fz) return { ...fz, frozen: true };
    const s = countNow(home, pets, key, now); if (String(key).length > 4) return s;
    const months = Array.from({ length: 12 }, (_, i) => `${key}-${pad(i + 1)}`).filter(k => rangeOf(k)[0] <= now).map(k => home.recap?.[k]?.frozen || countNow(home, pets, k, now));
    for (const f of ['dates', 'photos', 'notes', 'visits']) s[f] = months.reduce((n, m) => n + (m[f] || 0), 0);
    for (const f of ['came', 'born']) s[f] = [...new Set([...months.flatMap(m => m[f] || []), ...s[f]])];
    return s;
}
export const yearStats = (home, pets, year, now = Date.now()) => recapStats(home, pets, String(year), now);
const SETTLE = 6 * HOUR;
/** ล็อกตัวเลขของเดือนและปีที่จบไปแล้ว (รอ 6 ชั่วโมงให้อีกเครื่องส่งข้อมูลมาครบก่อน) คืน true ถ้ามีอะไรเพิ่ม */
export function freezeRecaps(home, pets, now = Date.now()) {
    const r = home.recap ||= {}, d = new Date(now - SETTLE), keys = []; let changed = false;
    for (let i = 1; i <= 13; i++) { const m = new Date(d.getFullYear(), d.getMonth() - i, 1); if (+new Date(m.getFullYear(), m.getMonth() + 1, 1) <= home.since) break; keys.unshift(monthKey(+m)); }
    if (new Date(home.since).getFullYear() < d.getFullYear()) keys.push(String(d.getFullYear() - 1)); // เดือนก่อน แล้วค่อยปี เพราะปีรวมจากเดือน
    for (const k of keys) { if (r[k]?.frozen) continue; const s = recapStats(home, pets, k, now); r[k] = { ...r[k], t: r[k]?.t || now, frozen: s }; changed = true; }
    for (const k of Object.keys(r).filter(k => k.length > 4).sort().slice(0, -36)) { delete r[k]; changed = true; }
    return changed;
}

/** บอกตัวละครเป็นข้อความว่าในรูปมีอะไร โมเดลที่มองรูปไม่ได้ก็รู้ */
export const photoEn = (p) => `${p.cap ? `captioned "${p.cap}"` : 'a photo without a caption'}${p.desc ? `, showing: ${p.desc.replace(/\s+/g, ' ')}` : ''}`;
export const framed = (home) => home.photos.find(p => p.id === home.framed) || home.photos.at(-1) || null;
