// ที่เก็บข้อมูลน้อง: ไฟล์แยกในโฟลเดอร์ user/files ของ SillyTavern
// ทุกครั้งก่อนเขียนจะอ่านของล่าสุดมาเทียบสามทาง (ของเดิม / เครื่องนี้ / เครื่องอื่น) จึงใช้หลายเครื่องพร้อมกันได้
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const G = await import(`./game.js${V}`);

export const FILE = 'pet-together.json';
export const empty = () => ({ v: 2, rev: '', pets: {}, active: {}, trash: [], migrated: [], backupDay: '', homes: {} });
const clone = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
const net = (e) => { throw e instanceof TypeError ? new Error('ติดต่อ SillyTavern ไม่ได้') : e; };
const plain = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const byId = (a) => Array.isArray(a) && a.every(x => plain(x) && x.id);

export function equal(a, b) {
    if (a === b) return true;
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => equal(x, b[i]));
    if (!plain(a) || !plain(b)) return false;
    const ka = Object.keys(a).filter(k => a[k] !== undefined), kb = Object.keys(b).filter(k => b[k] !== undefined);
    return ka.length === kb.length && ka.every(k => equal(a[k], b[k]));
}

const SUM = { xp: [0, 1e9], coins: [0, 1e9], bondUser: [0, 100], bondChar: [0, 100], gameCoins: [0, 1e4] };
const LATEST = new Set(['visit', 'noteDay', 'party', 'lastTick', 'lastCare', 'lastStroke', 'lastGift', 'lastEvent', 'eventCheck', 'gameDay', 'askAt', 'giftAt', 'guestAt', 'calledAt', 'nestAt']);

function merge3(b, l, r, key = '') {
    if (key in SUM && typeof l === 'number' && typeof r === 'number') return G.clamp(r + l - (typeof b === 'number' ? b : r), ...SUM[key]);
    if (LATEST.has(key)) return (l ?? r) > (r ?? l) ? l : r ?? l;
    if (equal(l, b)) return r;
    if (equal(r, b)) return l;
    if (byId(l) && byId(r)) {
        const B = new Map((Array.isArray(b) ? b : []).map(x => [x.id, x])), R = new Map(r.map(x => [x.id, x])), out = [];
        for (const x of l) { const y = R.get(x.id), z = B.get(x.id); if (y) out.push(merge3(z, x, y)); else if (!z) out.push(x); } // อีกเครื่องลบไปแล้ว = ไม่เอา
        for (const y of r) if (!l.some(x => x.id === y.id) && !B.has(y.id)) out.push(y);
        return out;
    }
    if (Array.isArray(l) && Array.isArray(r)) {
        const base = Array.isArray(b) ? b : [], has = (a, x) => a.some(y => equal(x, y));
        return [...r.filter(x => has(l, x) || !has(base, x)), ...l.filter(x => !has(r, x) && !has(base, x))];
    }
    if (plain(l) && plain(r) && (l.id || r.id) && l.id !== r.id) return l; // คนละเรื่องกัน ไม่เอามาผสม
    if (plain(l) && plain(r)) {
        const o = {}, B = plain(b) ? b : {};
        for (const k of new Set([...Object.keys(r), ...Object.keys(l)])) { const v = merge3(B[k], l[k], r[k], k); if (v !== undefined) o[k] = v; }
        return o;
    }
    return l === undefined ? l : l; // เปลี่ยนทั้งสองเครื่อง: ยึดเครื่องที่กำลังบันทึก
}

const settled = (p, now) => { const c = clone(p); G.tick(c, { now, silent: true }); return c; };

export function mergePet(base, local, remote, now = Date.now()) {
    const b = settled(base, now), l = settled(local, now), r = settled(remote, now);
    const out = merge3(b, l, r);
    out.stats = {}; for (const k of Object.keys(l.stats)) out.stats[k] = G.clamp(r.stats[k] + l.stats[k] - b.stats[k]);
    out.lastTick = now;
    out.diary.sort((x, y) => x.t - y.t);
    // เหตุการณ์อัตโนมัติที่ทั้งสองเครื่องจดเหมือนกันในเวลาใกล้กัน เหลืออันเดียว
    out.diary = out.diary.filter((d, i, a) => d.kind === 'say' || !a.slice(Math.max(0, i - 6), i).some(e => e.text === d.text && ['event', 'care'].includes(d.kind) && d.t - e.t < 600e3 && !(b.diary || []).some(z => z.id === d.id)));
    G.trimDiary(out);
    return out;
}

