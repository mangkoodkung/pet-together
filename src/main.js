// เลี้ยงน้องด้วยกัน (Pet Together) ส่วนขยายสำหรับ SillyTavern
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const { createUI } = await import(`./ui.js${V}`);
const G = await import(`./game.js${V}`);
const { injection, describePet, SEND } = await import(`./ai.js${V}`);
const { scenePrompt, quoteFrom } = await import(`./story.js${V}`);
const { createStore } = await import(`./store.js${V}`);
const { exportAll, readImport, restoreImages } = await import(`./backup.js${V}`);
const { record, revert } = await import(`./trail.js${V}`);
const E = await import(`./events.js${V}`);
const O = await import(`./origin.js${V}`);
const H = await import(`./home.js${V}`);
const T2 = await import(`./together.js${V}`);
const Season = await import(`./season.js${V}`);
const { detect, detectReply, actorOf, mentions } = await import(`./detect.js${V}`);
const { convert } = await import(`./polaroid.js${V}`);
const { autoNick, renameIn } = await import(`./names.js${V}`);
const { away: atWork, textsFrom, fromChat: phoneFromChat } = await import(`./work.js${V}`);
const { SPECIES, favOf, isFantasy, isPack, packFor, PACKS, artOpts } = await import(`./pet-art.js${V}`);
const { roomOpts } = await import(`./rooms.js${V}`);

const KEY = 'pet_together';
const COINS_PER_MESSAGE = 6;
const BASE = new URL('..', import.meta.url).href;
const ctx = () => SillyTavern.getContext();

const DEFAULTS = {
    reply: 'chat', together: true, lang: 'auto', profile: '', maxTokens: 1000, context: 6, note: '',
    send: 'mid', season: 'auto', invites: true, askNew: true, habitat: true, paintWear: true, paintRoom: true, bday: '', depth: 4, helper: true, crowd: true, everyone: false, launch: 'input', scope: 'char', zoom: 100, gfx: 'auto', cut: true, light: true, photo_light: false, homes: {}, ai_img: false, detect: true, read_reply: true, events: true, nicks: {},
    skin: 'felt', mine: {}, form: { wide: 'float', narrow: 'sheet' }, side: 'right', dock: 0, sheet: 70, mini_size: 64, mini_look: '',
    win: null, bar: null, win_n: null, bar_n: null, mini: null, partner: {}, pets: {},
};
const all = ctx().extensionSettings;
const before = all[KEY];
const settings = all[KEY] = Object.assign(structuredClone(DEFAULTS), all[KEY]);
artOpts.habitat = () => settings.habitat !== false; artOpts.paintWear = () => settings.paintWear !== false; roomOpts.paint = () => settings.paintRoom !== false; // ที่อยู่ตามชนิด เปิดปิดได้ในตั้งค่า

settings.form = { ...DEFAULTS.form, ...settings.form };
// ผู้ใช้เดิมเห็นปุ่มแบบที่เคยใช้ ผู้ใช้ใหม่เริ่มที่ปุ่มข้างช่องพิมพ์
if (before && !before.launch) settings.launch = before.mini_on === false ? 'off' : 'float';
delete settings.mini_on;
// รุ่นก่อนมีสวิตช์สองอัน รวมเป็นตัวเลือกเดียว ผู้ใช้เดิมได้แบบที่ใช้อยู่
if (before && !before.send) settings.send = before.inject === false ? 'off' : before.brief ? 'brief' : 'full';
if (!SEND[settings.send]) settings.send = 'mid'; delete settings.inject; delete settings.brief;
if (!settings.mini_look) { settings.mini_look = 'sticker'; if (settings.mini_size === 72) settings.mini_size = 64; } // ปุ่มแบบใหม่ไม่มีวงรอบ ขนาดเดิมจึงใหญ่เกินไป

const local = (path) => (/^(https?:|data:|\/)/.test(path) ? path : `/${path}`);

let ui, nextScene = null, nextMedia = null;

// ---------- ข้อมูลน้อง: เก็บแยกจากการตั้งค่าของ SillyTavern ----------
const store = createStore({ headers: () => ctx().getRequestHeaders(), onRemote: () => { updateInjection(); ui?.remote(); }, onError: (e) => { console.error('[Pet Together]', e); ui?.trouble(`${e.message} จะลองใหม่ให้เอง`); } });
const data = store.data, copy = (x) => JSON.parse(JSON.stringify(x));
let loadError = '';

/** น้องจากรุ่นก่อนอยู่ในการตั้งค่า ย้ายมาครั้งเดียว สำรองไว้ก่อนเสมอ */
async function migrate() {
    const old = settings.pets || {}, fresh = Object.keys(old).filter(k => !data.pets[k] && !data.migrated.includes(k));
    if (fresh.length) {
        await store.write({ format: 'pet-together', at: Date.now(), pets: Object.fromEntries(Object.entries(old).map(([k, p]) => [k, { ...p, id: k, owner: k }])) }, 'pet-together-before-1.7.json');
        for (const k of fresh) {
            const p = copy(old[k]); p.id = p.owner = k;
            p.diary = (p.diary || []).map((d, i) => ({ id: d.id || `${d.t.toString(36)}-${i}`, ...d, ...(d.kind === 'grow' ? { pin: true } : {}) }));
            data.pets[k] = p; data.migrated.push(k);
        }
        store.save(); await store.sync();
        if (store.dirty) return; // ยังเขียนไม่สำเร็จ เก็บของเดิมไว้ก่อน
    }
    if (Object.keys(old).length) { settings.pets = {}; app.save(); }
}
async function dailyBackup() {
    const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (data.backupDay === day || !Object.keys(data.pets).length) return;
    await store.write({ format: 'pet-together', at: Date.now(), pets: data.pets, homes: data.homes }, `pet-together-backup-${d.getDay()}.json`);
    data.backupDay = day; store.save();
}
async function boot() {
    try { await store.load(); await migrate(); modernize(); loadError = ''; dailyBackup().catch(e => console.warn('[Pet Together] สำรองประจำวันไม่สำเร็จ', e)); }
    catch (e) { console.error('[Pet Together]', e); loadError = e.message || String(e); }
}

