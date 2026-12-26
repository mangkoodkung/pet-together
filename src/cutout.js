// ตัดพื้นหลังรูปสัตว์ในเบราว์เซอร์ด้วยโมเดล U-2-Net ตัวเล็ก ไม่ส่งรูปออกนอกเครื่อง
const VENDOR = new URL('../vendor/', import.meta.url).href;
const IN = 320;      // ขนาดที่โมเดลรับ
const WORK = 720;    // ด้านยาวสุดของรูปที่เก็บ
let ready = null;

function load() {
    return ready ||= (async () => {
        if (!window.ort?.InferenceSession) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = `${VENDOR}ort.wasm.min.js`; s.onload = ok; s.onerror = () => no(new Error('โหลดตัวตัดพื้นหลังไม่สำเร็จ ตรวจว่าโฟลเดอร์ vendor อยู่ครบ')); document.head.append(s); });
        const ort = window.ort;
        ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = VENDOR;
        const session = await ort.InferenceSession.create(`${VENDOR}u2netp.onnx`, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
        return { ort, session };
    })().catch((e) => { ready = null; throw e; });
}

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const ctx2d = (c) => c.getContext('2d', { willReadFrequently: true });

export async function readImage(src) {
    const url = typeof src === 'string' ? src : URL.createObjectURL(src);
    try { const img = new Image(); img.src = url; await img.decode(); return img; } finally { if (typeof src !== 'string') URL.revokeObjectURL(url); }
}
export function fit(img, max) {
    const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, max / Math.max(w, h)), c = canvas(w * k, h * k);
    const x = ctx2d(c); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
    return c;
}

async function modelMask(c) {
    const { ort, session } = await load();
    const s = canvas(IN, IN), x = ctx2d(s); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, IN, IN);
    const px = x.getImageData(0, 0, IN, IN).data, n = IN * IN, data = new Float32Array(n * 3);
    let top = 1; for (let i = 0; i < n * 4; i++) if (i % 4 < 3 && px[i] > top) top = px[i];
    const mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225];
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) data[k * n + i] = (px[i * 4 + k] / top - mean[k]) / std[k];
    const out = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', data, [1, 3, IN, IN]) });
    const m = out[session.outputNames[0]].data;
    let lo = Infinity, hi = -Infinity; for (let i = 0; i < n; i++) { if (m[i] < lo) lo = m[i]; if (m[i] > hi) hi = m[i]; }
    const im = x.createImageData(IN, IN);
    for (let i = 0; i < n; i++) { im.data[i * 4] = 255 * (m[i] - lo) / (hi - lo || 1); im.data[i * 4 + 3] = 255; }
    x.putImageData(im, 0, 0);
    const big = canvas(c.width, c.height), b = ctx2d(big); b.imageSmoothingQuality = 'high'; b.drawImage(s, 0, 0, c.width, c.height);
    const q = b.getImageData(0, 0, c.width, c.height).data, mask = new Float32Array(c.width * c.height);
    for (let i = 0; i < mask.length; i++) mask[i] = q[i * 4] / 255;
    return mask;
}

/** ค่าเฉลี่ยในกรอบ ใช้ผลรวมสะสมจึงเร็วเท่ากันทุกรัศมี */
function box(a, w, h, r) {
    const t = new Float32Array(a.length), o = new Float32Array(a.length);
    for (let y = 0; y < h; y++) { let s = 0, n = 0; const y0 = y * w; for (let x = 0; x < Math.min(r, w); x++) { s += a[y0 + x]; n++; } for (let x = 0; x < w; x++) { if (x + r < w) { s += a[y0 + x + r]; n++; } if (x - r - 1 >= 0) { s -= a[y0 + x - r - 1]; n--; } t[y0 + x] = s / n; } }
    for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let y = 0; y < Math.min(r, h); y++) { s += t[y * w + x]; n++; } for (let y = 0; y < h; y++) { if (y + r < h) { s += t[(y + r) * w + x]; n++; } if (y - r - 1 >= 0) { s -= t[(y - r - 1) * w + x]; n--; } o[y * w + x] = s / n; } }
    return o;
}
/** Guided filter: ให้ขอบหน้ากากเกาะตามเส้นขนในรูปจริง */
function refine(mask, px, w, h, r = 7, eps = 2e-4) {
    const n = w * h, g = new Float32Array(n), gg = new Float32Array(n), gm = new Float32Array(n);
    for (let i = 0; i < n; i++) { g[i] = (px[i * 4] * .299 + px[i * 4 + 1] * .587 + px[i * 4 + 2] * .114) / 255; gg[i] = g[i] * g[i]; gm[i] = g[i] * mask[i]; }
    const mg = box(g, w, h, r), mm = box(mask, w, h, r), cgg = box(gg, w, h, r), cgm = box(gm, w, h, r), a = new Float32Array(n), b = new Float32Array(n);
    for (let i = 0; i < n; i++) { a[i] = (cgm[i] - mg[i] * mm[i]) / (cgg[i] - mg[i] * mg[i] + eps); b[i] = mm[i] - a[i] * mg[i]; }
    const ma = box(a, w, h, r), mb = box(b, w, h, r), out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = Math.min(1, Math.max(0, ma[i] * g[i] + mb[i]));
    return out;
}