/** เหมือนกันในสายตาผู้เล่น: ค่าที่ลดตามเวลาไม่นับว่าเปลี่ยน */
export function samePet(a, b, now = Date.now()) {
    if (!a || !b) return a === b;
    const x = settled(a, now), y = settled(b, now), sx = x.stats, sy = y.stats;
    for (const p of [x, y]) { delete p.stats; delete p.lastTick; }
    return Object.keys(sx).every(k => Math.abs(sx[k] - sy[k]) < 0.6) && equal(x, y);
}

export function mergeAll(base, local, remote, now = Date.now()) {
    const out = { ...clone(remote), pets: {} };
    for (const id of new Set([...Object.keys(remote.pets), ...Object.keys(local.pets)])) {
        const b = base.pets[id], l = local.pets[id], r = remote.pets[id];
        if (l && r) out.pets[id] = !b || samePet(l, b, now) ? clone(b || r.lastCare >= l.lastCare ? r : l) : samePet(r, b, now) ? clone(l) : mergePet(b, l, r, now);
        else if (l && !b) out.pets[id] = clone(l);                       // รับใหม่ที่เครื่องนี้
        else if (r && !b) out.pets[id] = clone(r);                       // รับใหม่ที่เครื่องอื่น
        else if (l && b && !samePet(l, b, now) && !remote.trash.some(t => t.id === id)) out.pets[id] = clone(l);
        // ที่เหลือคือถูกส่งไปบ้านใหม่จากเครื่องใดเครื่องหนึ่ง
    }
    out.homes = merge3(base.homes, local.homes, remote.homes) || {};
    out.active = merge3(base.active, local.active, remote.active) || {};
    out.trash = merge3(base.trash, local.trash, remote.trash) || [];
    out.trash = out.trash.filter(t => !out.pets[t.id]);
    out.migrated = [...new Set([...(remote.migrated || []), ...(local.migrated || [])])];
    out.backupDay = [remote.backupDay || '', local.backupDay || ''].sort().pop();
    return clone(out);
}
export function sameAll(a, b, now = Date.now()) {
    const ka = Object.keys(a.pets), kb = Object.keys(b.pets);
    return ka.length === kb.length && ka.every(k => samePet(a.pets[k], b.pets[k], now)) && equal(a.active, b.active) && equal(a.homes, b.homes) && equal(a.trash.map(t => t.id), b.trash.map(t => t.id)) && equal(a.migrated, b.migrated) && a.backupDay === b.backupDay;
}

/** เปลี่ยนเนื้อในโดยคงตัวอ็อบเจกต์เดิม งานที่กำลังรอโมเดลอยู่จะยังชี้ไปที่น้องตัวเดิม */
function replaceInto(target, src) { for (const k of Object.keys(target)) if (!(k in src)) delete target[k]; Object.assign(target, src); return target; }

function toBase64(text) {
    const bytes = new TextEncoder().encode(text); let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(s);
}

