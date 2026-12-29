// สมุดความทรงจำ: เรียงรูป เดต โน้ต และเรื่องที่ปักหมุด เป็นหน้าสมุดภาพ วาดในเบราว์เซอร์
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const { cover, sticker, wrapText, shape, solid, steady } = await import(`./polaroid.js${V}`);
const { dateSVG } = await import(`./home-art.js${V}`);
const { PLACES } = await import(`./home.js${V}`);
const { FIRSTS } = await import(`./together.js${V}`);
const G = await import(`./game.js${V}`);

export const W = 900, HT = 1200;
const PAD = 70, INNER = W - PAD * 2, FONT = "'Pet Mali', sans-serif", INK = '#2C3550', SUB = '#5A6684';
/** ปกผ้า: พื้น ขอบ ด้าย */
export const COVERS = {
    navy: { label: 'กรมท่า', bg: '#2B3F73', deep: '#1D2C54', thread: '#A9BCE8', pop: '#E0607F' }, berry: { label: 'เบอร์รี่', bg: '#94304E', deep: '#6B1F38', thread: '#F2B9C8', pop: '#F2C14E' },
    moss: { label: 'เขียวมอส', bg: '#2F6450', deep: '#1F4738', thread: '#A8D3BF', pop: '#F2C14E' }, honey: { label: 'น้ำผึ้ง', bg: '#D59A2E', deep: '#A06F16', thread: '#FFF0C4', pop: '#B23A4E' }, plum: { label: 'ม่วงลูกหว้า', bg: '#5D4578', deep: '#412F57', thread: '#CDB8E6', pop: '#F4A7B9' },
};
/** ลายปกและสติกเกอร์บนปกสมุด */
export const PATTERNS = { plain: 'เรียบ', dot: 'จุด', stripe: 'ลายทาง', heart: 'หัวใจ', star: 'ดาว' };
export const BADGES = { medal: 'เหรียญ (ทำครบ 10 ข้อ)', crown: 'มงกุฎ (ทำครบทุกข้อ)', mix: 'หัวใจกับดาว', heart: 'หัวใจ', star: 'ดาว', paw: 'อุ้งเท้า', blossom: 'ซากุระ', cat: 'หน้าแมว', bow: 'โบว์', spark: 'ประกาย' };
const PAPERS = ['#FFF0A8', '#FFD3DC', '#CFF0DC', '#D5E5FF'], TAPES = ['#F4A7B9', '#8FC6E8', '#F2D06B', '#A9DDB4'];
const sum = (s) => [...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0), font = (n, w = 500) => `${w} ${n}px ${FONT}`;
const thDay = (t, o = { day: 'numeric', month: 'long' }) => new Date(t).toLocaleDateString('th-TH', o);

/** เอาเฉพาะคำพูด ถ้ามีแต่ท่าทางก็ใช้ท่าทาง */
const spoken = (t) => t.replace(/\*[^*]+\*/g, ' ').trim() || t.replace(/\*/g, '');
/** รวมเรื่องจากทั้งบ้าน เก่าไปใหม่ */
export function gather(home, pets, { notes = true } = {}) {
    const out = [], dates = new Map(home.dates.map(d => [d.t, d.place]));
    for (const p of pets) for (const d of p.diary.filter(x => x.pin)) {
        const place = dates.get(d.t);
        out.push(place && PLACES[place] ? { k: 'date', t: d.t, id: d.id, text: d.text, place } : d.kind === 'grow' ? { k: 'pet', t: d.t, id: d.id, text: d.text, pet: p.id, stage: Math.max(0, G.STAGES.findIndex(s => d.text.includes(`โตเป็น${s.label}`))) } : { k: d.kind === 'say' ? 'say' : 'text', t: d.t, id: d.id, text: spoken(d.text), who: d.who, mark: d.mark });
    }
    for (const p of home.photos) out.push({ k: 'photo', t: p.t, id: p.id, url: p.url, text: p.cap });
    for (const j of home.journal || []) out.push({ k: 'journal', t: j.t, id: j.id, text: j.text, who: j.who });
    if (notes) for (const n of home.notes) out.push({ k: 'note', t: n.t, id: n.id, text: n.text, who: n.who, by: n.by });
    return out.sort((a, b) => a.t - b.t);
}

const sizes = new Map();
/** รู้ขนาดรูปก่อนจัดหน้า รูปที่ไฟล์หายไปไม่เอาลงสมุด */
async function measure(urls) {
    const left = urls.filter(u => !sizes.has(u));
    await Promise.all(Array.from({ length: 6 }, async () => { for (let u; (u = left.pop());) await new Promise(ok => { const im = new Image(); im.onload = () => { sizes.set(u, [im.width, im.height]); ok(); }; im.onerror = () => { sizes.set(u, null); ok(); }; im.src = u; }); }));
}

