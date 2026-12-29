// แฟนชวนก่อน เพื่อนมาเที่ยวบ้าน และลูกของน้อง  กติกาล้วน ๆ ไม่เรียกโมเดล
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const G = await import(`./game.js${V}`);
const H = await import(`./home.js${V}`);
const { SPECIES, WEAR, isPack, pickPack } = await import(`./pet-art.js${V}`);
const HOUR = 3600e3, DAY = 86400e3;
const pickOf = (a, r) => a[Math.floor(r() * a.length)];
const fill = (s, v) => s.replace(/\{(\w)\}/g, (m, k) => v[k] ?? m);
const say = (o, who, pets, x = {}) => { const n = pets.map(p => p.name); return { th: G.space(fill(o.th, { u: who.user, c: who.nick, p: H.andTh(n), ...x.th })), en: fill(o.en, { u: who.user, c: who.char, p: H.andEn(n), ...x.en }) }; };

// ---------- แฟนชวนก่อน ----------
/** from ถึง to = ช่วงชั่วโมงที่ชวน ข้ามเที่ยงคืนได้ */
const DATES = {
    picnic: { from: 6, to: 16, th: '{c}จัดตะกร้าไว้เสร็จแล้ว อยากพาไปปิกนิก', en: '{c} has already packed a basket and wants to take {u} on a picnic' },
    cafe: { from: 8, to: 19, th: '{c}จองโต๊ะริมหน้าต่างไว้ ชวนไปนั่งคาเฟ่', en: '{c} has reserved a window seat and is asking {u} out to a café' },
    sea: { from: 14, to: 18, th: '{c}ถือกุญแจรออยู่หน้าประตู อยากไปดูพระอาทิตย์ตกที่ทะเล', en: '{c} is waiting by the door, wanting to take {u} to watch the sunset at the beach' },
    stars: { from: 18, to: 3, th: '{c}พับผ้าห่มใส่กระเป๋า ชวนไปดูดาว', en: '{c} has packed a blanket and is asking {u} to go stargazing' },
    market: { from: 17, to: 23, th: '{c}บอกว่าหิว ชวนไปเดินตลาดนัดกลางคืน', en: '{c} says they are hungry and is asking {u} to come to the night market' },
    pier: { from: 17, to: 23, th: '{c}ทำกระทงไว้ใบหนึ่ง ชวนไปลอยที่ท่าน้ำ', en: '{c} has made a krathong and wants to float it together at the pier' },
    fair: { from: 17, to: 23, th: '{c}ได้ยินเสียงงานวัด ชวนไปเดินด้วยกัน', en: '{c} can hear the temple fair and is asking {u} to come along' },
    splash: { from: 10, to: 17, th: '{c}ถือปืนฉีดน้ำมาสองกระบอก ชวนออกไปเล่นน้ำ', en: '{c} is holding two water guns and wants to go out for the water fights' },
    dinner: { from: 17, to: 23, th: '{c}จองโต๊ะดินเนอร์ใต้แสงเทียนไว้สำหรับคืนนี้', en: '{c} has booked a candlelit dinner for tonight' },
    haunted: { from: 18, to: 24, th: '{c}ได้ตั๋วบ้านผีสิงมาสองใบ ถามว่ากล้าไหม', en: '{c} has two tickets to a haunted house and is asking whether {u} dares' },
    snow: { from: 6, to: 20, th: '{c}หยิบเสื้อกันหนาวออกมาสองตัว ชวนไปบ้านไม้กลางหิมะ', en: '{c} has taken out two winter coats and wants to take {u} to a cabin in the snow' },
};
const OTHER = {
    photo: { th: '{c}ถือกล้องมา อยากได้รูปเราด้วยกันสักใบ', en: '{c} has brought out a camera and would like a photo of all of them together' },
    gift: { th: '{c}วางกล่องใบเล็กไว้บนโต๊ะ โบว์ผูกเบี้ยวไปนิดหนึ่ง', en: '{c} has left a small gift box with a crooked bow on the table for {u}, still unopened' },
    am: { th: '{c}ตื่นก่อน ชวนไปปลุก{p}ด้วยกัน', en: '{c} woke up first and wants to go wake {p} together' },
    pm: { th: '{c}ตบที่นอนข้าง ๆ ชวนพา{p}เข้านอนด้วยกัน', en: '{c} is patting the bed, asking {u} to come put {p} to sleep together' },
};
export const GAP = 16 * HOUR;
const within = (h, a, b) => (a <= b ? h >= a && h < b : h >= a || h < b);
/** วันละราวหนึ่งครั้ง คืนคำชวนใหม่ หรือ null */
export function invite(home, pets, now = Date.now(), r = Math.random) {
    if (!pets.length || home.ask || home.date || now - (home.askAt || home.since) < GAP) return null;
    const h = new Date(now).getHours(), pet = pets[0], list = [], add = (k, n, x = {}) => list.push(...Array(n).fill({ k, ...x }));
    if (now - (home.giftAt || home.since) > 3 * DAY) add('gift', 4);
    if (h >= 5 && h < 11 && !H.routineDone(home, 'am', now)) add('am', 3);
    if ((h >= 21 || h < 2) && !H.routineDone(home, 'pm', now)) add('pm', 3);
    if (!pet.asleep && !pet.sick) {
        if (h >= 7 && h < 23) add('photo', 2);
        const last = home.dates.at(-1)?.place; if (pet.stats.energy >= 25) for (const [p, d] of Object.entries(DATES)) if (p !== last && within(h, d.from, d.to) && H.placeOpen(p, now)) add('date', H.PLACES[p].fest ? 5 : 2, { place: p });
    }
    if (!list.length) return null;
    home.askAt = now; home.ask = { id: H.uid(), t: now, ...pickOf(list, r) }; if (home.ask.k === 'gift') home.giftAt = now; return home.ask;
}
/** คำชวนค้างไว้ได้ครึ่งวัน ของขวัญรอจนกว่าจะเปิด */
export function askNow(home, now = Date.now()) {
    const a = home?.ask; if (!a) return null; if (a.k === 'gift') return a;
    if (now - a.t > 12 * HOUR || (a.k === 'date' && home.date) || (['am', 'pm'].includes(a.k) && (now - a.t > 5 * HOUR || H.routineDone(home, a.k, now)))) return null;
    return a;
}
const lineOf = (a) => (a.k === 'date' ? DATES[a.place] : OTHER[a.k]);
export function askView(home, pets, who, now = Date.now()) {
    const a = askNow(home, now), o = a && lineOf(a); if (!o) return null;
    return { ...a, ...say(o, who, pets), yes: { date: 'ไปกัน', photo: 'ไปถ่ายกัน', gift: 'เปิดดู', am: 'ไปปลุกกัน', pm: 'ไปนอนกัน' }[a.k], no: a.k === 'gift' ? '' : 'ไว้วันหลัง' };
}
/** เปิดกล่องของขวัญ ได้ของที่ยังไม่มีในบ้านก่อน */
export function openGift(home, pet, who, now = Date.now(), r = Math.random) {
    const list = [...Object.entries(H.DECOR).filter(([k, d]) => d.price && !home.owned.includes(k)).map(([k, d]) => ({ decor: k, label: d.label, en: d.en })), ...(pet.image ? [] : Object.entries(WEAR).filter(([k, w]) => w.price && w.price < 100 && !pet.owned.includes(k)).flatMap(([k, w]) => [{ wear: k, label: `${w.label}ของ${pet.name}`, en: `${w.en} for ${pet.name}` }, { wear: k, label: `${w.label}ของ${pet.name}`, en: `${w.en} for ${pet.name}` }]))];
    const g = list.length ? pickOf(list, r) : { coins: 60, label: 'ซองใส่เหรียญ 60 เหรียญ', en: 'an envelope with some saved-up coins' };
    if (g.decor) home.owned.push(g.decor); if (g.coins) pet.coins += g.coins;
    if (g.wear) { pet.owned.push(g.wear); const s = WEAR[g.wear].slot; if (!pet.wear[s]) pet.wear[s] = g.wear; }
    pet.bondChar = G.clamp(pet.bondChar + 3); home.ask = null;
    const d = G.log(pet, 'act', `${who.nick}ให้${g.label}เป็นของขวัญ`, who.nick, now); d.pin = true; d.mark = 'gift';
    return { ...g, th: G.space(`${who.nick}ให้${g.label}เป็นของขวัญ ${who.user}เพิ่งแกะกล่องดู`), said: G.space(`ข้างในเป็น${g.label}`), en: `${who.user} has just opened the gift ${who.char} left out: ${g.en}` };
}

