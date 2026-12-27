// วาดน้องทั้งหมดเป็น SVG สไตล์ผ้าสักหลาดเย็บมือ ไม่มีไฟล์รูปภายนอก

// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const { PACKS, isPack, packPose, RETIRED, packsOf, pickPack, GROUPS, kinds, FANTASY, isFantasy } = await import(`./packs.js${V}`);
export { PACKS, isPack, RETIRED, packsOf, pickPack, GROUPS, kinds, FANTASY, isFantasy };
/** ของโปรดของน้อง (ชุดสติกเกอร์กำหนดเองได้ ไม่งั้นใช้ของสายพันธุ์) */
export const favOf = (p) => (!p || p.image ? '' : (isPack(p) && PACKS[p.pack].fav) || SPECIES[p.species]?.fav || '');
/** คำเรียกน้องเป็นภาษาอังกฤษสำหรับส่งให้โมเดล */
export const kindEn = (p) => (isPack(p) ? PACKS[p.pack].en : SPECIES[p.species]?.en);
/** ชื่อชนิดภาษาไทย */
export const kindTh = (p) => (isPack(p) ? PACKS[p.pack].label : SPECIES[p.species]?.label);

export const SPECIES = {
    cat: { label: 'แมว', en: 'cat', fav: 'fish', colors: [
        { base: '#E8A04C', dark: '#B96F24', light: '#FBE3BC' },
        { base: '#6E7C8C', dark: '#465362', light: '#DCE4EA' },
        { base: '#3C3A48', dark: '#24222D', light: '#8D8AA0' },
        { base: '#F1EDE6', dark: '#C9B9A6', light: '#FFFFFF' },
    ] },
    dog: { label: 'หมา', en: 'dog', fav: 'meat', colors: [
        { base: '#C98B55', dark: '#8A5427', light: '#F6E2C8' },
        { base: '#F0DDBF', dark: '#C39A66', light: '#FFF8EB' },
        { base: '#5B4A44', dark: '#382B27', light: '#CDB6A6' },
        { base: '#B9C0C7', dark: '#75808B', light: '#F3F6F8' },
    ] },
    bunny: { label: 'กระต่าย', en: 'rabbit', fav: 'berry', colors: [
        { base: '#F3E9EA', dark: '#D3B4BA', light: '#FFFFFF' },
        { base: '#C7A183', dark: '#92694A', light: '#F4E3D3' },
        { base: '#A9A6BD', dark: '#726E8D', light: '#E9E7F3' },
        { base: '#4A4650', dark: '#2D2A33', light: '#A9A3B3' },
    ] },
    fox: { label: 'จิ้งจอก', en: 'fox', fav: 'berry', colors: [
        { base: '#DE6B35', dark: '#4B2A22', light: '#FFF3E4' },
        { base: '#EFF1F4', dark: '#8FA0B5', light: '#FFFFFF' },
        { base: '#4E4A63', dark: '#25222F', light: '#D9D5E8' },
        { base: '#C9536E', dark: '#5B2136', light: '#FFE9EE' },
    ] },
    dragon: { label: 'มังกรน้อย', en: 'baby dragon', fav: 'meat', colors: [
        { base: '#5DA17A', dark: '#2F6B4C', light: '#F4DE9B' },
        { base: '#C7485B', dark: '#7F2336', light: '#FBD3A6' },
        { base: '#5C7FC4', dark: '#34508C', light: '#DCE7FB' },
        { base: '#494558', dark: '#29263A', light: '#B79CE0' },
    ] },
    slime: { label: 'สไลม์', en: 'slime', fav: 'cake', colors: [
        { base: '#6FC3B4', dark: '#3A8E80', light: '#CDF1EA' },
        { base: '#E58BA8', dark: '#B4567A', light: '#FFDCE7' },
        { base: '#8FA6E8', dark: '#5B72BC', light: '#DDE5FF' },
        { base: '#E6BE4E', dark: '#AD8520', light: '#FFF1BF' },
    ] },
};

export const WEAR = {
    bell: { label: 'ปลอกคอกระดิ่ง', slot: 'neck', price: 25, en: 'a collar with a little bell' },
    scarf: { label: 'ผ้าพันคอ', slot: 'neck', price: 35, en: 'a knitted scarf' },
    bow: { label: 'โบว์', slot: 'neck', price: 30, en: 'a bow tie' },
    glasses: { label: 'แว่นกลม', slot: 'face', price: 40, en: 'round glasses' },
    beret: { label: 'หมวกเบเรต์', slot: 'head', price: 45, en: 'a beret' },
    flowers: { label: 'มงกุฎดอกไม้', slot: 'head', price: 55, en: 'a flower crown' },
    crown: { label: 'มงกุฎทอง', slot: 'head', price: 120, en: 'a tiny gold crown' },
    tag: { label: 'ปลอกคอสลักชื่อ', slot: 'neck', price: 45, en: 'a collar with an engraved name tag' },
    bandana: { label: 'ผ้าพันคอสามเหลี่ยม', slot: 'neck', price: 30, en: 'a triangle bandana' },
    raincoat: { label: 'เสื้อกันฝน', slot: 'neck', price: 50, en: 'a little yellow raincoat' },
    rainhat: { label: 'หมวกกันฝน', slot: 'head', price: 40, en: 'a yellow rain hat' },
    ribbon: { label: 'โบว์จากร้านตัดขน', slot: 'head', price: 0, from: 'ร้านตัดขน', en: 'a bow from the groomer' },
    medal: { label: 'เหรียญชนะเลิศ', slot: 'neck', price: 0, from: 'งานแฟร์สัตว์เลี้ยง', en: 'a first-prize medal' },
    straw: { label: 'หมวกฟาง', slot: 'head', price: 35, en: 'a straw hat' }, cap: { label: 'หมวกแก๊ป', slot: 'head', price: 30, en: 'a baseball cap' }, beanie: { label: 'หมวกไหมพรม', slot: 'head', price: 35, en: 'a knitted beanie with a pom-pom' },
    tophat: { label: 'หมวกทรงสูง', slot: 'head', price: 60, en: 'a top hat' }, chef: { label: 'หมวกเชฟ', slot: 'head', price: 40, en: "a chef's hat" }, bunny: { label: 'ที่คาดผมหูกระต่าย', slot: 'head', price: 45, en: 'a bunny-ear headband' },
    halo: { label: 'วงแหวนนางฟ้า', slot: 'head', price: 80, en: 'a little halo' }, sprout: { label: 'ต้นอ่อนบนหัว', slot: 'head', price: 25, en: 'a tiny sprout on its head' }, grad: { label: 'หมวกรับปริญญา', slot: 'head', price: 70, en: 'a graduation cap' },
    nightcap: { label: 'หมวกนอน', slot: 'head', price: 30, en: 'a nightcap' }, phones: { label: 'หูฟัง', slot: 'head', price: 55, en: 'a pair of headphones' }, pirate: { label: 'หมวกโจรสลัด', slot: 'head', price: 65, en: 'a pirate hat' }, cowboy: { label: 'หมวกคาวบอย', slot: 'head', price: 50, en: 'a cowboy hat' },
    shades: { label: 'แว่นกันแดด', slot: 'face', price: 40, en: 'sunglasses' }, hearts: { label: 'แว่นหัวใจ', slot: 'face', price: 45, en: 'heart-shaped glasses' }, monocle: { label: 'แว่นตาเดียว', slot: 'face', price: 50, en: 'a monocle' }, patch: { label: 'ผ้าปิดตาโจรสลัด', slot: 'face', price: 30, en: 'a pirate eyepatch' }, stache: { label: 'หนวดโง้ง', slot: 'face', price: 25, en: 'a curly fake moustache' },
    tie: { label: 'เนคไท', slot: 'neck', price: 30, en: 'a little necktie' }, pearls: { label: 'สร้อยไข่มุก', slot: 'neck', price: 60, en: 'a pearl necklace' }, bib: { label: 'ผ้ากันเปื้อน', slot: 'neck', price: 20, en: 'a bib with a heart on it' }, lei: { label: 'พวงมาลัยดอกไม้', slot: 'neck', price: 40, en: 'a flower lei' }, sailor: { label: 'ปกกะลาสี', slot: 'neck', price: 45, en: 'a sailor collar' }, locket: { label: 'จี้หัวใจ', slot: 'neck', price: 55, en: 'a heart locket' },
    angel: { label: 'ปีกนางฟ้า', slot: 'back', price: 90, en: 'little angel wings' }, butterfly: { label: 'ปีกผีเสื้อ', slot: 'back', price: 80, en: 'butterfly wings' }, cape: { label: 'ผ้าคลุมฮีโร่', slot: 'back', price: 60, en: 'a red hero cape' }, pack: { label: 'เป้ใบเล็ก', slot: 'back', price: 50, en: 'a little backpack' },
    schoolhat: { label: 'หมวกอนุบาล', slot: 'head', price: 30, en: 'a yellow kindergarten hat' }, ngob: { label: 'งอบ', slot: 'head', price: 35, en: 'a Thai farmer hat' }, chada: { label: 'ชฎา', slot: 'head', price: 110, en: 'a golden Thai crown' }, sweatband: { label: 'ผ้าคาดหัว', slot: 'head', price: 20, en: 'a sweatband' }, helmet: { label: 'หมวกจักรยาน', slot: 'head', price: 45, en: 'a bicycle helmet' },
    horns: { label: 'เขาปีศาจน้อย', slot: 'head', price: 45, en: 'little devil horns' }, wizard: { label: 'หมวกพ่อมด', slot: 'head', price: 65, en: 'a starry wizard hat' }, unicorn: { label: 'เขายูนิคอร์น', slot: 'head', price: 70, en: 'a unicorn horn' }, tiara: { label: 'มงกุฎเจ้าหญิง', slot: 'head', price: 75, en: 'a tiara' },
    cherry: { label: 'เชอร์รี่บนหัว', slot: 'head', price: 30, en: 'a pair of cherries on its head' }, cupcake: { label: 'หมวกคัพเค้ก', slot: 'head', price: 45, en: 'a cupcake hat' }, strawberry: { label: 'หมวกสตรอว์เบอร์รี', slot: 'head', price: 45, en: 'a strawberry hat' }, sakurapin: { label: 'กิ๊บซากุระ', slot: 'head', price: 25, en: 'a cherry-blossom hair clip' }, eggshell: { label: 'หมวกเปลือกไข่', slot: 'head', price: 35, en: 'an eggshell hat' },
    catears: { label: 'ที่คาดผมหูแมว', slot: 'head', price: 40, en: 'a cat-ear headband' }, earmuffs: { label: 'ที่ปิดหูกันหนาว', slot: 'head', price: 40, en: 'fluffy earmuffs' }, towel: { label: 'ผ้าเช็ดตัวโพกหัว', slot: 'head', price: 25, en: 'a towel wrapped around its head' },
    clown: { label: 'จมูกแดง', slot: 'face', price: 20, en: 'a red clown nose' }, mask: { label: 'หน้ากากอนามัย', slot: 'face', price: 20, en: 'a little face mask' }, bandaid: { label: 'พลาสเตอร์แปะจมูก', slot: 'face', price: 15, en: 'a plaster across its nose' }, starcheek: { label: 'ดาวแปะแก้ม', slot: 'face', price: 25, en: 'star stickers on its cheeks' },
    scout: { label: 'ผ้าพันคอลูกเสือ', slot: 'neck', price: 30, en: 'a scout neckerchief' }, sabai: { label: 'สไบ', slot: 'neck', price: 60, en: 'a Thai sabai sash' }, whistle: { label: 'นกหวีด', slot: 'neck', price: 25, en: 'a whistle on a lanyard' }, amulet: { label: 'จี้อัญมณี', slot: 'neck', price: 65, en: 'a gemstone amulet' }, candy: { label: 'สร้อยลูกกวาด', slot: 'neck', price: 35, en: 'a candy necklace' },
    randoseru: { label: 'กระเป๋านักเรียน', slot: 'back', price: 55, en: 'a red school backpack' }, dragonwings: { label: 'ปีกมังกร', slot: 'back', price: 95, en: 'little dragon wings' }, batwings: { label: 'ปีกค้างคาว', slot: 'back', price: 70, en: 'bat wings' }, sword: { label: 'ดาบสะพายหลัง', slot: 'back', price: 75, en: 'a toy sword on its back' }, balloon: { label: 'ลูกโป่งผูกหลัง', slot: 'back', price: 30, en: 'a balloon tied to its back' },
    // ได้จากการฉลองเทศกาล ซื้อไม่ได้
    party: { label: 'หมวกปาร์ตี้', slot: 'head', price: 0, from: 'ปีใหม่', en: 'a party hat' },
    malai: { label: 'พวงมาลัยดอกมะลิ', slot: 'neck', price: 0, from: 'สงกรานต์', en: 'a jasmine garland' },
    witch: { label: 'หมวกแม่มด', slot: 'head', price: 0, from: 'ฮาโลวีน', en: 'a witch hat' },
    santa: { label: 'หมวกซานต้า', slot: 'head', price: 0, from: 'คริสต์มาส', en: 'a Santa hat' },
};