/** ชื่อเรียกตัวละคร: ที่ผู้เล่นตั้งเองก่อน ไม่มีก็ดูจากที่เรียกกันในแชท */
const nickCache = new Map();
function nickFor(ch, live = true) {
    const set = settings.nicks[ch.avatar]; if (set) return set;
    const chat = live ? ctx().chat || [] : [], k = `${ch.avatar}|${ch.name}|${live ? chatName() : ''}|${Math.min(8, chat.length >> 2)}`;
    if (!nickCache.has(k)) nickCache.set(k, autoNick(ch.name, { chat, card: `${ch.description || ''}\n${ch.data?.creator_notes || ''}` }));
    return nickCache.get(k);
}
/** คนที่เลี้ยงน้องกับเราในแชทที่เปิดอยู่ (full = ดึงการ์ดตัวละครมาด้วย) */
function who(full = false) {
    const c = ctx();
    let chid = c.characterId, members = null;
    if (c.groupId) {
        const g = c.groups.find(x => x.id === c.groupId);
        members = (g?.members || []).filter(a => c.characters.some(x => x.avatar === a));
        const avatar = members.includes(settings.partner[c.groupId]) ? settings.partner[c.groupId] : members[0];
        chid = c.characters.findIndex(x => x.avatar === avatar);
    }
    const ch = chid === undefined || chid === null ? null : c.characters[chid];
    if (!ch) return null;
    const out = { user: c.name1, char: ch.name, file: ch.avatar, nick: nickFor(ch), nickSet: !!settings.nicks[ch.avatar], avatar: ch.avatar && ch.avatar !== 'none' ? c.getThumbnailUrl('avatar', ch.avatar) : '', members };
    if (full) { try { out.fields = c.getCharacterCardFields({ chid: Number(chid) }); } catch { out.fields = { description: ch.description, personality: ch.personality, scenario: ch.scenario }; } }
    return out;
}
/** เจ้าของน้องของแชทที่เปิดอยู่: ผูกกับแชทนี้โดยเฉพาะมาก่อน แล้วค่อยเป็นของทุกแชทของตัวละคร */
function ownerKey() {
    if (!who()) return '';
    const c = ctx(), m = c.chatMetadata?.[KEY], own = m?.id && `chat:${m.id}`;
    if (own && (m.solo === true || Object.values(data.pets).some(p => p.owner === own))) return own; // solo: แชทนี้เลือกเริ่มใหม่ ยังไม่มีน้องก็เป็นบ้านของตัวเอง
    return settings.scope === 'chat' ? '' : sharedKey();
}
/** น้องแบบวาดรุ่นเก่ากลายเป็นชุดสติกเกอร์ที่ใกล้ที่สุด (รูปวาดไม่มีแล้ว) ชื่อ ค่าต่าง ๆ ของแต่งตัว และความทรงจำเหมือนเดิม ทำซ้ำกี่ครั้งก็ได้ผลเดิม จึงเรียกทุกครั้งที่อ่านรายชื่อน้อง เผื่อข้อมูลจากเครื่องอื่นเพิ่งรวมเข้ามา */
const renewed = [];
function modernize() {
    let n = 0;
    for (const p of Object.values(data.pets)) if (p && !p.image && !isPack(p)) { p.pack = packFor(p.species, p.color); p.species = PACKS[p.pack].base; p.color = 0; renewed.push(p.name); n++; }
    if (n) { store.save(); setTimeout(tellRenewed, 1500); }
    // สมุดสะสม: จำว่าเคยเลี้ยงชนิดไหนแล้ว (เก็บในตั้งค่า จึงยังอยู่แม้ส่งน้องไปบ้านใหม่)
    const dex = settings.dex && typeof settings.dex === 'object' ? settings.dex : (settings.dex = {}); let add = 0;
    for (const p of Object.values(data.pets)) if (p && !p.image && isPack(p) && !dex[p.pack]) { dex[p.pack] = p.adoptedAt || Date.now(); add++; }
    if (add) ctx().saveSettingsDebounced();
    return n;
}
function tellRenewed() { if (!renewed.length || !ui) { if (renewed.length) setTimeout(tellRenewed, 1500); return; } const names = [...new Set(renewed.splice(0))]; toastr.info(`${names.slice(0, 4).join(' ')}${names.length > 4 ? ` และอีก ${names.length - 4} ตัว` : ''} ได้รูปใหม่แบบสติกเกอร์แล้ว ชื่อ ของแต่งตัว และความทรงจำยังอยู่ครบ`, 'เลี้ยงน้องด้วยกัน', { timeOut: 12000, extendedTimeOut: 6000 }); ui.refresh(); }
const petsOf = (owner) => (modernize(), owner ? Object.values(data.pets).filter(p => p.owner === owner).sort((a, b) => a.adoptedAt - b.adoptedAt) : []);
/** ตัวที่เลือกอยู่มาก่อน */
function petsHere() { const o = ownerKey(), l = petsOf(o), a = l.find(p => p.id === data.active[o]) || l[0]; return a ? [a, ...l.filter(p => p !== a)] : []; }
/** กระเป๋าเหรียญใช้ร่วมกันในบ้าน อยู่กับตัวที่เลือก */
function activate(id) {
    const next = data.pets[id]; if (!next) return;
    for (const p of petsOf(next.owner)) if (p !== next) { next.coins += p.coins; p.coins = 0; if ((p.lastGift || '') > (next.lastGift || '')) next.lastGift = p.lastGift; }
    data.active[next.owner] = id;
}
/** คีย์ของน้องที่ทุกแชทของตัวละครนี้ใช้ร่วมกัน */
function sharedKey() {
    const c = ctx();
    return c.groupId ? `group:${c.groupId}` : `char:${c.characters[c.characterId].avatar}`;
}
const chatName = () => String(ctx().getCurrentChatId?.() || '');
/** สร้างหรือใช้รหัสของแชทนี้ เก็บไว้ในไฟล์แชท */
/** จดลงไฟล์แชทนี้ เช่น ถามเรื่องพาน้องมาแล้ว หรือแชทนี้เลือกเริ่มใหม่ */
function markChat(o) { const c = ctx(); if (!c.chatMetadata) return; c.chatMetadata[KEY] = { ...c.chatMetadata[KEY], ...o }; c.saveMetadata(); }
/** แชทที่เพิ่งเริ่ม กับตัวละครที่มีน้องอยู่แล้ว และยังไม่เคยถามว่าจะพาน้องมาด้วยไหม */
function newChatPets() {
    if (settings.askNew === false || settings.scope !== 'char' || !who()) return [];
    const c = ctx(), m = c.chatMetadata?.[KEY]; if (!c.chatMetadata || m?.asked || m?.solo || (c.chat?.length || 0) > 1) return [];
    return ownerKey() === sharedKey() ? petsOf(sharedKey()) : [];
}
function chatKey() {
    const c = ctx();
    if (!c.chatMetadata[KEY]?.id) { c.chatMetadata[KEY] = { ...c.chatMetadata[KEY], id: c.uuidv4() }; c.saveMetadata(); }
    return `chat:${c.chatMetadata[KEY].id}`;
}