const pen = steady(document.createElement('canvas').getContext('2d'));
const HEAD = 38, LINE = 48, SIZE = 32;
const linesOf = (text, w, max) => { pen.font = font(SIZE, 500); return wrapText(pen, text.replace(/\s+/g, ' '), w, max); };
/** กล่องข้อความหนึ่งเรื่อง รู้ความสูงล่วงหน้า */
function block(e, w, max = 5) {
    const slip = e.k === 'note', leaf = e.k === 'journal', pad = slip ? 24 : leaf ? 30 : 0, lines = linesOf(e.k === 'say' ? `“${e.text}”` : e.text, w - pad * 2, max);
    return { e, w, pad, lines, h: (slip ? pad * 2 - 4 + 34 : leaf ? pad * 2 + 46 : HEAD) + lines.length * LINE };
}
function fitPhoto(e, w, h) { const [iw, ih] = sizes.get(e.url), s = Math.min((w - 24) / iw, (h - 24) / ih, 1.6); return { e, w: Math.round(iw * s) + 24, h: Math.round(ih * s) + 24 }; }

/** จัดหน้า คืนรายการหน้า แต่ละหน้ามีแถวที่รู้ตำแหน่งแล้ว */
export async function compose(home, pets, opt = {}) {
    await document.fonts?.load(font(30, 700), 'กA').catch(() => {}); await document.fonts?.load(font(30, 500), 'กA').catch(() => {});
    const all = gather(home, pets, opt), firsts = Object.entries(home.firsts || {}).filter(([k]) => FIRSTS[k]).map(([k, v]) => ({ k, ...v })).sort((a, b) => a.t - b.t); await measure([...all.filter(e => e.k === 'photo').map(e => e.url), ...firsts.map(f => f.url).filter(Boolean)]);
    const list = all.filter(e => e.k !== 'photo' || sizes.get(e.url)?.[0]), pages = [], bottom = HT - 96; let page = null, y = 0, month = '', flip = 0;
    const open = () => { page = { rows: [], from: 0 }; pages.push(page); y = 74; };
    const put = (row, t) => {
        const m = thDay(t, { month: 'long', year: 'numeric' }), head = m !== month ? 78 : 0;
        if (!page || y + head + row.h > bottom) open();
        if (head) { month = m; page.rows.push({ k: 'month', y, h: head, text: m }); y += head; }
        page.from ||= t; page.rows.push({ ...row, y }); y += row.h + 34;
    };
    for (let i = 0; i < list.length;) {
        const e = list[i];
        if (e.k === 'photo') {
            const n = list[i + 1];
            if (n?.k === 'photo') { const a = fitPhoto(e, 372, 440), b = fitPhoto(n, 372, 440); put({ k: 'two', a, b, h: Math.max(a.h, b.h) }, e.t); i += 2; continue; }
            const p = fitPhoto(e, 400, 470), side = [], w = INNER - p.w - 34; let h = 0; i++;
            if (w >= 250) while (list[i] && list[i].k !== 'photo' && list[i].k !== 'date' && list[i].k !== 'journal' && side.length < 3) { const b = block(list[i], w, 5); if (h + b.h > p.h) break; side.push(b); h += b.h + 22; i++; }
            put({ k: 'photo', p, side, flip: flip++ % 2, h: p.h }, e.t); continue;
        }
        if (e.k === 'date') { const b = block(e, INNER - 330 - 34, 6); put({ k: 'date', b, flip: flip++ % 2, h: Math.max(222, b.h) }, e.t); i++; continue; }
        if (e.k === 'pet') { const b = block(e, INNER - 190, 4); put({ k: 'pet', b, flip: flip++ % 2, h: Math.max(180, b.h) }, e.t); i++; continue; }
        const b = block(e, e.k === 'note' ? Math.min(INNER, 600) : INNER, e.k === 'journal' ? 11 : 6); put({ k: 'text', b, flip: e.k === 'note' ? flip++ % 2 : 0, h: b.h }, e.t); i++;
    }
    // รอยเท้าของน้องแต่ละวัย อยู่หน้าสุดท้าย
    const prints = pets.flatMap(p => [0, 1, 2].map(st => ({ name: p.name, st, t: Number(p.health?.paws?.[st]) || 0 })).filter(x => x.t > 0)).slice(0, 12);
    if (prints.length) pages.push({ from: prints[0].t, rows: [{ k: 'paws', y: 74, h: 96 + Math.ceil(prints.length / 3) * 250, list: prints }] });
    if (firsts.length) pages.unshift({ from: firsts[0].t, rows: [{ k: 'firsts', y: 74, h: 96 + firsts.length * 118, list: firsts.map(f => ({ ...f, url: f.url && sizes.get(f.url)?.[0] ? f.url : '', lines: linesOf(f.text, INNER - 170, 1) })) }] });
    return { pages, list };
}