// ---------- เพื่อนมาเที่ยวบ้าน ----------
/** pack = น้องชุดสติกเกอร์ที่ใช้วาดเพื่อนตัวนี้ (ต้องมีใน packs.js) */
export const FRIENDS = {
    momo: { name: 'โมโม่', species: 'cat', pack: 'persian', color: 3, trait: 'proud', wear: { neck: 'bell' }, owner: 'คุณป้าข้างบ้าน', en: 'the lady next door' },
    butter: { name: 'เนย', species: 'dog', pack: 'corgi', color: 1, trait: 'glutton', wear: { neck: 'bow' }, owner: 'ร้านขนมปังหัวมุม', en: 'the corner bakery' },
    taro: { name: 'เผือก', species: 'bunny', pack: 'lop', color: 2, trait: 'shy', wear: {}, owner: 'ร้านดอกไม้', en: 'the flower shop' },
    ginger: { name: 'ขิง', species: 'fox', pack: 'redfox', color: 0, trait: 'rascal', wear: { neck: 'scarf' }, owner: 'คนส่งจดหมาย', en: 'the mail carrier' },
    jelly: { name: 'เยลลี่', species: 'slime', pack: 'slime', color: 1, trait: 'clingy', wear: {}, owner: 'ร้านน้ำแข็งไส', en: 'the shaved ice stall' },
    salt: { name: 'เกลือ', species: 'dragon', pack: 'dragon', color: 2, trait: 'lazy', wear: { face: 'glasses' }, owner: 'คุณตาร้านหนังสือ', en: 'the old man at the bookshop' },
};
export const PLAYS = {
    chase: { label: 'วิ่งเล่นกัน', fx: { fun: 22, energy: -14, clean: -6 }, th: '{p}วิ่งไล่จับกับ{f}รอบบ้าน {u}กับ{c}ต้องคอยหลบ', en: '{p} and the visiting {f} chased each other all over the house while {u} and {c} dodged out of the way' },
    snack: { label: 'แบ่งขนม', fx: { food: 16, fun: 10 }, th: '{u}กับ{c}แบ่งขนมให้{p}กับ{f} กินกันเกลี้ยงจาน', en: '{u} and {c} shared out treats, and {p} and the visiting {f} licked the plate clean' },
    nap: { label: 'นอนกลางวัน', fx: { energy: 18, fun: 6 }, th: '{p}กับ{f}นอนกลางวันเบียดกันบนผ้าที่{c}ปูให้', en: '{p} and the visiting {f} napped squeezed together on the blanket {c} had laid out' },
};
export const STAY = 3 * HOUR, CLOSE = 5;
export const guestOf = (home, now = Date.now()) => { const g = home?.guest; return g && Object.hasOwn(FRIENDS, g.k) && now < g.until ? g : null; };
export const visits = (home, k) => (home.visits || []).filter(v => v.k === k).length;
export const closeness = (n) => (n >= CLOSE ? 'เพื่อนซี้' : n >= 3 ? 'สนิทกันแล้ว' : n ? 'เริ่มคุ้นกัน' : 'ยังไม่รู้จัก');
const mine = (home, now) => home.calledAt && H.dayKey(home.calledAt) === H.dayKey(now);
/** ชวนมาเองได้วันละครั้ง */
export const canCall = (home, now = Date.now()) => !guestOf(home, now) && !mine(home, now);
export function call(home, k, now = Date.now()) { if (!Object.hasOwn(FRIENDS, k) || !canCall(home, now)) return null; home.calledAt = home.guestAt = now; return home.guest = { id: H.uid(), k, t: now, until: now + STAY, did: '' }; }
/** มาเองบ้าง ห่างกันอย่างน้อยวันครึ่ง */
export function dropIn(home, pets, now = Date.now(), r = Math.random) {
    const h = new Date(now).getHours(); if (!pets.length || h < 8 || h >= 20 || guestOf(home, now) || home.nest || pets[0].sick || now - (home.guestAt || home.since) < 36 * HOUR || r() > .35) return null;
    home.guestAt = now; return home.guest = { id: H.uid(), k: pickOf(Object.keys(FRIENDS), r), t: now, until: now + STAY, did: '' };
}
export function play(home, pets, how, who, now = Date.now()) {
    const g = guestOf(home, now), o = Object.hasOwn(PLAYS, how) && PLAYS[how]; if (!g || g.did || !o) return null;
    const f = FRIENDS[g.k], pet = pets[0]; g.did = how; if (pet.asleep) pet.asleep = false;
    for (const [k, v] of Object.entries(o.fx)) pet.stats[k] = G.clamp(pet.stats[k] + v, 4);
    pet.xp += 6; pet.lastCare = now; home.visits = [...(home.visits || []), { id: g.id, t: now, k: g.k }].slice(-80);
    const s = say(o, who, [pet], { th: { f: f.name }, en: { f: `${f.name} (${SPECIES[f.species].en} belonging to ${f.en})` } }), n = visits(home, g.k); G.log(pet, 'event', s.th, '', now);
    return { ...s, n, best: n === CLOSE };
}

