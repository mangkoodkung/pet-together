// ที่มาของน้อง: ร้าน ศูนย์พักพิง ข้างทาง มีคนยกให้  ไม่เรียกโมเดล
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const G = await import(`./game.js${V}`);
const { SPECIES, WEAR, kindEn: artEn, kindTh: artTh, pickPack, kinds, PACKS } = await import(`./pet-art.js${V}`);

export const PRICE = 60, WALKS = 5;
/** ราคาในร้านสัตว์เลี้ยง: ตัวหายากแพงกว่า ชุดสติกเกอร์กำหนดเองใน packs.js (price) */
const DRAWN_PRICE = { cat: 60, dog: 60, bunny: 50, fox: 200, dragon: 500, slime: 300 };
export const priceOf = (d) => (!d || d.image ? PRICE : d.pack && PACKS[d.pack] ? PACKS[d.pack].price ?? PRICE : DRAWN_PRICE[d.species] ?? PRICE);
export const PRICE_FROM = Math.min(PRICE, ...Object.values(PACKS).map(k => k.price ?? PRICE), ...Object.values(DRAWN_PRICE));
export const WAYS = {
    shop: { label: 'ร้านสัตว์เลี้ยง', hint: 'เลือกพันธุ์ สี และนิสัยได้เอง', go: 'รับกลับบ้าน' },
    shelter: { label: 'ศูนย์พักพิง', hint: 'วันนี้มี 3 ตัวรอบ้านอยู่ แต่ละตัวมีเรื่องของมัน', go: 'รับไปอยู่ด้วยกัน' },
    stray: { label: 'เจอข้างทาง', hint: 'ไม่รู้จะเจอตัวอะไร มอมแมมและหิวมา', go: 'พากลับบ้าน' },
    gift: { label: 'มีคนยกให้', hint: 'เลือกคนให้ มีของติดตัวมาหนึ่งชิ้น', go: 'รับไว้' },
    born: { label: 'ลูกของน้อง', go: 'ตั้งชื่อแล้วรับขวัญ', hidden: true },
};
/** เรื่องติดตัว: th ต่อท้ายชื่อน้องได้ en ต่อท้าย "it" ได้ */
const SHELTER = [
    { th: 'อยู่ศูนย์มานานที่สุด เห็นเพื่อนได้บ้านไปทีละตัว', en: 'had been waiting the longest, watching the others find homes one by one' },
    { th: 'ถูกทิ้งไว้ตอนเจ้าของเดิมย้ายบ้าน', en: 'had been left behind when its previous owner moved away' },
    { th: 'เคยมีคนรับไปแล้ว แต่เอามาคืน', en: 'had been adopted once before and then returned' },
    { th: 'กลัวเสียงดัง แต่ชอบให้ลูบหลังหู', en: 'was scared of loud noises but loved being scratched behind the ears' },
    { th: 'ไม่ยอมกินข้าวถ้าไม่มีใครนั่งเป็นเพื่อน', en: 'refused to eat unless someone sat with it' },
    { th: 'ชอบเอาของเล่นมาวางหน้ากรง เหมือนชวนคนที่เดินผ่าน', en: 'kept leaving its toy at the front of the cage, as if inviting passers-by to play' },
    { th: 'เจ้าของเดิมป่วยจนเลี้ยงต่อไม่ไหว เลยฝากศูนย์หาบ้านให้', en: 'had been given up by an owner who became too ill to keep it' },
    { th: 'ถูกช่วยออกมาจากที่ที่เลี้ยงมันไม่ดี', en: 'had been rescued from people who treated it badly' },
    { th: 'หลับทั้งวัน แต่ตื่นทุกครั้งที่มีคนเดินมาใกล้', en: 'slept all day but woke up every time someone came near' },
];
const STREET = [
    { th: 'อยู่ในกล่องเก่าริมทาง ฝนเพิ่งหยุดตก', en: 'in an old box by the roadside, just after the rain' },
    { th: 'ตัวสั่นอยู่ใต้ม้านั่งข้างทาง', en: 'shivering under a bench by the road' },
    { th: 'กำลังคุ้ยหาของกินหลังร้านขายของ', en: 'digging for scraps behind a shop' },
    { th: 'เดินตามมาตั้งแต่หัวมุม ไล่ก็ไม่ยอมไป', en: 'following them from the street corner and refusing to leave' },
    { th: 'ติดอยู่บนกำแพง ลงเองไม่ได้', en: 'stuck on top of a wall, unable to get down' },
    { th: 'หลบอยู่ในพุ่มไม้ ได้ยินแต่เสียงร้อง', en: 'hiding in a bush, where only its crying could be heard' },
];
export const MISSES = ['เจอแต่ใบไม้ปลิว วันนี้เงียบจัง', 'มีรอยเท้าเล็ก ๆ อยู่ แต่ตามไปไม่เจอตัว', 'มีเสียงกุกกักหลังกำแพง พอเข้าไปดูก็หนีไปแล้ว'];
export const GIVERS = { neighbor: ['เพื่อนบ้าน', 'a neighbour'], friend: ['เพื่อนเก่า', 'an old friend'], family: ['ญาติ', 'a relative'], stranger: ['คนแปลกหน้า', 'a stranger'] };
const NAMES = ['ถั่วแดง', 'มะลิ', 'ข้าวตู', 'โอเลี้ยง', 'ทองม้วน', 'ปุยฝ้าย', 'ขนุน', 'ลูกชุบ', 'สาคู', 'เฉาก๊วย', 'บัวลอย', 'น้ำตาล'];