const app = {
    /** รุ่นที่กำลังใช้อยู่ */
    version: () => RUNNING,
    base: BASE, settings, COINS_PER_MESSAGE, who, MAX_PETS: 5,
    get error() { return loadError; },
    async rescue() {
        const [b] = await app.backups(); if (!b) throw new Error('ยังไม่มีสำรองให้กู้');
        const { pets, homes } = readImport(b.text); await store.replaceBroken(Object.fromEntries(pets.map(p => [p.id, p])), homes); await app.reload();
    },
    async reload() { await boot(); updateInjection(); ui.redraw(); },
    pets: petsHere,
    pet: () => petsHere()[0] || null,
    save: () => ctx().saveSettingsDebounced(),
    changed() { store.save(); updateInjection(); },
    sync: () => store.sync(),
    activate(id) { activate(id); app.changed(); },
    tick() {
        const list = petsHere(); if (!list.length) return;
        let happened = false;
        for (const pet of list) {
            app.syncNick(pet);
            const n = pet.diary.length, ev = G.tick(pet, { helper: settings.helper && !atWork(app.house()) ? who().nick : '' }); // ไปทำงานอยู่ แวะมาดูแลไม่ได้
            const rolled = settings.events ? E.roll(pet, undefined, undefined, list.filter(x => x !== pet)) : '';
            if (!ev.length && !rolled) continue;
            happened = true;
            if (pet === list[0] && pet.diary.length > n) ui?.note(pet.diary[pet.diary.length - 1].text);
        }
        happened = app.happen() || happened;
        if (happened) { app.changed(); if (ui?.isOpen()) ui.redraw(); }
    },
    /** เรื่องที่เกิดขึ้นเองในบ้าน: แฟนชวน หรือเพื่อนแวะมา ลองดูทุก 20 นาทีเป็นอย่างมาก */
    happen() {
        const h = app.house(), w = who(), pets = petsHere(), o = ownerKey(), now = Date.now(); if (!h || !w || !ui || document.hidden) return false;
        if (h.ask && !T2.askNow(h, now)) h.ask = null; if (h.guest && !T2.guestOf(h, now)) h.guest = null;
        if (now - (app.rolled?.[o] || 0) < 20 * 60e3) return false; (app.rolled ||= {})[o] = now;
        const a = settings.invites && (!h.askAt || Math.random() < .5) && T2.invite(h, pets, now); if (a) { ui.said(T2.askView(h, pets, w, now).th); return true; }
        const g = settings.events && !h.ask && T2.dropIn(h, pets, now); if (g) { const f = T2.FRIENDS[g.k]; ui.said(`${f.name}จาก${f.owner}มาเที่ยวบ้าน`); return true; }
        return false;
    },
    /** ไดอารี่เก่าที่ยังใช้ชื่อเต็มหรือชื่อเรียกเดิม แก้ให้ตรงกับชื่อเรียกตอนนี้ */
    syncNick(pet) {
        const w = who(), was = (pet.called ||= {})[w.file]; if (was === w.nick) return;
        if (was) renameIn(pet, was, w.nick); else renameIn(pet, w.char, w.nick);
        pet.called[w.file] = w.nick; store.save();
    },
    setNick(v) {
        const w = who(); if (!w) return;
        if (v) settings.nicks[w.file] = v; else delete settings.nicks[w.file];
        for (const pet of petsHere()) app.syncNick(pet);
        app.save(); app.changed();
    },
    /** สิ่งที่บ้านนี้พบวันนี้: เดินหาไปกี่รอบ ใครที่ศูนย์ได้บ้านแล้ว มีตัวไหนรออยู่ */
    home() {
        const k = ownerKey() || (settings.scope === 'chat' ? `chat:${chatName()}` : sharedKey()), h = settings.homes[k] ||= {}, day = O.today();
        if (h.day !== day) { h.day = day; h.walks = 0; h.taken = []; }
        if (h.offer && Date.now() - h.offer.t > 24 * 3600e3) delete h.offer;
        h.key = k; return h;
    },
    /** บ้านนี้มีสัตว์แฟนตาซีได้ไหม: ตามสวิตช์ของบ้าน ถ้ายังไม่เคยตั้ง ดูว่าเลี้ยงตัวแฟนตาซีอยู่หรือเปล่า */
    fantasy() { const v = app.home().fantasy; return typeof v === 'boolean' ? v : petsHere().some(isFantasy); },
    setFantasy(v) { app.home().fantasy = !!v; app.save(); },
    offer: () => (who() && petsHere().length < app.MAX_PETS ? app.home().offer || null : null),
    dropOffer() { delete app.home().offer; app.save(); },
    /** กลับมาบ้าน: ถ้าหายไปนาน ตัวละครทิ้งโน้ตไว้ให้ */
    arrive() { const h = app.house(); if (!h) return false; const r = H.arrive(h); if (r.saved || r.left) store.save(); return r.left; },
    maybeOffer() {
        if (!settings.events || !who()) return;
        const h = app.home(), o = O.surprise(h, petsHere(), app.MAX_PETS, Date.now(), Math.random, app.fantasy()); if (!o) return;
        h.offer = o; h.last = Date.now(); app.save(); ui.offered(o);
    },
    adopt(pet) {
        const c = ctx(), w = who(), had = petsHere().length;
        pet.with = { char: w.char, avatar: c.groupId ? '' : c.characters[c.characterId].avatar, group: c.groupId || '' };
        if (settings.scope === 'chat' || ownerKey().startsWith('chat:')) { pet.with.chat = chatName(); pet.owner = chatKey(); } else { pet.owner = sharedKey(); if (!c.chatMetadata?.[KEY]?.asked) markChat({ asked: true }); }
        pet.id = `${pet.owner}#${c.uuidv4().slice(0, 8)}`;
        if (had) pet.coins = 0; // เหรียญตั้งต้นได้เฉพาะตัวแรกของบ้าน
        data.pets[pet.id] = pet; activate(pet.id); app.changed();
    },
    /** ส่งไปบ้านใหม่ = ย้ายไปถังเก็บ 30 วัน */
    releasePet() {
        const [pet, next] = petsHere(); if (!pet) return;
        if (next) activate(next.id); else delete data.active[pet.owner];
        delete data.pets[pet.id];
        data.trash = [{ id: pet.id, pet: copy(pet), t: Date.now() }, ...data.trash.filter(t => t.id !== pet.id && Date.now() - t.t < 30 * 86400e3)].slice(0, 12);
        app.changed();
    },
    trash: () => data.trash.filter(t => Date.now() - t.t < 30 * 86400e3),
    /** สมุดสะสม: { ชนิด: เวลาที่เลี้ยงครั้งแรก } */
    dex() { modernize(); return settings.dex || {}; },
    restore(id) {
        const t = data.trash.find(x => x.id === id); if (!t || data.pets[id]) return;
        const pet = copy(t.pet); pet.lastTick = pet.lastCare = Date.now();
        data.trash = data.trash.filter(x => x.id !== id); data.pets[id] = pet; app.changed();
    },
    /** ทุกตัวที่เลี้ยงอยู่ ค่าสถานะคิดถึงเวลานี้แต่ไม่บันทึก */
    allPets() {
        modernize(); const c = ctx(), here = ownerKey();
        return Object.values(data.pets).map((real) => {
            const pet = copy(real), w = pet.with || {}, own = pet.owner === here;
            if (!own) G.tick(pet, { helper: settings.helper ? w.char || '' : '', silent: true });
            const ch = c.characters.find(x => x.avatar === w.avatar), g = w.group && c.groups.find(x => x.id === w.group);
            return { id: pet.id, owner: pet.owner, pet, char: w.char || '', nick: ch ? pet.called?.[ch.avatar] || nickFor(ch, false) : w.char || '', here: own, lost: w.group ? !g : !ch, avatar: w.avatar && w.avatar !== 'none' ? c.getThumbnailUrl('avatar', w.avatar) : '', group: g?.name || '', chat: pet.owner.startsWith('chat:') ? w.chat || 'แชทเฉพาะ' : '' };
        }).sort((a, b) => b.here - a.here || b.pet.lastCare - a.pet.lastCare);
    },
    /** น้องที่ใช้ร่วมทุกแชท ซึ่งย้ายมาเป็นของแชทนี้ได้ */
    /** เจ้าของเดิมถูกลบไปแล้ว พามาอยู่กับตัวละครในแชทนี้ */
    canTakeIn: (a) => !!who() && !a.here && a.lost && petsHere().length < app.MAX_PETS,
    takeIn(id) {
        const pet = data.pets[id], w = who(), c = ctx(); if (!pet || !w) return; const from = data.homes[pet.owner], had = petsHere().length;
        if (settings.scope === 'chat' || ownerKey().startsWith('chat:')) pet.owner = chatKey(); else pet.owner = sharedKey();
        pet.with = { char: w.char, avatar: c.groupId ? '' : c.characters[c.characterId].avatar, group: c.groupId || '', ...(pet.owner.startsWith('chat:') ? { chat: chatName() } : {}) };
        if (from && !had) data.homes[pet.owner] ||= H.moved(from);
        G.log(pet, 'event', `${pet.name}ย้ายมาอยู่กับ${w.nick}`); activate(id); app.changed();
    },
    movable: () => (settings.scope === 'chat' && who() ? petsOf(sharedKey()) : []),
    /** แชทนี้ใช้น้องแบบไหน: shared ใช้ร่วมกับทุกแชทของตัวละคร, fresh เลือกเริ่มใหม่และยังไม่มีน้อง, own มีน้องของแชทนี้เอง */
    chatMode() { if (!who()) return ''; const o = ownerKey(); if (!o.startsWith('chat:')) return petsOf(o).length ? 'shared' : ''; return petsOf(o).length ? 'own' : ctx().chatMetadata?.[KEY]?.solo ? 'fresh' : ''; },
    /** น้องของตัวละครนี้ที่ใช้ร่วมทุกแชท */
    sharedPets: () => (who() ? petsOf(sharedKey()) : []),
    /** ให้แชทนี้เริ่มใหม่: ไม่ใช้น้องที่ผูกกับตัวละคร รับตัวใหม่เป็นของแชทนี้เอง */
    startFresh() { if (!who()) return; markChat({ id: ctx().chatMetadata?.[KEY]?.id || ctx().uuidv4(), solo: true, asked: true }); app.tick(); updateInjection(); ui.switched(); },
    /** กลับไปใช้น้องตัวเดิมของตัวละคร ทำได้เมื่อแชทนี้ยังไม่มีน้องของตัวเอง */
    useShared() { if (!who() || app.chatMode() !== 'fresh') return; markChat({ solo: false, asked: true }); app.tick(); updateInjection(); ui.switched(); },
    movePet(id) {
        const pet = data.pets[id]; if (!pet) return;
        const from = data.homes[pet.owner];
        pet.owner = chatKey(); if (from) data.homes[pet.owner] ||= H.moved(from); pet.with = { ...pet.with, chat: chatName() }; activate(id); app.changed();
    },
    /** ข้อมูลน้องที่แทรกไปกับทุกข้อความ แต่ละแบบยาวเท่าไร */
    async costs() {
        const l = petsHere(), w = who(), out = { off: 0 }; if (!l.length || !w) return null;
        for (const k of ['full', 'mid', 'brief']) { const t = injection(l, w, app.house(), k); try { out[k] = await ctx().getTokenCountAsync(t); } catch { out[k] = Math.round(t.length / 2.5); } }
        return out;
    },
    checkUpdate: (asked) => checkUpdate(asked),
    houseOf: (owner) => data.homes[owner],
    /** รูปของเรา ใช้ร่วมกันทุกบ้าน */
    myFace: () => Object.values(data.homes).map(h => h.faces?.me).find(Boolean),
    dropMe() { for (const h of Object.values(data.homes)) if (h.faces) delete h.faces.me; },
    /** บ้านของเราในแชทนี้ มีเมื่อมีน้องอย่างน้อยหนึ่งตัว */
    house() {
        const o = ownerKey(), list = petsOf(o); if (!list.length) return null;
        return data.homes[o] ||= H.blankHome(Math.min(...list.map(p => p.adoptedAt)));
    },
    /** รูปเต็มของเราและตัวละคร ใช้ถ่ายโพลารอยด์ */
    async portraits() {
        const w = who(); let mine = '';
        try { const { user_avatar: f } = await import('/scripts/personas.js'); if (f) mine = `/User Avatars/${encodeURIComponent(f)}`; } catch { /* ใช้ตัวอักษรแทน */ }
        // รูปที่อัปโหลดเองมาก่อนรูปโปรไฟล์ รูปของเราใช้ร่วมกันทุกบ้าน
        const f = app.house()?.faces || {}, me = f.me || Object.values(data.homes).map(h => h.faces?.me).find(Boolean), pick = (x, src) => (x ? { src: x.url, alt: src, y: x.y / 100, own: true } : { src });
        return [{ name: w.nick, ...pick(f.them, w.file && w.file !== 'none' ? `/characters/${encodeURIComponent(w.file)}` : '') }, { name: w.user, ...pick(me, mine) }];
    },
    /** โมเดลที่ต่ออยู่ตอนนี้มองเห็นรูปในแชทไหม */
    canSee: async () => ctx().mainApi === 'openai',
    async exportFile() { return new Blob([JSON.stringify(await exportAll(data.pets, data.homes))], { type: 'application/json' }); },
    readImport,
    async commitImport(parsed) {
        await restoreImages(parsed, app.saveImage);
        for (const p of parsed.pets) {
            const old = data.pets[p.id]; if (old) data.trash = [{ id: `${p.id}~${Date.now().toString(36)}`, pet: { ...copy(old), id: p.id }, t: Date.now() }, ...data.trash].slice(0, 12);
            data.trash = data.trash.filter(t => t.id !== p.id); data.pets[p.id] = p;
        }
        // บ้านที่มีอยู่แล้วรวมกัน ไม่ทับของเดิม
        for (const [k, h] of Object.entries(parsed.homes || {})) {
            const old = data.homes[k]; if (!old) { data.homes[k] = h; continue; }
            for (const f of ['notes', 'photos', 'days', 'dates', 'visits']) old[f] = [...(h[f] || []).filter(x => !(old[f] || []).some(y => y.id === x.id)), ...(old[f] || [])].sort((a, b) => (a.t || 0) - (b.t || 0));
            old.faces = { ...h.faces, ...old.faces }; old.nest ||= h.nest || null; old.book ||= h.book;
            old.owned = [...new Set([...old.owned, ...h.owned])]; old.done = [...new Set([...old.done, ...h.done])]; old.magnets = [...new Set([...(old.magnets || []), ...(h.magnets || [])])]; old.themes = { ...(h.themes || {}), ...(old.themes || {}) }; old.wall ||= h.wall || null; old.since = Math.min(old.since, h.since);
            for (const [r, l] of Object.entries(h.decor)) if (!old.decor[r]?.length) old.decor[r] = l;
        }
        app.changed(); await store.sync();
    },
    /** สำรองประจำวัน 7 วันล่าสุด */
    async backups() {
        const names = [...Array(7).keys()].map(i => `pet-together-backup-${i}.json`).concat('pet-together-before-1.7.json');
        const all = await Promise.all(names.map(n => store.read(n).catch(() => null)));
        return all.filter(d => d?.pets && Object.keys(d.pets).length).map(d => ({ at: d.at, count: Object.keys(d.pets).length, text: JSON.stringify(d) })).sort((a, b) => b.at - a.at);
    },
    /** ส่งเรื่องน้องเป็นข้อความในแชทหลัก แล้วให้ตัวละครเขียนต่อด้วยพรีเซ็ตของผู้เล่นเอง */
    async sendScene(text, scene, media = null) {
        const c = ctx(), box = document.getElementById('send_textarea');
        if (c.onlineStatus === 'no_connection') throw new Error('SillyTavern ยังไม่ได้ต่อ API เชื่อมต่อก่อน แล้วกดอีกครั้ง');
        // SillyTavern ล้างช่องพิมพ์ตอนเริ่มตอบ เก็บร่างของผู้เล่นไว้แล้วคืนให้
        const draft = box?.value || '';
        const fill = (v) => { box.value = v; box.dispatchEvent(new Event('input', { bubbles: true })); };
        const restore = () => { if (draft && box && !box.value) fill(draft); };
        if (draft) fill('');
        nextScene = scene; nextMedia = media;
        try { await c.SlashCommandParser.commands.send.callback({}, text); } catch (e) { restore(); throw e; } finally { nextScene = nextMedia = null; }
        const w = who(), chid = c.groupId ? c.characters.findIndex(x => x.name === w.char && w.members.includes(x.avatar)) : undefined;
        const T = c.eventTypes || c.event_types, early = () => setTimeout(restore, 400);
        if (T.GENERATION_AFTER_COMMANDS) c.eventSource.once(T.GENERATION_AFTER_COMMANDS, early);
        try { await c.generate('normal', { automatic_trigger: true, force_chid: chid }); } finally { restore(); }
    },
    async openPet(item) {
        const c = ctx(), w = item?.pet.with; if (!w) return;
        if (w.group) { const g = c.groups.find(x => x.id === w.group); if (!g) { toastr.warning('ไม่พบกลุ่มนี้แล้ว'); return; } const row = document.querySelector(`.group_select[data-grid="${CSS.escape(String(g.id))}"]`); if (row) row.click(); else await c.executeSlashCommandsWithOptions(`/go ${g.name}`); return; }
        const i = c.characters.findIndex(x => x.avatar === w.avatar);
        if (i < 0) { toastr.warning(`ไม่พบตัวละคร ${w.char} แล้ว`); return; }
        await c.selectCharacterById(i);
        activate(item.id); store.save();
        if (!item.owner.startsWith('chat:') || !w.chat || chatName() === w.chat) return;
        const list = await fetch('/api/characters/chats', { method: 'POST', headers: c.getRequestHeaders(), body: JSON.stringify({ avatar_url: w.avatar, simple: true }) }).then(r => r.json()).catch(() => []);
        if (Object.values(list || {}).some(x => String(x.file_name).replace(/\.jsonl$/, '') === w.chat)) await c.openCharacterChat(w.chat);
        else toastr.warning(`ไม่พบแชท ${w.chat} อาจถูกลบหรือเปลี่ยนชื่อ`);
    },
    /** เก็บรูปลง user/images/pet-together ของ SillyTavern แล้วคืนที่อยู่ไฟล์ */
    async saveImage(dataUrl, name) {
        const [, format, image] = dataUrl.match(/^data:image\/(\w+);base64,(.+)$/) || [];
        const r = await fetch('/api/images/upload', { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ image, format: format === 'jpeg' ? 'jpg' : format, ch_name: 'pet-together', filename: `${name}-${Date.now()}` }) });
        if (!r.ok) throw new Error('บันทึกรูปลง SillyTavern ไม่สำเร็จ');
        return local((await r.json()).path);
    },
    async backgrounds() {
        const r = await fetch('/api/backgrounds/all', { method: 'POST', headers: ctx().getRequestHeaders(), body: '{}' });
        if (!r.ok) throw new Error('โหลดคลังฉากของ SillyTavern ไม่สำเร็จ');
        return (await r.json()).images.map(x => x.filename || x).filter(f => !/^_/.test(f) && /\.(jpe?g|png|webp|avif)$/i.test(f))
            .map(f => ({ file: f, url: `/backgrounds/${encodeURIComponent(f)}`, thumb: ctx().getThumbnailUrl('bg', f) }));
    },
    /** สร้างภาพด้วยส่วน Image Generation ที่ผู้ใช้ตั้งไว้ */
    async imagine(prompt, { negative, seed, wide = false } = {}) {
        const c = ctx(), cmd = c.SlashCommandParser.commands?.imagine, sd = c.extensionSettings.sd;
        if (!cmd || !sd) throw new Error('ส่วน Image Generation ของ SillyTavern ปิดอยู่ เปิดได้ที่ Manage extensions');
        const args = { quiet: 'true', gallery: 'false', extend: 'false', edit: 'false', negative, seed: String(seed) };
        if (wide && Number(sd.height) > Number(sd.width)) Object.assign(args, { width: String(sd.height), height: String(sd.width) });
        const url = await cmd.callback(args, prompt);
        if (!url || typeof url !== 'string') throw new Error('ยังสร้างภาพไม่ได้ ตรวจว่าตั้งค่า Image Generation ในหน้า Extensions แล้ว');
        return local(url);
    },
    nextPartner() {
        const c = ctx(), w = who(); if (!w?.members?.length) return;
        const cur = w.members.indexOf(settings.partner[c.groupId]);
        settings.partner[c.groupId] = w.members[(Math.max(cur, 0) + 1) % w.members.length]; app.save(); updateInjection();
    },
};

