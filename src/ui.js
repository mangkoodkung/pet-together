// หน้าต่างลอยและทุกอย่างที่ผู้เล่นมองเห็น
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const { SPECIES, WEAR, petSVG, wearIcon, canTint, TINTS, PACKS, isPack, kindTh, RETIRED, pickPack, favOf, GROUPS, packsOf, FANTASY, isFantasy, packFor } = await import(`./pet-art.js${V}`);
const { ROOMS, roomSVG, waySVG, daypart, roomOpts } = await import(`./rooms.js${V}`);
const { ICON, ITEM, HEART, STAR } = await import(`./icons.js${V}`);
const G = await import(`./game.js${V}`);
const P = await import(`./photo.js${V}`);
const S = await import(`./story.js${V}`);
const E = await import(`./events.js${V}`);
const K = await import(`./skins.js${V}`);
const O = await import(`./origin.js${V}`);
const Q = await import(`./quirks.js${V}`);
const X = await import(`./extras.js${V}`);
const { dateSVG } = await import(`./home-art.js${V}`);
const H = await import(`./home.js${V}`);
const { createHome } = await import(`./home-ui.js${V}`);
const { playCatch, DAILY } = await import(`./minigame.js${V}`);
const { cutout, fit, readImage } = await import(`./cutout.js${V}`);
const AI = await import(`./ai.js${V}`);
const T = await import(`./together.js${V}`);
const Season = await import(`./season.js${V}`);
const { contents, USE } = await import(`./contents.js${V}`);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// ชื่ออังกฤษในประโยคไทยต้องเว้นวรรค (HTML ยุบช่องว่างซ้ำให้เอง)
const nm = (s) => (/^[\u0E00-\u0E7F]/.test(s) ? esc(s) + (/ๆ$/.test(s) ? ' ' : '') : ` ${esc(s)} `);
const talkHTML = (s) => esc(s).replace(/\*+([^*\n]+)\*+/g, '<em>$1</em>');
const ACTS = [
    ['feed', 'ป้อน', '#C03F63', '#7F2336'], ['play', 'เล่น', '#4668AE', '#2E4679'], ['bath', 'อาบน้ำ', '#2C7888', '#1D5460'],
    ['stroke', 'ลูบหัว', '#99601C', '#69400F'], ['sleep', 'นอน', '#6D5878', '#463750'],
];
const MINI_LOOKS = { sticker: 'ตัวน้อง', bed: 'ในที่นอน', round: 'ในวงกลม' };
/** ที่นอน: แผ่นหลังกับขอบหน้า ตัวน้องอยู่ตรงกลาง */
const BED = ['<svg class="bed" viewBox="0 0 100 46" aria-hidden="true"><path d="M4 26C4 8 24 2 50 2S96 8 96 26Q95 36 88 40H12Q5 36 4 26Z" fill="var(--frame)"/><path d="M12 40V28C12 14 28 9 50 9S88 14 88 28V40Z" fill="var(--panel-2)"/></svg>',
    '<svg class="bed front" viewBox="0 0 100 46" aria-hidden="true"><path d="M3 24C10 35 28 37 50 37S90 35 97 24C100 38 92 45 80 45H20C8 45 0 38 3 24Z" fill="var(--frame)"/><path d="M9 34q12 6.500 41 6.500T91 34" fill="none" stroke="var(--stitch)" stroke-width="1.500" stroke-dasharray="4 3.500" stroke-linecap="round"/><path d="M50 44C44.500 40 42 37.500 42 34.500A3.900 3.900 0 0 1 50 33A3.900 3.900 0 0 1 58 34.500C58 37.500 55.500 40 50 44Z" fill="var(--acc)" stroke="var(--panel)" stroke-width="1.300"/></svg>'];
const STAT_COLOR = { food: '#D9973A', fun: '#5C7FC4', clean: '#3F8FA0', energy: '#4C8A63' };