const INK = '#2A2430';
const PALE = '#F6E7CF'; // เส้นหน้าบนตัวสีเข้ม
const isDark = (hex) => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 95; };

/** ชิ้นผ้า: เงาหนาด้านล่าง + ตัวผ้า + รอยเย็บด้านใน */
function felt(d, fill, edge, cx, cy, s = 0.88, stitch = 'rgba(255,255,255,.55)') {
    const k = `translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`;
    return `<path d="${d}" fill="${edge}" transform="translate(0 2.6)"/><path d="${d}" fill="${fill}"/>`
        + (s ? `<path d="${d}" transform="${k}" fill="none" stroke="${stitch}" stroke-width="1.7" stroke-dasharray="4.5 4" stroke-linecap="round"/>` : '');
}
const ell = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
const mirror = (svg) => `<g transform="translate(200 0) scale(-1 1)">${svg}</g>`;

function eyes(mood, y, night = false, dx = 21) {
    const l = 100 - dx, r = 100 + dx;
    const line = night ? PALE : INK;
    const st = `fill="none" stroke="${line}" stroke-width="4" stroke-linecap="round"`;
    if (mood === 'sleep') return `<g ${st}><path d="M${l - 8} ${y}q8 7 16 0"/><path d="M${r - 8} ${y}q8 7 16 0"/></g>`;
    if (mood === 'happy') return `<g ${st}><path d="M${l - 8} ${y + 4}q8 -11 16 0"/><path d="M${r - 8} ${y + 4}q8 -11 16 0"/></g>`;
    const eye = (x) => `<g class="eye">${night ? `<ellipse cx="${x}" cy="${y}" rx="10" ry="11.500" fill="${PALE}"/>` : ''}<ellipse cx="${x}" cy="${y}" rx="7" ry="8.6" fill="${INK}"/><circle cx="${x + 2.4}" cy="${y - 3}" r="2.6" fill="#fff"/><circle cx="${x - 2.4}" cy="${y + 3.2}" r="1.3" fill="#fff" opacity=".8"/></g>`;
    let s = eye(l) + eye(r);
    if (mood === 'sad') {
        s += `<g ${st} stroke-width="3"><path d="M${l - 9} ${y - 12}l12 -5"/><path d="M${r + 9} ${y - 12}l-12 -5"/></g>`
            + `<path d="M${r + 9} ${y + 8}q5 8 0 10q-5 -2 0 -10Z" fill="#8CC6E8"/>`;
    }
    return s;
}

function mouth(mood, y, night = false) {
    const line = night ? PALE : INK;
    const st = `fill="none" stroke="${line}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;
    if (mood === 'sad') return `<path d="M94 ${y + 6}q6 -6 12 0" ${st}/>`;
    if (mood === 'eat' || mood === 'happy') return `<path d="M91 ${y + 1}q9 3 18 0q-1 13 -9 13t-9 -13Z" fill="#8E2F45" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M95.500 ${y + 10}q4.500 -4 9 0q-2 4 -4.500 4t-4.500 -4Z" fill="#F08A9B"/>`;
    return `<path d="M90 ${y + 1}q5 6 10 0q5 6 10 0" ${st}/>`;
}
const cheeks = (y, dx, c = '#F08A9B') => `<ellipse cx="${100 - dx}" cy="${y}" rx="7" ry="4.500" fill="${c}" opacity=".55"/><ellipse cx="${100 + dx}" cy="${y}" rx="7" ry="4.500" fill="${c}" opacity=".55"/>`;

const BODY = 'M100 100C132 100 144 134 144 156C144 176 128 184 100 184C72 184 56 176 56 156C56 134 68 100 100 100Z';
const HEAD = 'M100 46C132 46 150 64 150 88C150 114 128 126 100 126C72 126 50 114 50 88C50 64 68 46 100 46Z';

const paws = (c, e) => felt(ell(82, 178, 14, 8.5), c, e, 82, 178, 0) + felt(ell(118, 178, 14, 8.5), c, e, 118, 178, 0);

function earsFor(sp, c) {
    if (sp === 'cat') {
        const e = felt('M54 82C50 60 50 38 55 30Q58 26 64 30C76 38 86 46 94 54Z', c.base, c.dark, 68, 56, 0) + `<path d="M61 62C59 50 59 44 61 41C68 45 75 50 80 55Z" fill="#E99AA5"/>`;
        return e + mirror(e);
    }
    if (sp === 'fox') {
        const e = felt('M52 84C44 58 42 34 47 22Q50 16 57 22C72 34 86 44 94 56Z', c.base, c.dark, 64, 52, 0) + `<path d="M43.500 38Q43 28 47 22Q50 16 57 22L68 31Q56 40 43.500 38Z" fill="${c.dark}"/><path d="M58 64C54 54 54 50 55 46C64 46 72 50 78 56Z" fill="${c.light}"/>`;
        return e + mirror(e);
    }
    if (sp === 'bunny') {
        const e = `<g transform="rotate(-9 78 60)">${felt(ell(77, 28, 13.5, 38), c.base, c.dark, 77, 28, 0)}<ellipse cx="77" cy="30" rx="6.500" ry="27" fill="#F0B3BC"/></g>`;
        return `<g class="ear">${e}</g>` + mirror(`<g transform="rotate(-13 78 60)">${e}</g>`);
    }
    if (sp === 'dragon') {
        const h = felt('M66 58C58 46 56 34 62 22C70 30 82 40 88 50Z', c.light, c.dark, 70, 42, 0);
        const f = felt('M54 84C40 82 32 74 28 64C40 62 52 66 60 74Z', c.dark, c.dark, 44, 74, 0);
        return h + mirror(h) + f + mirror(f) + felt('M90 50Q94 28 100 28Q106 28 110 50Z', c.dark, c.dark, 100, 44, 0);
    }
    return '';
}

