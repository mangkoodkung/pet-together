// ฉากหลัง: ท้องฟ้าเปลี่ยนตามเวลาจริงของเครื่อง

export const ROOMS = {
    living: { label: 'ห้องนั่งเล่น', price: 0, en: 'the cozy living room' },
    garden: { label: 'สวนหลังบ้าน', price: 60, en: 'the back garden' },
    beach: { label: 'ริมทะเล', price: 90, en: 'the seaside' },
    attic: { label: 'ห้องใต้หลังคา', price: 90, en: 'the attic room under the stars' },
};

export function daypart(d = new Date()) {
    const h = d.getHours();
    if (h >= 6 && h < 17) return 'day';
    if (h >= 17 && h < 19) return 'dusk';
    return 'night';
}

const SKY = {
    day: { sky: '#A9D3DE', far: '#D3E9EC', land: '#7FB08A', land2: '#5F9670', sea: '#5BA6B8', sand: '#EBD6A6' },
    dusk: { sky: '#E79A7B', far: '#F6C79B', land: '#8A7F6B', land2: '#6A6356', sea: '#A9718A', sand: '#D9A97F' },
    night: { sky: '#27325A', far: '#3A4777', land: '#33574F', land2: '#25433D', sea: '#2D4A78', sand: '#7E7B8C' },
};
const st = 'fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.600" stroke-dasharray="6 5" stroke-linecap="round"';
const stars = (list) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FCEFC0"/>`).join('');
const orb = (p, x, y, r = 16) => p === 'night'
    ? `<path d="M${x} ${y - r}a${r} ${r} 0 1 0 ${r} ${r * 1.35}a${r * .85} ${r * .85} 0 0 1 ${-r} ${-r * 1.35}Z" fill="#FCEFC0"/>`
    : `<circle cx="${x}" cy="${y}" r="${r}" fill="${p === 'dusk' ? '#FBE0A2' : '#F8D777'}"/>`;
const cloud = (x, y, s = 1, o = .85) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0a10 10 0 0 1 4 -19a15 15 0 0 1 28 -3a12 12 0 0 1 14 22Z" fill="#fff" opacity="${o}"/>`;