const at = (a, r) => a[Math.floor(r() * a.length)];
/** ตัวสุ่มที่ให้ผลเดิมเมื่อได้ข้อความเดิม ทุกเครื่องจึงเห็นน้องชุดเดียวกันทั้งวัน */
export function seeded(text) {
    let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619);
    return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
/** หน้าตาของสายพันธุ์นั้น: ชุดสติกเกอร์ถ้ามี ไม่งั้นแบบวาดพร้อมสี */
const looks = (kind, r) => { const pack = pickPack(kind, r), species = pack ? PACKS[pack].base : kind; return { species, pack, color: pack ? 0 : Math.floor(r() * SPECIES[species].colors.length) }; };
const animal = (r, fantasy = true) => ({ ...looks(at(kinds(fantasy), r), r), trait: at(Object.keys(G.TRAITS), r), name: '', image: '' });
export const today = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

/** fantasy = บ้านนี้มีสัตว์แฟนตาซีได้ไหม (ปิดแล้วมังกรกับสไลม์ไม่โผล่) */
export function shelterToday(key, day = today(), fantasy = true) {
    const r = seeded(`${key}|${day}`), pool = [...SHELTER], names = [...NAMES], left = kinds(fantasy);
    const take = (a) => a.splice(Math.floor(r() * a.length), 1)[0];
    return [0, 1, 2].map(i => { const a = animal(r, fantasy); Object.assign(a, looks(take(left), r)); return { ...a, way: 'shelter', sid: `${day}#${i}`, name: take(names), xp: [0, 80, 80, 300][Math.floor(r() * 4)], story: take(pool), mood: r() < .5 ? 'sad' : 'normal' }; });
}
export const stray = (r = Math.random, fantasy = true) => ({ ...animal(r, fantasy), way: 'stray', xp: r() < .6 ? 0 : 80, story: at(STREET, r), sick: r() < .2, mood: 'sad', dirty: true });
/** from = 'char' | คีย์ใน GIVERS | ชื่อที่พิมพ์เอง */
export const gift = (from, r = Math.random, fantasy = true) => ({ ...animal(r, fantasy), way: 'gift', from, xp: 0, wear: at(['bell', 'scarf', 'bow', 'flowers'], r) });