function earsFront(sp, c) {
    if (sp !== 'dog') return '';
    const e = felt('M66 52C46 50 34 68 34 90C34 106 42 114 50 110C60 104 58 82 72 66Z', c.dark, 'rgba(0,0,0,.28)', 50, 82, 0.8, 'rgba(255,255,255,.35)');
    return `<g class="ear">${e}</g>` + mirror(e);
}

function tailFor(sp, c) {
    const wrap = (s, o) => `<g class="tail" style="transform-origin:${o}">${s}</g>`;
    if (sp === 'cat') return wrap(`<path d="M136 168C168 172 176 146 162 130C156 122 164 114 170 118" fill="none" stroke="${c.dark}" stroke-width="16" stroke-linecap="round" transform="translate(0 2.600)"/><path d="M136 168C168 172 176 146 162 130C156 122 164 114 170 118" fill="none" stroke="${c.base}" stroke-width="15" stroke-linecap="round"/><path d="M146 168C168 166 170 146 162 132" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="1.700" stroke-dasharray="4.500 4" stroke-linecap="round"/>`, '138px 168px');
    if (sp === 'dog') return wrap(felt('M134 164C150 164 164 152 166 136C178 142 176 170 146 178Z', c.base, c.dark, 156, 160, 0), '138px 170px');
    if (sp === 'bunny') return wrap(felt(ell(145, 164, 15, 14), c.light, c.dark, 145, 164, 0.72, 'rgba(0,0,0,.15)'), '138px 166px');
    if (sp === 'fox') return wrap(felt('M130 178C156 184 188 172 188 138C188 122 180 112 172 104C172 126 150 132 138 152Z', c.base, c.dark, 162, 148, 0.8) + `<path d="M188 138C188 122 180 112 172 104C171.500 114 167 121 160 127Q176 124 188 138Z" fill="${c.light}"/>`, '136px 172px');
    if (sp === 'dragon') return wrap(felt('M130 180C156 184 174 170 172 146L184 146L168 122L154 146L162 146C160 160 146 164 134 160Z', c.base, c.dark, 156, 160, 0), '136px 170px');
    return '';
}