/** ผนังและพื้นของห้องนั่งเล่น ผู้เล่นเลือกเอง  [ชื่อ, สีตอนกลางวัน] */
export const WALLS = { mint: ['มินต์', '#8FB0B4'], pink: ['ชมพู', '#F0C2CD'], cream: ['ครีม', '#F0E2C2'], sky: ['ฟ้า', '#BAD5EC'], lilac: ['ม่วงอ่อน', '#D0C4E6'], sage: ['เขียวหม่น', '#B7CBAE'], navy: ['กรมท่า', '#44527A'] };
export const PAPERS = { stripe: 'ลายทาง', plain: 'สีพื้น', dot: 'ลายจุด', heart: 'หัวใจ', star: 'ดาว', check: 'ตาราง' };
export const FLOORS = { wood: ['ไม้', '#8A6350'], oak: ['ไม้อ่อน', '#C39A72'], dark: ['ไม้เข้ม', '#5E4336'], tile: ['กระเบื้อง', '#D8D2C6'], carpet: ['พรมชมพู', '#E3B4BE'] };
const rgb = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => `#${rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
/** สีที่เลือกไว้เป็นสีตอนกลางวัน เย็นกับกลางคืนหม่นลงเอง */
const lit = (h, p) => (p === 'night' ? mix(h, '#1F2A52', .5) : p === 'dusk' ? mix(h, '#C46A4A', .28) : h);
function living(p, o = {}) {
    const own = (t, k) => typeof k === 'string' && Object.hasOwn(t, k), c = SKY[p], hasW = own(WALLS, o.c), hasF = own(FLOORS, o.f), wall = hasW ? lit(WALLS[o.c][1], p) : p === 'night' ? '#4F5E74' : p === 'dusk' ? '#B98E86' : '#8FB0B4', wall2 = hasW ? mix(wall, '#000000', .075) : p === 'night' ? '#45536A' : p === 'dusk' ? '#AC8079' : '#83A5AA', floor = hasF ? lit(FLOORS[o.f][1], p) : p === 'night' ? '#4B3B45' : '#8A6350', pat = own(PAPERS, o.p) ? o.p : 'stripe';
    let stripes = '';
    if (pat === 'stripe') for (let x = 0; x < 400; x += 50) stripes += `<rect x="${x}" width="25" height="176" fill="${wall2}"/>`;
    if (pat === 'check') { for (let x = 0; x < 400; x += 50) stripes += `<rect x="${x}" width="25" height="176" fill="${wall2}" opacity=".8"/>`; for (let y = 0; y < 176; y += 50) stripes += `<rect y="${y}" width="400" height="25" fill="${wall2}" opacity=".8"/>`; }
    if (pat === 'dot') for (let y = 12, r = 0; y < 170; y += 26, r++) for (let x = r % 2 ? 26 : 10; x < 400; x += 32) stripes += `<circle cx="${x}" cy="${y}" r="4.200" fill="${wall2}"/>`;
    if (pat === 'heart' || pat === 'star') for (let y = 20, r = 0; y < 164; y += 36, r++) for (let x = r % 2 ? 40 : 18; x < 400; x += 44) stripes += `<path transform="translate(${x} ${y})" d="${pat === 'heart' ? 'M0 7C-7 2 -8.500 -1 -8.500 -4A4.500 4.500 0 0 1 0 -5.500A4.500 4.500 0 0 1 8.500 -4C8.500 -1 7 2 0 7Z' : 'M0 -8l2.300 5.200l5.700 .5l-4.300 3.700l1.300 5.600l-5 -3l-5 3l1.300 -5.600l-4.300 -3.700l5.700 -.5Z'}" fill="${wall2}"/>`;
    let tiles = ''; // เส้นบนพื้น วาดทับพื้น
    if (o.f === 'tile') { for (let x = 0; x <= 400; x += 40) tiles += `<path d="M${x} 176V260" stroke="rgba(0,0,0,.13)" stroke-width="1.500"/>`; for (const y of [198, 226]) tiles += `<path d="M0 ${y}H400" stroke="rgba(0,0,0,.13)" stroke-width="1.500"/>`; }
    if (['wood', 'oak', 'dark'].includes(o.f)) for (const y of [200, 228]) tiles += `<path d="M0 ${y}H400" stroke="rgba(0,0,0,.14)" stroke-width="1.500"/>`;
    return `<rect width="400" height="260" fill="${wall}"/>${stripes}
    <rect y="172" width="400" height="88" fill="${floor}"/>${tiles}<rect y="168" width="400" height="8" fill="#F1ECE2" opacity="${p === 'night' ? .5 : .85}"/>
    <g><rect x="232" y="26" width="116" height="96" rx="6" fill="#F1ECE2"/><rect x="240" y="34" width="100" height="80" rx="3" fill="${c.sky}"/>
    <svg x="240" y="34" width="100" height="80" viewBox="0 0 100 80">${orb(p, 72, 24, 11)}${p === 'night' ? stars([[14, 14, 1.4], [30, 26, 1], [46, 12, 1.3], [88, 48, 1]]) : cloud(10, 40, .7)}<path d="M0 66Q28 46 58 62T100 56V80H0Z" fill="${c.land}"/></svg>
    <path d="M290 34v80M240 74h100" stroke="#F1ECE2" stroke-width="5"/><path d="M222 22h136" stroke="#5B3A2A" stroke-width="5" stroke-linecap="round"/>
    <path d="M228 24h30q2 56 -22 98h-14Z" fill="#C8466B"/><path d="M352 24h-30q-2 56 22 98h14Z" fill="#C8466B"/><path d="M234 30q2 48 -7 86M346 30q-2 48 7 86" ${st}/></g>
    <g transform="translate(74 8)"><rect x="46" y="44" width="58" height="46" rx="3" fill="#5B3A2A"/><rect x="51" y="49" width="48" height="36" fill="#DCE7E2"/><path d="M75 62c-4 -7 -14 -2 -9 6l9 9l9 -9c5 -8 -5 -13 -9 -6Z" fill="#C8466B"/></g>
    <g><path d="M26 176l5 -30h26l5 30Z" fill="#C9743F"/><path d="M44 148C30 130 20 128 16 112C32 112 42 124 44 146C42 120 46 104 58 94C64 112 56 130 45 148C56 134 66 128 78 128C74 142 60 148 45 149Z" fill="#4C8A63"/></g>
    <ellipse cx="206" cy="226" rx="138" ry="26" fill="#D9973A"/><ellipse cx="206" cy="224" rx="138" ry="26" fill="#EDB04F"/><ellipse cx="206" cy="224" rx="122" ry="20" ${st} stroke="rgba(120,60,10,.5)"/>`;
}
function garden(p) {
    const c = SKY[p];
    const fl = (x, y, col) => `<g transform="translate(${x} ${y})"><path d="M0 0v14" stroke="#2F6B4C" stroke-width="3"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-5" r="4" fill="${col}" transform="rotate(${a})"/>`).join('')}<circle r="3" fill="#EDB93B"/></g>`;
    let fence = ''; for (let x = 6; x < 400; x += 30) fence += `<path d="M${x} 170v-42l9 -9l9 9v42Z" fill="#F1ECE2" opacity="${p === 'night' ? .55 : .95}"/>`;
    return `<rect width="400" height="260" fill="${c.sky}"/>${orb(p, 322, 48, 20)}${p === 'night' ? stars([[40, 30, 1.8], [96, 56, 1.4], [150, 24, 1.6], [214, 50, 1.3], [260, 22, 1.7], [370, 90, 1.4]]) : cloud(60, 66, 1.2) + cloud(210, 44, .8)}
    <path d="M0 130Q80 88 170 122T400 104V260H0Z" fill="${c.land}"/><path d="M14 132Q84 100 170 132T392 114" ${st}/>
    <rect y="138" width="400" height="7" fill="#F1ECE2" opacity="${p === 'night' ? .55 : .95}"/><rect y="156" width="400" height="7" fill="#F1ECE2" opacity="${p === 'night' ? .55 : .95}"/>${fence}
    <path d="M0 176Q200 156 400 176V260H0Z" fill="${c.land2}"/><path d="M6 186Q200 167 394 186" ${st}/>
    ${fl(34, 206, '#E58BA8')}${fl(62, 226, '#F4F1FA')}${fl(344, 208, '#8FA6E8')}${fl(372, 228, '#E58BA8')}${fl(318, 236, '#F4F1FA')}`;
}
function beach(p) {
    const c = SKY[p];
    return `<rect width="400" height="260" fill="${c.sky}"/>${orb(p, 300, 60, 22)}${p === 'night' ? stars([[40, 30, 1.8], [96, 66, 1.4], [150, 34, 1.6], [214, 60, 1.3], [370, 24, 1.7]]) : cloud(70, 60, 1.3) + cloud(180, 84, .8)}
    <rect y="112" width="400" height="80" fill="${c.sea}"/><path d="M20 130h40M90 142h54M190 128h48M270 146h60M350 130h34M40 158h60M210 160h44" stroke="#fff" stroke-width="2.500" stroke-dasharray="8 6" stroke-linecap="round" opacity=".5"/>
    <path d="M0 184Q50 170 100 182T200 180T300 182T400 176V260H0Z" fill="#fff" opacity=".65"/><path d="M0 192Q50 178 100 190T200 188T300 190T400 184V260H0Z" fill="${c.sand}"/><path d="M8 204Q50 190 100 202T200 200T300 202T392 196" ${st} stroke="rgba(120,80,30,.4)"/>
    <g><path d="M350 214L330 96" stroke="#5B3A2A" stroke-width="5" stroke-linecap="round"/><path d="M262 116C274 78 312 62 346 72C376 82 390 98 392 92C388 70 366 48 326 50C288 54 262 84 262 116Z" fill="#8E2F45"/><path d="M262 116C262 84 288 54 326 50C368 46 394 72 394 98Q376 90 362 102Q346 90 328 104Q310 96 296 110Q278 102 262 116Z" fill="#C8466B"/><path d="M296 110C298 84 308 64 326 50C334 66 334 86 328 104Q310 96 296 110Z" fill="#F4F1FA"/><path d="M326 50C350 60 362 80 362 102Q376 90 394 98C392 70 366 48 326 50Z" fill="#F4F1FA"/></g>
    <g transform="translate(58 222)"><path d="M0 -12l4 8l9 1l-6 6l2 9l-9 -4l-9 4l2 -9l-6 -6l9 -1Z" fill="#DE6B35"/></g>`;
}
function attic(p) {
    const c = SKY[p];
    let planks = ''; for (let y = 190; y < 260; y += 18) planks += `<path d="M0 ${y}h400" stroke="rgba(0,0,0,.18)" stroke-width="2"/>`;
    const bulbs = Array.from({ length: 11 }, (_, i) => { const x = 20 + i * 36, y = 34 + Math.sin(i / 10 * Math.PI) * 26; return `<circle cx="${x}" cy="${y + 6}" r="5" fill="${['#F8D777', '#E58BA8', '#A9D3DE'][i % 3]}"/>`; }).join('');
    return `<rect width="400" height="260" fill="#5C4A66"/><path d="M0 0H400V20L300 176H100L0 20Z" fill="#6D5878"/><path d="M0 20L100 176M400 20L300 176" stroke="#463750" stroke-width="7"/>
    <circle cx="200" cy="98" r="56" fill="#F1ECE2"/><clipPath id="attic-w"><circle cx="200" cy="98" r="47"/></clipPath><g clip-path="url(#attic-w)"><rect x="150" y="48" width="100" height="100" fill="${c.sky}"/>${orb(p, 222, 80, 14)}${p === 'night' ? stars([[170, 74, 1.8], [186, 96, 1.4], [204, 66, 1.4], [178, 118, 1.3], [230, 116, 1.6]]) : cloud(160, 116, .9)}<path d="M150 134Q200 112 250 132V150H150Z" fill="${c.land}"/></g><path d="M200 51v94M153 98h94" stroke="#F1ECE2" stroke-width="5"/>
    <path d="M20 34Q200 88 380 34" fill="none" stroke="#2A2430" stroke-width="2"/>${bulbs}
    <rect y="176" width="400" height="84" fill="#7D5748"/>${planks}<ellipse cx="200" cy="226" rx="130" ry="25" fill="#34508C"/><ellipse cx="200" cy="224" rx="130" ry="25" fill="#5C7FC4"/><ellipse cx="200" cy="224" rx="114" ry="19" ${st}/>
    <g><rect x="22" y="150" width="60" height="11" rx="2" fill="#C8466B"/><rect x="28" y="139" width="50" height="11" rx="2" fill="#E3A72F"/><rect x="20" y="161" width="64" height="15" rx="2" fill="#4C8A63"/></g>`;
}
export const kit = { SKY, st, stars, orb, cloud, garden, beach, living };
const DRAW = { living, garden, beach, attic };
export const roomSVG = (id, part = daypart(), o = {}) => `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${(DRAW[id] || living)(part, o || {})}</svg>`;