/** เก็บเฉพาะก้อนใหญ่สุด ตัดเศษที่ลอยอยู่ */
function mainBlob(a, w, h) {
    const id = new Int32Array(w * h), stack = new Int32Array(w * h); let next = 0, best = 0, bestN = 0;
    for (let s = 0; s < a.length; s++) {
        if (id[s] || a[s] < .4) continue;
        let top = 0, n = 0; stack[top++] = s; id[s] = ++next;
        while (top) { const p = stack[--top], x = p % w; n++; for (const q of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (q >= 0 && q < a.length && !id[q] && a[q] >= .4) { id[q] = next; stack[top++] = q; } }
        if (n > bestN) { bestN = n; best = next; }
    }
    const keep = new Float32Array(a.length); for (let i = 0; i < a.length; i++) keep[i] = id[i] === best ? 1 : 0;
    const near = box(keep, w, h, 5);
    for (let i = 0; i < a.length; i++) if (near[i] === 0) a[i] = 0;
    return bestN / a.length;
}

/** ขอบมักติดสีฉากเดิม จึงย้อมสีขอบด้วยสีเนื้อใน แต่คงความสว่างเดิมไว้ให้เห็นเส้นขน */
function cleanEdge(px, a, w, h) {
    const n = w * h, R = 14, inner = box(a, w, h, 4), wt = new Float32Array(n), ch = [0, 1, 2].map(() => new Float32Array(n));
    for (let i = 0; i < n; i++) { wt[i] = inner[i] > .985 ? 1 : 0; for (let k = 0; k < 3; k++) ch[k][i] = px[i * 4 + k] * wt[i]; }
    const bw = box(wt, w, h, R), bc = ch.map(c => box(c, w, h, R));
    const lum = (r, g, b) => r * .299 + g * .587 + b * .114;
    for (let i = 0; i < n; i++) {
        if (a[i] <= 0 || wt[i] || bw[i] < .01) continue;
        const c = bc.map(v => v[i] / bw[i]), y = lum(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]), k0 = Math.min(1.25, Math.max(.55, y / (lum(...c) || 1)));
        const t = Math.min(1, (1 - inner[i]) * 3.5 + .25);
        for (let k = 0; k < 3; k++) px[i * 4 + k] = px[i * 4 + k] * (1 - t) + c[k] * k0 * t;
    }
}

function trim(c) {
    const { width: w, height: h } = c, d = ctx2d(c).getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 <= x0 || y1 <= y0) return c;
    const o = canvas(x1 - x0 + 1, y1 - y0 + 1); ctx2d(o).drawImage(c, -x0, -y0); return o;
}

/**
 * คืน { url, cut } โดย url เป็น data URL แบบ WebP ที่ตัดขอบว่างออกแล้ว
 * cut = false แปลว่าแยกตัวสัตว์ไม่ออก จึงใช้รูปเดิม
 */
export async function cutout(src, { remove = true } = {}) {
    const c = fit(await readImage(src), WORK), { width: w, height: h } = c, x = ctx2d(c), im = x.getImageData(0, 0, w, h), px = im.data;
    let clear = 0; for (let i = 3; i < px.length; i += 4) if (px[i] < 20) clear++;
    if (clear / (w * h) > .03) return { url: trim(c).toDataURL('image/webp', .9), cut: true }; // โปร่งใสมาแล้ว
    if (!remove) return { url: c.toDataURL('image/webp', .88), cut: false };
    const mask = refine(await modelMask(c), px, w, h);
    for (let i = 0; i < mask.length; i++) { const t = Math.min(1, Math.max(0, (mask[i] - .42) / .5)); mask[i] = t * t * (3 - 2 * t); }
    const area = mainBlob(mask, w, h);
    if (area < .025) return { url: c.toDataURL('image/webp', .88), cut: false };
    cleanEdge(px, mask, w, h);
    for (let i = 0; i < mask.length; i++) px[i * 4 + 3] = Math.round(mask[i] * 255);
    x.putImageData(im, 0, 0);
    return { url: trim(c).toDataURL('image/webp', .9), cut: true };
}