// ---------- ลูกของน้อง ----------
export const HATCH = 2 * DAY, REST = 7 * DAY;
const adult = (p) => G.stageOf(p) === 2;
const kin = (a, b) => { const A = a.parents || [], B = b.parents || []; return A.includes(b.id) || B.includes(a.id) || A.some(x => B.includes(x)); };
/** คู่ที่ทำรังได้: ตัวเต็มวัยในบ้านที่ไม่ใช่ญาติกัน หรือกับเพื่อนซี้ */
export function pairs(home, pets) {
    const big = pets.filter(p => adult(p) && !p.sick), out = [];
    big.forEach((a, i) => big.slice(i + 1).forEach(b => { if (!kin(a, b)) out.push({ a, b, id: b.id, name: b.name }); }));
    for (const [k, f] of Object.entries(FRIENDS)) if (visits(home, k) >= CLOSE) for (const a of big) if (!(a.parents || []).includes(`friend:${k}`)) out.push({ a, b: { ...f, stage: 2 }, id: `friend:${k}`, name: f.name, friend: k });
    return out;
}
export function cantNest(home, pets, max, now = Date.now()) {
    if (home.nest) return 'มีรังอยู่แล้ว'; if (pets.length >= max) return `บ้านนี้มีน้องครบ ${max} ตัวแล้ว`;
    const wait = REST - (now - (home.nestAt || 0)); if (home.nestAt && wait > 0) return `พักก่อน อีก ${Math.ceil(wait / DAY)} วันค่อยทำรังใหม่`;
    return pairs(home, pets).length ? '' : 'ต้องมีตัวเต็มวัยสองตัวในบ้าน หรือสนิทกับเพื่อนจนเป็นเพื่อนซี้ก่อน';
}
export function startNest(home, pets, aId, bId, max, who, now = Date.now(), r = Math.random) {
    const p = !cantNest(home, pets, max, now) && pairs(home, pets).find(x => x.a.id === aId && x.id === bId); if (!p) return null;
    const drawn = [p.a, p.b].filter(x => !x.image), like = drawn.length ? pickOf(drawn, r) : null, kid = like ? { species: like.species, pack: isPack(like) ? like.pack : pickPack(like.species, r), color: r() < .75 ? like.color : Math.floor(r() * SPECIES[like.species].colors.length), trait: pickOf([p.a.trait, p.b.trait, pickOf(Object.keys(G.TRAITS), r)], r) } : { blank: true, species: 'cat', pack: pickPack('cat', r), color: 0, trait: p.a.trait };
    home.nestAt = now; home.nest = { id: H.uid(), t: now, due: now + HATCH, a: aId, b: bId, an: p.a.name, bn: p.name, kid };
    G.log(p.a, 'event', `${p.a.name}กับ${p.name}ช่วยกันทำรัง`, '', now);
    return { th: G.space(`${p.a.name}กับ${p.name}ช่วยกันทำรังในตะกร้าผ้า ${who.user}กับ${who.nick}กำลังจะได้เลี้ยงลูกของมัน`), en: `${p.a.name} and ${p.name} have made a nest in the laundry basket; ${who.user} and ${who.char} will soon be raising their baby` };
}
export const born = (home, now = Date.now()) => !!home?.nest && now >= home.nest.due;
/** ลูกที่เกิดแล้ว ใช้เป็นตัวที่รอรับในหน้ารับน้อง */
export const kidOf = (n) => ({ way: 'born', nid: n.id, species: n.kid.species, pack: n.kid.pack || '', color: n.kid.color, trait: n.kid.trait, blank: !!n.kid.blank, name: '', image: '', xp: 0, parents: [n.a, n.b], pn: [n.an, n.bn], mood: 'sleep' });
export function giveAway(home, pets, who, now = Date.now()) {
    const n = home.nest; if (!n) return null; const f = n.b.startsWith('friend:') && FRIENDS[n.b.slice(7)], p = pets.find(x => x.id === n.a) || pets[0]; home.nest = null;
    const th = `ลูกของ${n.an}กับ${n.bn}ไปอยู่กับ${f ? f.owner : 'เพื่อนบ้าน'} แวะไปหาได้เสมอ`; if (p) G.log(p, 'event', th, '', now);
    return { th: G.space(th), en: `the baby of ${n.an} and ${n.bn} has gone to live with ${f ? f.en : 'a neighbour'}, close enough to visit any time` };
}

