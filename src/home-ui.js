// แท็บ "บ้าน": ตู้เย็น กิจวัตร อัลบั้ม เดต แต่งบ้าน และวันของเรา
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const H = await import(`./home.js${V}`);
const A = await import(`./home-art.js${V}`);
const F = await import(`./polaroid.js${V}`);
const G = await import(`./game.js${V}`);
const AI = await import(`./ai.js${V}`);
const { readImage, fit } = await import(`./cutout.js${V}`);
const C = await import(`./care.js${V}`);
const { roomSVG, daypart, nest: nestArt, WALLS, PAPERS, FLOORS, roomView, roomOpts, wallOwn } = await import(`./rooms.js${V}`);
const T = await import(`./together.js${V}`);
const S = await import(`./season.js${V}`);
const SA = await import(`./season-art.js${V}`);
const BK = await import(`./book.js${V}`);
const { petSVG, wearIcon, WEAR, favOf, PACKS, habitatOf } = await import(`./pet-art.js${V}`);
const X = await import(`./extras.js${V}`);
const W = await import(`./work.js${V}`);
const ST = await import(`./story.js${V}`);
const C2 = await import(`./couple.js${V}`);
const GD = await import(`./garden.js${V}`);
const { DAILY } = await import(`./minigame.js${V}`);
const { ICON, HEART, STAR } = await import(`./icons.js${V}`);

const PAPER = ['#FFF0A8', '#FFD3DC', '#CFF0DC', '#D5E5FF'];
const wall = (k) => !!H.DECOR[k]?.wall;
const thDate = (t, o = { day: 'numeric', month: 'short', year: '2-digit' }) => new Date(t).toLocaleDateString('th-TH', o);

