// อ่านข้อความในแชทว่าผู้เล่นกำลังดูแลน้องอยู่หรือไม่ ใช้กฎล้วน ๆ ไม่เรียกโมเดล
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const { SPECIES, PACKS, isPack } = await import(`./pet-art.js${V}`);

const RULES = [
    ['wake', /ปลุก|\bw(?:ake|oke|aking)s?\b/gi, 30],
    ['sleep', /พา[^\n]{0,24}(?:เข้านอน|ไปนอน)|กล่อม|ห่มผ้า|ส่ง[^\n]{0,20}เข้านอน|\btuck(?:s|ed|ing)?\b|\bput(?:s|ting)?\b[^\n.]{0,24}\bto (?:bed|sleep)\b/gi, 40],
    ['bath', /อาบน้ำ|สระขน|ล้างตัว|เช็ดตัว|\bbath(?:e|es|ed|ing)?\b|\bwash(?:es|ed|ing)?\b/gi, 40],
    ['feed', /ป้อน|ให้อาหาร|ให้ขนม|ให้[^\n]{0,20}กิน|ยื่น[^\n]{0,24}ให้[^\n]{0,16}(?:กิน|ชิม)|\bfe(?:ed|eds|d|eding)\b/gi, 45],
    ['play', /เล่นกับ|เล่นด้วย|ชวน[^\n]{0,20}เล่น|โยน(?:ลูก)?บอล|ซ่อนแอบ|เดินเล่น|วิ่งไล่|สอนท่า|\bplay(?:s|ed|ing)?\b|\bfetch\b|\bwalk(?:s|ed|ing)?\b|\bhide[- ]and[- ]seek\b|\bteach(?:es|ing)?\b|\btaught\b/gi, 40],
    ['stroke', /ลูบ|เกาคาง|เกาหู|เกาพุง|กอด|อุ้ม|จิ้มแก้ม|หอมหัว|\bpett(?:ed|ing)\b|\bpets\b|\bpat(?:s|ted|ting)?\b|\bstrok(?:e|es|ed|ing)\b|\bcuddl(?:e|es|ed|ing)\b|\bhug(?:s|ged|ging)?\b|\bscratch(?:es|ed|ing)?\b/gi, 22],
];
const FOOD = [['berry', /เบอร์รี่|เบอรี่|berr(?:y|ies)/i], ['fish', /ปลา|\bfish\b/i], ['cake', /เค้ก|\bcake\b/i], ['meat', /เนื้อ|สเต็ก|\bmeat\b|\bsteak\b/i], ['kibble', /อาหารเม็ด|kibble/i]];
const GAME = [['hide', /ซ่อนแอบ|hide[- ]and[- ]seek/i], ['walk', /เดินเล่น|\bwalk/i], ['trick', /สอนท่า|\bteach|\btaught|\btrick/i], ['ball', /./]];
const ALIAS = { cat: ['แมว', 'เหมียว', 'cat', 'kitten', 'kitty'], dog: ['หมา', 'สุนัข', 'dog', 'puppy', 'pup'], bunny: ['กระต่าย', 'bunny', 'rabbit'], fox: ['จิ้งจอก', 'fox'], dragon: ['มังกร', 'dragon'], slime: ['สไลม์', 'slime'] };
const NOT_BEFORE = /(?:ไม่|อย่า|ห้าม|ยังไม่ได้|ไม่ได้|ไม่ต้อง|ลืม|อย่าเพิ่ง|n't|\bnot|\bnever|\bforgot to)\s*(?:เพิ่ง|เคย|ทัน|ยอม|ค่อย|ต้อง|อยาก)?\s*$/i;
const ASKING = /หรือยัง|รึยัง|หรือเปล่า|รึเปล่า|ไหม|มั้ย|มั๊ย|\?/;

const latin = (s) => /^[\x20-\x7E]+$/.test(s);
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordRe = (w) => new RegExp(latin(w) ? `\\b${reEsc(w)}\\b` : reEsc(w), 'gi');

/** ตำแหน่งที่พูดถึงน้อง: ชื่อเต็ม ชื่อที่ตัด ๆ ออก หรือชนิดของน้อง */
export function mentions(text, pet, { alias = true } = {}) {
    const base = pet.name.trim(), bare = base.replace(/[ๆฯ\s.!~]+$/u, '');
    // คำเรียกตามชนิด: ชุดสติกเกอร์ใช้ชื่อและคำของตัวเอง บวกคำของสายพันธุ์เมื่อกลุ่มตรงกับสายพันธุ์นั้น (แมว หมา)
    const k = isPack(pet) ? PACKS[pet.pack] : null, kind = pet.image || !alias ? [] : k ? [k.label, ...(k.alias || []), ...(k.group === k.base ? [SPECIES[k.base]?.label, ...(ALIAS[k.base] || [])] : [])] : [SPECIES[pet.species]?.label, ...(ALIAS[pet.species] || [])];
    const words = new Set([base, bare, ...kind].filter(w => w && w.length > 1));
    const at = [];
    for (const w of words) for (const m of text.matchAll(wordRe(w))) at.push([m.index, m.index + m[0].length]);
    return at;
}

/**
 * คืนรายการ { act, item } ตามลำดับที่พิมพ์
 * loose = มาจากคำสั่ง /pet จึงไม่ต้องเอ่ยชื่อน้อง
 */
export function detect(text, pet, { loose = false, alias = true, reach: k = 1, skip = null, others = [] } = {}) {
    const t = String(text || '');
    // others = ตำแหน่งที่เอ่ยถึงน้องตัวอื่นในบ้าน การกระทำเป็นของตัวที่อยู่ใกล้สุด โดยตัวที่ตามหลังคำกริยามาก่อน
    const led = (x) => /(?:พา|ชวน|จับ|take|took|bring)\s*(?:น้อง|เจ้า)?\s*$/i.test(t.slice(Math.max(0, x - 14), x));
    const gap = ([x, y], a, b) => (x < b && a - y <= 12 && led(x) ? 0 : x >= b ? x - b : (a - y) * 2.5 + 1);
    const who = loose ? [] : mentions(t, pet, { alias });
    if (!loose && !who.length) return [];
    const found = [];
    for (const [act, re, reach] of RULES) {
        for (const m of t.matchAll(re)) {
            const a = m.index, b = a + m[0].length;
            if (!loose && !who.some(([x, y]) => (x >= b ? x - b : a - y) <= reach * k)) continue;
            // น้องเป็นคนทำเอง เช่น "โมจิเดินเล่น" ไม่ใช่การดูแล แต่ "พาโมจิไปเดินเล่น" ใช่
            if (!loose && who.some(([x, y]) => a >= y && a - y <= 4 && !/(?:พา|ชวน|ให้|จับ|with|take|took|bring)\s*(?:น้อง|เจ้า)?\s*$/i.test(t.slice(Math.max(0, x - 14), x)))) continue;
            if (skip?.(t, a, b)) continue;
            if (others.length) {
                const mine = who.reduce((m1, w) => (gap(w, a, b) < gap(m1, a, b) ? w : m1)), rival = others.find(o => gap(o, a, b) < gap(mine, a, b));
                if (rival && !/^\s*(?:กับ|และ|,|and|&)\s*$/i.test(t.slice(Math.min(rival[1], mine[1]), Math.max(rival[0], mine[0])))) continue;
            }
            if (NOT_BEFORE.test(t.slice(Math.max(0, a - 18), a))) continue;
            // คำถามในวรรคเดียวกัน เช่น "ป้อนหรือยัง" ไม่นับเป็นการทำ
            const rest = t.slice(b).split(/[\n"“”*]/)[0].slice(0, 40);
            if (ASKING.test(rest)) continue;
            const near = t.slice(Math.max(0, a - 30), b + 40);
            const item = act === 'feed' ? FOOD.find(([, r]) => r.test(near))?.[0] || 'any' : act === 'play' ? GAME.find(([, r]) => r.test(near))[0] : '';
            found.push({ act, item, at: a });
            break;
        }
    }
    if (loose && !found.length) {
        const [, act] = [[/นอน|หลับ|sleep/i, 'sleep'], [/เล่น|บอล|play/i, 'play'], [/กิน|อาหาร|ขนม|food|eat/i, 'feed']].find(([r]) => r.test(t)) || [];
        const food = FOOD.find(([, r]) => r.test(t))?.[0];
        if (act || food) found.push({ act: act || 'feed', item: act === 'play' ? GAME.find(([, r]) => r.test(t))[0] : act === 'sleep' ? '' : food || 'any', at: 0 });
    }
    return found.sort((x, y) => x.at - y.at).map(({ act, item }) => ({ act, item }));
}

const MAYBE = /(?:จะ|อยาก|ควร|ถ้า|หาก|คิดว่า|เคย|เมื่อวาน|กำลังจะ|\bwant(?:s|ed)? to|\bwould|\bshould|\bcould|\bmight|\bif|\babout to|\bgoing to|\bused to)\s*\S{0,10}\s*$/i;
/**
 * อ่านบทของตัวละคร: เอาเฉพาะคำบรรยาย ไม่เอาบทพูด และเข้มกว่าข้อความของผู้เล่น
 * done = สิ่งที่ผู้เล่นทำไปแล้วในข้อความก่อนหน้า บทมักเล่าซ้ำ จึงไม่นับอีก
 */
export function detectReply(mes, pet, { alias = true, user = '', done = [], others = () => [] } = {}) {
    const t = String(mes || '').replace(/<(think|thinking|reasoning)>[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, ' ').replace(/["“«「][^"“”«»「」\n]*["”»」]/g, ' … ');
    const me = user && new RegExp(`${reEsc(user)}[^\n.…]{0,14}$|(?:^|[\s*])(?:คุณ|เธอ|you)\s{0,2}$`, 'i');
    const skip = (x, a) => { const pre = x.slice(Math.max(0, a - 26), a); return MAYBE.test(pre) || /ไม่ยอม|ปฏิเสธ|refus/i.test(pre) || (me && me.test(pre)); };
    return detect(t, pet, { alias, reach: .7, skip, others: others(t) }).filter(a => a.act !== 'wake' && !done.includes(a.act)).slice(0, 2);
}

/** ใครเป็นคนทำ: ผู้เล่น สองคนด้วยกัน หรือฝากตัวละครทำ */
export function actorOf(text, names) {
    const n = names.filter(Boolean).map(reEsc).join('|');
    if (/ด้วยกัน|ช่วยกัน|\btogether\b/i.test(text)) return 'both';
    if (n && new RegExp(`(?:ฝาก|วานให้|ขอให้|บอกให้|ใช้ให้)\\s*(?:${n})|\\b(?:ask|asks|asked|let|lets)\\s+(?:${n})\\b`, 'i').test(text)) return 'char';
    if (n && new RegExp(`(?:กับ|พร้อมกับ|\\bwith)\\s*(?:${n})`, 'i').test(text)) return 'both';
    return 'user';
}