// ---------- ครั้งแรกของเรา ----------
export const FIRSTS = { pet: 'วันแรกที่มีน้อง', note: 'โน้ตใบแรก', photo: 'รูปใบแรก', date: 'เดตครั้งแรก', gift: 'ของขวัญชิ้นแรก', friend: 'เพื่อนคนแรกที่มาเที่ยว', fest: 'เทศกาลแรกที่ฉลองด้วยกัน', baby: 'ลูกตัวแรก' };
/** จดครั้งแรกของแต่ละเรื่องไว้ถาวร ถึงข้อมูลเก่าจะถูกตัดทิ้งทีหลังก็ยังอยู่ คืน true ถ้ามีเรื่องเพิ่ม */
export function noteFirsts(home, pets) {
    const f = home.firsts ||= {}, n = Object.keys(f).length, set = (k, t, text, x = {}) => { if (!f[k] && t) f[k] = { t, text: G.space(String(text)).slice(0, 200), ...x }; }, first = (a) => [...a].sort((x, y) => x.t - y.t)[0];
    const old = [...pets].sort((a, b) => a.adoptedAt - b.adoptedAt)[0]; if (old) set('pet', old.adoptedAt, `${old.name}มาอยู่ด้วยกัน`);
    const note = first(home.notes); if (note) set('note', note.t, `${note.by === 'char' ? note.who : 'คุณ'}เขียนว่า "${note.text.replace(/\s+/g, ' ').slice(0, 90)}"`);
    const ph = first(home.photos); if (ph) set('photo', ph.t, ph.cap || 'รูปใบแรกในอัลบั้ม', { url: ph.url });
    const d = first(home.dates); if (d && H.PLACES[d.place]) set('date', d.t, `ไป${H.PLACES[d.place].label}`, { place: d.place });
    const g = first(pets.flatMap(p => p.diary.filter(x => x.pin && (x.mark === 'gift' || /เป็นของขวัญ$/.test(x.text))))); if (g) set('gift', g.t, g.text);
    const v = first(home.visits || []); if (v && FRIENDS[v.k]) set('friend', v.t, `${FRIENDS[v.k].name}จาก${FRIENDS[v.k].owner}`);
    const kid = [...pets].filter(p => p.parents).sort((a, b) => a.adoptedAt - b.adoptedAt)[0]; if (kid) set('baby', kid.adoptedAt, `${kid.name}เกิด`);
    return Object.keys(f).length !== n;
}

// ---------- ให้ตัวละครรู้ ----------
export function togetherLines(home, pets, who, now = Date.now()) {
    const out = [], a = askView(home, pets, who, now), g = guestOf(home, now), n = home?.nest;
    if (a) out.push(`${a.en}. ${who.user} has not answered yet.`);
    if (g) { const f = FRIENDS[g.k]; out.push(`Visiting today: ${f.name}, ${SPECIES[f.species].en} belonging to ${f.en}.`); }
    if (n) out.push(now >= n.due ? `The baby of ${n.an} and ${n.bn} has just been born and does not have a name yet.` : `${n.an} and ${n.bn} have made a nest and are expecting a baby in about ${Math.max(1, Math.round((n.due - now) / HOUR))} hour(s).`);
    return out;
}
/** ลูกหรือพ่อแม่ของตัวนี้ในบ้าน */
export const family = (pet, pets) => ({ kids: pets.filter(p => p.parents?.includes(pet.id)), folks: (pet.parents || []).map(id => (id.startsWith('friend:') ? FRIENDS[id.slice(7)]?.name : pets.find(p => p.id === id)?.name)).filter(Boolean) });
