// เรื่องของเราสองคน: ทักเช้าและบอกฝันดี คำถามประจำวัน จดหมายถึงอนาคต กระปุกออม วันลา และสตอรี่จากที่ทำงาน
// กติกาล้วน ไม่ import อะไร ข้อมูลอยู่ในบ้าน: home.greet, home.qa, home.capsules, home.jar, home.stories และ home.work.off
const MIN = 60e3, HOUR = 3600e3, DAY = 24 * HOUR, pad = (n) => String(n).padStart(2, '0');
const dayOf = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const pick = (list, seed) => list[hash(seed) % list.length];
const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const arr = (x) => (Array.isArray(x) ? x : []);
const fill = (t, v) => t.replace(/\{(\w)\}/g, (_, k) => v[k] ?? '');

// ---------- ทักเช้าและบอกฝันดี ----------
const GREET = {
    am: ['อรุณสวัสดิ์ ตื่นหรือยัง', 'เช้าแล้วนะ {p}ตื่นมาป่วนหรือยัง', 'ตื่นได้แล้ว วันนี้อย่าลืมกินข้าวเช้านะ', 'อรุณสวัสดิ์ ฝากลูบหัว{p}แทนด้วย', 'เช้านี้อากาศดี ลุกมาเปิดม่านให้{p}หน่อย'],
    amHungry: ['อรุณสวัสดิ์ {p}น่าจะหิวแล้ว อย่าลืมป้อนข้าวเช้านะ'],
    pm: ['ดึกแล้ว นอนได้แล้วนะ', 'ฝันดีนะ ห่มผ้าให้{p}ด้วย', 'วันนี้เหนื่อยไหม พักได้แล้ว ฝันดี', 'ปิดไฟนอนได้แล้ว พรุ่งนี้ค่อยเล่นกับ{p}ต่อ', 'ฝันดีนะ ทั้งเธอทั้ง{p}'],
    pmAwake: ['ดึกแล้ว {p}ยังไม่นอนอีกเหรอ พาเข้านอนได้แล้ว'],
};
export const greetOn = (home) => obj(home?.greet).on !== false;
export const greetAi = (home) => obj(home?.greet).ai === true;
/** ถึงเวลาทักหรือยัง: เช้า 6:30 ถึง 10:59 กลางคืน 21:30 ถึง 23:59 วันละครั้งต่อช่วง  คืน 'am' | 'pm' | '' */
export function greetDue(home, now = Date.now()) {
    if (!greetOn(home)) return '';
    const d = new Date(now), m = d.getHours() * 60 + d.getMinutes(), k = m >= 390 && m < 660 ? 'am' : m >= 1290 ? 'pm' : ''; if (!k) return '';
    return arr(home.phone).some(x => x.id === `g-${dayOf(now)}-${k}`) ? '' : k;
}
/** ข้อความทักแบบสำเร็จรูป ดูจากสภาพน้องจริง */
export function greetText(k, pet, now = Date.now()) {
    const kind = k === 'am' ? (pet?.stats?.food < 40 ? 'amHungry' : 'am') : (pet && !pet.asleep ? (hash(`aw:${dayOf(now)}`) % 2 ? 'pmAwake' : 'pm') : 'pm');
    return fill(pick(GREET[kind], `${k}:${dayOf(now)}`), { p: pet?.name || 'น้อง' });
}
/** ลงข้อความทักในมือถือ (text ว่าง = ใช้แบบสำเร็จรูป) คืนข้อความที่ลง หรือ null ถ้าลงไปแล้ว */
export function greet(home, k, pet, text = '', now = Date.now()) {
    const id = `g-${dayOf(now)}-${k}`, l = arr(home.phone); if (l.some(x => x.id === id)) return null;
    const m = { id, t: now, by: 'c', text: String(text || greetText(k, pet, now)).replace(/\s+/g, ' ').trim().slice(0, 300), ...(text ? { ai: 1 } : {}) };
    home.phone = [...l, m].sort((a, b) => a.t - b.t).slice(-80); return m;
}