// ---------- วาด ----------
function paper(c, C, HT = 1200) {
    c.fillStyle = '#F6F9FE'; c.fillRect(0, 0, W, HT); c.strokeStyle = '#DCE6F6'; c.lineWidth = 1.5; c.beginPath();
    for (let x = 25; x < W; x += 34) { c.moveTo(x, 0); c.lineTo(x, HT); } for (let y = 25; y < HT; y += 34) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
    const g = c.createLinearGradient(0, 0, 46, 0); g.addColorStop(0, 'rgba(40,55,95,.26)'); g.addColorStop(1, 'rgba(40,55,95,0)'); c.fillStyle = g; c.fillRect(0, 0, 46, HT);
    c.fillStyle = C.bg; c.fillRect(W - 10, 0, 10, HT);
}
function tape(c, x, y, seed, r) { c.save(); c.translate(x, y); c.rotate(r); c.globalAlpha = .82; c.fillStyle = TAPES[seed % 4]; c.fillRect(-52, -15, 104, 30); c.globalAlpha = .35; c.fillStyle = '#fff'; for (let i = -48; i < 52; i += 16) c.fillRect(i, -15, 7, 30); c.restore(); }
async function photo(c, p, cx, y, load) {
    const im = await load(p.e.url), s = sum(p.e.id), r = ((s % 7) - 3) * .009; c.save(); c.translate(cx, y + p.h / 2); c.rotate(r);
    c.shadowColor = 'rgba(30,42,80,.34)'; c.shadowBlur = 16; c.shadowOffsetY = 6; c.fillStyle = '#fff'; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.shadowColor = 'transparent';
    if (im) c.drawImage(im, -p.w / 2 + 12, -p.h / 2 + 12, p.w - 24, p.h - 24); c.restore(); tape(c, cx, y + 2, s, r + (s % 2 ? .07 : -.06));
}
const MARKS = { bday: 'วันเกิด', fest: 'เทศกาล', gift: 'ของขวัญ', count: 'ปีใหม่' };
function leafPage(c, b, x, y, C) {
    const e = b.e; c.save(); c.shadowColor = 'rgba(30,42,80,.26)'; c.shadowBlur = 12; c.shadowOffsetY = 5; c.fillStyle = '#FFFDF6'; c.beginPath(); c.roundRect(x, y, b.w, b.h, 6); c.fill(); c.restore();
    c.strokeStyle = '#E9B7C0'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 18, y + 8); c.lineTo(x + 18, y + b.h - 8); c.stroke();
    c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = C.bg; c.font = font(25, 700); c.fillText(`ไดอารี่ของ${e.who}`, x + b.pad, y + b.pad - 6); c.textAlign = 'right'; c.fillStyle = SUB; c.font = font(22, 700); c.fillText(thDay(e.t), x + b.w - b.pad, y + b.pad - 4);
    let ty = y + b.pad + 40; c.textAlign = 'left'; c.font = font(SIZE, 500); for (const l of b.lines) { c.strokeStyle = '#D5E2F4'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + b.pad, ty + LINE - 5); c.lineTo(x + b.w - b.pad, ty + LINE - 5); c.stroke(); c.fillStyle = INK; c.fillText(l, x + b.pad, ty); ty += LINE; }
}
function words(c, b, x, y, C) {
    const e = b.e, slip = e.k === 'note'; if (e.k === 'journal') return leafPage(c, b, x, y, C);
    if (slip) { const s = sum(e.id); c.save(); c.translate(x + b.w / 2, y + b.h / 2); c.rotate(((s % 5) - 2) * .006); c.shadowColor = 'rgba(30,42,80,.26)'; c.shadowBlur = 10; c.shadowOffsetY = 4; c.fillStyle = PAPERS[s % 4]; c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); c.restore(); c.fillStyle = C.pop; c.beginPath(); c.arc(x + b.w / 2, y + 4, 10, 0, 7); c.fill(); }
    c.textAlign = 'left'; c.textBaseline = 'top'; let ty = y + (slip ? b.pad - 4 : 0);
    if (!slip) { const head = thDay(e.t) + (e.k === 'say' ? `  ${e.who} พูดไว้` : ''); c.fillStyle = C.bg; c.font = font(24, 700); c.fillText(head, x, ty); if (MARKS[e.mark]) { const hx = x + c.measureText(head).width + 12, w = c.measureText(MARKS[e.mark]).width + 24; c.fillStyle = C.pop; c.beginPath(); c.roundRect(hx, ty - 3, w, 34, 17); c.fill(); c.fillStyle = '#fff'; c.font = font(21, 700); c.fillText(MARKS[e.mark], hx + 12, ty + 2); } ty += HEAD; }
    c.fillStyle = slip ? '#33262B' : INK; c.font = font(SIZE, 500); for (const l of b.lines) { c.fillText(l, x + b.pad, ty); ty += LINE; }
    if (slip) { c.fillStyle = '#6B5560'; c.font = font(23, 700); c.textAlign = 'right'; c.fillText(`${e.who} ${thDay(e.t, { day: 'numeric', month: 'short' })}`, x + b.w - b.pad, ty); }
}
/** o = { cover, load, petSrc(id, stage) } */
export async function drawPage(canvas, page, no, total, o) {
    const C = COVERS[o.cover] || COVERS.navy, c = steady(canvas.getContext('2d')); canvas.width = W; canvas.height = HT; paper(c, C);
    for (const r of page.rows) {
        const L = PAD, R = W - PAD;
        if (r.k === 'month') { c.textAlign = 'left'; c.textBaseline = 'top'; c.font = font(40, 700); c.fillStyle = INK; c.fillText(r.text, L, r.y); const w = c.measureText(r.text).width; c.strokeStyle = C.pop; c.lineWidth = 4; c.lineCap = 'round'; c.setLineDash([12, 11]); c.beginPath(); c.moveTo(L, r.y + 60); c.lineTo(L + w, r.y + 60); c.stroke(); c.setLineDash([]); }
        if (r.k === 'two') { await photo(c, r.a, L + 186, r.y + (r.h - r.a.h) / 2, o.load); await photo(c, r.b, R - 186, r.y + (r.h - r.b.h) / 2, o.load); }
        if (r.k === 'photo') { const alone = !r.side.length; await photo(c, r.p, alone ? W / 2 : r.flip ? R - r.p.w / 2 : L + r.p.w / 2, r.y, o.load); let y = r.y + Math.max(0, (r.h - r.side.reduce((n, b) => n + b.h + 22, -22)) / 2); for (const b of r.side) { words(c, b, r.flip ? L : L + r.p.w + 34, y, C); y += b.h + 22; } }
        if (r.k === 'date') { const im = await o.load(solid(dateSVG(r.b.e.place), 660, 429)), x = r.flip ? R - 330 : L, y = r.y + (r.h - 214) / 2; c.save(); c.translate(x + 165, y + 107); c.rotate(r.flip ? .014 : -.014); c.shadowColor = 'rgba(30,42,80,.3)'; c.shadowBlur = 12; c.shadowOffsetY = 5; c.fillStyle = '#fff'; c.fillRect(-165, -107, 330, 214); c.shadowColor = 'transparent'; if (im) cover(c, im, -155, -97, 310, 194, 1); c.restore(); tape(c, x + 165, y + 2, sum(r.b.e.id), r.flip ? .06 : -.05); words(c, r.b, r.flip ? L : L + 364, r.y + (r.h - r.b.h) / 2, C); }
        if (r.k === 'pet') { const im = await o.load(o.petSrc(r.b.e.pet, r.b.e.stage)); if (im) sticker(c, im, r.flip ? R - 80 : L + 80, r.y + r.h - 8, 150, r.h - 16, 5); words(c, r.b, r.flip ? L : L + 190, r.y + (r.h - r.b.h) / 2, C); }
        if (r.k === 'text') words(c, r.b, r.flip ? R - r.b.w : L, r.y, C);
        if (r.k === 'paws') {
            c.textAlign = 'left'; c.textBaseline = 'top'; c.font = font(46, 700); c.fillStyle = INK; c.fillText('รอยเท้าของน้อง', L, r.y); const tw = c.measureText('รอยเท้าของน้อง').width; c.strokeStyle = C.pop; c.lineWidth = 4; c.lineCap = 'round'; c.setLineDash([12, 11]); c.beginPath(); c.moveTo(L, r.y + 68); c.lineTo(L + tw, r.y + 68); c.stroke(); c.setLineDash([]);
            r.list.forEach((p, i) => { const cw = (R - L) / 3, x = L + cw * (i % 3 + .5), y = r.y + 96 + Math.floor(i / 3) * 250; c.save(); c.translate(x, y + 84); c.rotate((i % 2 ? .12 : -.1)); c.fillStyle = '#fff'; c.shadowColor = 'rgba(30,20,40,.22)'; c.shadowBlur = 10; c.shadowOffsetY = 4; c.fillRect(-92, -84, 184, 168); c.shadowColor = 'transparent'; c.restore(); shape(c, 'paw', x, y + 78, [5.4, 6.4, 7.4][p.st] || 6, C.pop, i % 2 ? .12 : -.1); c.textAlign = 'center'; c.textBaseline = 'top'; c.fillStyle = INK; c.font = font(27, 700); c.fillText(wrapText(c, `${p.name} ${['แรกเกิด', 'วัยซน', 'ตัวเต็มวัย'][p.st] || ''}`, cw - 20, 1)[0] || '', x, y + 176); c.font = font(22, 500); c.fillStyle = SUB; c.fillText(thDay(p.t, { day: 'numeric', month: 'short', year: '2-digit' }), x, y + 210); });
        }
        if (r.k === 'firsts') {
            c.textAlign = 'left'; c.textBaseline = 'top'; c.font = font(46, 700); c.fillStyle = INK; c.fillText('ครั้งแรกของเรา', L, r.y); const tw = c.measureText('ครั้งแรกของเรา').width; c.strokeStyle = C.pop; c.lineWidth = 4; c.lineCap = 'round'; c.setLineDash([12, 11]); c.beginPath(); c.moveTo(L, r.y + 68); c.lineTo(L + tw, r.y + 68); c.stroke(); c.setLineDash([]);
            let y = r.y + 96, i = 0;
            for (const f of r.list) {
                const im = f.url ? await o.load(f.url) : f.place ? await o.load(solid(dateSVG(f.place, 'full'), 300, 195)) : null, tx = L + 150;
                c.save(); c.translate(L + 62, y + 52); c.rotate((i++ % 2 ? 1 : -1) * .035); c.shadowColor = 'rgba(30,42,80,.3)'; c.shadowBlur = 9; c.shadowOffsetY = 4; c.fillStyle = '#fff'; c.fillRect(-58, -46, 116, 92); c.shadowColor = 'transparent';
                if (im) cover(c, im, -52, -40, 104, 80, .3); else { c.fillStyle = ['#FFD3DC', '#D5E5FF', '#FFF0A8', '#CFF0DC'][i % 4]; c.fillRect(-52, -40, 104, 80); shape(c, f.k === 'pet' || f.k === 'baby' || f.k === 'friend' ? 'paw' : f.k === 'fest' ? 'star' : 'heart', 0, 0, 2.4, C.bg); }
                c.restore(); c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = C.bg; c.font = font(23, 700); c.fillText(thDay(f.t, { day: 'numeric', month: 'long', year: 'numeric' }), tx, y - 6); c.fillStyle = INK; c.font = font(31, 700); c.fillText(FIRSTS[f.k], tx, y + 26); c.fillStyle = SUB; c.font = font(26, 500); c.fillText(f.lines[0] || '', tx, y + 70);
                y += 118;
            }
        }
    }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(22, 700); c.fillStyle = SUB; c.fillText(String(no), W / 2, HT - 44); shape(c, 'paw', W / 2 - 40, HT - 46, 1, C.pop); shape(c, 'paw', W / 2 + 40, HT - 46, 1, C.pop);
    return canvas;
}
export async function drawCover(canvas, o) {
    const C = COVERS[o.cover] || COVERS.navy, c = steady(canvas.getContext('2d')); canvas.width = W; canvas.height = HT;
    c.fillStyle = C.bg; c.fillRect(0, 0, W, HT); c.fillStyle = C.deep; c.fillRect(0, 0, 74, HT);
    for (let i = 0; i < 1500; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.06)'; c.fillRect((i * 197.3) % W, (i * 331.7) % HT, 3 + i % 7, 1.6); }
    const badge = typeof o.badge === 'string' && Object.hasOwn(BADGES, o.badge) && o.badge !== 'mix' ? o.badge : ''; // ลายปก
    c.save(); c.globalAlpha = .2; c.fillStyle = C.thread;
    if (o.pattern === 'dot') for (let y = 30, r = 0; y < HT; y += 54, r++) for (let x = r % 2 ? 128 : 100; x < W; x += 56) { c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); }
    if (o.pattern === 'stripe') for (let x = 96; x < W; x += 64) c.fillRect(x, 0, 30, HT);
    if (o.pattern === 'heart' || o.pattern === 'star') for (let y = 40, r = 0; y < HT; y += 78, r++) for (let x = r % 2 ? 150 : 110; x < W; x += 82) shape(c, o.pattern, x, y, 1.6, C.thread, r % 2 ? .2 : -.2);
    c.restore();
    c.strokeStyle = C.thread; c.lineWidth = 5; c.lineCap = 'round'; c.setLineDash([20, 16]); c.strokeRect(108, 36, W - 144, HT - 72); c.setLineDash([]);
    // ป้ายผ้า
    const mid = 74 + (W - 74) / 2; c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 18; c.shadowOffsetY = 8; c.fillStyle = '#F6F9FE'; c.beginPath(); c.roundRect(mid - 300, 130, 600, 640, 34); c.fill(); c.restore();
    c.strokeStyle = C.bg; c.lineWidth = 3; c.setLineDash([12, 10]); c.beginPath(); c.roundRect(mid - 282, 148, 564, 604, 24); c.stroke(); c.setLineDash([]);
    const im = (await Promise.all(o.pets.slice(0, 3).map(o.load))).filter(x => x?.width); im.slice(1).forEach((x, i) => sticker(c, x, mid + (i ? 190 : -190), 722, 170, 240, 6)); if (im[0]) sticker(c, im[0], mid, 728, im.length > 1 ? 340 : 430, im.length > 1 ? 450 : 500, 9);
    [[-215, 214, 2.4], [222, 236, 1.9], [150, 186, 1.2], [-140, 178, 1.3], ...(badge ? [[-228, 690, 2], [232, 664, 2.6]] : [])].forEach(([x, y, s], i) => shape(c, badge || (i % 2 ? 'star' : 'heart'), mid + x, y, s, i % 2 ? '#F2C14E' : C.pop, i % 2 ? .2 : -.2, badge ? '#fff' : ''));
    c.textAlign = 'center'; c.textBaseline = 'top'; let y = 818, s = 58; c.font = font(s, 700); while (s > 38 && c.measureText(o.title).width > 640) c.font = font(s -= 4, 700); c.fillStyle = '#fff';
    for (const l of wrapText(c, o.title, 660, 2)) { c.fillText(l, mid, y); y += s * 1.34; }
    c.fillStyle = C.thread; c.font = font(30, 700); y += 8; for (const l of wrapText(c, o.names, 660, 2)) { c.fillText(l, mid, y); y += 42; } c.font = font(26, 500); c.fillText(o.since, mid, y + 4);
    return canvas;
}
/** หน้าสุดท้าย */
export async function drawEnd(canvas, o) {
    const C = COVERS[o.cover] || COVERS.navy, c = steady(canvas.getContext('2d')); canvas.width = W; canvas.height = HT; paper(c, C); c.textAlign = 'center'; c.textBaseline = 'top';
    c.fillStyle = SUB; c.font = font(34, 700); c.fillText('อยู่ด้วยกันมาแล้ว', W / 2, 190); c.fillStyle = C.bg; c.font = font(150, 700); c.fillText(o.days.toLocaleString('th-TH'), W / 2, 226); c.fillStyle = SUB; c.font = font(34, 700); c.fillText('วัน', W / 2, 400);
    c.fillStyle = INK; c.font = font(34, 500); let y = 490; for (const l of o.lines) { c.fillText(l, W / 2, y); y += 56; }
    const im = await o.load(o.pets[0]); if (im) sticker(c, im, W / 2, 1022, 290, 262, 7); shape(c, 'heart', W / 2 - 190, 860, 3, C.pop, -.25); shape(c, 'heart', W / 2 + 194, 830, 2.2, '#F2C14E', .25);
    c.fillStyle = SUB; c.font = font(27, 700); c.fillText('หน้าต่อไปยังว่างอยู่ ไปเขียนด้วยกันนะ', W / 2, 1066);
    return canvas;
}