function updateInjection() {
    const list = petsHere(), w = who();
    Season.cfg.mode = settings.season; Season.cfg.bday = settings.bday || '';
    ctx().setExtensionPrompt(KEY, list.length && w ? injection(list, w, app.house(), settings.send) : '', 1, settings.depth, false, 0);
}

/** ข้อความล่าสุดของผู้เล่นเป็นเรื่องน้องหรือไม่ */
const lastScene = () => [...(ctx().chat || [])].reverse().find(m => m.is_user && !m.is_system)?.extra?.[KEY] || null;
function updateScene(type) {
    const list = petsHere(), w = who(), scene = list.length && w && !['quiet', 'impersonate'].includes(type) ? lastScene() : null;
    const seen = scene ? list.filter(p => !scene.ids || scene.ids.includes(p.id)) : [];
    ctx().setExtensionPrompt(`${KEY}_scene`, scene ? scenePrompt(scene, w, (seen.length ? seen : list.slice(0, 1)).map(p => describePet(p, w)).join('\n\n')) : '', 1, 0, false, 0);
}

/** เรียกชนิด ("แมว") หมายถึงตัวไหน: ตัวเดียวในบ้านที่เป็นชนิดนั้น หรือตัวที่เลือกอยู่ */
const aliasFor = (pet, list) => pet === list[0] || list.filter(p => !p.image && p.species === pet.species).length === 1;
const othersIn = (text, pet, list) => list.filter(p => p !== pet).flatMap(p => mentions(text, p, { alias: aliasFor(p, list) }));
const msgKey = (id) => `${chatName()}#${id}`;
const gains = (pet, before) => Object.entries(G.STATS).map(([k, l]) => [l, Math.round(pet.stats[k] - before[k])]).filter(([, v]) => v > 0).map(([l, v]) => `${l} +${v}`).join(' ');