// ---------- คำถามประจำวันของเราสองคน ----------
export const QUESTIONS = [
    ['ถ้า{p}พูดได้หนึ่งประโยค อยากให้พูดว่าอะไร', 'If {p} could say one sentence, what would you want it to be?'],
    ['ช่วงเวลาไหนของวันที่ชอบที่สุดตอนอยู่บ้านด้วยกัน', 'Which moment of the day at home together do you like best?'],
    ['{p}เหมือนใครในบ้านมากกว่ากัน', 'Who in the house does {p} take after more?'],
    ['ถ้าได้หยุดยาวหนึ่งสัปดาห์ อยากพา{p}ไปที่ไหน', 'With a whole week off, where would you take {p}?'],
    ['เรื่องเล็ก ๆ ที่อีกฝ่ายทำแล้วใจฟูคืออะไร', 'What small thing does the other one do that makes your heart swell?'],
    ['ถ้าต้องตั้งชื่อเล่นใหม่ให้{p} จะตั้งว่าอะไร', 'If you had to give {p} a new nickname, what would it be?'],
    ['นิสัยไหนของ{p}ที่แอบน่ารำคาญแต่ก็รัก', 'Which habit of {p} is secretly annoying but you love it anyway?'],
    ['อาหารที่อยากให้อีกฝ่ายทำให้กินบ่อย ๆ คืออะไร', 'What dish do you wish the other one cooked for you more often?'],
    ['วันแรกที่{p}มาอยู่บ้าน จำอะไรได้ชัดที่สุด', 'What do you remember most clearly about the first day {p} came home?'],
    ['ถ้าบ้านเรามีห้องเพิ่มได้หนึ่งห้อง อยากให้เป็นห้องอะไร', 'If our home could have one more room, what should it be?'],
    ['เพลงไหนที่ฟังแล้วนึกถึงเราสองคน', 'Which song makes you think of the two of us?'],
    ['อะไรที่อยากทำด้วยกันแต่ยังไม่ได้ทำสักที', 'What do you want us to do together that we still have not done?'],
    ['ตอนที่อีกฝ่ายไม่อยู่บ้าน คิดถึงอะไรที่สุด', 'When the other one is away from home, what do you miss most?'],
    ['ถ้า{p}มีงานทำ คิดว่าจะทำอาชีพอะไร', 'If {p} had a job, what would it be?'],
    ['ของชิ้นไหนในบ้านที่มีความหมายกับเราที่สุด', 'Which thing in our home means the most to us?'],
    ['วันหยุดในฝันของเราสามคนเป็นแบบไหน', 'What does the dream day off for the three of us look like?'],
    ['เรื่องไหนที่อยากขอบคุณอีกฝ่ายแต่ไม่เคยพูด', 'What have you wanted to thank the other one for but never said?'],
    ['ถ้าให้คะแนนการเลี้ยง{p}ของเราเต็มสิบ ให้เท่าไร เพราะอะไร', 'Out of ten, how well are we raising {p}, and why?'],
    ['ท่าทางไหนของ{p}ที่เห็นแล้วใจละลายทุกที', 'Which thing {p} does melts your heart every time?'],
    ['มื้อเช้าในฝันของเราเป็นยังไง', 'What is our dream breakfast like?'],
    ['อีกสิบปีข้างหน้า อยากให้บ้านเราเป็นแบบไหน', 'Ten years from now, what should our home be like?'],
    ['ถ้าต้องอธิบายอีกฝ่ายด้วยคำสามคำ จะใช้คำว่าอะไร', 'Describe the other one in three words.'],
    ['{p}ทำอะไรเก่งที่สุดในบ้าน', 'What is {p} best at in this house?'],
    ['คืนที่ฝนตก อยากทำอะไรด้วยกัน', 'On a rainy night, what do you want to do together?'],
    ['ความทรงจำไหนกับ{p}ที่อยากเก็บไว้ตลอดไป', 'Which memory with {p} do you want to keep forever?'],
    ['ถ้าเลือกได้หนึ่งอย่าง อยากให้อีกฝ่ายเลิกกังวลเรื่องอะไร', 'If you could choose one thing, what should the other one stop worrying about?'],
    ['ของขวัญที่ไม่ต้องใช้เงินที่อยากได้จากอีกฝ่ายคืออะไร', 'What gift that costs nothing would you like from the other one?'],
    ['ตอนไหนที่รู้สึกว่าเราเป็นครอบครัวจริง ๆ', 'When did it really feel like we are a family?'],
    ['ถ้า{p}เขียนไดอารี่ วันนี้จะเขียนว่าอะไร', 'If {p} kept a diary, what would today say?'],
    ['อยากให้พรุ่งนี้เริ่มต้นยังไง', 'How would you like tomorrow to begin?'],
];
const dayIndex = (now) => { const d = new Date(now); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
/** คำถามของวันนี้ เรียงวนไปเรื่อย ๆ ไม่ซ้ำจนครบชุด */
export function questionOf(now = Date.now(), petName = 'น้อง') { const i = dayIndex(now) % QUESTIONS.length, q = QUESTIONS[i]; return { d: dayOf(now), i, th: fill(q[0], { p: petName }), en: fill(q[1], { p: petName }) }; }
export const qaToday = (home, now = Date.now()) => arr(home?.qa).find(x => x.d === dayOf(now)) || null;
export const QA_COINS = 5;
/** บันทึกคำตอบของเรา คืน true ถ้าเป็นคำตอบแรกของวัน (ได้เหรียญ) */
export function answerMine(home, text, petName, now = Date.now()) {
    const t = String(text).replace(/\s+/g, ' ').trim().slice(0, 400); if (!t) return null;
    const q = questionOf(now, petName), cur = qaToday(home, now);
    if (cur) { cur.me = t; return { first: false, entry: cur }; }
    const e = { d: q.d, i: q.i, q: q.th, me: t, them: '', t: now }; home.qa = [...arr(home.qa), e].slice(-120); return { first: true, entry: e };
}
export function answerTheirs(home, text, now = Date.now()) { const cur = qaToday(home, now), t = String(text).replace(/\s+/g, ' ').trim().slice(0, 500); if (!cur || !t) return null; cur.them = t; return cur; }

// ---------- จดหมายถึงอนาคต ----------
export const MAX_CAPSULES = 30;
export const capsules = (home) => arr(home?.capsules);
/** ปิดผนึกจดหมาย เปิดได้เมื่อถึงวัน open (เวลา) */
export function seal(home, by, text, open, uid, now = Date.now()) {
    const t = String(text).trim().slice(0, 1500); if (!t || !(open > now) || capsules(home).length >= MAX_CAPSULES) return null;
    const c = { id: uid(), t: now, open: Math.round(open), by: by === 'c' ? 'c' : 'u', text: t }; home.capsules = [...capsules(home), c]; return c;
}
export const capsuleDue = (c, now = Date.now()) => !c.opened && now >= c.open;
export const dueCount = (home, now = Date.now()) => capsules(home).filter(c => capsuleDue(c, now)).length;
export function openCapsule(home, id, now = Date.now()) { const c = capsules(home).find(x => x.id === id); if (!c || !capsuleDue(c, now)) return null; c.opened = now; return c; }
export function dropCapsule(home, id) { const n = capsules(home).length; home.capsules = capsules(home).filter(c => c.id !== id); return home.capsules.length < n; }
export const daysLeft = (c, now = Date.now()) => Math.max(0, Math.ceil((c.open - now) / DAY));

// ---------- กระปุกออมของบ้าน ----------
export const GOALS = {
    feast: { label: 'มื้อใหญ่ฉลองทั้งบ้าน', cost: 120, th: '{u}กับ{c}ทำมื้อใหญ่ฉลองกันทั้งบ้าน {p}ได้กินของโปรดจนพุงกาง', en: '{u} and {c} cooked a big celebration dinner at home with the savings from their jar, and {p} ate until round', fx: { food: 40, fun: 20 } },
    gift: { label: 'ของขวัญให้กันและกัน', cost: 180, th: '{u}กับ{c}แกะกระปุกไปซื้อของขวัญให้กันและกัน มีของเล่นชิ้นใหม่ให้{p}ด้วย', en: '{u} and {c} broke open their savings jar to buy each other a present, and a new toy for {p} too', fx: { food: 0, fun: 30 } },
    trip: { label: 'ทริปค้างคืนสามคน', cost: 300, th: '{u}กับ{c}พา{p}ไปเที่ยวค้างคืนด้วยเงินที่ออมด้วยกัน เป็นทริปแรกที่ได้นอนต่างที่', en: '{u} and {c} took {p} on an overnight trip paid for with the money they saved together, their first night away from home', fx: { food: 20, fun: 45 }, frame: 'trip' },
};
export const jarOf = (home) => { const j = obj(home?.jar); return { goal: Object.hasOwn(GOALS, j.goal) ? j.goal : 'feast', saved: Math.max(0, Math.round(Number(j.saved) || 0)), auto: j.auto === true, done: arr(j.done).filter(k => Object.hasOwn(GOALS, k)) }; };
const setJar = (home, patch) => { home.jar = { ...jarOf(home), ...patch }; return jarOf(home); };
export const jarGoal = (home, k) => (Object.hasOwn(GOALS, k) ? setJar(home, { goal: k }) : jarOf(home));
export const jarAuto = (home, on) => setJar(home, { auto: !!on });
/** หยอดกระปุก คืนจำนวนที่หยอดได้จริง */
export function deposit(home, n, have) { const v = Math.max(0, Math.min(Math.round(n) || 0, Math.round(have) || 0)); if (v) setJar(home, { saved: jarOf(home).saved + v }); return v; }
export const jarReady = (home) => { const j = jarOf(home); return j.saved >= GOALS[j.goal].cost; };
/** ใช้เงินในกระปุกตามเป้าที่ตั้งไว้ คืนเรื่องที่เกิดขึ้น */
export function spend(home, who, names) {
    const j = jarOf(home), g = GOALS[j.goal]; if (j.saved < g.cost) return null;
    setJar(home, { saved: j.saved - g.cost, done: [...j.done, j.goal].slice(-60) });
    const v = { u: who.user, c: who.nick, p: names.join('กับ') }, ve = { u: who.user, c: who.char, p: names.join(' and ') };
    return { key: j.goal, label: g.label, fx: g.fx, frame: g.frame || '', th: fill(g.th.replace('{u}', 'คุณ'), v), en: fill(g.en, ve) };
}

// ---------- วันลา ----------
export const OFF_ACTS = {
    sleepin: { label: 'นอนตื่นสายด้วยกัน', th: '{u}กับ{c}นอนตื่นสาย มี{p}ซุกอยู่ตรงกลาง', en: '{u} and {c} slept in on the day off, with {p} tucked between them', fx: { energy: 25, fun: 8 } },
    bigmeal: { label: 'ทำมื้อสายแบบไม่รีบ', th: '{u}กับ{c}ทำมื้อสายด้วยกันแบบไม่ต้องรีบ {p}ได้ชิมด้วย', en: '{u} and {c} made a slow, unhurried brunch together on the day off, and {p} got a taste', fx: { food: 25, fun: 8 } },
    movie: { label: 'ดูหนังกับน้องบนโซฟา', th: '{u}กับ{c}นั่งดูหนังบนโซฟา {p}หลับไปตั้งแต่ครึ่งเรื่อง', en: '{u} and {c} watched a film on the sofa on the day off, and {p} fell asleep halfway through', fx: { fun: 22 } },
};
const monthOf = (now) => dayOf(now).slice(0, 7);
export const offToday = (home, now = Date.now()) => obj(home?.work).off === dayOf(now);
/** ลางานได้เดือนละครั้ง */
export const canOff = (home, now = Date.now()) => obj(home?.work).offMonth !== monthOf(now);
export function takeOff(home, now = Date.now()) { if (!canOff(home, now)) return false; const w = home.work = obj(home.work); w.off = dayOf(now); w.offMonth = monthOf(now); w.offDid = []; return true; }
export const offDone = (home, now = Date.now()) => (offToday(home, now) ? arr(obj(home.work).offDid).filter(k => Object.hasOwn(OFF_ACTS, k)) : []);
export function offAct(home, k, who, names, now = Date.now()) {
    if (!offToday(home, now) || !Object.hasOwn(OFF_ACTS, k) || offDone(home, now).includes(k)) return null;
    const a = OFF_ACTS[k], w = home.work; w.offDid = [...offDone(home, now), k];
    return { key: k, fx: a.fx, all: w.offDid.length === Object.keys(OFF_ACTS).length, th: fill(a.th.replace('{u}', 'คุณ'), { c: who.nick, p: names.join('กับ') }), en: fill(a.en, { u: who.user, c: who.char, p: names.join(' and ') }) };
}

// ---------- สตอรี่ของแฟนจากที่ทำงาน ----------
export const STORIES = [
    { art: 'coffee', th: 'กาแฟแก้วแรกของวัน' }, { art: 'coffee', th: 'แก้วที่สองแล้ว วันนี้ยาวแน่' }, { art: 'desk', th: 'โต๊ะรกอีกแล้ว แต่รูป{p}ยังตั้งอยู่ที่เดิม' }, { art: 'desk', th: 'งานกองเท่านี้ อยากกลับไปหา{p}' },
    { art: 'rain', th: 'ฝนตกหน้าออฟฟิศ ที่บ้านตกไหม' }, { art: 'rain', th: 'ฟ้าครึ้มมาก ฝากเก็บผ้าด้วยนะ' }, { art: 'lunch', th: 'มื้อเที่ยงวันนี้' }, { art: 'lunch', th: 'กินข้าวคนเดียว คิดถึงโต๊ะกินข้าวที่บ้าน' },
    { art: 'sunset', th: 'แสงเย็นจากหน้าต่างออฟฟิศ ใกล้ได้กลับแล้ว' }, { art: 'sunset', th: 'ฟ้าสวย อยากให้เห็นด้วยกัน' },
];
/** สตอรี่ที่ถึงเวลาโพสต์ในกะนี้ (วันละไม่เกินสอง)  shift = { id, from, plan, until }  คืนรายการที่เพิ่งเพิ่ม */
export function postStories(home, shift, petName, now = Date.now()) {
    if (!shift) return []; const L = shift.plan - shift.from, list = arr(home.stories), out = [];
    const late = hash(`st:${shift.id}`) % 2 === 0, slots = [[0, shift.from + Math.min(50 * MIN, L * .15), ['coffee', 'desk']], [1, shift.from + L * (late ? .8 : .5), late ? ['sunset'] : ['rain', 'lunch', 'desk']]];
    for (const [n, t, arts] of slots) {
        const id = `s-${shift.id}-${n}`; if (t > now || t >= shift.until || list.some(x => x.id === id) || out.some(x => x.id === id)) continue;
        if (n === 1 && hash(`st2:${shift.id}`) % 3 === 0) continue; // บางวันโพสต์แค่ครั้งเดียว
        const art = pick(arts, id), s = pick(STORIES.filter(x => x.art === art), `${id}:t`);
        out.push({ id, t: Math.round(t), art, text: fill(s.th, { p: petName }) });
    }
    if (out.length) home.stories = [...list, ...out].sort((a, b) => a.t - b.t).slice(-40);
    return out;
}
