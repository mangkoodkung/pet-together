// ส่งออก นำเข้า และตรวจไฟล์ก่อนรับเข้ามา
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const { SPECIES, WEAR, TINTS, PACKS } = await import(`./pet-art.js${V}`);
const X = await import(`./extras.js${V}`);
const { ROOMS, WALLS, PAPERS, FLOORS } = await import(`./rooms.js${V}`);
const G = await import(`./game.js${V}`);

const H = await import(`./home.js${V}`);
const { FRIENDS, FIRSTS } = await import(`./together.js${V}`);
const S = await import(`./season.js${V}`);
const C = await import(`./care.js${V}`);

const has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const str = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
const num = (x, a, b, d = a) => (Number.isFinite(Number(x)) ? G.clamp(Number(x), a, b) : d);
const url = (x) => (typeof x === 'string' && (/^\/(user\/images|backgrounds)\/[^"'<>\\]*$/.test(x) || /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(x)) && !x.includes('..') ? x : '');
const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});

/** ไฟล์นำเข้ามาจากข้างนอก รับเฉพาะช่องที่รู้จักและค่าที่อยู่ในขอบเขต */
export function cleanPet(raw) {
    const p = obj(raw), now = Date.now(), name = str(p.name, 24).trim(); if (!name) return null;
    const image = url(p.image), species = has(SPECIES, p.species) ? p.species : 'cat';
    const out = G.createPet({ name, species, color: Math.round(num(p.color, 0, SPECIES[species].colors.length - 1)), image, trait: has(G.TRAITS, p.trait) ? p.trait : undefined }, now);
    if (!image && typeof p.pack === 'string' && has(PACKS, p.pack)) { out.pack = p.pack; out.species = PACKS[p.pack].base; out.color = 0; } // น้องชุดสติกเกอร์
    const time = (x) => num(x, 0, now, now);
    Object.assign(out, { adoptedAt: time(p.adoptedAt), lastCare: time(p.lastCare), lastTick: now, lastGift: str(p.lastGift, 12), xp: num(p.xp, 0, 1e6, 0), coins: Math.round(num(p.coins, 0, 1e6, 0)), bondUser: num(p.bondUser, 0, 100, 5), bondChar: num(p.bondChar, 0, 100, 5), asleep: !!p.asleep });
    for (const k of Object.keys(out.stats)) out.stats[k] = num(obj(p.stats)[k], 0, 100, 60);
    out.owned = (Array.isArray(p.owned) ? p.owned : []).filter(x => has(WEAR, x));
    for (const [slot, id] of Object.entries(obj(p.wear))) if (has(WEAR, id) && WEAR[id].slot === slot) out.wear[slot] = id;
    for (const [id, key] of Object.entries(obj(p.tint))) if (has(WEAR, id) && has(TINTS, key)) (out.tint ||= {})[id] = key;
    out.rooms = [...new Set(['living', ...(Array.isArray(p.rooms) ? p.rooms : []).filter(x => has(ROOMS, x))])]; out.room = out.rooms.includes(p.room) ? p.room : 'living';
    if (url(obj(p.bg).url)) out.bg = { url: url(p.bg.url), place: str(p.bg.place, 200) };
    out.look = p.look === 'photo' ? 'photo' : 'draw'; if (p.desc) out.desc = str(p.desc, 200);
    if (typeof obj(p.origin).en === 'string') out.origin = { way: ['shop', 'shelter', 'stray', 'gift', 'born'].includes(p.origin.way) ? p.origin.way : 'gift', en: str(p.origin.en, 400) };
    if (Array.isArray(p.parents)) { const l = p.parents.filter(x => /^[^"<>]{3,280}$/.test(x)).slice(0, 2); if (l.length) out.parents = l; }
    if (p.bgLight !== undefined) out.bgLight = num(p.bgLight, 60, 150, 100);
    if (p.petSize) out.petSize = num(p.petSize, 50, 140, 100); if (p.bgY !== undefined) out.bgY = num(p.bgY, 0, 100, 80);
    const album = p.album || (p.photos ? { [G.stageOf(out)]: p.photos } : {});
    out.album = {}; for (const s of [0, 1, 2]) for (const k of ['normal', 'happy', 'sad', 'sleep']) { const u = url(obj(obj(album)[s])[k]); if (u) (out.album[s] ||= {})[k] = u; }
    out.diary = (Array.isArray(p.diary) ? p.diary : []).slice(-200).map((d, i) => ({ id: str(d?.id, 24).replace(/[^\w-]/g, '') || `i${i}-${now.toString(36)}`, t: time(d?.t), kind: ['say', 'act', 'care', 'event', 'grow', 'memo'].includes(d?.kind) ? d.kind : 'event', text: str(d?.text, 900), who: str(d?.who, 60), ...(d?.pin ? { pin: true } : {}), ...(['bday', 'fest', 'gift', 'count'].includes(d?.mark) ? { mark: d.mark } : {}) })).filter(d => d.text);
    const w = obj(p.with); out.with = { char: str(w.char, 120), avatar: str(w.avatar, 200), group: str(String(w.group || ''), 60), ...(w.chat ? { chat: str(w.chat, 200) } : {}) };
    for (const [k, v] of Object.entries(obj(p.called)).slice(0, 20)) (out.called ||= {})[str(k, 200)] = str(v, 24);
    // ท่าที่ฝึก สมุดสุขภาพ ภูมิคุ้มกัน และวันที่ตัดขน
    for (const [k, v] of Object.entries(obj(p.pals)).slice(0, 12)) { const n = Math.round(num(obj(v).n, 0, 999, 0)), nm = str(obj(v).name, 24); if (n > 0 && nm && k.length <= 200 && !/[\u0000-\u001f]/.test(k)) (out.pals ||= {})[k] = { n, name: nm }; } // เพื่อนซี้ในบ้านเดียวกัน
    const tr = obj(p.tricks), dk = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x); for (const k of Object.keys(G.TRICKS)) { const n = Math.round(num(tr[k], 0, 20, 0)); if (n > 0) (out.tricks ||= {})[k] = n; } if (out.tricks && dk(tr.day)) out.tricks.day = tr.day;
    // แบ่งเวร คำขอประจำวัน ใครสอนท่า สูตรขนม ความฝัน
    { const ch = obj(p.chores), part = (o) => Object.fromEntries(Object.keys(X.CHORES).map(k => [k, Math.round(num(obj(o)[k], 0, 9999, 0))]).filter(([, n]) => n > 0)); if (dk(ch.k)) { out.chores = { k: ch.k, u: part(ch.u), c: part(ch.c) }; const pv = obj(ch.prev); if (dk(pv.k)) out.chores.prev = { k: pv.k, u: part(pv.u), c: part(pv.c) }; } }
    if (dk(obj(p.wish).d) && p.wish.done === true) out.wish = { d: p.wish.d, done: true }; { const wn = Math.round(num(p.wishN, 0, 99999, 0)); if (wn > 0) out.wishN = wn; }
    for (const k of Object.keys(G.TRICKS)) if (['u', 'c', 'b'].includes(obj(p.trickBy)[k])) (out.trickBy ||= {})[k] = p.trickBy[k];
    for (const k of Object.keys(X.RECIPES)) { const n = Math.round(num(obj(p.cook)[k], 0, 9999, 0)); if (n > 0) (out.cook ||= {})[k] = n; }
    if (dk(p.dreamDay)) out.dreamDay = p.dreamDay;
    const hl = obj(p.health), keep = (m, ok, val) => Object.fromEntries(Object.entries(obj(m)).filter(([k]) => ok(k)).slice(-40).map(([k, v]) => [k, val(v)]));
    out.health = { ck: keep(hl.ck, dk, () => 1), ill: keep(hl.ill, dk, () => 1), vac: keep(hl.vac, k => /^(s[12]|y\d{1,2})$/.test(k), time), size: keep(hl.size, dk, v => [num(Array.isArray(v) ? v[0] : 0, 0, 400, 0), num(Array.isArray(v) ? v[1] : 0, 0, 400, 0)]), paws: keep(hl.paws, k => /^[012]$/.test(k), time) };
    if (p.immune > 0) out.immune = num(p.immune, 0, now + 400 * 864e5, 0); if (p.groomed > 0) out.groomed = num(p.groomed, 0, now + 30 * 864e5, 0);
    out.owner = /^(char|group|chat):[^"<>]{1,240}$/.test(p.owner) ? p.owner : ''; out.id = /^[^"<>]{3,280}$/.test(p.id) ? p.id : '';
    return out.owner && out.id ? out : null;
}

const OWNER = /^(char|group|chat):[^"<>]{1,240}$/, day = (x) => (/^\d{4}-\d{2}-\d{2}$/.test(x) ? x : ''), sid = (x) => str(x, 40).replace(/[^\w-]/g, '') || H.uid();
/** บ้านของเรา: โน้ต อัลบั้ม วันสำคัญ ของแต่งบ้าน */
export function cleanHome(raw) {
    const h = obj(raw), now = Date.now(), time = (x) => num(x, 0, now, now), list = (x, n) => (Array.isArray(x) ? x : []).slice(-n).filter(y => y && typeof y === 'object');
    const out = H.blankHome(time(h.since)); out.visit = time(h.visit); out.noteDay = day(h.noteDay); out.party = day(h.party);
    out.notes = list(h.notes, H.MAX_NOTES).map(n => ({ id: sid(n.id), t: time(n.t), by: n.by === 'user' ? 'user' : 'char', who: str(n.who, 60), text: str(n.text, 600) })).filter(n => n.text);
    out.photos = list(h.photos, 200).map(p => ({ id: sid(p.id), t: time(p.t), url: url(p.url), cap: str(p.cap, 80), desc: str(p.desc, 400) })).filter(p => p.url);
    out.days = list(h.days, 12).map(d => ({ id: sid(d.id), name: str(d.name, 40), date: day(d.date) })).filter(d => d.name && d.date);
    out.framed = str(h.framed, 40); for (const k of ['me', 'them']) { const f = obj(obj(h.faces)[k]); if (url(f.url)) out.faces[k] = { url: url(f.url), y: num(f.y, 0, 100, 12) }; }
    out.dates = list(h.dates, 60).filter(d => has(H.PLACES, d.place)).map(d => ({ id: sid(d.id), t: time(d.t), place: d.place }));
    out.visits = list(h.visits, 80).filter(v => has(FRIENDS, v.k)).map(v => ({ id: sid(v.id), t: time(v.t), k: v.k })); for (const k of ['askAt', 'giftAt', 'guestAt', 'calledAt', 'nestAt']) if (h[k]) out[k] = time(h[k]);
    const bk = obj(h.book); if (bk.cover || bk.title || bk.pattern || bk.badge) out.book = { cover: str(bk.cover, 12).replace(/\W/g, ''), title: str(bk.title, 40), notes: bk.notes !== false, pattern: str(bk.pattern, 12).replace(/\W/g, ''), badge: str(bk.badge, 12).replace(/\W/g, '') };
    if (obj(h.sit).t > 0) out.sit = { t: num(h.sit.t, 0, Date.now(), Date.now()) };
    const sl = obj(h.sitlog); if (sl.t > 0) out.sitlog = { t: num(sl.t, 0, Date.now(), 0), from: num(sl.from, 0, Date.now(), 0), meals: Math.round(num(sl.meals, 0, 40, 1)), walks: Math.round(num(sl.walks, 0, 40, 0)), naps: Math.round(num(sl.naps, 0, 40, 1)), m: Math.round(num(sl.m, 0, 20, 0)), pets: (Array.isArray(sl.pets) ? sl.pets : []).slice(0, 6).map(x => str(x, 24)), ...(sl.text ? { text: str(sl.text, 700) } : {}) };
    out.ribbons = (Array.isArray(h.ribbons) ? h.ribbons : []).filter(r => has(H.RANKS, obj(r).rank)).slice(-12).map(r => ({ id: sid(r.id), t: num(r.t, 0, Date.now(), 0), pet: str(r.pet, 24), rank: r.rank }));
    out.goals = Object.fromEntries(Object.entries(obj(h.goals)).filter(([k, v]) => has(C.GOALS, k) && v > 0).map(([k, v]) => [k, num(v, 0, Date.now(), 0)]));
    out.walks = Math.round(num(h.walks, 0, 1e5, 0)); if (h.coupon) out.coupon = 1;
    out.themes = Object.fromEntries(Object.entries(obj(h.themes)).filter(([k, v]) => S.themeOf(k) && v > 0).slice(-120).map(([k, v]) => [k, num(v, 0, Date.now(), 0)]));
    out.magnets = (Array.isArray(h.magnets) ? h.magnets : []).filter(k => typeof k === 'string' && (has(H.PLACES, k.slice(2)) && k.startsWith('d:') || has(S.FESTS, k.slice(2)) && k.startsWith('f:'))).slice(0, 40);
    const wl = obj(h.wall); if (has(WALLS, wl.c) || has(PAPERS, wl.p) || has(FLOORS, wl.f) || wl.own === 0 || wl.own === 1) out.wall = { ...(has(WALLS, wl.c) ? { c: wl.c } : {}), ...(has(PAPERS, wl.p) ? { p: wl.p } : {}), ...(has(FLOORS, wl.f) ? { f: wl.f } : {}), ...(wl.own === 0 || wl.own === 1 ? { own: wl.own } : {}) };
    const n = obj(h.nest), kid = obj(n.kid); if (n.id && has(SPECIES, kid.species) && str(n.an, 24) && str(n.bn, 24)) out.nest = { id: sid(n.id), t: time(n.t), due: num(n.due, 0, now + 2 * 86400e3, now), a: str(n.a, 280), b: str(n.b, 280), an: str(n.an, 24), bn: str(n.bn, 24), kid: { species: kid.species, color: Math.round(num(kid.color, 0, SPECIES[kid.species].colors.length - 1)), trait: has(G.TRAITS, kid.trait) ? kid.trait : 'clingy', ...(has(PACKS, kid.pack) && PACKS[kid.pack].base === kid.species ? { pack: kid.pack } : {}), ...(kid.blank ? { blank: true } : {}) } };
    for (const [k, v] of Object.entries(obj(h.bdays)).slice(0, 12)) if (/^(them|[^"<>]{3,280})$/.test(k) && k !== 'me' && /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v)) out.bdays[k] = v;
    out.journal = list(h.journal, 100).map(j => ({ id: sid(j.id), t: time(j.t), who: str(j.who, 60), text: str(j.text, 1200) })).filter(j => j.text);
    for (const [k, v] of Object.entries(obj(h.firsts))) if (has(FIRSTS, k) && obj(v).t) out.firsts[k] = { t: time(v.t), text: str(v.text, 200), ...(url(v.url) ? { url: url(v.url) } : {}), ...(has(H.PLACES, v.place) ? { place: v.place } : {}) };
    for (const [k, v] of Object.entries(obj(h.recap)).sort().slice(-60)) {
        if (!/^\d{4}(-(0[1-9]|1[0-2]))?$/.test(k)) continue; const letter = str(obj(v).letter, 1500), f = obj(v).frozen && obj(v.frozen), names = (x) => (Array.isArray(x) ? x : []).slice(0, 10).map(n => str(n, 24)).filter(Boolean);
        if (letter || f) out.recap[k] = { t: time(v.t), ...(letter ? { letter } : {}), ...(f ? { frozen: { ...Object.fromEntries(['days', 'dates', 'photos', 'notes', 'fests', 'visits'].map(n => [n, Math.round(num(f[n], 0, 1e6, 0))])), born: names(f.born), came: names(f.came), best: list(f.best, 3).map(b => ({ t: time(b.t), text: str(b.text, 200) })).filter(b => b.text) } } : {}) };
    }
    out.done = (Array.isArray(h.done) ? h.done : []).filter(x => typeof x === 'string' && x.length < 320).slice(-200); out.owned = [...new Set((Array.isArray(h.owned) ? h.owned : []).filter(k => has(H.DECOR, k)))];
    // งานของตัวละครและข้อความในมือถือ
    { const w = obj(h.work), mins = (x, d) => (Number.isInteger(x) && x >= 0 && x < 1440 ? x : d), far = now + 2 * 86400e3, tm = (x) => num(x, 0, far, 0), wid = (x) => str(x, 24).replace(/[^\w-]/g, '');
        if (Object.keys(w).length) { const o = out.work = { on: w.on === true, s: mins(w.s, 540), e: mins(w.e, 1080), days: (Array.isArray(w.days) ? w.days : [1, 2, 3, 4, 5]).filter(d => Number.isInteger(d) && d >= 0 && d <= 6).slice(0, 7), since: tm(w.since) };
            if (obj(w.out).from > 0 && w.out.until > w.out.from) o.out = { from: tm(w.out.from), until: tm(w.out.until) }; if (wid(obj(w.cut).id)) o.cut = { id: wid(w.cut.id), t: tm(w.cut.t) };
            if (wid(obj(w.sent).id)) o.sent = { id: wid(w.sent.id), k: (Array.isArray(w.sent.k) ? w.sent.k : []).filter(k => ['go', 'arrive', 'lunch', 'news', 'leave'].includes(k)) };
            if (wid(obj(w.miss).id)) o.miss = { id: wid(w.miss.id), v: Math.round(num(w.miss.v, 0, 20, 0)), pet: str(w.miss.pet, 24), told: w.miss.told === true }; if (wid(w.backId)) o.backId = wid(w.backId);
            if (wid(obj(w.back).id)) o.back = { id: wid(w.back.id), t: tm(w.back.t), from: tm(w.back.from), gift: ['treat', 'toy'].includes(w.back.gift) ? w.back.gift : '', pay: Math.round(num(w.back.pay, 0, 200, 0)), ...(w.back.pick ? { pick: true } : {}), ...(w.back.box ? { box: true } : {}) };
            if (str(obj(w.box).name, 40)) o.box = { name: str(w.box.name, 40), t: tm(w.box.t) }; if (wid(w.ate)) o.ate = wid(w.ate); { const bn = Math.round(num(w.boxN, 0, 1e5, 0)); if (bn) o.boxN = bn; }
            if (day(w.off)) o.off = w.off; if (/^\d{4}-\d{2}$/.test(w.offMonth)) o.offMonth = w.offMonth; if (Array.isArray(w.offDid)) o.offDid = w.offDid.filter(k => ['sleepin', 'bigmeal', 'movie'].includes(k)).slice(0, 3);
            const er = obj(w.errand); if (['wear', 'decor', 'treat'].includes(er.kind) && str(er.label, 40)) o.errand = { id: wid(er.id), kind: er.kind, k: str(er.k, 24).replace(/[^\w-]/g, ''), label: str(er.label, 40), en: str(er.en, 80), price: Math.round(num(er.price, 0, 1e5, 0)), pid: str(er.pid, 80) }; }
        const look1 = (pc) => ({ pack: str(pc.pack, 24).replace(/[^\w-]/g, ''), species: has(SPECIES, pc.species) ? pc.species : 'cat', color: Math.round(num(pc.color, 0, 9, 0)), stage: Math.round(num(pc.stage, 0, 2, 0)), mood: ['normal', 'happy', 'sad', 'sleep'].includes(pc.mood) ? pc.mood : 'normal', ...(str(pc.name, 24) ? { name: str(pc.name, 24) } : {}) });
        const look = (pc) => ({ ...look1(pc), ...(Array.isArray(pc.group) && pc.group.length ? { group: pc.group.slice(0, 4).map(g => look1(obj(g))) } : {}) });
        const ph = list(h.phone, 80).map(m => { const pc = obj(m.pic); const cl = obj(m.call), im = url(m.img); return { id: sid(m.id), t: tm(m.t), by: m.by === 'u' ? 'u' : 'c', text: str(m.text, m.call ? 1200 : 400), ...(im ? { img: im, ...(str(m.cap, 80) ? { cap: str(m.cap, 80) } : {}), ...(str(m.desc, 400) ? { desc: str(m.desc, 400) } : {}) } : {}), ...(m.call ? { call: { dir: cl.dir === 'in' ? 'in' : 'out', secs: Math.round(num(cl.secs, 1, 86400, 1)) } } : {}), ...(m.ai ? { ai: 1 } : {}), ...(m.via === 'chat' ? { via: 'chat' } : {}), ...(typeof m.src === 'string' && m.src ? { src: str(m.src, 240) } : {}), ...(m.love ? { love: 1 } : {}), ...(m.liked ? { liked: 1 } : {}), ...(m.kept ? { kept: 1 } : {}), ...(m.pic ? { pic: look(pc) } : {}), ...(m.stk ? { stk: look(obj(m.stk)) } : {}) }; }).filter(m => m.text || m.pic || m.stk || m.img);
        { const fd = obj(h.feed), lk = Object.keys(obj(fd.likes)).filter(k => /^[a-z]:[\w#.:-]{1,120}$/.test(k)).slice(-300), nt = Object.entries(obj(fd.notes)).filter(([k, v]) => /^[a-z]:[\w#.:-]{1,120}$/.test(k) && str(obj(v).text, 200)).slice(-120); if (lk.length || nt.length) out.feed = { likes: Object.fromEntries(lk.map(k => [k, 1])), notes: Object.fromEntries(nt.map(([k, v]) => [k, { t: tm(v.t), text: str(v.text, 200) }])) }; }
        if (ph.length) out.phone = ph; if (h.phoneSeen > 0) out.phoneSeen = tm(h.phoneSeen);
        { const pm = obj(h.phoneMemo), tx = typeof pm.text === 'string' ? pm.text.trim().slice(0, 900) : ''; if (tx) out.phoneMemo = { text: tx, t: tm(pm.t), upto: tm(pm.upto) }; }
        // ของเราสองคน และสวนหลังบ้าน
        if (obj(h.greet).on === false || obj(h.greet).ai === true) out.greet = { on: h.greet.on !== false, ai: h.greet.ai === true };
        { const qa = list(h.qa, 120).filter(x => day(x.d) && str(x.me, 400)).map(x => ({ d: x.d, i: Math.round(num(x.i, 0, 999, 0)), q: str(x.q, 200), me: str(x.me, 400), them: str(x.them, 500), t: tm(x.t) })); if (qa.length) out.qa = qa; }
        { const cp = list(h.capsules, 30).filter(x => str(x.text, 1500)).map(x => ({ id: sid(x.id), t: tm(x.t), open: num(x.open, 0, now + 800 * 86400e3, now), by: x.by === 'c' ? 'c' : 'u', text: str(x.text, 1500), ...(x.opened > 0 ? { opened: tm(x.opened) } : {}) })); if (cp.length) out.capsules = cp; }
        { const j = obj(h.jar); if (Object.keys(j).length) out.jar = { goal: ['feast', 'gift', 'trip'].includes(j.goal) ? j.goal : 'feast', saved: Math.round(num(j.saved, 0, 1e6, 0)), auto: j.auto === true, done: (Array.isArray(j.done) ? j.done : []).filter(k => ['feast', 'gift', 'trip'].includes(k)).slice(-60) }; }
        { const st = list(h.stories, 40).filter(x => str(x.text, 200)).map(x => ({ id: str(x.id, 60).replace(/[^\w-]/g, ''), t: tm(x.t), art: ['coffee', 'desk', 'rain', 'lunch', 'sunset'].includes(x.art) ? x.art : 'desk', text: str(x.text, 200) })); if (st.length) out.stories = st; }
        { const gd = obj(h.garden); if (Array.isArray(gd.plots) || Object.keys(obj(gd.bag)).length) out.garden = { plots: Array.from({ length: 4 }, (_, i) => { const p = obj(gd.plots?.[i]); return ['veg', 'fruit', 'rice'].includes(p.k) ? { k: p.k, t: tm(p.t), w: day(p.w), n: Math.round(num(p.n, 0, 9, 0)) } : null; }), bag: Object.fromEntries(['veg', 'fruit', 'rice'].map(k => [k, Math.round(num(obj(gd.bag)[k], 0, 20, 0))])), nib: day(gd.nib) }; } }
    for (const k of ['am', 'pm']) { const r = obj(obj(h.routine)[k]); if (day(r.day)) out.routine[k] = { day: r.day, n: Math.round(num(r.n, 1, 1e5)), pick: str(r.pick, 12) }; }
    for (const k of ['photo', ...Object.keys(ROOMS)]) { const l = list(obj(h.decor)[k], H.MAX_ITEMS).filter(i => has(H.DECOR, i.k)).map(i => H.clampItem({ id: sid(i.id), k: i.k, x: num(i.x, 0, 400), y: num(i.y, 0, 260), s: num(i.s, .5, 1.8, 1), f: i.f ? 1 : 0 })); if (l.length) out.decor[k] = l; }
    return out;
}

const homeImages = (h) => [...[...(h.photos || []), ...Object.values(h.faces || {})].map(p => p.url), ...(h.phone || []).map(m => m.img)].filter(u => u?.startsWith('/user/images/'));
const imagesOf = (p) => [p.image, p.bg?.url, ...Object.values(p.album || {}).flatMap(a => Object.values(a || {}))].filter(u => u?.startsWith('/user/images/'));
const toData = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(); const b = await r.blob(); return new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b); }); };

/** ไฟล์เดียวมีครบทั้งข้อมูลและรูป ย้ายเครื่องได้ */
export async function exportAll(pets, homes = {}) {
    const images = {};
    for (const u of new Set([...Object.values(pets).flatMap(imagesOf), ...Object.values(homes).flatMap(homeImages)])) try { images[u] = await toData(u); } catch { /* รูปถูกลบไปแล้ว ข้าม */ }
    return { format: 'pet-together', v: 2, at: Date.now(), pets, homes, images };
}

export function readImport(text) {
    let d; try { d = JSON.parse(text); } catch { throw new Error('ไฟล์นี้อ่านไม่ได้ ต้องเป็นไฟล์ .json ที่ส่งออกจากหน้าต่างนี้'); }
    const src = d?.format === 'pet-together' ? d.pets : d?.data?.pets || d?.pets;
    const pets = Object.values(obj(src)).map(cleanPet).filter(Boolean).slice(0, 100);
    if (!pets.length) throw new Error('ไม่พบข้อมูลน้องในไฟล์นี้');
    const homes = {}; for (const [k, h] of Object.entries(obj(d.homes || d.data?.homes)).slice(0, 100)) if (OWNER.test(k) && pets.some(p => p.owner === k)) homes[k] = cleanHome(h);
    const images = {}; for (const [k, v] of Object.entries(obj(d.images))) if (url(k) && /^data:image\//.test(url(v))) images[k] = v;
    return { pets, homes, images, at: num(d.at, 0, Date.now(), 0) };
}
/** รูปที่เครื่องนี้ไม่มี อัปโหลดจากในไฟล์แล้วเปลี่ยนที่อยู่ให้ */
export async function restoreImages({ pets, homes = {}, images }, save) {
    const map = {};
    for (const u of new Set([...pets.flatMap(imagesOf), ...Object.values(homes).flatMap(homeImages)])) {
        if (await fetch(u, { method: 'HEAD' }).then(r => r.ok).catch(() => false)) continue;
        if (images[u]) map[u] = await save(images[u], 'pet-import');
    }
    const fix = (u) => map[u] || u;
    for (const h of Object.values(homes)) { for (const p of [...h.photos, ...Object.values(h.faces)]) p.url = fix(p.url); for (const m of h.phone || []) if (m.img) m.img = fix(m.img); }
    for (const p of pets) { if (p.image) p.image = fix(p.image); if (p.bg) p.bg.url = fix(p.bg.url); for (const a of Object.values(p.album || {})) for (const k of Object.keys(a)) a[k] = fix(a[k]); }
}