/** @param {{headers:()=>object, onRemote?:()=>void, onError?:(e:Error)=>void}} opt */
export function createStore({ headers, onRemote = () => {}, onError = () => {} }) {
    const live = empty(); let base = empty(), known = [], recheck = 0, ready = false, failing = false, timer = 0, chain = Promise.resolve(), dirty = false;

    async function read(name = FILE) {
        const r = await fetch(`/user/files/${name}?t=${Date.now()}`, { cache: 'no-store' }).catch(net);
        if (r.status === 404) return null;
        if (!r.ok) throw new Error(`อ่านข้อมูลน้องไม่ได้ (${r.status})`);
        const text = await r.text(); let d;
        try { d = JSON.parse(text); } catch { throw new Error('ไฟล์ข้อมูลน้องเสียหาย'); }
        return d;
    }
    async function write(data, name = FILE) {
        const r = await fetch('/api/files/upload', { method: 'POST', headers: headers(), body: JSON.stringify({ name, data: toBase64(typeof data === 'string' ? data : JSON.stringify(data)) }) }).catch(net);
        if (!r.ok) throw new Error(`บันทึกข้อมูลน้องไม่ได้ (${r.status})`);
    }
    const shaped = (d) => ({ ...empty(), ...(d || {}) });

    /**
     * สายรุ่นของไฟล์: ทุกครั้งที่เขียนจะจดว่าต่อมาจากรุ่นไหนบ้าง (seen)
     * known คือรุ่นที่เครื่องนี้รวมเข้ามาแล้วทั้งหมด เรียงเก่าไปใหม่ ใช้หารุ่นล่าสุดที่เห็นตรงกันจริงทั้งสองเครื่อง
     * ถ้าอีกเครื่องเขียนทับโดยยังไม่เห็นของเรา ของที่เราเพิ่งทำจึงไม่ดูเหมือนถูกลบ และไม่ถูกนับซ้ำ
     */
    const common = (remote) => (remote.seen?.length ? known.findLast(b => b.rev && (b.rev === remote.rev || remote.seen.includes(b.rev))) : null) || base;
    async function run() {
        let changed = false, wrote = false;
        for (let i = 0; i < 6; i++) {
            const remote = shaped(await read()), start = clone(live), now = Date.now(), merged = mergeAll(common(remote), start, remote, now), write_ = !sameAll(merged, remote, now);
            if (write_) {
                merged.seen = [...(remote.seen || []), remote.rev].filter(Boolean).slice(-60);
                merged.rev = `${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
                await write(merged); wrote = true;
            }
            if (!sameAll(start, merged, now)) changed = true;
            // ผู้เล่นอาจทำอะไรต่อระหว่างรอ รวมส่วนนั้นเข้าไปด้วย
            const latest = mergeAll(start, live, merged, now);
            for (const id of Object.keys(live.pets)) if (!latest.pets[id]) delete live.pets[id];
            for (const [id, p] of Object.entries(latest.pets)) { if (!live.pets[id]) live.pets[id] = p; else if (!samePet(live.pets[id], p, now)) replaceInto(live.pets[id], p); }
            for (const k of Object.keys(latest)) if (k !== 'pets') live[k] = latest[k];
            base = merged; known = [...known.filter(b => b.rev !== remote.rev), remote, ...(write_ ? [merged] : [])].slice(-10);
            // อ่านกลับ: ถ้าอีกเครื่องเขียนทับในจังหวะเดียวกัน ให้รวมใหม่ แล้วดูอีกรอบเผื่อถูกเขียนทับหลังจากนี้
            if (write_ && (await read())?.rev !== merged.rev) continue;
            if (wrote) { clearTimeout(recheck); recheck = setTimeout(sync, 2500); }
            return { changed, wrote };
        }
        throw new Error('บันทึกข้อมูลน้องชนกันหลายครั้ง จะลองใหม่');
    }
    /** ดึงของล่าสุดและส่งของที่ค้างอยู่ เรียกซ้อนกันได้ */
    function sync() {
        if (!ready) return Promise.resolve();
        chain = chain.then(async () => {
            dirty = false;
            try { const r = await run(); failing = false; if (r.changed) onRemote(); } catch (e) { dirty = true; if (!failing) onError(e); failing = true; clearTimeout(timer); timer = setTimeout(sync, 8000); }
        });
        return chain;
    }
    return {
        data: live, read, write, sync,
        /** ไฟล์หลักเสีย: เก็บของเสียไว้อีกชื่อ แล้วเริ่มจากข้อมูลที่ให้มา */
        async replaceBroken(pets, homes = {}) {
            const raw = await fetch(`/user/files/${FILE}?t=${Date.now()}`, { cache: 'no-store' }).then(r => r.text()).catch(() => '');
            if (raw) await write(raw, 'pet-together-broken.json');
            await write({ ...empty(), pets, homes, migrated: Object.keys(pets) });
        },
        get ready() { return ready; }, get dirty() { return dirty; },
        async load() {
            const d = shaped(await read()); replaceInto(live, clone(d)); base = clone(d); known = [clone(d)]; ready = true;
            return live;
        },
        save() { if (!ready) return; dirty = true; clearTimeout(timer); timer = setTimeout(sync, 700); },
        flush() { if (dirty) { clearTimeout(timer); return sync(); } },
    };
}