/** u = เครื่องมือจากหน้าต่างหลัก */
export function createHome(u) {
    let cookSel = []; // วัตถุดิบที่เลือกไว้ในครัวของน้อง
    let greeting = false, capWipe = '', mg = null; const capDraft = { days: 30 };
    let toEnd = false, lastSync = 0, wipe = false, smsAgain = false, smsMark = '', smsTimer = 0, selMsg = '', tray = false, trayPet = '';
    let decorTab = 'all', fromApps = false, workBack = 'phone', trayAlbum = false, call = null, memoWipe = false; // มาจากหน้าจอหลักของมือถือ / แถบเลือกรูปจากอัลบั้ม / สายที่กำลังโทร
    const autoSms = () => app.settings.phoneAuto !== false; // ส่งข้อความแล้วให้โมเดลตอบเลย
    const viaChat = () => app.settings.phoneWhere === 'chat'; // เล่นมือถือในแชทหลัก: ข้อความเข้าแชท ตัวละครเขียนต่อเป็นบท // มือถือ: เลื่อนไปข้อความล่าสุด และเวลาที่ตรวจข้อความครั้งก่อน
    const { app, esc, nm } = u;
    let page = '', busy = '', err = '', picked = '', seen = '', finale = null, zap = false, kind = 'am', gen = 0, sees = false, faces = [];
    const txt = { note: '', cap: null, dayName: '', dayDate: '', cap2: null, desc: null }, cam = { tab: 'grid', at: 0, own: [], pet: false, stk: [], sel: -1 }, card = { kind: 'love', msg: '', photo: '' }, canvas = document.createElement('canvas');
    const home = () => app.house(), save = () => app.changed();
    const back = (t, to = '') => `<div class="pick-h"><button class="iconbtn" data-h="go" data-v="${to || (fromApps ? 'apps' : '')}" aria-label="ย้อนกลับ">${ICON.back}</button>${t}</div>`;
    const tint = (n) => PAPER[[...n.id].reduce((a, c) => a + c.charCodeAt(0), 0) % PAPER.length], tilt = (id, k = 2.5) => ([...id].reduce((a, c) => a + c.charCodeAt(0), 0) % 7 - 3) / 3 * k;
    const src = () => H.framed(home());
    let opened = null; const rc = { mode: 'year', key: '' }, pad2 = (n) => String(n).padStart(2, '0'), MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']; const bk = { at: 0, pages: null, gen: 0 }, sheet = document.createElement('canvas');
    const guestPet = (k) => ({ ...T.FRIENDS[k], xp: 400 });

    // ---------- ฉาก ----------
    const outing = () => (page === 'date' && (finale?.place || home()?.date?.place)) || '';
    const artOpts = (h) => ({ wall, name: app.pet()?.name || '', photo: esc(H.framed(h)?.url || ''), photos: h.photos.slice(-5).reverse().map(p => esc(p.url)) });
    /** ของที่วางไว้ แยกชั้นหลังกับชั้นหน้าตัวน้อง */
    function deco(pet) {
        const h = home(); if (!pet || !h || outing()) return { key: '', back: '', front: '' };
        const items = H.itemsIn(h, pet), party = H.partyOn(h), o = { ...artOpts(h), pick: page === 'decor' ? picked : '' }, fest = S.look(), fy = S.lookYear(), room = pet.bg ? '' : pet.room || 'living', sky = room ? S.weather() : '', nest = !!h.nest;
        return { key: JSON.stringify([items, party, o.photo, o.name, items.some(i => i.k === 'photowall') && o.photos, o.pick, fest, fy, room, sky, nest, !!roomView(room, h.wall)]), back: () => SA.weatherSVG(sky, room, roomView(room, h.wall)) + (party ? '' : SA.festBack(fest, fy)) + A.decorSVG(items, { ...o, front: false }) + (party ? A.partySVG() : ''), front: () => SA.festFront(fest) + (nest ? `<svg class="deco" viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g transform="translate(318 252) scale(.8)">${nestArt()}</g></svg>` : '') + A.decorSVG(items, { ...o, front: true }) };
    }
    /** เรื่องที่รอคำตอบ: ลูกเกิด แฟนชวน เพื่อนมา  all = ทุกเรื่อง ไม่งั้นเอาเรื่องแรก */
    function banners(who, all = false) {
        const h = home(); if (!h) return ''; const out = [], a = T.askView(h, app.pets(), who), g = T.guestOf(h), two = (x) => `<div class="two">${x}</div>`, btn = (k, l, c = 'berry', v = '') => `<button class="btn ${c}" data-h="${k}" ${v ? `data-v="${v}"` : ''}>${esc(l)}</button>`;
        const bv = W.backView(h, app.pets()); if (bv) out.push(`<div class="ev"><p>${nm(who.nick)}กลับถึงบ้านแล้ว</p><p class="muted" style="font-weight:500">ไปทำงานมา ${bv.hours} ชั่วโมง${bv.pay ? ` ได้ค่าแรง ${bv.pay} เหรียญ` : ''}${bv.n ? ` ระหว่างนั้นคุณดูแล${nm(H.andTh(app.pets().map(p => p.name)))} ${bv.n} ครั้ง` : ''}${W.errandOf(h) ? ` มีของที่ฝากซื้อติดมือมาด้วย` : ''}</p>${two(btn('work-hi', 'ออกไปรับ'))}</div>`);
        if (T.born(h)) out.push(`<div class="ev"><p>ลูกของ${nm(h.nest.an)}กับ${nm(h.nest.bn)}ลืมตาดูโลกแล้ว</p>${two(btn('meet', 'ไปรับขวัญ'))}</div>`);
        if (a) out.push(`<div class="ev ask"><p>${esc(a.th)}</p>${two(btn('inv-yes', a.yes) + (a.no ? btn('inv-no', a.no, 'plain') : ''))}</div>`);
        if (g && !g.did) { const f = T.FRIENDS[g.k]; out.push(`<div class="ev"><p>${esc(f.name)}จาก${esc(f.owner)}มาเที่ยวบ้าน</p>${two(Object.entries(T.PLAYS).map(([k, p]) => btn('play', p.label, 'plain', k)).join(''))}</div>`); }
        return (all ? out : out.slice(0, 1)).join('');
    }

    // ---------- หน้าต่าง ๆ ----------
    /** ป้ายวันสำคัญ: เทศกาลที่ยังไม่ถึงวัน ปุ่มเป็นสีเทาและบอกว่าฉลองได้วันไหน */
    const celHTML = (c) => `<div class="ev ${c.wait ? 'soon' : ''}"><p>${esc(c.th)}</p>${c.wait ? `<button class="btn plain" disabled>ฉลองได้วันที่ ${thDate(Date.now() + c.wait * 864e5, { day: 'numeric', month: 'short' })}</button>` : `<button class="btn berry" data-h="celebrate" data-v="${esc(c.key)}">ฉลองด้วยกัน</button>`}</div>`;
    const paper = (n, o = {}) => `<button class="slip ${o.cls || ''}" data-h="read" data-v="${esc(n.id)}" style="--pp:${tint(n)};--r:${tilt(n.id)}deg"><i class="mg"></i><span>${esc(n.text)}</span><small>${esc(n.by === 'char' ? n.who : 'คุณ')}</small></button>`;
    const thinking = '<span class="dots" role="status" aria-label="กำลังเขียน"><i></i><i></i><i></i></span>';
    function hub(pet, who) {
        const h = home(), notes = h.notes.slice(-3).reverse(), ph = H.framed(h), cel = H.celebrations(h, app.pets(), Date.now(), app.who()), now = H.phase(), next = H.upcoming(h, app.pets(), Date.now(), app.who())[0];
        const wk = H.walkNow(), rt = (k, ic) => { const done = H.routineDone(h, k), n = H.streak(h, k); return `<button class="rt ${done ? 'done' : ''} ${now === k || wk === k ? 'now' : ''}" data-h="${done ? '' : 'routine'}" data-v="${k}" ${done ? 'disabled' : ''}>${ICON[ic]}<span><b>${H.ROUTINES[k].label}</b><small>${done ? 'ทำแล้ววันนี้' : k === 'am' ? 'ปลุกน้องด้วยกัน' : k === 'pm' ? 'พาน้องเข้านอน' : 'จูงน้องไปด้วยกัน'}${n > 1 ? ` ${n} วันติด` : ''}</small></span></button>`; };
        const sit = C.sitting(h), sl = C.sitLines(h, who), gd = C.goalsDone(h).length;
        const aw = W.away(h);
        const tile = (v, pic, b, s) => `<button data-h="go" data-v="${v}"><span class="pic">${pic}</span><span class="cap"><b>${b}</b><small>${s}</small></span></button>`;
        const pend = u.inChat() && app.pets().some(p => p.pending?.length);
        const left = S.countdown(), d = new Date(), wy = +defKey('year');
        const seenDays = app.settings.days_seen || [], lim = limited().filter(x => !seenDays.includes(x.key)).map(x => `<div class="ev frm"><p>กรอบรูป${esc(x.label)} ใช้ได้ถึง ${thDate(x.until, { day: 'numeric', month: 'short' })}</p><div class="two"><button class="btn berry" data-h="frame-go" data-v="${x.id}">ไปถ่ายรูป</button><button class="btn plain" data-h="frame-skip" data-v="${esc(x.key)}">ไว้ก่อน</button></div></div>`).join('');
        return `${sit ? `<div class="ev"><p>${esc(G.space(`ฝาก${who.nick}ดูแล${H.andTh(app.pets().map(p => p.name))}อยู่ ${Math.max(1, Math.round((Date.now() - sit.t) / 3600e3))} ชั่วโมงแล้ว`))}</p><div class="two"><button class="btn berry" data-h="sit-end">กลับมาแล้ว</button><button class="btn plain" data-h="go" data-v="cam">ดูกล้องที่บ้าน</button></div></div>` : ''}${banners(who, true)}${lim}${left > 0 ? '<div class="ev"><p>คืนนี้นับถอยหลังเข้าปีใหม่ด้วยกันนะ เปิดหน้าต่างนี้ไว้ตอนเที่ยงคืน</p></div>' : ''}${cel.map(celHTML).join('')}
            ${W.backView(h, app.pets()) ? banners(who) : ''}${C2.offToday(h) ? `<div class="ev"><p>${esc(G.space(`วันนี้${who.nick}ลางาน อยู่บ้านด้วยกันทั้งวัน`))}</p><div class="chips">${Object.entries(C2.OFF_ACTS).map(([k, a]) => `<button data-h="off-act" data-v="${k}" ${C2.offDone(h).includes(k) ? 'disabled aria-pressed="true"' : ''}>${a.label}</button>`).join('')}</div></div>` : ''}${C2.dueCount(h) ? `<div class="ev"><p>จดหมายถึงอนาคตถึงวันเปิดแล้ว ${C2.dueCount(h)} ฉบับ</p><button class="btn berry" data-h="go" data-v="capsule">ไปเปิดอ่าน</button></div>` : ''}${h.date ? `<div class="ev"><p>กำลังอยู่ที่${H.PLACES[h.date.place]?.label || ''}</p><button class="btn berry" data-h="go" data-v="date">ไปต่อ</button></div>` : ''}
            <div class="fridge"><i class="hd"></i><div class="door">
                ${h.mail ? `<button class="slip fold" data-h="mail" style="--pp:#fffaf0;--r:-2deg" ${busy ? 'disabled' : ''}><i class="mg"></i><span>${busy ? thinking : `<b>ถึง${nm(who.user)}</b>${nm(who.nick)}แปะโน้ตไว้ แตะเพื่อเปิดอ่าน`}</span></button>` : ''}
                ${notes.slice(0, h.mail ? 1 : 2).map(n => paper(n)).join('')}
                ${ph ? `<button class="snap" data-h="photo" data-v="${esc(ph.id)}" style="--r:${tilt(ph.id, 4)}deg" aria-label="ดูรูป"><i class="mg"></i><img src="${esc(ph.url)}" alt="${esc(ph.cap)}"></button>` : ''}
                ${!h.mail && !notes.length && !ph ? `<p class="none">ตู้เย็นยังโล่งอยู่ แปะโน้ตใบแรกถึง${nm(who.nick)}ดูไหม</p>` : ''}
            </div>${H.magnetsOf(h).length ? `<button class="mags" data-h="go" data-v="magnets" aria-label="แม่เหล็กตู้เย็น ${H.magnetsOf(h).length} อัน">${H.magnetsOf(h).slice(-7).map(magIcon).join('')}<span>${H.magnetsOf(h).length}/${H.allMagnets().length}</span></button>` : ''}<button class="write" data-h="go" data-v="notes">${h.notes.length ? 'อ่านและเขียนโน้ต' : 'เขียนโน้ต'}</button></div>${err ? `<p class="line bad">${esc(err)}</p>` : ''}
            ${sl && !sit ? `<div class="ev sitlog"><p>${esc(G.space(`${who.nick}ดูแลให้ ${sl.hours} ชั่วโมง`))}</p><ul>${sl.rows.map(r => `<li>${esc(r)}</li>`).join('')}<li>${esc(sl.moment)}</li></ul>${sl.text ? `<blockquote>${esc(sl.text)}</blockquote>` : ''}<div class="two">${sl.text ? '' : `<button class="btn" data-h="sit-tell" ${busy ? 'disabled' : ''}>${busy === 'sit' ? thinking : `ให้${nm(who.nick)}เล่าเอง (1 คำขอ)`}</button>`}<button class="btn plain" data-h="sit-ok">รับทราบ</button></div></div>` : ''}
            <div class="rts">${rt('am', 'wake')}${rt('pm', 'sleep')}${wk || H.routineDone(h, 'wam') ? rt('wam', 'paw') : ''}${wk === 'wpm' || H.routineDone(h, 'wpm') ? rt('wpm', 'paw') : ''}</div>
            ${pend ? '<button class="btn berry wide" data-do="tell-now" data-busy style="margin-bottom:10px">เล่าต่อในแชท</button>' : ''}
            ${aw ? `<div class="ev"><p>${esc(G.space(`${who.nick}ไปทำงาน กลับราว ${W.hm(W.eta(aw))}`))}</p><button class="btn berry" data-h="go" data-v="phone">เปิดมือถือ${W.unread(h) ? ` ${W.unread(h)} ข้อความใหม่` : ''}</button></div>` : ''}
            ${sit || aw ? '' : `<button class="btn plain wide" data-h="sit-start" style="margin-bottom:10px">จะออกไปข้างนอก ฝาก${nm(who.nick)}ดูแลน้อง</button>`}
            <div class="ways">${tile('album', ph ? `<img src="${esc(ph.url)}" alt="">` : A.dateSVG('picnic'), 'โพลารอยด์', h.photos.length ? `${h.photos.length} รูปในอัลบั้ม` : 'ถ่ายรูปเราสามคน')}
                ${tile(h.date ? 'date' : 'dates', A.dateSVG('stars'), 'ออกเดต', h.dates.length ? `ไปมาแล้ว ${h.dates.length} ครั้ง` : 'พาน้องไปด้วย')}
                ${tile('decor', `${roomSVG('living', 'day')}${A.decorSVG([{ id: 'a', k: 'sofa', x: 200, y: 222, s: 1.3, f: 0 }, { id: 'b', k: 'lamp', x: 300, y: 222, s: 1.2, f: 0 }], { wall })}`, 'แต่งบ้าน', `มีของ ${h.owned.length} ชิ้น`)}
                ${tile('days', roomSVG('living', 'dusk') + A.partySVG(), 'วันของเรา', next ? `อีก ${next.in} วัน ${esc(G.space(next.th))}` : '')}
                ${tile('book', bookIcon(h.book?.cover), 'สมุดความทรงจำ', 'เรื่องของเราเรียงเป็นเล่ม')}
                ${tile('friends', friendsIcon(), 'เพื่อนและครอบครัว', h.nest ? (T.born(h) ? 'ลูกเกิดแล้ว' : 'กำลังรอลูกน้อย') : T.guestOf(h) ? `${T.FRIENDS[T.guestOf(h).k].name}มาเที่ยว` : 'ชวนเพื่อนมาเล่น ทำรัง')}
                ${tile('apps', phoneIcon(), `มือถือ`, W.unread(h) ? `${W.unread(h)} ข้อความใหม่จาก${nm(who.nick)}` : aw ? `${nm(who.nick)}ไปทำงานอยู่` : `แชท โทร และแอปของเรา`)}
                ${tile('us', usIcon(), 'ของเราสองคน', C2.qaToday(h) ? 'คำถามวันนี้ตอบแล้ว' : 'คำถามวันนี้ จดหมายถึงอนาคต กระปุกออม')}
                ${tile('garden', gardenIcon(), 'สวนหลังบ้าน', GD.thirsty(h).length ? `รอรดน้ำ ${GD.thirsty(h).length} แปลง` : GD.gardenOf(h).plots.some(GD.ready) ? 'มีของให้เก็บ' : 'ปลูกวัตถุดิบไว้ทำอาหาร')}
                ${tile('feed', feedIcon(), `ไทม์ไลน์ของ${nm(pet.name)}`, 'รูป วันสำคัญ และเรื่องเด่นของน้อง')}
                ${tile('petbook', A.dateSVG('groom'), `สมุดของ${nm(pet.name)}`, 'หมอ ส่วนสูง รอยเท้า ท่าที่ทำเป็น')}
                ${tile('goals', A.dateSVG('camp'), 'อยากทำด้วยกัน', `ทำแล้ว ${gd} จาก ${Object.keys(C.GOALS).length} ข้อ`)}
                ${tile('journal', leafIcon(), `ไดอารี่ของ${nm(who.nick)}`, h.journal?.length ? `เขียนไว้ ${h.journal.length} หน้า` : 'ให้เขียนถึงวันนี้')}
                ${tile('recap', recapIcon(wy, h.book?.cover), 'สรุปของเรา', d.getMonth() === 11 && d.getDate() >= 20 ? `ปี ${wy + 543} ใกล้จบแล้ว` : wy < d.getFullYear() ? `ปี ${wy + 543} จบแล้ว มาดูกัน` : 'รายปีและรายเดือน')}</div>`;
    }
    const usIcon = () => `<svg viewBox="0 0 200 74" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="74" fill="#FBE4D8"/><g transform="rotate(-6 100 40)"><rect x="54" y="14" width="92" height="62" rx="5" fill="#FFFDF6"/><path d="M54 18l46 30l46-30" fill="none" stroke="#E6CDBF" stroke-width="3"/><path d="M100 60c-7-5.500-11-9.500-11-14a6 6 0 0 1 11-3.500a6 6 0 0 1 11 3.500c0 4.500-4 8.500-11 14Z" fill="#E0607F"/></g></svg>`;
    const gardenIcon = () => `<svg viewBox="0 0 200 74" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="74" fill="#D6EEF8"/><rect y="46" width="200" height="28" fill="#B98B5E"/><rect y="44" width="200" height="6" fill="#8CC57A"/>${[40, 82, 124, 166].map((x, i) => `<path d="M${x} 46v-${10 + i % 2 * 6}" stroke="#4F9A52" stroke-width="3" stroke-linecap="round"/><ellipse cx="${x - 6}" cy="${34 - i % 2 * 6}" rx="6" ry="3.500" fill="#6CCB8A" transform="rotate(-25 ${x - 6} ${34 - i % 2 * 6})"/><ellipse cx="${x + 6}" cy="${32 - i % 2 * 6}" rx="6" ry="3.500" fill="#6CCB8A" transform="rotate(25 ${x + 6} ${32 - i % 2 * 6})"/>`).join('')}</svg>`;
    const feedIcon = () => `<svg viewBox="0 0 200 74" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="74" fill="#F7E3EA"/><g transform="rotate(4 100 40)"><rect x="62" y="4" width="76" height="84" rx="7" fill="#FFFDF6"/><circle cx="75" cy="16" r="6" fill="#F2A65A"/><rect x="85" y="12" width="34" height="7" rx="3.500" fill="#E6DFD2"/><rect x="69" y="27" width="62" height="34" rx="4" fill="#BEE0F7"/><path d="M76 71c-3-2.500-5-4.300-5-6.600a2.900 2.900 0 0 1 5-1.900a2.900 2.900 0 0 1 5 1.900c0 2.300-2 4.100-5 6.600Z" fill="#E0607F"/></g></svg>`;
    const phoneIcon = () => `<svg viewBox="0 0 200 74" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="74" fill="#DCE9F2"/><g transform="rotate(-8 100 40)"><rect x="70" y="-6" width="62" height="100" rx="10" fill="#3A3340"/><rect x="75" y="2" width="52" height="86" rx="5" fill="#FFFDF6"/><rect x="80" y="10" width="30" height="11" rx="5.500" fill="#E6DFD2"/><rect x="92" y="26" width="30" height="11" rx="5.500" fill="#8FC6A4"/><rect x="80" y="42" width="24" height="11" rx="5.500" fill="#E6DFD2"/><rect x="98" y="58" width="24" height="11" rx="5.500" fill="#8FC6A4"/></g></svg>`;
    const small = (f, x, y, w) => petSVG({ species: f.species, color: f.color, stage: 2, wear: f.wear, mood: 'happy' }).replace('<svg class="pet-svg"', `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.07}"`);
    const friendsIcon = () => `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${roomSVG('garden', 'day')}${small(T.FRIENDS.ginger, 60, 92, 150)}${small(T.FRIENDS.taro, 190, 92, 150)}</svg>`;
    const leafIcon = () => `<svg viewBox="0 0 200 74" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="74" fill="#F2DFC8"/><g transform="rotate(-5 100 40)"><rect x="58" y="8" width="88" height="78" rx="4" fill="#FFFDF6"/><path d="M71 8v78" stroke="#E9B7C0" stroke-width="2"/><path d="M80 26h54M80 38h54M80 50h54M80 62h34" stroke="#C9D6E8" stroke-width="3" stroke-linecap="round"/>${A.heart(128, 20, .5, '#E0607F')}</g></svg>`;
    const recapIcon = (y, k) => { const C = BK.COVERS[k] || BK.COVERS.navy; return `<svg viewBox="0 0 200 74" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="74" fill="${C.bg}"/><rect x="8" y="7" width="184" height="60" rx="6" fill="none" stroke="${C.thread}" stroke-width="1.600" stroke-dasharray="5 4"/><text x="100" y="51" text-anchor="middle" font-family="'Pet Mali',sans-serif" font-weight="700" font-size="38" fill="#fff">${y + 543}</text>${A.heart(34, 36, .7, C.pop)}${A.heart(166, 36, .7, C.pop)}</svg>`; };
    const bookIcon = (k) => { const C = BK.COVERS[k] || BK.COVERS.navy; return `<svg viewBox="0 0 200 74" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="74" fill="${C.thread}"/><g transform="rotate(-7 100 40)"><rect x="62" y="10" width="84" height="74" rx="4" fill="#fff"/><rect x="56" y="6" width="84" height="78" rx="5" fill="${C.bg}"/><rect x="56" y="6" width="11" height="78" rx="4" fill="${C.deep}"/><rect x="74" y="13" width="59" height="70" fill="none" stroke="${C.thread}" stroke-width="1.600" stroke-dasharray="5 4"/><rect x="84" y="24" width="39" height="24" rx="4" fill="#F6F9FE"/>${A.heart(103.5, 37, .8, C.pop)}</g></svg>`; };

    // ---------- เพื่อนและครอบครัว ----------
    function friendsPage(pet, who) {
        const h = home(), pets = app.pets(), g = T.guestOf(h), free = T.canCall(h), no = T.cantNest(h, pets, app.MAX_PETS), left = h.nest && Math.max(1, Math.ceil((h.nest.due - Date.now()) / 36e5)), fam = pets.map(p => ({ p, ...T.family(p, pets) })).filter(x => x.folks.length);
        const row = ([k, f]) => { const n = T.visits(h, k), here = g?.k === k; return `<div class="row still pal"><span class="ic">${u.petArt(guestPet(k), { stage: 2, mood: 'happy' })}</span><span><b>${esc(f.name)}</b><small>${esc(f.owner)}</small><small class="hearts" aria-label="มาเล่น ${n} ครั้ง">${Array.from({ length: T.CLOSE }, (_, i) => `<i class="${i < n ? 'on' : ''}">${ICON.stroke}</i>`).join('')}${T.closeness(n)}</small></span>${here ? '<span class="tagon">อยู่ที่บ้าน</span>' : `<button class="btn plain" data-h="call" data-v="${k}" ${free ? '' : 'disabled'}>ชวนมา</button>`}</div>`; };
        return `${back('เพื่อนและครอบครัว')}${banners(who, true)}${g?.did ? `<div class="ev"><p>${esc(T.FRIENDS[g.k].name)}ยังเล่นอยู่ อยู่ถึง ${new Date(g.until).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.</p><div class="two">${u.inChat() ? '<button class="btn berry" data-do="tell-now" data-busy>เล่าต่อในแชท</button>' : ''}<button class="btn plain" data-h="bye">ส่งกลับบ้าน</button></div></div>` : ''}
            <h3>เพื่อนแถวบ้าน</h3><p class="muted">${free ? 'ชวนมาเล่นได้วันละตัว' : g ? 'ตอนนี้มีเพื่อนมาแล้ว' : 'วันนี้ชวนไปแล้ว พรุ่งนี้ชวนได้อีก'} มาเล่นครบ ${T.CLOSE} ครั้งเป็นเพื่อนซี้</p><div class="list">${Object.entries(T.FRIENDS).map(row).join('')}</div>
            <h3>ลูกน้อย</h3>${h.nest ? (T.born(h) ? '' : `<div class="gift"><svg viewBox="-64 -72 128 82" aria-hidden="true">${nestArt()}</svg><span><b>${esc(h.nest.an)}</b>กับ<b>${esc(h.nest.bn)}</b>ทำรังอยู่ อีกราว ${left > 24 ? `${Math.round(left / 24)} วัน` : `${left} ชั่วโมง`}จะได้เจอลูกของมัน</span></div>`)
            : no ? `<p class="muted">${esc(no)}</p>` : `<p class="muted">อีก 2 วันได้เจอลูก หน้าตาและนิสัยติดมาจากพ่อแม่</p><div class="list">${T.pairs(h, pets).map(x => `<div class="row still pal duo2"><span class="ic">${u.petArt(x.a, { stage: 2, photoStage: 2, mood: 'happy' })}</span><span class="ic">${u.petArt(x.friend ? guestPet(x.friend) : x.b, { stage: 2, photoStage: 2, mood: 'happy' })}</span><span><b>${esc(G.space(`${x.a.name}กับ${x.name}`))}</b></span><button class="btn" data-h="nest" data-v="${esc(x.a.id)}|${esc(x.id)}">ทำรัง</button></div>`).join('')}</div>`}
            ${fam.length ? `<h3>ครอบครัว</h3>${fam.map(x => `<p class="line" style="margin:0 0 6px">${esc(G.space(`${x.p.name}เป็นลูกของ${H.andTh(x.folks)}`))}</p>`).join('')}` : ''}`;
    }
    function openedPage(who) {
        const g = opened; if (!g) { page = ''; return hub(app.pet(), who); }
        return `${back(`ของขวัญจาก${nm(who.nick)}`)}<div class="gift big">${g.decor ? A.itemIcon(g.decor) : g.wear ? wearIcon(g.wear) : ICON.coin}<b>${esc(g.said)}</b></div>${g.decor ? `<button class="btn berry wide" data-h="put" data-v="${g.decor}">เอาไปวางในบ้าน</button>` : ''}<div class="two" style="margin-top:8px">${u.inChat() ? `<button class="btn ${g.decor ? '' : 'berry'}" data-do="tell-now" data-busy>เล่าต่อในแชท</button>` : ''}<button class="btn plain" data-h="home">เก็บไว้</button></div>`;
    }

    // ---------- สมุดความทรงจำ ----------
    const book = () => ({ cover: 'navy', title: '', notes: true, ...home().book }), setBook = (v) => { home().book = { ...book(), ...v }; save(); };
    const titleOf = (who) => book().title || 'เรื่องของเรา';
    function bookPage(pet, who) {
        const b = book(), n = bk.pages ? bk.pages.length + 2 : 0;
        return `${back('สมุดความทรงจำ')}<div class="bookbox"></div>
            <div class="flipbar"><button class="iconbtn" data-h="turn" data-v="-1" ${bk.at ? '' : 'disabled'} aria-label="หน้าก่อน">${ICON.back}</button><span aria-live="polite">${!n ? 'กำลังจัดหน้า…' : !bk.at ? 'ปก' : bk.at === n - 1 ? 'หน้าสุดท้าย' : `หน้า ${bk.at} จาก ${n - 2}`}</span><button class="iconbtn nx" data-h="turn" data-v="1" ${n && bk.at < n - 1 ? '' : 'disabled'} aria-label="หน้าถัดไป">${ICON.back}</button></div>
            ${err ? `<p class="line bad">${esc(err)}</p>` : ''}${u.inChat() ? `<button class="btn berry wide" data-h="read-together" data-busy ${n ? '' : 'disabled'}>เปิดดูหน้านี้กับ${nm(who.nick)}ในแชท</button>` : ''}
            <div class="two" style="margin-top:8px"><button class="btn" data-h="save-page" ${n ? '' : 'disabled'}>บันทึกหน้านี้</button><button class="btn plain" data-h="save-book" ${n && busy !== 'zip' ? '' : 'disabled'}>${busy === 'zip' ? 'กำลังรวมไฟล์…' : 'บันทึกทั้งเล่ม (zip)'}</button></div>
            <p class="lead">ลายปก</p><div class="chips">${Object.entries(BK.PATTERNS).map(([k, l]) => `<button data-h="cover-pat" data-v="${k}" aria-pressed="${(b.pattern || 'plain') === k}">${l}</button>`).join('')}</div><p class="lead">สติกเกอร์บนปก</p><div class="chips">${Object.entries(BK.BADGES).map(([k, l]) => `<button data-h="cover-badge" data-v="${k}" aria-pressed="${(b.badge || 'mix') === k}" ${C.badgeOpen(home(), k) ? '' : `disabled title="ทำรายการอยากทำด้วยกันครบ ${C.BADGE_AT[k]} ข้อ"`}>${l}</button>`).join('')}</div>
            <p class="lead">สีปก</p><div class="covers">${Object.entries(BK.COVERS).map(([k, c]) => `<button data-h="cover" data-v="${k}" aria-pressed="${b.cover === k}" aria-label="${c.label}" title="${c.label}" style="--c:${c.bg};--t:${c.thread}"></button>`).join('')}</div>
            <input class="field" data-hin="title" maxlength="40" style="margin:10px 0 9px" aria-label="ชื่อสมุด" placeholder="ชื่อสมุด เช่น เรื่องของเรา" value="${esc(b.title)}"><label class="switch wide"><span>ใส่โน้ตจากตู้เย็นด้วย</span><input type="checkbox" data-hset="booknotes" ${b.notes ? 'checked' : ''}></label>
            <p class="muted">เรียงจากรูปในอัลบั้ม เดต และเรื่องที่ปักหมุดในไดอารี่ ปักหมุดเพิ่มหรือเอาออกแล้วสมุดเปลี่ยนตาม</p>`;
    }
    async function paintBook(at = bk.at, to = sheet) {
        const pet = app.pet(), who = app.who(), pets = app.pets(), h = home(), b = book(), of = (id, stage) => { const p = pets.find(x => x.id === id) || pet; return u.petSrc(p, 'happy', stage); };
        const all = pets.map(p => u.petSrc(p)), o = { cover: b.cover, pattern: b.pattern, badge: b.badge, load: F.load, petSrc: of, pets: all, title: titleOf(who), names: G.space(H.andTh([who.user, who.nick, ...pets.slice(0, 3).map(p => p.name)])), since: `ตั้งแต่ ${thDate(h.since, { day: 'numeric', month: 'long', year: 'numeric' })}` };
        if (!at) return BK.drawCover(to, o);
        if (at > bk.pages.length) return BK.drawEnd(to, { ...o, days: H.daysSince(h.since) + 1, lines: [h.dates.length && `ไปเดตด้วยกัน ${h.dates.length} ครั้ง`, h.photos.length && `ถ่ายรูปเก็บไว้ ${h.photos.length} รูป`, h.notes.length && `มีโน้ตถึงกัน ${h.notes.length} ใบบนตู้เย็น`, G.space(`เลี้ยง${H.andTh(pets.map(p => p.name))}`)].filter(Boolean) });
        return BK.drawPage(to, bk.pages[at - 1], at, bk.pages.length, o);
    }
    async function openBook() {
        const n = ++bk.gen, r = await BK.compose(home(), app.pets(), book()); if (n !== bk.gen || page !== 'book') return;
        bk.pages = r.pages; bk.at = Math.min(bk.at, r.pages.length + 1); u.render(true);
    }
    const onPage = () => (!bk.at || bk.at > bk.pages.length ? [] : bk.pages[bk.at - 1].rows.flatMap(r => [r.b, r.p, r.a, ...(r.side || [])]).map(x => x?.e).filter(e => e?.text));
    function turn(d) { if (!bk.pages || page !== 'book') return; const n = Math.max(0, Math.min(bk.pages.length + 1, bk.at + d)); if (n === bk.at) return; bk.at = n; sheet.classList.remove('l', 'r'); void sheet.offsetWidth; sheet.classList.add(d > 0 ? 'r' : 'l'); u.render(true); }
    let downX = null; sheet.addEventListener('pointerdown', (e) => { downX = e.clientX; }); sheet.addEventListener('pointerup', (e) => { if (downX === null) return; const d = e.clientX - downX, r = sheet.getBoundingClientRect(); downX = null; turn(Math.abs(d) > 30 ? (d < 0 ? 1 : -1) : e.clientX < r.left + r.width * .4 ? -1 : 1); }); sheet.addEventListener('pointercancel', () => { downX = null; });

    // ---------- สมุดของน้อง และสิ่งที่อยากทำด้วยกัน ----------
    const ribbonIcon = (rank) => { const c = { gold: ['#EDB93B', '#A87610'], silver: ['#C9D2D8', '#7F8A92'], joy: ['#F28BAA', '#B8496C'] }[rank] || ['#F28BAA', '#B8496C']; return `<svg viewBox="-24 -26 48 60" aria-hidden="true"><path d="M-9 8l-6 24l9 -6l6 8ZM9 8l6 24l-9 -6l-6 8Z" fill="${c[1]}"/>${Array.from({ length: 12 }, (_, i) => `<circle r="6" cx="${Math.cos(i * Math.PI / 6) * 14}" cy="${Math.sin(i * Math.PI / 6) * 14}" fill="${c[0]}"/>`).join('')}<circle r="14" fill="${c[0]}"/><circle r="9.500" fill="#fff" opacity=".9"/><path transform="scale(.62)" d="M0 -10l3 6.500l7 .9l-5.200 4.800l1.400 7l-6.200 -3.500l-6.200 3.500l1.400 -7l-5.200 -4.800l7 -.9Z" fill="${c[1]}"/></svg>`; };
    const pawSVG = (c) => `<svg viewBox="-20 -22 40 40" aria-hidden="true"><g fill="${c}"><ellipse cx="0" cy="6" rx="10" ry="8"/><ellipse cx="-12" cy="-5" rx="4.500" ry="6" transform="rotate(-20 -12 -5)"/><ellipse cx="-4.500" cy="-12" rx="4.500" ry="6"/><ellipse cx="4.500" cy="-12" rx="4.500" ry="6"/><ellipse cx="12" cy="-5" rx="4.500" ry="6" transform="rotate(20 12 -5)"/></g></svg>`;
    const dayTh = (k) => thDate(+new Date(`${k}T12:00`), { day: 'numeric', month: 'short', year: '2-digit' });
    /** แบ่งเวร คำขอวันนี้ เพื่อนในบ้าน ครัวของน้อง ตราความสำเร็จ (กติกาอยู่ใน extras.js) */
    function extraSections(pet, who) {
        const nick = esc(who.nick), cv = X.choreView(pet), wish = X.wishOf(pet), pals = Object.values(pet.pals && typeof pet.pals === 'object' ? pet.pals : {}).filter(v => v && v.n > 0 && v.name), made = X.cooked(pet), all = Object.keys(X.RECIPES).length;
        const bd = X.badges(pet, { days: G.petDays(pet), stage: G.stageOf(pet), tricks: G.knows(pet).length, allTricks: Object.keys(G.TRICKS).length, dex: Object.keys(app.dex()).length, ill: Object.keys(C.health(pet).ill).length, sick: !!pet.sick });
        return `<section><h4>เวรเลี้ยงน้องสัปดาห์นี้</h4><div class="chbar" role="img" aria-label="สัดส่วนการดูแล"><i style="width:${cv.u + cv.c ? Math.round(cv.u / (cv.u + cv.c) * 100) : 50}%"></i></div>
                <p class="muted">คุณ <b>${cv.u}</b> ครั้ง ${nick} <b>${cv.c}</b> ครั้ง${cv.u + cv.c ? ` ${esc(X.choreVerdict(cv, who.nick))}` : ''}</p>
                <div class="list">${cv.rows.map(r => `<div class="row trk"><b>${r.label}</b><small>คุณ ${r.u} ครั้ง ${nick} ${r.c} ครั้ง</small></div>`).join('')}</div>
                <p class="muted">${cv.prev ? `สัปดาห์ก่อน คุณ ${cv.prev.u} ครั้ง ${nick} ${cv.prev.c} ครั้ง ${esc(X.choreVerdict(cv.prev, who.nick))} ` : ''}นับการป้อน เล่น พาเดินเล่น อาบน้ำ และพาเข้านอน ทั้งที่กดในหน้าต่างและที่เกิดในแชท เริ่มนับใหม่ทุกวันจันทร์</p></section>
            <section><h4>คำขอวันนี้</h4><div class="row trk ${wish.done ? 'done' : ''}"><b>${esc(pet.name)}${esc(wish.th.replace('{c}', who.nick))}</b><small>${wish.done ? 'ทำให้แล้ว' : `ทำให้ได้ ${X.WISH_COINS} เหรียญ`}</small></div><p class="muted">วันละหนึ่งอย่าง ทำตามคำขอมาแล้ว ${Number(pet.wishN) || 0} ครั้ง</p></section>
            ${pals.length ? `<section><h4>เพื่อนในบ้าน</h4><div class="list">${pals.sort((a, b) => b.n - a.n).map(v => `<div class="row trk ${v.n >= 3 ? 'done' : ''}"><b>${esc(v.name)}</b><small>${v.n >= 3 ? `เพื่อนซี้ เล่นด้วยกัน ${v.n} ครั้ง` : `เริ่มสนิท ${v.n}/3`}</small></div>`).join('')}</div></section>` : ''}
            <section><h4>ครัวของน้อง</h4><p class="muted">เลือกวัตถุดิบสองอย่าง ได้ขนมหนึ่งสูตร ทำแล้ว ${made.length} จาก ${all} สูตร</p><div class="ingr">${Object.entries(X.INGR).map(([k, v]) => `<button class="btn plain" data-h="cook-pick" data-v="${k}" aria-pressed="${cookSel.includes(k)}">${v[0]}</button>`).join('')}</div>
                <div class="two" style="margin-top:8px"><button class="btn berry" data-h="cook-go" data-v="user" ${cookSel.length === 2 ? '' : 'disabled'}>ทำเอง ${cookSel.length === 2 ? GD.useBag(home(), cookSel[0], cookSel[1], X.COOK_PRICE).price : X.COOK_PRICE} เหรียญ</button><button class="btn" data-h="cook-go" data-v="char" ${cookSel.length === 2 ? '' : 'disabled'}>ให้${nick}ทำ</button></div>
                ${made.length ? `<p class="muted" style="margin-top:8px">สูตรที่ทำเป็น: ${made.map(k => esc(X.RECIPES[k])).join(' ')}</p>` : ''}</section>
            <section><h4>บัตรประจำตัว</h4><button class="btn plain wide" data-h="go" data-v="idcard">ทำบัตรประจำตัวของ${nm(pet.name)}เป็นรูป</button></section>
            <section><h4>ตราความสำเร็จ ${bd.filter(b => b.on).length}/${bd.length}</h4><div class="badges">${bd.map(b => `<div class="${b.on ? 'on' : ''}">${ribbonIcon(b.on ? 'gold' : 'silver')}<small>${b.label}</small></div>`).join('')}</div></section>`;
    }
    /** มือถือ: แชทกับตัวละครตอนเขาไปทำงาน */
    /** ส่วนของหน้าแชทที่เปลี่ยนเมื่อมีข้อความใหม่ แยกไว้เพื่อวาดเฉพาะส่วน ช่องพิมพ์จะได้ไม่หลุดโฟกัส */
    function phoneBits(pet, who) {
        const h = home(), aw = W.away(h), list = Array.isArray(h.phone) ? h.phone : [], nick = nm(who.nick), chat = viaChat(), auto = chat || autoSms(), miss = W.missOf(h), lastMe = list.findLastIndex(m => m.by === 'u'); let day = '';
        const face = who.avatar ? `<img src="${esc(who.avatar)}" alt="">` : `<span>${esc(who.nick[0] || '?')}</span>`, dayOf = (m) => thDate(m.t, { day: 'numeric', month: 'short' });
        const art = (p) => petSVG({ species: p.species, color: p.color, pack: p.pack, stage: p.stage, mood: p.mood, bare: true });
        const bubble = (m, i) => { const d = dayOf(m), sep = d !== day ? `<p class="smsday">${d}</p>` : '', me = m.by === 'u', prev = list[i - 1], next = list[i + 1], first = !prev || prev.by !== m.by || dayOf(prev) !== d, last = !next || next.by !== m.by || dayOf(next) !== d; day = d;
            const seen = me && i === lastMe ? `${i < list.length - 1 || busy === 'sms' ? 'อ่านแล้ว' : 'ส่งแล้ว'} ` : '', mark = `${m.love || m.liked ? `<i class="lv" aria-label="กดใจแล้ว">${HEART}</i>` : ''}${m.kept ? `<i class="kp" aria-label="เก็บเป็นความทรงจำแล้ว">${ICON.pin}</i>` : ''}`;
            const body = m.call ? `<button class="bb callb" data-h="sms-pick" data-v="${esc(m.id)}">${ICON.call}<span><b>${m.call.dir === 'in' ? 'สายเข้า' : 'โทรออก'}</b><small>คุยกัน ${W.mmss(m.call.secs)} นาที</small></span></button>` : m.img ? `<button class="shot real" data-h="sms-pick" data-v="${esc(m.id)}" aria-label="รูปที่ส่ง${m.cap ? ` ${esc(m.cap)}` : ''}"><img src="${esc(m.img)}" alt="${esc(m.cap || '')}" loading="lazy"></button>` : m.stk ? `<button class="stk" data-h="sms-pick" data-v="${esc(m.id)}" aria-label="สติกเกอร์">${art(m.stk)}</button>` : m.pic?.group?.length ? `<button class="shot grp" data-h="sms-pick" data-v="${esc(m.id)}" aria-label="รูปรวมน้องทุกตัว">${[m.pic, ...m.pic.group].map(g => `<i>${art(g)}</i>`).join('')}</button>` : m.pic ? `<button class="shot" data-h="sms-pick" data-v="${esc(m.id)}" aria-label="รูปน้อง">${art(m.pic)}</button>` : `<button class="bb" data-h="sms-pick" data-v="${esc(m.id)}">${esc(m.text)}</button>`;
            return `${sep}<div class="b ${me ? 'me' : 'them'} ${first ? 'first' : ''} ${last ? 'last' : ''} ${m.id === selMsg ? 'sel' : ''}" data-id="${esc(m.id)}">${me ? '' : `<i class="av">${last ? face : ''}</i>`}<span class="bw">${body}${mark}</span></div>${last ? `<p class="bt ${me ? 'me' : 'them'}">${seen}${W.hm(m.t)}</p>` : ''}`; };
        const pets = app.pets(), tp = pets.find(p => p.id === trayPet) || pet;
        const sel = list.find(m => m.id === selMsg), moods = [['happy', 'ดีใจ'], ['normal', 'ปกติ'], ['sad', 'งอน'], ['sleep', 'ง่วง']];
        const tips = [...(aw && miss && miss.id === aw.id && !miss.told ? [['sms-quick', 'door', W.QUICK.door.label]] : []), ...(aw && !W.errandOf(h) ? [['go', 'errand', 'ฝากซื้อของ']] : []), ...(W.canPick(h) && !pet.asleep ? [['work-pick', '', `พา${nm(pet.name)}ไปรับ`]] : []), ...(auto ? [] : W.quickKeys(h).filter(k => k !== 'door' && k !== 'pic').map(k => ['sms-quick', k, W.QUICK[k].label]))];
        const todo = !busy && (chat ? W.unsent(h).length > 0 : W.owed(h) && (err || !auto));
        return { face, nick, auto, chat,
            stat: busy === 'sms' ? (chat ? 'กำลังเขียนต่อในแชทหลัก…' : 'กำลังพิมพ์…') : aw ? `อยู่ที่ทำงาน กลับราว ${W.hm(W.eta(aw))}` : C.sitting(h) ? 'อยู่บ้านกับน้อง (เราออกมาข้างนอก)' : 'อยู่บ้าน',
            list: `${list.length ? list.map(bubble).join('') : `<p class="none">ยังไม่มีข้อความ ทัก${nick}ก่อนได้เลย</p>`}${busy === 'sms' ? `<div class="b them first last"><i class="av">${face}</i><span class="bw"><span class="bb">${thinking}</span></span></div>` : ''}`,
            tools: `${err ? `<p class="line bad">${esc(err)}</p>` : ''}${todo ? `<button class="btn wide" data-h="sms-ask">${chat ? 'ส่งเข้าแชทหลัก' : err ? 'ลองให้ตอบอีกครั้ง (1 คำขอ)' : `ให้${nick}ตอบ (1 คำขอ)`}</button>` : ''}`
                + (sel?.call ? `<p class="calltext">${esc(sel.text)}</p>` : '') + (sel ? `<div class="smsact" role="group" aria-label="จัดการข้อความ"><button data-h="sms-love" data-v="${esc(sel.id)}">${sel.love ? 'เลิกกดใจ' : 'กดใจ'}</button>${sel.text && !sel.kept ? `<button data-h="sms-keep" data-v="${esc(sel.id)}">เก็บเป็นความทรงจำ</button>` : ''}<button data-h="sms-drop" data-v="${esc(sel.id)}">ลบ</button><button data-h="sms-pick" data-v="">ปิด</button></div>` : '')
                + (tray ? `${pets.length > 1 ? `<div class="chips trayp" role="group" aria-label="เลือกน้อง">${pets.map(p => `<button data-h="sms-traypet" data-v="${esc(p.id)}" aria-pressed="${p === tp}">${nm(p.name)}</button>`).join('')}</div>` : ''}${trayAlbum ? `<div class="smsalb" role="group" aria-label="เลือกรูปจากอัลบั้ม">${h.photos.slice(-12).reverse().map(p => `<button data-h="sms-photo" data-v="${esc(p.id)}" aria-label="ส่งรูป${p.cap ? ` ${esc(p.cap)}` : ''}"><img src="${esc(p.url)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}<div class="smstray" role="group" aria-label="ส่งรูปหรือสติกเกอร์"><button class="ic" data-h="pick" data-v="sms"><span>${ICON.pic}</span>รูปจากเครื่อง</button>${h.photos.length ? `<button class="ic" data-h="sms-album" aria-pressed="${trayAlbum}"><span>${ICON.diary}</span>รูปจากอัลบั้ม</button>` : ''}<button class="ic" data-h="sms-quick" data-v="pic"><span>${ICON.look}</span>ถ่ายรูปน้อง</button>${pets.length > 1 ? `<button class="ic" data-h="sms-group"><span>${ICON.all}</span>ถ่ายรวมทุกตัว</button>` : ''}${moods.map(([k, l]) => `<button data-h="sms-stk" data-v="${k}"><span>${art({ species: tp.species, color: tp.color, pack: tp.pack, stage: G.stageOf(tp), mood: k })}</span>${l}</button>`).join('')}</div>` : '')
                + (tips.length && !sel && !tray ? `<div class="chips smsq">${tips.map(([k, v, l]) => `<button data-h="${k}" data-v="${v}">${l}</button>`).join('')}</div>` : ''),
            note: chat ? `ข้อความเข้าแชทหลัก ${nick}เขียนต่อเป็นบท แล้วข้อความที่ตอบกลับมาโผล่ที่นี่` : auto ? `คุยได้ทุกเรื่อง ${nick}ตอบในมือถือ (ครั้งละ 1 คำขอ) แชทหลักรู้เรื่องที่คุยกันด้วย` : 'ปุ่มสำเร็จรูปไม่ใช้โทเคน พิมพ์เองแล้วกดให้ตอบ (1 คำขอ)' };
    }
    function phonePage(pet, who) {
        const b = phoneBits(pet, who);
        return `<div class="phone" style="${lookCss()}"><div class="phead"><button class="iconbtn" data-h="go" data-v="apps" title="หน้าจอหลักของมือถือ" aria-label="หน้าจอหลักของมือถือ">${ICON.back}</button><i class="av big">${b.face}</i><div class="pn"><b>${b.nick}</b><small class="pstat" aria-live="polite">${b.stat}</small></div><button class="iconbtn" data-h="go" data-v="call" title="โทรหา${b.nick}" aria-label="โทรหา${b.nick}">${ICON.call}</button><button class="iconbtn" data-h="go" data-v="work" title="ตั้งค่ามือถือ" aria-label="ตั้งค่ามือถือและเวลางาน">${ICON.gear}</button></div>
            <div class="sms" role="log" aria-label="ข้อความ">${b.list}</div><div class="ptools">${b.tools}</div>
            <div class="smsin"><button class="iconbtn" data-h="sms-tray" title="ส่งรูปหรือสติกเกอร์" aria-label="ส่งรูปหรือสติกเกอร์">${ICON.plus}</button><input class="field" type="text" data-hin="sms" maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="ข้อความ" aria-label="พิมพ์ข้อความถึง${b.nick}" value="${esc(txt.sms || '')}"><button class="iconbtn go" data-h="sms-send" aria-label="ส่ง">${ICON.send}</button></div>
            <div class="smsmode" role="group" aria-label="ตอบที่ไหน"><button data-h="sms-where" data-v="phone" aria-pressed="${!b.chat}">แชทแยกในมือถือ</button><button data-h="sms-where" data-v="chat" aria-pressed="${b.chat}">เล่นในแชทหลัก</button></div><p class="smsnote">${b.note}</p></div>`;
    }
    /** หน้าจอหลักของมือถือ: รวมของที่เกี่ยวกับเราสองคนไว้เป็นแอป */
    const APPS = [['phone', 'แชท', 'chat', '#3E9C6C'], ['call', 'โทร', 'call', '#3A86C8'], ['feed', 'ไทม์ไลน์', 'paw', '#D9683F'], ['album', 'อัลบั้ม', 'pic', '#B87A12'], ['cam', 'กล้องที่บ้าน', 'look', '#5F63BF'], ['days', 'ปฏิทิน', 'cal', '#C2415F'],
        ['us', 'เราสองคน', 'heart', '#D2557A'], ['qa', 'คำถามวันนี้', 'ask', '#7E5BBF'], ['capsule', 'จดหมาย', 'mail', '#A86A34'], ['jar', 'กระปุก', 'jar', '#B8860B'], ['garden', 'สวน', 'sprout', '#4F9140'], ['work', 'ตั้งค่า', 'gear', '#6C7280']];
    function appsPage(pet, who) {
        const h = home(), nick = nm(who.nick), aw = W.away(h), list = Array.isArray(h.phone) ? h.phone : [], last = list.at(-1), un = W.unread(h), pets = app.pets();
        const face = who.avatar ? `<img src="${esc(who.avatar)}" alt="">` : `<span>${esc(who.nick[0] || '?')}</span>`;
        const badge = { phone: un, capsule: C2.dueCount(h), qa: C2.qaToday(h)?.mine ? 0 : 1, garden: GD.gardenOf(h).plots.filter(p => GD.ready(p)).length };
        const peek = !last ? `ยังไม่มีข้อความ ทัก${nick}ก่อนได้เลย` : `${last.by === 'u' ? 'เรา: ' : ''}${last.call ? `คุยโทรศัพท์ ${W.mmss(last.call.secs)} นาที` : last.stk ? 'สติกเกอร์' : last.pic || last.img ? 'ส่งรูป' : last.text}`;
        return `<div class="phone scr" style="${lookCss()}"><div class="scrtop"><button class="iconbtn" data-h="go" data-v="" title="กลับหน้าบ้าน" aria-label="กลับหน้าบ้าน">${ICON.back}</button><b class="scrclock" role="timer" aria-label="เวลาตอนนี้">${W.hm(Date.now())}</b><small>${thDate(Date.now(), { weekday: 'long', day: 'numeric', month: 'long' })}</small></div>
            <button class="scrnote" data-h="go" data-v="phone" aria-label="เปิดแชทกับ${nick}${un ? ` มี ${un} ข้อความใหม่` : ''}"><i class="av big">${face}</i><span><b>${nick}</b><small>${esc(peek)}</small></span><em>${last ? W.hm(last.t) : ''}${un ? `<i class="bdg">${un}</i>` : ''}</em></button>
            <div class="scrhome"><div class="scrpets">${pets.slice(0, 4).map(p => `<span>${u.petArt(p, { mood: G.status(p).mood })}</span>`).join('')}</div><p><b>${esc(H.andTh(pets.map(p => p.name)))}</b><small>${esc(G.space(aw ? `${who.nick}อยู่ที่ทำงาน กลับราว ${W.hm(W.eta(aw))}` : C.sitting(h) ? `${who.nick}ดูแลอยู่ที่บ้าน` : `อยู่บ้านกับ${who.nick}`))} · ${esc(pets.map(p => `${p.name}${G.status(p).th}`).join(' '))}</small></p></div>
            <div class="appgrid" role="group" aria-label="แอป">${APPS.map(([v, l, ic, col]) => `<button data-h="go" data-v="${v}"><i style="--app:${col}">${ic === 'heart' ? HEART : ICON[ic]}${badge[v] ? `<b class="bdg">${badge[v]}</b>` : ''}</i><span>${l}</span></button>`).join('')}</div></div>`;
    }
    /** โทรคุยกัน: ก่อนโทร สายเรียกเข้า กำลังต่อสาย และระหว่างคุย */
    function callPage(pet, who) {
        const h = home(), nick = nm(who.nick), c = call || (call = freshCall()), aw = W.away(h);
        const face = who.avatar ? `<img src="${esc(who.avatar)}" alt="">` : `<span>${esc(who.nick[0] || '?')}</span>`;
        const head = (line, cls = '') => `<div class="callwho ${cls}"><i class="av huge">${face}</i><b>${nick}</b><small aria-live="polite">${line}</small></div>`;
        if (c.state === 'talk') {
            const lastC = c.said.findLastIndex(x => x.by === 'c'), from = busy === 'call' ? Infinity : c.said.length - c.fresh, owe = busy !== 'call' && c.said.at(-1)?.by === 'u';
            return `<div class="phone callscr on" style="${lookCss()}"><div class="phead"><i class="av big">${face}</i><div class="pn"><b>${nick}</b><small>กำลังคุยสาย <span class="calltime" role="timer">${W.mmss((Date.now() - c.t0) / 1000)}</span></small></div><button class="callbtn end sm" data-h="call-end" title="วางสาย" aria-label="วางสาย">${ICON.hang}</button></div>
                <div class="calltalk" role="log" aria-label="สิ่งที่พูดในสาย">${c.said.map((x, i) => `<p class="${x.by === 'u' ? 'me' : 'them'}${i >= from ? ' new' : ''}${i === lastC && busy !== 'call' ? ' now' : ''}" style="--i:${Math.max(0, i - from)}">${esc(x.text)}</p>`).join('')}${busy === 'call' ? `<p class="them wait">${thinking}</p>` : ''}</div>
                <div class="ptools">${err ? `<p class="line bad">${esc(err)}</p>` : ''}${owe ? `<button class="btn wide" data-h="call-retry">ให้${nick}พูดต่อ (1 คำขอ)</button>` : ''}</div>
                <div class="smsin"><input class="field" type="text" data-hin="callsay" maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="พูดตอบ (1 คำขอ)" aria-label="พูดตอบ${nick}" value="${esc(txt.callsay || '')}" ${busy ? 'disabled' : ''}><button class="iconbtn go" data-h="call-say" aria-label="พูด" ${busy ? 'disabled' : ''}>${ICON.send}</button></div>
                <p class="smsnote">ไม่มีเสียง เป็นตัวหนังสือ วางสายแล้วเรื่องที่คุยถูกเก็บลงแชท</p></div>`;
        }
        if (c.state === 'ring') return `<div class="phone callscr" style="${lookCss()}">${head(c.dir === 'in' ? 'กำลังต่อสาย…' : 'กำลังโทรหา…', 'ringing')}<div class="callrow"><button class="callbtn end" data-h="call-end" aria-label="วางสาย">${ICON.hang}</button></div><p class="smsnote">รอ${nick}รับสาย</p></div>`;
        if (c.state === 'in') return `<div class="phone callscr" style="${lookCss()}">${head('โทรมา…', 'ringing')}<div class="callrow"><span><button class="callbtn end" data-h="call-no" aria-label="ไม่รับสาย">${ICON.hang}</button><small>ไม่รับ</small></span><span><button class="callbtn" data-h="call-yes" aria-label="รับสาย">${ICON.call}</button><small>รับสาย (1 คำขอ)</small></span></div></div>`;
        const logs = (Array.isArray(h.phone) ? h.phone : []).filter(m => m.call).slice(-4).reverse();
        return `<div class="phone callscr idle" style="${lookCss()}"><div class="scrtop"><button class="iconbtn" data-h="go" data-v="apps" title="หน้าจอหลักของมือถือ" aria-label="หน้าจอหลักของมือถือ">${ICON.back}</button></div>
            ${head(aw ? `อยู่ที่ทำงาน กลับราว ${W.hm(W.eta(aw))}` : C.sitting(h) ? 'อยู่บ้านกับน้อง' : 'อยู่บ้าน')}
            <div class="callform"><input class="field" type="text" data-hin="calltopic" maxlength="120" autocomplete="off" placeholder="อยากคุยเรื่องอะไร ไม่ใส่ก็ได้" aria-label="เรื่องที่อยากคุย" value="${esc(txt.calltopic || '')}">
                <div class="two wrapb"><button class="btn berry" data-h="call-out" ${busy ? 'disabled' : ''}>โทรหา${nick} (1 คำขอ)</button><button class="btn plain" data-h="call-in" ${busy ? 'disabled' : ''}>ให้${nick}โทรมา</button></div>
                ${err ? `<p class="line bad">${esc(err)}</p>` : ''}<p class="muted">ในสาย${nick}พูดยาวกว่าแชท คุยได้ทุกเรื่อง พูดตอบได้เรื่อย ๆ ครั้งละ 1 คำขอ ไม่มีเสียง เป็นตัวหนังสือ วางสายแล้วเรื่องที่คุยถูกเก็บลงแชท</p>
                ${logs.length ? `<h4>สายล่าสุด</h4>${logs.map(m => `<details class="calllog"><summary>${m.call.dir === 'in' ? 'สายเข้า' : 'โทรออก'} ${W.mmss(m.call.secs)} นาที <small>${thDate(m.t, { day: 'numeric', month: 'short' })} ${W.hm(m.t)}</small></summary><p>${esc(m.text)}</p></details>`).join('')}` : ''}</div></div>`;
    }
    /** วาดเฉพาะข้อความและแถบเครื่องมือของหน้าแชท ถ้าไม่ได้อยู่หน้าแชทก็วาดทั้งหน้าตามปกติ */
    function redrawPhone() {
        const el = page === 'phone' && u.active() ? u.body.querySelector('.phone') : null; if (!el || !app.pet()) { u.render(true); return; }
        const b = phoneBits(app.pet(), app.who()), l = el.querySelector('.sms'); el.querySelector('.pstat').textContent = b.stat; l.innerHTML = b.list; el.querySelector('.ptools').innerHTML = b.tools; el.querySelector('.smsnote').textContent = b.note; for (const x of el.querySelectorAll('[data-h=sms-where]')) x.setAttribute('aria-pressed', String((x.dataset.v === 'chat') === b.chat)); l.scrollTop = l.scrollHeight;
        if (W.markRead(home())) save(); u.refresh();
    }
    /** ฝากซื้อของตอนกลับบ้าน: ขนมของฝาก ของแต่งตัว หรือของแต่งบ้านที่ยังไม่มี */
    const errandItems = (pet, h) => [{ kind: 'treat', k: 'treat', label: 'ขนมของฝาก', en: `a treat for ${pet.name}`, price: W.TREAT_PRICE, pid: pet.id },
        ...Object.entries(WEAR).filter(([k, w]) => !w.from && w.price > 0 && !pet.owned.includes(k)).sort((a, b) => a[1].price - b[1].price).slice(0, 8).map(([k, w]) => ({ kind: 'wear', k, label: w.label, en: `${w.en} for ${pet.name}`, price: w.price, pid: pet.id })),
        ...Object.entries(H.DECOR).filter(([k, d]) => d.price > 0 && !h.owned.includes(k)).sort((a, b) => a[1].price - b[1].price).slice(0, 8).map(([k, d]) => ({ kind: 'decor', k, label: d.label, en: `${d.en} for the home`, price: d.price, pid: pet.id }))];
    function errandPage(pet, who) {
        const h = home(), nick = nm(who.nick), row = (it) => `<button class="row" data-h="errand-go" data-v="${it.kind}:${it.k}" ${it.price > pet.coins ? 'disabled' : ''}>${it.kind === 'wear' ? wearIcon(it.k) : ICON[it.kind === 'treat' ? 'cake' : 'home']}<span><b>${it.label}</b><small>${{ treat: 'ให้น้องกินตอนถึงบ้าน', wear: 'ของแต่งตัว', decor: 'ของแต่งบ้าน' }[it.kind]}</small></span>${u.price(it.price)}</button>`;
        return `${back(`ฝาก${nick}ซื้อของ`, 'phone')}<p class="muted">เลือกหนึ่งอย่าง ${nick}จะหิ้วกลับมาตอนเลิกงาน จ่ายเหรียญตอนฝาก มี ${pet.coins} เหรียญ</p><div class="list">${errandItems(pet, h).map(row).join('')}</div>`;
    }
    /** กล้องดูน้อง: ใช้ได้ตอนเราเป็นฝ่ายออกไปข้างนอก (ฝากเลี้ยง) */
    function camPage(pet, who) {
        const h = home(), sit = C.sitting(h), nick = nm(who.nick); if (!sit) return `${back('กล้องที่บ้าน')}<p class="muted">กล้องเปิดดูได้ตอนเราออกไปข้างนอกแล้วฝาก${nick}ดูแลน้อง (ปุ่ม "จะออกไปข้างนอก" ในหน้าบ้าน)</p>`;
        const v = W.camNow(sit.t, pet, who);
        return `${back('กล้องที่บ้าน')}<div class="camview"><svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${roomSVG(pet.room, daypart(), h.wall)}</svg><span class="campet">${u.petArt(pet, { mood: v.mood })}</span><i class="live">สด ${W.hm(Date.now())}</i></div>
            <p class="camcap">${esc(G.space(v.th))}</p><p class="muted">ภาพเปลี่ยนทุก 20 นาที อีก ${Math.max(1, Math.ceil((v.next - Date.now()) / 60e3))} นาทีจะเห็นอย่างอื่น</p>
            <button class="btn berry wide" data-h="cam-ask" ${busy ? 'disabled' : ''}>ทักไปถาม${nick}ว่าที่บ้านเป็นไงบ้าง (1 คำขอ)</button><button class="btn plain wide" data-h="go" data-v="phone" style="margin-top:8px">เปิดแชทกับ${nick}</button>`;
    }
    /** ไทม์ไลน์ของน้อง: โพสต์จากรูปในอัลบั้ม วันที่โตขึ้น ท่าที่ทำเป็น และเดตที่ไปด้วยกัน */
    /** ภาพประกอบสตอรี่จากที่ทำงาน วาดเองแบบง่าย */
    const storyArt = (k) => { const A0 = { coffee: ['#F3E3CF', '<ellipse cx="100" cy="92" rx="46" ry="9" fill="#D9BFA0"/><path d="M70 46h60l-6 40a8 8 0 0 1-8 7H84a8 8 0 0 1-8-7Z" fill="#fff"/><path d="M130 54h10a10 10 0 0 1 0 20h-13" fill="none" stroke="#fff" stroke-width="6"/><ellipse cx="100" cy="48" rx="29" ry="6" fill="#7A4B2A"/><path d="M90 30q-6-8 0-16M106 30q-6-8 0-16" fill="none" stroke="#C9B29A" stroke-width="3" stroke-linecap="round"/>'],
        desk: ['#E4ECF4', '<rect x="20" y="86" width="160" height="10" rx="3" fill="#B98B5E"/><rect x="58" y="34" width="84" height="46" rx="5" fill="#3A4660"/><rect x="64" y="40" width="72" height="34" rx="2" fill="#9CC9F2"/><rect x="92" y="80" width="16" height="7" fill="#3A4660"/><rect x="150" y="62" width="20" height="24" rx="2" fill="#FFFDF6"/><circle cx="160" cy="72" r="6" fill="#F2A65A"/><rect x="26" y="70" width="22" height="16" rx="2" fill="#F8D777"/>'],
        rain: ['#B9C8DA', '<rect x="30" y="16" width="140" height="88" rx="4" fill="#DDE7F1"/><path d="M100 16v88M30 60h140" stroke="#8FA3BA" stroke-width="4"/>' + Array.from({ length: 16 }, (_, i) => `<path d="M${42 + i * 8} ${24 + (i * 23) % 60}l-3 10" stroke="#7FA6CC" stroke-width="2.500" stroke-linecap="round"/>`).join('')],
        lunch: ['#F8E6C8', '<ellipse cx="100" cy="64" rx="62" ry="34" fill="#fff"/><ellipse cx="100" cy="62" rx="48" ry="25" fill="#F3EFE6"/><ellipse cx="84" cy="58" rx="20" ry="13" fill="#FFFDF6"/><circle cx="118" cy="54" r="11" fill="#F2A65A"/><ellipse cx="112" cy="72" rx="15" ry="7" fill="#6CCB8A"/><circle cx="92" cy="72" r="6" fill="#E0607F"/>'],
        sunset: ['#F6C89A', '<rect width="200" height="120" fill="#F6C89A"/><circle cx="100" cy="74" r="26" fill="#F8E7A8"/><rect y="74" width="200" height="46" fill="#C9836B"/><path d="M0 84q50-8 100 0t100 0v36H0Z" fill="#7B5A6B"/><rect x="14" y="40" width="22" height="80" fill="#5A4660"/><rect x="42" y="56" width="18" height="64" fill="#6B5470"/><rect x="150" y="48" width="24" height="72" fill="#5A4660"/>'] }[k] || ['#EEE', ''];
        return `<svg class="sart" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="120" fill="${A0[0]}"/>${A0[1]}</svg>`; };
    const hashN = (t) => [...String(t)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    function feedPosts() {
        const h = home(), pets = app.pets(), first = pets[0], out = [];
        for (const p of h.photos) out.push({ id: `p:${p.id}`, t: p.t, pet: first, text: p.cap || 'ถ่ายรูปกันวันนี้', url: p.url });
        for (const d of h.dates) out.push({ id: `t:${d.id}`, t: d.t, pet: first, text: `วันนี้ได้ไป${H.PLACES[d.place]?.label || 'เที่ยว'}ด้วยกัน` });
        for (const p of pets) {
            for (const d of p.diary) { if (d.kind === 'grow') out.push({ id: `d:${d.id}`, t: d.t, pet: p, text: d.text }); else if (/ทำท่า.+เป็นแล้ว/.test(d.text)) out.push({ id: `d:${d.id}`, t: d.t, pet: p, text: `วันนี้${d.text.match(/ทำท่า.+เป็นแล้ว/)[0]}` }); else if (d.kind === 'event' && d.text.includes('เพื่อนซี้')) out.push({ id: `d:${d.id}`, t: d.t, pet: p, text: d.text }); } }
        for (const st of Array.isArray(h.stories) ? h.stories : []) out.push({ id: `s:${st.id}`, t: st.t, by: 'c', text: st.text, art: st.art });
        return out.filter(x => x.t > 0).sort((a, b) => b.t - a.t).slice(0, 30);
    }
    function feedPage(who) {
        const h = home(), f = h.feed && typeof h.feed === 'object' ? h.feed : {}, likes = f.likes || {}, notes = f.notes || {}, nick = nm(who.nick), posts = feedPosts();
        const face = who.avatar ? `<img src="${esc(who.avatar)}" alt="">` : `<span>${esc(who.nick[0] || '?')}</span>`;
        const card = (p) => { const mine = !!likes[p.id], his = p.by !== 'c' && hashN(p.id) % 4 !== 0, n = notes[p.id];
            if (p.by === 'c') return `<article class="post story"><header><i class="av big">${face}</i><div><b>${nick}</b><small>${thDate(p.t, { day: 'numeric', month: 'short' })} ${W.hm(p.t)} จากที่ทำงาน</small></div></header>${storyArt(p.art)}<p>${esc(G.space(p.text))}</p><footer><button class="lk ${mine ? 'on' : ''}" data-h="feed-like" data-v="${esc(p.id)}" aria-pressed="${mine}">${HEART}<span>${mine ? 1 : 0}</span></button><button class="lk" data-h="story-reply" data-v="${esc(p.id)}">ตอบกลับในแชท</button></footer></article>`;
            return `<article class="post"><header><i class="av big">${u.petArt(p.pet, { mood: 'happy' })}</i><div><b>${nm(p.pet.name)}</b><small>${thDate(p.t, { day: 'numeric', month: 'short', year: '2-digit' })}</small></div></header>${p.url ? `<img src="${esc(p.url)}" alt="" loading="lazy">` : ''}<p>${esc(G.space(p.text))}</p>
                <footer><button class="lk ${mine ? 'on' : ''}" data-h="feed-like" data-v="${esc(p.id)}" aria-pressed="${mine}">${HEART}<span>${(mine ? 1 : 0) + (his ? 1 : 0)}</span></button><small>${[mine ? 'คุณ' : '', his ? nick : ''].filter(Boolean).join('กับ') || 'ยังไม่มีใครกดใจ'}${mine || his ? 'กดใจ' : ''}</small></footer>
                ${n ? `<p class="cm"><b>${nick}</b> ${esc(n.text)}</p>` : `<button class="btn plain wide" data-h="feed-note" data-v="${esc(p.id)}" ${busy ? 'disabled' : ''}>${busy === `fn:${p.id}` ? thinking : `ให้${nick}คอมเมนต์ (1 คำขอ)`}</button>`}</article>`; };
        return `${back('ไทม์ไลน์ของน้อง')}${err ? `<p class="line bad">${esc(err)}</p>` : ''}${posts.length ? posts.map(card).join('') : '<p class="muted">ยังไม่มีโพสต์ ถ่ายรูป ออกเดต หรือสอนท่าใหม่ แล้วจะขึ้นที่นี่</p>'}`;
    }
    // ---------- หน้าตาแชท ----------
    const LOOK_BG = { plain: { label: 'ตามธีม', css: 'var(--panel-2)' }, cream: { label: 'ครีม', css: '#F6EAD8' }, dots: { label: 'ชมพูจุด', css: 'radial-gradient(circle, #fff 2.5px, transparent 3px) 0 0 / 18px 18px, #F9D5DF' }, check: { label: 'ตารางมินต์', css: 'repeating-linear-gradient(90deg, #BFE3D3 0 11px, transparent 11px 22px), repeating-linear-gradient(0deg, #BFE3D380 0 11px, transparent 11px 22px), #EAF7F1' }, sky: { label: 'ฟ้า', css: 'linear-gradient(#CFE6FA, #EAF4FD)' }, night: { label: 'กลางคืน', css: 'radial-gradient(circle, #F8E7A8 1.2px, transparent 1.6px) 0 0 / 34px 34px, #252B55' } };
    const LOOK_ME = { theme: { label: 'ตามธีม', bg: 'var(--pri)', ink: 'var(--on-pri)' }, rose: { label: 'ชมพู', bg: '#E0607F', ink: '#fff' }, sky: { label: 'ฟ้า', bg: '#4F8FE0', ink: '#fff' }, mint: { label: 'มินต์', bg: '#3FA37C', ink: '#fff' }, lilac: { label: 'ม่วง', bg: '#8C6FD6', ink: '#fff' }, lemon: { label: 'เหลือง', bg: '#F5D563', ink: '#4A3A0C' }, ink: { label: 'ดำ', bg: '#3A343C', ink: '#fff' } };
    const look = () => { const l = app.settings.phoneLook && typeof app.settings.phoneLook === 'object' ? app.settings.phoneLook : {}; return { bg: Object.hasOwn(LOOK_BG, l.bg) ? l.bg : 'plain', me: Object.hasOwn(LOOK_ME, l.me) ? l.me : 'theme' }; };
    const lookCss = () => { const l = look(); return `--sms-bg:${LOOK_BG[l.bg].css};--sms-me:${LOOK_ME[l.me].bg};--sms-me-ink:${LOOK_ME[l.me].ink};${l.bg === 'night' ? '--sms-sub:#D8DBF0;--scr-ink:#F1F2FF;' : l.bg === 'plain' ? '' : '--sms-sub:#6A5560;--scr-ink:#3A2C33;'}`; };
    // ---------- ของเราสองคน: คำถามประจำวัน จดหมายถึงอนาคต กระปุกออม ----------
    function usPage(who) {
        const h = home(), q = C2.qaToday(h), j = C2.jarOf(h), caps = C2.capsules(h), row = (v, b, sm) => `<button class="row bk" data-h="go" data-v="${v}"><span><b>${b}</b><small>${sm}</small></span></button>`;
        return `${back('ของเราสองคน')}<div class="list">${row('qa', 'คำถามวันนี้', q ? (q.them ? 'ตอบครบทั้งสองคนแล้ว' : 'เราตอบแล้ว รอคำตอบของอีกคน') : 'ยังไม่ได้ตอบ')}${row('capsule', 'จดหมายถึงอนาคต', C2.dueCount(h) ? `ถึงวันเปิดแล้ว ${C2.dueCount(h)} ฉบับ` : caps.filter(c => !c.opened).length ? `ปิดผนึกไว้ ${caps.filter(c => !c.opened).length} ฉบับ` : 'เขียนแล้วปิดผนึกไว้เปิดวันข้างหน้า')}${row('jar', 'กระปุกออมของบ้าน', `${j.saved} จาก ${C2.GOALS[j.goal].cost} เหรียญ เป้า: ${C2.GOALS[j.goal].label}`)}</div>`;
    }
    function qaPage(pet, who) {
        const h = home(), nick = nm(who.nick), q = C2.questionOf(Date.now(), pet.name), cur = C2.qaToday(h), old = (h.qa || []).filter(x => x !== cur).slice(-30).reverse();
        const card = (x) => `<div class="qa"><p class="qq">${esc(x.q)}</p><p><b>คุณ</b> ${esc(x.me)}</p>${x.them ? `<p><b>${nick}</b> ${esc(x.them)}</p>` : ''}<small>${thDate(x.t, { day: 'numeric', month: 'short', year: '2-digit' })}</small></div>`;
        return `${back('คำถามวันนี้', 'us')}<div class="qa now"><p class="qq">${esc(q.th)}</p><textarea class="field" data-hin="qa" maxlength="400" rows="3" placeholder="คำตอบของเรา" aria-label="คำตอบของเรา">${esc(txt.qa ?? cur?.me ?? '')}</textarea>
            <div class="two" style="margin-top:8px"><button class="btn berry" data-h="qa-save">${cur ? 'แก้คำตอบ' : `ตอบ ได้ ${C2.QA_COINS} เหรียญ`}</button>${cur ? `<button class="btn" data-h="qa-ask" ${busy ? 'disabled' : ''}>${busy === 'qa' ? thinking : cur.them ? `ให้${nick}ตอบใหม่ (1 คำขอ)` : `ให้${nick}ตอบ (1 คำขอ)`}</button>` : ''}</div>
            ${cur?.them ? `<p style="margin-top:9px"><b>${nick}</b> ${esc(cur.them)}</p>` : ''}</div>${err ? `<p class="line bad">${esc(err)}</p>` : ''}
            ${old.length ? `<h4 style="margin:14px 0 6px">สมุดคำตอบ</h4>${old.map(card).join('')}` : '<p class="muted" style="margin-top:10px">คำถามเปลี่ยนทุกวัน คำตอบเก่าเก็บไว้ให้ย้อนอ่านที่นี่</p>'}`;
    }
    function capsulePage(who) {
        const h = home(), nick = nm(who.nick), list = [...C2.capsules(h)].sort((a, b) => a.open - b.open), full = list.length >= C2.MAX_CAPSULES;
        const item = (c) => { const due = C2.capsuleDue(c), by = c.by === 'c' ? nick : 'คุณ';
            return c.opened ? `<div class="leaf cap"><p>${esc(c.text)}</p><small>${by} เขียนเมื่อ ${thDate(c.t)} เปิดอ่านเมื่อ ${thDate(c.opened)}</small><button class="iconbtn" data-h="cap-drop" data-v="${esc(c.id)}" title="${capWipe === c.id ? 'กดอีกครั้งเพื่อลบ' : 'ลบ'}" aria-label="ลบจดหมายนี้">${capWipe === c.id ? ICON.yes : ICON.close}</button></div>`
                : `<div class="ev cap ${due ? '' : 'soon'}"><p>จดหมายของ${by} ${due ? 'ถึงวันเปิดแล้ว' : `เปิดได้วันที่ ${thDate(c.open)} อีก ${C2.daysLeft(c)} วัน`}</p><div class="two">${due ? `<button class="btn berry" data-h="cap-open" data-v="${esc(c.id)}">เปิดอ่าน</button>` : ''}<button class="btn plain" data-h="cap-drop" data-v="${esc(c.id)}">${capWipe === c.id ? 'กดอีกครั้งเพื่อทิ้ง' : 'ทิ้งจดหมาย'}</button></div></div>`; };
        return `${back('จดหมายถึงอนาคต', 'us')}${full ? '<p class="muted">เก็บได้ 30 ฉบับ ลบฉบับที่เปิดแล้วก่อนจึงจะเขียนเพิ่มได้</p>' : `<div class="pad" style="--pp:#FFF6E0"><textarea data-hin="capsule" maxlength="1500" aria-label="เขียนจดหมาย" placeholder="เขียนถึงเราในวันข้างหน้า ปิดผนึกแล้วจะอ่านไม่ได้จนถึงวันเปิด">${esc(txt.capsule || '')}</textarea></div>
            <div class="chips" role="group" aria-label="เปิดอ่านอีกกี่วัน" style="margin:9px 0">${[7, 30, 100, 365].map(n => `<button data-h="cap-days" data-v="${n}" aria-pressed="${capDraft.days === n}">${n === 365 ? '1 ปี' : `${n} วัน`}</button>`).join('')}</div>
            <div class="two wrapb"><button class="btn berry" data-h="cap-seal">ปิดผนึกจดหมายของเรา</button><button class="btn" data-h="cap-ask" ${busy ? 'disabled' : ''}>${busy === 'cap' ? thinking : `ให้${nick}เขียนด้วย (1 คำขอ)`}</button></div>`}
            ${err ? `<p class="line bad">${esc(err)}</p>` : ''}${list.filter(c => !c.opened).map(item).join('')}${list.filter(c => c.opened).reverse().map(item).join('')}`;
    }
    function jarPage(pet, who) {
        const h = home(), j = C2.jarOf(h), g = C2.GOALS[j.goal], nick = nm(who.nick), pct = Math.min(100, Math.round(j.saved / g.cost * 100));
        return `${back('กระปุกออมของบ้าน', 'us')}<div class="jar"><div class="jarbar" role="meter" aria-valuemin="0" aria-valuemax="${g.cost}" aria-valuenow="${j.saved}" aria-label="ออมได้"><i style="width:${pct}%"></i></div><p><b>${j.saved}</b> จาก ${g.cost} เหรียญ</p></div>
            <div class="list">${Object.entries(C2.GOALS).map(([k, x]) => `<button class="row bk ${j.goal === k ? 'star' : ''}" data-h="jar-goal" data-v="${k}" aria-pressed="${j.goal === k}"><span><b>${x.label}</b><small>${x.cost} เหรียญ${j.done.includes(k) ? ` ทำไปแล้ว ${j.done.filter(d => d === k).length} ครั้ง` : ''}${x.frame ? ' ได้กรอบรูปทริปของเรา' : ''}</small></span></button>`).join('')}</div>
            ${C2.jarReady(h) ? `<button class="btn berry wide" data-h="jar-spend" style="margin-top:10px">ครบแล้ว ${g.label}</button>` : `<p class="muted" style="margin:10px 0 6px">หยอดจากเหรียญของ${nm(pet.name)} มี ${pet.coins} เหรียญ</p><div class="two">${[10, 50].map(n => `<button class="btn plain" data-h="jar-in" data-v="${n}" ${pet.coins < n ? 'disabled' : ''}>หยอด ${n}</button>`).join('')}<button class="btn plain" data-h="jar-in" data-v="${Math.min(pet.coins, g.cost - j.saved)}" ${pet.coins > 0 ? '' : 'disabled'}>หยอดเท่าที่ขาด</button></div>`}
            <label class="switch wide" style="margin-top:12px"><span>ค่าแรงของ${nick}เข้ากระปุก<small>เปิดไว้ ค่าแรงตอนกลับจากทำงานจะหยอดกระปุกแทนเข้ากระเป๋า</small></span><input type="checkbox" data-hset="jar-auto" ${j.auto ? 'checked' : ''}></label>`;
    }
    // ---------- สวนหลังบ้าน ----------
    const plotSVG = (p) => { const st = GD.stageOf(p), c = p ? GD.CROPS[p.k].c : '', leaf = (x, y, r, a) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .5}" fill="#6CCB8A" transform="rotate(${a} ${x} ${y})"/>`;
        return `<svg viewBox="0 0 80 64" aria-hidden="true"><ellipse cx="40" cy="52" rx="32" ry="9" fill="#8A6142"/><ellipse cx="40" cy="50" rx="28" ry="6.500" fill="#A77A55"/>${st < 0 ? '' : st === 0 ? '<circle cx="40" cy="48" r="2.500" fill="#5E4330"/>' : `<path d="M40 50V${50 - st * 9}" stroke="#4F9A52" stroke-width="3" stroke-linecap="round"/>${leaf(33, 46 - st * 5, 5 + st * 1.5, -28)}${leaf(47, 44 - st * 5, 5 + st * 1.5, 28)}${st >= 2 ? leaf(34, 50 - st * 8, 4 + st, -40) + leaf(46, 49 - st * 8, 4 + st, 40) : ''}${st === 3 ? (p.k === 'rice' ? `<path d="M40 22q9 1 10 10M40 22q-9 1-10 10" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>` : `<circle cx="31" cy="30" r="5.500" fill="${c}"/><circle cx="49" cy="29" r="5.500" fill="${c}"/><circle cx="40" cy="20" r="5.500" fill="${c}"/>`) : ''}`}</svg>`; };
    function gardenPage(pet) {
        const h = home(), g = GD.gardenOf(h), dry = GD.thirsty(h);
        const plot = (p, i) => `<div class="plot">${plotSVG(p)}${!p ? `<div class="chips">${Object.entries(GD.CROPS).map(([k, c]) => `<button data-h="gd-plant" data-v="${i}:${k}" ${pet.coins < GD.SEED ? 'disabled' : ''}>${c.label}</button>`).join('')}</div>` : GD.ready(p) ? `<button class="btn berry" data-h="gd-pick" data-v="${i}">เก็บ${GD.CROPS[p.k].label}</button>` : `<small>${GD.CROPS[p.k].label} รดน้ำแล้ว ${p.n} จาก ${GD.CROPS[p.k].need} วัน${dry.includes(i) ? '' : ' วันนี้รดแล้ว'}</small>`}</div>`;
        return `${back('สวนหลังบ้าน')}<p class="muted">เมล็ดละ ${GD.SEED} เหรียญ รดน้ำวันละครั้ง ผักโตใน 2 วัน ผลไม้กับข้าว 3 วัน เก็บแล้วได้ ${GD.YIELD} ชิ้น ใช้ลดราคาตอนทำขนมและข้าวกล่อง</p>
            <div class="plots">${g.plots.map(plot).join('')}</div><button class="btn berry wide" data-h="gd-water" ${dry.length ? '' : 'disabled'}>${dry.length ? `รดน้ำ ${dry.length} แปลง` : 'วันนี้รดน้ำครบแล้ว'}</button>
            <h4 style="margin:14px 0 6px">ตะกร้าจากสวน</h4><div class="bag">${Object.entries(GD.CROPS).map(([k, c]) => `<span><i style="background:${c.c}"></i>${c.label} <b>${g.bag[k]}</b></span>`).join('')}</div>`;
    }
    // ---------- เกมจับคู่ ----------
    const gameLeft = (pet) => Math.max(0, DAILY - (pet.gameDay === new Date().toDateString() ? pet.gameCoins || 0 : 0));
    function newMatch(pet) { const all = Object.keys(PACKS).filter(k => k !== pet.pack), picks = pet.pack && Object.hasOwn(PACKS, pet.pack) ? [pet.pack] : []; while (picks.length < 6 && all.length) picks.push(all.splice(Math.floor(Math.random() * all.length), 1)[0]);
        const cards = [...picks, ...picks].map(k => ({ k })); for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; } mg = { cards, open: [], done: [], moves: 0, lock: false, won: 0 }; }
    function matchPage(pet) {
        if (!mg) newMatch(pet); const over = mg.done.length === mg.cards.length;
        const face = (c, i) => { const up = mg.open.includes(i) || mg.done.includes(i); return `<button class="mc ${up ? 'up' : ''} ${mg.done.includes(i) ? 'ok' : ''}" data-h="mg-flip" data-v="${i}" aria-label="${up ? PACKS[c.k].label : 'การ์ดคว่ำ'}" ${up ? 'disabled' : ''}>${up ? petSVG({ species: PACKS[c.k].base, color: 0, pack: c.k, stage: 2, mood: 'happy', bare: true }) : ICON.paw}</button>`; };
        return `${back('เกมจับคู่')}<p class="muted">เปิดการ์ดทีละสองใบ หาน้องที่เหมือนกันให้ครบ 6 คู่ ยิ่งเปิดน้อยครั้งยิ่งได้เหรียญมาก วันนี้เก็บจากมินิเกมได้อีก ${gameLeft(pet)} เหรียญ</p>
            <div class="mgrid">${mg.cards.map(face).join('')}</div><p class="mgstat">เปิดไปแล้ว ${mg.moves} ครั้ง จับได้ ${mg.done.length / 2} คู่</p>${over ? `<div class="ev"><p>ครบทุกคู่ใน ${mg.moves} ครั้ง${mg.won ? ` ได้ ${mg.won} เหรียญ` : ''}</p><button class="btn berry" data-h="mg-new">เล่นอีกรอบ</button></div>` : ''}`;
    }
    // ---------- บัตรประจำตัวน้อง ----------
    function idPage(pet) { return `${back('บัตรประจำตัวน้อง', 'petbook')}<div class="bookbox"></div>${err ? `<p class="line bad">${esc(err)}</p>` : ''}<button class="btn berry wide" data-h="id-save" style="margin-top:10px">บันทึกเป็นรูป</button>`; }
    async function paintId(to = sheet) {
        const pet = app.pet(), who = app.who(), Wd = 900, Ht = 560, FONT = "'Pet Mali', sans-serif", c = to.getContext('2d'); if (!pet || !who) return;
        await document.fonts?.load(`700 30px ${FONT}`, 'กA').catch(() => {}); await document.fonts?.load(`500 30px ${FONT}`, 'กA').catch(() => {});
        to.width = Wd; to.height = Ht; const im = await F.load(u.petSrc(pet, 'happy')).catch(() => null);
        c.fillStyle = '#FFF8EC'; c.beginPath(); c.roundRect(0, 0, Wd, Ht, 34); c.fill(); c.save(); c.clip(); c.fillStyle = '#2F6F62'; c.fillRect(0, 0, Wd, 92);
        for (let i = 0; i < 26; i++) F.shape(c, 'paw', (i * 151) % Wd, 120 + (i * 97) % (Ht - 140), 1.1 + i % 3 * .4, 'rgba(47,111,98,.07)', i);
        c.restore(); c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = `700 34px ${FONT}`; c.fillText('บัตรประจำตัวน้อง', 40, 48); c.textAlign = 'right'; c.font = `500 22px ${FONT}`; c.fillText('Pet Together', Wd - 40, 50);
        c.fillStyle = '#F3E3C8'; c.beginPath(); c.roundRect(40, 124, 290, 320, 24); c.fill(); c.strokeStyle = '#2F6F62'; c.lineWidth = 4; c.stroke();
        if (im) { const s = Math.min(250 / im.width, 280 / im.height), w = im.width * s, hh = im.height * s; c.drawImage(im, 185 - w / 2, 430 - hh, w, hh); }
        const rows = [['ชนิด', G.space(ST.kindOf(pet))], ['วัย', G.STAGES[G.stageOf(pet)].label], ['นิสัย', G.TRAITS[pet.trait]?.label || ''], ['วันที่รับมา', thDate(pet.adoptedAt, { day: 'numeric', month: 'long', year: 'numeric' })], ['อยู่ด้วยกันมา', `${G.petDays(pet)} วัน`], ['ครอบครัว', G.space(`${who.user}กับ${who.nick}`)], ['ท่าที่ทำเป็น', G.knows(pet).map(k => G.TRICKS[k].label).join(' ') || 'กำลังฝึก']];
        c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#3A2A2E'; c.font = `700 52px ${FONT}`; c.fillText(F.wrapText(c, G.space(pet.name), 500, 1)[0], 366, 176);
        let y = 226; for (const [k, v] of rows) { c.font = `500 21px ${FONT}`; c.fillStyle = '#7D666B'; c.fillText(k, 366, y); c.font = `700 23px ${FONT}`; c.fillStyle = '#3A2A2E'; c.fillText(F.wrapText(c, v, 370, 1)[0] || '', 510, y); y += 37; }
        const code = `PT-${([...String(pet.id)].reduce((a, ch) => (a * 33 + ch.charCodeAt(0)) >>> 0, 5381) % 1e6).toString().padStart(6, '0')}`;
        c.fillStyle = '#2F6F62'; c.beginPath(); c.roundRect(40, 470, Wd - 80, 56, 16); c.fill(); c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.font = `700 24px ${FONT}`; c.fillText(code, 62, 499); c.textAlign = 'right'; c.font = `500 20px ${FONT}`; c.fillText(`ออกบัตรวันที่ ${thDate(Date.now(), { day: 'numeric', month: 'short', year: 'numeric' })}`, Wd - 62, 499);
    }
    /** ตั้งค่ามือถือ: ตอบอัตโนมัติ เวลางาน ส่งไปทำงานเอง เรียกกลับบ้าน ล้างแชท */
    function workPage(who) {
        const h = home(), p = W.planOf(h), aw = W.away(h), nick = nm(who.nick), n = Array.isArray(h.phone) ? h.phone.length : 0, box = W.boxOf(h), memo = W.memoOf(h), fresh = W.memoNew(h).length;
        return `${back('ตั้งค่ามือถือ', workBack)}
            <label class="switch wide" style="margin:4px 0 12px"><span>${nick}ตอบเองทุกครั้งที่เราส่ง<small>เรียกโมเดล 1 คำขอต่อการส่งหนึ่งครั้ง ปิดไว้จะได้ปุ่มข้อความสำเร็จรูปที่ไม่ใช้โทเคน แล้วกดให้ตอบเองเมื่อต้องการ</small></span><input type="checkbox" data-hset="sms-auto" ${autoSms() ? 'checked' : ''}></label>
            <label class="switch wide" style="margin:0 0 8px"><span>ทักเช้าและบอกฝันดี<small>${nick}ทักมาเองช่วงเช้ากับก่อนนอนตามเวลาจริง วันละครั้งต่อช่วง</small></span><input type="checkbox" data-hset="greet-on" ${C2.greetOn(h) ? 'checked' : ''}></label>
            ${C2.greetOn(h) ? `<label class="switch wide" style="margin:0 0 12px"><span>ให้ทักด้วยคำของ${nick}เอง<small>เรียกโมเดลเองตอนถึงเวลา วันละไม่เกิน 2 คำขอ ปิดไว้ = ข้อความสำเร็จรูป ไม่ใช้โทเคน</small></span><input type="checkbox" data-hset="greet-ai" ${C2.greetAi(h) ? 'checked' : ''}></label>` : ''}
            <h4 style="margin:0 0 6px">ให้${nick}รู้เรื่องจากแชทหลัก</h4><div class="chips" role="group" aria-label="จำนวนข้อความจากแชทหลักที่ส่งไปด้วย">${[[0, 'ไม่ส่ง'], [4, '4 ข้อความ'], [8, '8 ข้อความ'], [16, '16 ข้อความ']].map(([n2, l]) => `<button data-h="sms-story" data-v="${n2}" aria-pressed="${storyN() === n2}">${l}</button>`).join('')}</div>
            <p class="muted" style="margin:6px 0 12px">ข้อความล่าสุดของแชทหลักที่แนบไปตอนตอบแชทและตอนโทร ยิ่งมากยิ่งต่อเรื่องได้ดี แต่ใช้โทเคนเพิ่มราว 100 ต่อข้อความ ถ้าเปิดส่วนเสริม Summarize ของ SillyTavern ไว้ สรุปเรื่องจะถูกแนบไปด้วย</p>
            <h4 style="margin:0 0 6px">ความจำของมือถือ</h4><textarea class="field memo" data-hin="memo" maxlength="${W.MEMO_MAX}" rows="5" aria-label="สิ่งที่${nick}จำได้จากแชทในมือถือ" placeholder="ยังไม่มีความจำ กดปุ่มข้างล่างให้สรุปจากแชท หรือพิมพ์เองก็ได้ เช่น - เราชอบชาเขียวไม่หวาน">${esc(txt.memo ?? memo?.text ?? '')}</textarea>
            <div class="two wrapb" style="margin:6px 0"><button class="btn" data-h="memo-now" ${busy || !fresh ? 'disabled' : ''}>${busy === 'memo' ? thinking : `สรุปแชทเก็บไว้ (1 คำขอ)`}</button><button class="btn plain" data-h="memo-drop" ${memo ? '' : 'disabled'}>${memoWipe ? 'กดอีกครั้งเพื่อลบ' : 'ลบความจำ'}</button></div>
            <label class="switch wide" style="margin:0 0 6px"><span>สรุปเองเมื่อคุยครบ ${W.MEMO_EVERY} ข้อความ<small>เรียกโมเดลเอง 1 คำขอทุก ${W.MEMO_EVERY} ข้อความ ปิดไว้ = กดสรุปเองเมื่อต้องการ</small></span><input type="checkbox" data-hset="memo-auto" ${app.settings.phoneMemoAuto === true ? 'checked' : ''}></label>
            <p class="muted" style="margin:0 0 12px">${fresh ? `มี ${fresh} ข้อความที่ยังไม่ได้สรุป` : 'สรุปครบทุกข้อความแล้ว'} แชทเก็บได้ ${W.MAX_SMS} ข้อความล่าสุด ความจำนี้อยู่ต่อแม้ข้อความเก่าหลุดไปหรือล้างแชท ${nick}เห็นทุกครั้งที่ตอบและตอนโทร แก้เองได้${err && busy !== 'memo' && page === 'work' ? `</p><p class="line bad">${esc(err)}` : ''}</p>
            ${sees ? eye(who) : ''}
            <h4 style="margin:0 0 6px">หน้าตาแชท</h4><div class="swatches" role="group" aria-label="พื้นหลังแชท">${Object.entries(LOOK_BG).map(([k, v]) => `<button data-h="look-bg" data-v="${k}" aria-pressed="${look().bg === k}" title="${v.label}" aria-label="พื้นหลัง${v.label}" style="background:${v.css}"></button>`).join('')}</div>
            <div class="swatches" role="group" aria-label="สีฟองข้อความของเรา" style="margin-bottom:12px">${Object.entries(LOOK_ME).map(([k, v]) => `<button data-h="look-me" data-v="${k}" aria-pressed="${look().me === k}" title="${v.label}" aria-label="ฟองสี${v.label}" style="background:${v.bg}" class="dot"></button>`).join('')}</div>
            <h4 style="margin:0 0 6px">เวลางานของ${nick}</h4>
            <label class="switch wide" style="margin:0 0 10px"><span>ไปทำงานตามเวลา<small>ถึงเวลา${nick}จะออกไปทำงานเอง ทักมาระหว่างวัน แล้วกลับบ้านตอนเลิกงาน</small></span><input type="checkbox" data-hset="work-on" ${p.on ? 'checked' : ''}></label>
            <div class="two"><label class="f">เข้างาน<input class="field" type="time" data-hset="work-s" value="${W.fromMin(p.s)}"></label><label class="f">เลิกงาน<input class="field" type="time" data-hset="work-e" value="${W.fromMin(p.e)}"></label></div>
            <div class="chips" role="group" aria-label="วันทำงาน" style="margin-bottom:12px">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button data-h="work-day" data-v="${d}" aria-pressed="${p.days.includes(d)}">${W.DAYS[d]}</button>`).join('')}</div>
            ${aw ? `<div class="ev"><p>${esc(G.space(`ตอนนี้${who.nick}อยู่ที่ทำงาน กลับราว ${W.hm(W.eta(aw))}`))}</p><button class="btn berry" data-h="work-back">เรียกกลับบ้านเลย</button></div>`
            : `<p class="muted" style="margin-bottom:6px">หรือส่ง${nick}ไปทำงานตอนนี้</p><div class="two">${[2, 4, 8].map(n2 => `<button class="btn plain" data-h="work-out" data-v="${n2}">${n2} ชั่วโมง</button>`).join('')}</div>`}
            ${p.on ? (C2.offToday(h) ? `<p class="muted" style="margin-top:10px">วันนี้${nick}ลางาน อยู่บ้านทั้งวัน</p>` : `<button class="btn plain wide" data-h="work-off" style="margin-top:10px" ${C2.canOff(h) ? '' : 'disabled'}>${C2.canOff(h) ? `ให้${nick}ลางานวันนี้ (เดือนละครั้ง)` : 'เดือนนี้ลางานไปแล้ว'}</button>`) : ''}
            <h4 style="margin:14px 0 6px">ข้าวกล่องของ${nick}</h4>${box ? `<p class="muted">เตรียม${esc(box.name)}ไว้แล้ว ${nick}จะหยิบไปตอนออกไปทำงานครั้งหน้า</p>` : aw ? `<p class="muted">${nick}ออกไปแล้ว ทำข้าวกล่องได้อีกทีตอนอยู่บ้าน</p>` : `<p class="muted">เลือกวัตถุดิบสองอย่าง ทำไว้ก่อน${nick}ออกไปทำงาน ช่วงพักจะทักมาบอกว่าเป็นไง</p><div class="ingr">${Object.entries(X.INGR).map(([k, v]) => `<button class="btn plain" data-h="cook-pick" data-v="${k}" aria-pressed="${cookSel.includes(k)}">${v[0]}</button>`).join('')}</div><button class="btn berry wide" data-h="box-make" style="margin-top:8px" ${cookSel.length === 2 ? '' : 'disabled'}>ทำข้าวกล่อง ${cookSel.length === 2 ? GD.useBag(h, cookSel[0], cookSel[1], W.BOX_PRICE).price : W.BOX_PRICE} เหรียญ</button>`}
            <p class="muted" style="margin-top:10px">ใช้เวลาจริงของเครื่องนี้ ไปทำงานครบกะได้ค่าแรงชั่วโมงละ ${W.PAY} เหรียญ บางวัน${nick}อาจทำโอทีหรือเลิกเร็ว ระหว่างที่ไปทำงาน ปุ่มฝากดูแลกับทำด้วยกันจะพักไว้ ข้อความที่${nick}ทักมาเองตอนไปทำงานเป็นข้อความสำเร็จรูป ไม่ใช้โทเคน</p>
            ${n ? `<button class="btn plain wide" data-h="sms-clear" style="margin-top:10px">${wipe ? 'กดอีกครั้งเพื่อลบข้อความทั้งหมด' : `ล้างแชท (${n} ข้อความ)`}</button>` : ''}`;
    }
    function petbookPage(pet, who) {
        const now = Date.now(), last = C.lastCheck(pet), no = C.cantCheck(pet), sh = C.shots(pet), next = sh.find(s => !s.t), shown = [...sh.filter(s => s.t).slice(-3), ...(next ? [next] : [])], ms = C.marks(pet).slice(-7), sz = C.sizeOf(pet), ill = Object.keys(C.health(pet).ill).length, top = Math.max(sz.cm, ...ms.map(m => m.cm)) * 1.12, y = (cm) => 172 - cm / top * 150, today = ms.some(m => m.day === H.dayKey(now, 0));
        const door = `<svg viewBox="0 0 320 184" aria-hidden="true"><rect x="18" y="6" width="26" height="172" rx="4" fill="#E8D5B5"/><rect x="18" y="6" width="26" height="172" rx="4" fill="none" stroke="#B9966A" stroke-width="2"/><path d="M0 178h320" stroke="#B9966A" stroke-width="3"/>${ms.map((m, i) => `<path d="M22 ${y(m.cm)}h${i === ms.length - 1 ? 34 : 24}" stroke="${i === ms.length - 1 ? '#C8466B' : '#7A5A3A'}" stroke-width="${i === ms.length - 1 ? 3 : 2}" stroke-linecap="round"/>`).join('')}${ms.slice(-5).reverse().map((m, i) => `<text x="70" y="${28 + i * 24}" font-size="13" font-weight="${i ? 500 : 700}" fill="currentColor" opacity="${i ? .75 : 1}">${dayTh(m.day)}   ${m.cm} ซม.   ${m.kg} กก.</text>`).join('')}</svg>`;
        const trick = (k) => { const T0 = G.TRICKS[k], n = G.trickProgress(pet, k), done = n >= T0.need, cur = G.learning(pet) === k; return `<div class="row trk ${done ? 'done' : ''}"><b>${T0.label}</b><span class="pips">${Array.from({ length: T0.need }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span><small>${done ? `ทำเป็นแล้ว${{ u: ' คุณสอน', c: ` ${esc(who.nick)}สอน`, b: ' สอนด้วยกัน' }[pet.trickBy?.[k]] || ''}` : cur ? 'กำลังฝึก' : 'ยังไม่ได้เริ่ม'}</small></div>`; };
        return `${back(`สมุดของ${esc(G.space(pet.name))}`)}<div class="pb">
            <section><h4>หาหมอ</h4><p class="muted">${last ? `ตรวจสุขภาพล่าสุด ${dayTh(last)}` : 'ยังไม่เคยไปตรวจสุขภาพ'}${ill ? ` เคยป่วย ${ill} ครั้ง` : ''}</p>${C.immune(pet, now) ? `<p class="muted">มีภูมิคุ้มกันถึง ${thDate(pet.immune, { day: 'numeric', month: 'short' })} ช่วงนี้ไม่ป่วยง่าย</p>` : ''}
                <button class="btn wide" data-h="vet-check" ${no ? 'disabled' : ''}>${pet.sick ? 'พาไปหาหมอ รักษาให้หาย' : 'พาไปตรวจสุขภาพ'} ${C.CHECK.price} เหรียญ</button>${no ? `<p class="muted why">${esc(no)}</p>` : ''}
                <div class="list" style="margin-top:9px">${shown.map(s => { const w = C.cantShot(pet, s.k, now); return `<div class="row trk ${s.t ? 'done' : ''}"><b>${s.label}</b><small>${s.t ? `ฉีดแล้ว ${thDate(s.t, { day: 'numeric', month: 'short', year: '2-digit' })}` : s.in > 0 ? `ถึงกำหนดอีก ${s.in} วัน` : esc(w) || 'ถึงกำหนดแล้ว'}</small>${s.t || s.in > 0 ? '' : `<button class="btn plain" data-h="vet-shot" data-v="${s.k}" ${w ? 'disabled' : ''}>ฉีด ${C.SHOT_PRICE}</button>`}</div>`; }).join('')}</div></section>
            <section><h4>ส่วนสูงและน้ำหนัก</h4><p class="muted">ตอนนี้สูง ${sz.cm} ซม. หนัก ${sz.kg} กก.${ms.length > 1 ? ` โตขึ้น ${Math.max(0, Math.round((sz.cm - ms[0].cm) * 10) / 10)} ซม. ตั้งแต่ขีดแรก` : ''}</p><div class="door">${ms.length ? door : '<p class="none">ยังไม่มีขีดที่ขอบประตู</p>'}</div><button class="btn wide" data-h="measure" ${today ? 'disabled' : ''}>${today ? 'วันนี้ขีดไปแล้ว' : 'ขีดวัดส่วนสูงวันนี้'}</button></section>
            <section><h4>รอยเท้า</h4><div class="pawrow">${C.paws(pet).map(p => `<div class="${p.t ? 'on' : ''}">${pawSVG(p.t ? 'var(--acc)' : 'var(--line)')}<b>${G.STAGES[p.st].label}</b><small>${p.t ? thDate(p.t, { day: 'numeric', month: 'short', year: '2-digit' }) : 'รอถึงวัยนี้'}</small></div>`).join('')}</div><p class="muted">ปั๊มให้เองครั้งแรกที่เปิดสมุดในแต่ละวัย และไปอยู่ในสมุดความทรงจำด้วย</p></section>
            <section><h4>ท่าที่ทำเป็น</h4><div class="list">${Object.keys(G.TRICKS).map(trick).join('')}</div><p class="muted">ฝึกจากแท็บเลี้ยง เล่น แล้วเลือกสอนท่าใหม่ นับวันละครั้ง</p></section>${extraSections(pet, who)}</div>`;
    }
    function goalsPage() {
        const v = C.goalView(home(), app.pets()), n = v.filter(g => g.t).length;
        return `${back('อยากทำด้วยกัน')}<p class="muted">ทำแล้ว ${n} จาก ${v.length} ข้อ ครบ ${C.BADGE_AT.medal} ข้อได้ตราเหรียญติดปกสมุด ครบทุกข้อได้มงกุฎ</p><div class="list goals">${v.sort((a, b) => !!a.t - !!b.t).map(g => `<div class="row trk ${g.t ? 'done' : ''}"><i class="chk">${g.t ? ICON.yes : ''}</i><b>${g.label}</b><small>${g.t ? thDate(g.t, { day: 'numeric', month: 'short', year: '2-digit' }) : g.of > 1 ? `${g.n}/${g.of}` : ''}</small></div>`).join('')}</div>`;
    }

    // ---------- แม่เหล็กตู้เย็น และการ์ดอวยพร ----------
    const magIcon = (k) => (k.startsWith('d:') ? `<i class="mag">${A.dateSVG(k.slice(2))}</i>` : `<i class="mag f">${A.itemIcon(S.FESTS[k.slice(2)].gift)}</i>`);
    function magnetsPage() {
        const h = home(), got = H.magnetsOf(h), all = H.allMagnets();
        const rb = (Array.isArray(h.ribbons) ? h.ribbons : []).filter(r => r && Object.hasOwn(H.RANKS, r.rank)).slice(-12).reverse();
        return `${back('แม่เหล็กตู้เย็น')}${rb.length ? `<p class="lead" style="margin-top:0">ริบบิ้นจากงานประกวด</p><div class="things">${rb.map(r => `<div class="thing"><span class="ic">${ribbonIcon(r.rank)}</span><b>${esc(G.space(String(r.pet || '')))}</b><small>${H.RANKS[r.rank].label} ${thDate(r.t, { day: 'numeric', month: 'short', year: '2-digit' })}</small></div>`).join('')}</div><p class="lead">แม่เหล็ก</p>` : ''}<p class="muted">ไปเที่ยวที่ไหนครั้งแรก หรือฉลองเทศกาลไหนครั้งแรก ได้แม่เหล็กของที่นั่นมาติดตู้เย็น เก็บแล้ว ${got.length} จาก ${all.length} อัน</p><div class="things">${all.map(k => { const on = got.includes(k), d = k.startsWith('d:'), l = d ? H.PLACES[k.slice(2)].label : S.FESTS[k.slice(2)].label; return `<div class="thing ${on ? '' : 'locked'}"><span class="ic">${magIcon(k)}</span><b>${l}</b><small>${on ? 'ติดตู้เย็นแล้ว' : d ? 'ไปเดตที่นี่' : 'ฉลองเทศกาลนี้'}</small></div>`; }).join('')}</div>`;
    }
    function cardPage(who) {
        const p = home().photos.find(x => x.id === card.photo); if (!p) { page = 'album'; return albumPage(); }
        return `${back('การ์ดอวยพร', 'photo')}<div class="bookbox"></div>${err ? `<p class="line bad">${esc(err)}</p>` : ''}<div class="chips" style="margin:9px 0">${Object.entries(BK.CARDS).map(([k, [l]]) => `<button data-h="card-kind" data-v="${k}" aria-pressed="${card.kind === k}">${l}</button>`).join('')}</div>
            <textarea class="field" data-hin="cardmsg" maxlength="120" rows="3" aria-label="ข้อความในการ์ด" placeholder="เขียนถึง${nm(who.nick)}">${esc(card.msg)}</textarea>
            <div class="two" style="margin-top:9px"><button class="btn berry" data-h="card-save">บันทึกเป็นรูป</button><button class="btn" data-h="card-keep" ${busy ? 'disabled' : ''}>${busy === 'snap' ? 'กำลังเก็บ…' : 'เก็บเข้าอัลบั้ม'}</button></div>
            <p class="muted" style="margin-top:9px">เก็บเข้าอัลบั้มแล้วกด "ส่งให้${nm(who.nick)}ดูในแชท" ได้เหมือนรูปอื่น</p>`;
    }
    let cardTimer = 0;
    const paintCard = (to = sheet) => { const p = home().photos.find(x => x.id === card.photo), who = app.who(); return p ? BK.drawCard(to, { kind: card.kind, msg: card.msg, photo: p.url, from: who.user, to: who.nick, load: F.load }).catch(e => console.error('[Pet Together]', e)) : null; };

    // ---------- ไดอารี่ของตัวละคร และสรุปปี ----------
    function journalPage(who) {
        const h = home(), done = H.journalDone(h), list = [...(h.journal || [])].reverse();
        return `${back(`ไดอารี่ของ${nm(who.nick)}`)}<button class="btn berry wide" data-h="journal-write" ${busy || done ? 'disabled' : ''}>${busy === 'journal' ? 'กำลังเขียน…' : done ? 'วันนี้เขียนแล้ว พรุ่งนี้มาอ่านใหม่' : `ให้${nm(who.nick)}เขียนถึงวันนี้ (1 คำขอ)`}</button>
            <p class="muted" style="margin-top:8px">${nm(who.nick)}อ่านแชทของวันนี้ไม่เกิน 30 ข้อความ แล้วเขียนจากมุมของตัวเอง วันละหนึ่งหน้า เก็บเข้าสมุดความทรงจำให้ด้วย</p>${err ? `<p class="line bad">${esc(err)}</p>` : ''}
            ${busy === 'journal' ? `<div class="leaf"><p>${thinking}</p></div>` : ''}${list.map(j => `<div class="leaf ${j.id === seen ? 'fresh' : ''}"><b>${thDate(j.t, { weekday: 'long', day: 'numeric', month: 'long' })}</b><p>${esc(j.text)}</p><button class="iconbtn" data-h="journal-drop" data-v="${esc(j.id)}" title="ฉีกหน้านี้ออก" aria-label="ฉีกหน้านี้ออก">${ICON.close}</button></div>`).join('')}`;
    }
    /** ช่วงที่เลือกดูได้: ปีตั้งแต่เริ่มมีบ้าน (ไม่เกิน 6) หรือ 12 เดือนล่าสุด */
    const keysOf = (mode) => { const since = home().since, d = new Date(); if (mode === 'year') { const a = new Date(since).getFullYear(), b = d.getFullYear(); return Array.from({ length: Math.min(6, b - a + 1) }, (_, i) => String(b - i)).reverse(); } return Array.from({ length: 12 }, (_, i) => new Date(d.getFullYear(), d.getMonth() - i, 1)).filter(m => +new Date(m.getFullYear(), m.getMonth() + 1, 1) > since).map(m => H.monthKey(+m)).reverse(); };
    /** ต้นปีหรือต้นเดือน เปิดช่วงที่เพิ่งจบให้ก่อน */
    const defKey = (mode) => { const d = new Date(), ks = keysOf(mode), prev = ks.at(-2); return prev && (mode === 'year' ? d.getMonth() === 0 && d.getDate() <= 10 : d.getDate() <= 3) ? prev : ks.at(-1); };
    const spanName = (key) => (key.length === 4 ? `ปี ${+key + 543}` : thDate(H.rangeOf(key)[0], { month: 'long', year: 'numeric' }));
    function recapPage(who) {
        const h = home(), ks = keysOf(rc.mode), yr = rc.mode === 'year'; if (!ks.includes(rc.key)) rc.key = defKey(rc.mode); const has = !!h.recap?.[rc.key]?.letter, fz = !!h.recap?.[rc.key]?.frozen;
        return `${back('สรุปของเรา')}${seg('recap-mode', { year: 'รายปี', month: 'รายเดือน' }, rc.mode)}${ks.length > 1 ? `<div class="chips" style="margin:10px 0 0">${ks.map(k => `<button data-h="recap-pick" data-v="${k}" aria-pressed="${k === rc.key}">${yr ? +k + 543 : thDate(H.rangeOf(k)[0], { month: 'short', year: '2-digit' })}</button>`).join('')}</div>` : ''}<div class="bookbox" style="margin-top:10px"></div>${err ? `<p class="line bad">${esc(err)}</p>` : ''}
            <button class="btn berry wide" data-h="recap-save" style="margin-top:8px">บันทึกเป็นรูป</button><button class="btn wide" data-h="recap-letter" ${busy ? 'disabled' : ''} style="margin-top:8px">${busy === 'letter' ? 'กำลังเขียน…' : `ให้${nm(who.nick)}เขียน${has ? 'ใหม่' : yr ? 'จดหมายปิดท้ายปี' : 'ถึงเดือนนี้'} (1 คำขอ)`}</button>
            <p class="muted" style="margin-top:9px">${fz ? `ตัวเลขของ${esc(spanName(rc.key))} ล็อกไว้แล้ว ไม่เปลี่ยนอีก` : `ยังนับอยู่ จะล็อกตัวเลขให้เมื่อจบ${yr ? 'ปี' : 'เดือน'}`} ตัวเลขไม่เรียกโมเดล จำนวนข้อความนับจากแชทที่เปิดอยู่ เรื่องเด่นมาจากเรื่องที่ปักหมุดในไดอารี่</p>`;
    }
    function recapOf(key) {
        const h = home(), pets = app.pets(), who = app.who(), s = H.recapStats(h, pets, key), cs = AI.chatStats(...H.rangeOf(key)), n = (v) => v.toLocaleString('th-TH');
        return { s, cs, tiles: [[n(s.days), 'วันที่อยู่ด้วยกัน'], cs.msgs && [n(cs.msgs), 'ข้อความในแชทนี้'], cs.days && [n(cs.days), 'วันที่คุยกันในแชทนี้'], [n(s.dates), 'ครั้งที่ไปเดต'], [n(s.photos), 'รูปที่ถ่ายเก็บไว้'], s.fests && [n(s.fests), 'เทศกาลที่ฉลอง'], s.visits && [n(s.visits), 'ครั้งที่เพื่อนมาเล่น'], s.notes && [n(s.notes), 'โน้ตบนตู้เย็น']].filter(Boolean).slice(0, 6), names: G.space(H.andTh([who.user, who.nick, ...pets.slice(0, 3).map(p => p.name)])) };
    }
    async function paintRecap(to = sheet) { const k = rc.key, r = recapOf(k), h = home(); return BK.drawRecap(to, { cover: book().cover, load: F.load, pets: app.pets().map(p => u.petSrc(p)), title: `${spanName(k)}ของเรา`.replace(/(\d)ของ/, '$1 ของ'), bestTitle: k.length === 4 ? 'เรื่องเด่นของปี' : 'เรื่องเด่นของเดือน', names: r.names, tiles: r.tiles, best: r.s.best, letter: h.recap?.[k]?.letter || '', who: app.who().nick }); }
    /** รอโมเดลแล้วจดลงบ้านหลังเดิม แม้ผู้เล่นสลับแชทไปแล้ว */
    async function ask(kind2, call, keep) {
        if (busy) return; const paint = kind2 === 'sms' ? redrawPhone : () => u.render(true); busy = kind2; err = ''; paint(); const owner = app.pet().owner;
        try { for (let i = 0; i < 240 && AI.busyElsewhere(); i++) await new Promise(r => setTimeout(r, 500)); const t = await call(); if (!t) throw new Error('โมเดลตอบกลับมาว่างเปล่า ลองอีกครั้ง'); const h = app.houseOf(owner); if (h) { keep(h, t); save(); } } catch (e) { console.error('[Pet Together]', e); err = e?.message || String(e); }
        busy = ''; paint();
    }

    function notesPage(who) {
        const h = home();
        return `${back('ตู้เย็นของเรา')}<div class="pad" style="--pp:#FFF0A8"><textarea data-hin="note" maxlength="500" aria-label="เขียนโน้ต" placeholder="เขียนถึง${nm(who.nick)} เช่น คืนนี้กลับดึกนะ ฝากดูน้องด้วย">${esc(txt.note)}</textarea></div>
            <div class="two" style="margin:9px 0 4px"><button class="btn berry" data-h="ask" ${busy ? 'disabled' : ''}>แปะแล้วให้${nm(who.nick)}ตอบ</button><button class="btn plain" data-h="stick">แปะไว้เฉย ๆ</button></div>
            <p class="muted">ให้ตอบ = เรียกโมเดล 1 ครั้ง โน้ตที่แปะไว้${nm(who.nick)}จำได้ในแชทด้วย 3 วัน</p>
            ${err ? `<p class="line bad">${esc(err)}</p>` : ''}${busy === 'reply' ? `<div class="slip big" style="--pp:#fffaf0;--r:0deg"><span>${thinking}</span><small>${esc(who.nick)}</small></div>` : ''}
            ${h.mail ? `<button class="slip big" data-h="mail" style="--pp:#fffaf0;--r:0deg" ${busy ? 'disabled' : ''}><span>${busy === 'mail' ? thinking : `${nm(who.nick)}แปะโน้ตไว้ แตะเพื่อเปิดอ่าน`}</span></button>` : ''}
            ${h.notes.at(-1)?.by === 'user' && !busy ? `<button class="btn plain wide" data-h="answer">ให้${nm(who.nick)}ตอบโน้ตล่าสุด</button>` : ''}
            ${[...h.notes].reverse().map(n => `<div class="slip big ${n.id === seen ? 'fresh' : ''}" id="n-${esc(n.id)}" style="--pp:${tint(n)};--r:0deg"><span>${esc(n.text)}</span><small>${esc(n.by === 'char' ? n.who : 'คุณ')} ${thDate(n.t, { day: 'numeric', month: 'short' })}</small><button class="iconbtn" data-h="tear" data-v="${esc(n.id)}" title="ดึงออก" aria-label="ดึงโน้ตนี้ออก">${ICON.close}</button></div>`).join('')}`;
    }
    const seg = (name, list, cur) => `<div class="ages" role="group" style="grid-template-columns:repeat(${Object.keys(list).length},1fr)">${Object.entries(list).map(([k, l]) => `<button data-h="${name}" data-v="${k}" aria-pressed="${cur === k}">${l}</button>`).join('')}</div>`;
    const capNow = () => txt.cap ?? '';
    const picker = (k) => `<input type="file" accept="image/*" data-hfile="${k}" hidden>`;
    const descField = (v, who) => `<label class="f" style="margin:0 0 9px">ในรูปมีอะไร<small>${nm(who.nick)}รู้จักรูปนี้จากข้อความตรงนี้ เว้นว่างได้</small><textarea class="field" data-hin="desc" maxlength="400" rows="2" placeholder="เช่น เรากับ${nm(who.nick)}นั่งพิงกันที่ชายหาด น้องนอนอยู่บนตัก">${esc(v)}</textarea></label>`;
    const canShare = !!navigator.canShare && !!navigator.share && matchMedia('(pointer: coarse)').matches;
    const eye = (who) => (sees ? `<label class="switch wide" style="margin:11px 0"><span>แนบรูปจริงให้โมเดลดู<small>${app.settings.see !== false ? `ถ้าโมเดลมองรูปได้ ${nm(who.nick)}จะเห็นรูปเลย ถ้าขึ้นข้อผิดพลาดให้ปิดตรงนี้` : `${nm(who.nick)}จะรู้จากคำบรรยายข้างล่างอย่างเดียว`}</small></span><input type="checkbox" data-hset="see" ${app.settings.see !== false ? 'checked' : ''}></label>` : `<p class="muted" style="margin-top:9px">การเชื่อมต่อแบบ Text Completion ส่งรูปไม่ได้ ${nm(who.nick)}จะรู้จากคำบรรยายแทน</p>`);
    /** กรอบจำกัดเวลาที่ใช้ได้ตอนนี้: วันเล็ก ๆ ตามปฏิทิน กับวันเกิดของใครสักคนในบ้าน */
    const limited = () => { const h = home(), out = S.daysOn(), b = Object.entries(H.bdaysOf(h)).map(([, md]) => S.bdayLate(md)).filter(x => x && x.late <= 2).sort((x, y) => x.late - y.late)[0]; if (b) out.push({ id: 'bday', label: 'วันเกิด', key: `bday:${b.year}:${new Date().getMonth()}`, until: new Date(Date.now() + (2 - b.late) * 864e5) }); return out; };
    /** พื้นของภาพย่อกรอบ: ลายตาราง ลายทาง และขอบ วาดด้วย CSS ให้เห็นลายจริง */
    const frameBg = (f) => ({ check: `repeating-linear-gradient(90deg, ${f.c}99 0 7px, transparent 7px 14px), repeating-linear-gradient(0deg, ${f.c}99 0 7px, transparent 7px 14px), ${f.bg}`, stripe: `repeating-linear-gradient(90deg, ${f.c} 0 5px, transparent 5px 12px), ${f.bg}`, diag: `repeating-linear-gradient(45deg, ${f.c} 0 5px, transparent 5px 12px), ${f.bg}`, grid: `repeating-linear-gradient(90deg, ${f.c} 0 1px, transparent 1px 8px), repeating-linear-gradient(0deg, ${f.c} 0 1px, transparent 1px 8px), ${f.bg}`, line: `linear-gradient(${f.bg}, ${f.bg}) center / calc(100% - 12px) calc(100% - 12px) no-repeat, linear-gradient(${f.c}, ${f.c}) center / calc(100% - 8px) calc(100% - 8px) no-repeat, ${f.bg}`, scallop: `radial-gradient(circle at 50% 0, ${f.c} 0 4px, transparent 4.5px) 0 0 / 10px 100% repeat-x, radial-gradient(circle at 50% 100%, ${f.c} 0 4px, transparent 4.5px) 0 0 / 10px 100% repeat-x, ${f.bg}` }[f.art] || f.bg);
    /** กรอบนี้เลือกได้ไหม: กรอบเทศกาลใช้ได้ช่วงเทศกาลและตลอดไปหลังฉลองแล้ว กรอบวันเล็ก ๆ ใช้ได้เฉพาะช่วงของมัน */
    const frameOpen = (k) => { const f = F.FRAMES[k]; return !!f && (f.jar ? C2.jarOf(home()).done.includes(f.jar) : f.day ? limited().some(x => x.id === f.day) : !f.fest || S.opens().some(x => x.id === f.fest) || home().done.some(x => x.startsWith(`fest:${f.fest}:`))); };
    /** แบบที่เลือกไว้ในตู้ จำไว้ใช้ครั้งหน้า */
    const booth = () => { const b = app.settings.booth ||= {}, L = F.LAYOUTS[b.layout] ? b.layout : 'one', base = F.LAYOUTS[L].cells, c = b.cells?.[L]; return { layout: L, tone: F.TONES[b.tone] ? b.tone : 'warm', frame: frameOpen(b.frame) ? b.frame : 'white', mask: Object.hasOwn(F.MASKS, b.mask || '') ? b.mask : 'rect', overlay: art().frames.some(x => x.id === b.overlay) ? b.overlay : '', deco: F.STICKERS[b.deco] ? b.deco : 'none', names: b.names !== false, date: b.date !== false, brand: b.brand !== false, cells: base.map((k, i) => (F.SUBJECTS[c?.[i]] ? c[i] : k)) }; };
    const setBooth = (v) => { Object.assign(app.settings.booth ||= {}, v); app.save(); u.render(true); };
    /** ผนังและพื้นที่ใช้อยู่ ค่าแปลกปลอมถือเป็นค่าตั้งต้น */
    const wallOf = (f) => { const set = { c: WALLS, p: PAPERS, f: FLOORS }[f], v = home()?.wall?.[f]; return typeof v === 'string' && Object.hasOwn(set, v) ? v : { c: 'mint', p: 'stripe', f: 'wood' }[f]; };
    const TURN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.500 12a7.500 7.500 0 1 0 2.400-5.500"/><path d="M4.500 4v5h5"/></svg>';
    /** แถบปรับสติกเกอร์ที่เลือกอยู่ เกาะอยู่ใต้รูป */
    const stkBar = () => { const st = cam.stk[cam.sel]; if (!st) return ''; const b = (k, v, l, t) => `<button data-h="${k}" ${v ? `data-v="${v}"` : ''} aria-label="${l}" title="${l}">${t}</button>`;
        return `<div class="stkbar">${b('stk-size', '-1', 'เล็กลง', '−')}${b('stk-size', '1', 'ใหญ่ขึ้น', '+')}${b('stk-turn', '-1', 'หมุนซ้าย', TURN)}${b('stk-turn', '1', 'หมุนขวา', `<i class="flip">${TURN}</i>`)}${st.url ? '' : `<button data-h="stk-color" class="dot" style="--c:${esc(st.c)}" aria-label="เปลี่ยนสี" title="เปลี่ยนสี"></button>`}<button data-h="stk-del" class="txt">เอาออก</button>${F.TEXTED.includes(st.k) ? `<input class="field" data-hin="stktext" maxlength="24" aria-label="ข้อความบนสติกเกอร์" placeholder="ข้อความ" value="${esc(st.text || '')}">` : ''}</div>`; };
    const TABS = { grid: 'แบบ', tone: 'ฟิลเตอร์', frame: 'กรอบ', deco: 'ติดรูป', text: 'ข้อความ', faces: 'รูปคน' };
    /** กรอบและสติกเกอร์ที่ผู้เล่นอัปโหลดเอง เก็บในการตั้งค่า ใช้ได้ทุกบ้าน */
    const art = () => { const a = app.settings.art && typeof app.settings.art === 'object' ? app.settings.art : (app.settings.art = {}), ok = (l) => (Array.isArray(l) ? l.filter(x => x && typeof x.id === 'string' && typeof x.url === 'string') : []); a.frames = ok(a.frames); a.stickers = ok(a.stickers); return a; };
    /** วันที่มีหัวใจในปฏิทินของเดือนนี้: วันสำคัญ วันเกิด และวันครบรอบของน้อง */
    const marksNow = () => { const h = home(), m = new Date().getMonth() + 1, out = []; for (const d of h.days) { const [, mm, dd] = d.date.split('-').map(Number); if (mm === m) out.push(dd); } for (const md of Object.values(H.bdaysOf(h))) { const [mm, dd] = String(md).split('-').map(Number); if (mm === m) out.push(dd); } for (const p of app.pets()) { const a = new Date(p.adoptedAt); if (a.getMonth() + 1 === m) out.push(a.getDate()); } return out; };
    function cameraPage(pet, who) {
        const b = booth(), many = b.cells.length > 1; if (cam.at >= b.cells.length) cam.at = 0;
        const face = (k, i) => { const f = faces[i] || {}; return `<div class="who1"><button data-h="pick" data-v="${k}" title="เปลี่ยนรูป">${f.src ? `<img src="${esc(f.src)}" alt="" style="object-position:50% ${(f.y ?? .12) * 100}%">` : ICON.look}</button><span><b>${k === 'me' ? 'รูปเรา' : `รูป${nm(who.nick)}`}</b><button class="lk" data-h="pick" data-v="${k}">${f.own ? 'เปลี่ยนรูป' : 'อัปโหลด'}</button>${f.own ? `<button class="lk" data-h="unface" data-v="${k}">ใช้รูปโปรไฟล์</button><input type="range" min="0" max="100" value="${Math.round(f.y * 100)}" data-hface="${k}" aria-label="เลื่อนรูปขึ้นลง">` : ''}</span></div>`; };
        const chip = (h, v, l, on) => `<button data-h="${h}" data-v="${v}" aria-pressed="${on}">${l}</button>`, sw = (k, l) => `<label class="switch wide"><span>${l}</span><input type="checkbox" data-hset="${k}" ${b[k] ? 'checked' : ''}></label>`;
        const own = b.cells[cam.at] === 'own', panel = {
            grid: () => `<div class="grids">${Object.entries(F.LAYOUTS).map(([k, L]) => `<button data-h="layout" data-v="${k}" aria-pressed="${b.layout === k}"><span class="g" style="grid-template-columns:repeat(${L.cols},1fr);aspect-ratio:${L.cols * L.w}/${L.rows * L.h}">${'<i></i>'.repeat(L.cells.length)}</span>${L.label}</button>`).join('')}</div>
                <p class="lead">รูปทรงช่อง</p><div class="chips">${Object.entries(F.MASKS).map(([k, l]) => chip('mask', k, l, b.mask === k)).join('')}</div>
                <p class="lead">${many ? `ช่องที่ ${cam.at + 1} ถ่ายอะไร <small>แตะช่องในภาพเพื่อสลับ</small>` : 'ถ่ายอะไร'}</p><div class="chips">${Object.entries(F.SUBJECTS).map(([k, l]) => chip('subject', k, k === 'them' ? nm(who.nick) : l, b.cells[cam.at] === k)).join('')}</div>
                ${own ? `<div class="two" style="margin-top:9px"><button class="btn ${cam.own[cam.at] ? 'plain' : ''}" data-h="pick" data-v="own">${cam.own[cam.at] ? 'เปลี่ยนรูป' : 'เลือกรูปจากเครื่อง'}</button><button class="btn plain" data-h="withpet" aria-pressed="${cam.pet}">${cam.pet ? `เอา${nm(pet.name)}ออก` : `แปะ${nm(pet.name)}ลงในรูป`}</button></div>` : ''}`,
            tone: () => `<div class="tones">${Object.entries(F.TONES).map(([k, l]) => `<button data-h="tone" data-v="${k}" aria-pressed="${b.tone === k}"><canvas width="72" height="72" data-tone="${k}"></canvas>${l}</button>`).join('')}</div>`,
            frame: () => `<div class="tones">${Object.entries(F.FRAMES).filter(([k]) => frameOpen(k)).map(([k, f]) => `<button data-h="frame-set" data-v="${k}" aria-pressed="${b.frame === k}" class="${f.day ? 'lim' : ''}"><span class="fr" style="background:${frameBg(f)};color:${f.c || f.sub}">${f.art === 'heart' || f.art === 'star' || f.art === 'stitch' ? ICON.stroke : !f.art || ['check', 'stripe', 'diag', 'grid', 'line', 'scallop'].includes(f.art) ? '' : '<i></i><i></i><i></i><i></i>'}</span>${f.label}${f.day && limited().find(x => x.id === f.day) ? `<small>ถึง ${thDate(limited().find(x => x.id === f.day).until, { day: 'numeric', month: 'short' })}</small>` : ''}</button>`).join('')}</div><p class="lead">ลายมุมรูป</p><div class="chips">${Object.entries(F.STICKERS).map(([k, l]) => chip('deco', k, l, b.deco === k)).join('')}</div><p class="lead">กรอบของฉัน <small>ไฟล์ PNG พื้นใส ซ้อนทับทั้งใบ</small></p><div class="stks mine"><button class="none" data-h="ovl" data-v="" aria-pressed="${!b.overlay}">ไม่ใช้</button>${art().frames.map(a => `<span><button data-h="ovl" data-v="${esc(a.id)}" aria-pressed="${b.overlay === a.id}" aria-label="ใช้กรอบนี้"><img src="${esc(a.url)}" alt=""></button><button class="x" data-h="art-del" data-v="f:${esc(a.id)}" aria-label="ลบกรอบนี้">${ICON.close}</button></span>`).join('')}<button class="add" data-h="pick" data-v="ovl" aria-label="เพิ่มกรอบจากไฟล์">${ICON.plus}</button></div>`,
            deco: () => { return `<p class="muted" style="margin:0 0 8px">${cam.stk.length ? 'ลากบนรูปเพื่อย้าย แตะสติกเกอร์บนรูปเพื่อปรับขนาด หมุน หรือเอาออก' : 'แตะสติกเกอร์เพื่อวางลงรูป แล้วลากบนรูปเพื่อย้าย'}</p><div class="stks">${Object.entries(F.STICKER_SET).map(([k, [, l]]) => `<button data-h="stk-add" data-v="${k}" title="${l}" aria-label="วาง${l}"><canvas width="64" height="64" data-stk="${k}"></canvas></button>`).join('')}</div>${G.knows(app.pet()).length ? `<p class="lead">ตราท่าที่${esc(G.space(app.pet().name))}ทำเป็น</p><div class="chips">${G.knows(app.pet()).map(k => `<button data-h="stk-trick" data-v="${k}">${G.TRICKS[k].label}</button>`).join('')}</div>` : ''}<p class="lead">สติกเกอร์รูปวาด</p><div class="stks paint">${Object.entries(F.PSTICK).map(([k, l]) => `<button data-h="stk-paint" data-v="${k}" title="${l}" aria-label="วาง${l}"><img src="${F.pstickURL(k)}" alt="" loading="lazy"></button>`).join('')}</div><p class="lead">สติกเกอร์ของฉัน <small>ไฟล์ PNG พื้นใส</small></p><div class="stks mine">${art().stickers.map(a => `<span><button data-h="stk-own" data-v="${esc(a.id)}" aria-label="วางสติกเกอร์นี้"><img src="${esc(a.url)}" alt=""></button><button class="x" data-h="art-del" data-v="s:${esc(a.id)}" aria-label="ลบสติกเกอร์นี้">${ICON.close}</button></span>`).join('')}<button class="add" data-h="pick" data-v="stk" aria-label="เพิ่มสติกเกอร์จากไฟล์">${ICON.plus}</button></div>`; },
            text: () => `<input class="field" data-hin="cap" maxlength="80" style="margin:0 0 9px" aria-label="ข้อความใต้ภาพ" placeholder="เขียนใต้ภาพ" value="${esc(capNow(pet))}">${sw('names', 'ชื่อเรา แฟน และน้อง')}${sw('date', 'วันที่')}${sw('brand', 'ชื่อ Pet Together')}<div style="height:9px"></div>${descField(txt.desc ?? '', who)}`,
            faces: () => `<div class="faces2" style="margin:0">${face('them', 0)}${face('me', 1)}</div>`,
        }[cam.tab]();
        return `${back('ตู้สตูดิโอ', finale ? 'date' : 'album')}<div class="shotbox ${zap ? 'zap' : ''} ${cam.tab === 'deco' ? 'pin' : ''}">${cam.tab === 'deco' ? stkBar() : ''}</div>${err ? `<p class="line bad">${esc(err)}</p>` : ''}
            <div class="snapbar"><button class="btn berry wide" data-h="snap" ${busy ? 'disabled' : ''}>${busy === 'snap' ? 'กำลังล้างรูป…' : 'ถ่ายเก็บเข้าอัลบั้ม'}</button></div>
            ${seg('cam-tab', TABS, cam.tab)}<div class="studio">${panel}</div>
            <p class="muted" style="margin-top:10px">รูปเก็บไว้ใน SillyTavern ของคุณ จะส่งให้โมเดลก็ต่อเมื่อกดส่งเอง</p>${picker('me')}${picker('them')}${picker('own')}${picker('stk')}${picker('ovl')}`;
    }
    function albumPage() {
        const h = home();
        return `${back('โพลารอยด์')}<div class="pair"><button class="btn berry" data-h="go" data-v="camera">ถ่ายรูปใหม่</button><button class="btn" data-h="pick" data-v="own">อัปโหลดรูปของเรา</button></div>${picker('own')}${h.photos.length ? `<div class="album">${[...h.photos].reverse().map(p => `<button data-h="photo" data-v="${esc(p.id)}" style="--r:${tilt(p.id, 2.4)}deg"><img loading="lazy" src="${esc(p.url)}" alt="${esc(p.cap)}"></button>`).join('')}</div>${err ? `<p class="line bad">${esc(err)}</p>` : ''}<button class="btn plain wide" data-h="zip" ${busy === 'zip' ? 'disabled' : ''} style="margin-top:16px">${busy === 'zip' ? 'กำลังรวมไฟล์…' : `ส่งออกทั้งอัลบั้ม ${h.photos.length} รูป (zip)`}</button>` : '<p class="muted" style="margin-top:12px">ยังไม่มีรูป ถ่ายใบแรกด้วยกันเลย</p>'}`;
    }
    function photoPage(pet, who) {
        const p = home().photos.find(x => x.id === picked); if (!p) { page = 'album'; return albumPage(); }
        return `${back(thDate(p.t, { day: 'numeric', month: 'long', year: 'numeric' }), 'album')}<div class="one"><img src="${esc(p.url)}" alt="${esc(p.cap)}"></div>${err ? `<p class="line bad">${esc(err)}</p>` : ''}
            <button class="btn berry wide" data-h="show">ส่งให้${nm(who.nick)}ดูในแชท</button>${eye(who)}
            ${descField(txt.desc ?? p.desc ?? '', who)}${sees ? `<button class="btn wide" data-h="look" ${busy === 'look' ? 'disabled' : ''} style="margin-bottom:9px">${busy === 'look' ? 'กำลังดูรูป…' : 'ให้โมเดลดูรูปแล้วเขียนให้ (1 คำขอ)'}</button>` : ''}
            <button class="btn wide" data-h="card-new" style="margin-bottom:9px">ทำการ์ดอวยพรจากรูปนี้</button>
            <div class="two"><button class="btn plain" data-h="frame">${H.framed(home()) === p ? 'อยู่บนตู้เย็นแล้ว' : 'ติดตู้เย็นและใส่กรอบ'}</button><button class="btn" data-h="download">บันทึกรูป</button>${canShare ? '<button class="btn" data-h="share">แชร์</button>' : ''}<button class="btn plain" data-h="${busy === 'del' ? 'drop' : 'drop-ask'}">${busy === 'del' ? 'ลบเลย' : 'ลบ'}</button></div>`;
    }
    function routinePage() {
        const R = H.ROUTINES[kind];
        return `${back(R.ask)}<div class="list">${Object.entries(R.picks).map(([k, p]) => `<button class="row rt-pick" data-h="do-routine" data-v="${k}">${ICON[{ curtain: 'wake', cuddle: 'stroke', breakfast: 'feed', story: 'diary', hum: 'sleep', hold: 'stroke' }[k]] || ICON.paw}<b>${p.label}</b></button>`).join('')}</div><p class="muted" style="margin-top:9px">${kind === 'wam' || kind === 'wpm' ? 'เช้าหนึ่งรอบ เย็นหนึ่งรอบ ระหว่างทางอาจเจออะไรบางอย่าง' : 'วันละครั้ง ทำติดกันหลายวันได้เหรียญเพิ่ม'}</p>`;
    }
    function datesPage(pet) {
        const h = home();
        return `${back('วันนี้ไปไหนกันดี')}<div class="ways">${Object.entries(H.PLACES).filter(([k, p]) => H.placeOpen(k) || p.rain).sort((a, b) => !!b[1].fest - !!a[1].fest || !!b[1].cozy - !!a[1].cozy).map(([k, p]) => { const n = h.dates.filter(d => d.place === k).length, shut = !H.placeOpen(k); return `<button data-h="start" data-v="${k}" ${shut ? 'disabled class="shut"' : ''}><span class="pic">${A.dateSVG(k)}<i>${p.price ? ICON.coin + p.price : 'ฟรี'}</i></span><span class="cap"><b>${p.label}</b><small>${shut ? 'เปิดเฉพาะวันฝนตก' : p.cozy && !n ? 'ไม่ใช้เหรียญ ไม่ใช้พลัง ไปได้แม้น้องไม่สบาย' : p.fest ? (n ? `ไปมาแล้ว ${n} ครั้ง เฉพาะช่วงนี้` : 'ไปได้เฉพาะช่วงเทศกาลนี้') : n ? `ไปมาแล้ว ${n} ครั้ง` : `ครั้งแรกได้${H.DECOR[p.gift].label}`}</small></span></button>`; }).join('')}</div><p class="muted" style="margin-top:10px">มี ${pet.coins} เหรียญ ${esc(G.space(pet.name))}ใช้พลัง ${H.DATE_ENERGY}</p>`;
    }
    function datePage(pet, who) {
        const h = home(), b = h.date && H.beatView(h, [pet.name], who);
        if (finale) return `<div class="beat"><p>${esc(finale.said)}</p>${finale.gift ? `<div class="gift">${A.itemIcon(finale.gift)}<span>ได้<b>${H.DECOR[finale.gift].label}</b>กลับบ้านเป็นที่ระลึก เอาไปวางได้ในหน้าแต่งบ้าน</span></div>` : ''}${finale.rank ? `<div class="gift">${ribbonIcon(finale.rank)}<span>ได้<b>${H.RANKS[finale.rank].label}</b> ติดไว้บนตู้เย็นแล้ว${finale.rank === 'gold' ? ' และได้เหรียญชนะเลิศไว้ใส่ให้น้อง (แท็บร้าน)' : ''}</span></div>` : ''}${finale.coupon ? '<div class="gift"><span>ได้<b>คูปองลดครึ่งราคา</b> ใช้กับของแต่งบ้านชิ้นถัดไปที่ซื้อ</span></div>' : ''}${finale.wear ? '<div class="gift"><span>ช่างติด<b>โบว์</b>ให้ด้วย ถอดหรือเปลี่ยนได้ในแท็บร้าน</span></div>' : ''}<button class="btn berry wide" data-h="go" data-v="camera">ถ่ายรูปที่นี่</button><div class="two" style="margin-top:8px">${u.inChat() ? '<button class="btn" data-do="tell-now" data-busy>เล่าต่อในแชท</button>' : ''}<button class="btn plain" data-h="home">กลับบ้าน</button></div></div>`;
        if (!b) { page = 'dates'; return datesPage(pet); }
        return `<div class="beat">${busy === 'beat' && seen ? `<p class="was">${esc(seen)}</p>` : ''}<p><b>${esc(b.text)}</b></p><button class="btn berry wide" data-h="beat" data-v="a">${esc(b.a)}</button><button class="btn wide" data-h="beat" data-v="b">${esc(b.b)}</button></div>`;
    }
    function decorPage(pet) {
        const h = home(), here = H.itemsIn(h, pet), it = here.find(i => i.id === picked);
        const cell = ([k, d]) => { const own = h.owned.includes(k), n = here.filter(i => i.k === k).length; if (d.from && !own) return `<div class="thing locked"><span class="ic">${A.itemIcon(k)}</span><b>${d.label}</b><small>ได้จาก${d.from}</small></div>`; return `<button class="thing" data-h="thing" data-v="${k}" ${!own && (h.coupon ? Math.ceil(d.price / 2) : d.price) > pet.coins ? 'disabled' : ''}><span class="ic">${A.itemIcon(k, artOpts(h))}</span><b>${d.label}</b>${own ? `<small>${n ? `วางอยู่ ${n} ชิ้น` : 'แตะเพื่อวาง'}</small>` : u.price(h.coupon ? Math.ceil(d.price / 2) : d.price)}</button>`; };
        S.cfg.mode = app.settings.season; S.cfg.have = H.themesOf(h);
        const have = H.themesOf(h), locked = [...Object.entries(S.FESTS), ...Object.entries(S.DAYS)].filter(([k]) => !have.some(x => x.startsWith(`${k}@`))), cur = S.modeNow();
        const mode = `<label class="f season">ห้องตามเทศกาล<select class="field" data-hset="season">${[['auto', 'ตามวันจริง'], ['off', 'ไม่ต้องแต่ง'], ...have.map(k => [k, `${S.themeName(k)} ตลอด`])].map(([v, l]) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${l}</option>`).join('')}${locked.map(([k, f]) => `<option disabled>${f.label} ยังไม่ได้เก็บ</option>`).join('')}</select></label><p class="muted" style="margin:-4px 0 10px">ฉลองเทศกาลใหญ่ หรือเปิดบ้านในช่วงวันเทศกาลเล็ก จะเก็บธีมของปีนั้นไว้เลือกใช้ได้ตลอด เก็บแล้ว ${have.length} ธีม</p>`;
        return `${back('แต่งบ้านด้วยกัน')}${it ? `<div class="tools"><b>${H.DECOR[it.k].label}</b><button class="btn plain" data-h="size" data-v="-1" aria-label="เล็กลง">เล็กลง</button><button class="btn plain" data-h="size" data-v="1" aria-label="ใหญ่ขึ้น">ใหญ่ขึ้น</button><button class="btn plain" data-h="flip">กลับด้าน</button><button class="btn plain" data-h="put-away">เก็บ</button></div>` : `<p class="muted">${here.length ? 'ลากของในห้องเพื่อย้าย แตะเพื่อปรับ วางต่ำ ๆ จะอยู่หน้าน้อง' : 'ซื้อครั้งเดียว วางได้ทุกห้อง แตะของข้างล่างเพื่อวางในห้องนี้'}</p>`}
            ${!it && h.coupon ? '<p class="line" style="margin:0 0 9px">มีคูปองลดครึ่งราคา ใช้กับชิ้นถัดไปที่ซื้อ</p>' : ''}${it ? '' : mode}${!it && !pet.bg && (pet.room || 'living') === 'living' ? `<div class="wallp"><b>ผนังและพื้นห้องนั่งเล่น</b>${roomOpts.paint() ? `<div class="chips" role="group" aria-label="แบบของห้องนั่งเล่น"><button data-h="wall-own" data-v="0" aria-pressed="${!wallOwn(h.wall)}">ห้องรูปวาด</button><button data-h="wall-own" data-v="1" aria-pressed="${wallOwn(h.wall)}">เลือกสีเอง</button></div>` : ''}${roomOpts.paint() && !wallOwn(h.wall) ? '<p class="muted" style="margin:0">กด เลือกสีเอง เพื่อเปลี่ยนสีผนัง ลาย และพื้นแบบเดิม</p>' : `<div class="sw">${Object.entries(WALLS).map(([k, [l, c]]) => `<button data-h="wall" data-v="c:${k}" style="--c:${c}" title="ผนัง${l}" aria-label="ผนัง${l}" aria-pressed="${wallOf('c') === k}"></button>`).join('')}</div><div class="chips">${Object.entries(PAPERS).map(([k, l]) => `<button data-h="wall" data-v="p:${k}" aria-pressed="${wallOf('p') === k}">${l}</button>`).join('')}</div><div class="sw">${Object.entries(FLOORS).map(([k, [l, c]]) => `<button data-h="wall" data-v="f:${k}" style="--c:${c}" title="พื้น${l}" aria-label="พื้น${l}" aria-pressed="${wallOf('f') === k}"></button>`).join('')}</div>`}</div>` : ''}<div class="chips" role="group" aria-label="เลือกดูของตามชนิด" style="margin:0 0 9px">${[['all', 'ทั้งหมด'], ['mine', 'ที่มีแล้ว'], ['floor', 'วางพื้น'], ['wall', 'ติดผนัง'], ['keep', 'ของที่ระลึก']].map(([v, l]) => `<button data-h="decor-tab" data-v="${v}" aria-pressed="${decorTab === v}">${l}</button>`).join('')}</div><div class="things">${Object.entries(H.DECOR).filter(([k, d]) => ({ all: true, mine: h.owned.includes(k), floor: !d.wall && !d.from, wall: !!d.wall && !d.from, keep: !!d.from })[decorTab]).sort((a, b) => h.owned.includes(b[0]) - h.owned.includes(a[0])).map(cell).join('') || '<p class="muted" style="grid-column:1/-1">ยังไม่มีของในหมวดนี้</p>'}</div>`;
    }
    function daysPage(who) {
        const h = home(), cel = H.celebrations(h, app.pets(), Date.now(), app.who()), up = H.upcoming(h, app.pets(), Date.now(), app.who());
        return `${back('วันของเรา')}${cel.map(celHTML).join('')}
            <div class="list">${up.map(x => `<div class="row still cd"><span class="n"><b>${x.in}</b>วัน</span><b>${esc(G.space(x.th))}</b></div>`).join('')}</div>
            ${h.days.length ? `<h3>วันที่จดไว้</h3><div class="list">${h.days.map(d => { const n = H.elapsed(d); return `<div class="row still cd"><span class="n heart">${ICON.stroke}</span><span><b>${esc(d.name)}</b><small>${thDate(`${d.date}T12:00`, { day: 'numeric', month: 'long', year: 'numeric' })}${n > 0 ? ` ผ่านมา ${n.toLocaleString('th-TH')} วัน` : ''}</small></span><button class="iconbtn" data-h="drop-day" data-v="${esc(d.id)}" title="ลบ" aria-label="ลบ ${esc(d.name)}">${ICON.close}</button></div>`; }).join('')}</div>` : ''}
            <h3>วันเกิด</h3>${[['me', 'คุณ'], ['them', who.nick], ...app.pets().map(p => [p.id, p.name])].map(([k, l]) => { const [m, dd] = (H.bdaysOf(h)[k] || '').split('-').map(Number); return `<div class="row still bd"><b>${esc(l)}</b><select class="field" data-hset="bday" data-v="${esc(k)}" data-part="d" aria-label="วันเกิดของ ${esc(l)} วันที่"><option value="">วันที่</option>${Array.from({ length: 31 }, (_, i) => `<option ${dd === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select><select class="field" data-hset="bday" data-v="${esc(k)}" data-part="m" aria-label="วันเกิดของ ${esc(l)} เดือน"><option value="">เดือน</option>${MONTHS.map((x, i) => `<option value="${i + 1}" ${m === i + 1 ? 'selected' : ''}>${x}</option>`).join('')}</select></div>`; }).join('')}
            <p class="muted" style="margin-top:7px">ถึงวันเกิดแล้วมีเค้กให้ฉลอง วันเกิดของคุณ${nm(who.nick)}มีของขวัญให้ด้วย เลือกวันที่กับเดือนว่างไว้เพื่อเอาออก</p>
            <h3>เพิ่มวันสำคัญ</h3><div class="two"><input class="field" data-hin="dayName" maxlength="40" aria-label="ชื่อวัน" placeholder="เช่น วันที่คบกัน" value="${esc(txt.dayName)}"><input class="field" type="date" data-hin="dayDate" aria-label="วันที่" value="${esc(txt.dayDate)}" style="flex:0 1 150px"></div>
            <button class="btn wide" data-h="add-day" style="margin-top:8px">จดไว้</button>${err ? `<p class="line bad">${esc(err)}</p>` : ''}<p class="muted" style="margin-top:9px">ครบรอบทุกปีจะมีให้ฉลอง และ${nm(who.nick)}รู้ในแชทว่าวันนี้วันอะไร</p>`;
    }
    function html(pet, who) {
        if (!home()) return '';
        return { '': hub, notes: () => notesPage(who), album: albumPage, camera: cameraPage, photo: photoPage, routine: routinePage, dates: datesPage, date: datePage, decor: decorPage, days: () => daysPage(who), friends: friendsPage, gift: () => openedPage(who), book: bookPage, magnets: magnetsPage, petbook: () => petbookPage(pet, who), phone: () => phonePage(pet, who), apps: () => appsPage(pet, who), call: () => callPage(pet, who), work: () => workPage(who), errand: () => errandPage(pet, who), cam: () => camPage(pet, who), feed: () => feedPage(who), us: () => usPage(who), qa: () => qaPage(pet, who), capsule: () => capsulePage(who), jar: () => jarPage(pet, who), garden: () => gardenPage(pet), match: () => matchPage(pet), idcard: () => idPage(pet), goals: goalsPage, card: () => cardPage(who), journal: () => journalPage(who), recap: () => recapPage(who) }[page](pet, who);
    }

    /** แตะสองครั้งที่ฟองข้อความ = กดใจ */
    u.body.addEventListener('dblclick', (e) => { const b = e.target.closest?.('.sms .b[data-id]'); if (!b || page !== 'phone') return; e.preventDefault(); if (W.love(home(), b.dataset.id)) save(); selMsg = ''; redrawPhone(); });
    /** กด Enter ในช่องพิมพ์ของมือถือ = ส่ง  และกดปุ่มข้างช่องพิมพ์แล้วแป้นพิมพ์ไม่หุบ */
    u.body.addEventListener('keydown', (e) => { if (e.key !== 'Enter' || e.isComposing) return; const k = e.target.dataset?.hin; if (k === 'sms') { e.preventDefault(); acts['sms-send'](); } else if (k === 'callsay') { e.preventDefault(); acts['call-say'](); } else if (k === 'calltopic') { e.preventDefault(); acts['call-out'](); } });
    u.body.addEventListener('mousedown', (e) => { if (e.target.closest?.('.smsin .iconbtn') && u.body.querySelector('[data-hin=sms]') === u.body.getRootNode().activeElement) e.preventDefault(); });
    /** ช่องเลือกรูปของแชท อยู่นอกส่วนที่วาดใหม่ รูปที่เลือกจึงไม่หายถ้ามีข้อความเข้ามาระหว่างเลือกไฟล์ */
    const smsFile = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', hidden: true }); smsFile.dataset.keep = 'sms';
    smsFile.addEventListener('change', (e) => { e.stopPropagation(); const f = smsFile.files[0]; smsFile.value = ''; if (f) file('sms', f); });
    (u.body.parentNode || u.body).append(smsFile);
    /** ไฟล์รูปถูกลบไปจากเครื่องแล้ว */
    u.body.addEventListener('error', (e) => { const im = e.target; if (im.tagName !== 'IMG' || !im.closest('.album, .one, .snap, .ways, .sms, .smsalb')) return; const s = document.createElement('span'); s.className = 'lost'; s.innerHTML = `${ICON.look}<i>ไฟล์รูปหายไป</i>`; im.replaceWith(s); }, true);

    // ---------- กล้อง ----------
    async function draw(pet, who) {
        const n = ++gen, h = home(), place = finale?.place || '', part = daypart();
        if (!place) await A.inlineDecor(H.itemsIn(h, pet).map(i => i.k)); // รูปของแต่งบ้านต้องฝังเป็น data URL ก่อนวาดลงรูปถ่าย
        const room = place ? { svg: F.solid(A.dateSVG(place), 1040, 676) } : { ...(pet.bg ? { photo: pet.bg.url, y: pet.bgY ?? 80 } : { svg: F.solid(roomSVG(pet.room, part, h.wall), 1040, 676) }), decor: F.solid(`<svg viewBox="0 0 400 260">${SA.festBack(S.look(), S.lookYear())}${A.decorSVG(H.itemsIn(h, pet), { wall, name: pet.name, inline: true })}${SA.festFront(S.look())}</svg>`, 1040, 676) };
        const t = document.createElement('canvas'), b = booth(), src2 = (m) => app.pets().slice(0, 3).map(p => u.petSrc(p, m)), opt = { ...b, cap: capNow(pet).trim(), names: b.names ? [who.user, who.nick, ...app.pets().slice(0, 3).map(p => p.name)] : [], date: b.date ? thDate(Date.now(), { day: 'numeric', month: 'long', year: 'numeric' }) : '', brand: b.brand ? 'Pet Together' : '', pets: { happy: src2('happy'), normal: src2('normal'), sleep: src2('sleep') }, people: await app.portraits(), own: b.cells.map((_, i) => cam.own[i] || ''), withPet: cam.pet, room, stickers: cam.stk, overlay: art().frames.find(x => x.id === b.overlay)?.url || '', marks: marksNow() };
        await F.shoot(t, opt);
        if (n === gen && cam.tab === 'tone' && u.body.querySelector('[data-tone]')) { // ตัวอย่างฟิลเตอร์จากภาพจริงช่องที่เลือก
            const raw = document.createElement('canvas'); await F.shoot(raw, { ...opt, tone: 'plain', deco: 'none' }); const [x, y, w, h] = F.cellsOf(b.layout)[cam.at], m = Math.min(w, h);
            for (const el of u.body.querySelectorAll('[data-tone]')) { const c = el.getContext('2d'); c.drawImage(raw, x + (w - m) / 2, y + (h - m) / 2, m, m, 0, 0, 72, 72); F.applyTone(c, el.dataset.tone, 0, 0, 72, 72); }
        }
        if (n !== gen) return false;
        canvas.width = t.width; canvas.height = t.height; canvas.getContext('2d').drawImage(t, 0, 0); return true;
    }
    /** เรียกหลังวาดหน้าใหม่ทุกครั้ง */
    function after(pet, who) {
        if (page === 'camera' || page === 'photo' || page === 'work') app.canSee().then(v => { if (v !== sees) { sees = v; u.render(true); } });
        if (page === 'call') { const l = u.body.querySelector('.calltalk'); if (l) l.scrollTop = l.scrollHeight; if (call && busy !== 'call') call.fresh = 0; }
        if (page === 'phone') { if (W.markRead(home())) save(); const l = u.body.querySelector('.sms'); if (l) l.scrollTop = l.scrollHeight; if (toEnd) { toEnd = false; u.body.scrollTop = u.body.scrollHeight; } }
        if (page === 'petbook' && C.stamp(pet)) { save(); u.render(true); return; } // ปั๊มรอยเท้าของวัยนี้ครั้งแรกที่เปิดสมุด
        if (['', 'goals', 'book'].includes(page)) { const got = C.collectGoals(home(), app.pets()); if (got.length) { save(); u.flash(`ทำสำเร็จแล้ว: ${got.map(k => C.GOALS[k].label).join(' และ ')}`); u.render(true); return; } }
        if (['', 'decor'].includes(page) && H.collectThemes(home())) { save(); S.cfg.have = H.themesOf(home()); u.flash(`เก็บธีมห้อง ${S.themeName(H.themesOf(home())[0])} แล้ว เลือกใช้ได้ในหน้าแต่งบ้าน`); }
        if (['', 'book', 'recap', 'magnets'].includes(page)) { const fresh = H.collectMagnets(home()); if (T.noteFirsts(home(), app.pets()) | H.freezeRecaps(home(), app.pets()) | fresh) save(); if (fresh) { u.render(true); return; } } // ได้แม่เหล็กใหม่ วาดอีกรอบให้เห็นบนตู้เย็นเลย
        if (page === 'card') { u.body.querySelector('.bookbox')?.append(sheet); paintCard(); }
        if (page === 'idcard') { u.body.querySelector('.bookbox')?.append(sheet); paintId().catch(e => console.error('[Pet Together]', e)); }
        if (page === 'recap') { u.body.querySelector('.bookbox')?.append(sheet); paintRecap().catch(e => console.error('[Pet Together]', e)); }
        if (page === 'book') { u.body.querySelector('.bookbox')?.append(sheet); if (!bk.pages) openBook(); else paintBook().catch(e => console.error('[Pet Together]', e)); }
        if (page !== 'camera') return;
        app.portraits().then(f => { if (JSON.stringify(f) !== JSON.stringify(faces)) { faces = f; if (page === 'camera') u.render(true); } });
        const box = u.body.querySelector('.shotbox'); if (!box) return; box.prepend(canvas); canvas.style.touchAction = cam.stk.length && cam.tab === 'deco' ? 'none' : ''; /* ตอนติดรูป ลากบนรูปคือย้ายสติกเกอร์ ไม่ใช่เลื่อนหน้า */ draw(pet, who).catch(e => { console.error('[Pet Together]', e); });
        for (const el of u.body.querySelectorAll('[data-stk]')) { const k = el.dataset.stk, big = F.WIDE.includes(k); F.drawSticker(el.getContext('2d'), { k, x: .5, y: .5, s: big ? (k === 'tape' ? 3.8 : k === 'stamp' ? 2.6 : k === 'banner' ? 3.1 : 3.4) : 5.6, c: F.STICKER_SET[k][0], text: k === 'stamp' ? '27 ธ.ค.' : k === 'bubble' ? 'รักนะ' : k === 'banner' ? 'รักนะ' : k === 'label' ? 'น้อง' : '' }, 64, 64); }
    }

    // ---------- การกระทำ ----------
    /** รอโมเดลแล้วจดลงบ้านหลังเดิม แม้ผู้เล่นสลับแชทไปแล้ว */
    async function ink(kind2, opts) {
        if (busy) return; busy = kind2; err = ''; u.render(true);
        const owner = app.pet().owner, who = app.who(true), pets = app.pets();
        try {
            for (let i = 0; i < 240 && AI.busyElsewhere(); i++) await new Promise(r => setTimeout(r, 500));
            const text = await AI.writeNote(pets, who, u.set(), app.houseOf(owner), opts); if (!text) throw new Error('โมเดลตอบกลับมาว่างเปล่า ลองอีกครั้ง');
            const h = app.houseOf(owner); seen = H.addNote(h, 'char', who.nick, text).id; if (kind2 === 'mail') h.mail = null; save();
            if (home() === h) { page = 'notes'; if (!u.isOpen()) u.flash(`${who.nick}แปะโน้ตไว้ที่ตู้เย็น`); }
        } catch (e) { console.error('[Pet Together]', e); err = e?.message || String(e); }
        busy = ''; u.render(true); u.body.scrollTop = 0;
    }
    function stick() { const h = home(), v = txt.note.trim(); if (!v) { err = 'เขียนอะไรสักหน่อยก่อนนะ'; u.render(true); return ''; } H.addNote(h, 'user', app.who().user, v); txt.note = ''; err = ''; save(); return v; }
    function item(fn) { const l = H.itemsIn(home(), app.pet()), it = l.find(i => i.id === picked); if (!it) return; fn(it, l); H.clampItem(it); save(); u.render(true); }
    const enter = (p) => { if (page === 'call' && p !== 'call') hangUp(); if (!p || p === 'apps') fromApps = false; else if (page === 'apps') fromApps = true; if (p === 'call') { call = freshCall(); txt.calltopic = txt.callsay = ''; } if (p === 'work') { delete txt.memo; if (page !== 'work') workBack = page === 'apps' ? 'apps' : 'phone'; }
        wipe = memoWipe = false; selMsg = ''; tray = trayAlbum = false; if (p === 'phone') toEnd = true; if (p === 'recapm' || p === 'recap') { rc.mode = p === 'recapm' ? 'month' : 'year'; p = 'recap'; rc.key = defKey(rc.mode); } if (p !== 'camera' && p !== 'date') finale = null; page = p; err = ''; busy = ['mail', 'reply', 'snap', 'zip', 'journal', 'letter'].includes(busy) ? busy : ''; if (p !== 'photo' && p !== 'card') picked = ''; if (p === 'book') { bk.at = 0; bk.pages = null; } if (p === 'camera') { txt.cap = txt.desc = null; cam.own = []; cam.stk = []; cam.sel = -1; cam.at = 0; cam.tab = 'grid'; const b = booth(); if (b.cells.length === 1 && b.cells[0] === 'own') { delete app.settings.booth.cells.one; } } seen = p === 'notes' ? seen : ''; };
    const go = (p) => { enter(p); u.render(); };
    const acts = {
        go: (v) => go(v),
        // แฟนชวนก่อน
        'inv-yes': () => {
            const h = home(), pet = app.pet(), who = app.who(), a = T.askNow(h); if (!a) { h.ask = null; save(); u.render(true); return; } u.goHome();
            if (a.k === 'gift') { opened = T.openGift(h, pet, who); page = 'gift'; u.share(pet, opened); u.render(); u.feel('happy', 2400, 'hop'); u.puff(HEART, 9, 22); u.puff(STAR, 6, 20); return; }
            if (a.k === 'date') { const no = H.cantDate(pet, a.place, true); if (no) { u.render(true); u.flash(no); return; } h.ask = null; H.startDate(h, [pet], a.place, Date.now(), 'char'); save(); go('date'); u.feel('happy', 2000, 'hop'); u.puff(HEART, 6, 20); return; }
            h.ask = null; save(); if (a.k === 'photo') go('camera'); else { kind = a.k; go('routine'); }
        },
        'inv-no': () => { const h = home(); h.ask = null; save(); u.render(true); u.flash(`บอก${app.who().nick}ว่าไว้วันหลัง`); },
        put: (v) => { go('decor'); acts.thing(v); },
        // เพื่อนและครอบครัว
        call: (v) => { const g = T.call(home(), v); if (!g) return; save(); u.render(); u.puff(HEART, 5, 20); u.flash(`${T.FRIENDS[v].name}มาแล้ว`); },
        play: (v) => { const pet = app.pet(), r = T.play(home(), app.pets(), v, app.who()); if (!r) return; u.share(pet, r); u.render(true); u.feel('happy', 2400, 'hop'); u.puff(v === 'nap' ? HEART : STAR, 8, 20); u.flash(r.best ? `${r.th} เป็นเพื่อนซี้กันแล้ว` : r.th); },
        bye: () => { const h = home(); h.guest = null; save(); u.render(true); },
        nest: (v) => { const i = v.indexOf('|'), r = T.startNest(home(), app.pets(), v.slice(0, i), v.slice(i + 1), app.MAX_PETS, app.who()); if (!r) return; u.share(app.pet(), r); u.render(); u.puff(HEART, 10, 22); u.flash(r.th); },
        meet: () => u.meet(),
        // ไดอารี่ของตัวละคร และสรุปปี
        'journal-write': () => { const pets = app.pets(), who = app.who(true); if (H.journalDone(home())) return; ask('journal', () => AI.journal(pets, who, u.set()), (h, t) => { seen = H.addJournal(h, who.nick, t).id; }); },
        'journal-drop': (v) => { const h = home(); h.journal = (h.journal || []).filter(j => j.id !== v); save(); u.render(true); },
        'recap-mode': (v) => { rc.mode = v === 'month' ? 'month' : 'year'; rc.key = defKey(rc.mode); err = ''; u.render(true); },
        'recap-pick': (v) => { rc.key = String(v); err = ''; u.render(true); },
        'recap-letter': () => {
            const pets = app.pets(), who = app.who(true), k = rc.key, mo = k.length > 4, r = recapOf(k), s = r.s, w = mo ? 'month' : 'year', label = mo ? new Date(H.rangeOf(k)[0]).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : `The year ${k}`;
            const facts = [`- Days together this ${w}: ${s.days}`, r.cs.msgs && `- Messages exchanged in this chat: ${r.cs.msgs}, on ${r.cs.days} different days`, s.dates && `- Dates they went on: ${s.dates}`, s.photos && `- Photos taken together: ${s.photos}`, s.fests && `- Festivals celebrated together: ${s.fests}`, s.visits && `- Times a neighbour's pet came to play: ${s.visits}`, s.came.length && `- New pets this ${w}: ${s.came.join(', ')}`, s.born.length && `- Babies born at home: ${s.born.join(', ')}`, ...s.best.map(b => `- Kept memory: ${b.text}`)].filter(Boolean);
            ask('letter', () => AI.recapLetter(pets, who, u.set(), label, mo, facts), (h, t) => { (h.recap ||= {})[k] = { ...h.recap[k], t: Date.now(), letter: t }; });
        },
        async 'recap-save'() { try { const [y, m] = rc.key.split('-'); give(await F.toBlob(sheet), `pet-together-${+y + 543}${m ? `-${m}` : ''}.png`); } catch (e) { err = e.message; u.render(true); } },
        // ตู้สตูดิโอ: รูปทรงช่อง สติกเกอร์ที่วางเอง กรอบของตัวเอง
        mask: (v) => setBooth({ mask: v }),
        'stk-add': (v) => { if (cam.stk.length >= 24 || !Object.hasOwn(F.STICKER_SET, v)) return; const n = cam.stk.length; cam.stk.push({ k: v, x: .3 + (n % 3) * .2, y: .22 + (n % 4) * .1, s: 1, r: ((n * 7) % 5 - 2) * .08, c: F.STICKER_SET[v][0], text: v === 'stamp' ? thDate(Date.now(), { day: 'numeric', month: 'short', year: '2-digit' }) : v === 'bubble' ? 'รักนะ' : v === 'banner' ? 'ครอบครัวของเรา' : v === 'label' ? app.pet().name : '' }); cam.sel = n; u.render(true); },
        'stk-paint': (v) => { if (cam.stk.length >= 24 || !Object.hasOwn(F.PSTICK, v)) return; const n = cam.stk.length; cam.stk.push({ url: F.pstickURL(v), x: .3 + (n % 3) * .2, y: .22 + (n % 4) * .1, s: F.PWIDE.includes(v) ? .8 : .5, r: ((n * 7) % 5 - 2) * .06 }); cam.sel = n; u.render(true); },
        'stk-own': (v) => { const a = art().stickers.find(x => x.id === v); if (!a || cam.stk.length >= 24) return; const n = cam.stk.length; cam.stk.push({ url: a.url, x: .3 + (n % 3) * .2, y: .22 + (n % 4) * .1, s: 1, r: 0 }); cam.sel = n; u.render(true); },
        'stk-size': (v) => { const s = cam.stk[cam.sel]; if (s) { s.s = Math.min(3.2, Math.max(.4, s.s * (v > 0 ? 1.18 : 1 / 1.18))); repaint(); } },
        'stk-turn': (v) => { const s = cam.stk[cam.sel]; if (s) { s.r += Number(v) * Math.PI / 12; repaint(); } },
        'stk-color': () => { const s = cam.stk[cam.sel]; if (s && !s.url) { s.c = F.STICKER_COLORS[(F.STICKER_COLORS.indexOf(s.c) + 1) % F.STICKER_COLORS.length]; u.shadow.querySelector('.stkbar .dot')?.style.setProperty('--c', s.c); repaint(); } },
        'stk-del': () => { if (cam.sel < 0) return; cam.stk.splice(cam.sel, 1); cam.sel = -1; u.render(true); },
        ovl: (v) => setBooth({ overlay: v }),
        'art-del': (v) => { const [t, id] = [v[0], v.slice(2)], a = art(); if (t === 'f') a.frames = a.frames.filter(x => x.id !== id); else { const gone = a.stickers.find(x => x.id === id); a.stickers = a.stickers.filter(x => x.id !== id); if (gone) { cam.stk = cam.stk.filter(s => s.url !== gone.url); cam.sel = -1; } } app.save(); u.render(true); },
        // หมอ ส่วนสูง ฝากเลี้ยง
        'vet-check': () => { const pet = app.pet(), r = C.checkup(pet, app.who()); if (!r) { u.flash(C.cantCheck(pet)); return; } u.share(pet, r); u.render(true); u.flash(r.cured ? `${pet.name}หายป่วยแล้ว` : `${pet.name}แข็งแรงดี สูง ${r.cm} ซม. หนัก ${r.kg} กก.`); },
        'sms-quick': (v) => { const cur = app.pet(), pet = v === 'pic' ? app.pets().find(p => p.id === trayPet) || cur : cur, h = home(), auto = viaChat() || autoSms(); if (!W.quick(h, String(v), pet, H.uid, Date.now(), { stage: G.stageOf(pet), mood: G.status(pet).mood }, !auto)) { u.render(true); return; } tray = false; save(); redrawPhone(); if (auto) smsSoon(); },
        'sms-traypet': (v) => { trayPet = String(v || ''); redrawPhone(); },
        'sms-group': () => { const pets = app.pets(), h = home(), auto = viaChat() || autoSms(), look = (p) => ({ pack: p.pack, species: p.species, color: p.color, stage: G.stageOf(p), mood: G.status(p).mood, name: p.name }); if (pets.length < 2 || !W.quick(h, 'pic', pets[0], H.uid, Date.now(), { ...look(pets[0]), group: pets.slice(1).map(look) }, !auto)) return; tray = false; save(); redrawPhone(); if (auto) smsSoon(); },
        'look-bg': (v) => { if (!Object.hasOwn(LOOK_BG, v)) return; app.settings.phoneLook = { ...look(), bg: v }; app.save(); u.render(true); },
        'look-me': (v) => { if (!Object.hasOwn(LOOK_ME, v)) return; app.settings.phoneLook = { ...look(), me: v }; app.save(); u.render(true); },
        'work-off': () => { const h = home(), who = app.who(), pet = app.pet(); if (!C2.takeOff(h)) { u.flash('เดือนนี้ลางานไปแล้ว'); return; } if (W.away(h)) W.callBack(h); const th = `${who.nick}ลางานหนึ่งวัน อยู่บ้านกับคุณและ${H.andTh(app.pets().map(p => p.name))}ทั้งวัน`; G.log(pet, 'event', th); u.share(pet, { th, en: `${who.char} took the day off work to stay home with ${who.user} and ${H.andEn(app.pets().map(p => p.name))} all day` }); lastSync = 0; save(); page = ''; u.render(true); u.flash(G.space(th)); },
        'off-act': (v) => { const h = home(), who = app.who(), pets = app.pets(), pet = app.pet(), r = C2.offAct(h, String(v), who, pets.map(p => p.name)); if (!r) return; for (const p of pets) { for (const [k, n] of Object.entries(r.fx)) p.stats[k] = G.clamp(p.stats[k] + n); if (r.all) { p.bondUser = G.clamp(p.bondUser + 3); p.bondChar = G.clamp(p.bondChar + 3); } } pet.coins += 5; const d = G.log(pet, 'act', r.th, who.nick); if (r.all) d.pin = true; u.share(pet, { th: r.th, en: r.en }); save(); u.render(true); u.feel('happy', 2000, 'hop'); u.flash(G.space(`${r.th} ได้ 5 เหรียญ${r.all ? ' ครบทุกอย่างของวันหยุดแล้ว' : ''}`)); },
        'qa-save': () => { const h = home(), pet = app.pet(), box = u.body.querySelector('[data-hin=qa]'), r = C2.answerMine(h, box ? box.value : txt.qa || '', pet.name); if (!r) { u.flash('เขียนคำตอบก่อน'); return; } txt.qa = undefined; if (r.first) pet.coins += C2.QA_COINS; save(); u.render(true); u.flash(r.first ? `บันทึกแล้ว ได้ ${C2.QA_COINS} เหรียญ` : 'แก้คำตอบแล้ว'); },
        'qa-ask': () => { const h = home(), pet = app.pet(), who = app.who(true), cur = C2.qaToday(h); if (!cur) return; const q = C2.questionOf(Date.now(), pet.name); ask('qa', () => AI.answerQuestion(app.pets(), who, u.set(), q.en, cur.me), (h2, t) => { C2.answerTheirs(h2, t); }); },
        'cap-days': (v) => { const n = Number(v); if ([7, 30, 100, 365].includes(n)) capDraft.days = n; const box = u.body.querySelector('[data-hin=capsule]'); if (box) txt.capsule = box.value; u.render(true); },
        'cap-seal': () => { const h = home(), pet = app.pet(), box = u.body.querySelector('[data-hin=capsule]'), c = C2.seal(h, 'u', box ? box.value : txt.capsule || '', Date.now() + capDraft.days * 864e5, H.uid); if (!c) { u.flash('เขียนจดหมายก่อน'); return; } txt.capsule = ''; G.log(pet, 'event', `คุณเขียนจดหมายถึงอนาคต ปิดผนึกไว้เปิดวันที่ ${thDate(c.open)}`); save(); u.render(true); u.flash(`ปิดผนึกแล้ว เปิดได้วันที่ ${thDate(c.open)}`); },
        'cap-ask': () => { const who = app.who(true), days = capDraft.days, box = u.body.querySelector('[data-hin=capsule]'); if (box) txt.capsule = box.value; ask('cap', () => AI.capsuleLetter(app.pets(), who, u.set(), days), (h2, t) => { C2.seal(h2, 'c', t, Date.now() + days * 864e5, H.uid); }); },
        'cap-open': (v) => { const h = home(), pet = app.pet(), who = app.who(), c = C2.openCapsule(h, String(v)); if (!c) return; const th = `เปิดจดหมายถึงอนาคตของ${c.by === 'c' ? who.nick : 'คุณ'}ที่เขียนไว้เมื่อ ${thDate(c.t)}`; G.log(pet, 'event', th); u.share(pet, { th, en: `${who.user} and ${who.char} opened a letter that ${c.by === 'c' ? who.char : who.user} had sealed for their future selves ${Math.max(1, Math.round((Date.now() - c.t) / 864e5))} day(s) ago. It read: "${c.text.replace(/\s+/g, ' ').slice(0, 400)}"` }); save(); u.render(true); u.puff(HEART, 5, 20); },
        'cap-drop': (v) => { const id = String(v); if (capWipe !== id) { capWipe = id; u.render(true); return; } capWipe = ''; if (C2.dropCapsule(home(), id)) save(); u.render(true); },
        'jar-goal': (v) => { C2.jarGoal(home(), String(v)); save(); u.render(true); },
        'jar-in': (v) => { const h = home(), pet = app.pet(), n = C2.deposit(h, Number(v), pet.coins); if (!n) return; pet.coins -= n; save(); u.render(true); u.flash(`หยอดกระปุก ${n} เหรียญ`); },
        'jar-spend': () => { const h = home(), pets = app.pets(), pet = app.pet(), who = app.who(), r = C2.spend(h, who, pets.map(p => p.name)); if (!r) return; for (const p of pets) { p.stats.food = G.clamp(p.stats.food + r.fx.food); p.stats.fun = G.clamp(p.stats.fun + r.fx.fun); p.bondUser = G.clamp(p.bondUser + 4); p.bondChar = G.clamp(p.bondChar + 4); } const d = G.log(pet, 'act', r.th, who.nick); d.pin = true; u.share(pet, { th: r.th, en: r.en }); save(); u.render(true); u.feel('happy', 3000, 'hop'); u.puff(STAR, 10, 22); u.flash(G.space(`${r.th}${r.frame ? ' ได้กรอบรูปทริปของเราในตู้สตูดิโอ' : ''}`)); },
        'gd-plant': (v) => { const h = home(), pet = app.pet(), [i, k] = String(v).split(':'); if (pet.coins < GD.SEED || !GD.plant(h, Number(i), k)) return; pet.coins -= GD.SEED; save(); u.render(true); },
        'gd-water': () => { const h = home(), pet = app.pet(), n = GD.water(h); if (!n) return; pet.bondUser = G.clamp(pet.bondUser + 1); save(); u.render(true); u.flash(`รดน้ำ ${n} แปลงแล้ว`); },
        'gd-pick': (v) => { const h = home(), pet = app.pet(), r = GD.harvest(h, Number(v)); if (!r) return; G.log(pet, 'act', `คุณเก็บ${GD.CROPS[r.k].label}จากสวนหลังบ้านได้ ${r.n} ชิ้น`); save(); u.render(true); u.flash(`ได้${GD.CROPS[r.k].label} ${r.n} ชิ้น เข้าตะกร้า`); },
        'mg-new': () => { mg = null; u.render(true); },
        'mg-flip': (v) => {
            const i = Number(v), pet = app.pet(); if (!mg || mg.lock || !(i >= 0 && i < mg.cards.length) || mg.open.includes(i) || mg.done.includes(i)) return;
            mg.open.push(i); if (mg.open.length < 2) { u.render(true); return; }
            mg.moves++; const [a, b] = mg.open;
            if (mg.cards[a].k === mg.cards[b].k) { mg.done.push(a, b); mg.open = [];
                if (mg.done.length === mg.cards.length) { const prize = Math.min(gameLeft(pet), mg.moves <= 9 ? 12 : mg.moves <= 13 ? 8 : 5), today = new Date().toDateString(); mg.won = prize; pet.coins += prize; pet.gameCoins = (pet.gameDay === today ? pet.gameCoins || 0 : 0) + prize; pet.gameDay = today; pet.stats.fun = G.clamp(pet.stats.fun + 14); pet.stats.energy = G.clamp(pet.stats.energy - 6); pet.xp += 4; pet.bondUser = G.clamp(pet.bondUser + 2); pet.lastCare = Date.now(); G.log(pet, 'act', `คุณเล่นเกมจับคู่กับ${pet.name} ครบใน ${mg.moves} ครั้ง`); if (u.inChat()) u.share(pet, { th: `เล่นเกมจับคู่กับ${pet.name}`, en: `${app.who().user} played a card-matching game with ${pet.name}` }); save(); u.feel('happy', 2000, 'hop'); }
                u.render(true); return; }
            mg.lock = true; u.render(true); const game = mg; setTimeout(() => { if (mg !== game) return; mg.open = []; mg.lock = false; if (page === 'match') u.render(true); }, 850);
        },
        async 'id-save'() { try { give(await F.toBlob(sheet), `pet-together-id-${H.dayKey(Date.now(), 0)}.png`); } catch (e) { err = e.message; u.render(true); } },
        'story-reply': (v) => { const p = feedPosts().find(x => x.id === v); if (!p) return; txt.sms = `เห็นสตอรี่แล้ว "${p.text}" `; page = 'phone'; toEnd = true; u.render(true); u.body.querySelector('[data-hin=sms]')?.focus(); },
        'sms-pick': (v) => { selMsg = selMsg === v ? '' : String(v || ''); tray = false; redrawPhone(); },
        'sms-tray': () => { tray = !tray; trayAlbum = false; selMsg = ''; redrawPhone(); },
        'decor-tab': (v) => { decorTab = ['all', 'mine', 'floor', 'wall', 'keep'].includes(v) ? v : 'all'; u.render(true); },
        'sms-album': () => { trayAlbum = !trayAlbum; redrawPhone(); },
        'sms-photo': (v) => { const h = home(), p = h.photos.find(x => x.id === v); if (!p || !W.photo(h, p.url, p.cap, p.desc, H.uid)) return; tray = trayAlbum = false; save(); redrawPhone(); if (viaChat() || autoSms()) smsSoon(); },
        'sms-story': (v) => { const n = Number(v); app.settings.phoneStory = [0, 4, 8, 16].includes(n) ? n : 8; app.save(); u.render(true); },
        'memo-now': () => memoNow(),
        'memo-drop': () => { if (!memoWipe) { memoWipe = true; u.render(true); return; } memoWipe = false; W.setMemo(home(), ''); delete txt.memo; save(); u.render(true); u.flash('ลบความจำของมือถือแล้ว'); },
        // โทรคุยกัน
        'call-out': () => { if (!call || busy) return; call.dir = 'out'; call.topic = (txt.calltopic || '').trim(); call.state = 'ring'; callAsk(); },
        'call-in': () => { if (!call || busy) return; call.dir = 'in'; call.topic = (txt.calltopic || '').trim(); call.state = 'in'; err = ''; u.render(true); },
        'call-yes': () => { if (!call || busy || call.state !== 'in') return; call.state = 'ring'; callAsk(); },
        'call-no': () => { if (!call) return; call = freshCall(); u.render(true); },
        'call-say': () => { if (!call || call.state !== 'talk' || busy) return; const box = u.body.querySelector('[data-hin=callsay]'), t = String(box ? box.value : txt.callsay || '').replace(/\s+/g, ' ').trim().slice(0, 300); if (!t) return; txt.callsay = ''; call.said.push({ by: 'u', text: t }); callAsk(); },
        'call-retry': () => { if (!call || call.state !== 'talk' || busy) return; callAsk(); },
        'call-end': () => go('phone'),
        'sms-love': (v) => { if (W.love(home(), String(v))) save(); selMsg = ''; redrawPhone(); },
        'sms-drop': (v) => { if (W.drop(home(), String(v))) save(); selMsg = ''; redrawPhone(); },
        'sms-keep': (v) => { const h = home(), pet = app.pet(), who = app.who(), m = W.keep(h, String(v)); selMsg = ''; if (!m) { redrawPhone(); return; } G.log(pet, 'memo', m.call ? `${who.nick}พูดในสายโทรศัพท์ว่า "${m.text.length > 300 ? `${m.text.slice(0, 300)}…` : m.text}"` : m.by === 'u' ? `คุณพิมพ์หา${who.nick}ในมือถือว่า "${m.text}"` : `${who.nick}พิมพ์มาในมือถือว่า "${m.text}"`); save(); redrawPhone(); u.flash('เก็บเป็นความทรงจำสำคัญแล้ว ดูได้ในไดอารี่'); },
        'sms-stk': (v) => { const pet = app.pets().find(p => p.id === trayPet) || app.pet(), auto = viaChat() || autoSms(); if (!W.sticker(home(), pet, String(v), G.stageOf(pet), H.uid, Date.now(), !auto)) return; tray = false; save(); redrawPhone(); if (auto) smsSoon(); },
        'box-make': () => { const h = home(), pet = app.pet(), who = app.who(); if (cookSel.length !== 2 || W.away(h)) return; if (pet.coins < GD.useBag(h, cookSel[0], cookSel[1], W.BOX_PRICE).price) { u.flash('เหรียญไม่พอ'); return; } const name = X.RECIPES[X.recipeKey(cookSel[0], cookSel[1])]; if (!W.packBox(h, name)) return; pet.coins -= GD.useBag(h, cookSel[0], cookSel[1], W.BOX_PRICE, true).price; cookSel = []; G.log(pet, 'act', `คุณทำ${name}ใส่กล่องไว้ให้${who.nick}เอาไปกินที่ทำงาน`); save(); u.render(true); u.flash(G.space(`ทำ${name}ใส่กล่องไว้ให้${who.nick}แล้ว`)); },
        'errand-go': (v) => { const h = home(), pet = app.pet(), it = errandItems(pet, h).find(x => `${x.kind}:${x.k}` === v); if (!it || it.price > pet.coins) return; if (!W.errand(h, it, H.uid)) { u.flash('ฝากได้กะละหนึ่งอย่าง'); page = 'phone'; u.render(true); return; } pet.coins -= it.price; W.markRead(h); save(); page = 'phone'; toEnd = true; u.render(true); },
        'work-pick': () => { const h = home(), pet = app.pet(); if (pet.asleep || !W.pickUp(h)) return; workTick(true); acts['work-hi'](); page = 'dates'; u.render(true); u.flash(G.space(`รับ${app.who().nick}แล้ว ต่อด้วยเดตหลังเลิกงานได้เลย`)); },
        'cam-ask': () => { const h = home(); if (!C.sitting(h) || busy) return; W.say(h, 'ที่บ้านเป็นไงบ้าง', H.uid); save(); page = 'phone'; toEnd = true; u.render(true); if (viaChat()) smsToChat(); else smsReply(); },
        'feed-like': (v) => { const h = home(), f = h.feed && typeof h.feed === 'object' ? h.feed : (h.feed = {}), l = f.likes && typeof f.likes === 'object' ? f.likes : (f.likes = {}); if (l[v]) delete l[v]; else l[v] = 1; save(); u.render(true); },
        'feed-note': (v) => { const post = feedPosts().find(p => p.id === v), who = app.who(true); if (!post || busy) return; ask(`fn:${v}`, () => AI.feedNote(post.pet, who, u.set(), post.text), (h2, t) => { const f = h2.feed && typeof h2.feed === 'object' ? h2.feed : (h2.feed = {}), n = f.notes && typeof f.notes === 'object' ? f.notes : (f.notes = {}); n[v] = { t: Date.now(), text: String(t).slice(0, 200) }; for (const k of Object.keys(n).slice(0, -120)) delete n[k]; }); },
        'sms-where': (v) => { app.settings.phoneWhere = v === 'chat' ? 'chat' : 'phone'; app.save(); err = ''; redrawPhone(); },
        'sms-clear': () => { const h = home(); if (!wipe) { wipe = true; u.render(true); return; } wipe = false; h.phone = []; if (h.phoneMemo) h.phoneMemo.upto = 0; save(); page = 'phone'; u.render(true); u.flash('ล้างแชทแล้ว'); },
        'sms-send': () => { const h = home(), box = u.body.querySelector('[data-hin=sms]'); if (!W.say(h, box ? box.value : txt.sms || '', H.uid)) return; txt.sms = ''; if (box) box.value = ''; save(); redrawPhone(); if (viaChat() || autoSms()) smsSoon(); },
        'sms-ask': () => (viaChat() ? smsToChat() : smsReply()),
        'work-day': (v) => { const h = home(), d = Number(v), p = W.planOf(h); if (!(d >= 0 && d <= 6)) return; W.setPlan(h, { days: p.days.includes(d) ? p.days.filter(x => x !== d) : [...p.days, d] }); save(); u.render(true); },
        'work-out': (v) => { const h = home(), who = app.who(), pet = app.pet(); if (W.away(h) || h.sit) return; W.sendOut(h, Number(v)); lastSync = 0; workTick(true); u.share(pet, { th: `${who.nick}ออกไปทำงาน`, en: `${who.char} has left for work, and ${who.user} is staying home with ${H.andEn(app.pets().map(p => p.name))}` }); save(); page = 'phone'; toEnd = true; u.render(true); u.flash(G.space(`${who.nick}ออกไปทำงานแล้ว`)); },
        'work-back': () => { const h = home(); if (!W.callBack(h)) return; workTick(true); save(); page = ''; u.render(true); },
        'work-hi': () => {
            const h = home(), pets = app.pets(), pet = app.pet(), who = app.who(), r = W.welcome(h, pets, who); if (!r) return;
            pet.stats.food = G.clamp(pet.stats.food + r.fx.food); for (const p of pets) { p.stats.fun = G.clamp(p.stats.fun + (p === pet ? r.fx.fun : 5)); p.bondChar = G.clamp(p.bondChar + (r.box ? 4 : 2)); if (r.pick) p.bondUser = G.clamp(p.bondUser + 2); }
            if (C2.jarOf(h).auto) C2.deposit(h, r.pay, r.pay); else pet.coins += r.pay;
            if (r.errand) { const e = r.errand, to = app.pets().find(p => p.id === e.pid) || pet; if (e.kind === 'wear' && Object.hasOwn(WEAR, e.k) && !to.owned.includes(e.k)) to.owned.push(e.k); else if (e.kind === 'decor' && Object.hasOwn(H.DECOR, e.k) && !h.owned.includes(e.k)) h.owned.push(e.k); else if (e.kind === 'treat') { to.stats.food = G.clamp(to.stats.food + 14); to.stats.fun = G.clamp(to.stats.fun + 8); } else pet.coins += e.price; }
            G.log(pet, 'care', r.th, who.nick); u.share(pet, { th: r.th, en: r.en }); save(); u.render(true); u.feel('happy', 2500, 'hop'); u.puff(HEART, 6, 22); u.flash(G.space(`${r.th}${r.pay ? ` ได้ค่าแรง ${r.pay} เหรียญ${C2.jarOf(h).auto ? ' (เข้ากระปุก)' : ''}` : ''}`));
        },
        'cook-pick': (v) => { const k = String(v), i = cookSel.indexOf(k); if (!Object.hasOwn(X.INGR, k)) return; if (i >= 0) cookSel.splice(i, 1); else { cookSel.push(k); if (cookSel.length > 2) cookSel.shift(); } u.render(true); },
        'cook-go': (v) => {
            const pet = app.pet(), who = app.who(), by = v === 'char' ? 'char' : 'user'; if (cookSel.length !== 2) { u.flash('เลือกวัตถุดิบสองอย่างก่อน'); return; }
            if (pet.asleep) { u.flash(`${pet.name}หลับอยู่`); return; } if (pet.stats.food > 92) { u.flash(`${pet.name}ยังอิ่มอยู่`); return; } const deal = GD.useBag(home(), cookSel[0], cookSel[1], X.COOK_PRICE); if (by === 'user' && pet.coins < deal.price) { u.flash('เหรียญไม่พอ'); return; }
            const pair = [...cookSel], r = X.cook(pet, pair[0], pair[1], { by, fav: favOf(pet) }); if (!r) return;
            if (by === 'user') pet.coins -= GD.useBag(home(), pair[0], pair[1], X.COOK_PRICE, true).price; pet.stats.food = G.clamp(pet.stats.food + r.fx.food); pet.stats.fun = G.clamp(pet.stats.fun + r.fx.fun); if (by === 'char') pet.bondChar = G.clamp(pet.bondChar + 3); else pet.bondUser = G.clamp(pet.bondUser + 3);
            const ing = pair.map(k => X.INGR[k][1]).join(' and ');
            const th = r.burnt ? `${who.nick}ลองทำ${r.name}ให้${pet.name} แต่ไหม้ไปหน่อย ${pet.name}ก็ยังกินจนหมด` : `${by === 'char' ? who.nick : 'คุณ'}ทำ${r.name}ให้${pet.name}${r.loved ? ' ถูกใจมาก' : ''}${r.first ? ' เป็นสูตรใหม่' : ''}`;
            const en = r.burnt ? `${who.char} tried cooking a homemade treat (${ing}) for ${pet.name} and burnt it a little, but ${pet.name} ate it all anyway` : `${by === 'char' ? who.char : who.user} cooked a homemade treat (${ing}) for ${pet.name}${r.loved ? ', and it absolutely loved it' : ''}`;
            G.log(pet, by === 'char' ? 'care' : 'act', th, by === 'char' ? who.nick : ''); cookSel = []; u.share(pet, { th, en }); u.render(true); u.feel('happy', 2000, 'hop'); u.flash(G.space(th));
        },
        'vet-shot': (v) => { const pet = app.pet(), r = C.shot(pet, String(v), app.who()); if (!r) { u.flash(C.cantShot(pet, String(v))); return; } u.share(pet, r); u.render(true); },
        measure: () => { const pet = app.pet(), m = C.measure(pet); if (!m) { u.flash('วันนี้ขีดไปแล้ว พรุ่งนี้มาวัดใหม่นะ'); return; } save(); u.render(true); u.flash(`${pet.name}สูง ${m.cm} ซม. หนัก ${m.kg} กก.`); },
        'sit-start': () => { const who = app.who(); if (W.away(home())) { u.flash(`${who.nick}ไปทำงานอยู่ ฝากไม่ได้`); return; } if (!C.sitStart(home())) return; save(); u.render(true); u.flash(`ฝาก${who.nick}ดูแลแล้ว กลับมาเมื่อไหร่กด กลับมาแล้ว`); },
        'sit-end': () => { const pets = app.pets(), r = C.sitEnd(home(), pets, app.who()); if (!r) return; if (r.short) { save(); u.flash('ยังไม่ถึงครึ่งชั่วโมง ถือว่ายังไม่ได้ไปไหนนะ'); } else u.share(pets[0], r); u.render(true); },
        'sit-ok': () => { home().sitlog = null; save(); u.render(true); },
        'sit-tell': () => { const pets = app.pets(), who = app.who(true), l = C.sitLines(home(), who); if (!l || l.text) return; ask('sit', () => AI.sitStory(pets, who, u.set(), l.en), (h, t) => { if (h.sitlog) h.sitlog.text = String(t).slice(0, 700); }); },
        'stk-trick': (v) => { if (cam.stk.length >= 24 || !Object.hasOwn(G.TRICKS, v)) return; const n = cam.stk.length; cam.stk.push({ k: 'stamp', x: .3 + (n % 3) * .2, y: .22 + (n % 4) * .1, s: 1, r: -.1, c: F.STICKER_SET.stamp[0], text: `${G.TRICKS[v].label}เป็นแล้ว` }); cam.sel = n; u.render(true); },
        // ผนังและพื้น ปกสมุด การ์ดอวยพร
        wall: (v) => { const [f, k] = v.split(':'), set = { c: WALLS, p: PAPERS, f: FLOORS }[f]; if (!set || !Object.hasOwn(set, k)) return; const h = home(); h.wall = { ...(h.wall && typeof h.wall === 'object' ? h.wall : {}), [f]: k, own: 1 }; save(); u.render(true); },
        'wall-own': (v) => { const h = home(); h.wall = { ...(h.wall && typeof h.wall === 'object' ? h.wall : {}), own: v === '1' ? 1 : 0 }; save(); u.render(true); },
        'cover-pat': (v) => { setBook({ pattern: v }); u.render(true); },
        'cover-badge': (v) => { if (!C.badgeOpen(home(), v)) return; setBook({ badge: v }); u.render(true); },
        'card-new': () => { card.photo = picked; card.msg = ''; go('card'); },
        'card-kind': (v) => { if (Object.hasOwn(BK.CARDS, v)) card.kind = v; u.render(true); },
        async 'card-save'() { try { give(await F.toBlob(sheet), `pet-together-card-${H.dayKey(Date.now(), 0)}.png`); } catch (e) { err = e.message; u.render(true); } },
        async 'card-keep'() {
            const who = app.who(), owner = app.pet().owner, [title] = BK.CARDS[card.kind]; if (busy) return; if (home().photos.length >= 200) { err = 'อัลบั้มเต็ม 200 รูปแล้ว ลบรูปเก่าก่อนนะ'; u.render(true); return; }
            busy = 'snap'; err = ''; u.render(true);
            try { await paintCard(); const url = await app.saveImage(sheet.toDataURL('image/webp', .92), 'card'), p = { id: H.uid(), t: Date.now(), url, cap: title, desc: `a greeting card that ${who.user} made for ${who.char}; it says "${title}"${card.msg.trim() ? ` and the handwritten message "${card.msg.trim().replace(/\s+/g, ' ')}"` : ''}` }; app.houseOf(owner).photos.push(p); save(); picked = p.id; page = 'photo'; txt.desc = null; } catch (e) { console.error('[Pet Together]', e); err = e?.message || String(e); }
            busy = ''; u.render();
        },
        // กรอบรูปจำกัดเวลา
        'frame-go': (v) => { const x = limited().find(y => y.id === v); if (!x) return; app.settings.days_seen = [...(app.settings.days_seen || []), x.key].slice(-40); go('camera'); cam.tab = 'frame'; setBooth({ frame: v }); },
        'frame-skip': (v) => { app.settings.days_seen = [...(app.settings.days_seen || []), String(v)].slice(-40); app.save(); u.render(true); },
        // สมุดความทรงจำ
        turn: (v) => turn(Number(v)),
        cover: (v) => { setBook({ cover: v }); u.render(true); },
        async 'save-page'() { try { give(await F.toBlob(sheet), `pet-together-book-${bk.at}.png`); } catch (e) { err = e.message; u.render(true); } },
        async 'save-book'() {
            if (busy || !bk.pages) return; busy = 'zip'; err = ''; u.render(true); const files = [], c = document.createElement('canvas'), n = bk.pages.length + 2;
            try { for (let i = 0; i < n; i++) { await paintBook(i, c); files.push({ name: `page-${String(i).padStart(3, '0')}.jpg`, blob: await F.toBlob(c, 'image/jpeg', .92) }); } give(await F.zip(files), `pet-together-book-${H.dayKey(Date.now(), 0)}.zip`); } catch (e) { console.error('[Pet Together]', e); err = e.message; }
            busy = ''; u.render(true);
        },
        'read-together': () => {
            const pet = app.pet(), who = app.who(), names = app.pets().map(p => p.name), seen = onPage().slice(0, 4).map(e => (e.k === 'photo' ? `รูปที่เขียนว่า "${e.text}"` : e.k === 'note' ? `โน้ตของ${e.who}ที่เขียนว่า "${e.text}"` : e.text)).map(x => x.slice(0, 160));
            u.share(pet, { th: G.space(`${who.user}กับ${who.nick}เปิดสมุดความทรงจำดูด้วยกัน${seen.length ? ` หยุดอยู่ที่หน้าที่มีเรื่อง ${seen.slice(0, 2).join(' และ ')}` : ''}`), en: `${who.user} and ${who.char} are looking through the scrapbook of their life with ${H.andEn(names)}${seen.length ? `. The page in front of them shows: ${seen.join('; ')}` : ''}` }); u.tellNow();
        },
        home: () => go(''),
        read: (v) => { seen = v; page = 'notes'; err = ''; u.render(); u.shadow.getElementById(`n-${v}`)?.scrollIntoView({ block: 'center' }); },
        mail: () => ink('mail', { hours: home().mail?.h || 6 }),
        stick: () => { if (stick()) u.render(); },
        ask: () => { if (busy) return; const v = stick(); if (v) ink('reply', { reply: v }); },
        answer: () => { const n = home().notes.at(-1); if (n?.by === 'user') ink('reply', { reply: n.text }); },
        tear: (v) => { const h = home(); h.notes = h.notes.filter(n => n.id !== v); save(); u.render(true); },
        routine: (v) => { if ((v === 'wam' || v === 'wpm') && app.pet().sick) { u.flash(`${app.pet().name}ไม่สบาย พักอยู่บ้านก่อนนะ`); return; } kind = v; go('routine'); },
        'do-routine': (v) => {
            const pets = app.pets(), r = H.doRoutine(home(), pets, kind, v, app.who()); if (!r) return go('');
            page = ''; u.share(pets[0], r); u.render();
            if (kind === 'am') { u.feel('happy', 2200, 'hop'); u.puff(STAR, 8, 20); } else u.puff(HEART, 6, 20);
            u.flash(`${kind === 'am' ? 'อรุณสวัสดิ์' : 'ฝันดีนะ'} ได้ ${r.coins} เหรียญ${r.n > 1 ? ` ทำติดกัน ${r.n} วันแล้ว` : ''}`);
        },
        celebrate: (v) => {
            const pet = app.pet(), r = H.celebrate(home(), pet, v, app.who(), app.pets()); if (!r) return;
            if (r.bday === 'me') { u.share(pet, r); opened = T.openGift(home(), pet, app.who()); page = 'gift'; u.share(pet, opened); u.render(); u.feel('happy', 3000, 'hop'); u.puff(STAR, 14, 24); u.puff(HEART, 8, 22); u.flash(`สุขสันต์วันเกิดนะ ได้ ${r.coins} เหรียญ`); return; }
            pet.asleep = false; if (r.wear && !pet.wear[WEAR[r.wear].slot]) pet.wear[WEAR[r.wear].slot] = r.wear; u.share(pet, r); u.render(true); u.feel('happy', 3000, 'hop'); u.puff(STAR, 18, 24); u.puff(HEART, 8, 22);
            u.flash(`${r.fest ? `สุขสันต์วัน${S.FESTS[r.fest].label}` : r.bday ? 'สุขสันต์วันเกิด' : 'สุขสันต์วันพิเศษ'} ได้ ${[`${r.coins} เหรียญ`, r.gift && H.DECOR[r.gift].label, r.wear && WEAR[r.wear].label].filter(Boolean).join(' ')}`);
        },
        layout: (v) => { cam.at = 0; setBooth({ layout: v }); }, tone: (v) => setBooth({ tone: v }), 'frame-set': (v) => setBooth({ frame: v }), deco: (v) => setBooth({ deco: v }), 'cam-tab': (v) => { cam.tab = v; u.render(true); },
        subject: (v) => { const b = booth(); b.cells[cam.at] = v; setBooth({ cells: { ...app.settings.booth.cells, [b.layout]: b.cells } }); },
        async snap() {
            const pet = app.pet(), who = app.who(), owner = pet.owner; if (busy) return; if (home().photos.length >= 200) { err = 'อัลบั้มเต็ม 200 รูปแล้ว ลบรูปเก่าก่อนนะ'; u.render(true); return; }
            busy = 'snap'; err = ''; zap = true; u.render(true); const cap = capNow(pet).trim();
            try {
                await draw(pet, who);
                const url = await app.saveImage(canvas.toDataURL('image/webp', .92), 'polaroid'), b = booth(), names = H.andEn(app.pets().slice(0, 3).map(x => x.name)), own = b.cells.every(k => k === 'own'), d = (txt.desc || '').trim();
                const seen = { pair: `${who.user} and ${who.char} side by side with ${names} in front`, them: who.char, me: who.user, pet: names, close: `a close-up of ${pet.name}'s face`, scene: `${names} at home with small portraits of ${who.user} and ${who.char}`, own: 'a photo of their own' };
                const p = { id: H.uid(), t: Date.now(), url, cap, desc: d || (own ? '' : b.cells.length > 1 ? `a photo booth sheet with ${[...new Set(b.cells.map(k => seen[k]))].join(', ')}` : seen[b.cells[0]]) };
                app.houseOf(owner).photos.push(p); u.share(pet, { th: G.space(`${who.user}กับ${who.nick}${own ? 'เก็บรูปใบใหม่เข้าอัลบั้ม' : `เข้าตู้ถ่ายรูปกับ${pet.name}`}${cap && cap !== pet.name ? ` เขียนใต้ภาพว่า "${cap}"` : ''}`), en: `${who.user} and ${who.char} ${own ? 'put a new photo of themselves in their album' : `squeezed into a photo booth with ${pet.name}`}${cap && cap !== pet.name ? ` and wrote "${cap}" under the picture` : ''}${d ? `; it shows: ${d}` : ''}` });
                picked = p.id; page = 'photo'; txt.cap = txt.desc = null; cam.own = []; cam.stk = []; cam.sel = -1;
            } catch (e) { console.error('[Pet Together]', e); err = e?.message || String(e); }
            busy = ''; zap = false; finale = null; u.render();
        },
        photo: (v) => { picked = v; page = 'photo'; busy = ''; err = ''; txt.desc = null; u.render(); },
        pick: (v) => (v === 'sms' ? smsFile : u.body.querySelector(`[data-hfile="${v}"]`))?.click(),
        withpet: () => { cam.pet = !cam.pet; u.render(true); },
        unface: (v) => { const h = home(); delete h.faces[v]; if (v === 'me') app.dropMe(); save(); faces = []; u.render(true); },
        show: () => { const p = home().photos.find(x => x.id === picked); if (p) u.showPhoto(p); },
        async look() {
            const id = picked, owner = app.pet().owner, p = home().photos.find(x => x.id === id), who = app.who(); if (!p || busy) return; busy = 'look'; err = ''; u.render(true);
            try { const c = fit(await readImage(p.url), 900), t = await AI.lookAt(c.toDataURL('image/jpeg', .85), who, u.set(), app.pets().map(x => x.name).join(', ')), now = app.houseOf(owner)?.photos.find(x => x.id === id); if (now) { now.desc = t; save(); } if (picked === id) txt.desc = null; } catch (e) { console.error('[Pet Together]', e); err = e?.message || String(e); }
            busy = ''; u.render(true);
        },
        frame: () => { home().framed = picked; save(); u.render(true); },
        'drop-ask': () => { busy = 'del'; u.render(true); },
        drop: () => { const h = home(); h.photos = h.photos.filter(p => p.id !== picked); busy = ''; save(); go('album'); },
        async download() { try { const p = home().photos.find(x => x.id === picked); give(await F.toBlob(await F.convert(p.url)), fileName(p, 'png')); } catch (e) { err = e.message; u.render(true); } },
        async share() { try { const p = home().photos.find(x => x.id === picked), f = new File([await F.toBlob(await F.convert(p.url))], fileName(p, 'png'), { type: 'image/png' }); if (navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: p.cap || 'Pet Together' }); else give(f, f.name); } catch (e) { if (e?.name !== 'AbortError') { err = e.message; u.render(true); } } },
        async zip() {
            if (busy) return; busy = 'zip'; err = ''; u.render(true); const list = [...home().photos], files = [];
            try { for (const p of list) { try { files.push({ name: fileName(p, 'jpg', files.length + 1), t: p.t, blob: await F.toBlob(await F.convert(p.url, 'image/jpeg'), 'image/jpeg') }); } catch { /* ไฟล์ถูกลบไปแล้ว ข้าม */ } } if (!files.length) throw new Error('หาไฟล์รูปในอัลบั้มไม่เจอ'); give(await F.zip(files), `pet-together-album-${H.dayKey(Date.now(), 0)}.zip`); } catch (e) { err = e.message; }
            busy = ''; u.render(true);
        },
        start: (v) => { if (!H.placeOpen(v)) return; const pet = app.pet(), no = H.cantDate(pet, v); if (no) { u.flash(no); return; } H.startDate(home(), [pet], v); save(); go('date'); u.feel('happy', 2000, 'hop'); },
        beat: (v) => {
            const pet = app.pet(), h = home(), place = h.date?.place, r = H.pickBeat(h, [pet], v, app.who()); if (!r) return go('dates');
            if (r.end) { finale = { place, said: r.said, gift: r.gift, rank: r.rank, coupon: r.coupon, wear: r.wear }; h.date = null; busy = ''; u.share(pet, r); } else { busy = 'beat'; seen = r.said; save(); }
            u.render(); u.feel('happy', 1800, 'hop'); u.puff(HEART, r.end ? 9 : 4, 20);
        },
        thing: (v) => {
            const pet = app.pet(), h = home(), d = H.DECOR[v], who = app.who(); if (!d) return;
            if (!h.owned.includes(v)) { const cost = h.coupon ? Math.ceil(d.price / 2) : d.price; if (d.from || cost > pet.coins) return; pet.coins -= cost; if (h.coupon) h.coupon = 0; h.owned.push(v); G.log(pet, 'event', `${who.nick}ช่วยยก${d.label}เข้าบ้าน`); // ซื้อหลายชิ้นติดกันเล่ารวมเป็นเรื่องเดียว
                const q = pet.pending || [], last = q.at(-1), things = [...(last?.decor || []), v].slice(-6); if (last?.decor) q.pop();
                u.share(pet, { decor: things, th: G.space(`${who.user}กับ${who.nick}ช่วยกันจัดบ้านใหม่ วาง${H.andTh(things.map(k => H.DECOR[k].label))}`), en: `${who.user} and ${who.char} redecorated together and set up ${H.andEn(things.map(k => H.DECOR[k].en))}` }); }
            const it = H.place(h, pet, v); if (!it) { u.flash(`ห้องนี้วางได้ ${H.MAX_ITEMS} ชิ้น เก็บของเก่าก่อนนะ`); return; } picked = it.id; save(); u.render(true); u.body.scrollTop = 0;
        },
        size: (v) => item(i => { i.s += Number(v) * .12; }), flip: () => item(i => { i.f = i.f ? 0 : 1; }),
        'put-away': () => item((i, l) => { l.splice(l.indexOf(i), 1); picked = ''; }),
        'add-day': () => { const h = home(); if (!txt.dayName.trim() || !txt.dayDate) { err = 'ใส่ชื่อวันกับวันที่ก่อนนะ'; u.render(true); return; } if (h.days.length >= 12) { err = 'จดได้ 12 วัน ลบอันเก่าก่อนนะ'; u.render(true); return; } h.days.push({ id: H.uid(), name: txt.dayName.trim(), date: txt.dayDate }); txt.dayName = txt.dayDate = ''; err = ''; save(); u.render(true); },
        'drop-day': (v) => { const h = home(); h.days = h.days.filter(d => d.id !== v); save(); u.render(true); },
    };

    // ---------- ลากของในห้อง ----------
    u.scene.addEventListener('pointerdown', (e) => {
        if (page !== 'decor' || !u.active() || e.button) return;
        const g = e.target.closest('[data-item]'); if (!g) { if (picked) { picked = ''; u.render(true); } return; }
        e.preventDefault(); const id = g.dataset.item, find = () => H.itemsIn(home(), app.pet()).find(i => i.id === id), it = find(); if (!it) return;
        const r = u.scene.getBoundingClientRect(), k = Math.max(r.width / 400, r.height / 260), ox = r.left + (r.width - 400 * k) / 2, oy = r.bottom - 260 * k, dx = (e.clientX - ox) / k - it.x, dy = (e.clientY - oy) / k - it.y, p = { ...it }; let moved = false;
        u.scene.setPointerCapture(e.pointerId);
        const move = (m) => { p.x = (m.clientX - ox) / k - dx; p.y = (m.clientY - oy) / k - dy; H.clampItem(p); moved = true; g.setAttribute('transform', `translate(${p.x} ${p.y}) scale(${p.f ? -p.s : p.s} ${p.s})`); };
        const up = () => { for (const [n, f] of [['pointermove', move], ['pointerup', up], ['pointercancel', up]]) u.scene.removeEventListener(n, f); const now = find(); if (moved && now) { now.x = p.x; now.y = p.y; save(); } picked = id; u.render(true); };
        u.scene.addEventListener('pointermove', move); u.scene.addEventListener('pointerup', up); u.scene.addEventListener('pointercancel', up);
    });

    /** ส่งไฟล์ให้ผู้เล่นบันทึก */
    function give(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; u.shadow.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30e3); }
    const fileName = (p, ext, n = 0) => `pet-together-${H.dayKey(p.t, 0)}${n ? `-${String(n).padStart(3, '0')}` : ''}${p.cap ? `-${p.cap.replace(/[\\/:*?"<>|.#%\s]+/g, '-').slice(0, 40)}` : ''}.${ext}`;
    // ลากสติกเกอร์บนรูป  วาดใหม่ทีละครั้ง ไม่ซ้อนกัน
    let painting = false, again = false, drag = null, skipClick = false;
    async function repaint() { if (painting) { again = true; return; } painting = true; do { again = false; await draw(app.pet(), app.who()).catch(() => {}); } while (again && page === 'camera'); painting = false; }
    const spot = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    canvas.addEventListener('pointerdown', (e) => {
        const [x, y] = spot(e), W = canvas.width, H2 = canvas.height; let hit = -1; for (let i = cam.stk.length - 1; i >= 0 && hit < 0; i--) { const s = cam.stk[i]; if (Math.hypot((x - s.x) * W, (y - s.y) * H2) < F.stickerReach(s) * W) hit = i; }
        skipClick = hit >= 0 || cam.sel >= 0; if (hit < 0) { if (cam.sel >= 0) { cam.sel = -1; u.render(true); } return; }
        e.preventDefault(); canvas.setPointerCapture(e.pointerId); const s = cam.stk[hit]; drag = { s, dx: x - s.x, dy: y - s.y, fresh: cam.sel !== hit || cam.tab !== 'deco' }; cam.sel = hit;
    });
    canvas.addEventListener('pointermove', (e) => { if (!drag) return; const [x, y] = spot(e); drag.s.x = Math.min(1, Math.max(0, x - drag.dx)); drag.s.y = Math.min(1, Math.max(0, y - drag.dy)); repaint(); });
    const drop2 = () => { setTimeout(() => { skipClick = false; }, 60); if (!drag) return; const f = drag.fresh; drag = null; if (f) { cam.tab = 'deco'; u.render(true); } }; // วาดแผงใหม่ตอนปล่อยนิ้ว ไม่งั้นการลากจะหลุด
    canvas.addEventListener('pointerup', drop2); canvas.addEventListener('pointercancel', drop2);
    canvas.addEventListener('click', (e) => { // แตะช่องในภาพเพื่อเลือก
        if (skipClick) { skipClick = false; return; }
        const b = booth(); if (b.cells.length < 2) return; const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * canvas.width, y = (e.clientY - r.top) / r.height * canvas.height, i = F.cellsOf(b.layout).findIndex(([cx, cy, w, h]) => x >= cx && x <= cx + w && y >= cy && y <= cy + h);
        if (i >= 0) { cam.at = i; cam.tab = 'grid'; u.render(true); }
    });
    let capTimer = 0;
    const redraw = () => { clearTimeout(capTimer); capTimer = setTimeout(() => app.pet() && page === 'camera' && draw(app.pet(), app.who()).catch(() => {}), 200); };
    /** รูปที่ผู้เล่นเลือกจากเครื่อง */
    async function file(k, f) {
        err = '';
        try {
            const c = fit(await readImage(f), k === 'own' ? 1400 : 1000);
            if (k === 'sms') { const h = home(), url = await app.saveImage(fit(await readImage(f), 1100).toDataURL('image/jpeg', .88), 'chat'); if (W.photo(h, url, '', '', H.uid)) { tray = trayAlbum = false; save(); toEnd = true; if (viaChat() || autoSms()) smsSoon(); } }
            else if (k === 'stk' || k === 'ovl') { const a = art(), list = k === 'stk' ? a.stickers : a.frames, max = k === 'stk' ? 40 : 12; if (list.length >= max) throw new Error(`เก็บได้ ${max} ชิ้น ลบของเก่าก่อนนะ`); const big = fit(await readImage(f), k === 'stk' ? 600 : 1600), id = H.uid(), url = await app.saveImage(big.toDataURL('image/png'), k === 'stk' ? 'sticker' : 'frame'); list.push({ id, url }); if (k === 'ovl') Object.assign(app.settings.booth ||= {}, { overlay: id }); else if (cam.stk.length < 24) { cam.stk.push({ url, x: .5, y: .4, s: 1, r: 0 }); cam.sel = cam.stk.length - 1; } app.save(); }
            else if (k === 'own') { const fresh = page !== 'camera', b = booth(); if (fresh) { txt.cap = txt.desc = null; page = 'camera'; cam.tab = 'grid'; cam.at = 0; cam.own = []; b.layout = 'one'; b.cells = ['own']; } cam.own[cam.at] = c.toDataURL('image/jpeg', .92); b.cells[cam.at] = 'own'; Object.assign(app.settings.booth ||= {}, { layout: b.layout, cells: { ...app.settings.booth?.cells, [b.layout]: b.cells } }); app.save(); }
            else { const owner = app.pet().owner, url = await app.saveImage(c.toDataURL('image/webp', .9), `face-${k}`); (app.houseOf(owner).faces ||= {})[k] = { url, y: 12 }; save(); }
        } catch (e) { console.error('[Pet Together]', e); err = e?.name === 'EncodingError' ? 'เปิดรูปนี้ไม่ได้ ลองไฟล์ PNG JPG หรือ WebP' : e?.message || String(e); }
        u.render(true);
    }
    /** รอให้พิมพ์จบชุดก่อน (คนเรามักส่งทีละหลายข้อความ) แล้วค่อยให้ตอบทีเดียว */
    const smsSoon = () => { clearTimeout(smsTimer); smsTimer = setTimeout(() => (viaChat() ? smsToChat() : smsReply()), 1400); };
    /** เล่นในแชทหลัก: ส่งข้อความของเราเข้าแชทเป็นบท ตัวละครเขียนต่อ แล้ว main.js เก็บข้อความที่เขาตอบกลับมาลงมือถือ */
    async function smsToChat() {
        const h = home(), who = app.who(true), pet = app.pet(); if (!h || !who || !pet || !W.unsent(h).length) return;
        if (busy) { smsAgain = busy === 'sms' || busy === 'memo'; return; }
        if (AI.busyElsewhere()) { err = 'แชทหลักกำลังตอบอยู่ รอให้จบแล้วกดส่งเข้าแชทหลักอีกครั้ง'; redrawPhone(); return; }
        const c = SillyTavern.getContext(), pets = app.pets(), aw = W.away(h), pack = W.toChat(h, who, pet.name, ST.useEnglish(u.set().lang, c.chat)), before = c.chat.length;
        const scene = { phone: true, name: pets.map(p => p.name).join(' and '), ids: pets.map(p => p.id), acts: [], facts: pack.facts, where: aw ? 'work' : C.sitting(h) ? 'out' : '', back: aw ? W.hm(W.eta(aw)) : '' };
        busy = 'sms'; err = ''; smsAgain = false; save(); redrawPhone();
        try { await app.sendScene(pack.text, scene, pack.media || null); } catch (e) { console.error('[Pet Together]', e); err = e?.message || String(e); if (SillyTavern.getContext().chat.length === before) W.untell(h, pack.n); }
        busy = ''; save(); redrawPhone();
        if (smsAgain && !err) { smsAgain = false; smsToChat(); }
    }
    /** ให้โมเดลตอบข้อความของเรา ถ้าส่งเพิ่มระหว่างรอคำตอบ จะตอบอีกรอบเมื่อรอบนี้จบ */
    async function smsReply() {
        const h = home(), who = app.who(true), lastU = h ? W.lastMine(h) : null; if (!lastU || !who || !(W.owed(h) || lastU.id !== smsMark)) return;
        if (busy) { smsAgain = busy === 'sms' || busy === 'memo'; return; }
        smsAgain = false; const owner = app.pet().owner;
        await ask('sms', async () => { const h1 = app.houseOf(owner), aw = W.away(h1), sit = C.sitting(h1), im = W.freshImg(h1); smsMark = W.lastMine(h1)?.id || ''; let image = '';
            if (im && !u.set().profile && app.settings.see !== false && await app.canSee()) { try { image = fit(await readImage(im.img), 768).toDataURL('image/jpeg', .85); } catch (e) { console.warn('[Pet Together]', e); } } // โมเดลที่มองรูปได้จะเห็นรูปที่เราเพิ่งส่ง
            return AI.textBack(app.pets(), who, u.set(), W.tail(h1, who, 16), aw ? W.hm(W.eta(aw)) : '', W.hm(Date.now()), sit ? W.camNow(sit.t, app.pet(), who).en : '', { ...phoneOpt(h1), image }); }, (h2, t) => {
            const got = W.answers(h2, t, H.uid); if (!got.length) return;
            if (!(page === 'phone' && u.active())) u.flash(G.space(`${who.nick}: ${got[0].text}`));
        });
        if (err) { smsMark = ''; smsAgain = false; return; }
        if (smsAgain) { smsAgain = false; smsReply(); return; }
        if (app.settings.phoneMemoAuto === true && W.memoDue(app.houseOf(owner))) memoNow(true);
    }
    /** จำนวนข้อความจากแชทหลักที่แนบไปกับคำขอของมือถือ และความจำของมือถือ */
    const storyN = () => ([0, 4, 8, 16].includes(app.settings.phoneStory) ? app.settings.phoneStory : 8);
    const phoneOpt = (h) => ({ memo: W.memoOf(h)?.text || '', storyN: storyN() });
    /** สรุปเรื่องที่คุยในมือถือเก็บเป็นความจำ  quiet = สรุปเองเบื้องหลัง ไม่ขึ้นข้อผิดพลาด */
    async function memoNow(quiet = false) {
        const h = home(), who = app.who(true); if (!h || !who || busy) return; const fresh = W.memoNew(h), thread = W.memoThread(h, who); if (!thread) return;
        const owner = app.pet().owner, upto = fresh.at(-1).t, old = W.memoOf(h)?.text || '';
        if (!quiet) { await ask('memo', () => AI.phoneMemo(who, u.set(), old, thread), (h2, t) => { W.setMemo(h2, t, Date.now(), upto); delete txt.memo; }); return; }
        busy = 'memo';
        try { for (let i = 0; i < 240 && AI.busyElsewhere(); i++) await new Promise(r => setTimeout(r, 500)); const t = await AI.phoneMemo(who, u.set(), old, thread), h1 = app.houseOf(owner); if (t && h1) { W.setMemo(h1, t, Date.now(), upto); delete txt.memo; save(); } } catch (e) { console.error('[Pet Together]', e); }
        busy = ''; if (page === 'work') u.render(true); else if (page === 'phone') redrawPhone();
        if (smsAgain) { smsAgain = false; if (viaChat()) smsToChat(); else smsReply(); }
    }
    // ---------- โทรคุยกัน ----------
    const freshCall = () => ({ state: 'idle', dir: 'out', topic: '', said: [], t0: 0, gen: 0, fresh: 0 });
    /** ให้ตัวละครพูดในสาย (1 คำขอ) ทั้งตอนรับสายและตอนเราพูดตอบ */
    async function callAsk() {
        const c = call, who = app.who(true); if (!c || !who) return; const owner = app.pet().owner, g = ++c.gen;
        await ask('call', () => { const h1 = app.houseOf(owner), aw = W.away(h1), sit = C.sitting(h1); return AI.phoneCall(app.pets(), who, u.set(), W.tail(h1, who, 8), aw ? W.hm(W.eta(aw)) : '', W.hm(Date.now()), sit ? W.camNow(sit.t, app.pet(), who).en : '', { dir: c.dir, topic: c.topic, said: c.said }, phoneOpt(h1)); }, (h2, t) => {
            if (call !== c || c.gen !== g) return; // วางสายไปก่อนแล้ว
            const lines = t.split('\n').map(x => x.trim()).filter(Boolean); c.fresh = lines.length; for (const l of lines) c.said.push({ by: 'c', text: l });
            if (c.state !== 'talk') { c.state = 'talk'; c.t0 = Date.now(); }
        });
        if (call === c && c.state === 'ring') { c.state = 'idle'; u.render(true); } // ต่อสายไม่ติด กลับไปหน้าก่อนโทร (ข้อผิดพลาดยังแสดงอยู่)
    }
    /** วางสาย: เก็บสิ่งที่เขาพูดลงแชท เป็นฟองสายโทร */
    function hangUp() {
        const c = call; call = null; if (!c) return; c.gen++;
        const lines = c.said.filter(x => x.by === 'c').map(x => x.text), h = home(); if (!h || !lines.length) return;
        const m = W.callLog(h, c.dir, lines, (Date.now() - c.t0) / 1000, H.uid); if (!m) return; W.markRead(h); save(); toEnd = true;
        u.flash(`วางสายแล้ว คุยกัน ${W.mmss(m.call.secs)} นาที`);
    }
    /** ตรวจเป็นระยะว่าถึงเวลาที่เขาทักมา น้องเริ่มคิดถึง หรือเขากลับถึงบ้านแล้วหรือยัง */
    function workTick(force = false) {
        const now = Date.now(); if (!force && now - lastSync < 15e3) return; lastSync = now;
        const h = home(), pet = app.pet(), who = app.who(); if (!h || !pet || !who) return;
        const r = h.work || h.phone ? W.sync(h, pet, who.nick, now) : { fresh: [], miss: null, back: false }; let changed = r.fresh.length > 0 || !!r.miss || r.back, said = r.fresh.at(-1)?.text || '';
        if (r.miss) G.log(pet, 'event', `${pet.name}${r.miss.th.replace('{c}', who.nick)}`);
        if (C2.postStories(h, W.away(h, now), pet.name, now).length) changed = true; // สตอรี่จากที่ทำงาน
        const gk = C2.greetDue(h, now); // ทักเช้าและบอกฝันดี
        if (gk && C2.greetAi(h) && !busy && !greeting && !AI.busyElsewhere()) { greeting = true; const owner = pet.owner, w2 = app.who(true); AI.greeting(app.pets(), w2, u.set(), gk, W.hm(now)).catch(() => '').then((t) => { greeting = false; const h2 = app.houseOf(owner); if (!h2) return; const m = C2.greet(h2, gk, pet, t); if (!m) return; save(); if (u.isOpen()) redrawPhone(); if (!(page === 'phone' && u.active())) u.flash(G.space(`${who.nick}ทักมา: ${m.text}`)); }); }
        else if (gk && !greeting && !C2.greetAi(h)) { const m = C2.greet(h, gk, pet, '', now); if (m) { changed = true; said = m.text; r.fresh.push(m); } }
        const nb = GD.nibble(h, pet.name, !pet.asleep && !habitatOf(pet.pack), now); // น้องแอบซนในสวน
        if (nb) { G.log(pet, 'event', `${pet.name}แอบเข้าไปซนในสวน ต้น${GD.CROPS[nb.k].label}โตช้าไปหนึ่งวัน`); changed = true; if (!force) u.flash(G.space(`${pet.name}แอบเข้าไปซนในสวน`)); }
        if (!changed) return;
        if (page === 'phone' && u.active()) { W.markRead(h); toEnd = true; }
        save(); if (force) return; if (u.isOpen()) redrawPhone();
        if (r.back) u.flash(G.space(`${who.nick}กลับถึงบ้านแล้ว`)); else if (r.fresh.length && !(page === 'phone' && u.active())) u.flash(G.space(`${who.nick}ทักมา: ${said}`));
    }
    return {
        file,
        /** เลื่อนรูปหน้าให้พอดีกรอบ */
        face(t) { const k = t.dataset.hface, f = home().faces?.[k] || app.myFace(); if (!f) return; f.y = Number(t.value); const im = t.closest('.who1').querySelector('img'); if (im) im.style.objectPosition = `50% ${f.y}%`; faces = []; redraw(); },
        /** บันทึกเมื่อแก้เสร็จ */
        toggle(t) { const k = t.dataset.hset; if (k === 'greet-on' || k === 'greet-ai') { const h = home(); h.greet = { on: C2.greetOn(h), ai: C2.greetAi(h), [k === 'greet-on' ? 'on' : 'ai']: t.checked }; save(); u.render(true); return; } if (k === 'jar-auto') { C2.jarAuto(home(), t.checked); save(); u.render(true); return; }
            if (k === 'sms-auto') { app.settings.phoneAuto = t.checked; app.save(); u.render(true); return; } if (k === 'memo-auto') { app.settings.phoneMemoAuto = t.checked; app.save(); return; } if (k === 'work-on') { W.setPlan(home(), { on: t.checked }); lastSync = 0; save(); u.render(true); return; } if (k === 'work-s' || k === 'work-e') { const n = W.toMin(t.value); if (n === null) return; W.setPlan(home(), { [k === 'work-s' ? 's' : 'e']: n }); lastSync = 0; save(); u.render(true); return; }
            if (k === 'see') { app.settings.see = t.checked; app.save(); u.render(true); } else if (k === 'season') { const v = t.value; if (v !== 'auto' && v !== 'off' && !H.themesOf(home()).includes(v)) return; app.settings.season = S.cfg.mode = v; S.cfg.have = H.themesOf(home()); app.save(); app.changed(); u.render(true); } else if (k === 'bday') {
                const row = t.closest('.bd'), d = row.querySelector('[data-part=d]').value, m = row.querySelector('[data-part=m]').value, v = d && m ? `${pad2(m)}-${pad2(d)}` : '', key = t.dataset.v; if (!v && (d || m) && !H.bdaysOf(home())[key]) return;
                if (key === 'me') { app.settings.bday = S.cfg.bday = v; app.save(); } else { const b = home().bdays ||= {}; if (v) b[key] = v; else delete b[key]; }
                save(); if (v || (!d && !m)) u.render(true);
            } else if (k === 'booknotes') { setBook({ notes: t.checked }); bk.pages = null; u.render(true); } else setBooth({ [k]: t.checked }); },
        done(t) { if (t.dataset.hin === 'memo') { W.setMemo(home(), t.value); save(); return; } if (t.dataset.hin === 'title') { setBook({ title: t.value.trim() }); u.render(true); return; } if (t.dataset.hin === 'desc' && page === 'photo') { const p = home().photos.find(x => x.id === picked); if (p) p.desc = t.value.trim(); } save(); },
        html, after, deco, outing, banners,
        /** ผนังและพื้นที่เลือกไว้ของห้องนั่งเล่น */
        wall: () => { const w = home()?.wall; return w && typeof w === 'object' ? w : null; },
        /** เรียกทุกวินาที: นับถอยหลังคืนส่งท้ายปี */
        clock() {
            workTick();
            if (page === 'call' && call?.state === 'talk') { const el = u.body.querySelector('.calltime'); if (el) el.textContent = W.mmss((Date.now() - call.t0) / 1000); }
            else if (page === 'apps') { const el = u.body.querySelector('.scrclock'); if (el && el.textContent !== W.hm(Date.now())) el.textContent = W.hm(Date.now()); }
            const h = home(), left = h ? S.countdown() : null; let el = u.scene.querySelector('.count');
            if (left === null || left > 600) { el?.remove(); return; }
            if (left > 0) { if (!el) { el = document.createElement('span'); el.className = 'count'; el.setAttribute('role', 'timer'); u.scene.append(el); } el.textContent = left <= 10 ? String(left) : `อีก ${pad2(Math.floor(left / 60))}:${pad2(left % 60)} ถึงปีใหม่`; el.classList.toggle('big', left <= 10); return; }
            el?.remove(); const y = new Date().getFullYear(), key = `count:${y}`; if (h.done.includes(key)) return;
            const pet = app.pet(), who = app.who(), names = app.pets().map(p => p.name); h.done = [...h.done, key].slice(-200); pet.coins += 30; for (const p of app.pets()) p.asleep = false;
            const t = G.space(`${who.user}กับ${who.nick}นับถอยหลังเข้าปี ${y + 543} ด้วยกัน มี${H.andTh(names)}อยู่ตรงกลาง`), d = G.log(pet, 'act', t, who.nick); d.pin = true; d.mark = 'count';
            u.share(pet, { th: t, en: `${who.user} and ${who.char} have just counted down to midnight together with ${H.andEn(names)} between them; it is now the first minutes of ${y}` });
            if (u.isOpen()) { const fx = u.scene.querySelector('.fx'); fx.insertAdjacentHTML('beforeend', SA.fireworksSVG()); const fw = fx.lastElementChild; setTimeout(() => fw.remove(), 15e3); u.feel('happy', 5000, 'hop'); u.puff(STAR, 16, 24); u.puff(HEART, 8, 22); }
            u.render(true); u.flash(`สวัสดีปีใหม่ ${y + 543} ได้ 30 เหรียญ`);
        },
        /** มีคำชวนหรือลูกเพิ่งเกิด ขึ้นก่อนเหตุการณ์อื่น */
        urgent: () => { const h = home(); return !!h && (T.born(h) || !!T.askNow(h)); },
        /** ตัวละครไปทำงานอยู่ไหม คืนกะและเวลาที่จะกลับ */
        away: () => { const h = home(), s = h ? W.away(h) : null; return s ? { ...s, back: W.hm(W.eta(s)) } : null; },
        /** ข้อความในมือถือที่ยังไม่ได้อ่าน */
        unread: () => { const h = home(); return h ? W.unread(h) : 0; },
        /** น้องคิดถึงคนที่ไปทำงาน (ยังไม่ได้เล่าให้เขาฟัง) */
        missing: () => { const h = home(), s = h ? W.away(h) : null, m = s ? W.missOf(h) : null; return m && m.id === s.id ? m : null; },
        guest: () => { const g = T.guestOf(home()); return g && !outing() ? { ...guestPet(g.k), id: g.id, side: home().nest ? 'left' : '' } : null; },
        view: () => ({ phone: 'phone', apps: 'phone', call: 'phone', decor: 'decor', date: 'date', camera: 'camera', album: 'album', photo: 'album', book: 'album', recap: 'album', journal: 'album', card: 'album' }[page] || 'home'),
        act: (k, v) => acts[k]?.(v),
        input(t) { const k = t.dataset.hin; if (k === 'stktext') { const s = cam.stk[cam.sel]; if (s) { s.text = t.value; repaint(); } return; } if (k === 'cardmsg') { card.msg = t.value; clearTimeout(cardTimer); cardTimer = setTimeout(paintCard, 250); return; } txt[k] = t.value; if (k === 'cap') redraw(); },
        go(p) { finale = null; picked = ''; enter(p); },
        routine(k) { const pets = app.pets(), l = Object.keys(H.ROUTINES[k].picks); if (H.routineDone(home(), k)) return ''; kind = k; const r = H.doRoutine(home(), pets, k, l[Math.floor(Math.random() * l.length)], app.who()); u.share(pets[0], r); return `${r.th} ได้ ${r.coins} เหรียญ`; },
        reset() { page = ''; err = ''; opened = null; bk.pages = null; bk.at = 0; picked = seen = ''; finale = null; if (!['mail', 'reply', 'journal', 'letter'].includes(busy)) busy = ''; Object.assign(txt, { note: '', cap: null, desc: null, dayName: '', dayDate: '' }); },
        esc() { if (!page) return false; go({ photo: 'album', camera: finale ? 'date' : 'album', phone: 'apps', call: 'apps', work: workBack }[page] || (fromApps ? 'apps' : '')); return true; },
        tucked: (pet) => { const h = home(); return !!h && H.tucked(h, pet) && !outing(); },
        /** เรื่องที่รออยู่: โน้ตใหม่ หรือวันสำคัญ */
        waiting() { const h = home(); return !h ? '' : W.backView(h, app.pets()) ? 'home' : W.unread(h) ? 'mail' : T.born(h) ? 'paw' : T.askNow(h) ? 'stroke' : h.mail ? 'mail' : T.guestOf(h) && !T.guestOf(h).did ? 'paw' : H.celebrations(h, app.pets(), Date.now(), app.who()).some(c => !c.wait) ? 'cake' : ''; },
        photo: src,
    };
}