/** ผู้เล่นพิมพ์ดูแลน้องในแชทตรง ๆ: ปรับค่าน้อง แล้วให้คำตอบถัดไปเล่าต่อ */
function careFromChat(text, id) {
    const list = petsHere(), w = who(); if (!list.length || !w || !settings.detect) return null;
    const hits = list.map(pet => ({ pet, acts: detect(text, pet, { alias: aliasFor(pet, list), others: othersIn(text, pet, list) }).slice(0, 4) })).filter(h => h.acts.length); if (!hits.length) return null;
    app.tick();
    const by = actorOf(text, [w.nick, w.char, w.char.split(' ')[0]]), facts = [], told = []; let grown = null, shown = [];
    for (const { pet, acts } of hits) {
        const fav = favOf(pet), before = { ...pet.stats }, refused = []; let done = 0;
        record(pet, msgKey(id), () => {
            for (const a of acts) {
                if (a.act === 'feed' && (G.FOODS[a.item]?.price || 0) > pet.coins) a.item = 'any'; // เหรียญไม่พอก็ยังเล่าต่อได้
                const no = G.blocked(pet, a.act, a.item);
                if (no) { refused.push(no); const en = G.blockedEn(pet, a.act); if (en) facts.push(en); continue; }
                const r = G.apply(pet, a.act, a.item, { by, charName: w.nick, fav }); done++;
                if (r.grew) { grown = pet; facts.push(`${pet.name} has visibly grown up and is now ${G.STAGES[G.stageOf(pet)].en}`); }
            }
        });
        pet.lastCare = Date.now(); if (pet === list[0] && done) shown = acts;
        told.push(done ? `${pet.name} ${gains(pet, before) || 'ชอบใจใหญ่'}` : refused[0]);
    }
    ui.fromChat(shown, told.join(' '), grown);
    return { name: hits.map(h => h.pet.name).join(' and '), ids: hits.map(h => h.pet.id), acts: hits.flatMap(h => h.acts.map(a => a.act)), facts, typed: true };
}

/** คำตอบของตัวละคร: เก็บคำพูดเด่น และถ้าในบทเขาดูแลน้องเอง ค่าก็เปลี่ยนด้วย */
function readReply(id) {
    const list = petsHere(), m = ctx().chat[id], w = who(); if (!list.length || !m || !w || m.is_user || m.is_system) return;
    let touched = false; for (const p of list) touched = revert(p, msgKey(id)) || touched; // swipe หรือเขียนใหม่: ถอนผลของคำตอบเดิมก่อน
    const scene = lastScene(), name = m.name === w.char ? w.nick : autoNick(m.name), told = []; let shown = [];
    if (scene?.phone) { // เล่นมือถือในแชทหลัก: ข้อความที่เขาพิมพ์ตอบในบท กลับไปโผล่ในมือถือ
        const h = app.house(), texts = textsFrom(m.mes); if (h) { const r = phoneFromChat(h, msgKey(id), texts, H.uid); if (r.out.length || r.had) touched = true; }
        list[0].line = { kind: 'note', text: texts.length ? `${name}ตอบข้อความแล้ว` : 'เขียนต่อในแชทหลักแล้ว', scene: true }; touched = true;
    } else if (scene) {
        const pet = list.find(p => scene.ids?.includes(p.id)) || list[0], said = quoteFrom(m.mes);
        if (said) record(pet, msgKey(id), () => G.log(pet, 'say', said, name));
        pet.line = said ? { kind: 'char', who: name, text: said, scene: true } : { kind: 'note', text: 'เขียนต่อในแชทหลักแล้ว', scene: true }; touched = true;
    }
    if (settings.read_reply) for (const pet of list) {
        const acts = detectReply(m.mes, pet, { alias: aliasFor(pet, list), user: w.user, done: scene?.acts || [], others: (t) => othersIn(t, pet, list) }); if (!acts.length) continue;
        const before = { ...pet.stats }; let done = 0;
        record(pet, msgKey(id), () => { for (const a of acts) { if (G.blocked(pet, a.act, a.act === 'feed' ? 'any' : a.item)) continue; G.apply(pet, a.act, a.item, { by: 'char', charName: name, fav: pet.image ? '' : SPECIES[pet.species].fav }); done++; } });
        if (done) { touched = true; told.push(`${name}ดูแล${pet.name} ${gains(pet, before)}`); if (pet === list[0]) shown = acts; }
    }
    if (!touched) return;
    app.changed(); if (told.length) ui.fromChat(shown, told.join(' ')); ui.refresh(); ui.say();
}

/**
 * รูปที่ส่งให้ดู: แปลงเป็น JPEG base64 แล้วแนบเองตอนประกอบคำขอเสร็จ
 * SillyTavern แนบให้เฉพาะโมเดลที่มีชื่ออยู่ในรายการของมัน โมเดลอื่นที่มองรูปได้จึงไม่เห็น
 * แนบเฉพาะตอนที่รูปยังใหม่ รูปเก่าเหลือแค่คำบรรยาย ไม่เปลืองโทเคนทุกข้อความ
 */