/** การ์ดสรุปปี  o = { cover, load, pets, year, names, tiles: [[เลข, คำ]], best: [{ t, text }], letter, who } */
export async function drawRecap(canvas, o) {
    await document.fonts?.load(font(30, 700), 'กA').catch(() => {}); await document.fonts?.load(font(30, 500), 'กA').catch(() => {});
    const C = COVERS[o.cover] || COVERS.navy, tall = document.createElement('canvas'), c = steady(tall.getContext('2d')), MAX = 2000; tall.width = W; tall.height = MAX; paper(c, C, MAX); c.textBaseline = 'top'; c.textAlign = 'left'; let end = 0;
    c.fillStyle = C.bg; let ts = 64; c.font = font(ts, 700); while (ts > 40 && c.measureText(o.title).width > 540) c.font = font(ts -= 4, 700); c.fillText(o.title, PAD, 62 + (64 - ts) / 2); c.fillStyle = SUB; c.font = font(27, 700); c.fillText(wrapText(c, o.names, 560, 1)[0], PAD, 150);
    const im = (await Promise.all(o.pets.slice(0, 2).map(o.load))).filter(x => x?.width); if (im[1]) sticker(c, im[1], W - PAD - 190, 196, 96, 120, 4); if (im[0]) sticker(c, im[0], W - PAD - 78, 204, 150, 164, 6);
    // ตัวเลขของปี
    const tw = (INNER - 40) / 3; o.tiles.slice(0, 6).forEach(([n, l], i) => {
        const x = PAD + (i % 3) * (tw + 20), y = 226 + Math.floor(i / 3) * 158; c.save(); c.shadowColor = 'rgba(30,42,80,.2)'; c.shadowBlur = 10; c.shadowOffsetY = 4; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x, y, tw, 138, 18); c.fill(); c.restore();
        c.textAlign = 'center'; c.fillStyle = i % 2 ? C.pop : C.bg; let s = 64; c.font = font(s, 700); while (s > 36 && c.measureText(n).width > tw - 24) c.font = font(s -= 4, 700); c.fillText(n, x + tw / 2, y + 12 + (64 - s) / 2); c.fillStyle = SUB; c.font = font(23, 700); c.fillText(l, x + tw / 2, y + 96);
    });
    let y = 226 + Math.ceil(Math.min(6, o.tiles.length) / 3) * 158 + 22; c.textAlign = 'left';
    const best = o.best.slice(0, o.letter ? 2 : 3);
    if (best.length) { c.fillStyle = INK; c.font = font(34, 700); c.fillText(o.bestTitle || 'เรื่องเด่นของปี', PAD, y); y += 54; for (const b of best) { shape(c, 'heart', PAD + 14, y + 40, 1.3, C.pop); c.fillStyle = C.bg; c.font = font(22, 700); c.fillText(thDay(b.t), PAD + 40, y); c.fillStyle = INK; c.font = font(28, 500); let ty = y + 30; for (const l of linesOf2(c, b.text, INNER - 40, 2)) { c.fillText(l, PAD + 40, ty); ty += 40; } y = ty + 16; } }
    if (o.letter) {
        c.font = font(27, 500); const lines = wrapText(c, o.letter.replace(/\s+/g, ' '), INNER - 60, 16), h = lines.length * 40 + 92; y = Math.max(y + 10, HT - 84 - h); end = y + h;
        c.save(); c.shadowColor = 'rgba(30,42,80,.26)'; c.shadowBlur = 12; c.shadowOffsetY = 5; c.fillStyle = '#FFFDF6'; c.beginPath(); c.roundRect(PAD, y, INNER, h, 8); c.fill(); c.restore(); tape(c, W / 2, y + 2, 3, -.03);
        c.fillStyle = C.bg; c.font = font(25, 700); c.fillText(`จาก${o.who}`, PAD + 30, y + 24); c.fillStyle = INK; c.font = font(27, 500); let ty = y + 66; for (const l of lines) { c.fillText(l, PAD + 30, ty); ty += 40; }
    } else if (!best.length) { c.fillStyle = SUB; c.font = font(28, 500); c.fillText('ปักหมุดเรื่องในไดอารี่ไว้ แล้วเรื่องเด่นจะมาอยู่ตรงนี้', PAD, y); }
    const H2 = Math.min(MAX, Math.max(HT, end + 84)); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(22, 700); c.fillStyle = SUB; c.fillText('Pet Together', W / 2, H2 - 44); shape(c, 'paw', W / 2 - 90, H2 - 46, 1, C.pop); shape(c, 'paw', W / 2 + 90, H2 - 46, 1, C.pop);
    canvas.width = W; canvas.height = H2; steady(canvas.getContext('2d')).drawImage(tall, 0, 0); return canvas;
}
const linesOf2 = (c, text, w, max) => wrapText(c, text.replace(/\s+/g, ' '), w, max);