// ---------- ฉากของแต่ละที่มา ----------
const wayTone = (p) => (p === 'night' ? 0 : p === 'dusk' ? 1 : 2);
function shop(p) {
    const w = ['#5B5470', '#C79A8A', '#D8C9A8'][wayTone(p)], f = ['#4B3B45', '#7C5648', '#9A7256'][wayTone(p)];
    const jar = (x, y, c) => `<rect x="${x}" y="${y - 24}" width="20" height="24" rx="4" fill="${c}"/><rect x="${x + 2}" y="${y - 29}" width="16" height="6" rx="2" fill="#F1ECE2"/>`;
    const bag = (x, y, c) => `<path d="M${x} ${y}v-30l5 -5h18l5 5v30Z" fill="${c}"/><circle cx="${x + 14}" cy="${y - 15}" r="6" fill="#F1ECE2"/>`;
    let awn = ''; for (let i = 0; i < 10; i++) awn += `<path d="M${i * 40} 0h40v26a20 14 0 0 1 -40 0Z" fill="${i % 2 ? '#F1ECE2' : '#C8466B'}"/>`;
    return `<rect width="400" height="260" fill="${w}"/><rect y="176" width="400" height="84" fill="${f}"/>
    ${[96, 142].map(y => `<rect x="14" y="${y}" width="120" height="7" rx="2" fill="#5B3A2A"/><rect x="266" y="${y}" width="120" height="7" rx="2" fill="#5B3A2A"/>`).join('')}
    ${jar(22, 96, '#EDB93B')}${jar(50, 96, '#4C8A63')}${bag(82, 96, '#5C7FC4')}${bag(22, 142, '#DE6B35')}${bag(58, 142, '#4C8A63')}${jar(98, 142, '#C8466B')}
    ${bag(274, 96, '#C8466B')}${jar(312, 96, '#5C7FC4')}${jar(340, 96, '#DE6B35')}${jar(276, 142, '#4C8A63')}${bag(306, 142, '#EDB93B')}${bag(344, 142, '#6D5878')}
    <rect x="152" y="60" width="96" height="42" rx="8" fill="#F1ECE2"/><g fill="#7F2336"><ellipse cx="200" cy="88" rx="9" ry="7"/><circle cx="186" cy="80" r="4"/><circle cx="195" cy="73" r="4"/><circle cx="205" cy="73" r="4"/><circle cx="214" cy="80" r="4"/></g>${awn}
    <rect y="172" width="400" height="7" fill="#F1ECE2" opacity=".8"/><ellipse cx="200" cy="228" rx="120" ry="22" fill="#C8466B"/><ellipse cx="200" cy="226" rx="120" ry="22" fill="#E58BA8"/><ellipse cx="200" cy="226" rx="105" ry="16" ${st}/>`;
}
function shelter(p) {
    const c = SKY[p], w = ['#4A6068', '#B7A58C', '#C5D8D2'][wayTone(p)], f = ['#3D4A50', '#8A7866', '#A9B8AE'][wayTone(p)];
    const cage = (x, blanket) => { let bars = ''; for (let i = 0; i < 7; i++) bars += `<path d="M${x + 9 + i * 14} 78v92" stroke="#DCE7E2" stroke-width="3"/>`; return `<rect x="${x}" y="70" width="102" height="106" rx="6" fill="#2F4448"/><path d="M${x + 12} 172q0 -20 40 -20t40 20Z" fill="${blanket}"/>${bars}<rect x="${x}" y="70" width="102" height="106" rx="6" fill="none" stroke="#F1ECE2" stroke-width="6"/><rect x="${x + 32}" y="80" width="38" height="16" rx="3" fill="#EDB93B"/>`; };
    return `<rect width="400" height="260" fill="${w}"/><rect y="176" width="400" height="84" fill="${f}"/>${cage(18, '#C8466B')}${cage(280, '#5C7FC4')}
    <rect x="150" y="40" width="100" height="76" rx="6" fill="#F1ECE2"/><rect x="157" y="47" width="86" height="62" fill="${c.sky}"/>${orb(p, 222, 68, 9)}<path d="M157 98q40 -18 86 -4v15h-86Z" fill="${c.land}"/><path d="M200 47v62" stroke="#F1ECE2" stroke-width="4"/>
    <rect y="173" width="400" height="6" fill="#F1ECE2" opacity=".7"/><ellipse cx="200" cy="228" rx="118" ry="21" fill="#4C8A63"/><ellipse cx="200" cy="226" rx="118" ry="21" fill="#7FB08A"/><ellipse cx="200" cy="226" rx="103" ry="15" ${st}/>
    <path d="M58 236l5 -13h40l5 13Z" fill="#5C7FC4"/><ellipse cx="83" cy="223" rx="20" ry="4.500" fill="#A9D3DE"/>`;
}
function street(p) {
    const c = SKY[p], wall = ['#5A4752', '#B0705A', '#C98A6B'][wayTone(p)], line = ['#463742', '#99604C', '#B37658'][wayTone(p)], road = ['#3A3D4C', '#6E6468', '#8E9296'][wayTone(p)];
    let br = ''; for (let y = 0; y < 5; y++) for (let x = -1; x < 9; x++) br += `<rect x="${x * 50 + (y % 2) * 25}" y="${88 + y * 18}" width="47" height="15" rx="2" fill="${wall}"/>`;
    return `<rect width="400" height="260" fill="${c.sky}"/>${orb(p, 78, 40, 15)}${p === 'night' ? stars([[30, 60, 1.4], [150, 26, 1.7], [212, 52, 1.3], [260, 20, 1.6], [372, 40, 1.4]]) : cloud(170, 54, 1.1)}
    <rect y="85" width="400" height="93" fill="${line}"/>${br}<rect y="78" width="400" height="10" rx="2" fill="#F1ECE2" opacity="${p === 'night' ? .55 : .9}"/>
    <rect y="176" width="400" height="84" fill="${road}"/><rect y="174" width="400" height="9" fill="#C9C4B8" opacity="${p === 'night' ? .55 : 1}"/>
    ${p === 'day' ? '' : '<path d="M322 40L250 200H396Z" fill="#FBE0A2" opacity=".22"/>'}<path d="M340 182V42q0 -14 -18 -14" fill="none" stroke="#2A2430" stroke-width="6" stroke-linecap="round"/><path d="M308 40a14 13 0 0 1 28 0Z" fill="#2A2430"/><ellipse cx="322" cy="41" rx="9" ry="4" fill="${p === 'day' ? '#F1ECE2' : '#F8D777'}"/>
    <g><path d="M26 210v-34h64v34Z" fill="#B9854E"/><path d="M26 176l-13 13 11 5 14 -12M90 176l13 13 -11 5 -14 -12" fill="#CFA06A"/><path d="M34 196h22M34 203h14" stroke="#7D5748" stroke-width="2.500"/></g>
    <ellipse cx="206" cy="234" rx="96" ry="12" fill="rgba(0,0,0,.16)"/><path d="M300 236q26 -10 56 0q-24 10 -56 0Z" fill="${c.sky}" opacity=".6"/>`;
}
/** กล่องของขวัญปิดอยู่ ยังไม่รู้ว่าข้างในเป็นตัวอะไร */
const gift = (p, shut) => `${living(p)}${shut ? '<g transform="translate(140 122)"><rect x="8" y="34" width="104" height="72" rx="6" fill="#C8466B"/><rect y="20" width="120" height="24" rx="6" fill="#E0708F"/><rect x="50" y="20" width="20" height="86" fill="#EDB93B"/><path d="M60 20C40 -6 16 0 24 14C28 21 46 22 60 20C74 22 92 21 96 14C104 0 80 -6 60 20Z" fill="none" stroke="#EDB93B" stroke-width="8" stroke-linejoin="round"/><g fill="#7F2336"><circle cx="28" cy="70" r="4"/><circle cx="38" cy="84" r="4"/><circle cx="84" cy="70" r="4"/><circle cx="94" cy="84" r="4"/></g></g>' : ''}`;
/** รังผ้าในตะกร้า ใช้ทั้งหน้ารับขวัญลูกและมุมห้องตอนรอ */
export const nest = (lump = true) => `<ellipse cy="0" rx="58" ry="7" fill="#1B1722" opacity=".2"/><path d="M-54 -30h108l-10 30h-88Z" fill="#C2925A"/><path d="M-50 -20h100M-47 -10h94M-34 -30l5 30M-12 -30l2 30M12 -30l-2 30M34 -30l-5 30" stroke="#94652F" stroke-width="2"/><path d="M-60 -34q10 -13 24 -7q12 -11 26 -3q14 -8 26 1q16 -7 24 2q12 -2 20 9q-6 9 -18 7q-14 9 -28 2q-14 8 -28 0q-14 7 -26 0q-14 2 -20 -11Z" fill="#F4C6D2"/>${lump ? '<path d="M-32 -40q6 -26 32 -26t32 26q-32 12 -64 0Z" fill="#8FB4E4"/><path d="M-22 -46q8 -13 24 -13" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 4" opacity=".7"/><path d="M8 -46c-5 -3.500 -7 -6 -7 -8.500a3.600 3.600 0 0 1 7 -1a3.600 3.600 0 0 1 7 1c0 2.500 -2 5 -7 8.500Z" fill="#E0607F"/>' : ''}`;
const nursery = (p) => `${living(p)}<g transform="translate(200 240) scale(2.050 1.500)">${nest(false)}</g>`;
const WAY = { born: nursery, shop, shelter, stray: street, gift };
export const waySVG = (way, part = daypart(), shut = false) => `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${WAY[way](part, shut)}</svg>`;