/** @param {object} app ตัวเชื่อมกับ SillyTavern จาก index.js */
export function createUI(app) {
    const host = document.createElement('div');
    host.id = 'pet_together_host';
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `<link rel="stylesheet" href="${app.base}window.css${V}"><div class="root" hidden>
        <div class="wrap" hidden><section class="win" role="dialog" aria-label="เลี้ยงน้องด้วยกัน" tabindex="-1">
            <span class="grip" aria-hidden="true"></span><span class="edge" title="ลากเพื่อปรับความกว้าง ดับเบิลคลิกเพื่อกลับค่าเดิม"></span><header class="bar"><div class="who"><h2></h2><small></small></div><span class="coins" title="เหรียญ ได้เพิ่มเมื่อคุยในแชท"></span><button class="iconbtn chat" title="มือถือ" aria-label="มือถือ แชทกับตัวละคร" hidden>${ICON.chat}</button><button class="iconbtn style" title="หน้าตาหน้าต่าง" aria-label="หน้าตาหน้าต่าง">${ICON.palette}</button><button class="iconbtn size" hidden></button><button class="iconbtn all" title="น้องทั้งหมด" aria-label="น้องทั้งหมด">${ICON.all}</button><button class="iconbtn close" aria-label="ปิดหน้าต่าง">${ICON.close}</button></header>
            <div class="scene"><div class="room"></div><div class="back"></div><button class="guest" data-do="guest" hidden></button><div class="crowd"></div><button class="pet"></button><div class="front"></div><div class="tint"></div><div class="dim"></div><div class="fx"></div><span class="status"></span><div class="mates"></div></div>
            <div class="say"></div>
            <div class="body"></div>
            <nav class="nav" role="tablist"></nav><div class="pop" role="status" hidden></div>
        </section></div>
        <button class="mini" hidden aria-label="เปิดหน้าต่างสัตว์เลี้ยง"></button><div class="tip" role="status" hidden></div>
        <div class="news" role="alertdialog" aria-label="มีรุ่นใหม่" hidden></div></div>`;
    const $ = (q) => shadow.querySelector(q);
    const root = $('.root'), wrap = $('.wrap'), win = $('.win'), mini = $('.mini'), scene = $('.scene'), petEl = $('.pet'), fx = $('.fx'), body = $('.body'), say = $('.say'), nav = $('.nav');
    // ชั้นบนสุดของเบราว์เซอร์: อยู่เหนือทุก z-index เบราว์เซอร์ที่ไม่มี popover จะใช้ z-index สูงสุดแทน
    const TOP = typeof HTMLElement.prototype.showPopover === 'function', layers = [$('.wrap'), $('.mini'), $('.tip'), $('.news')];
    if (TOP) for (const el of layers) el.popover = 'manual';
    function show(el, on, again = false) {
        el.hidden = !on; if (!TOP) return;
        const up = el.matches(':popover-open');
        try { if (up && (!on || again)) el.hidePopover(); if (on && (!up || again)) el.showPopover(); } catch { /* ถูกถอดออกจากหน้าไปแล้ว */ }
    }
    const link = $('link');
    link.addEventListener('load', () => { root.hidden = false; paint(); refresh(); place(); });
    // กันไม่ให้คีย์ลัดของ SillyTavern ทำงานตอนพิมพ์ในหน้าต่างนี้
    for (const ev of ['keydown', 'keyup', 'keypress']) host.addEventListener(ev, (e) => e.stopPropagation());
    // เกาะที่ <html> เพราะ <body> ของ SillyTavern เป็นชั้นซ้อนของตัวเอง ปุ่มลอยที่อยู่นอก body จะทับหน้าต่างเสมอ
    document.documentElement.append(host);

    let open = false, dexFrom = '', tab = 'care', picker = '', guide = '', adding = false, big = false, entry = '', editing = '', onlyPins = false, parcel = null, backups = null, note = '', draft = null, notice = '', confirmLeave = false, way = '', from = 'char', walking = false, missed = '', roomKey = '', decoKey = '', artKey = '', action = '';
    const jobs = []; let writing = null, running = null, failed = null, flushTimer = 0;
    const set = () => app.settings;
    /** น้องที่กำลังแสดง ระหว่างรับตัวใหม่ถือว่ายังไม่มี */
    const cur = () => (adding ? null : app.pet());

    // ---------- ตำแหน่งและการลาก ----------
    function clampPos(el, p, dx, dy, gone = 0) {
        const w = el.offsetWidth || 0, h = el.offsetHeight || 0;
        const x = G.clamp(p?.x ?? dx, 6, Math.max(6, innerWidth - w - 6)), y = G.clamp(p?.y ?? dy, 6, Math.max(6, innerHeight - gone - h - 6));
        el.style.left = `${x}px`; el.style.top = `${y}px`;
        return { x, y };
    }
    const narrow = () => innerWidth < 640;
    const wanted = () => set().form[narrow() ? 'narrow' : 'wide'];
    /** แถบเล็กแสดงได้เฉพาะหน้าเลี้ยง หน้าอื่นกางเป็นหน้าต่างเต็มชั่วคราว */
    function formNow() {
        const f = wanted(); if (f !== 'bar') return f;
        return (cur() ? tab === 'care' : !app.who()) && !guide && !big && !app.error ? 'bar' : narrow() ? 'sheet' : 'float';
    }
    /** ตำแหน่งจำแยกกันระหว่างคอมกับมือถือ */
    const posKey = (f) => (f === 'bar' ? 'bar' : 'win') + (narrow() ? '_n' : '');
    /** แผ่นครึ่งล่างที่เตี้ยมาก: ซ่อนกรอบคำพูดแล้วย้ายข้อความไปไว้ที่หัว */
    const low = () => { const f = root.dataset.form, z = set().zoom / 100; return f === 'sheet' ? innerHeight * set().sheet / 100 / z < 455 : (f === 'float' || f === 'dock') && innerHeight / z < 500; }; // จอเตี้ยแบบมือถือแนวนอนก็นับด้วย
    function lowNow() { const l = low(); if (l === root.hasAttribute('data-low')) return; root.toggleAttribute('data-low', l); if (open) refresh(); }
    /** โหมดเบา: เลือกเอง หรืออัตโนมัติเมื่อเครื่องขอลดการเคลื่อนไหว แรมไม่เกิน 2 GB หรือเปิดประหยัดข้อมูล */
    const liteNow = () => { const g = set().gfx; return g === 'lite' || (g !== 'full' && (!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || navigator.deviceMemory <= 2 || !!navigator.connection?.saveData)); };
    /** ใส่สีและรูปทรงของสไตล์ที่เลือก */
    function paint() {
        const s = set(), skin = K.skinOf(s.skin, s.mine), size = root.style.getPropertyValue('--sheet');
        root.style.cssText = K.styleOf(skin); root.style.setProperty('--mini', `${s.mini_size}px`); if (size) root.style.setProperty('--sheet', size);
        root.dataset.shape = skin.shape; root.toggleAttribute('data-dark', !!skin.dark); root.toggleAttribute('data-lite', liteNow());
    }
    /** ความกว้างแบบเกาะขอบ ตามที่ลากไว้ */
    const dockWidth = () => { const s = set(); return s.dock ? G.clamp(s.dock, 300, Math.min(900, innerWidth - 60)) : 384 * s.zoom / 100; };
    function place() {
        const s = set(), f = root.dataset.form = formNow(), vv = window.visualViewport; root.dataset.side = s.side;
        win.style.setProperty('--z', s.zoom / 100); root.style.setProperty('--sheet', G.clamp(s.sheet, 34, 94));
        const gone = vv ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0; // คีย์บอร์ดมือถือบังอยู่เท่าไร
        if (open) {
            wrap.style.cssText = '';
            if (f === 'dock') root.style.setProperty('--dock', `${dockWidth()}px`);
            if (f === 'dock') Object.assign(wrap.style, { top: 0, [s.side === 'left' ? 'left' : 'right']: 0 });
            else if (f === 'sheet') Object.assign(wrap.style, { left: 0, bottom: `${gone}px` });
            else clampPos(wrap, s[posKey(f)], innerWidth - wrap.offsetWidth - 24, f === 'bar' ? innerHeight - wrap.offsetHeight - 110 : innerHeight - wrap.offsetHeight - 24, gone);
        }
        lowNow();
        const at = clampPos(mini, s.mini, innerWidth - s.mini_size - 24, innerHeight * .36);
        if (s.launch === 'edge') { const left = at.x + s.mini_size / 2 < innerWidth / 2; mini.style.left = left ? '0px' : 'auto'; mini.style.right = left ? 'auto' : '0px'; mini.classList.toggle('lefty', left); } else mini.style.right = 'auto';
    }
    function draggable(handle, el, key, onClick) {
        handle.addEventListener('pointerdown', (e) => {
            if (e.button || (handle !== el && e.target.closest('button'))) return;
            const f = root.dataset.form, main = key === 'win'; if (main && f === 'dock') return;
            const r = el.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top, sx = e.clientX, sy = e.clientY;
            let moved = false;
            handle.setPointerCapture(e.pointerId);
            const move = (m) => {
                if (!moved && Math.hypot(m.clientX - sx, m.clientY - sy) < 5) return;
                moved = true;
                if (main && f === 'sheet') { set().sheet = G.clamp((innerHeight - m.clientY + 12) / innerHeight * 100, 34, 94); root.style.setProperty('--sheet', set().sheet); lowNow(); return; }
                set()[main ? posKey(f) : key] = clampPos(el, { x: m.clientX - ox, y: m.clientY - oy });
            };
            const up = () => {
                handle.removeEventListener('pointermove', move); handle.removeEventListener('pointerup', up); handle.removeEventListener('pointercancel', up);
                if (moved) { if (el === mini) place(); app.save(); handle.dataset.dragged = '1'; setTimeout(() => delete handle.dataset.dragged, 50); }
            };
            handle.addEventListener('pointermove', move); handle.addEventListener('pointerup', up); handle.addEventListener('pointercancel', up);
        });
        if (onClick) handle.addEventListener('click', () => { if (!handle.dataset.dragged) onClick(); });
    }
    draggable($('.bar'), wrap, 'win');
    const edge = $('.edge');
    edge.addEventListener('pointerdown', (e) => {
        if (e.button) return; e.preventDefault(); edge.setPointerCapture(e.pointerId);
        const move = (m) => { set().dock = Math.round(G.clamp(set().side === 'left' ? m.clientX : innerWidth - m.clientX, 300, Math.min(900, innerWidth - 60))); place(); };
        const up = () => { edge.removeEventListener('pointermove', move); edge.removeEventListener('pointerup', up); edge.removeEventListener('pointercancel', up); app.save(); if (guide === 'style') render(true); };
        edge.addEventListener('pointermove', move); edge.addEventListener('pointerup', up); edge.addEventListener('pointercancel', up);
    });
    edge.addEventListener('dblclick', () => doing['dock-fit']());
    draggable(mini, mini, 'mini', () => toggle(true));
    window.addEventListener('resize', () => { if (open && root.dataset.form !== formNow()) render(true); place(); });
    window.visualViewport?.addEventListener('resize', place);

    // ---------- ภาพน้อง ----------
    const petArt = (p, o = {}) => P.isPhoto(p)
        ? `<span class="photo s${o.stage ?? G.stageOf(p)}"><span class="fitbox"><img src="${esc(P.photoOf(p, o.mood, o.photoStage ?? o.stage))}" alt=""><i></i></span></span>`
        : petSVG({ species: p.species, color: p.color, pack: p.pack, stage: o.stage ?? G.stageOf(p), wear: p.wear, tint: p.tint, mood: o.mood || 'normal', dirty: o.dirty, sick: !!p.sick });
    let moodUntil = 0, moodNow = '', memo = '', recall = null;
    function drawPet() {
        const pet = cur(), p = pet || (draft && app.who() ? { ...draft, xp: draft.xp || 0, wear: draft.wear ? { [WEAR[draft.wear].slot]: draft.wear } : {} } : null);
        petEl.hidden = !p;
        if (!p) { artKey = ''; return; }
        const pv = pet && preview(pet);
        const mood = pv ? pv.slot : Date.now() < moodUntil && !pet?.asleep ? moodNow : pet ? G.status(pet).mood : p.mood || 'normal';
        const dirty = pet ? !pv && pet.stats.clean < 30 : !!p.dirty, stage = pv ? pv.stage : G.stageOf(p);
        const k = JSON.stringify([p.species, p.color, p.pack, set().habitat, set().paintWear, P.isPhoto(p) && P.photoOf(p, mood, stage), stage, p.wear, p.tint, mood, dirty, !!p.sick]);
        if (k !== artKey) { artKey = k; petEl.innerHTML = petArt(p, { mood, dirty, stage }); petEl.classList.toggle('real', P.isPhoto(p)); }
        petEl.style.setProperty('--size', (p.petSize || 100) / 100);
        petEl.setAttribute('aria-label', pet ? `ลูบหัว${pet.name}` : 'ตัวอย่างน้อง'); petEl.disabled = !pet;
        const asleep = pv ? pv.slot === 'sleep' : !!pet?.asleep;
        scene.classList.toggle('asleep', asleep);
        const zz = fx.querySelector('.zz');
        if (asleep && !zz) fx.insertAdjacentHTML('beforeend', '<span class="zz" style="left:63%;top:38%">z</span><span class="zz" style="left:68%;top:30%;animation-delay:1.1s">Z</span>');
        if (!asleep) fx.querySelectorAll('.zz').forEach(x => x.remove());
    }
    /** น้องตัวอื่นของบ้านเดียวกัน ยืนอยู่ในฉากข้างตัวที่เลือก แตะเพื่อสลับ (ปิดได้ในตั้งค่า) */
    const crowdOn = () => set().crowd !== false && formNow() !== 'bar';
    function drawCrowd(pet) {
        const box = $('.crowd'), on = pet && crowdOn() && cur() === pet && !guide, g = on && ['care', 'home'].includes(tab) && !picker ? home.guest() : null; // ทุกแท็บที่เห็นฉาก
        const list = on ? app.pets().filter(p => p !== pet).slice(0, 4) : [], look = (p) => { const mood = G.status(p).mood; return [p.id, p.species, p.color, p.pack, G.stageOf(p), mood, p.stats.clean < 30, p.wear, p.tint, P.isPhoto(p) && P.photoOf(p, mood, G.stageOf(p)), G.needsCare(p), p.name]; };
        const k = JSON.stringify([set().habitat, set().paintWear, g ? g.side || 'r' : '', list.map(look)]); if (box.dataset.k === k) return; box.dataset.k = k;
        const slots = ['r1', 'l1', 'r2', 'l2'].filter(s => !(g && s === (g.side ? 'l1' : 'r1'))); // ขวาก่อน เพราะมุมซ้ายล่างมีการ์ดตัวละครทับ
        box.innerHTML = list.map((p, i) => { const s = slots[i]; if (!s) return ''; const mood = G.status(p).mood; return `<button class="${s} ${p.asleep ? 'zz' : ''}" data-mate="${esc(p.id)}" title="สลับไปหา${nm(p.name)}" aria-label="สลับไปหา${nm(p.name)}">${petArt(p, { mood, dirty: p.stats.clean < 30, stage: G.stageOf(p) })}${G.needsCare(p) ? '<span class="dot"></span>' : ''}</button>`; }).join('');
    }
    /** แถวน้องตัวอื่นในบ้านเดียวกัน กดเพื่อสลับ (ถ้าน้องยืนอยู่ในฉากแล้ว เหลือแค่ปุ่มรับน้องเพิ่ม) */
    function drawMates(pet) {
        const box = $('.mates'), list = pet && tab === 'care' ? app.pets() : [], inScene = crowdOn(), k = JSON.stringify([set().habitat, set().paintWear, inScene, list.map(p => [p.id, p.species, p.color, p.pack, P.isPhoto(p) && P.photoOf(p), G.needsCare(p), p.name]), pet?.id]);
        if (box.dataset.k === k) return; box.dataset.k = k;
        box.innerHTML = list.slice(inScene ? 5 : 1).map(p => `<button data-mate="${esc(p.id)}" title="สลับไปหา${nm(p.name)}" aria-label="สลับไปหา${nm(p.name)}">${petArt(p, { stage: 2, photoStage: G.stageOf(p) })}${G.needsCare(p) ? '<span class="dot"></span>' : ''}</button>`).join('') + (list.length && list.length < app.MAX_PETS ? `<button class="plus" data-do="add" title="รับน้องอีกตัว" aria-label="รับน้องอีกตัว">${ICON.plus}</button>` : '');
    }
    /** เพื่อนที่มาเที่ยว นั่งอยู่ข้างน้อง */
    function drawGuest(pet) {
        const el = $('.guest'), g = pet && ['care', 'home'].includes(tab) && !picker && !guide ? home.guest() : null, k = g ? g.id + g.side : ''; el.hidden = !g; el.classList.toggle('left', !!g?.side); if (el.dataset.k === k) return; el.dataset.k = k;
        el.innerHTML = g ? petArt(g, { stage: 2, mood: 'happy' }) : ''; if (g) { el.title = `${g.name}มาเที่ยวบ้าน`; el.setAttribute('aria-label', el.title); }
    }
    function feel(mood, ms, cls) {
        moodNow = mood; moodUntil = Date.now() + ms; drawPet(); setTimeout(drawPet, ms + 30);
        if (cls) { petEl.classList.remove('hop', 'nuzzle'); void petEl.offsetWidth; petEl.classList.add(cls); }
    }
    function puff(svg, n, size, cls = 'rise') {
        for (let i = 0; i < n; i++) {
            const d = document.createElement('div'); d.className = cls; const s = size * (0.7 + Math.random() * 0.6);
            d.style.cssText = `width:${s}px;height:${s}px;left:${34 + Math.random() * 30}%;top:${34 + Math.random() * 40}%;animation-delay:${i * 0.09}s;opacity:0`;
            d.innerHTML = svg; fx.append(d); setTimeout(() => d.remove(), 1700 + i * 90);
        }
    }
    function animate(act, item) {
        if (act === 'feed' || act === 'play') {
            const d = document.createElement('div'); d.className = act === 'feed' ? 'serve' : item === 'ball' ? 'toss' : 'rise';
            d.style.cssText = `width:46px;height:46px;left:calc(50% - 23px);bottom:${act === 'feed' ? 4 : 40}px`;
            d.innerHTML = ITEM[item] || ITEM.kibble; fx.append(d); setTimeout(() => d.remove(), 1750);
        }
        if (act === 'feed') setTimeout(() => { feel('eat', 1300, 'nuzzle'); puff(HEART, 3, 20); }, 500);
        if (act === 'play') { feel('happy', 2000, 'hop'); puff(STAR, 5, 18); }
        if (act === 'bath') { feel('happy', 1900, 'nuzzle'); puff('', 14, 22, 'rise bubble'); }
        if (act === 'stroke') { if (!app.pet()?.asleep) feel('happy', 1400, 'nuzzle'); puff(HEART, 4, 20); }
        if (act === 'wake') feel('happy', 1200, 'hop');
        drawPet();
    }

    // ---------- ให้ตัวละครพูด ----------
    /** งานหนึ่งชิ้นผูกกับน้องและตัวละครตอนที่สั่ง สลับแชทระหว่างรอก็ไม่ปนกัน */
    function tell(happened, opts = {}) {
        const pet = app.pet(), who = app.who(true);
        if (!pet || !who) return;
        failed = null; notice = '';
        const same = !opts.kind && jobs.find(j => j.pet === pet && !j.kind);
        if (same) same.list.push(happened); else jobs.push({ pet, who, list: [happened], ...opts });
        clearTimeout(flushTimer); flushTimer = setTimeout(flush, opts.now ? 0 : 700);
        renderSay();
    }
    async function flush() {
        if (running || !jobs.length) return;
        const job = running = jobs.shift(); renderSay(); refresh();
        try {
            for (let i = 0; i < 240 && AI.busyElsewhere(); i++) await new Promise(r => setTimeout(r, 500));
            if (job.kind === 'care') await careJob(job);
            else speak(job, await AI.react(job.pet, job.who, set(), job.list.join('\n')));
        } catch (e) {
            console.error('[Pet Together]', e);
            failed = { job, msg: e?.message || e?.error?.message || String(e) };
        }
        running = null; app.changed(); renderSay(); refresh();
        if (tab === 'diary') renderBody();
        flush();
    }
    function speak(job, text) {
        if (!text) return;
        job.pet.line = { kind: 'char', who: job.who.nick, text, ask: job.kind ? '' : job.list.join('\n') };
        G.log(job.pet, 'say', text, job.who.nick);
    }
    async function careJob(job) {
        const { pet, who } = job;
        const opts = pet.asleep ? ['stroke'] : ['feed', 'play', 'bath', 'stroke', 'sleep'].filter(a => !G.blocked(pet, a, a === 'feed' ? 'kibble' : 'ball'));
        const res = await AI.takeOver(pet, who, set(), opts);
        const [act, item] = res.action ? [res.action, { feed: 'kibble', play: 'ball' }[res.action] || ''] : G.neediest(pet);
        const r = G.apply(pet, act, item, { by: 'char', charName: who.nick });
        if (app.pet() === pet) animate(act, item);
        speak(job, res.text || `*${G.space(r.th)}*`);
        if (r.grew) celebrate(pet);
    }
    function reroll() {
        const pet = app.pet(); if (!pet?.line?.ask || running) return;
        const i = pet.diary.findLastIndex(d => d.kind === 'say' && d.text === pet.line.text);
        if (i >= 0) pet.diary.splice(i, 1);
        const ask = pet.line.ask; pet.line = null; tell(ask, { now: true });
    }

    function parcelNote(t) { note = t; if (open && tab === 'settings') { const y = body.scrollTop; renderBody(true); body.scrollTop = y; } }
    const today = () => new Date().toDateString();
    const gameLeft = (pet) => Math.max(0, DAILY - (pet.gameDay === today() ? pet.gameCoins || 0 : 0));
    async function game() {
        const pet = app.pet(); if (!pet || win.querySelector('.game')) return;
        if (!open) toggle(true);
        if (formNow() === 'bar') { big = true; render(); }
        const no = pet.asleep ? `${pet.name}หลับอยู่ ปลุกก่อนนะ` : pet.sick ? `${pet.name}ไม่ค่อยสบาย ให้พักก่อนนะ` : pet.stats.energy < 12 ? `${pet.name}หมดแรงแล้ว ให้นอนก่อนนะ` : '';
        if (no) { picker = ''; render(); flash(no); return; }
        const res = await playCatch({ mount: win, pet: petArt(pet, { mood: 'happy', stage: 2, photoStage: G.stageOf(pet) }), name: pet.name, left: gameLeft(pet) });
        if (!res) { render(); return; }
        const s = pet.stats; s.fun = G.clamp(s.fun + 18); s.energy = G.clamp(s.energy - 10); s.food = G.clamp(s.food + Math.min(12, res.score / 3));
        pet.coins += res.coins; pet.gameCoins = (pet.gameDay === today() ? pet.gameCoins || 0 : 0) + res.coins; pet.gameDay = today(); pet.lastCare = Date.now(); pet.xp += 4; pet.bondUser = G.clamp(pet.bondUser + 2);
        G.log(pet, 'act', `คุณเล่นรับขนมกับ${pet.name} ได้ ${res.score} คะแนน`);
        if (inChat()) S.addEvent(pet, { actor: 'user', act: 'play', th: `เล่นเกมรับขนมกับ${pet.name}`, en: `played a game of catching falling treats with ${pet.name}` });
        picker = ''; app.changed(); render(); feel('happy', 2000, 'hop'); if (res.coins) flash(`ได้ ${res.coins} เหรียญ`);
    }
    const inChat = () => set().reply === 'chat';
    /** ส่งทุกอย่างที่ทำกับน้องเข้าแชทหลักในครั้งเดียว */
    async function showPhoto(p) {
        const pet = app.pet(), who = app.who(); if (!pet || !who || writing) return;
        if (AI.busyElsewhere()) { flash('แชทหลักกำลังตอบอยู่ รอให้จบก่อนนะ'); return; }
        const sees = await app.canSee() && set().see !== false, eng = S.useEnglish(set().lang, SillyTavern.getContext().chat);
        const text = eng ? `*${who.user} shows ${who.nick} a photo${p.cap ? ` with "${p.cap}" written under it` : ''}.*` : `*${G.space(`${who.user}ยื่นรูปให้${who.nick}ดู${p.cap ? ` ใต้ภาพเขียนว่า "${p.cap}"` : ''}`)}*`;
        const scene = { name: pet.name, ids: [pet.id], acts: [], photo: true, url: p.url, about: p.desc || '', facts: [`${who.user} is showing ${who.char} a photo from their album, ${H.photoEn(p)}${sees ? '. The photo itself is attached to that message' : ''}`] };
        writing = pet; notice = ''; failed = null; renderBody(true); refresh(); if (narrow() && formNow() !== 'bar') toggle(false); else flash('ส่งรูปเข้าแชทแล้ว');
        try { await app.sendScene(text, scene, { url: p.url, title: p.cap }); } catch (e) { console.error('[Pet Together]', e); flash(e?.message || String(e)); }
        writing = null; app.changed(); if (open) renderBody(true); refresh();
    }
    async function tellInChat(text) {
        const pet = app.pet(), who = app.who(); if (!pet || !who || writing) return false;
        const house = app.pets(), waiting = house.filter(p => p.pending?.length);
        if (!text && !waiting.length) { flash('ทำอะไรกับน้องก่อน หรือพิมพ์สิ่งที่อยากพูด'); return false; }
        if (AI.busyElsewhere()) { flash('แชทหลักกำลังตอบอยู่ รอให้จบก่อนนะ'); return false; }
        const kept = waiting.map(p => [p, p.pending]), story = S.composeAll(waiting, who, S.useEnglish(set().lang, SillyTavern.getContext().chat)), about = waiting.length ? waiting : [pet];
        const scene = { name: about.map(p => p.name).join(' and '), ids: about.map(p => p.id), acts: kept.flatMap(([, q]) => q.map(e => e.act).filter(Boolean)), facts: waiting.flatMap(p => S.facts(p, who)) };
        writing = pet; notice = ''; failed = null; for (const p of waiting) p.pending = []; pet.lastCare = Date.now();
        if (text) G.log(pet, 'say', text, who.user);
        renderBody(true); renderSay(); refresh();
        if (narrow() && formNow() !== 'bar') toggle(false); // จอเล็ก: หลบให้เห็นแชท
        const before = SillyTavern.getContext().chat.length;
        try { await app.sendScene([story && `*${story}*`, text].filter(Boolean).join('\n\n'), scene); }
        catch (e) {
            console.error('[Pet Together]', e);
            // ยังไม่ทันเข้าแชท คืนรายการให้ลองใหม่ได้
            if (SillyTavern.getContext().chat.length === before) for (const [p, q] of kept) p.pending = q;
            flash(e?.message || String(e));
        }
        writing = null; app.changed(); if (open) { renderBody(true); renderSay(); } refresh();
        return true;
    }

    /** เปิด "ทั้งบ้าน" และมีน้องมากกว่าหนึ่งตัว */
    const everyone = () => !!set().everyone && app.pets().length > 1;
    function doAct(act, item = '') {
        const pet = app.pet(); if (!pet) return;
        app.tick();
        // ดูแลทั้งบ้าน: ทำให้ทุกตัวที่ทำได้ เหรียญเป็นกองกลาง (อยู่กับตัวที่เลือก) จึงยืมไปใช้ทีละตัวแล้วคืน
        const main = pet, group = everyone() && ['feed', 'play', 'bath', 'sleep', 'wake'].includes(act) ? app.pets() : [main];
        const lend = (p, fn) => { if (p === main) return fn(); p.coins = main.coins; main.coins = 0; try { return fn(); } finally { main.coins = p.coins; p.coins = 0; } };
        const able = group.filter(p => lend(p, () => !G.blocked(p, act, item) && !(act === 'wake' && !p.asleep) && !(act === 'sleep' && p.asleep)));
        if (!able.length) { flash(G.blocked(main, act, item) || `${main.name}ยังไม่ต้องการตอนนี้`); refresh(); return; }
        const who = app.who(), both = set().together && !home.away(), lead = able[0];
        const fav = favOf(lead);
        const quiet = act === 'stroke' && Date.now() - pet.lastStroke < 60e3;
        const r = lend(lead, () => G.apply(lead, act, item, { by: both ? 'both' : 'user', charName: who.nick, fav }));
        const joined = able.slice(1).filter(p => lend(p, () => (G.blocked(p, act, item) ? false : (G.apply(p, act, item, { by: both ? 'both' : 'user', charName: who.nick, fav: favOf(p) }), true)))).map(p => p.name);
        if (joined.length) { r.verb += ` และ${H.andTh(joined)}ด้วย`; r.en += `, and did the same for ${H.andEn(joined)}`; r.th += ` ${joined.join(' ')}ก็ได้ด้วย`; }
        picker = ''; action = act; animate(act, item);
        if (inChat()) {
            if (!quiet && act !== 'wake') S.addEvent(pet, { actor: both ? 'both' : 'user', act, th: r.verb, en: r.en });
            if (r.grew) S.addEvent(pet, { actor: '', th: `${lead.name}โตเป็น${G.STAGES[G.stageOf(lead)].label}แล้ว`, en: `${lead.name} has visibly grown up and is now ${G.STAGES[G.stageOf(lead)].en}` });
            pet.line = { kind: 'note', text: G.space(r.th) }; renderSay();
        } else if (both && !quiet) tell(`${who.user} and ${who.char} just ${r.en} together.${r.grew ? ` ${lead.name} has visibly grown up and is now ${G.STAGES[G.stageOf(lead)].en}!` : ''}`);
        else if (!both) { pet.line = { kind: 'note', text: G.space(r.th) }; renderSay(); }
        if (r.grew) celebrate(lead);
        if (r.wish) flash(`ทำตามคำขอของ${lead.name}แล้ว ได้ ${X.WISH_COINS} เหรียญ`);
        app.changed(); renderBody(); refresh();
    }
    function nurse(how) {
        const pet = app.pet(), res = E.nurse(pet, how, app.who()); if (res.no) { flash(res.no); return; }
        if (inChat()) S.addEvent(pet, res.event);
        pet.line = { kind: 'note', text: G.space(res.th) }; puff(HEART, 5, 20); if (res.well) feel('happy', 2000, 'hop');
        app.changed(); render(true); if (!open) bubble(res.th);
    }
    function celebrate(pet) {
        if (app.pet() !== pet) return;
        setTimeout(() => { feel('happy', 2600, 'hop'); puff(STAR, 14, 24); flash(`${pet.name}โตเป็น${G.STAGES[G.stageOf(pet)].label}แล้ว!`); }, 900);
    }
    // ฟองข้อความข้างน้องตัวลอย ใช้ตอนไม่ได้เปิดหน้าต่าง
    let tipTimer = 0;
    function bubble(text) {
        const t = G.space(text), tip = $('.tip');
        const at = !mini.hidden ? mini : !open && sendBtn.isConnected && sendBtn.offsetWidth ? sendBtn : null;
        if (!at) { toastr.info(esc(t), '', { timeOut: 3000 }); return; }
        tip.textContent = t; show(tip, true, true);
        const m = at.getBoundingClientRect(), up = at === sendBtn, left = !up && m.left > innerWidth / 2;
        tip.classList.toggle('up', up);
        if (up) { tip.style.top = `${m.top - 12}px`; tip.style.left = `${Math.max(8, m.left - 6)}px`; tip.style.right = ''; tip.classList.remove('left'); clearTimeout(tipTimer); tipTimer = setTimeout(() => show(tip, false), 3600); return; }
        tip.classList.toggle('left', left);
        tip.style.top = `${m.top + m.height / 2}px`; tip.style.left = left ? '' : `${m.right + 12}px`; tip.style.right = left ? `${document.documentElement.clientWidth - m.left + 12}px` : '';
        mini.classList.remove('bump'); void mini.offsetWidth; mini.classList.add('bump');
        clearTimeout(tipTimer); tipTimer = setTimeout(() => show(tip, false), 3600);
    }
    let flashTimer = 0;
    function flash(text) { if (!open) { bubble(text); return; } notice = G.space(text); renderSay(); if (formNow() === 'bar' || low()) refresh(); clearTimeout(flashTimer); flashTimer = setTimeout(() => { notice = ''; renderSay(); if (open) refresh(); }, 4200); }

    /** สิ่งที่น้องอยากได้ แสดงเป็นความคิดเล็ก ๆ เหนือหัว */
    function wants(pet) {
        if (pet.sick) return ICON.plus;
        if (pet.event || app.offer()) return '<b>!</b>';
        if (!G.needsCare(pet)) return ICON[home.waiting()] || '';
        const [k] = Object.entries(pet.stats).sort((a, b) => a[1] - b[1])[0];
        return ICON[{ food: 'feed', fun: 'play', clean: 'bath', energy: 'sleep' }[k]];
    }
    /** ตัวน้องแบบไม่มีเงาใต้ตัว ใช้ทำสติกเกอร์ */
    function sticker(pet) {
        if (!pet) return ICON.paw;
        const mood = G.status(pet).mood; if (P.isPhoto(pet)) return `<img src="${esc(P.photoOf(pet, mood))}" alt="" draggable="false">`;
        return petSVG({ species: pet.species, color: pet.color, pack: pet.pack, stage: isPack(pet) ? G.stageOf(pet) : 2, wear: pet.wear, tint: pet.tint, mood }).replace(/<ellipse[^>]*opacity="\.22"\/>/, '');
    }
    /** ตัดที่ว่างรอบตัวออก */
    function trim(svg) { let b = null; try { b = svg?.classList.contains('pet-svg') && svg.getBBox(); } catch { /* Firefox วัดรูปที่ยังไม่แสดงไม่ได้ ปล่อยขอบเดิมไว้ */ } if (b?.width) svg.setAttribute('viewBox', `${b.x - 3} ${b.y - 3} ${b.width + 6} ${b.height + 6}`); }

    // ปุ่มในแถบพิมพ์ของ SillyTavern เป็นส่วนหนึ่งของแถบ ไม่ใช่ปุ่มลอย
    const sendBtn = document.createElement('div'); sendBtn.id = 'pet_together_send'; sendBtn.className = 'interactable'; sendBtn.tabIndex = 0; sendBtn.style.order = '9'; sendBtn.setAttribute('role', 'button');
    const chipBox = sendBtn.attachShadow({ mode: 'open' }); let chipKey = '';
    sendBtn.addEventListener('click', () => toggle());
    sendBtn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    function chip(pet, care) {
        const bar = document.getElementById('leftSendForm'), on = set().launch === 'input' && !!bar;
        if (!on) { sendBtn.remove(); return; }
        if (sendBtn.parentElement !== bar) bar.append(sendBtn); // order 9 = ต่อจากไม้กายสิทธิ์ ก่อน Quick Persona (10)
        const label = pet ? `${pet.name}: ${G.status(pet).th}` : 'เลี้ยงน้องด้วยกัน'; if (sendBtn.title !== label) { sendBtn.title = label; sendBtn.setAttribute('aria-label', label); }
        const photo = pet && P.isPhoto(pet), k = pet ? JSON.stringify([pet.species, pet.color, pet.pack, set().habitat, set().paintWear, photo && P.photoOf(pet, G.status(pet).mood), pet.wear, pet.tint, G.stageOf(pet), G.status(pet).mood, care]) : 'none';
        if (k === chipKey) return; chipKey = k;
        chipBox.innerHTML = `<style>:host{position:relative!important;opacity:1!important}span{position:relative;display:block;width:92%;height:92%}svg,img{width:100%;height:100%;object-fit:contain;display:block}.paw{width:62%;height:62%;opacity:.75}.b{position:absolute;right:-1px;top:-1px;width:9px;height:9px;border-radius:50%;background:#e0405f;box-shadow:0 0 0 1.5px #fff,0 0 0 2.5px rgba(10,12,18,.7)}</style><span class="${pet ? '' : 'paw'}">${pet ? photo ? `<img src="${esc(P.photoOf(pet, G.status(pet).mood))}" alt="">` : petSVG({ species: pet.species, color: pet.color, pack: pet.pack, stage: isPack(pet) ? G.stageOf(pet) : 2, wear: pet.wear, tint: pet.tint, mood: G.status(pet).mood }) : ICON.paw}${care ? '<i class="b"></i>' : ''}</span>`;
        // ตัดที่ว่างรอบตัวออก ให้เห็นชัดในปุ่มเล็ก
        const art = pet && !photo && chipBox.querySelector('svg'), bb = art && art.getBBox(); if (bb?.width) art.setAttribute('viewBox', `${bb.x} ${bb.y} ${bb.width} ${bb.height}`);
    }

    /** เรื่องที่ทำด้วยกันในบ้าน ส่งต่อให้แชทหรือให้ตัวละครพูดตอบ */
    function share(pet, ev) {
        if (inChat()) { S.addEvent(pet, { actor: '', th: ev.th, en: ev.en, ...(ev.decor ? { decor: ev.decor } : {}) }); pet.line = { kind: 'note', text: G.space(ev.th) }; } else if (set().together) tell(`${ev.en}.`);
        app.changed();
    }
    const petCache = new Map();
    /** ภาพน้องสำหรับวาดลงโพลารอยด์ */
    function petSrc(p, mood = 'happy', stage = G.stageOf(p)) {
        if (P.isPhoto(p)) return P.photoOf(p, mood, stage);
        const k = JSON.stringify([p.species, p.color, p.pack, stage, p.wear, p.tint, mood, set().paintWear !== false]); if (petCache.has(k)) return petCache.get(k); if (petCache.size > 40) petCache.clear();
        const box = document.createElement('div'); box.style.cssText = 'position:absolute;width:200px;height:200px;visibility:hidden'; box.innerHTML = petSVG({ species: p.species, color: p.color, pack: p.pack, stage, wear: p.wear, tint: p.tint, mood }).replace(/<ellipse[^>]*opacity="\.22"\/>/, '');
        win.append(box); const svg = box.firstChild; trim(svg); const [, , w, h] = svg.getAttribute('viewBox').split(' ').map(Number); svg.setAttribute('width', Math.round(w * 2.4)); svg.setAttribute('height', Math.round(h * 2.4)); svg.style.overflow = 'visible'; box.remove();
        const out = new XMLSerializer().serializeToString(svg); petCache.set(k, out); return out;
    }
    const home = createHome({ app, esc, nm, price: (n) => price(n), body, scene, shadow, set, inChat, flash, feel, puff, share, petSrc, petArt, showPhoto, tellNow: () => tellInChat(''), refresh: () => refresh(), meet: () => doing.meet(), goHome() { tab = 'home'; picker = guide = ''; adding = false; }, render: (k) => render(k), isOpen: () => open, active: () => open && tab === 'home' && !guide });

    setInterval(() => { if (app.who() && app.pet()) home.clock(); }, 1000);

    // ---------- วาดส่วนต่าง ๆ ----------
    function renderSay() {
        const pet = cur(), who = app.who();
        say.hidden = !who || !!guide || (pet ? tab !== 'care' : !!way && !notice);
        const pop = $('.pop'); pop.hidden = !(notice && say.hidden) || formNow() === 'bar'; if (!pop.hidden) pop.textContent = notice;
        if (say.hidden) return;
        const mine = (writing && writing === pet) || running?.pet === pet || jobs.some(j => j.pet === pet);
        let html, tools = '';
        if (notice) html = `<p class="note">${esc(notice)}</p>`;
        else if (pet && mine) html = '<span class="dots" role="status" aria-label="กำลังคิดคำตอบ"><i></i><i></i><i></i></span>' + (writing === pet ? '<p class="note">กำลังเขียนต่อในแชทหลัก</p>' : '');
        else if (pet && failed?.job.pet === pet) { html = `<p class="err">${esc(failed.msg)}</p>`; tools = `<button class="iconbtn" data-do="retry" title="ลองอีกครั้ง" aria-label="ลองอีกครั้ง">${ICON.again}</button>`; }
        else if (pet?.line) { html = `<p class="${pet.line.kind === 'note' ? 'note' : ''}">${talkHTML(pet.line.text)}</p>`; if (pet.line.ask) tools = `<button class="iconbtn" data-do="reroll" title="ให้พูดใหม่" aria-label="ให้พูดใหม่">${ICON.again}</button>`; }
        else html = `<p class="note">${pet ? `ลองป้อนหรือเล่นกับ${nm(pet.name)}ดูสิ` : `จะรับน้องมาเลี้ยงกับ${nm(who.nick)}จากไหนดี`}</p>`;
        const face = who.avatar ? `<img src="${esc(who.avatar)}" alt="">` : `<span class="init">${esc(who.nick[0] || '?')}</span>`;
        const swap = who.members?.length > 1;
        const gone = pet ? home.away() : null, key = who.nick + who.avatar + swap + (gone ? gone.back : '');
        if (say.dataset.k !== key) {
            say.dataset.k = key;
            say.innerHTML = `<div class="face ${swap ? 'swap' : ''}"><${swap ? 'button data-do="swap" title="เปลี่ยนคนเลี้ยง" aria-label="เปลี่ยนคนเลี้ยง"' : 'span'} class="frame">${face}</${swap ? 'button' : 'span'}></div><div class="col"><div class="nm"><span>${esc(who.nick)}</span>${gone ? `<i class="atwork">ไปทำงาน กลับราว ${gone.back}</i>` : ''}<b class="tools"></b></div><div class="txt" aria-live="polite"></div></div>`;
            const img = say.querySelector('img'); if (img) img.onerror = () => { img.outerHTML = `<span class="init">${esc(who.nick[0] || '?')}</span>`; };
        }
        const txt = say.querySelector('.txt'); if (txt.innerHTML !== html) txt.innerHTML = html;
        const tl = say.querySelector('.tools'); if (tl.dataset.v !== tools) { tl.dataset.v = tools; tl.innerHTML = tools; }
    }

    /** อัปเดตเฉพาะตัวเลขและภาพ ไม่แตะช่องที่กำลังพิมพ์ */
    function refresh() {
        const who = app.who(); let pet = app.pet(); Season.cfg.mode = set().season; Season.cfg.bday = set().bday || ''; Season.cfg.have = Object.keys(app.house()?.themes || {});
        const lone = set().launch; mini.dataset.at = lone;
        show(mini, !open && ['float', 'edge'].includes(lone));
        const care = pet && (G.needsCare(pet) || !!app.offer() || !!home.waiting());
        chip(pet, care); mini.classList.toggle('call', !!care);
        if (!mini.hidden) {
            const look = MINI_LOOKS[set().mini_look] ? set().mini_look : 'sticker', want = pet ? wants(pet) : '';
            const k = JSON.stringify(pet ? [look, pet.species, pet.color, pet.pack, set().habitat, set().paintWear, P.isPhoto(pet) && P.photoOf(pet, G.status(pet).mood), pet.wear, G.status(pet).mood, pet.asleep, want] : [look]);
            if (mini.dataset.k !== k) {
                mini.dataset.k = k; mini.dataset.look = look;
                mini.innerHTML = `${look === 'bed' ? BED[0] : ''}<span class="me">${sticker(pet)}</span>${look === 'bed' ? BED[1] : ''}${pet?.asleep ? '<span class="zz1">z</span><span class="zz1 b">z</span>' : ''}${want ? `<span class="want">${want}</span>` : ''}`;
                trim(mini.querySelector('.me svg'));
            }
            mini.title = pet ? `${pet.name}: ${G.status(pet).th}` : 'เลี้ยงน้องด้วยกัน';
        }
        if (!open) return;
        pet = cur();
        const part = daypart(), room = pet?.room || 'living';
        const bg = pet?.bg?.url || '', shut = way === 'gift' && !draft, trip = pet ? home.outing() : '', rk = roomOpts.paint() + (trip ? `trip ${trip}` : bg || (!pet && way ? `way ${way}${shut}${part}` : room + part + JSON.stringify(home.wall() || '')));
        if (roomKey !== rk) { roomKey = rk; $('.room').innerHTML = trip ? dateSVG(trip) : bg ? `<img src="${esc(bg)}" alt="">` : !pet && way ? waySVG(way, part, shut) : roomSVG(room, part, home.wall()); }
        const de = home.deco(pet); if (decoKey !== de.key) { decoKey = de.key; $('.back').innerHTML = de.back ? de.back() : ''; $('.front').innerHTML = de.front ? de.front() : ''; }
        scene.classList.toggle('tucked', !!pet && home.tucked(pet));
        $('.room').style.setProperty('--y', `${pet?.bgY ?? 80}%`);
        $('.room').style.setProperty('--lit', bg && !trip ? (pet.bgLight ?? 100) / 100 : 1);
        scene.dataset.light = trip ? '' : bg ? (set().photo_light ? `photo-${part}` : 'photo') : set().light ? `drawn-${part}` : '';
        $('.bar h2').textContent = pet ? pet.name : 'เลี้ยงน้องด้วยกัน';
        const said = notice || (pet?.line?.kind === 'note' && pet.line.text) || (pet && G.status(pet).th);
        $('.bar small').textContent = pet && (formNow() === 'bar' || low()) ? said : pet ? `${G.STAGES[G.stageOf(pet)].label} ${G.TRAITS[pet.trait]?.label || ''} อยู่ด้วยกันมา ${G.petDays(pet)} วัน${E.palOf(pet) ? ` เพื่อนซี้ของ${E.palOf(pet).name}` : ''}` : who ? G.space(`กับ${who.nick}`) : '';
        $('.coins').hidden = !pet; if (pet) $('.coins').innerHTML = `${ICON.coin}<span>${pet.coins}</span>`;
        { const cb = $('.iconbtn.chat'), n = pet && who ? home.unread() : 0; cb.hidden = !pet || !who || formNow() === 'bar'; cb.classList.toggle('new', n > 0); cb.setAttribute('aria-label', n ? `มือถือ ${n} ข้อความใหม่` : 'มือถือ แชทกับตัวละคร'); }
        const tag = $('.status'); tag.hidden = !pet;
        const pv = pet && preview(pet);
        if (pv) { tag.textContent = `ตัวอย่าง ${G.STAGES[pv.stage].label} ${P.SLOTS[pv.slot]}`; tag.classList.remove('bad'); }
        else if (pet) { const s = G.status(pet); tag.textContent = s.th; tag.classList.toggle('bad', s.mood === 'sad'); }
        drawPet(); drawMates(pet); drawGuest(pet); drawCrowd(pet);
        if (pet && tab === 'care') {
            for (const el of body.querySelectorAll('.stat')) { const v = pet.stats[el.dataset.k]; el.classList.toggle('low', v < 25); el.querySelector('i').style.width = `${v}%`; el.querySelector('.yarn').setAttribute('aria-valuenow', Math.round(v)); }
            const busy = !!writing || running?.pet === pet || jobs.some(j => j.pet === pet);
            body.querySelectorAll('[data-busy]').forEach(b => { b.disabled = busy; });
        }
    }

    const back = (t) => `<div class="pick-h"><button class="iconbtn" data-do="back" aria-label="ย้อนกลับ">${ICON.back}</button>${t}</div>`;
    const price = (n) => n ? `<span class="price">${ICON.coin}${n}</span>` : '<span class="muted" style="margin:0">ฟรี</span>';

    /** แถบเล็ก: เห็นค่าและดูแลได้โดยไม่บังแชท */
    function barHTML(pet) {
        const fav = favOf(pet), go = inChat() && app.pets().some(p => p.pending?.length);
        const stats = `<div class="stats">${Object.entries(G.STATS).map(([k, l]) => `<div class="stat" data-k="${k}"><span>${l}</span><div class="yarn" role="meter" aria-label="${l}" aria-valuemin="0" aria-valuemax="100"><i style="--c:${STAT_COLOR[k]};width:${pet.stats[k]}%"></i></div></div>`).join('')}</div>`;
        const backB = `<button class="act" data-do="back" style="--c:var(--pri);--d:var(--pri-deep);color:var(--on-pri)" title="ย้อนกลับ" aria-label="ย้อนกลับ">${ICON.back}</button>`;
        if (picker === 'feed') return `${stats}<div class="quick">${backB}${Object.entries(G.FOODS).map(([id, f]) => `<button class="item" data-feed="${id}" title="${f.label}${f.price ? ` ${f.price} เหรียญ` : ''}${id === fav ? ' ของโปรด' : ''}" aria-label="${f.label}" ${f.price > pet.coins ? 'disabled' : ''}>${ITEM[id]}</button>`).join('')}</div>`;
        if (picker === 'play') return `${stats}<div class="quick">${backB}${Object.entries(G.GAMES).map(([id, g]) => `<button class="item" data-play="${id}" title="${g.label}" aria-label="${g.label}">${ITEM[id]}</button>`).join('')}<button class="item" data-do="game" title="มินิเกมรับขนม" aria-label="มินิเกมรับขนม">${ICON.coin}</button></div>`;
        return `${stats}<div class="quick">${ACTS.map(([id, l, c, d]) => { const w = id === 'sleep' && pet.asleep, n = w ? 'ปลุก' : l; return `<button class="act" data-act="${w ? 'wake' : id}" title="${n}" aria-label="${n}" style="--c:${c};--d:${d}" ${pet.asleep && !w && id !== 'stroke' ? 'disabled' : ''}>${w ? ICON.wake : ICON[id]}</button>`; }).join('')}${pet.sick || pet.event || app.offer() ? `<button class="act bang" data-do="grow" title="มีเรื่องให้ดู" aria-label="มีเรื่องให้ดู">!</button>` : ''}${go ? '<button class="act go" data-do="tell-now" data-busy>เล่าต่อ</button>' : ''}</div>`;
    }

    /** ตัวเลือกกราฟิก ใช้ทั้งในหน้าเลือกหน้าตาและแท็บตั้งค่า */
    const gfxHTML = (s) => `<div class="two" style="grid-template-columns:repeat(3,1fr);margin-bottom:6px">${[['auto', 'อัตโนมัติ'], ['full', 'เต็ม'], ['lite', 'เบา']].map(([k, l]) => `<button class="btn ${(s.gfx || 'auto') === k ? '' : 'plain'}" data-gfx="${k}" aria-pressed="${(s.gfx || 'auto') === k}">${l}</button>`).join('')}</div><p class="muted">แบบเบาหยุดภาพเคลื่อนไหวในห้อง (น้องขยับ พลุ ไฟกะพริบ ฝน) เหมาะกับเครื่องที่ช้าหรือร้อนง่าย ${(s.gfx || 'auto') === 'auto' ? `ตอนนี้อัตโนมัติเลือกแบบ${liteNow() ? 'เบา' : 'เต็ม'}ให้เครื่องนี้` : ''}</p>`;
    /** หน้าเลือกหน้าตา กดแล้วเปลี่ยนทันที */
    function styleHTML() {
        const s = set(), mine = { ...K.CUSTOM, ...s.mine }, f = wanted(), small = narrow();
        const cards = [...Object.entries(K.SKINS), ['mine', K.skinOf('mine', mine)]].map(([id, k]) => `<button class="skin" data-skin="${id}" aria-pressed="${s.skin === id}"><span class="thumb ${k.shape}" style="${K.styleOf(k)}"><b><i></i><i></i><u></u><u></u></b></span>${k.label}</button>`).join('');
        const pic = { float: '<rect x="31" y="7" width="19" height="28" rx="3" fill="currentColor"/><path d="M34 11h13v10H34Z" fill="var(--card)" opacity=".85"/><path d="M34 25h13M34 30h13" stroke="var(--card)" stroke-width="2" opacity=".85"/>', dock: `<path d="M${set().side === 'left' ? 8 : 38} 4h18v34h-18Z" fill="currentColor"/>`, sheet: '<path d="M8 21h48v17H8Z" fill="currentColor"/>', bar: '<rect x="16" y="27" width="36" height="9" rx="2.500" fill="currentColor"/><path d="M18.500 29h6v5h-6Z" fill="var(--card)" opacity=".85"/><path d="M28 31.500h21" stroke="var(--card)" stroke-width="3" stroke-dasharray="3 2.500" opacity=".85"/>',
            l_input: '<rect x="12" y="28" width="40" height="7" rx="3.500" fill="none" stroke="currentColor" stroke-width="1.600"/><circle cx="17" cy="31.500" r="4.500" fill="currentColor"/>', l_edge: '<path d="M56 13a7 7 0 0 0 0 14Z" fill="currentColor"/>', l_float: '<circle cx="44" cy="17" r="6.500" fill="currentColor"/>', l_off: '<path d="M25 14l14 14M39 14L25 28" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>' };
        const draw = (k) => `<svg viewBox="0 0 64 42" aria-hidden="true"><rect x="7" y="3" width="50" height="36" rx="4" fill="none" stroke="currentColor" stroke-width="2"/>${pic[k]}</svg>`;
        const forms = (small ? [['sheet', 'ครึ่งล่าง'], ['float', 'ลอย'], ['bar', 'แถบเล็ก']] : [['float', 'ลอย'], ['dock', 'เกาะขอบ'], ['bar', 'แถบเล็ก']]).map(([k, l]) => `<button class="formb" data-form-set="${k}" aria-pressed="${f === k}">${draw(k)}${l}</button>`).join('');
        const hint = { float: 'หน้าต่างเต็ม ลากหัวไปวางตรงไหนก็ได้', dock: 'สูงเต็มจอ ลากขอบด้านในเพื่อปรับความกว้างได้', sheet: 'ลากหัวหน้าต่างขึ้นลงเพื่อปรับความสูง แชทยังเห็นอยู่ด้านบน', bar: 'เตี้ย ๆ เห็นค่ากับปุ่มดูแล หน้านี้กางเต็มให้ชั่วคราว กดย้อนกลับจะเหลือแถบเล็ก' }[f];
        return `${back('หน้าตาหน้าต่าง')}<h3>สไตล์</h3><div class="skins">${cards}</div>
            ${s.skin === 'mine' ? `<div class="mix"><label class="f">สีหน้าต่าง<input type="color" data-mine="base" value="${mine.base}"></label><label class="f">สีปุ่มเน้น<input type="color" data-mine="accent" value="${mine.accent}"></label><label class="f" style="grid-column:1/-1">รูปทรง<select class="field" data-mine="shape">${Object.entries(K.SHAPES).map(([k, l]) => `<option value="${k}" ${mine.shape === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label><label class="switch"><input type="checkbox" data-mine="dark" ${mine.dark ? 'checked' : ''}><span>พื้นข้างในสีเข้ม</span></label></div><p class="muted">สีตัวหนังสือปรับให้เองจนอ่านออก</p>` : ''}
            <h3>รูปแบบ${small ? 'บนมือถือ' : 'บนคอม'}</h3><div class="forms">${forms}</div><p class="muted">${hint} ${small ? 'บนคอม' : 'บนมือถือ'}เลือกแยกได้อีกแบบ</p>
            ${f === 'dock' ? `<div class="two" style="margin-bottom:10px"><button class="btn ${s.side === 'left' ? '' : 'plain'}" data-side-set="left">ชิดซ้าย</button><button class="btn ${s.side === 'left' ? 'plain' : ''}" data-side-set="right">ชิดขวา</button>${s.dock ? '<button class="btn plain" data-do="dock-fit">ความกว้างเดิม</button>' : ''}</div>` : ''}
            <label class="f"><span>ขนาดหน้าต่าง <output>${s.zoom}</output>%</span><input type="range" min="75" max="140" step="5" data-set="zoom" value="${s.zoom}"></label>
            <h3>กราฟิก</h3>${gfxHTML(s)}
            <h3>ปุ่มเปิดหน้าต่าง</h3><div class="forms four">${[['input', 'ข้างช่องพิมพ์'], ['edge', 'แอบขอบจอ'], ['float', 'ลอย'], ['off', 'ไม่แสดง']].map(([k, l]) => `<button class="formb" data-launch="${k}" aria-pressed="${s.launch === k}">${draw(`l_${k}`)}${l}</button>`).join('')}</div>
            <p class="muted">${{ input: 'อยู่ในแถบพิมพ์ของ SillyTavern ไม่บังอะไรเลย มีจุดเตือนเมื่อน้องต้องการคุณ', edge: 'โผล่มาครึ่งตัว ลากขึ้นลงหรือสลับข้างได้ โผล่เต็มตัวเมื่อน้องต้องการคุณ', float: 'ลากไปวางตรงไหนก็ได้', off: 'เปิดจากเมนูไม้กายสิทธิ์ หรือพิมพ์ /pet' }[s.launch]}</p>
            ${['float', 'edge'].includes(s.launch) ? `<div class="forms looks">${Object.entries(MINI_LOOKS).map(([k, l]) => `<button class="formb" data-look="${k}" aria-pressed="${(s.mini_look || 'sticker') === k}">${l}</button>`).join('')}</div>` : ''}
            ${['float', 'edge'].includes(s.launch) ? `<label class="f"><span>ขนาดน้อง <output>${s.mini_size}</output> พิกเซล</span><input type="range" min="44" max="130" step="2" data-set="mini_size" value="${s.mini_size}"></label>` : ''}`;
    }

    function careHTML(pet, who) {
        if (formNow() === 'bar') return barHTML(pet);
        if (picker === 'feed') {
            const fav = favOf(pet);
            return back(`ให้${nm(pet.name)}กินอะไรดี`) + `<div class="list">${Object.entries(G.FOODS).map(([id, f]) => `<button class="row" data-feed="${id}" ${f.price > pet.coins ? 'disabled' : ''}>${ITEM[id]}<span><b>${f.label}</b><small>${id === fav ? 'ของโปรดเลย ' : ''}อิ่ม +${f.food}${f.fun ? ` สนุก +${f.fun + (id === fav ? 12 : 0)}` : ''}</small></span>${price(f.price)}</button>`).join('')}</div>`;
        }
        if (picker === 'play') return back(`เล่นอะไรกับ${nm(pet.name)}ดี`) + `<div class="list"><button class="row star" data-do="match">${ITEM.cards}<span><b>เกมจับคู่</b><small>เปิดการ์ดหาน้องที่เหมือนกัน 6 คู่</small></span>${ICON.coin.replace('<svg','<svg class="cn"')}</button><button class="row star" data-do="game">${ITEM.cake}<span><b>มินิเกมรับขนม</b><small>30 วินาที วันนี้เก็บได้อีก ${gameLeft(pet)} เหรียญ</small></span>${ICON.coin.replace('<svg','<svg class="cn"')}</button>${Object.entries(G.GAMES).map(([id, g]) => `<button class="row" data-play="${id}">${ITEM[id]}<span><b>${g.label}</b><small>สนุก +${g.fun} พลัง ${g.energy}${g.xp ? ' โตไวขึ้น' : ''}</small></span></button>`).join('')}</div>`;
        const ev = E.eventView(pet, who);
        const banner = pet.sick ? `<div class="ev sick"><p>${esc(G.space(`${pet.name}ตัวรุม ๆ ไม่ค่อยสบาย`))}${pet.sick.care ? ` เฝ้าไข้แล้ว ${pet.sick.care}/3 ครั้ง` : ''}</p><div class="two"><button class="btn berry" data-nurse="medicine">ให้ยา ${E.MEDICINE} เหรียญ</button><button class="btn plain" data-nurse="nurse">เฝ้าไข้</button></div></div>`
            : home.urgent() ? home.banners(who) : ev ? `<div class="ev"><p>${esc(ev.text)}</p><div class="two"><button class="btn berry" data-ev="a">${esc(ev.a)}</button><button class="btn plain" data-ev="b">${esc(ev.b)}</button></div></div>` : '';
        const of = !banner && app.offer(), mine = !banner && !of ? home.banners(who) : '', extra = of ? `<div class="ev"><p>${esc(O.headline(of, who))}</p><div class="two"><button class="btn berry" data-do="see-offer">ไปดู</button><button class="btn plain" data-do="let-go">ไว้ก่อน</button></div></div>` : '';
        const waiting = app.pets().flatMap(p => p.pending || []);
        const wish = X.wishOf(pet), gone = home.away(), lonely = home.missing(), hint = pet.asleep ? `กำลังหลับ ${X.dreamOf(pet)}` : lonely && !lonely.told ? `${pet.name}${lonely.th.replace('{c}', who.nick)}` : wish.done ? '' : `วันนี้${pet.name}${wish.th.replace('{c}', who.nick)}`;
        return `${banner}${extra}${mine}${hint ? `<p class="wishline">${esc(G.space(hint))}</p>` : ''}<div class="stats">${Object.entries(G.STATS).map(([k, l]) => `<div class="stat" data-k="${k}"><span>${l}</span><div class="yarn" role="meter" aria-label="${l}" aria-valuemin="0" aria-valuemax="100"><i style="--c:${STAT_COLOR[k]};width:${pet.stats[k]}%"></i></div></div>`).join('')}</div>
            <div class="acts">${ACTS.map(([id, l, c, d]) => { const w = id === 'sleep' && pet.asleep; return `<button class="act" data-act="${w ? 'wake' : id}" style="--c:${c};--d:${d}" ${pet.asleep && !w && id !== 'stroke' ? 'disabled' : ''}>${w ? ICON.wake : ICON[id]}${w ? 'ปลุก' : l}</button>`; }).join('')}</div>
            <div class="duo"><label class="switch" title="${inChat() ? 'เปิดไว้ บทในแชทจะเล่าว่าทำด้วยกันสองคน' : 'เปิดไว้ ตัวละครจะร่วมทำและพูดตอบทุกครั้ง (ใช้โทเคน)'}"><input type="checkbox" data-set="together" ${set().together && !gone ? 'checked' : ''} ${gone ? 'disabled' : ''}><span>ทำด้วยกัน</span></label>${app.pets().length > 1 ? `<label class="switch" title="เปิดไว้ ป้อน เล่น อาบน้ำ และพาเข้านอน จะทำให้น้องทุกตัวในบ้านพร้อมกัน ของที่ต้องซื้อคิดตามจำนวนตัว"><input type="checkbox" data-set="everyone" ${set().everyone ? 'checked' : ''}><span>ทั้งบ้าน</span></label>` : ''}${gone ? `<button class="btn" data-do="phone">ทักหา${nm(who.nick)}${home.unread() ? ` ${home.unread()} ข้อความใหม่` : ''}</button>` : `<button class="btn" data-do="care" data-busy>ฝาก${nm(who.nick)}ดูแล</button>`}</div>
            ${inChat() ? `<div class="pend">${waiting.length ? `<span>${esc(G.space(`รอเล่า: ${waiting.map(e => e.th).join(', ')}`))}</span><button class="iconbtn" data-do="clear-pending" title="ล้างรายการ" aria-label="ล้างรายการที่รอเล่า">${ICON.close}</button>` : '<span>ดูแลน้องกี่อย่างก็ได้ แล้วให้เล่ารวมทีเดียว</span>'}</div>
            <form class="talk chat"><input type="text" name="t" maxlength="2000" autocomplete="off" placeholder="พูดหรือทำอะไรเพิ่มไหม" aria-label="ข้อความเพิ่มเติม ไม่ใส่ก็ได้"><button data-busy>เล่าต่อในแชท</button></form>`
            : `<form class="talk"><input type="text" name="t" maxlength="500" autocomplete="off" placeholder="คุยเรื่อง${nm(pet.name)}…" aria-label="คุยกับ${nm(who.nick)}เรื่อง${nm(pet.name)}"><button data-busy aria-label="ส่ง">${ICON.send}</button></form>`}`;
    }

    function diaryHTML(pet, who) {
        const u = pet.bondUser, c = pet.bondChar, p = Math.round(100 * (u + 10) / (u + c + 20));
        const lean = Math.abs(u - c) < 8 ? `${pet.name}รักทั้งสองคนเท่า ๆ กัน` : u > c ? `ตอนนี้${pet.name}ติดคุณมากกว่า` : `ตอนนี้${pet.name}ติด${who.nick}มากกว่า`;
        const st = G.stageOf(pet), next = G.STAGES[st + 1];
        let day = '';
        const nPins = G.pins(pet).length, list = [...pet.diary].reverse().filter(d => !onlyPins || d.pin);
        const editor = (text, hint) => `<div class="editor"><textarea class="field" data-edit maxlength="900" aria-label="${hint}" placeholder="${hint}">${esc(text)}</textarea><div class="two"><button class="btn berry" data-do="save-edit">บันทึก</button><button class="btn plain" data-do="cancel-edit">ยกเลิก</button></div></div>`;
        const rows = list.map(d => {
            const t = new Date(d.t), dd = t.toLocaleDateString('th-TH', { day: 'numeric', month: 'long' });
            const head = dd !== day ? `<div class="day">${dd}</div>` : ''; day = dd;
            if (editing === d.id) return `${head}${editor(d.text, 'แก้ข้อความ')}`;
            return `${head}<button class="entry k-${d.kind} ${d.pin ? 'pinned' : ''}" data-entry="${esc(d.id)}" aria-expanded="${entry === d.id}"><time>${t.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}</time><span class="tx">${d.pin ? `<i class="pn">${ICON.pin}</i>` : ''}${d.kind === 'say' ? `<b>${esc(d.who)}</b> ${talkHTML(d.text)}` : esc(d.text)}</span></button>${entry === d.id ? `<div class="two tools-e"><button class="btn plain" data-do="pin">${d.pin ? 'เอาหมุดออก' : 'ปักหมุด'}</button><button class="btn plain" data-do="edit">แก้</button><button class="btn plain" data-do="erase">ลบ</button></div>` : ''}`;
        }).join('');
        return `<div class="tug"><div class="names"><span>คุณ</span><span>${esc(who.nick)}</span></div><div class="rope" style="--p:${G.clamp(p, 8, 92)}%"><span>${ICON.stroke}</span></div><p>${esc(G.space(lean))}${next ? ` อีก ${next.xp - pet.xp} แต้มจะโตเป็น${next.label}` : ''}</p></div>
            ${editing === 'recall' ? `<div class="editor"><b>เก็บช่วงนี้จากแชทเป็นความทรงจำ</b><div class="ages" role="group" style="grid-template-columns:repeat(3,1fr)">${[10, 20, 40].map(n => `<button data-recall="${n}" aria-pressed="${recall.n === n}">${n} ข้อความ</button>`).join('')}</div>
                <p class="muted" style="margin:0">ให้โมเดลอ่านข้อความล่าสุดในแชท แล้วสรุปเป็นหนึ่งบรรทัด ส่งไปราว <b class="rc-cost">…</b> แก้ข้อความก่อนบันทึกได้</p>${recall.err ? `<p class="line bad">${esc(recall.err)}</p>` : ''}
                <div class="two"><button class="btn berry" data-do="recall-go" ${recall.busy ? 'disabled' : ''}>${recall.busy ? 'กำลังสรุป…' : 'สรุปให้ (1 คำขอ)'}</button><button class="btn plain" data-do="cancel-edit">ยกเลิก</button></div></div>`
            : editing === 'new' ? editor(memo, 'เช่น วันที่พาไปทะเลครั้งแรก') : `<button class="btn wide" data-do="recall" style="margin-bottom:8px">เก็บช่วงนี้จากแชทเป็นความทรงจำ</button><div class="two"><button class="btn" data-do="new-memo">เขียนความทรงจำ</button><button class="btn plain" data-do="toggle-pins" aria-pressed="${onlyPins}">${onlyPins ? 'ดูทั้งหมด' : `ที่ปักหมุด ${nPins}`}</button></div>`}
            <p class="muted" style="margin-top:9px">แตะรายการเพื่อปักหมุด แก้ หรือลบ เรื่องที่ปักหมุด 8 เรื่องล่าสุด${nm(who.nick)}จำได้ในแชทหลักเสมอ</p>${rows || '<p class="muted">ยังไม่มีเรื่องที่ปักหมุด</p>'}`;
    }

    function shopHTML(pet) {
        // ของแต่งตัวแยกตามจุดที่ใส่ ใส่ได้จุดละชิ้น
        const card = ([id, w]) => {
            const own = pet.owned.includes(id), on = pet.wear[w.slot] === id;
            const hue = own ? pet.tint?.[id] || '' : '';
            if (w.from && !own) return `<div class="thing locked"><span class="ic">${wearIcon(id)}</span><b>${w.label}</b><small>ได้จาก${w.from}</small></div>`;
            return `<button class="thing ${on ? 'on' : ''}" data-wear="${id}" aria-pressed="${on}" ${!own && w.price > pet.coins ? 'disabled' : ''}><span class="ic">${wearIcon(id, hue)}</span><b>${w.label}</b>${own ? `<small>${on ? 'ใส่อยู่ แตะเพื่อถอด' : 'แตะเพื่อใส่'}</small>` : price(w.price)}</button>`;
        };
        const rank = ([id, w]) => (pet.wear[w.slot] === id ? 0 : pet.owned.includes(id) ? 1 : w.from ? 3 : 2); // ที่ใส่อยู่ขึ้นก่อน ตามด้วยของที่มี
        const wear = P.isPhoto(pet) ? '<p class="muted">ของแต่งตัวใส่ได้เฉพาะตอนใช้ภาพวาด</p>' : Object.entries({ head: 'หัว', face: 'หน้า', neck: 'คอ', back: 'หลัง' }).map(([slot, l]) => { const all = Object.entries(WEAR).filter(([, w]) => w.slot === slot); return `<p class="lead">${l} <small>มี ${all.filter(([id]) => pet.owned.includes(id)).length} จาก ${all.length} ชิ้น</small></p>${WEAR[pet.wear[slot]] && canTint(pet.wear[slot]) ? `<div class="hues" role="group" aria-label="สีของ${WEAR[pet.wear[slot]].label}"><span>สีของ${WEAR[pet.wear[slot]].label}</span><button data-tint="${pet.wear[slot]}:" class="orig" aria-pressed="${!pet.tint?.[pet.wear[slot]]}" title="สีเดิม" aria-label="สีเดิม"></button>${Object.entries(TINTS).map(([k, [l, h]]) => `<button data-tint="${pet.wear[slot]}:${k}" style="--c:hsl(${h} 70% 62%)" aria-pressed="${pet.tint?.[pet.wear[slot]] === k}" title="${l}" aria-label="สี${l}"></button>`).join('')}</div>` : ''}<div class="things wears">${all.sort((a, b) => rank(a) - rank(b) || a[1].price - b[1].price).map(card).join('')}</div>`; }).join('');
        return `<p class="muted">คุยในแชทหลัก ได้เหรียญข้อความละ ${app.COINS_PER_MESSAGE}</p><h3>แต่งตัว</h3>${wear}<h3>ฉาก</h3><div class="rooms">${Object.entries(ROOMS).map(([id, r]) => {
            const own = pet.rooms.includes(id), on = !pet.bg && pet.room === id;
            return `<button class="roomcard" data-room="${id}" ${!own && r.price > pet.coins ? 'disabled' : ''}><div class="pic">${roomSVG(id).replaceAll('attic-w', 'attic-s')}</div><div class="cap"><span>${r.label}</span>${on ? '<span class="tagon">ใช้อยู่</span>' : own ? '<span>เลือก</span>' : price(r.price)}</div></button>`;
        }).join('')}</div>`;
    }

    // ---------- แท็บภาพ ----------
    /** หน้าตัวอย่างก่อนเปิดหน้าต่างเลือกไฟล์ บอกว่ารูปแบบไหนใช้ได้ */
    function guideHTML(pet) {
        const p = pet && !pet.image ? pet : draft && !draft.image ? draft : { species: 'cat', color: 0 };
        const stage = pet ? stageNow(pet) : 0, slot = pet ? look.slot : 'normal';
        const one = (mood = 'normal', o = {}) => petSVG({ species: p.species, color: p.color, stage: 2, mood, ...o });
        const shot = (cls, inner, label) => `<figure class="shot ${cls}"><div class="pic">${roomSVG('garden', 'day')}${inner}</div><figcaption><b class="mark" aria-hidden="true">${ICON[cls.includes('ok') ? 'yes' : 'close']}</b>${label}</figcaption></figure>`;
        const mood = { normal: 'ท่าไหนก็ได้ที่เห็นหน้าชัด', happy: 'เช่น อ้าปากยิ้ม กำลังเล่น', sad: 'เช่น หมอบ หูตก ทำตาละห้อย', sleep: 'เช่น นอนขดตัว หลับตา' }[slot];
        return `<div class="pick-h"><button class="iconbtn" data-do="back" aria-label="ย้อนกลับ">${ICON.back}</button>${pet ? `รูปตอน${G.STAGES[stage].label} ${P.SLOTS[slot]}` : 'ใช้รูปสัตว์ของคุณ 1 รูป'}</div>
            <div class="shots">${shot('ok', `<span class="a">${one(slot)}</span>`, 'เห็นทั้งตัวถึงเท้า')}
            ${shot('no crop', `<span class="a">${one()}</span>`, 'ตัวขาด')}${shot('no hide', `<span class="a">${one()}</span><i></i>`, 'มีของบัง')}${shot('no many', `<span class="a">${one()}</span><span class="a b">${petSVG({ species: p.species === 'dog' ? 'cat' : 'dog', color: 0, stage: 2 })}</span>`, 'หลายตัว')}</div>
            <p class="muted">${pet ? `${mood} ` : 'เริ่มแค่รูปเดียวพอ เพิ่มรูปตอนโตหรืออารมณ์อื่นทีหลังได้ในแท็บ "ภาพ" '}ไฟล์ JPG PNG หรือ WebP ไม่ต้องตัดพื้นหลังมาก่อน</p>
            <button class="btn berry wide" data-do="open-file">เลือกไฟล์รูป</button>
            <input type="file" accept="image/*" ${pet ? 'data-file="pet"' : ''} hidden>`;
    }
    const look = { stage: null, slot: 'normal', busy: '', msg: '', bad: false, bgs: null };
    const stageNow = (pet) => look.stage ?? G.stageOf(pet);
    /** ในแท็บภาพ เลือกวัยหรืออารมณ์ไหน ฉากก็แสดงตัวอย่างแบบนั้น */
    function preview(pet) {
        const stage = stageNow(pet);
        return open && tab === 'look' && (stage !== G.stageOf(pet) || look.slot !== 'normal') ? { stage, slot: look.slot } : null;
    }
    /** บอกว่าช่องที่ว่างจะใช้รูปไหนแทน */
    function slotHint(pet, stage) {
        if (look.slot !== 'normal') return `ไม่ใส่ก็ได้ จะใช้รูป "ปกติ" แทนตอน${P.SLOTS[look.slot]}`;
        const from = P.sourceStage(pet, stage);
        if (from >= 0 && from !== stage) return `${G.STAGES[stage].label}ยังไม่มีรูป จะใช้รูปตอน${G.STAGES[from].label}แทน`;
        return 'ใช้รูปถ่ายที่เห็นน้องเต็มตัว ฉากหลังจะถูกตัดออกให้เอง';
    }
    function lookHTML(pet) {
        const photo = P.isPhoto(pet), stage = stageNow(pet), has = P.sourceStage(pet, 0) >= 0, ai = set().ai_img, dis = look.busy ? 'disabled' : '';
        const slots = Object.entries(P.SLOTS).map(([k, l]) => { const u = P.slotPhoto(pet, stage, k); return `<button data-slot="${k}" aria-pressed="${look.slot === k}"><span class="ic">${u ? `<img src="${esc(u)}" alt="">` : `<span class="ghost">${petSVG({ species: pet.species, color: pet.color, stage: 2, mood: k })}</span><i>ยังไม่มี</i>`}</span>${l}</button>`; }).join('');
        const ages = G.STAGES.map((s, i) => `<button data-stage="${i}" aria-pressed="${stage === i}">${s.label}${i === G.stageOf(pet) ? '<small>ตอนนี้</small>' : ''}</button>`).join('');
        const line = look.busy || look.msg;
        const grid = !look.bgs ? '<p class="muted">กำลังโหลดคลังฉาก…</p>' : look.bgs.map((b, i) => `<button class="bgcard" data-bg="${i}" aria-pressed="${pet.bg?.url === b.url}" title="${esc(P.placeFromFile(b.file))}"><img loading="lazy" src="${esc(b.thumb)}" alt="${esc(P.placeFromFile(b.file))}"></button>`).join('');
        return `${line ? `<p class="line ${look.bad ? 'bad' : ''}" role="status">${esc(line)}</p>` : ''}
            <div class="sec"><h3>รูปน้อง</h3>${has && !pet.image ? `<label class="switch"><span>ใช้ภาพจริง</span><input type="checkbox" data-pet="look" ${photo ? 'checked' : ''}></label>` : ''}</div>
            <div class="ages" role="group" aria-label="วัยของน้อง">${ages}</div>
            <div class="species slots">${slots}</div>
            <div class="two" style="margin:9px 0 8px"><button class="btn berry" data-do="pick-photo" ${dis}>เลือกรูป</button>${ai ? `<button class="btn" data-do="make-photo" ${dis}>สร้างด้วย AI</button>` : ''}${P.album(pet)[stage]?.[look.slot] ? `<button class="btn plain" data-do="drop-photo" ${dis}>เอาออก</button>` : ''}</div>
            <p class="muted">${slotHint(pet, stage)}</p>
            <label class="f">ลักษณะน้อง<small>${ai ? 'ใช้สร้างภาพ และบอกตัวละครว่าน้องหน้าตาเป็นอย่างไร ภาษาอังกฤษได้ผลดีกว่า' : 'บอกตัวละครว่าน้องหน้าตาเป็นอย่างไร'}</small><input class="field" data-pet="desc" maxlength="200" value="${esc(pet.desc || '')}" placeholder="${ai ? esc(P.defaultLook(pet, stage) || 'fluffy persian kitten') : 'เช่น แมวเปอร์เซียขนฟูสีขาว ตาสีฟ้า'}"></label>
            <label class="switch wide"><span>ตัดพื้นหลังให้อัตโนมัติ</span><input type="checkbox" data-set="cut" ${set().cut ? 'checked' : ''}></label>
            <label class="f"><span>ขนาดน้อง <output>${pet.petSize || 100}</output>%</span><input type="range" min="50" max="140" step="5" data-pet="petSize" value="${pet.petSize || 100}"></label>
            <div class="sec"><h3>ฉาก</h3>${pet.bg ? '<button class="btn plain" data-do="drop-bg">กลับไปใช้ฉากวาด</button>' : ''}</div>
            <p class="muted">เลือกจากคลังนี้ หรือใช้รูปแนวนอนของคุณเองที่เห็นพื้นด้านหน้าและไม่มีคนหรือสัตว์</p><div class="bgs">${grid}</div>
            <label class="f" style="margin-top:10px">ที่นี่คือที่ไหน<small>${ai ? 'ใช้สร้างภาพ และบอกตัวละครว่าอยู่ที่ไหนกัน' : 'บอกตัวละครว่าอยู่ที่ไหนกัน'}</small><input class="field" data-pet="place" maxlength="200" value="${esc(pet.bg?.place ?? pet.placeDraft ?? '')}" placeholder="${ai ? 'a sunlit living room with a soft rug' : 'เช่น ห้องนอนของเรา'}"></label>
            <div class="two" style="margin:9px 0 10px"><button class="btn berry" data-do="pick-bg" ${dis}>เลือกรูปฉาก</button>${ai ? `<button class="btn" data-do="make-bg" ${dis}>สร้างฉากด้วย AI</button>` : ''}</div>
            ${pet.bg ? `<label class="f"><span>เลื่อนฉากขึ้นลง</span><input type="range" min="0" max="100" data-pet="bgY" value="${pet.bgY ?? 80}"></label>` : ''}
            ${pet.bg ? `<label class="f"><span>ความสว่างของฉาก <output>${pet.bgLight ?? 100}</output>%</span><input type="range" min="60" max="150" step="5" data-pet="bgLight" value="${pet.bgLight ?? 100}"></label>
            <label class="switch wide"><span>ย้อมแสงฉากตามเวลาจริง<small>เปิดแล้วตอนเย็นอมส้ม กลางคืนมืดลง</small></span><input type="checkbox" data-set="photo_light" ${set().photo_light ? 'checked' : ''}></label>` : `<label class="switch wide"><span>ปรับสีน้องตามเวลาจริง</span><input type="checkbox" data-set="light" ${set().light ? 'checked' : ''}></label>`}
            <input type="file" accept="image/*" data-file="bg" hidden>`;
    }
    async function loadBgs() {
        if (look.bgs) return;
        try { look.bgs = await app.backgrounds(); } catch (e) { look.bgs = []; look.msg = e.message; look.bad = true; }
        if (open && tab === 'look') renderBody(true);
    }
    /** งานที่ใช้เวลา ผูกกับน้องตัวที่สั่งไว้ เปลี่ยนแชทระหว่างรอก็ไม่ลงผิดตัว */
    const friendly = (e) => (e?.name === 'EncodingError' ? 'เปิดรูปนี้ไม่ได้ ลองไฟล์ PNG JPG หรือ WebP' : e?.message || String(e));
    async function lookJob(steps) {
        const pet = app.pet(); if (!pet || look.busy) return;
        const say2 = (t) => { look.busy = t; look.bad = false; if (open && tab === 'look') renderBody(true); };
        look.msg = '';
        try { look.msg = await steps(pet, say2) || ''; look.bad = false; } catch (e) { console.error('[Pet Together]', e); look.msg = friendly(e); look.bad = true; }
        look.busy = ''; app.changed();
        if (open && tab === 'look') renderBody();
        refresh();
    }
    async function putPhoto(pet, stage, slot, src, say2) {
        say2(set().cut ? 'กำลังตัดพื้นหลัง… ครั้งแรกใช้เวลาหน่อย' : 'กำลังเตรียมรูป…');
        const r = await cutout(src, { remove: set().cut });
        const url = await app.saveImage(r.url, `pet-${G.STAGES[stage].en.replace(/\W+/g, '-')}-${slot}`);
        const mine = ((pet.album = P.album(pet))[stage] ||= {}); mine[slot] = url;
        // วัยที่ยังไม่มีรูป "ปกติ" ใช้รูปแรกที่ใส่ไปก่อน
        if (!P.slotPhoto(pet, stage, 'normal')) mine.normal = url;
        pet.look = 'photo';
        return set().cut && !r.cut ? 'แยกตัวน้องออกจากฉากหลังไม่ได้ เลยใช้รูปเต็ม ลองรูปที่เห็นตัวชัดกว่านี้' : '';
    }
    const makePhoto = () => { const slot = look.slot, stage = stageNow(app.pet()); return lookJob(async (pet, say2) => {
        const lk = pet.desc?.trim() || P.defaultLook(pet, stage); if (!lk) throw new Error('ใส่ลักษณะน้องก่อน เช่น fluffy persian kitten');
        say2(`กำลังสร้างภาพตอน${P.SLOTS[slot]}…`);
        pet.photoSeed ||= 1 + Math.floor(Math.random() * 1e9);
        const seed = P.slotPhoto(pet, stage, slot) ? 1 + Math.floor(Math.random() * 1e9) : pet.photoSeed; // กดซ้ำช่องเดิม = ขอภาพใหม่
        if (slot === 'normal') pet.photoSeed = seed;
        return putPhoto(pet, stage, slot, await app.imagine(P.petPrompt(lk, slot), { negative: P.PET_NEGATIVE, seed }), say2);
    }); };
    const makeBg = () => lookJob(async (pet, say2) => {
        const place = (pet.placeDraft ?? pet.bg?.place ?? '').trim() || 'a sunlit living room with a soft rug';
        say2('กำลังสร้างฉาก…');
        pet.bg = { url: await app.imagine(P.bgPrompt(place), { negative: P.BG_NEGATIVE, seed: 1 + Math.floor(Math.random() * 1e9), wide: true }), place };
    });
    const uploadBg = (file) => lookJob(async (pet, say2) => {
        say2('กำลังเตรียมฉาก…');
        const url = await app.saveImage(fit(await readImage(file), 1280).toDataURL('image/webp', .86), 'scene');
        pet.bg = { url, place: (pet.placeDraft || '').trim() };
    });

    /** หน้ารวม: ตัวไหนเลี้ยงอะไร กับใคร ในแชทไหน */
    let listed = [];
    /** สารบัญ: แต่ละเรื่องอยู่ที่ไหน และเรียกโมเดลหรือไม่ตามการตั้งค่าตอนนี้ */
    function indexHTML() {
        const s = set(), who = app.who(), list = contents(s, who?.nick, AI.SEND[s.send]?.label || ''), rows = list.flatMap(g => g.rows), calls = rows.filter(r => r.use === 'call' || r.use === 'image').length;
        const row = (r) => `<${r.go ? `button data-jump="${r.go}"` : 'div'} class="ix"><span><b>${esc(G.space(r.name))}</b>${r.note ? `<small>${esc(r.note)}</small>` : ''}</span><i class="tag ${USE[r.use][1]}">${r.cost ? `<u data-cost="${s.send}"></u>` : USE[r.use][0]}</i></${r.go ? 'button' : 'div'}>`;
        return `${back('สารบัญ')}<p class="muted" style="margin:0 0 4px">โหมดตอนนี้: <b>${s.reply === 'chat' ? 'ตอบในแชทหลัก' : 'ตอบเป็นบทสั้นในหน้าต่าง'}</b> มี ${calls} จุดที่เรียกโมเดล และเรียกเฉพาะตอนที่คุณกดเอง ที่เหลือ ${rows.length - calls} เรื่องไม่เรียก</p>
            ${list.map(g => `<h3>${g.title}</h3><div class="ixs">${g.rows.map(row).join('')}</div>`).join('')}<p class="muted" style="margin-top:12px">แตะแถวเพื่อไปที่เรื่องนั้น เปลี่ยนโหมดการตอบแล้วรายการนี้เปลี่ยนตาม</p>`;
    }
    /** สมุดสะสม: น้องทุกชนิด ตัวที่เคยเลี้ยงแล้วเห็นรูปกับนิสัย ตัวที่ยังไม่เคยเป็นเงา */
    function dexHTML() {
        const got = app.dex(), ids = Object.keys(PACKS), n = ids.filter(id => got[id]).length;
        const tile = (id) => { const k = PACKS[id], has = !!got[id]; return `<div class="it ${has ? '' : 'unk'}"><span class="ic">${petSVG({ species: k.base, color: 0, stage: 2, pack: id, bare: true })}</span>${has ? `${esc(k.label)}<small>${esc(Q.QUIRKS[id]?.h || '')}</small>` : '???'}</div>`; };
        return `${back('สมุดสะสม')}<p class="muted" style="margin:0 0 6px">เลี้ยงมาแล้ว <b>${n}</b> จาก ${ids.length} ชนิด นับรวมทุกตัวละคร ชนิดที่เคยเลี้ยงจะได้ตราไว้ตลอด</p>
            ${Object.keys(GROUPS).map(g => [g, packsOf(g)]).filter(([, l]) => l.length).map(([g, l]) => `<div class="grp">${GROUPS[g]} <small>${l.filter(id => got[id]).length}/${l.length}</small></div><div class="species dex">${l.map(tile).join('')}</div>`).join('')}`;
    }
    function allHTML(hasBack) {
        listed = app.allPets();
        const cards = listed.map((a, i) => {
            const p = a.pet, s = G.status(p), d = p.bondUser - p.bondChar, last = p.diary[p.diary.length - 1];
            const face = a.avatar ? `<img src="${esc(a.avatar)}" alt="">` : esc(a.char[0] || '?');
            return `<button class="pcard" data-goto="${i}" title="${esc(a.chat)}"><span class="ic">${petArt(p, { mood: s.mood, stage: 2, photoStage: G.stageOf(p) })}<span class="own">${face}</span></span><span class="tx">
                <span class="top"><b>${esc(p.name)}</b><small class="${s.mood === 'sad' ? 'bad' : ''}">${s.th}</small></span>
                <span>${esc(G.space(`${S.kindOf(p)} ${G.STAGES[G.stageOf(p)].label} ${G.TRAITS[p.trait]?.label || ''}`))}</span>
                <span>เลี้ยงกับ${nm(a.nick)} ${G.petDays(p)} วัน ${Math.abs(d) < 8 ? 'รักเท่ากัน' : d > 0 ? 'ติดคุณมากกว่า' : `ติด${nm(a.nick)}มากกว่า`}</span>
                <span class="wh">${a.here ? '<b>แชทนี้</b> ' : ''}${a.chat ? `เฉพาะแชท${nm(S.chatLabel(a.chat, a.char))}` : a.group ? `กลุ่ม ${esc(a.group)}` : `ทุกแชทของ${nm(a.nick)}`}</span>
                ${last ? `<span class="mem">${esc(last.kind === 'say' ? `${last.who}: ${last.text.replace(/\*/g, '')}` : last.text)}</span>` : ''}</span></button>${app.canTakeIn(a) ? `<button class="btn plain wide" data-takein="${esc(a.id)}">ตัวละครเดิมไม่อยู่แล้ว พา${nm(p.name)}มาอยู่แชทนี้</button>` : ''}`;
        }).join('');
        const gone = app.trash();
        const bin = gone.length ? `<h3>ส่งไปบ้านใหม่แล้ว</h3><p class="muted">เรียกกลับได้ภายใน 30 วัน</p><div class="list">${gone.map(t => `<div class="row still"><span class="ic">${petArt(t.pet, { stage: 2, photoStage: G.stageOf(t.pet) })}</span><span><b>${esc(t.pet.name)}</b><small>เลี้ยงกับ${nm(Object.values(t.pet.called || {})[0] || t.pet.with?.char || '')}</small></span><button class="btn plain" data-back="${esc(t.id)}">เรียกกลับ</button></div>`).join('')}</div>` : '';
        const dexBtn = `<div class="ver"><button class="btn plain" data-do="dex">สมุดสะสม ${Object.keys(app.dex()).filter(id => Object.hasOwn(PACKS, id)).length}/${Object.keys(PACKS).length} ชนิด</button></div>`;
        return `${hasBack ? back('น้องทั้งหมด') : ''}${listed.length ? `<div class="list">${cards}</div>` : '<p class="muted">ยังไม่มีน้องสักตัว เปิดแชทกับตัวละครแล้วรับมาเลี้ยงได้เลย</p>'}${dexBtn}${bin}`;
    }

    function settingsHTML(pet) {
        const mode = app.chatMode(), nick = app.who()?.nick || '', chatRow = () => (mode === 'shared' && set().scope === 'char' ? `<div class="data"><b>น้องของแชทนี้</b><p class="muted">แชทนี้ใช้น้องร่วมกับทุกแชทของ${esc(nick)}</p><button class="btn plain wide" data-do="chat-fresh">ให้แชทนี้เริ่มใหม่ ไม่พาน้องมา</button></div>` : mode === 'fresh' ? `<div class="data"><b>น้องของแชทนี้</b><p class="muted">แชทนี้เริ่มใหม่ ยังไม่มีน้อง</p>${app.sharedPets().length ? `<button class="btn plain wide" data-do="chat-shared">กลับไปใช้น้องตัวเดิมของ${esc(nick)}</button>` : ''}</div>` : mode === 'own' ? `<div class="data"><b>น้องของแชทนี้</b><p class="muted">แชทนี้มีน้องของตัวเอง ไม่ได้ใช้ร่วมกับแชทอื่น</p></div>` : '');
        const s = set(), sw = (k, t, d) => `<label class="switch"><span>${t}<small>${d}</small></span><input type="checkbox" data-set="${k}" ${s[k] ? 'checked' : ''}></label>`;
        const opt = (v, l, cur) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(l)}</option>`;
        const pf = AI.profiles();
        return `<div class="set"><div class="two"><button class="btn" data-do="style">เปลี่ยนหน้าตา</button><button class="btn" data-do="index">สารบัญและการใช้โมเดล</button></div>
            <p class="lead" style="margin:11px 0 6px">กราฟิก</p>${gfxHTML(set())}
            ${pet ? `<label class="f">ชื่อน้อง<span class="two"><input class="field" data-name maxlength="24" value="${esc(pet.name)}"><button class="btn" data-do="rename">เปลี่ยนชื่อ</button></span></label>`: ''}${app.who() ? `<label class="f">ชื่อเรียกตัวละคร<small>ใช้ในไดอารี่และบทที่ส่งเข้าแชท เว้นว่างไว้จะเลือกให้จากที่เรียกกันในแชท</small><input class="field" data-nick maxlength="24" value="${app.who().nickSet ? esc(app.who().nick) : ''}" placeholder="${esc(app.who().nick)}"></label><hr>` : ''}
            <label class="f">ให้ตัวละครตอบที่ไหน<small>${s.reply === 'chat' ? 'ดูแลน้องไม่ใช้โทเคน กด "เล่าต่อในแชท" แล้วเรียกโมเดลหลัก 1 ครั้ง ได้บทเต็ม' : 'เรียกโมเดลทุกครั้งที่ดูแลน้อง ได้บทสั้นในหน้าต่างนี้'}</small><select class="field" data-set="reply">${opt('chat', 'แชทหลัก เป็นบทบรรยายเต็ม', s.reply)}${opt('window', 'หน้าต่างน้อง เป็นบทสั้น', s.reply)}</select></label>
            <label class="f">ตัวละครตอบเป็นภาษา<select class="field" data-set="lang">${opt('auto', 'ตามภาษาในแชท', s.lang)}${opt('th', 'ไทย', s.lang)}${opt('en', 'English', s.lang)}</select></label>
            <label class="f">การเชื่อมต่อที่ใช้<small>${s.reply === 'chat' ? 'ใช้ตอนให้ช่วยตั้งชื่อเท่านั้น บทในแชทใช้ตัวเดียวกับแชทหลักเสมอ' : 'เลือกโมเดลเล็กไว้ใช้เฉพาะหน้าต่างนี้ได้ จาก Connection Profiles'}</small><select class="field" data-set="profile">${opt('', 'ใช้ตัวเดียวกับแชทหลัก', s.profile)}${pf.map(p => opt(p.id, p.name, s.profile)).join('')}</select></label>
            ${s.profile ? `<label class="f">ความยาวคำตอบสูงสุด (โทเคน)<input class="field" type="number" min="100" max="16000" step="50" data-set="maxTokens" value="${s.maxTokens}"></label>` : ''}
            ${s.reply === 'chat' ? '' : `<label class="f"><span>อ่านแชทหลักย้อนหลัง <output>${s.context}</output> ข้อความ</span><input type="range" min="0" max="20" data-set="context" value="${s.context}"></label>`}
            <label class="f">คำสั่งเพิ่มเติมถึงตัวละคร<textarea class="field" data-set="note" maxlength="1500" placeholder="เช่น ให้แอบหวงน้องแต่ไม่ยอมรับ">${esc(s.note)}</textarea></label><hr>
            ${sw('detect', 'ดูแลน้องจากแชทได้', 'พิมพ์ในแชท เช่น ป้อนปลาให้โมจิ แล้วค่าของน้องเปลี่ยนเอง ไม่ใช้โทเคนเพิ่ม')}
            <div class="f"><b>ให้ตัวละครรู้เรื่องน้องแค่ไหน</b><small>ข้อมูลนี้ส่งไปกับทุกข้อความในแชทหลัก ยิ่งละเอียดยิ่งใช้โทเคน</small><div class="sends" role="group">${Object.entries(AI.SEND).map(([k, o]) => `<button data-send="${k}" aria-pressed="${s.send === k}"><span><b>${o.label}</b><small>${o.hint}</small></span><i data-cost="${k}"></i></button>`).join('')}</div></div>
            ${sw('helper', 'ช่วยดูแลตอนคุณไม่อยู่', 'หายไปเกิน 2 ชั่วโมงแล้วน้องหิว ตัวละครจะแวะมา ไม่ใช้โทเคน')}
            ${sw('ai_img', 'ปุ่มสร้างภาพด้วย AI', 'แสดงในแท็บ "ภาพ" ต้องตั้งค่า Image Generation ใน SillyTavern ก่อน')}
            ${sw('read_reply', 'อ่านบทของตัวละครด้วย', 'ถ้าเขาป้อนหรือดูแลน้องเองในบท ค่าก็เปลี่ยน ปัดคำตอบหรือลบข้อความแล้วค่าจะคืน')}
            ${sw('invites', 'ให้แฟนเป็นฝ่ายชวนบ้าง', 'ชวนไปเดต ถ่ายรูป หรือวางของขวัญไว้ให้ ราววันละครั้ง ไม่ใช้โทเคน')}
            ${sw('events', 'เหตุการณ์สุ่ม', 'น้องคาบของมาให้ เพื่อนแวะมาเล่น หรือป่วยบ้างเป็นบางวัน ไม่ใช้โทเคน')}
            <label class="f">แยกน้องตาม<select class="field" data-set="scope">${opt('char', 'ตัวละคร (ทุกแชทใช้น้องตัวเดียวกัน)', s.scope)}${opt('chat', 'แชท (แต่ละแชทมีน้องของตัวเอง)', s.scope)}</select></label>
            ${sw('crowd', 'น้องทุกตัวอยู่ในฉาก', 'บ้านที่เลี้ยงหลายตัว น้องตัวอื่นจะยืนข้างตัวที่เลือก แตะเพื่อสลับ')}
            ${sw('habitat', 'ที่อยู่ตามชนิด', 'ปลาอยู่ในโหล นกเกาะคอน สัตว์เลื้อยคลานอยู่บนหิน')}
            ${sw('paintRoom', 'ฉากแบบรูปวาด', 'ฉากห้อง ที่เดต และตอนรับน้อง ปิดเพื่อใช้ฉากลายเส้นแบบเดิม (ห้องใหม่ 4 ห้องมีเฉพาะแบบรูปวาด)')}
            ${sw('paintWear', 'ของแต่งตัวแบบรูปวาด', 'ลายเดียวกับน้อง ปิดเพื่อใช้ภาพลายเส้นแบบเดิม (ของ 28 ชิ้นใหม่มีเฉพาะแบบรูปวาด)')}
            ${s.scope === 'char' ? sw('askNew', 'ถามตอนเริ่มแชทใหม่', 'เริ่มแชทใหม่กับตัวละครที่มีน้องอยู่แล้ว จะถามว่าพาน้องมาด้วยหรือเริ่มใหม่ ไม่ใช้โทเคน') : ''}
            ${chatRow()}
            <label class="switch"><span>สัตว์แฟนตาซีในบ้านนี้<small>เปิดเมื่อโลกของตัวละครนี้มีเวทมนตร์ ปิดไว้ มังกร สไลม์ และสัตว์ในตำนานจะไม่โผล่ในร้าน ศูนย์พักพิง ข้างทาง และของขวัญ ตัวที่เลี้ยงอยู่ไม่หายไปไหน</small></span><input type="checkbox" data-fantasy ${app.fantasy() ? 'checked' : ''}></label>
            <hr><div class="data"><b>รุ่นของส่วนเสริม</b><p class="muted">กำลังใช้รุ่น ${esc(app.version?.() || '')} ถ้ามีรุ่นใหม่ กดแล้วจะมีปุ่มอัปเดตให้ หรือรีเฟรชหน้านี้ก็ได้รุ่นใหม่เหมือนกัน</p><button class="btn plain wide" data-do="whatsnew">ตรวจหารุ่นใหม่</button></div>
            <hr><div class="data"><b>ข้อมูลน้อง</b><p class="muted">บันทึกในไฟล์ของตัวเอง ใช้หลายเครื่องพร้อมกันได้ สำรองให้วันละครั้ง เก็บ 7 วันล่าสุด</p>
            ${parcel ? `<div class="ev"><p>ไฟล์นี้มี ${parcel.pets.length} ตัว: ${esc(parcel.pets.map(p => p.name).join(', '))}${parcel.at ? ` ของวันที่ ${new Date(parcel.at).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}` : ''} ตัวที่มีอยู่แล้วจะถูกแทนที่</p><div class="two"><button class="btn berry" data-do="import-go">นำเข้า</button><button class="btn plain" data-do="import-no">ยกเลิก</button></div></div>`
            : `<div class="two wrapb"><button class="btn" data-do="export">ส่งออกเป็นไฟล์</button><button class="btn plain" data-do="import">นำเข้าไฟล์</button><button class="btn plain" data-do="list-backups">สำรองอัตโนมัติ</button></div>`}
            ${!parcel && backups?.length ? `<div class="list" style="margin-top:8px">${backups.map((b, i) => `<button class="row bk" data-backup="${i}"><span><b>${new Date(b.at).toLocaleString('th-TH', { weekday: 'long', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</b><small>${b.count} ตัว</small></span></button>`).join('')}</div>` : ''}${note ? `<p class="line" style="margin-top:9px" role="status">${esc(note)}</p>` : ''}<input type="file" accept=".json,application/json" data-file="import" hidden></div>
            ${pet ? `<hr>${confirmLeave ? `<div><p style="margin:0 0 8px">ส่ง${nm(pet.name)}ไปบ้านใหม่ใช่ไหม เปลี่ยนใจเรียกกลับได้ภายใน 30 วัน ที่หน้าน้องทั้งหมด</p><div class="two"><button class="btn berry" data-do="leave">ส่ง${nm(pet.name)}ไป</button><button class="btn plain" data-do="stay">ไม่ส่งแล้ว</button></div></div>` : `<button class="btn plain" data-do="ask-leave">ส่ง${nm(pet.name)}ไปอยู่บ้านใหม่</button>`}` : ''}</div>`;
    }

    const blank = (w) => ({ way: w, species: 'cat', pack: pickPack('cat'), color: 0, name: '', image: '', trait: '', blank: true });
    /** รับน้องได้สี่ทาง แต่ละทางได้ตัวและสภาพตอนมาถึงไม่เหมือนกัน */
    function adoptHTML(who) {
        const home = app.pets().length, offer = app.offer();
        if (way === 'stray' && !draft && offer?.way === 'stray') draft = { ...offer };
        if (way === 'gift' && !draft && offer?.way === 'gift') draft = { ...offer };
        if (way === 'born' && !draft) { const n = app.house()?.nest; if (T.born(app.house())) draft = T.kidOf(n); else { way = ''; adding = false; return app.pet() ? careHTML(app.pet(), who) : ''; } }
        if (draft && !draft.image && !isPack(draft)) { draft.pack = packFor(draft.species, draft.color); draft.species = PACKS[draft.pack].base; draft.color = 0; } // ข้อเสนอหรือลูกที่ค้างมาจากรุ่นเก่า
        const d = draft, wrap2 = (title, html) => `<div class="adopt">${back(title)}${html}</div>`;
        if (!way) {
            const mv = adding ? [] : app.movable(), old = !adding && app.chatMode() === 'fresh' ? app.sharedPets() : [];
            const note = { shop: home ? `เริ่ม ${O.PRICE_FROM} เหรียญ` : 'ตัวแรกฟรี', shelter: 'ฟรี', stray: 'ฟรี', gift: 'ฟรี' };
            return `<div class="adopt">${adding ? back('รับน้องอีกตัว') : ''}${mv.map(p => `<button class="btn plain wide" data-move="${esc(p.id)}">พา${nm(p.name)}มาเป็นของแชทนี้</button>`).join('')}${old.length ? `<button class="btn plain wide" data-do="chat-shared">ไม่เริ่มใหม่แล้ว พา${old.length === 1 ? nm(old[0].name) : `น้องทั้ง ${old.length} ตัว`}มาด้วย</button>` : ''}
                ${offer ? `<div class="ev" style="margin:0"><p>${esc(O.headline(offer, who))}</p><button class="btn berry" data-do="see-offer">ไปดู</button></div>` : ''}
                <div class="ways">${Object.entries(O.WAYS).filter(([, w]) => !w.hidden).map(([k, w]) => `<button data-way="${k}"><span class="pic">${waySVG(k, 'day', true)}<i>${note[k]}</i></span><span class="cap"><b>${w.label}</b><small>${w.hint}</small></span></button>`).join('')}</div></div>`;
        }
        const W = O.WAYS[way], cost = way === 'shop' && home ? O.priceOf(draft) : 0, priced = way === 'shop' && home > 0, tag = (x) => (priced ? `<i class="pr">${O.priceOf(x)}</i>` : ''), short = cost > (app.pet()?.coins || 0);
        const naming = () => `<div class="two"><input class="field" data-draft maxlength="24" placeholder="ชื่อน้อง" aria-label="ชื่อน้อง" value="${esc(d.name)}"><button class="btn" data-do="suggest" ${d.naming ? 'disabled' : ''}>${d.naming ? 'กำลังคิด…' : 'ให้ช่วยตั้ง'}</button></div>`;
        const go = () => `<button class="btn berry wide" data-do="adopt" title="เลี้ยงกับ${nm(who.nick)}" ${short ? 'disabled' : ''}>${W.go}${cost ? ` ${cost} เหรียญ` : ''}</button>${short ? `<p class="muted">มี ${app.pet().coins} เหรียญ ต้องใช้ ${cost} คุยในแชทเพื่อเก็บเพิ่ม หรือดูที่ศูนย์พักพิง รับได้ฟรี</p>` : ''}`;
        const kind = () => `<input class="field" data-kind maxlength="80" placeholder="เป็นตัวอะไร เช่น แมวเปอร์เซียสีขาว" aria-label="เป็นตัวอะไร" value="${esc(d.desc || '')}">`;
        // ตัวเลือกน้อง: ชุดสติกเกอร์จัดกลุ่มตามสายพันธุ์ ตามด้วยน้องแบบวาดที่ยังให้เลือก และรูปของฉัน
        const packBtn = (id) => { const k = PACKS[id], g = GROUPS[k.group] || ''; return `<button data-pack="${id}" aria-pressed="${!d.image && d.pack === id}"><span class="ic">${petSVG({ species: k.base, pack: id, stage: 2 }).replace(/<ellipse[^>]*opacity="\.22"\/>/, '')}</span>${esc(k.group === k.base && k.label.startsWith(g) && k.label.length > g.length ? k.label.slice(g.length) : k.label)}${tag({ pack: id })}</button>`; };
        const fan = app.fantasy(), groups = Object.keys(GROUPS).filter(g => fan || !FANTASY.includes(g)).map(g => [g, packsOf(g)]).filter(([, l]) => l.length);
        const fanSw = `<label class="switch fan"><span>สัตว์แฟนตาซี<small>มังกร ยูนิคอร์น นาค และสัตว์ในตำนาน สำหรับโลกที่มีเวทมนตร์</small></span><input type="checkbox" data-fantasy ${fan ? 'checked' : ''}></label>`;
        const picker4 = () => `${groups.map(([g, l]) => `<div class="grp">${GROUPS[g]}</div><div class="species">${l.map(packBtn).join('')}</div>`).join('')}${groups.length ? `<div class="grp">${Object.keys(SPECIES).some(id => !RETIRED.includes(id)) ? 'ตัวอื่น ๆ' : 'ใช้รูปของตัวเอง'}</div>` : ''}<div class="species">${Object.entries(SPECIES).filter(([id]) => !RETIRED.includes(id) && (fan || !FANTASY.includes(id))).map(([id, s]) => `<button data-sp="${id}" aria-pressed="${!d.image && !d.pack && d.species === id}"><span class="ic">${petSVG({ species: id, color: 0, stage: 2 })}</span>${s.label}${tag({ species: id })}</button>`).join('')}<button data-do="upload" aria-pressed="${!!d.image}"><span class="ic ${d.image ? '' : 'paw'}">${d.image ? `<img src="${esc(d.image)}" alt="">` : ICON.paw}</span>${d.cutting ? 'กำลังตัด…' : 'รูปของฉัน'}</button></div>
            ${d.pack && Q.habitOf(d) ? `<p class="muted habit">นิสัยประจำตัวของ${esc(PACKS[d.pack].label)}: <b>${esc(Q.habitOf(d).th)}</b></p>` : ''}
            ${fanSw}
            ${d.image ? kind() : d.pack ? '' : `<div class="swatches" style="margin:2px 0">${SPECIES[d.species].colors.map((c, i) => `<button data-color="${i}" style="--c:${c.base};--d:${c.dark}" aria-label="สีที่ ${i + 1}" aria-pressed="${d.color === i}"></button>`).join('')}</div>`}
            <select class="field" data-trait aria-label="นิสัย">${[['', 'นิสัย: ให้รู้เองตอนอยู่ด้วยกัน'], ...Object.entries(G.TRAITS).map(([k, t]) => [k, `นิสัย: ${t.label}`])].map(([k, l]) => `<option value="${k}" ${(d.trait || '') === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
        /** ตัวที่พบหรือถูกยกให้: เห็นว่าเป็นใคร มาในสภาพไหน แล้วตั้งชื่อ */
        const met = (facts, text) => `<div class="met"><b>${esc(d.image ? d.desc || 'น้องจากรูปของคุณ' : `${kindTh(d)} ${G.STAGES[G.stageOf({ xp: d.xp || 0 })].label}`)}</b><span>${facts.map(x => `<i>${x}</i>`).join('')}</span>${text ? `<p>${esc(text)}</p>` : ''}</div>
            ${d.image ? kind() : ''}${naming()}<div class="two">${go()}</div><div class="two"><button class="btn plain" data-do="upload">${d.cutting ? 'กำลังตัด…' : d.image ? 'เปลี่ยนรูป' : 'ใช้รูปของฉันแทน'}</button>${d.t ? '<button class="btn plain" data-do="let-go">ไม่ใช่ตัวนี้</button>' : ''}</div>`;
        const tr = d?.trait ? G.TRAITS[d.trait].label : '';
        if (way === 'shop') return wrap2(W.label, picker4() + naming() + go());
        if (way === 'born') return wrap2(W.label, `${d.blank ? `<p style="margin:0"><b>${esc(O.headline(d, who))}</b></p>${picker4()}${naming()}${go()}` : met([tr], O.headline(d, who))}<button class="btn plain wide" data-do="give-kid">ให้ไปอยู่กับคนใกล้ ๆ แทน</button>`);
        if (way === 'shelter') {
            if (d) return wrap2(W.label, met([tr, 'ยังไม่ค่อยไว้ใจคน'], d.story.th));
            const taken = app.home().taken || [];
            return wrap2(W.label, `<p class="muted">สามตัวนี้รอบ้านอยู่ พรุ่งนี้จะมีตัวใหม่เข้ามา</p><div class="list">${O.shelterToday(app.home().key, undefined, app.fantasy()).map((a, i) => { const gone = taken.includes(a.sid); return `<button class="row cage" data-cage="${i}" ${gone ? 'disabled' : ''}><span class="ic">${petSVG({ species: a.species, color: a.color, pack: a.pack, stage: 2, mood: a.mood })}</span><span><b>${a.name}</b><small>${kindTh(a)} ${G.STAGES[G.stageOf(a)].label} ${G.TRAITS[a.trait].label}</small><small>${gone ? 'ได้บ้านแล้ว' : a.story.th}</small></span></button>`; }).join('')}</div>`);
        }
        if (way === 'stray') {
            if (d) return wrap2('เจอแล้ว', met([tr, 'หิว', 'มอมแมม', ...(d.sick ? ['ตัวรุม ๆ'] : [])], O.headline(d, who)));
            const left = Math.max(0, O.WALKS - (app.home().walks || 0));
            return wrap2(W.label, `<div class="walk"><p>${walking ? '<span class="dots" role="status" aria-label="กำลังเดินหา"><i></i><i></i><i></i></span>' : missed || `ออกไปเดินเล่นกับ${nm(who.nick)} เผื่อมีใครต้องการความช่วยเหลือ`}</p><button class="btn berry wide" data-do="search" ${walking || !left ? 'disabled' : ''}>${walking ? 'กำลังเดินดู…' : missed ? 'เดินต่ออีกหน่อย' : 'ออกไปเดินดู'}</button><p class="muted">${left ? `วันนี้เดินได้อีก ${left} รอบ` : 'วันนี้เดินครบแล้ว พรุ่งนี้ค่อยออกไปใหม่'}</p></div>`);
        }
        if (!d) {
            const list = [['char', nm(who.nick)], ...Object.entries(O.GIVERS).map(([k, g]) => [k, g[0]])], own = !list.some(([k]) => k === from);
            return wrap2(W.label, `<h3 style="margin:0">ใครยกให้</h3><div class="chips">${list.map(([k, l]) => `<button data-giver="${k}" aria-pressed="${from === k}">${l}</button>`).join('')}</div><input class="field" data-from maxlength="40" placeholder="หรือพิมพ์เอง เช่น คุณยาย" aria-label="คนที่ยกให้" value="${own ? esc(from) : ''}">
                <button class="btn berry wide" data-do="open-gift">เปิดกล่องดู</button><button class="btn plain wide" data-do="pick-gift">เลือกเองว่าเป็นตัวอะไร</button>`);
        }
        if (d.blank) return wrap2(W.label, picker4() + naming() + go());
        return wrap2(W.label, met([tr, ...(d.wear && !d.image ? [`มาพร้อม${WEAR[d.wear].label}`] : [])], O.headline(d, who)));
    }

    function renderBody(keep = false) {
        const pet = cur(), who = app.who(), top = body.scrollTop;
        const old = body.querySelector('.talk input'), typed = old && old.dataset.pet === pet?.name ? old.value : '', hadFocus = old && shadow.activeElement === old;
        const view = win.dataset.view;
        win.dataset.view = guide === 'dex' ? 'all' : !who ? 'none' : ['all', 'index'].includes(guide) ? 'all' : guide === 'style' ? 'style' : guide ? 'guide' : !pet ? 'adopt' : tab === 'care' && !picker ? 'care' : tab === 'look' ? 'look' : tab === 'home' ? home.view() : 'panel';
        scene.hidden = !who || ['all', 'index', 'dex'].includes(guide) || ['camera', 'album', 'phone'].includes(win.dataset.view);
        $('.iconbtn.all').hidden = !who;
        nav.hidden = !who || !pet;
        nav.innerHTML = [['care', 'เลี้ยง', 'paw'], ['home', 'บ้าน', 'home'], ['diary', 'ไดอารี่', 'diary'], ['shop', 'ร้าน', 'shop'], ['look', 'ภาพ', 'look'], ['settings', 'ตั้งค่า', 'gear']].map(([id, l, ic]) => `<button role="tab" data-tab="${id}" aria-selected="${tab === id}">${ICON[ic]}<span>${l}</span>${id === 'home' && pet && home.waiting() ? '<i class="dot"></i>' : ''}</button>`).join('');
        if (guide === 'dex') body.innerHTML = dexHTML();
        else if (guide === 'index') body.innerHTML = indexHTML();
        else if (!who && guide === 'style') body.innerHTML = styleHTML();
        else if (!who && formNow() === 'bar') {
            listed = app.allPets();
            body.innerHTML = `<div class="lobby"><span class="faces">${listed.slice(0, 4).map(a => `<i>${petArt(a.pet, { stage: 2, photoStage: G.stageOf(a.pet), mood: G.status(a.pet).mood })}</i>`).join('') || `<i class="paw">${ICON.paw}</i>`}</span><span><b>เปิดแชทกับตัวละครก่อน</b><small>${listed.length ? `มีน้องรออยู่ ${listed.length} ตัว` : 'แล้วรับน้องมาเลี้ยงด้วยกัน'}</small></span>${listed.length ? '<button class="btn" data-do="grow">ดูน้อง</button>' : ''}</div>`;
        } else if (!who) {
            const cards = allHTML(false);
            body.innerHTML = `<div class="empty"><div class="big">${ICON.paw}</div><b>เปิดแชทกับตัวละครก่อน</b><p class="muted">น้องแต่ละตัวมีคุณกับตัวละครนั้นเป็นคนเลี้ยง</p>${verRow()}</div>${listed.length || app.trash().length ? cards : ''}`;
        } else if (guide === 'style') body.innerHTML = styleHTML();
        else if (guide === 'all') body.innerHTML = allHTML(true);
        else if (!pet) {
            if (way === 'shop') draft ||= blank('shop');
            body.innerHTML = guide ? guideHTML(null) : adoptHTML(who) + (way || adding ? '' : verRow());
        } else if (guide) body.innerHTML = guideHTML(pet);
        else body.innerHTML = { care: careHTML, diary: diaryHTML, shop: shopHTML, look: lookHTML, settings: settingsHTML, home: home.html }[tab](pet, who);
        if (app.error) { nav.hidden = true; body.innerHTML = `<div class="empty"><b>โหลดข้อมูลน้องไม่สำเร็จ</b><p class="muted">${esc(app.error)} ข้อมูลเดิมไม่ถูกแตะต้อง</p><button class="btn berry" data-do="retryload">ลองอีกครั้ง</button>${/เสียหาย/.test(app.error) ? ' <button class="btn plain" data-do="rescue">กู้จากสำรองล่าสุด</button>' : ''}</div>`; }
        body.scrollTop = keep ? top : 0;
        const rcc = body.querySelector('.rc-cost'); if (rcc) { const p = app.who() && AI.memoryPrompt(app.who(), set(), recall.n), go = body.querySelector('[data-do=recall-go]'); if (!p) { rcc.textContent = '0 โทเคน (แชทนี้ยังไม่มีข้อความ)'; go.disabled = true; } else SillyTavern.getContext().getTokenCountAsync(AI.promptText(p)).then(n => { rcc.textContent = `${n.toLocaleString('th-TH')} โทเคน`; }, () => { rcc.textContent = `${Math.round(AI.promptText(p).length / 2.5).toLocaleString('th-TH')} โทเคน`; }); }
        if (body.querySelector('[data-cost]')) app.costs().then(c => { if (c) for (const el of body.querySelectorAll('[data-cost]')) el.textContent = `${c[el.dataset.cost]} โทเคน`; });
        const b = $('.iconbtn.size'), f = formNow(); b.hidden = wanted() !== 'bar' || !!guide || (cur() ? tab !== 'care' : !!app.who()); b.innerHTML = f === 'bar' ? ICON.grow : ICON.shrink; b.title = f === 'bar' ? 'กางเต็ม' : 'ย่อเป็นแถบเล็ก'; b.setAttribute('aria-label', b.title);
        $('.iconbtn.all').hidden ||= f === 'bar';
        if (view !== win.dataset.view || root.dataset.form !== f) place();
        if (pet && tab === 'home' && !guide) home.after(pet, who);
        const now = body.querySelector('.talk input');
        if (now) { now.dataset.pet = pet.name; now.value = typed; if (hadFocus) now.focus({ preventScroll: true }); }
    }
    /** แถวรุ่นกับปุ่มตรวจหารุ่นใหม่ สำหรับหน้าที่ยังไม่มีแท็บตั้งค่า (ยังไม่เปิดแชท หรือยังไม่มีน้อง) */
    const verRow = () => `<div class="ver"><span class="muted">รุ่น ${esc(app.version?.() || '')}</span><button class="btn plain" data-do="whatsnew">ตรวจหารุ่นใหม่</button></div>`;
    function render(keep) { if (open) { renderBody(keep); renderSay(); } refresh(); }

    // ---------- เหตุการณ์ ----------
    const doing = {
        'pick-photo'() { guide = 'pet'; render(); body.querySelector('[data-do=open-file]').focus({ preventScroll: true }); },
        'open-file'() { body.querySelector('input[type=file]').click(); },
        'pick-bg'() { body.querySelector('[data-file=bg]').click(); },
        'make-photo': () => makePhoto(), 'make-bg': () => makeBg(),
        'drop-photo'() { const pet = app.pet(); delete P.album(pet)[stageNow(pet)]?.[look.slot]; if (P.sourceStage(pet, 0) < 0) pet.look = 'draw'; app.changed(); render(true); },
        'drop-bg'() { const pet = app.pet(); pet.placeDraft = pet.bg.place; pet.bg = null; app.changed(); render(true); },
        back() {
            if (guide === 'dex') { guide = dexFrom === 'all' ? 'all' : ''; dexFrom = ''; render(); return; }
            const adopting = !cur() && !guide; if (adopting && way === 'born') { way = ''; draft = null; adding = false; render(); return; } if (guide === 'adopt' && draft?.blank && way === 'gift') { guide = ''; render(); return; }
            if (adopting && draft && ['shelter', 'gift'].includes(way)) draft = null; else if (adopting && way) { way = ''; draft = null; missed = ''; } else if (adopting && adding) { adding = false; draft = null; }
            picker = guide = ''; render();
        },
        search() {
            const h = app.home(), first = !app.pets().length && !h.walks; if (walking || h.walks >= O.WALKS) return;
            walking = true; missed = ''; render(true);
            setTimeout(() => {
                walking = false; if (app.home() !== h) { render(true); return; }
                h.walks++; if (first || Math.random() > .35) h.offer = { ...O.stray(Math.random, app.fantasy()), t: Date.now() }; else missed = O.MISSES[Math.floor(Math.random() * O.MISSES.length)];
                app.save(); render();
            }, 1100);
        },
        'let-go'() { const auto = app.offer()?.auto; app.dropOffer(); draft = null; missed = ''; if (auto) { way = ''; adding = false; } render(); },
        guest() { tab = 'home'; picker = guide = ''; home.go('friends'); render(); },
        /** ลูกเกิดแล้ว ไปตั้งชื่อ */
        meet() { const h = app.house(); if (!T.born(h)) return; if (app.pets().length >= app.MAX_PETS) { flash(`บ้านนี้มีน้องครบ ${app.MAX_PETS} ตัวแล้ว ให้ลูกไปอยู่กับคนใกล้ ๆ ก่อนนะ`); } adding = true; way = 'born'; draft = T.kidOf(h.nest); notice = ''; picker = guide = ''; render(); },
        'give-kid'() { const pet = app.pet(), r = T.giveAway(app.house(), app.pets(), app.who()); draft = null; way = ''; adding = false; if (r) { share(pet, r); render(); flash(r.th); } else render(); },
        'see-offer'() { const o = app.offer(); if (!o) return; adding = !!app.pet(); way = o.way; draft = null; notice = ''; picker = guide = ''; render(); },
        'open-gift'() { const o = body.querySelector('[data-from]'); if (o?.value.trim()) from = o.value.trim(); draft = O.gift(from, Math.random, app.fantasy()); render(); feel('happy', 1500, 'hop'); puff(STAR, 10, 22); },
        'pick-gift'() { const o = body.querySelector('[data-from]'); if (o?.value.trim()) from = o.value.trim(); draft = { ...blank('gift'), from, wear: O.gift(from, Math.random, app.fantasy()).wear }; render(); },
        retry() { const j = failed?.job; if (!j) return; failed = null; jobs.unshift(j); renderSay(); flush(); },
        reroll,
        swap() { app.nextPartner(); render(); },
        phone() { tab = 'home'; picker = guide = ''; home.go('phone'); render(); },
        match() { const pet = app.pet(), no = pet.asleep ? `${pet.name}หลับอยู่ ปลุกก่อนนะ` : pet.sick ? `${pet.name}ไม่ค่อยสบาย ให้พักก่อนนะ` : ''; if (no) { flash(no); return; } tab = 'home'; picker = guide = ''; home.go('match'); render(); },
        care() {
            if (home.away()) { flash(`${app.who().nick}ไปทำงานอยู่`); return; }
            if (!inChat()) { tell('', { kind: 'care', now: true }); refresh(); return; }
            app.tick();
            const pet = app.pet(), who = app.who(), [act, item] = G.neediest(pet), r = G.apply(pet, act, item, { by: 'char', charName: who.nick });
            animate(act, item); S.addEvent(pet, { actor: 'char', act, th: r.verb, en: r.en });
            pet.line = { kind: 'note', text: G.space(r.th) }; if (r.grew) celebrate(pet);
            app.changed(); render(true);
        },
        'clear-pending'() { for (const p of app.pets()) p.pending = []; app.changed(); render(true); },
        add() { adding = true; way = ''; missed = ''; draft = null; notice = ''; fx.innerHTML = ''; picker = guide = ''; render(); },
        game,
        style() { guide = 'style'; render(); },
        whatsnew() { app.checkUpdate(true); },
        'chat-fresh'() { app.startFresh(); tab = 'care'; render(true); },
        'chat-shared'() { app.useShared(); tab = 'care'; render(true); },
        'dock-fit'() { set().dock = 0; app.save(); render(true); place(); },
        grow() { big = true; render(); },
        'tell-now'() { tellInChat(''); },
        retryload() { app.reload(); },
        async rescue() { try { await app.rescue(); } catch (e) { flash(e.message); } },
        'toggle-pins'() { onlyPins = !onlyPins; render(true); },
        recall() { editing = 'recall'; entry = ''; recall = { n: recall?.n || 20, busy: false, err: '' }; render(); },
        async 'recall-go'() {
            const pet = app.pet(), who = app.who(), p = who && AI.memoryPrompt(who, set(), recall.n), r = recall; if (!p || r.busy) return; r.busy = true; r.err = ''; render(true);
            try { for (let i = 0; i < 240 && AI.busyElsewhere(); i++) await new Promise(ok => setTimeout(ok, 500)); const t = await AI.remember(p, set()); if (recall !== r || app.pet() !== pet) return; memo = t; editing = 'new'; } catch (e) { console.error('[Pet Together]', e); r.err = e?.message || String(e); }
            r.busy = false; if (recall === r) { render(true); body.querySelector('[data-edit]')?.focus({ preventScroll: true }); }
        },
        index() { guide = 'index'; picker = ''; adding = false; render(); },
        dex() { dexFrom = guide; guide = 'dex'; picker = ''; adding = false; render(); },
        'new-memo'() { memo = ''; editing = 'new'; entry = ''; render(); body.querySelector('textarea').focus({ preventScroll: true }); },
        'cancel-edit'() { editing = ''; memo = ''; recall = null; render(true); },
        'save-edit'() {
            const pet = app.pet(), v = body.querySelector('[data-edit]').value.trim(); if (!v) return;
            if (editing === 'new') G.log(pet, 'memo', v); else { const d = pet.diary.find(x => x.id === editing); if (d) d.text = v; }
            editing = ''; memo = ''; recall = null; app.changed(); render(true);
        },
        pin() { const pet = app.pet(), d = pet.diary.find(x => x.id === entry); if (!d) return; if (d.pin) delete d.pin; else d.pin = true; G.trimDiary(pet); app.changed(); render(true); },
        edit() { editing = entry; render(true); body.querySelector('textarea')?.focus({ preventScroll: true }); },
        erase() { const pet = app.pet(); pet.diary = pet.diary.filter(x => x.id !== entry); entry = ''; app.changed(); render(true); },
        async export() {
            try { const b = await app.exportFile(), a = document.createElement('a'), d = new Date(); a.href = URL.createObjectURL(b); a.download = `pet-together-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`; shadow.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30e3); parcelNote('ส่งออกแล้ว ไฟล์อยู่ในโฟลเดอร์ดาวน์โหลด'); }
            catch (e) { parcelNote(e.message); }
        },
        import() { body.querySelector('[data-file=import]').click(); },
        async 'list-backups'() { backups = []; parcelNote('กำลังหาสำรอง…'); backups = await app.backups(); parcelNote(backups.length ? '' : 'ยังไม่มีสำรองอัตโนมัติ ระบบจะเก็บให้วันละครั้ง'); },
        async 'import-go'() { const p = parcel; parcel = null; parcelNote('กำลังนำเข้า…'); try { await app.commitImport(p); backups = null; parcelNote(`นำเข้าแล้ว ${p.pets.length} ตัว`); refresh(); } catch (e) { parcelNote(e.message); } },
        'import-no'() { parcel = null; parcelNote(''); },
        rename() { const pet = app.pet(), v = body.querySelector('[data-name]').value.trim(); if (!v || v === pet.name) return; G.log(pet, 'event', `${pet.name}เปลี่ยนชื่อเป็น ${v}`); pet.name = v; app.changed(); render(true); },
        'ask-leave'() { confirmLeave = true; render(true); body.scrollTop = 1e5; },
        stay() { confirmLeave = false; render(true); },
        leave() { confirmLeave = false; app.releasePet(); tab = 'care'; draft = null; way = ''; failed = null; render(); },
        upload() { guide = 'adopt'; render(); body.querySelector('[data-do=open-file]').focus({ preventScroll: true }); },
        async suggest() {
            const d = draft, who = app.who(true); d.naming = true; render(true);
            try { const n = await AI.suggestName(d, who, set()); d.name = n || d.name; if (n) flash(`${who.nick}อยากให้ชื่อ ${n}`); } catch (e) { console.error('[Pet Together]', e); flash(e?.message || String(e)); }
            d.naming = false; if (draft === d) render(true);
        },
        async adopt() {
            if (draft.saving || draft.cutting) return;
            const name = draft.name.trim(); if (app.pets().some(p => p.name === name)) { flash(`มี${name}อยู่แล้ว ตั้งชื่ออื่นนะ จะได้เรียกไม่สับสน`); return; }
            if (app.pets().length >= app.MAX_PETS) { flash(`บ้านนี้มีน้องครบ ${app.MAX_PETS} ตัวแล้ว`); return; }
            if (!name) { flash('ตั้งชื่อน้องก่อนนะ'); body.querySelector('[data-draft]').focus(); return; }
            const who = app.who();
            if (draft.image) { const d = draft; d.saving = true; try { d.image = await app.saveImage(d.image, 'pet-normal'); } catch (e) { d.saving = false; flash(e.message); return; } if (draft !== d) return; }
            const cost = way === 'shop' && app.pets().length ? O.priceOf(draft) : 0; if (cost > (app.pet()?.coins || 0)) { flash('เหรียญไม่พอ คุยในแชทเพื่อเก็บเหรียญเพิ่ม'); return; }
            if (cost) app.pet().coins -= cost;
            const { pet, chat, now } = O.build(draft, name, who); G.dailyGift(pet);
            if (!draft.image && isPack(draft)) pet.pack = draft.pack; // น้องชุดสติกเกอร์
            const nest = app.house(); if (draft.nid && nest?.nest?.id === draft.nid) nest.nest = null;
            const h = app.home(); if (draft.sid) h.taken = [...(h.taken || []), draft.sid]; if (h.offer && draft.t === h.offer.t) delete h.offer; app.save();
            way = ''; missed = '';
            draft = null; adding = false; tab = 'care'; app.adopt(pet); render(); feel('happy', 2200, 'hop'); puff(HEART, 9, 22);
            if (inChat()) { S.addEvent(pet, { actor: '', th: chat, en: now }); app.changed(); render(); }
            else if (set().together) tell(`${now}. This is ${who.char}'s first moment with it.`);
        },
    };
    shadow.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b || b.disabled) return;
        const d = b.dataset, pet = app.pet();
        if (b.classList.contains('close')) return toggle(false);
        if (b.classList.contains('chat')) { adding = false; doing.phone(); return; }
        if (b.classList.contains('all')) { guide = guide === 'all' ? '' : 'all'; picker = ''; adding = false; render(); return; }
        if (b.classList.contains('style')) { guide = guide === 'style' ? '' : 'style'; picker = ''; adding = false; render(); return; }
        if (b.classList.contains('size')) { big = !big; picker = ''; render(); return; }
        if (d.skin) { set().skin = d.skin; app.save(); paint(); render(true); return; }
        if (d.formSet) { set().form[narrow() ? 'narrow' : 'wide'] = d.formSet; big = false; app.save(); if (d.formSet === 'bar' && (app.pet() || !app.who())) { guide = ''; tab = 'care'; adding = false; } render(true); place(); return; }
        if ('h' in d) { if (d.h && app.pet()) home.act(d.h, d.v); return; }
        if (d.recall) { recall.n = Number(d.recall); render(true); return; }
        if (d.jump) { const [t, p] = d.jump.split(':'); if (!app.pet()) { flash('เปิดแชทแล้วรับน้องมาเลี้ยงก่อน เรื่องนี้ถึงจะเปิดได้'); return; } guide = picker = ''; adding = false; tab = t; if (t === 'home') home.go(p || ''); render(); if (t === 'look') loadBgs(); return; }
        if (d.send) { set().send = d.send; app.save(); app.changed(); render(true); return; }
        if (d.look) { set().mini_look = d.look; app.save(); refresh(); render(true); return; }
        if (d.launch) { set().launch = d.launch; app.save(); mini.dataset.k = ''; paint(); refresh(); place(); render(true); return; }
        if (d.way) { way = d.way; draft = null; missed = ''; notice = ''; render(); return; }
        if (d.cage) { draft = { ...O.shelterToday(app.home().key, undefined, app.fantasy())[d.cage] }; render(); return; }
        if (d.giver) { from = d.giver; render(true); return; }
        if (d.sideSet) { set().side = d.sideSet; app.save(); render(true); place(); return; }
        if (d.gfx) { set().gfx = ['auto', 'full', 'lite'].includes(d.gfx) ? d.gfx : 'auto'; app.save(); paint(); render(true); return; }
        if (b === petEl) return doAct('stroke');
        if (d.tab) { if (d.tab === 'home') home.go(''); tab = d.tab; picker = guide = entry = editing = ''; adding = false; parcel = null; note = ''; confirmLeave = false; look.msg = ''; look.stage = null; look.slot = 'normal'; render(); if (tab === 'look') loadBgs(); nav.querySelector(`[data-tab=${tab}]`).focus({ preventScroll: true }); return; }
        if (d.mate) { app.activate(d.mate); home.reset(); picker = ''; notice = ''; artKey = ''; render(); feel('happy', 1200, 'hop'); return; }
        if (d.move) { app.movePet(d.move); draft = null; render(); return; }
        if (d.takein) { app.takeIn(d.takein); guide = ''; adding = false; tab = 'care'; home.reset(); render(); feel('happy', 1800, 'hop'); return; }
        if (d.back) { app.restore(d.back); render(true); return; }
        if (d.entry) { entry = entry === d.entry ? '' : d.entry; editing = ''; render(true); return; }
        if (d.backup) { note = ''; try { parcel = app.readImport(backups[d.backup].text); } catch (x) { note = x.message; } parcelNote(note); return; }
        if (d.ev && pet) { const o = E.answer(pet, d.ev, app.who()); if (o) { if (inChat()) S.addEvent(pet, o); pet.line = { kind: 'note', text: o.th }; feel('happy', 1500, 'hop'); puff(HEART, 4, 20); } app.changed(); render(true); return; }
        if (d.nurse && pet) { nurse(d.nurse); return; }
        if (d.stage) { look.stage = Number(d.stage); look.msg = ''; render(true); return; }
        if (d.slot) { look.slot = d.slot; look.msg = ''; render(true); return; }
        if (d.bg && pet) { const b = look.bgs[d.bg]; pet.bg = { url: b.url, place: P.placeFromFile(b.file) }; pet.placeDraft = undefined; app.changed(); render(true); return; }
        if (d.act) { if (d.act === 'feed' || d.act === 'play') { picker = d.act; render(); body.querySelector('button').focus({ preventScroll: true }); } else doAct(d.act); return; }
        if (d.feed) return doAct('feed', d.feed);
        if (d.play) return doAct('play', d.play);
        if (d.do) return void doing[d.do]?.();
        if (d.goto) { const a = listed[d.goto]; if (a.here) { app.activate(a.id); guide = ''; adding = false; tab = 'care'; render(); } else app.openPet(a); return; }
        if (d.sp) { draft.species = d.sp; draft.pack = ''; draft.color = 0; draft.image = ''; render(true); return; }
        if (d.pack && Object.hasOwn(PACKS, d.pack)) { draft.pack = d.pack; draft.species = PACKS[d.pack].base; draft.color = 0; draft.image = ''; render(true); return; }
        if (d.color) { draft.color = Number(d.color); render(true); return; }
        if (d.tint !== undefined && pet) { // เปลี่ยนสีของชิ้นที่มีอยู่ ไม่เสียเหรียญ
            const [id, key] = String(d.tint).split(':'); if (!Object.hasOwn(WEAR, id) || !pet.owned.includes(id)) return;
            if (!pet.tint || typeof pet.tint !== 'object') pet.tint = {}; if (Object.hasOwn(TINTS, key)) pet.tint[id] = key; else delete pet.tint[id];
            app.changed(); render(true); return;
        }
        if (d.wear && pet) {
            const w = WEAR[d.wear];
            if (!pet.owned.includes(d.wear)) { if (w.from || w.price > pet.coins) return; pet.coins -= w.price; pet.owned.push(d.wear); pet.wear[w.slot] = d.wear; G.log(pet, 'event', `ได้${w.label}ใหม่`); feel('happy', 1500, 'hop'); }
            else pet.wear[w.slot] = pet.wear[w.slot] === d.wear ? '' : d.wear;
            app.changed(); render(true); return;
        }
        if (d.room && pet) {
            const r = ROOMS[d.room];
            if (!pet.rooms.includes(d.room)) { if (r.price > pet.coins) return; pet.coins -= r.price; pet.rooms.push(d.room); G.log(pet, 'event', `ย้ายไป${r.label}ครั้งแรก`); }
            pet.room = d.room; pet.bg = null; app.changed(); render(true);
        }
    });
    shadow.addEventListener('submit', (e) => {
        e.preventDefault();
        if (inChat()) { const box = e.target.elements.t, v = box.value.trim(); box.value = ''; tellInChat(v).then((ok) => { const now = body.querySelector('.talk input'); if (!ok && now) now.value = v; }); return; }
        const inp = e.target.elements.t, text = inp.value.trim(), pet = app.pet(), who = app.who();
        if (!text || !pet || running?.pet === pet || jobs.some(j => j.pet === pet)) return;
        inp.value = ''; G.log(pet, 'say', text, who.user); pet.lastCare = Date.now();
        tell(`${who.user} says to ${who.char}: "${text}"`, { now: true }); app.changed(); refresh();
    });
    shadow.addEventListener('input', (e) => {
        const t = e.target;
        if (t.dataset.hin) { home.input(t); return; }
        if (t.dataset.hface) { home.face(t); return; }
        if ('draft' in t.dataset) draft.name = t.value;
        if ('kind' in t.dataset) draft.desc = t.value;
        if ('trait' in t.dataset) draft.trait = t.value;
        if (t.dataset.pet) setLook(t);
        if (t.type === 'range') { const o = t.closest('label').querySelector('output'); if (o) o.textContent = t.value; }
        if (t.type === 'color') { (set().mine ||= {})[t.dataset.mine] = t.value; paint(); }
        if (t.dataset.set === 'mini_size') { set().mini_size = Number(t.value); paint(); }
    });
    shadow.addEventListener('change', async (e) => {
        const t = e.target, k = t.dataset.set; if (t.dataset.hset) { home.toggle(t); return; }
        if ('fantasy' in t.dataset) { app.setFantasy(t.checked); if (!t.checked && draft && isFantasy(draft)) { draft.pack = pickPack('cat'); draft.species = 'cat'; draft.color = 0; } render(true); return; }
        if (t.dataset.hface || t.dataset.hin) { home.done(t); return; }
        if (t.dataset.mine) { (set().mine ||= {})[t.dataset.mine] = t.type === 'checkbox' ? t.checked : t.value; app.save(); paint(); if (t.type !== 'color') render(true); else { const th = body.querySelector('[data-skin=mine] .thumb'); if (th) th.style.cssText = K.styleOf(K.skinOf('mine', set().mine)); } return; }
        if ('nick' in t.dataset) { app.setNick(t.value.trim()); render(true); return; }
        if (t.dataset.pet) { setLook(t); app.changed(); if (t.dataset.pet === 'look') render(true); return; }
        if (t.type === 'file') {
            const file = t.files[0]; t.value = ''; if (!file) return;
            if (t.dataset.hfile) { home.file(t.dataset.hfile, file); return; }
            if (t.dataset.file === 'import') { note = ''; try { parcel = app.readImport(await file.text()); } catch (x) { note = x.message; } parcelNote(note); return; }
            guide = '';
            if (t.dataset.file === 'bg') return void uploadBg(file);
            if (t.dataset.file === 'pet') { const slot = look.slot, stage = stageNow(app.pet()); return void lookJob((pet, say2) => putPhoto(pet, stage, slot, file, say2)); }
            const d = draft; d.cutting = true; render(true);
            try { const r = await cutout(file, { remove: set().cut }); d.image = r.url; if (set().cut && !r.cut) flash('แยกตัวน้องออกจากฉากหลังไม่ได้ เลยใช้รูปเต็ม'); }
            catch (err) { console.error('[Pet Together]', err); flash(friendly(err)); }
            d.cutting = false; if (draft === d) render(true);
            return;
        }
        if (!k) return;
        set()[k] = t.type === 'checkbox' ? t.checked : t.type === 'range' ? Number(t.value) : t.type === 'number' ? G.clamp(Number(t.value) || 1000, 100, 16000) : t.value;
        app.save(); app.changed();
        if (k === 'zoom') place();
        if (k === 'mini_size') { paint(); place(); render(true); }
        if (k === 'scope') { tab = app.pet() ? tab : 'care'; render(true); }
        if (k === 'profile' || k === 'reply') render(true);
        refresh();
    });
    function setLook(t) {
        const pet = app.pet(), k = t.dataset.pet; if (!pet) return;
        if (k === 'look') pet.look = t.checked ? 'photo' : 'draw';
        else if (k === 'place') { if (pet.bg) pet.bg.place = t.value; else pet.placeDraft = t.value; }
        else pet[k] = t.type === 'range' ? Number(t.value) : t.value;
        refresh();
    }
    win.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (win.querySelector('.game')) win.querySelector('.game').cancel(); else if (editing) doing['cancel-edit'](); else if (picker || guide || adding) doing.back(); else if (tab === 'home' && home.esc()) { /* ย้อนหนึ่งหน้า */ } else toggle(false); } });

    function toggle(v = !open) {
        open = v; big = false; if (open && wanted() === 'bar') tab = 'care'; paint(); show(wrap, open, true); if (open) show($('.tip'), false); picker = guide = entry = editing = ''; adding = false; parcel = null; note = ''; confirmLeave = false;
        if (open) {
            const left = app.arrive();
            app.sync().then(() => app.tick());
            app.tick();
            if (tab === 'look') loadBgs();
            const pet = app.pet();
            if (pet) { const g = G.dailyGift(pet); if (g) { app.changed(); flash(`ของขวัญประจำวัน ได้ ${g} เหรียญ`); } }
            if (left) flash(`${app.who().nick}แปะโน้ตไว้ที่ตู้เย็น`);
            render(); place(); win.focus({ preventScroll: true });
        } else refresh();
    }

    let waiting = null; // การ์ดแจ้งรุ่นใหม่ที่รอให้ตอบคำถามเรื่องพาน้องมาก่อน
    const api = {
        toggle, refresh, isOpen: () => open,
        /** ผลจากการดูแลน้องที่พิมพ์ในแชท */
        fromChat(acts, text, grew) {
            const pet = app.pet();
            if (open) { acts.forEach((a, i) => setTimeout(() => animate(a.act, a.item), i * 900)); if (tab === 'care') renderBody(true); flash(text); } else bubble(text);
            if (grew) celebrate(grew);
            refresh();
        },
        /** คำสั่ง /pet ที่มีข้อความต่อท้าย */
        command(kind, value) {
            const pet = app.pet();
            if (!pet) { toastr.info('ยังไม่มีน้องในแชทนี้ พิมพ์ /pet เพื่อรับมาเลี้ยง'); return; }
            if (kind === 'tell') { tellInChat(value); return; }
            if (kind === 'game') { game(); return; }
            if (kind === 'nurse') { nurse(value); return; }
            if (kind === 'care') { doing.care(); if (!open) bubble(pet.line?.text || ''); return; }
            if (kind === 'status') { const s = pet.stats; bubble(`${pet.name} ${G.status(pet).th} อิ่ม ${Math.round(s.food)} สนุก ${Math.round(s.fun)} สะอาด ${Math.round(s.clean)} พลัง ${Math.round(s.energy)}`); return; }
            for (const a of value) doAct(a.act, a.item);
            if (!open && !notice && pet.line?.kind === 'note') bubble(pet.line.text);
        },
        /** เปิดหน้าต่าง ๆ ของบ้านจากคำสั่ง /pet */
        openHome(p) { if (!app.pet()) { toastr.info('รับน้องมาเลี้ยงก่อน พิมพ์ /pet'); return; } if (!open) toggle(true); guide = picker = ''; adding = false; tab = 'home'; home.go(p); render(); place(); },
        routine(k) { if (!app.pet()) { toastr.info('รับน้องมาเลี้ยงก่อน พิมพ์ /pet'); return; } const t = home.routine(k); if (open) render(true); if (t) flash(t); else flash('วันนี้ทำแล้ว พรุ่งนี้เจอกันใหม่'); },
        /** เปิดหน้ารับน้องจากคำสั่ง /pet */
        adoptFrom(w) {
            if (!app.who()) { toastr.info('เปิดแชทกับตัวละครก่อน'); return; }
            if (app.pets().length >= app.MAX_PETS) { toastr.info(`บ้านนี้มีน้องครบ ${app.MAX_PETS} ตัวแล้ว`); return; }
            if (!open) toggle(true); adding = !!app.pet(); way = w; draft = null; missed = ''; render();
        },
        /** เปิดหน้าสารบัญ หรือหน้าเก็บความทรงจำจากแชท */
        index() { if (!open) toggle(true); doing.index(); place(); },
        recall() { if (!app.pet()) { toastr.info('รับน้องมาเลี้ยงก่อน พิมพ์ /pet'); return; } if (!open) toggle(true); guide = picker = ''; adding = false; tab = 'diary'; doing.recall(); place(); },
        /** เรื่องที่เพิ่งเกิดในบ้าน */
        said(t) { if (open) flash(t); else bubble(t); },
        offered(o) { bubble(O.headline(o, app.who())); if (open && tab === 'care' && !picker && !guide && !adding) render(true); },
        note(text) { const pet = app.pet(); if (pet) { pet.line = { kind: 'note', text }; renderSay(); } },
        /** สลับแชทหรือตัวละคร */
        switched() { picker = guide = entry = editing = ''; adding = false; parcel = null; note = ''; confirmLeave = false; notice = ''; draft = null; way = ''; missed = ''; from = 'char'; home.reset(); look.msg = ''; look.slot = 'normal'; look.stage = null; fx.innerHTML = ''; moodUntil = 0; if (!app.pet()) tab = 'care'; render(); },
        redraw() { render(true); },
        /** อีกเครื่องแก้ข้อมูลมา: วาดใหม่ แต่ไม่ขัดตอนกำลังพิมพ์หรือเล่นเกม */
        remote() { const a = shadow.activeElement; if (win.querySelector('.game') || (open && a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !a.closest('.talk'))) refresh(); else render(true); },
        /** มีรุ่นใหม่: น้องเด้งมาบอกกลางจอ */
        /** remote = รุ่นใหม่อยู่บนต้นทาง (GitHub) ต้องดาวน์โหลดก่อน */
        /** ถามตอนเริ่มแชทใหม่: พาน้องมาด้วย หรือเริ่มใหม่ คืน false ถ้ามีการ์ดอื่นเปิดอยู่ */
        askNewChat({ pets, nick, onBring, onFresh }) {
            const box = $('.news'); if (!box.hidden) return false;
            const one = pets.length === 1, pet = pets[0], who2 = one ? nm(pet.name) : `น้องทั้ง ${pets.length} ตัว`;
            box.dataset.kind = 'ask';
            box.innerHTML = `<div class="card"><span class="who2">${sticker(pet)}</span><h2>แชทใหม่กับ${esc(nick)}<br>พา${who2}มาด้วยไหม</h2><ul><li><b>พามาด้วย</b> เลี้ยงต่อจากเดิม บ้าน เหรียญ และความทรงจำตามมาครบ</li><li><b>เริ่มใหม่</b> แชทนี้ยังไม่มีน้อง รับตัวใหม่ได้ ${one ? nm(pet.name) : 'น้อง ๆ'}ยังอยู่กับแชทเดิม</li></ul><button class="btn berry wide" data-news="bring">พา${who2}มาด้วย</button><button class="btn plain wide" data-news="fresh">เริ่มใหม่ในแชทนี้</button><p class="muted">ถามครั้งเดียวต่อแชท เปลี่ยนใจได้ที่แท็บตั้งค่า</p></div>`;
            const done = (fn) => { delete box.dataset.kind; show(box, false); try { fn?.(); } catch (e) { console.error('[Pet Together]', e); } const w = waiting; waiting = null; if (w) api.announce(w); };
            try { show(box, true, true); } catch { delete box.dataset.kind; return false; }
            try { trim(box.querySelector('.who2 svg')); } catch { /* ไม่ตัดขอบก็ยังดูได้ */ }
            try { box.querySelector('[data-news]').focus({ preventScroll: true }); } catch { /* ไม่โฟกัสก็กดได้ */ }
            box.onclick = (e) => { const b = e.target.closest('[data-news]'); if (!b && e.target !== box) return; done(b?.dataset.news === 'fresh' ? onFresh : onBring); }; // แตะนอกการ์ด = พามาด้วย เหมือนที่เป็นอยู่
            box.onkeydown = (e) => { if (e.key === 'Escape') done(onBring); };
            return true;
        },
        /** ปิดคำถามที่ค้างอยู่โดยไม่ถือว่าตอบ (เปลี่ยนแชทไปแล้ว) */
        unask() { const box = $('.news'); if (box.dataset.kind !== 'ask') return; delete box.dataset.kind; show(box, false); const w = waiting; waiting = null; if (w) api.announce(w); },
        /** เปิดหน้าต่างที่หน้ารับน้อง */
        openAdopt() { tab = 'care'; toggle(true); render(true); },
        announce({ version, news = [], onGo = null, remote = false }) {
            if ($('.news').dataset.kind === 'ask' && !$('.news').hidden) { waiting = { version, news, onGo, remote }; return; } // กำลังถามเรื่องพาน้องมาอยู่ รอให้ตอบก่อน
            const box = $('.news'), pet = app.pet() || app.allPets()[0]?.pet || null, name = pet ? pet.name : '', go = remote ? 'อัปเดตเลย' : 'โหลดรุ่นใหม่เลย';
            box.innerHTML = `<div class="card"><span class="who2">${sticker(pet)}</span><h2>${name ? `${nm(name)}คาบของใหม่มาให้` : onGo ? 'มีของใหม่มาแล้ว' : 'ของใหม่ในรุ่นนี้'}</h2><p class="ver">${version ? `เลี้ยงน้องด้วยกัน รุ่น ${esc(version)}` : 'เลี้ยงน้องด้วยกัน มีรุ่นใหม่'}</p>${news.length ? `<ul>${news.slice(0, 5).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${onGo ? `<button class="btn berry wide" data-news="go">${go}</button><button class="btn plain wide" data-news="later">ไว้ทีหลัง</button><p class="muted">${remote ? 'จะดาวน์โหลดรุ่นใหม่จาก GitHub แล้วโหลดหน้าเว็บใหม่หนึ่งครั้ง' : 'หน้าเว็บจะโหลดใหม่หนึ่งครั้ง'} ข้อความที่พิมพ์ค้างไว้จะใส่คืนให้</p>` : '<button class="btn berry wide" data-news="ok">น่ารัก ขอบใจนะ</button>'}</div>`;
            // แสดงก่อน แล้วค่อยตัดขอบรูป: บางเบราว์เซอร์ (Firefox) วัดรูปที่ยังไม่แสดงแล้วล้ม ซึ่งเคยทำให้การ์ดไม่ขึ้นเลย
            const go2 = () => Promise.resolve().then(onGo);
            const plain = (why) => { // ทางสำรอง: การ์ดขึ้นไม่ได้บนเครื่องนี้ ใช้แถบแจ้งของ SillyTavern แทน
                if (why) console.warn('[Pet Together] การ์ดแจ้งรุ่นใหม่ขึ้นไม่ได้ ใช้แถบแจ้งแทน', why);
                try { show(box, false); } catch { /* ปิดไม่ได้ก็ไม่เป็นไร */ }
                toastr.info(`${news[0] ? `${news[0]} ` : ''}${onGo ? `แตะที่นี่เพื่อ${remote ? 'อัปเดต' : 'โหลดรุ่นใหม่'}` : ''}`, `เลี้ยงน้องด้วยกัน${version ? ` รุ่น ${version}` : ' มีรุ่นใหม่'}`, { timeOut: onGo ? 0 : 9000, extendedTimeOut: onGo ? 0 : 3000, escapeHtml: true, closeButton: true, onclick: onGo ? () => go2().catch((er) => toastr.error(er?.message || 'อัปเดตไม่สำเร็จ')) : undefined });
            };
            try { show(box, true, true); } catch (e) { plain(e); return; }
            try { trim(box.querySelector('.who2 svg')); } catch { /* ไม่ตัดขอบก็ยังดูได้ */ }
            try { box.querySelector('[data-news]').focus({ preventScroll: true }); } catch { /* ไม่โฟกัสก็กดได้ */ }
            box.onclick = (e) => { const b = e.target.closest('[data-news]'); if (!b && e.target !== box) return; if (b?.dataset.news === 'go') { b.disabled = true; b.textContent = remote ? 'กำลังอัปเดต…' : 'กำลังโหลด…'; go2().catch((er) => { b.disabled = false; b.textContent = go; toastr.error(er?.message || 'อัปเดตไม่สำเร็จ'); }); } else show(box, false); };
            // ตรวจว่าการ์ดอยู่ในจอจริง ถ้าไม่เห็นหรือหลุดจอ ใช้แถบแจ้งแทน
            setTimeout(() => { const c = box.querySelector('.card'), r = c?.getBoundingClientRect(), vis = c && getComputedStyle(box).display !== 'none' && r.width > 40 && r.height > 40 && r.right > 20 && r.left < innerWidth - 20 && r.bottom > 20 && r.top < innerHeight - 20; if (!box.hidden && !vis) plain(r ? `rect ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)} in ${innerWidth}x${innerHeight}` : 'no card'); }, 700);
            box.onkeydown = (e) => { if (e.key === 'Escape') show(box, false); };
        },
        trouble(text) { flash(text); }, say: () => { if (open) renderSay(); },
    };
    return api;
}