const kindTh = (d) => (d.image ? d.desc?.trim() || 'สัตว์เลี้ยง' : artTh(d));
const kindEn = (d) => { const s = G.STAGES.reduce((n, x, i) => ((d.xp || 0) >= x.xp ? i : n), 0), k = d.image ? d.desc?.trim() || 'pet' : artEn(d).replace(/^baby /, ''); return `${['baby', 'young', 'fully grown'][s]} ${k}`; };
const giver = (from, who) => (from === 'char' ? [who.nick, '{c}'] : Object.hasOwn(GIVERS, from) ? GIVERS[from] : [from || 'ใครบางคน', from || 'someone']);
/** บรรทัดเปิดตัว ใช้ในหน้าต่างและในป้ายแจ้ง */
export function headline(d, who) {
    const k = kindTh(d);
    if (d.way === 'stray') return G.space(`${k}ตัวหนึ่ง${d.story.th}`);
    if (d.way === 'born') return G.space(`ลูกของ${d.pn[0]}กับ${d.pn[1]}ลืมตาดูโลกแล้ว`);
    if (d.way === 'gift') return G.space(`${giver(d.from, who)[0]}เอา${k}มาให้`);
    return d.story ? G.space(d.story.th) : '';
}
/** ประโยคสำหรับไดอารี่ แชท และความจำของตัวละคร */
export function tellOrigin(d, name, who) {
    const k = kindEn(d), [gth, gen] = giver(d.from, who), own = d.from === 'char', extra = d.way === 'gift' && !d.image && WEAR[d.wear];
    const fill = (s) => s.replaceAll('{u}', who.user).replaceAll('{c}', who.char).replaceAll('{p}', name);
    const t = {
        born: d.pn && { log: `${name}เกิดที่บ้านนี้ เป็นลูกของ${d.pn[0]}กับ${d.pn[1]}`, chat: `ลูกของ${d.pn[0]}กับ${d.pn[1]}ลืมตาดูโลกแล้ว ${who.user}กับ${who.nick}ตั้งชื่อให้ว่า${name}`, en: `{p} was born in this home, the baby of ${d.pn[0]} and ${d.pn[1]}`, now: `The baby of ${d.pn[0]} and ${d.pn[1]} has just been born at home, a tiny ${k}, and {u} and {c} have named it {p}` },
        shop: { log: `ซื้อ${name}มาจากร้านสัตว์เลี้ยงกับ${who.nick}`, chat: `${who.user}กับ${who.nick}ซื้อ${kindTh(d)}ชื่อ${name}มาจากร้านสัตว์เลี้ยง`, en: '{u} and {c} bought {p} at a pet shop', now: `{u} and {c} have just bought a ${k} at a pet shop and named it {p}` },
        shelter: d.story && { log: `รับ${name}มาจากศูนย์พักพิงกับ${who.nick} ${name}${d.story.th}`, chat: `${who.user}กับ${who.nick}รับ${kindTh(d)}ชื่อ${name}มาจากศูนย์พักพิง ${name}${d.story.th}`, en: `{u} and {c} adopted {p} from an animal shelter, where it ${d.story.en}`, now: `{u} and {c} have just adopted {p}, a ${k}, from an animal shelter, where it ${d.story.en}` },
        stray: d.story && { log: `เจอ${name}${d.story.th} เลยพากลับบ้านกับ${who.nick}`, chat: `${who.user}กับ${who.nick}เจอ${kindTh(d)}ตัวหนึ่ง${d.story.th} เลยพากลับบ้านและตั้งชื่อว่า${name}`, en: `{u} and {c} found {p} as a stray, ${d.story.en}, and took it home`, now: `{u} and {c} have just found a dirty, hungry ${k} ${d.story.en}${d.sick ? '; it has a mild fever' : ''}. They are taking it home and have named it {p}` },
        gift: { log: own ? `${who.nick}ยก${name}ให้เป็นของขวัญ` : `${gth}ยก${name}ให้เลี้ยงกับ${who.nick}`, chat: `${gth}ยก${kindTh(d)}ให้${own ? who.user : `${who.user}กับ${who.nick}`} ตั้งชื่อว่า${name}${extra ? ` มาพร้อม${extra.label}` : ''}`, en: `{p} was a gift from ${gen}`, now: `${gen} has just given ${own ? '{u}' : '{u} and {c}'} a ${k}${extra ? ` wearing ${extra.en}` : ''} as a gift, and it is now named {p}` },
    }[d.way];
    return { log: G.space(t.log), chat: G.space(t.chat), now: fill(t.now), origin: t.en };
}
export const originLine = (pet, who) => (typeof pet.origin?.en === 'string' ? pet.origin.en.replaceAll('{u}', who.user).replaceAll('{c}', who.char).replaceAll('{p}', pet.name) : '');

/** สร้างน้องจากตัวที่เลือก สภาพตอนมาถึงต่างกันตามที่มา */
export function build(d, name, who, now = Date.now()) {
    const pet = G.createPet({ name, species: d.species, color: d.color, image: d.image || '', trait: d.trait || undefined }, now), t = tellOrigin(d, name, who);
    pet.xp = d.xp || 0; pet.origin = { way: d.way, en: t.origin };
    if (d.image && d.desc?.trim()) pet.desc = d.desc.trim();
    if (d.way === 'shelter') { pet.stats = { food: 70, fun: 35, clean: 70, energy: 70 }; pet.bondUser = pet.bondChar = 2; }
    if (d.way === 'stray') { pet.stats = { food: 20, fun: 40, clean: 12, energy: 40 }; pet.bondUser = pet.bondChar = 2; if (d.sick) { pet.sick = { t: now, care: 0, last: 0 }; pet.lastSick = now; } }
    if (d.way === 'gift') { if (d.from === 'char') pet.bondChar = 15; if (Object.hasOwn(WEAR, d.wear || '')) { pet.owned = [d.wear]; pet.wear = { [WEAR[d.wear].slot]: d.wear }; } }
    if (d.way === 'born') { pet.parents = d.parents; pet.stats = { food: 70, fun: 70, clean: 90, energy: 45 }; pet.bondUser = pet.bondChar = 15; }
    G.log(pet, 'grow', t.log, '', now);
    return { pet, ...t };
}

/** นาน ๆ ทีมีน้องโผล่มาเองระหว่างคุย เฉพาะบ้านที่มีน้องอยู่แล้วและยังไม่เต็ม */
export function surprise(home, pets, max, now = Date.now(), r = Math.random, fantasy = true) {
    if (!pets.length || pets.length >= max || home.offer) return null;
    if (now - (home.last || 0) < 48 * 3600e3 || now - Math.max(...pets.map(p => p.adoptedAt)) < 24 * 3600e3 || r() > .06) return null;
    return { ...(r() < .65 ? stray(r, fantasy) : gift(at(Object.keys(GIVERS), r), r, fantasy)), t: now, auto: true };
}