const seenPhotos = new Map();
async function photoData(url) {
    if (!seenPhotos.has(url)) { if (seenPhotos.size > 6) seenPhotos.clear(); seenPhotos.set(url, (await convert(url, 'image/jpeg', 1024)).toDataURL('image/jpeg', .86)); }
    return seenPhotos.get(url);
}
async function attachPhotos(d) {
    if (!d?.chat || d.dryRun) return;
    const chat = ctx().chat || [], textOf = (m) => (typeof m.content === 'string' ? m.content : (m.content || []).filter(x => x.type === 'text').map(x => x.text).join('\n'));
    const flat = (s) => s.replace(/[*_"“”\s]+/g, ''); let from = d.chat.length;
    for (let i = chat.length - 1; i >= 0; i--) {
        const s = chat[i]?.extra?.[KEY]; if (!s?.photo || !s.url) continue;
        const want = flat(chat[i].mes), k = d.chat.findLastIndex((m, n) => n < from && m.role === 'user' && want && flat(textOf(m)).includes(want)); if (k < 0) continue; from = k;
        const m = d.chat[k], rest = Array.isArray(m.content) ? m.content.filter(x => x.type !== 'image_url' && x.type !== 'text') : [], text = textOf(m), later = chat.slice(i + 1).filter(x => x.is_user && !x.is_system).length;
        if (settings.see === false || later > 0) { m.content = rest.length ? [{ type: 'text', text }, ...rest] : text; if (later > 0 && s.about) m.content = typeof m.content === 'string' ? `${text}\n[The photo showed: ${s.about}]` : m.content; continue; }
        try { m.content = [{ type: 'text', text }, ...rest, { type: 'image_url', image_url: { url: await photoData(s.url), detail: 'auto' } }]; } catch (e) { console.warn('[Pet Together] แนบรูปไม่สำเร็จ ใช้คำบรรยายแทน', e); }
    }
}

// ---------- มีรุ่นใหม่ ----------
const RUNNING = new URLSearchParams(V).get('v') || '', DRAFT = 'pet_together_draft';
/** asked = ผู้เล่นกดดูเอง ถ้าเป็นรุ่นล่าสุดอยู่แล้วก็เล่าว่ารุ่นนี้มีอะไรใหม่ */
async function checkUpdate(asked = false) {
    if (!RUNNING || document.hidden || (!asked && checkUpdate.told)) return;
    const m = await fetch(`${BASE}manifest.json?t=${Date.now()}`, { cache: 'no-store' }).then(r => r.json()).catch(() => null); if (asked === true && !m?.version) { toastr.warning('ตรวจหารุ่นใหม่ไม่ได้ ลองอีกครั้งนะ'); return; } if (asked === true && m?.version === RUNNING) { if (await checkRemote(true)) return; ui.announce({ version: RUNNING, news: Array.isArray(m.news) ? m.news.map(String) : [] }); return; }
    if (m?.version === RUNNING) { checkRemote().catch(() => {}); return; } // ไฟล์ในเครื่องเป็นรุ่นเดียวกับที่รันอยู่ ลองดูต้นทางบน GitHub
    if (!m?.version || !/^\d+(\.\d+)*$/.test(m.version)) return;
    if (asked !== true) if (document.querySelector('dialog[open]') || $('#mes_stop').is(':visible')) return; // กำลังตอบหรือมีกล่องอื่นอยู่ รอบหน้าค่อยบอก
    checkUpdate.told = m.version;
    ui.announce({ version: m.version, news: Array.isArray(m.news) ? m.news.map(String) : [], async onGo() {
        try { const t = document.getElementById('send_textarea')?.value; if (t) sessionStorage.setItem(DRAFT, t); } catch { /* บางเบราว์เซอร์ปิดไว้ */ }
        try { localStorage.setItem(SEEN, m.version); } catch { /* เห็นข่าวของรุ่นนี้จากการ์ดนี้แล้ว โหลดใหม่ไม่ต้องเล่าซ้ำ */ }
        await Promise.race([store.flush(), new Promise(r => setTimeout(r, 2500))]); location.reload();
    } });
}
// ---------- รุ่นใหม่บนต้นทาง (GitHub) สำหรับเครื่องที่ติดตั้งจากลิงก์ ----------
/** ชื่อโฟลเดอร์ของส่วนเสริมนี้บนเซิร์ฟเวอร์ SillyTavern */
const FOLDER = decodeURIComponent(new URL(BASE).pathname.replace(/\/$/, '').split('/').pop() || '');
const post = (url, body) => fetch(url, { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify(body) });
/** ถาม SillyTavern ว่าโฟลเดอร์นี้ตามหลังต้นทางอยู่ไหม (เซิร์ฟเวอร์เป็นคนเช็กกับ GitHub เอง) ติดตั้งแบบคัดลอกโฟลเดอร์จะได้ว่าไม่ตามหลัง */
async function behind() {
    for (const global of [false, true]) {
        const r = await post('/api/extensions/version', { extensionName: FOLDER, global }).catch(() => null);
        if (r?.ok) { const d = await r.json().catch(() => null); return d ? { global, late: d.isUpToDate === false, remote: String(d.remoteUrl || '') } : null; }
        if (!r || r.status !== 404) return null;
    }
    return null;
}
/** ข่าวของรุ่นใหม่จากต้นทาง อ่านได้ก็แสดง อ่านไม่ได้ก็ยังอัปเดตได้ */
async function remoteManifest(remote) {
    const m = /github\.com[/:]([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/.exec(remote); if (!m) return null;
    try { const r = await fetch(`https://raw.githubusercontent.com/${m[1]}/${m[2]}/HEAD/manifest.json?t=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(5000) }); if (!r.ok) return null; const j = await r.json(); return /^\d+(\.\d+)*$/.test(String(j.version)) ? j : null; } catch { return null; }
}
const REMOTE_AT = 'pet_together_remote_check';
/** มีรุ่นใหม่บนต้นทางไหม ถ้ามีเด้งการ์ดให้กดอัปเดตได้เลย  ไม่ได้กดถามเองจะเช็กตอนเปิดหน้า และระหว่างเปิดค้างราวทุก 2 นาที */
async function checkRemote(asked = false) {
    if (!FOLDER || document.hidden || (!asked && checkRemote.told)) return false;
    if (!asked) { const first = !checkRemote.ran; checkRemote.ran = true; try { if (!first && Date.now() - Number(localStorage.getItem(REMOTE_AT) || 0) < 100e3) return false; localStorage.setItem(REMOTE_AT, String(Date.now())); } catch { /* จดเวลาไม่ได้ก็เช็กไป */ } } // เปิดหน้าใหม่เช็กทุกครั้ง ระหว่างเปิดค้างเช็กราวทุก 2 นาที
    const b = await behind(); if (!b?.late) return false;
    const m = await remoteManifest(b.remote); if (m && !newer(String(m.version), RUNNING)) return false; // ต้นทางเปลี่ยนแค่เอกสาร ไม่ใช่รุ่นใหม่
    if (!asked && (document.querySelector('dialog[open]') || $('#mes_stop').is(':visible'))) return false;
    checkRemote.told = true;
    ui.announce({ version: m ? String(m.version) : '', news: Array.isArray(m?.news) ? m.news.map(String) : [], remote: true, async onGo() {
        try { const t = document.getElementById('send_textarea')?.value; if (t) sessionStorage.setItem(DRAFT, t); } catch { /* บางเบราว์เซอร์ปิดไว้ */ }
        const r = await post('/api/extensions/update', { extensionName: FOLDER, global: b.global }).catch(() => null);
        if (!r?.ok) throw new Error('อัปเดตไม่สำเร็จ ลองกดอัปเดตที่ Extensions > Manage extensions');
        await Promise.race([store.flush(), new Promise(r2 => setTimeout(r2, 2500))]); location.reload();
    } });
    return true;
}

/** เครื่องนี้เห็นรุ่นไหนล่าสุด จำแยกเป็นรายเครื่อง เพราะแต่ละเครื่องได้รุ่นใหม่ไม่พร้อมกัน */
const SEEN = 'pet_together_seen_version';
const newer = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
/**
 * การ์ดอัปเดตกลางจอขึ้นเฉพาะตอนหน้าเปิดค้างอยู่กับรุ่นเก่า แต่มือถือมักโหลดหน้าใหม่เองแล้วได้รุ่นใหม่ไปเงียบ ๆ
 * จึงเล่าว่ารุ่นนี้มีอะไรใหม่หนึ่งครั้งต่อเครื่อง ตอนที่เครื่องนั้นเปิดมาเจอรุ่นใหม่ครั้งแรก
 */
async function greetNew() {
    if (!RUNNING || greetNew.done) return;
    if (document.hidden || document.querySelector('dialog[open]') || $('#mes_stop').is(':visible')) { clearTimeout(greetNew.t); greetNew.t = setTimeout(greetNew, 15e3); return; } // ยังไม่ว่าง เดี๋ยวลองใหม่
    let seen = null; try { seen = localStorage.getItem(SEEN); } catch { greetNew.done = true; return; }
    greetNew.done = true;
    // ยังไม่เคยจด: คนที่เลี้ยงน้องอยู่แล้วถือว่าเพิ่งอัปเดตมา คนติดตั้งใหม่ไม่ต้องเล่า
    const fresh = seen ? newer(RUNNING, seen) : app.allPets().length > 0;
    try { localStorage.setItem(SEEN, RUNNING); } catch { /* จดไม่ได้ก็ไม่เป็นไร */ }
    if (!fresh) return;
    const m = await fetch(`${BASE}manifest.json?t=${Date.now()}`, { cache: 'no-store' }).then(r => r.json()).catch(() => null);
    if (m?.version !== RUNNING) return; // มีรุ่นใหม่กว่านี้อีก การ์ดอัปเดตจะบอกเอง
    ui.announce({ version: RUNNING, news: Array.isArray(m.news) ? m.news.map(String) : [] });
}
function restoreDraft() {
    try { const t = sessionStorage.getItem(DRAFT); if (!t) return; sessionStorage.removeItem(DRAFT); const box = document.getElementById('send_textarea'); if (box && !box.value) { box.value = t; box.dispatchEvent(new Event('input', { bubbles: true })); } } catch { /* ไม่มีอะไรให้คืน */ }
}

function addMenus() {
    const item = document.createElement('div');
    item.id = 'pet_together_wand'; item.className = 'list-group-item flex-container flexGap5 interactable'; item.tabIndex = 0;
    item.innerHTML = '<div class="fa-solid fa-paw extensionsMenuExtensionButton"></div><span>เลี้ยงน้องด้วยกัน</span>';
    item.addEventListener('click', () => ui.toggle(true));
    document.getElementById('extensionsMenu')?.append(item);

    const box = document.createElement('div');
    box.innerHTML = `<div class="inline-drawer"><div class="inline-drawer-toggle inline-drawer-header"><b>เลี้ยงน้องด้วยกัน</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div>
        <div class="inline-drawer-content"><div class="flex-container"><div class="menu_button menu_button_icon" id="pet_together_open"><i class="fa-solid fa-paw"></i><span>เปิดหน้าต่าง</span></div><div class="menu_button menu_button_icon" id="pet_together_center"><i class="fa-solid fa-arrows-to-dot"></i><span>รีเซ็ตตำแหน่ง</span></div></div><small>ตั้งค่าทั้งหมดอยู่ในแท็บ "ตั้งค่า" ของหน้าต่าง หรือพิมพ์ /pet เพื่อเปิดปิด</small></div></div>`;
    (document.getElementById('extensions_settings2') || document.getElementById('extensions_settings'))?.append(box);
    box.querySelector('#pet_together_open').addEventListener('click', () => ui.toggle(true));
    box.querySelector('#pet_together_center').addEventListener('click', () => { settings.win = settings.bar = settings.win_n = settings.bar_n = settings.mini = null; settings.zoom = 100; settings.sheet = 70; settings.dock = 0; app.save(); ui.toggle(true); });

    const { SlashCommandParser, SlashCommand, SlashCommandArgument, ARGUMENT_TYPE } = ctx();
    SlashCommandParser.addCommandObject(SlashCommand.fromProps({ name: 'pet', callback: (_, value) => {
        const v = String(value ?? '').trim(), pet = app.pet(); let m;
        if (!v) ui.toggle();
        else if ((m = v.match(/^(?:เล่าต่อ|เล่า|tell)\s*([\s\S]*)$/i))) ui.command('tell', m[1].trim());
        else if (/^(?:ฝาก|leave)/i.test(v)) ui.command('care');
        else if (/^(?:เกม|มินิเกม|game)/i.test(v)) ui.command('game');
        else if (/^(?:ยา|ให้ยา|medicine)/i.test(v)) ui.command('nurse', 'medicine');
        else if (/^(?:เฝ้าไข้|nurse)/i.test(v)) ui.command('nurse', 'nurse');
        else if (/^(?:อรุณสวัสดิ์|ตื่น|เช้า|good ?morning)/i.test(v)) ui.routine('am');
        else if (/^(?:ราตรีสวัสดิ์|ฝันดี|ก่อนนอน|good ?night)/i.test(v)) ui.routine('pm');
        else if ((m = v.match(/^(บ้าน|โน้ต|ตู้เย็น|note|รูป|ถ่ายรูป|photo|อัลบั้ม|album|เดต|เดท|date|แต่งบ้าน|decor|วันสำคัญ|ครบรอบ|days|สรุปปี|สรุปเดือน|สรุป|recap|ไดอารี่แฟน|journal|สมุดน้อง|สมุด|book|เพื่อน|ครอบครัว|friends|สมุดน้อง|สุขภาพ|หมอ|petbook|อยากทำ|เป้าหมาย|goals|แม่เหล็ก|magnets)/i))) ui.openHome({ สมุดน้อง: 'petbook', สุขภาพ: 'petbook', หมอ: 'petbook', petbook: 'petbook', อยากทำ: 'goals', เป้าหมาย: 'goals', goals: 'goals', แม่เหล็ก: 'magnets', magnets: 'magnets', โน้ต: 'notes', ตู้เย็น: 'notes', note: 'notes', รูป: 'camera', ถ่ายรูป: 'camera', photo: 'camera', อัลบั้ม: 'album', album: 'album', เดต: 'dates', เดท: 'dates', date: 'dates', แต่งบ้าน: 'decor', decor: 'decor', วันสำคัญ: 'days', ครบรอบ: 'days', days: 'days', สมุด: 'book', book: 'book', สรุปปี: 'recap', recap: 'recap', สรุปเดือน: 'recapm', สรุป: 'recap', ไดอารี่แฟน: 'journal', journal: 'journal', เพื่อน: 'friends', ครอบครัว: 'friends', friends: 'friends' }[m[1].toLowerCase()] || '');
        else if ((m = v.match(/^(ร้าน|ซื้อ|shop|ศูนย์|shelter|ข้างทาง|เก็บ|stray|ของขวัญ|gift)/i))) ui.adoptFrom({ ร้าน: 'shop', ซื้อ: 'shop', shop: 'shop', ศูนย์: 'shelter', shelter: 'shelter', ข้างทาง: 'stray', เก็บ: 'stray', stray: 'stray' }[m[1].toLowerCase()] || 'gift');
        else if ((m = v.match(/^(?:สลับ|เลือก|switch)\s*(.*)$/i))) { const l = petsHere(), t = l.find(p => m[1] && p.name.includes(m[1].trim())) || (m[1] ? null : l[1]); if (t) { app.activate(t.id); ui.switched(); ui.command('status'); } else toastr.info(l.length > 1 ? `มี ${l.map(p => p.name).join(', ')}` : 'บ้านนี้มีน้องตัวเดียว'); }
        else if (/^(?:อัปเดต|อัปเดท|อัพเดต|อัพเดท|update|มีอะไรใหม่)/i.test(v)) checkUpdate(true);
        else if (/^(?:มือถือ|โทรศัพท์|phone)/i.test(v)) ui.openHome('apps');
        else if (/^(?:โทร|call)/i.test(v)) ui.openHome('call');
        else if (/^(?:แชท|ทักหา|chat)/i.test(v)) ui.openHome('phone');
        else if (/^(?:สวน|ปลูก|garden)/i.test(v)) ui.openHome('garden');
        else if (/^(?:คำถาม|question)/i.test(v)) ui.openHome('qa');
        else if (/^(?:จับคู่|match)/i.test(v)) ui.openHome('match');
        else if (/^(?:กระปุก|ออม|jar)/i.test(v)) ui.openHome('jar');
        else if (/^(?:จดหมาย|capsule)/i.test(v)) ui.openHome('capsule');
        else if (/^(?:ไทม์ไลน์|ฟีด|feed)/i.test(v)) ui.openHome('feed');
        else if (/^(?:สารบัญ|โทเคน|index|tokens?)/i.test(v)) ui.index();
        else if (/^(?:จำ|เก็บความทรงจำ|remember)/i.test(v)) ui.recall();
        else if (/^(?:ดู|สถานะ|เป็นไง|status)/i.test(v)) ui.command('status');
        else { const acts = pet ? detect(v, pet, { loose: true }) : []; if (acts.length || !pet) ui.command('acts', acts); else toastr.info('ลองแบบนี้: /pet ป้อนปลา, /pet เดินเล่น, /pet อาบน้ำ, /pet ลูบ, /pet นอน, /pet ฝาก, /pet ดู, /pet เกม, /pet สลับ ชื่อน้อง, /pet เล่า หรือหาน้องใหม่: /pet ร้าน, /pet ศูนย์, /pet ข้างทาง, /pet ของขวัญ หรือเรื่องในบ้าน: /pet โน้ต, /pet รูป, /pet เดต, /pet แต่งบ้าน, /pet วันสำคัญ, /pet สมุด, /pet สรุปปี, /pet สรุปเดือน, /pet ไดอารี่แฟน, /pet เพื่อน, /pet จำ, /pet สารบัญ, /pet อรุณสวัสดิ์, /pet ฝันดี'); }
        return '';
    }, unnamedArgumentList: SlashCommandArgument && ARGUMENT_TYPE ? [SlashCommandArgument.fromProps({ description: 'สิ่งที่ทำกับน้อง เช่น ป้อนปลา เดินเล่น อาบน้ำ ลูบ นอน ฝาก ดู เล่า', typeList: [ARGUMENT_TYPE.STRING], isRequired: false })] : [], helpString: 'ไม่ใส่อะไร: เปิดหรือปิดหน้าต่างเลี้ยงน้อง ใส่สิ่งที่จะทำ: ดูแลน้องโดยไม่เปิดหน้าต่าง เช่น /pet ป้อนปลา แล้ว /pet เล่า เพื่อให้ตัวละครเขียนต่อในแชท' }));
}

const loaded = boot();
jQuery(async () => {
    ui = createUI(app);
    addMenus();
    await loaded;
    const { eventSource, eventTypes, event_types } = ctx(), T = eventTypes || event_types;
    const switched = () => {
        app.tick(); app.arrive(); updateInjection();
        const hs = app.house(); if (hs && (H.freezeRecaps(hs, petsHere()) | H.collectThemes(hs))) store.save(); Season.cfg.have = hs ? H.themesOf(hs) : []; // เดือนหรือปีที่จบไปแล้ว ล็อกตัวเลขไว้
        const o = ownerKey(); // แชทถูกเปลี่ยนชื่อ
        if (o.startsWith('chat:')) for (const p of petsOf(o)) if (p.with && p.with.chat !== chatName()) { p.with.chat = chatName(); store.save(); }
        ui.switched(); askNew();
    };
    /** เริ่มแชทใหม่กับตัวละครที่มีน้องอยู่แล้ว: ถามว่าจะพาน้องมาด้วยหรือเริ่มใหม่ ถามครั้งเดียวต่อแชท */
    let askT = 0;
    const askNew = (n = 0) => {
        clearTimeout(askT); ui.unask(); if (!newChatPets().length) return;
        askT = setTimeout(() => {
            const pets = newChatPets(), id = chatName(), w = who(); if (!pets.length || !w || document.hidden) return;
            const mine = () => chatName() === id && newChatPets().length;
            const shown = ui.askNewChat({ pets, nick: w.nick, onBring: () => { if (mine()) markChat({ asked: true }); }, onFresh: () => { if (mine()) { app.startFresh(); ui.openAdopt(); } } });
            if (!shown && n < 20) askT = setTimeout(() => askNew(n + 1), 3000); // มีการ์ดอื่นเปิดอยู่ รอให้ปิดก่อน
        }, 900);
    };
    eventSource.on(T.CHAT_CHANGED, () => { switched(); store.sync(); });
    eventSource.on(T.GROUP_UPDATED, () => ui.refresh());
    eventSource.on(T.CHARACTER_RENAMED, (from, to) => {
        for (const p of Object.values(data.pets)) { if (p.owner === `char:${from}`) p.owner = `char:${to}`; if (p.with?.avatar === from) p.with.avatar = to; if (p.called?.[from]) { p.called[to] = p.called[from]; delete p.called[from]; } }
        if (data.active[`char:${from}`]) { data.active[`char:${to}`] = data.active[`char:${from}`]; delete data.active[`char:${from}`]; }
        for (const o of [data.homes, settings.homes]) if (o[`char:${from}`]) { o[`char:${to}`] = o[`char:${from}`]; delete o[`char:${from}`]; }
        if (settings.nicks[from]) { settings.nicks[to] = settings.nicks[from]; delete settings.nicks[from]; app.save(); }
        app.changed();
    });
    eventSource.on(T.MESSAGE_SENT, (id) => {
        const m = ctx().chat[id]; for (const p of petsHere()) revert(p, msgKey(id));
        if (nextScene && m) { (m.extra ||= {})[KEY] = nextScene; if (nextMedia) { m.extra.media = [{ url: nextMedia.url, type: 'image', title: nextMedia.title || '', source: 'upload' }]; m.extra.inline_image = true; } }
        else if (m?.is_user) { const s = careFromChat(m.mes, id); if (s) (m.extra ||= {})[KEY] = s; }
        updateScene('normal'); // ข้อความเพิ่งเข้าแชทหลัง GENERATION_STARTED จึงต้องคิดใหม่
        const pet = app.pet(); if (pet) { pet.coins += COINS_PER_MESSAGE; pet.xp += 1; app.maybeOffer(); app.changed(); ui.refresh(); }
    });
    eventSource.on(T.GENERATION_STARTED, (type) => { app.tick(); updateInjection(); updateScene(type); });
    eventSource.on(T.CHARACTER_MESSAGE_RENDERED, (id, type) => { if (type !== 'first_message') readReply(Number(id)); });
    eventSource.on(T.MESSAGE_SWIPED, (id) => readReply(Number(id)));
    eventSource.on(T.MESSAGE_DELETED, (length) => {
        const pre = `${chatName()}#`; let any = false;
        for (const p of petsHere()) for (const t of [...(p.trail || [])]) if (t.id.startsWith(pre) && Number(t.id.slice(pre.length)) >= Number(length)) any = revert(p, t.id) || any;
        if (any) { app.changed(); ui.redraw(); }
    });
    eventSource.on(T.CHAT_COMPLETION_PROMPT_READY, attachPhotos);
    globalThis.petTogetherUpdates = true; // ตัวโหลดไม่ต้องแจ้งซ้ำ
    document.addEventListener('visibilitychange', () => setTimeout(() => { checkUpdate(); greetNew(); }, 1200)); setInterval(() => checkUpdate(), 2 * 60e3); restoreDraft(); // เปิดหน้าค้างไว้ก็เช็กรุ่นใหม่ทุก 2 นาที (เฉพาะตอนแท็บนี้เปิดอยู่ตรงหน้า)
    loaded.then(() => { setTimeout(greetNew, 2500); setTimeout(() => checkUpdate(), 8000); });
    setInterval(() => { app.tick(); updateInjection(); ui.refresh(); }, 60e3);
    // หลายเครื่องพร้อมกัน: ดึงของล่าสุดเมื่อกลับมาที่แท็บ และเป็นระยะระหว่างเปิดอยู่
    setInterval(() => { if (!document.hidden) store.sync(); }, 20e3);
    document.addEventListener('visibilitychange', () => { if (document.hidden) store.flush(); else store.sync(); });
    window.addEventListener('pagehide', () => store.flush());
    switched();
});