function wearHead(id, y) {
    // y = ตำแหน่งยอดหัว
    if (id === 'beret') return `<g transform="translate(0 ${y})">${felt('M58 10C54 -10 80 -22 108 -18C136 -14 150 2 142 12C126 4 78 2 58 10Z', '#A83A56', '#6E1F36', 102, -3, 0.82)}<path d="M108 -17q-1 -9 5 -12" stroke="#6E1F36" stroke-width="5" stroke-linecap="round" fill="none"/></g>`;
    if (id === 'crown') return `<g transform="translate(0 ${y})">${felt('M76 8L70 -20L88 -8L100 -28L112 -8L130 -20L124 8Q100 0 76 8Z', '#EDB93B', '#A87610', 100, -6, 0)}<circle cx="100" cy="-6" r="4.500" fill="#C8466B"/><circle cx="84" cy="-2" r="3" fill="#5C7FC4"/><circle cx="116" cy="-2" r="3" fill="#5C7FC4"/></g>`;
    if (id === 'santa') return `<g transform="translate(0 ${y})">${felt('M62 8C60 -20 84 -40 112 -38C136 -36 150 -20 154 2C146 -6 138 -10 132 -10C138 -2 140 4 138 8Z', '#C8384E', '#7F2336', 108, -10, .84)}${felt('M56 8Q100 -8 144 8Q149 14 143 20Q100 6 57 20Q51 14 56 8Z', '#FBF8F2', '#D5CEC6', 100, 8, 0)}${felt(ell(154, 6, 9.5, 9.5), '#FBF8F2', '#D5CEC6', 154, 6, 0)}</g>`;
    if (id === 'witch') return `<g transform="translate(0 ${y})">${felt('M48 12Q100 -10 152 12Q156 20 146 21Q100 8 54 21Q44 20 48 12Z', '#4B3A66', '#2A2038', 100, 10, 0)}${felt('M70 8L92 -40Q100 -50 116 -46L108 -34L130 8Q100 -2 70 8Z', '#5B4680', '#2A2038', 102, -14, .82)}<path d="M72 4Q100 -7 128 4L125 -5Q100 -15 76 -5Z" fill="#E8833A"/><rect x="94" y="-12" width="12" height="11" rx="2" fill="none" stroke="#F2C14E" stroke-width="3"/></g>`;
    if (id === 'schoolhat') return `<g transform="translate(0 ${y})">${felt('M44 12Q100 -4 156 12Q160 20 150 22Q100 8 50 22Q40 20 44 12Z', '#F7D24A', '#B48A12', 100, 12, 0)}${felt('M66 10C66 -18 84 -26 100 -26C116 -26 134 -18 134 10Q100 0 66 10Z', '#F9DC6A', '#B48A12', 100, -8, .84)}<path d="M67 5Q100 -5 133 5L133 -2Q100 -12 67 -2Z" fill="#34508C"/></g>`;
    if (id === 'ngob') return `<g transform="translate(0 ${y})">${felt('M100 -36L166 14Q100 0 34 14Z', '#D9B36A', '#8F6B2A', 100, -4, .88)}<path d="M100 -36L78 8M100 -36L122 8M100 -36V4M66 -8Q100 -18 134 -8" fill="none" stroke="#8F6B2A" stroke-width="1.400" opacity=".6"/><circle cx="100" cy="-36" r="4" fill="#8F6B2A"/></g>`;
    if (id === 'chada') { const side = felt('M72 6C60 0 58 -14 64 -24C70 -16 76 -8 80 2Z', '#EDB93B', '#A87610', 70, -8, 0); return `<g transform="translate(0 ${y})">${side}${mirror(side)}${felt('M90 -24Q100 -28 110 -24L100 -66Z', '#EDB93B', '#A87610', 100, -40, 0)}${felt('M80 -8Q100 -14 120 -8L112 -26Q100 -30 88 -26Z', '#F2C94E', '#A87610', 100, -18, 0)}${felt('M68 10Q100 0 132 10L124 -8Q100 -14 76 -8Z', '#EDB93B', '#A87610', 100, 0, 0)}<circle cx="100" cy="-1" r="4" fill="#C8384E"/><circle cx="84" cy="1" r="2.600" fill="#3F9A6A"/><circle cx="116" cy="1" r="2.600" fill="#3F9A6A"/><circle cx="100" cy="-19" r="2.600" fill="#C8384E"/></g>`; }
    if (id === 'sweatband') return `<g transform="translate(0 ${y})">${felt('M52 30Q100 12 148 30L148 41Q100 23 52 41Z', '#E0607F', '#94304E', 100, 30, 0)}<path d="M54 35.500Q100 17.500 146 35.500" fill="none" stroke="#fff" stroke-width="2.400" opacity=".85"/></g>`;
    if (id === 'helmet') return `<g transform="translate(0 ${y})">${felt('M56 14C52 -18 78 -36 104 -34C132 -32 150 -10 144 14Q100 2 56 14Z', '#6FA8DC', '#3F6FA8', 100, -8, .86)}<path d="M80 -22q8 14 4 28M100 -28q6 16 2 32M120 -22q4 12 -2 26" fill="none" stroke="#3F6FA8" stroke-width="5" stroke-linecap="round"/></g>`;
    if (id === 'horns') { const hn = felt('M72 6C62 -8 60 -24 70 -34C72 -20 80 -12 88 -2Z', '#C8384E', '#7F2336', 74, -12, 0); return `<g transform="translate(0 ${y})">${hn}${mirror(hn)}</g>`; }
    if (id === 'wizard') return `<g transform="translate(0 ${y})">${felt('M70 8L96 -46Q104 -58 124 -52L113 -40L130 8Q100 -2 70 8Z', '#4F74C4', '#263E78', 102, -14, .82)}${felt('M44 12Q100 -8 156 12Q160 20 150 21Q100 8 50 21Q40 20 44 12Z', '#3F5FA8', '#263E78', 100, 10, 0)}<path d="M92 -22l1.800 4l4.200 .5l-3.200 3l.9 4.300l-3.700 -2.200l-3.700 2.200l.9 -4.300l-3.200 -3l4.200 -.5ZM110 -6l1.300 2.800l3 .4l-2.200 2.100l.6 3l-2.700 -1.500l-2.700 1.500l.6 -3l-2.200 -2.100l3 -.4Z" fill="#F2C14E"/></g>`;
    if (id === 'unicorn') return `<g transform="translate(0 ${y})">${felt('M92 4L100 -46L108 4Q100 0 92 4Z', '#FBE9A9', '#D9A93A', 100, -14, 0)}<path d="M94.500 -8l11 -5M96 -20l8 -4M97.500 -31l5 -2.500" stroke="#D9A93A" stroke-width="1.800" stroke-linecap="round"/><circle cx="88" cy="4" r="5" fill="#F28BAA"/><circle cx="112" cy="4" r="5" fill="#8FB4E8"/><circle cx="100" cy="6" r="5" fill="#C9B6E8"/></g>`;
    if (id === 'tiara') return `<g transform="translate(0 ${y})">${felt('M72 8L70 -6L82 2L90 -14L100 0L110 -14L118 2L130 -6L128 8Q100 0 72 8Z', '#F4F1FA', '#A9A2C0', 100, -2, 0)}<path d="M100 3C96 0 95 -2 95 -4A2.800 2.800 0 0 1 100 -5A2.800 2.800 0 0 1 105 -4C105 -2 104 0 100 3Z" fill="#E0607F"/><circle cx="90" cy="-14" r="2.400" fill="#8FB4E8"/><circle cx="110" cy="-14" r="2.400" fill="#8FB4E8"/></g>`;
    if (id === 'cherry') return `<g transform="translate(0 ${y})"><path d="M100 6Q96 -14 86 -20M100 6Q106 -12 116 -16" fill="none" stroke="#4C8A63" stroke-width="2.800" stroke-linecap="round"/><path d="M100 4q10 -10 20 -6q-8 8 -20 6Z" fill="#7FC27E"/>${felt(ell(84, -26, 9.5, 9.5), '#D63A4A', '#8F1F2B', 84, -26, 0)}${felt(ell(118, -22, 9.5, 9.5), '#D63A4A', '#8F1F2B', 118, -22, 0)}<circle cx="81" cy="-29" r="2.400" fill="#fff" opacity=".7"/><circle cx="115" cy="-25" r="2.400" fill="#fff" opacity=".7"/></g>`;
    if (id === 'cupcake') return `<g transform="translate(0 ${y})">${felt(ell(100, -34, 5.5, 5.5), '#D63A4A', '#8F1F2B', 100, -34, 0)}${felt('M80 -8C74 -16 82 -24 90 -20C92 -32 108 -32 110 -20C118 -24 126 -16 120 -8Z', '#FFF6E0', '#D9CDB0', 100, -16, 0)}${felt('M80 8L83 -9H117L120 8Q100 2 80 8Z', '#F7B6CB', '#C8466B', 100, 0, 0)}<path d="M90 -8l1 13M100 -8v11M110 -8l-1 13" stroke="#C8466B" stroke-width="1.600" opacity=".6"/></g>`;
    if (id === 'strawberry') return `<g transform="translate(0 ${y})">${felt('M60 12C56 -14 78 -36 100 -36C122 -36 144 -14 140 12Q100 2 60 12Z', '#E0403F', '#A82A2A', 100, -10, .86)}<g fill="#FBE9A9">${[[78, -6], [92, -18], [108, -18], [122, -6], [100, -4], [86, 4], [114, 4]].map(([x, yy]) => `<ellipse cx="${x}" cy="${yy}" rx="1.800" ry="2.600"/>`).join('')}</g><path d="M100 -44l5 8l10 -3l-5 9l5 7l-15 -3l-15 3l5 -7l-5 -9l10 3Z" fill="#4C8A63"/></g>`;
    if (id === 'sakurapin') { const fl = (x, yy, k) => `<g transform="translate(${x} ${yy}) scale(${k})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-6" rx="4.600" ry="6.400" fill="#F7B6CB" transform="rotate(${a})"/>`).join('')}<circle r="3" fill="#E0607F"/></g>`; return `<g transform="translate(0 ${y})">${fl(134, 16, 1.300)}${fl(146, 30, .8)}</g>`; }
    if (id === 'eggshell') return `<g transform="translate(0 ${y})">${felt('M62 12L72 0L82 10L92 -2L100 8L108 -2L118 10L128 0L138 12C140 -20 120 -38 100 -38C80 -38 60 -20 62 12Z', '#FFF6E0', '#D9CDB0', 100, -12, 0)}<circle cx="86" cy="-18" r="4" fill="#F7B6CB"/><circle cx="110" cy="-24" r="3.400" fill="#BFE3EF"/><circle cx="118" cy="-10" r="3" fill="#C9E8C4"/></g>`;
    if (id === 'catears') { const ear = felt('M68 4L72 -26L94 -6Z', '#3C3A48', '#1D1C24', 78, -10, 0) + '<path d="M74 -4L76 -18L87 -7Z" fill="#F28BAA"/>'; return `<g transform="translate(0 ${y})">${ear}${mirror(ear)}<path d="M58 16Q100 -12 142 16" fill="none" stroke="#3C3A48" stroke-width="5" stroke-linecap="round"/></g>`; }
    if (id === 'earmuffs') return `<g transform="translate(0 ${y})"><path d="M48 34Q46 -12 100 -12Q154 -12 152 34" fill="none" stroke="#C9B6E8" stroke-width="5.500" stroke-linecap="round"/>${felt(ell(46, 36, 12.5, 12.5), '#F4F1FA', '#C9C4D4', 46, 36, .7)}${felt(ell(154, 36, 12.5, 12.5), '#F4F1FA', '#C9C4D4', 154, 36, .7)}</g>`;
    if (id === 'towel') return `<g transform="translate(0 ${y})">${felt('M60 12C56 -12 70 -30 92 -32C104 -48 130 -46 132 -28C144 -18 146 -2 140 12Q100 2 60 12Z', '#BFE3EF', '#7CB6CC', 100, -10, .84)}<path d="M92 -32q14 2 22 14M70 -6q30 -12 62 -2" fill="none" stroke="#7CB6CC" stroke-width="1.800" opacity=".7"/></g>`;
    if (id === 'straw') return `<g transform="translate(0 ${y})">${felt('M40 12Q100 -6 160 12Q166 20 154 22Q100 8 46 22Q34 20 40 12Z', '#E9C97A', '#B08A3A', 100, 12, 0)}${felt('M68 10C68 -16 84 -24 100 -24C116 -24 132 -16 132 10Q100 0 68 10Z', '#F1D58C', '#B08A3A', 100, -8, .84)}<path d="M69 5Q100 -5 131 5L131 -3Q100 -13 69 -3Z" fill="#C8466B"/></g>`;
    if (id === 'cap') return `<g transform="translate(0 ${y})"><path d="M100 2Q142 -2 166 14Q142 22 104 14Z" fill="#34508C"/>${felt('M64 10C62 -16 82 -28 100 -28C118 -28 138 -16 136 10Q100 0 64 10Z', '#5C7FC4', '#34508C', 100, -10, .84)}<circle cx="100" cy="-28" r="3.500" fill="#34508C"/></g>`;
    if (id === 'beanie') return `<g transform="translate(0 ${y})">${felt(ell(100, -34, 9, 9), '#F4F1FA', '#C9C4D4', 100, -34, 0)}${felt('M62 12C58 -18 80 -32 100 -32C120 -32 142 -18 138 12Q100 2 62 12Z', '#6CAE8B', '#3F7A5C', 100, -10, .84)}${felt('M58 8Q100 -6 142 8Q146 16 140 20Q100 8 60 20Q54 16 58 8Z', '#F4F1FA', '#C9C4D4', 100, 10, 0)}</g>`;
    if (id === 'tophat') return `<g transform="translate(0 ${y})">${felt('M74 8L72 -40Q100 -48 128 -40L126 8Q100 0 74 8Z', '#3A3442', '#17131C', 100, -16, .84)}<path d="M74 3Q100 -5 126 3L126.500 -5Q100 -13 73.500 -5Z" fill="#C8466B"/>${felt('M50 10Q100 -4 150 10Q154 17 146 19Q100 7 54 19Q46 17 50 10Z', '#2A2430', '#17131C', 100, 10, 0)}</g>`;
    if (id === 'chef') return `<g transform="translate(0 ${y})">${felt(ell(80, -18, 15, 15), '#FBF8F2', '#D5CEC6', 80, -18, 0)}${felt(ell(120, -18, 15, 15), '#FBF8F2', '#D5CEC6', 120, -18, 0)}${felt(ell(100, -27, 17, 17), '#FBF8F2', '#D5CEC6', 100, -27, 0)}${felt('M72 10L72 -12Q100 -18 128 -12L128 10Q100 2 72 10Z', '#FBF8F2', '#D5CEC6', 100, 0, 0)}</g>`;
    if (id === 'bunny') { const ear = felt('M78 0C68 -28 70 -54 80 -56C90 -54 94 -28 90 -2Z', '#FBF8F2', '#D5CEC6', 81, -28, 0) + '<path d="M80 -8C75 -26 76 -44 80 -48C84 -44 86 -26 84 -8Z" fill="#F7B6CB"/>'; return `<g transform="translate(0 ${y})">${ear}${mirror(ear)}<path d="M58 16Q100 -12 142 16" fill="none" stroke="#F7B6CB" stroke-width="5.500" stroke-linecap="round"/></g>`; }
    if (id === 'halo') return `<g transform="translate(0 ${y})"><ellipse cx="100" cy="-20" rx="30" ry="9" fill="#F2C14E" opacity=".22"/><ellipse cx="100" cy="-20" rx="25" ry="6.500" fill="none" stroke="#F2C14E" stroke-width="5"/><ellipse cx="100" cy="-21" rx="25" ry="6.500" fill="none" stroke="#FBE9A9" stroke-width="1.600"/></g>`;
    if (id === 'sprout') return `<g transform="translate(0 ${y})"><path d="M100 8V-14" stroke="#4C8A63" stroke-width="3.400" stroke-linecap="round"/>${felt('M100 -14C90 -32 74 -26 76 -16C82 -8 94 -9 100 -14Z', '#7FC27E', '#4C8A63', 88, -18, 0)}${felt('M100 -14C110 -32 126 -26 124 -16C118 -8 106 -9 100 -14Z', '#93D08F', '#4C8A63', 112, -18, 0)}</g>`;
    if (id === 'grad') return `<g transform="translate(0 ${y})">${felt('M70 10C70 -4 84 -12 100 -12C116 -12 130 -4 130 10Q100 0 70 10Z', '#2A2430', '#17131C', 100, 0, 0)}${felt('M50 -14L100 -30L150 -14L100 2Z', '#3A3442', '#17131C', 100, -14, 0)}<path d="M100 -14L140 -7V10" fill="none" stroke="#F2C14E" stroke-width="2.600" stroke-linecap="round"/><path d="M136 10h8l1 12h-10Z" fill="#F2C14E"/><circle cx="100" cy="-14" r="3" fill="#F2C14E"/></g>`;
    if (id === 'nightcap') return `<g transform="translate(0 ${y})">${felt('M62 12C60 -14 84 -30 110 -28C134 -26 152 -4 162 22C152 13 143 8 136 8Q100 0 62 12Z', '#7F9BD6', '#4A66A8', 104, -6, .84)}${felt('M58 8Q100 -6 142 8Q146 16 140 20Q100 8 60 20Q54 16 58 8Z', '#FBF8F2', '#D5CEC6', 100, 10, 0)}${felt(ell(162, 26, 8.5, 8.5), '#FBF8F2', '#D5CEC6', 162, 26, 0)}</g>`;
    if (id === 'phones') return `<g transform="translate(0 ${y})"><path d="M48 34Q46 -12 100 -12Q154 -12 152 34" fill="none" stroke="#3A3442" stroke-width="6" stroke-linecap="round"/>${felt('M38 26a8 8 0 0 1 16 0v16a8 8 0 0 1 -16 0Z', '#E0607F', '#94304E', 46, 34, 0)}${felt('M146 26a8 8 0 0 1 16 0v16a8 8 0 0 1 -16 0Z', '#E0607F', '#94304E', 154, 34, 0)}</g>`;
    if (id === 'pirate') return `<g transform="translate(0 ${y})">${felt('M46 12Q58 -28 100 -32Q142 -28 154 12Q100 -4 46 12Z', '#2A2430', '#17131C', 100, -6, .86)}<path d="M50 9Q100 -7 150 9" fill="none" stroke="#F2C14E" stroke-width="2.600"/><circle cx="100" cy="-14" r="6.500" fill="#F4F1FA"/><path d="M90 -4l20 -8M90 -12l20 8" stroke="#F4F1FA" stroke-width="2.600" stroke-linecap="round"/><circle cx="97.500" cy="-15" r="1.400" fill="#2A2430"/><circle cx="102.500" cy="-15" r="1.400" fill="#2A2430"/></g>`;
    if (id === 'cowboy') return `<g transform="translate(0 ${y})">${felt('M34 8Q60 24 100 14Q140 24 166 8Q150 0 132 6Q100 -2 68 6Q50 0 34 8Z', '#B5763F', '#7A4A1E', 100, 10, 0)}${felt('M70 8C68 -20 82 -30 92 -22Q100 -16 108 -22C118 -30 132 -20 130 8Q100 0 70 8Z', '#C98F5B', '#7A4A1E', 100, -8, .84)}<path d="M70 4Q100 -5 130 4L130 -2Q100 -11 70 -2Z" fill="#7A4A1E"/></g>`;
    if (id === 'rainhat') return `<g transform="translate(0 ${y})">${felt('M50 14Q100 -4 150 14Q156 22 146 24Q100 10 54 24Q44 22 50 14Z', '#F2C230', '#B48A12', 100, 14, 0)}${felt('M66 12C64 -18 84 -32 100 -32C116 -32 136 -18 134 12Q100 0 66 12Z', '#F7D24A', '#B48A12', 100, -10, .84)}</g>`;
    if (id === 'ribbon') return `<g transform="translate(136 ${y + 16}) rotate(-16) scale(.58) translate(-100 -6)">${felt('M100 6C88 -8 74 -8 72 -4C69 4 69 12 73 18C78 21 90 16 100 8C110 16 122 21 127 18C131 12 131 4 128 -4C126 -8 112 -8 100 6Z', '#F28BAA', '#B8496C', 100, 6, 0.78)}${felt(ell(100, 7, 6.5, 7), '#F7B3C8', '#B8496C', 100, 7, 0)}</g>`;
    if (id === 'party') return `<g transform="translate(0 ${y})">${felt('M74 9L100 -42L126 9Q100 0 74 9Z', '#5C9BD6', '#2F5E93', 100, -8, 0)}<path d="M80 -3Q100 -10 120 -3L115 -13Q100 -19 85 -13ZM91 -25Q100 -29 109 -25L105 -33Q100 -35 95 -33Z" fill="#F2C14E"/><g fill="#C8466B">${[0, 45, 90, 135].map(a => `<rect x="-2" y="-9" width="4" height="18" rx="2" transform="translate(100 -44) rotate(${a})"/>`).join('')}</g></g>`;
    if (id === 'flowers') {
        const fl = (x, yy, c, r = 1) => `<g transform="translate(${x} ${yy}) scale(${r})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-6" rx="4.600" ry="6" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="3.600" fill="#EDB93B"/></g>`;
        return `<g transform="translate(0 ${y})"><path d="M58 18Q100 -12 142 18" fill="none" stroke="#4C8A63" stroke-width="6" stroke-linecap="round"/>${fl(62, 15, '#F4F1FA')}${fl(80, 5, '#E58BA8', 1.150)}${fl(100, 1, '#F4F1FA', 1.250)}${fl(120, 5, '#8FA6E8', 1.150)}${fl(138, 15, '#E58BA8')}</g>`;
    }
    return '';
}
/** ของที่สะพายหรือติดหลัง วาดก่อนตัว จึงโผล่ออกมาสองข้าง */
function wearBack(id) {
    if (id === 'angel') { const w = felt('M62 126C38 106 18 108 8 122C22 124 24 132 16 140C30 140 34 146 28 154C44 154 56 148 64 140Z', '#FBF8F2', '#D5CEC6', 36, 132, 0) + '<path d="M22 126q12 2 22 8M26 142q10 0 20 2" fill="none" stroke="#D5CEC6" stroke-width="1.800" stroke-linecap="round"/>'; return `<g class="wing">${w}</g>${mirror(w)}`; }
    if (id === 'butterfly') { const w = felt('M64 138C42 140 24 152 30 166C36 176 58 164 66 148Z', '#F7B6CB', '#C8466B', 46, 154, 0) + felt('M64 128C44 94 12 92 10 116C8 134 36 140 64 138Z', '#C9B6E8', '#8A6FC4', 36, 118, .8) + '<circle cx="30" cy="114" r="5" fill="#fff" opacity=".8"/><circle cx="44" cy="156" r="3.500" fill="#fff" opacity=".8"/>'; return `<g class="wing">${w}</g>${mirror(w)}`; }
    if (id === 'cape') return felt('M68 108Q100 98 132 108L164 182Q100 194 36 182Z', '#C8384E', '#7F2336', 100, 148, .92);
    if (id === 'randoseru') return `${felt('M38 122a8 8 0 0 1 16 0v34a8 8 0 0 1 -16 0Z', '#8F1F2B', '#5E121B', 46, 140, 0)}${felt('M146 122a8 8 0 0 1 16 0v34a8 8 0 0 1 -16 0Z', '#8F1F2B', '#5E121B', 154, 140, 0)}${felt('M54 106Q100 90 146 106L150 164Q100 174 50 164Z', '#D63A4A', '#8F1F2B', 100, 134, .9)}<path d="M90 98q10 -12 20 0" fill="none" stroke="#8F1F2B" stroke-width="4.500" stroke-linecap="round"/>`;
    if (id === 'dragonwings') { const w = felt('M66 134C44 128 26 112 20 92C32 96 36 94 40 88C48 96 54 96 60 92C64 108 70 120 78 128Z', '#8A6FC4', '#4F3A8A', 50, 112, 0) + '<path d="M40 90q10 22 30 38M24 96q16 20 42 34" fill="none" stroke="#4F3A8A" stroke-width="1.600" opacity=".6"/>'; return `<g class="wing">${w}</g>${mirror(w)}`; }
    if (id === 'batwings') { const w = felt('M64 128C50 110 30 102 6 106C16 114 18 122 14 132C24 128 32 130 36 140C42 132 50 134 58 144Z', '#3A3442', '#17131C', 38, 124, 0); return `<g class="wing">${w}</g>${mirror(w)}`; }
    if (id === 'sword') return `<g transform="rotate(-38 100 140)"><rect x="96" y="66" width="8" height="124" rx="3" fill="#C9D2D8" stroke="#7F8A92" stroke-width="1.400"/><rect x="83" y="76" width="34" height="8" rx="3.500" fill="#EDB93B" stroke="#A87610" stroke-width="1.400"/><rect x="96.500" y="52" width="7" height="24" rx="3" fill="#7A4A1E"/><circle cx="100" cy="50" r="5.500" fill="#EDB93B" stroke="#A87610" stroke-width="1.400"/></g>`;
    if (id === 'balloon') return `<path d="M140 132Q162 112 167 80" fill="none" stroke="#8A8275" stroke-width="1.600"/>${felt(ell(168, 60, 15, 18), '#E0607F', '#94304E', 168, 60, 0)}<path d="M164 78h8l-4 5Z" fill="#94304E"/><ellipse cx="162" cy="52" rx="3.500" ry="5.500" fill="#fff" opacity=".5"/>`;
    if (id === 'pack') return `${felt('M38 126a10 10 0 0 1 20 -2v34a10 10 0 0 1 -20 0Z', '#5C93BC', '#3F6FA8', 48, 142, 0)}${felt('M142 124a10 10 0 0 1 20 2v32a10 10 0 0 1 -20 0Z', '#5C93BC', '#3F6FA8', 152, 142, 0)}${felt('M56 108Q100 92 144 108L150 160Q100 170 50 160Z', '#6FA8DC', '#3F6FA8', 100, 132, .9)}<path d="M90 100q10 -14 20 0" fill="none" stroke="#3F6FA8" stroke-width="4.500" stroke-linecap="round"/>`;
    return '';
}
function wearFace(id, y, dx = 21) {
    const L = 100 - dx, R = 100 + dx, lens = (x, c) => `<path d="M${x - 16} ${y - 8}h32v5a16 15 0 0 1 -32 0Z" fill="${c}"/>`;
    if (id === 'clown') return `<g><circle cx="100" cy="${y + 13}" r="7.500" fill="#E0403F"/><circle cx="97.500" cy="${y + 10.5}" r="2.200" fill="#fff" opacity=".7"/></g>`;
    if (id === 'mask') return `<g><path d="M78 ${y + 9}L54 ${y + 4}M122 ${y + 9}L146 ${y + 4}M80 ${y + 25}L56 ${y + 18}M120 ${y + 25}L144 ${y + 18}" stroke="#DFF1F5" stroke-width="2"/><path d="M78 ${y + 7}Q100 ${y + 1} 122 ${y + 7}L120 ${y + 27}Q100 ${y + 36} 80 ${y + 27}Z" fill="#DFF1F5" stroke="#9CC7D4" stroke-width="1.800"/><path d="M82 ${y + 14}Q100 ${y + 9} 118 ${y + 14}M82 ${y + 21}Q100 ${y + 17} 118 ${y + 21}" fill="none" stroke="#9CC7D4" stroke-width="1.400"/></g>`;
    if (id === 'bandaid') return `<g transform="translate(100 ${y + 5}) rotate(-14)"><rect x="-13" y="-4.500" width="26" height="9" rx="4.500" fill="#F1C9A0" stroke="#C99A6A" stroke-width="1.200"/><rect x="-4.500" y="-4.500" width="9" height="9" fill="#E3B285"/></g>`;
    if (id === 'starcheek') return `<g fill="#F2C14E"><path transform="translate(${R + 8} ${y + 16})" d="M0 -8l2.300 5.200l5.700 .5l-4.300 3.700l1.300 5.600l-5 -3l-5 3l1.300 -5.600l-4.300 -3.700l5.700 -.5Z"/><path transform="translate(${L - 10} ${y + 15}) scale(.55)" d="M0 -8l2.300 5.200l5.700 .5l-4.300 3.700l1.300 5.600l-5 -3l-5 3l1.300 -5.600l-4.300 -3.700l5.700 -.5Z"/></g>`;
    if (id === 'shades') return `<g>${lens(L, '#2A2430')}${lens(R, '#2A2430')}<path d="M${L + 14} ${y - 6}h${R - L - 28}" stroke="#2A2430" stroke-width="3.600"/><path d="M${L - 10} ${y - 4}h8M${R - 10} ${y - 4}h8" stroke="#fff" stroke-width="2.200" opacity=".5" stroke-linecap="round"/></g>`;
    if (id === 'hearts') { const h = (x) => `<path transform="translate(${x} ${y + 1}) scale(1.550)" d="M0 9C-9 3 -11 -1 -11 -5A5.800 5.800 0 0 1 0 -7A5.800 5.800 0 0 1 11 -5C11 -1 9 3 0 9Z" fill="rgba(240,96,127,.32)" stroke="#E0607F" stroke-width="2"/>`; return `<g>${h(L)}${h(R)}<path d="M${L + 15} ${y - 6}q${(R - L - 30) / 2} -5 ${R - L - 30} 0" fill="none" stroke="#E0607F" stroke-width="3"/></g>`; }
    if (id === 'monocle') return `<g><circle cx="${R}" cy="${y}" r="15" fill="rgba(255,255,255,.2)" stroke="#C7961F" stroke-width="3.200"/><path d="M${R + 12} ${y + 10}q10 14 2 34" fill="none" stroke="#C7961F" stroke-width="1.800" stroke-dasharray="3 2.500"/></g>`;
    if (id === 'patch') return `<g><path d="M52 ${y - 22}L148 ${y - 4}" stroke="#2A2430" stroke-width="3.200" stroke-linecap="round"/><path d="M${L - 15} ${y - 10}h30v7a15 15 0 0 1 -30 0Z" fill="#2A2430"/></g>`;
    if (id === 'stache') return `<path transform="translate(0 ${y + 16})" d="M100 0C94 -6 84 -4 80 2C76 8 68 6 66 1C67 12 80 15 90 9C95 6 98 5 100 7C102 5 105 6 110 9C120 15 133 12 134 1C132 6 124 8 120 2C116 -4 106 -6 100 0Z" fill="#5A3E2B"/>`;
    if (id !== 'glasses') return '';
    return `<g fill="rgba(255,255,255,.18)" stroke="#5B3A2A" stroke-width="3.400"><circle cx="${100 - dx}" cy="${y}" r="14.500"/><circle cx="${100 + dx}" cy="${y}" r="14.500"/><path d="M${100 - dx + 14.5} ${y - 2}q${dx - 14.5} -5 ${(dx - 14.5) * 2} 0" fill="none"/></g>`;
}
function wearNeck(id, y) {
    const g = (s) => `<g transform="translate(0 ${y})">${s}</g>`;
    if (id === 'bell') return g(`<path d="M68 -4Q100 16 132 -4" fill="none" stroke="#C8466B" stroke-width="8" stroke-linecap="round"/>${felt(ell(100, 12, 8.5, 8.5), '#EDB93B', '#A87610', 100, 12, 0)}<path d="M93 12h14M100 13v5" stroke="#7A5207" stroke-width="2" stroke-linecap="round"/>`);
    if (id === 'bow') return g(felt('M100 6C88 -8 74 -8 72 -4C69 4 69 12 73 18C78 21 90 16 100 8C110 16 122 21 127 18C131 12 131 4 128 -4C126 -8 112 -8 100 6Z', '#5C7FC4', '#34508C', 100, 6, 0.78) + felt(ell(100, 7, 6.5, 7), '#7F9BD6', '#34508C', 100, 7, 0));
    if (id === 'malai') return g(`${Array.from({ length: 11 }, (_, i) => { const t = i / 10, x = 64 + t * 72, yy = -5 + 4 * 17 * t * (1 - t); return `<circle cx="${x}" cy="${yy + 1.6}" r="5.600" fill="#CFC8BC"/><circle cx="${x}" cy="${yy}" r="5.600" fill="#FFFDF6"/><circle cx="${x}" cy="${yy}" r="1.600" fill="#E9DFB4"/>`; }).join('')}<circle cx="100" cy="15" r="7.500" fill="#C8466B"/><path d="M95 21l-3 12M100 22v14M105 21l3 12" stroke="#FFFDF6" stroke-width="4" stroke-linecap="round"/><path d="M92 33v2M100 36v2M108 33v2" stroke="#C8466B" stroke-width="4" stroke-linecap="round"/>`);
    if (id === 'scout') return g(`${felt('M97 9L86 36L100 29Z', '#F2C14E', '#B48A12', 94, 24, 0)}${felt('M103 9L114 36L100 29Z', '#F2C14E', '#B48A12', 106, 24, 0)}<path d="M66 -5Q100 15 134 -5" fill="none" stroke="#F2C14E" stroke-width="8" stroke-linecap="round"/>${felt(ell(100, 9, 5, 5), '#7A4A1E', '#4A2A0E', 100, 9, 0)}`);
    if (id === 'sabai') return g(felt('M62 -8L80 -10L144 44L130 58Z', '#D9A93A', '#9A6F12', 104, 20, .84) + '<path d="M76 -2l-8 8M92 12l-8 8M108 26l-8 8M124 40l-8 8" stroke="#FBE9A9" stroke-width="2" opacity=".8"/>');
    if (id === 'whistle') return g(`<path d="M70 -4Q100 28 130 -4" fill="none" stroke="#34508C" stroke-width="2.800" stroke-linecap="round"/>${felt('M90 16h16a7 7 0 1 1 -7 7h-9Z', '#C9D2D8', '#7F8A92', 100, 21, 0)}<circle cx="106" cy="23" r="2.400" fill="#7F8A92"/>`);
    if (id === 'amulet') return g('<path d="M68 -4Q100 20 132 -4" fill="none" stroke="#EDB93B" stroke-width="2.600" stroke-linecap="round"/><path d="M100 9l9 9l-9 14l-9 -14Z" fill="#6FC7D8" stroke="#EDB93B" stroke-width="2"/><path d="M96 16l4 -4l4 4" fill="none" stroke="#fff" stroke-width="1.400" opacity=".8"/>');
    if (id === 'candy') return g(Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = 66 + t * 68, yy = -5 + 4 * 16 * t * (1 - t), c = ['#F28BAA', '#F2C14E', '#8ED6A4', '#8FB4E8', '#C9B6E8'][i % 5]; return `<circle cx="${x}" cy="${yy}" r="5.400" fill="${c}"/><circle cx="${x - 1.6}" cy="${yy - 1.6}" r="1.400" fill="#fff" opacity=".8"/>`; }).join(''));
    if (id === 'tie') return g(`<path d="M68 -4Q100 16 132 -4" fill="none" stroke="#F4F1FA" stroke-width="7" stroke-linecap="round"/>${felt('M95 15h10l5 24l-10 10l-10 -10Z', '#E0607F', '#94304E', 100, 30, 0)}${felt('M93 5h14l-2 10h-10Z', '#C8466B', '#94304E', 100, 10, 0)}`);
    if (id === 'pearls') return g(Array.from({ length: 11 }, (_, i) => { const t = i / 10, x = 66 + t * 68, yy = -5 + 4 * 15 * t * (1 - t); return `<circle cx="${x}" cy="${yy + 1.2}" r="4.800" fill="#D9D2C6"/><circle cx="${x}" cy="${yy}" r="4.800" fill="#FFFDF6" stroke="#C9C0B0" stroke-width=".8"/><circle cx="${x - 1.4}" cy="${yy - 1.4}" r="1.300" fill="#fff"/>`; }).join(''));
    if (id === 'bib') return g(felt('M70 -6Q100 12 130 -6Q140 22 124 42Q100 52 76 42Q60 22 70 -6Z', '#FBF8F2', '#D5CEC6', 100, 20, .82) + '<path d="M100 31C93 26 91 23 91 20A4.600 4.600 0 0 1 100 18A4.600 4.600 0 0 1 109 20C109 23 107 26 100 31Z" fill="#E0607F"/>');
    if (id === 'lei') return g(Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = 64 + t * 72, yy = -5 + 4 * 18 * t * (1 - t), c = ['#F28BAA', '#F2C14E', '#FBF8F2'][i % 3]; return `<g transform="translate(${x} ${yy})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-4.200" rx="3.400" ry="4.600" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="2.300" fill="#E08A2E"/></g>`; }).join(''));
    if (id === 'sailor') return g(felt('M60 -8Q100 12 140 -8L150 24Q124 16 100 32Q76 16 50 24Z', '#F4F1FA', '#34508C', 100, 8, 0) + '<path d="M56 16Q78 12 100 26Q122 12 144 16" fill="none" stroke="#34508C" stroke-width="2.600"/>' + felt('M100 24l-9 16h18Z', '#C8466B', '#94304E', 100, 34, 0));
    if (id === 'locket') return g('<path d="M68 -4Q100 22 132 -4" fill="none" stroke="#EDB93B" stroke-width="2.600" stroke-linecap="round"/><path d="M100 29C91 23 88 19 88 15A6 6 0 0 1 100 12A6 6 0 0 1 112 15C112 19 109 23 100 29Z" fill="#E0607F" stroke="#EDB93B" stroke-width="2"/>');
    if (id === 'tag') return g(`<path d="M68 -4Q100 16 132 -4" fill="none" stroke="#3F7A6A" stroke-width="8" stroke-linecap="round"/>${felt('M90 9a5 5 0 0 1 7 -3h6a5 5 0 0 1 7 3a5 5 0 0 1 0 8a5 5 0 0 1 -7 3h-6a5 5 0 0 1 -7 -3a5 5 0 0 1 0 -8Z', '#F1ECE2', '#A9A193', 100, 13, 0)}<path d="M95 13h10" stroke="#8A8275" stroke-width="2" stroke-linecap="round"/>`);
    if (id === 'bandana') return g(felt('M64 -8Q100 10 136 -8L100 34Z', '#E0607F', '#94304E', 100, 8, .8) + '<g fill="#fff" opacity=".85"><circle cx="88" cy="6" r="2.400"/><circle cx="100" cy="16" r="2.400"/><circle cx="112" cy="6" r="2.400"/><circle cx="100" cy="1" r="2.400"/></g>');
    if (id === 'raincoat') return g(felt('M60 -8Q100 12 140 -8Q156 20 150 50Q100 30 50 50Q44 20 60 -8Z', '#F7D24A', '#B48A12', 100, 20, .8) + '<path d="M100 6v30" stroke="#B48A12" stroke-width="2" opacity=".6"/><circle cx="100" cy="12" r="2.600" fill="#B48A12"/><circle cx="100" cy="24" r="2.600" fill="#B48A12"/>');
    if (id === 'medal') return g(`<path d="M72 -6L96 14M128 -6L104 14" stroke="#C8466B" stroke-width="7" stroke-linecap="round"/>${felt(ell(100, 20, 11, 11), '#EDB93B', '#A87610', 100, 20, 0)}<path d="M100 13l2.200 4.500l5 .7l-3.600 3.500l.9 5l-4.500 -2.400l-4.500 2.400l.9 -5l-3.600 -3.500l5 -.7Z" fill="#fff" opacity=".9"/>`);
    if (id === 'scarf') return g(felt('M112 2L126 34Q118 40 108 38L100 6Z', '#D9973A', '#8F5B14', 113, 20, 0) + felt('M62 -8Q100 14 138 -8Q144 0 138 8Q100 28 62 8Q56 0 62 -8Z', '#EDB04F', '#8F5B14', 100, 5, 0.86) + `<path d="M109 38l1 6M115 38.500l1.500 6M121 37l3 5.500" stroke="#D9973A" stroke-width="3" stroke-linecap="round"/>`);
    return '';
}

// ---------- เปลี่ยนสีของแต่งตัว ----------
/** [ชื่อสี, องศาสี] */
export const TINTS = { red: ['แดง', 354], orange: ['ส้ม', 26], yellow: ['เหลือง', 46], green: ['เขียว', 140], blue: ['ฟ้า', 208], purple: ['ม่วง', 266], pink: ['ชมพู', 330] };
/** ชิ้นที่ตัวหลักเป็นขาว เทา หรือดำ ย้อมทั้งชิ้น ชิ้นอื่นหมุนเฉพาะสีที่มีสีอยู่แล้ว */
const MONO = new Set(['chef', 'tophat', 'pirate', 'pearls', 'angel', 'grad', 'patch', 'shades', 'bunny', 'catears', 'batwings', 'bib', 'malai', 'whistle', 'tiara', 'eggshell', 'sword']);
const toHsl = (hex) => { const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)), h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
const toHex = (h, s, l) => { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(h / 60 % 2 - 1)), m = l - c / 2, [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return `#${[r, g, b].map(v => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('')}`; };
const vivid = ([, s, l]) => s >= .18 && l > .12 && l < .95;
/** ย้อมภาพของชิ้นหนึ่งเป็นสีที่เลือก สีรองในชิ้นเดียวกันหมุนตามไปด้วย จึงยังตัดกันเหมือนเดิม */
export function tintArt(svg, id, key) {
    if (!svg || typeof key !== 'string' || !Object.hasOwn(TINTS, key)) return svg;
    const to = TINTS[key][1], first = (svg.match(/#[0-9A-Fa-f]{6}\b/g) || []).map(toHsl).find(vivid), main = first ? first[0] : to, mono = MONO.has(id) || !first;
    return svg.replace(/#[0-9A-Fa-f]{6}\b/g, (c) => { const v = toHsl(c); return vivid(v) ? toHex((to + v[0] - main + 720) % 360, v[1], v[2]) : mono ? toHex(to, .42, Math.min(.86, Math.max(.22, v[2]))) : c; });
}

const dirt = `<g fill="#6B5236" opacity=".42"><ellipse cx="74" cy="150" rx="9" ry="6"/><ellipse cx="126" cy="164" rx="11" ry="6"/><ellipse cx="66" cy="78" rx="7" ry="5"/><ellipse cx="128" cy="68" rx="6" ry="4"/><circle cx="118" cy="140" r="3"/></g>`;

const STAGE = [{ all: 0.74, body: 0.74 }, { all: 0.88, body: 0.88 }, { all: 1, body: 1 }];

/**
 * @param {{species:string,color:number,stage:number,mood?:string,wear?:object,dirty?:boolean,image?:string,pack?:string}} o
 */
export function petSVG({ species, color = 0, stage = 0, mood = 'normal', wear = {}, dirty = false, tint = null, pack = '' }) {
    const tn = (id, art) => (tint && typeof tint === 'object' && id ? tintArt(art, id, tint[id]) : art), wHead = (id, y) => tn(id, wearHead(id, y)), wFace = (id, y) => tn(id, wearFace(id, y)), wNeck = (id, y) => tn(id, wearNeck(id, y)), wBack = (id) => tn(id, wearBack(id));
    const sp = SPECIES[species] || SPECIES.cat;
    const c = sp.colors[color] || sp.colors[0];
    const st = STAGE[stage] || STAGE[2];
    let inner;
    wear = wear && typeof wear === 'object' ? wear : {};

    if (isPack({ pack })) {
        // น้องชุดสติกเกอร์: รูปอยู่กลาง ของด้านหลังอยู่ใต้รูป ของที่หัว หน้า คอ อยู่บนรูป วางตามจุดของรูปนั้น
        const a = packPose(pack, stage, mood), k = a.unit, hid = a.hide || [], on = (slot) => (wear[slot] && !hid.includes(slot) ? wear[slot] : '');
        const at = ([x, y], sc, r, ox, oy, art) => (art ? `<g transform="translate(${x} ${y}) rotate(${r}) scale(${sc}) translate(${-ox} ${-oy})">${art}</g>` : '');
        const back = at(a.body, a.sb, 0, 100, 142, wBack(on('back')));
        const front = at(a.neck, a.s, a.r, 100, 128, wNeck(on('neck'), 128)) + at(a.e, a.s, a.r, 100, 86, on('face') ? tn(on('face'), wearFace(on('face'), 86, a.ed / a.s)) : '') + at(a.top, a.s, a.r, 100, 52, wHead(on('head'), 52));
        // ขอบขาวรอบของที่ยื่นพ้นตัว ให้กลืนกับขอบสติกเกอร์ของรูป
        const halo = back || front ? `<filter id="pk-halo" x="-30%" y="-30%" width="160%" height="160%"><feMorphology in="SourceAlpha" operator="dilate" radius="9"/><feComponentTransfer><feFuncR type="linear" slope="0" intercept="1"/><feFuncG type="linear" slope="0" intercept="1"/><feFuncB type="linear" slope="0" intercept="1"/></feComponentTransfer></filter><g filter="url(#pk-halo)">${back}${front}</g>` : '';
        inner = `<g class="squish"><g transform="translate(${(100 - a.w * k / 2).toFixed(2)} ${(186 - a.h * k).toFixed(2)}) scale(${k.toFixed(4)})">${halo}${back}<image href="${a.url}" x="0" y="0" width="${a.w}" height="${a.h}" preserveAspectRatio="none"/>${front}</g>${dirty ? dirt : ''}</g>`;
    } else

    if (species === 'slime') {
        const blob = 'M100 70C112 70 116 82 126 92C148 112 162 136 160 160C158 178 138 184 100 184C62 184 42 178 40 160C38 136 52 112 74 92C84 82 88 70 100 70Z';
        inner = `<g class="squish"><g transform="translate(100 150) scale(1.320 1.100) translate(-100 -150)">${wBack(wear.back)}</g>${felt(blob, c.base, c.dark, 100, 134, 0.88)}
            <path d="M66 118C58 128 54 140 55 150" fill="none" stroke="${c.light}" stroke-width="8" stroke-linecap="round"/><circle cx="72" cy="108" r="4.500" fill="${c.light}"/>
            ${dirty ? `<g transform="translate(0 6)">${dirt.replace(/<ellipse cx="(66|128)" cy="(78|68)"[^>]*>/g, '')}</g>` : ''}${eyes(mood, 136)}${mouth(mood, 148)}${cheeks(150, 38, c.dark)}
            ${wFace(wear.face, 136)}${wNeck(wear.neck, 170)}${wHead(wear.head, 88)}</g>`;
    } else {
        const dy = (1 - st.body) * 62;
        const night = isDark(c.base);
        const headExtra = {
            cat: `<g stroke="${night ? PALE : INK}" stroke-width="2" stroke-linecap="round" opacity=".45"><path d="M58 98l-18 -3M58 104l-17 4M142 98l18 -3M142 104l17 4"/></g><path d="M100 50v12M88 52l2 9M112 52l-2 9" stroke="${c.dark}" stroke-width="4.500" stroke-linecap="round" opacity=".75"/>`,
            dog: `<path d="${ell(100, 107, 24, 16)}" fill="${c.light}"/>`,
            bunny: '',
            fox: `<path d="M50.500 92C62 88 78 92 88 100Q96 106 100 98Q104 106 112 100C122 92 138 88 149.500 92C147 115 126 126 100 126C74 126 53 115 50.500 92Z" fill="${c.light}"/>`,
            dragon: `<path d="${ell(100, 108, 25, 14)}" fill="${c.light}"/><circle cx="94" cy="100" r="1.900" fill="${INK}"/><circle cx="106" cy="100" r="1.900" fill="${INK}"/>`,
        }[species];
        const nose = { cat: '#D96C7F', bunny: '#D96C7F', dog: INK, fox: INK }[species];
        const noseSvg = nose ? `<path d="M${species === 'dog' ? 92 : 94.5} 97Q100 94 ${species === 'dog' ? 108 : 105.5} 97Q104 104 100 104.500Q96 104 ${species === 'dog' ? 92 : 94.5} 97Z" fill="${nose}"/>` : '';
        const wing = species === 'dragon' ? (() => { const w = felt('M66 134C44 128 26 112 20 92C32 96 36 94 40 88C48 96 54 96 60 92C64 108 70 120 78 128Z', c.light, c.dark, 50, 112, 0); return `<g class="wing">${w}</g>` + mirror(w); })() : '';
        const belly = species === 'dragon'
            ? `<path d="${ell(100, 154, 25, 25)}" fill="${c.light}"/><path d="M79 146q21 8 42 0M76 156q24 9 48 0M80 167q20 7 40 0" stroke="${c.dark}" stroke-width="1.800" fill="none" opacity=".45"/>`
            : `<path d="${ell(100, 153, 25, 25)}" fill="${c.light}"/>`;
        inner = `
            <g transform="translate(100 184) scale(${st.body}) translate(-100 -184)">
                ${wBack(wear.back)}${tailFor(species, c)}${wing}
                ${felt(BODY, c.base, c.dark, 100, 144, 0.88)}${belly}
                ${paws(species === 'fox' ? c.dark : c.base, c.dark)}
            </g>
            <g transform="translate(0 ${dy})"><g class="head">
                ${earsFor(species, c)}
                ${felt(HEAD, c.base, c.dark, 100, 86, 0.9)}
                ${headExtra}${earsFront(species, c)}
                ${cheeks(103, 34)}${eyes(mood, 86, night)}${noseSvg}${mouth(mood, 105, night && (species === 'cat' || species === 'bunny'))}
                ${wFace(wear.face, 86)}${wHead(wear.head, 52)}
            </g>${wNeck(wear.neck, 128)}</g>
            ${dirty ? dirt : ''}`;
    }
    return `<svg class="pet-svg" viewBox="0 -14 200 214" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="100" cy="186" rx="${54 * st.all}" ry="7" fill="#1B1722" opacity=".22"/><g transform="translate(100 186) scale(${st.all}) translate(-100 -186)">${inner}</g></svg>`;
}

/** ไอคอนของแต่งตัวในร้าน */
export function wearIcon(id, key = '') {
    const w = WEAR[id];
    const s = w.slot === 'head' ? wearHead(id, 104) : w.slot === 'face' ? wearFace(id, 100) : w.slot === 'back' ? wearBack(id) : wearNeck(id, 96);
    const BOXES = { schoolhat: '38 64 124 66', ngob: '28 60 144 62', chada: '50 32 100 86', sweatband: '46 112 108 36', helmet: '48 62 104 60', horns: '56 64 88 50', wizard: '38 44 124 84', unicorn: '70 52 60 62', tiara: '62 84 76 34', cherry: '66 66 68 48', cupcake: '66 62 68 54', strawberry: '52 56 96 64', sakurapin: '116 104 46 40', eggshell: '54 60 92 60', catears: '54 72 92 54', earmuffs: '30 86 140 60', towel: '52 50 100 70', clown: '84 100 32 28', mask: '50 98 100 42', bandaid: '82 94 36 24', starcheek: '60 104 80 30', scout: '60 84 80 54', sabai: '54 82 96 76', whistle: '62 86 76 50', amulet: '62 86 76 48', randoseru: '32 86 136 92', dragonwings: '12 84 176 66', batwings: '2 98 196 52', sword: '30 60 130 136', balloon: '130 38 60 100' };
    if (BOXES[id]) return `<svg viewBox="${BOXES[id]}" aria-hidden="true">${tintArt(s, id, key)}</svg>`;
    return `<svg viewBox="${{ ribbon: '108 100 56 44', raincoat: '38 82 124 72', rainhat: '44 60 112 70', straw: '34 64 132 66', cowboy: '30 64 140 66', tophat: '44 50 112 80', chef: '50 52 100 72', bunny: '50 40 100 90', grad: '44 62 112 72', nightcap: '50 64 124 76', phones: '34 82 132 70', pirate: '40 62 120 66', cap: '54 66 118 62', beanie: '50 58 100 76', halo: '60 66 80 44', sprout: '66 64 68 52', bib: '56 84 88 72', sailor: '44 82 112 70', tie: '60 86 80 66', locket: '60 86 80 46', stache: '60 100 80 40', monocle: '90 78 60 70', patch: '46 70 108 50' }[id] || ({ angel: '2 100 196 62', butterfly: '2 90 196 92', cape: '30 94 140 104', pack: '34 88 132 86' }[id] || '50 60 100 80')}" aria-hidden="true">${tintArt(s, id, key)}</svg>`;
}
