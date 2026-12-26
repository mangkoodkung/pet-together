// สไตล์ของหน้าต่าง: ให้สีหลักกับสีเน้น แล้วคำนวณสีที่เหลือให้อ่านออกเสมอ
const hex = (r, g, b) => `#${[r, g, b].map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`;
const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
export const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(...x.map((v, i) => v + (y[i] - v) * t)); };
const lum = (h) => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
/** ดันสีไปทางเข้มหรืออ่อนจนต่างจากทุกพื้นหลังที่ให้มาพอ */
export function ensure(fg, bgs, min) {
    const worst = (c) => Math.min(...bgs.map(b => contrast(c, b)));
    if (worst(fg) >= min) return fg;
    const to = worst('#000000') > worst('#ffffff') ? '#000000' : '#ffffff';
    for (let t = .04; t <= 1; t += .04) { const c = mix(fg, to, t); if (worst(c) >= min) return c; }
    return to;
}
const on = (bg) => ensure(contrast('#ffffff', bg) >= 4.5 ? '#ffffff' : '#17181c', [bg], 4.5);
/** ถ้าทั้งขาวและดำบนสีนี้ไม่ชัดพอ ให้ขยับสีพื้นเล็กน้อย */
const solid = (c, dark = false) => (contrast('#ffffff', c) >= 4.5 || contrast('#17181c', c) >= 5 ? c : dark ? ensure(c, ['#17181c'], 5) : ensure(c, ['#ffffff'], 4.6));

export function tokens({ base, accent, dark = false, over = {} }) {
    const frame = solid(base), pale = lum(frame) > .6;
    const panel = over.panel || (dark ? mix(frame, '#0b0d13', lum(frame) < .03 ? .35 : pale ? .88 : .76) : mix(frame, '#ffffff', pale ? .55 : .88));
    const panel2 = over.panel2 || (dark ? mix(panel, '#ffffff', .1) : mix(panel, frame, pale ? .5 : .1));
    const card = over.card || (dark ? mix(panel, '#ffffff', .07) : '#ffffff');
    const grounds = [panel, panel2, card];
    const ink = ensure(over.ink || (dark ? '#f3f4f8' : mix(frame, '#0d0f14', .72)), grounds, 8);
    const pri = solid(ensure(over.pri || (dark ? mix(frame, '#ffffff', .28) : pale ? '#2a2f3a' : frame), [panel, card], 3), dark), acc = solid(ensure(accent, [panel, card], 3), dark);
    const t = {
        frame, 'frame-deep': mix(frame, '#000000', .38), 'on-frame': on(frame), 'on-frame-2': ensure(mix(on(frame), frame, .26), [frame], 4.6), stitch: mix(frame, on(frame), .42),
        panel, 'panel-2': panel2, card, ink, 'ink-2': ensure(over['ink-2'] || mix(ink, panel, .3), grounds, 4.6),
        line: ensure(mix(panel, ink, .28), [card], 1.5), track: mix(panel, ink, .2), edge: mix(panel, dark ? '#000000' : ink, dark ? .45 : .26), ph: ensure(mix(ink, card, .4), [card], 4.6),
        pri, 'pri-deep': mix(pri, '#000000', .38), 'on-pri': on(pri), acc, 'acc-deep': mix(acc, '#000000', .38), 'on-acc': on(acc),
        'acc-text': ensure(over['acc-text'] || acc, grounds, 4.6), gold: over.gold || '#edb93b', 'gold-deep': '#a87610', 'gold-line': ensure(over.gold || '#edb93b', [card, panel], dark ? 3 : 1.6),
        good: ensure('#3f8f62', grounds, 4.6), focus: ensure(over.gold || '#edb93b', [panel, card, frame].filter(b => contrast(b, frame) > 1.2 || b === frame), 1.6),
    };
    return t;
}

/** shape: felt = เย็บผ้า, soft = มนนุ่ม, crisp = เหลี่ยมคม, pixel = เครื่องเกม */
export const SKINS = {
    felt: { label: 'ผ้าสักหลาด', shape: 'felt', base: '#1f4f4a', accent: '#c8466b', over: { panel: '#e3eeea', panel2: '#cfe0da', ink: '#17302d', 'ink-2': '#47635e', 'acc-text': '#7f2336' } },
    paper: { label: 'กระดาษขาว', shape: 'crisp', base: '#f4f6f8', accent: '#0b7f86', over: { panel: '#ffffff', panel2: '#e9edf1', card: '#f4f6f8', pri: '#27303d' } },
    night: { label: 'กลางคืน', shape: 'soft', base: '#30356b', accent: '#ff9db0', dark: true },
    candy: { label: 'ลูกกวาด', shape: 'soft', base: '#f3a6c4', accent: '#7a4fd0', over: { panel: '#fff3f8', panel2: '#fbdce9', pri: '#b23a72' } },
    game: { label: 'เครื่องเกม', shape: 'pixel', base: '#cfc9bb', accent: '#9b2257', over: { panel: '#d3dfb0', panel2: '#b9c98f', card: '#e4ecc8', ink: '#1d331d', pri: '#2f4b2c' } },
    ink: { label: 'ดำชัด', shape: 'crisp', base: '#000000', accent: '#ffd400', dark: true, over: { panel: '#000000', panel2: '#1f1f1f', card: '#161616', ink: '#ffffff', 'ink-2': '#d6d6d6', pri: '#ffffff', gold: '#ffd400' } },
    xmas: { label: 'คริสต์มาส', shape: 'felt', base: '#7d1f2d', accent: '#2f6b45', over: { panel: '#f7ecd8', panel2: '#ecdcbd', card: '#fffaf0', ink: '#3a1c16' } },
};
export const CUSTOM = { base: '#3b5b8c', accent: '#e07a3f', dark: false, shape: 'soft' };
export const SHAPES = { felt: 'เย็บผ้า', soft: 'มน', crisp: 'เหลี่ยม', pixel: 'พิกเซล' };

const okHex = (x, d) => (/^#[0-9a-f]{6}$/i.test(x) ? x.toLowerCase() : d);
export function skinOf(id, mine = {}) {
    if (id === 'mine') return { label: 'สีของฉัน', shape: SHAPES[mine.shape] ? mine.shape : CUSTOM.shape, base: okHex(mine.base, CUSTOM.base), accent: okHex(mine.accent, CUSTOM.accent), dark: !!mine.dark };
    return Object.hasOwn(SKINS, id) ? SKINS[id] : SKINS.felt;
}
export const styleOf = (skin) => Object.entries(tokens(skin)).map(([k, v]) => `--${k}:${v}`).join(';');