// ---------- การ์ดอวยพร ----------
/** [คำบนการ์ด, สีพื้น, สีเน้น, สีตัวหนังสือ, ลาย] */
const CARDROOT = new URL('../cards/', import.meta.url).href;
export const CARDS = { love: ['รักนะ', '#F9CFDC', '#C8466B', '#6B1F38', 'heart'], bday: ['สุขสันต์วันเกิด', '#FFF1D6', '#E0607F', '#5A3A22', 'balloon'], anniv: ['สุขสันต์วันครบรอบ', '#FBE1EA', '#94304E', '#6B1F38', 'blossom'], newyear: ['สวัสดีปีใหม่', '#20264A', '#F2C14E', '#FFF3C4', 'burst'], thanks: ['ขอบคุณนะ', '#DDF3E4', '#2F6450', '#234B3B', 'flower'], miss: ['คิดถึงนะ', '#DCEBFA', '#2B3F73', '#24406F', 'star'] };
/** o = { kind, msg, photo (ที่อยู่รูป), from, to, load } */
export async function drawCard(canvas, o) {
    await document.fonts?.load(font(30, 700), 'กA').catch(() => {}); await document.fonts?.load(font(30, 500), 'กA').catch(() => {});
    const [title, bg, pop, ink, art] = Object.hasOwn(CARDS, o.kind) ? CARDS[o.kind] : CARDS.love, c = steady(canvas.getContext('2d')), im = o.photo ? await o.load(o.photo) : null; canvas.width = W; canvas.height = HT;
    // พื้นการ์ดแบบรูปวาด (โฟลเดอร์ cards) ลายอยู่ที่ขอบ กลางว่าง  โหลดไม่ได้ใช้ลายที่วาดด้วยโค้ดแทน
    const kind = Object.hasOwn(CARDS, o.kind) ? o.kind : 'love', back = await Promise.resolve(o.load(`${CARDROOT}${kind}.webp${V}`)).catch(() => null);
    c.fillStyle = bg; c.fillRect(0, 0, W, HT); const cols = [pop, '#FFFFFF', '#F2C14E', pop];
    if (back) c.drawImage(back, 0, 0, W, HT); else {
        for (let i = 0; i < 46; i++) { const x = (i * 197.3) % W, y = (i * 331.7 + (i % 5) * 60) % HT; if (x > 70 && x < W - 70 && y > 70 && y < HT - 70) continue; shape(c, art, x, y, 1.3 + i % 3 * .7, cols[i % 4], i, art === 'burst' ? '' : '#fff'); } c.globalAlpha = 1;
        c.strokeStyle = pop; c.lineWidth = 4; c.lineCap = 'round'; c.setLineDash([16, 14]); c.beginPath(); c.roundRect(46, 46, W - 92, HT - 92, 30); c.stroke(); c.setLineDash([]);
    }
    c.textBaseline = 'top'; c.textAlign = back ? 'center' : 'left'; c.fillStyle = ink; c.font = font(34, 700); if (o.to) c.fillText(wrapText(c, `ถึง ${o.to}`, back ? 560 : 700, 1)[0], back ? W / 2 : 96, back ? 100 : 92);
    let y = 160;
    if (im) { const s = Math.min(690 / im.width, 470 / im.height), w = Math.round(im.width * s), h = Math.round(im.height * s); c.save(); c.translate(W / 2, y + h / 2 + 16); c.rotate(-.025); c.shadowColor = 'rgba(30,20,40,.35)'; c.shadowBlur = 18; c.shadowOffsetY = 7; c.fillStyle = '#fff'; c.fillRect(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32); c.shadowColor = 'transparent'; c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); tape(c, W / 2, y + 6, 1, -.06); y += h + 70; } else y += 120;
    c.textAlign = 'center'; c.fillStyle = pop; let ts = 76; c.font = font(ts, 700); while (ts > 46 && c.measureText(title).width > 720) c.font = font(ts -= 4, 700); c.fillText(title, W / 2, y); y += ts * 1.42;
    c.fillStyle = ink; c.font = font(34, 500); for (const l of wrapText(c, (o.msg || '').replace(/\s+/g, ' '), 700, Math.max(1, Math.floor((HT - 190 - y) / 50)))) { c.fillText(l, W / 2, y); y += 50; }
    c.textAlign = back ? 'center' : 'right'; c.font = font(34, 700); if (o.from) c.fillText(wrapText(c, `จาก ${o.from}`, back ? 560 : 600, 1)[0], back ? W / 2 : W - 96, back ? HT - 162 : HT - 148); if (!back) shape(c, 'heart', W - 96 - 14, HT - 86, 1.5, pop);
    return canvas;
}
