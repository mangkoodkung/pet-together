// คุยกับโมเดลผ่าน SillyTavern เพื่อให้ตัวละครมีส่วนร่วมกับน้อง
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const { SPECIES, WEAR, kindEn } = await import(`./pet-art.js${V}`);
const { daypart } = await import(`./rooms.js${V}`);
const { placeOf, isPhoto } = await import(`./photo.js${V}`);
const { homeLines } = await import(`./home.js${V}`);
const { togetherLines } = await import(`./together.js${V}`);
const { originLine } = await import(`./origin.js${V}`);
const { TRAITS, STAGES, stageOf, status, petDays, pins, TRICKS, knows } = await import(`./game.js${V}`);
const { habitOf } = await import(`./quirks.js${V}`);
const { choreView } = await import(`./extras.js${V}`);
const { recentLines } = await import(`./work.js${V}`);
/** ข้อความในมือถือที่คุยกันนอกแชทหลัก ให้ตัวละครในแชทหลักรู้ด้วย */
const phoneLines = (home, who, full) => { const l = recentLines(home, who, Date.now(), full ? 6 : 3); return l.length ? [`Recent texts between ${who.user} and ${who.char} in their private chat app (already sent and read): ${l.join(' / ')}`] : []; };
const { palOf } = await import(`./events.js${V}`);
const { careLines } = await import(`./care.js${V}`);
const TINT_EN = { red: 'red', orange: 'orange', yellow: 'yellow', green: 'green', blue: 'blue', purple: 'purple', pink: 'pink' };

const st = () => SillyTavern.getContext();
const cut = (s, n) => { s = String(s || '').trim(); return s.length > n ? s.slice(0, n) + '…' : s; };
const strip = (s) => String(s || '').replace(/<(think|thinking|reasoning)>[\s\S]*?<\/\1>/gi, '').replace(/^[\s\S]*?<\/(think|thinking|reasoning)>/i, '').replace(/```[a-z]*\n?|```/gi, '').replace(/<[^>]+>/g, '').trim();

// ไดอารี่เรียกผู้เล่นว่า "คุณ" ซึ่งในพรอมป์ตจะกำกวม
const named = (t, who) => t.replace(/^คุณ ?(?=กับ|ให้|ป้อน|โยน|เล่น|พา|สอน|อาบ|ลูบ|ปลุก)/, who.user).replace('ตอนคุณไม่อยู่', `ตอน${who.user}ไม่อยู่`);

export function describePet(pet, who) {
    const kind = pet.image ? 'pet' : kindEn(pet) || 'pet';
    const lean = pet.bondUser - pet.bondChar;
    const wear = (isPhoto(pet) ? [] : Object.values(pet.wear || {})).filter(w => typeof w === 'string' && Object.hasOwn(WEAR, w)).map(w => `${WEAR[w].en}${Object.hasOwn(TINT_EN, pet.tint?.[w] || '') ? ` (in ${TINT_EN[pet.tint[w]]})` : ''}`);
    const n = Object.fromEntries(Object.entries(pet.stats).map(([k, v]) => [k, Math.round(v)]));
    return [
        `Name: ${pet.name}. A ${STAGES[stageOf(pet)].en} ${kind}, ${TRAITS[pet.trait]?.en || 'sweet'}.${habitOf(pet) ? ` Habit: it ${habitOf(pet).en}.` : ''}${palOf(pet) ? ` Best friends with ${cut(palOf(pet).name, 24)}, another pet in the same home.` : ''}${pet.desc ? ` Looks: ${cut(pet.desc, 200)}.` : ''} Raised together by ${who.user} and ${who.char} for ${petDays(pet)} day(s).${pet.origin ? ` Origin: ${cut(originLine(pet, who), 260)}.` : ''}`,
        `Right now it is ${status(pet).en} (fullness ${n.food}/100, fun ${n.fun}/100, cleanliness ${n.clean}/100, energy ${n.energy}/100)${wear.length ? `, wearing ${wear.join(' and ')}` : ''}.`,
        ...(knows(pet).length ? [`Tricks it can do on command: ${knows(pet).map(k => TRICKS[k].en).join(', ')}.`] : []), ...(Number(pet.groomed) > Date.now() ? ['It was at the groomer recently: freshly trimmed, fluffy and sweet-smelling.'] : []),
        ...((cv) => (cv.u + cv.c ? [`Care this week so far: ${who.user} ${cv.u} time(s), ${who.char} ${cv.c} time(s).`] : []))(choreView(pet)),
        `Attachment: ${Math.abs(lean) < 8 ? `it loves ${who.user} and ${who.char} about equally` : lean > 0 ? `it clearly prefers ${who.user} over ${who.char}` : `it clearly prefers ${who.char} over ${who.user}`}.`,
    ].join('\n');
}

/** ความทรงจำที่ปักหมุดไว้ เก่าไปใหม่ */
const memories = (pet, who, n) => pins(pet).slice(-n).map(d => `- ${new Date(d.t).toLocaleDateString('en-CA')}: ${d.kind === 'say' ? `${d.who} said "${cut(d.text, 160)}"` : cut(named(d.text, who), 160)}`).join('\n');

/** แทรกข้อมูลน้องไปกับทุกข้อความมากแค่ไหน ผู้เล่นเลือกเอง */
export const SEND = {
    full: { label: 'ครบทุกเรื่อง', hint: 'ความทรงจำ 8 เรื่อง โน้ต รูป เดต ของแต่งบ้าน' },
    mid: { label: 'พอดี ๆ', hint: 'นิสัย อาการ ความทรงจำ 4 เรื่อง กับเรื่องของวันนี้' },
    brief: { label: 'ย่อ', hint: 'ชื่อ นิสัย อาการ ความทรงจำ 3 เรื่อง' },
    off: { label: 'ไม่ส่ง', hint: 'รู้จักน้องเฉพาะตอนที่เราดูแลหรือเล่าเรื่องน้องในแชท' },
};
const kindOf = (p) => (p.image ? p.desc || 'pet' : kindEn(p));
/** ข้อความสั้นที่แทรกในแชทหลัก ตัวที่เลือกอยู่ละเอียดสุด */
export function injection(pets, who, home, level = 'full') {
    if (level === 'off') return '';
    const [pet, ...rest] = pets, full = level === 'full', mem = memories(pet, who, { full: 8, mid: 4 }[level] || 3);
    if (level === 'brief') return `[Shared pet of ${who.user} and ${who.char}: ${pet.name}, a ${STAGES[stageOf(pet)].en} ${kindOf(pet)}, ${TRAITS[pet.trait]?.en || 'sweet'}, currently ${status(pet).en}.${rest.length ? ` They also keep ${rest.map(p => p.name).join(', ')}.` : ''}${mem ? `\nShared memories:\n${mem}` : ''}\nBackground only; mention it when it fits.]`;
    const recent = pet.diary.filter(d => !['say', 'memo'].includes(d.kind) && !d.pin && Date.now() - d.t < 86400e3).slice(-3).map(d => named(d.text, who)).join('; ');
    const others = rest.map(p => `- ${p.name}: a ${STAGES[stageOf(p)].en} ${kindOf(p)}, ${TRAITS[p.trait]?.en || 'sweet'}, currently ${status(p).en}.${p.parents?.includes(pet.id) ? ` ${pet.name}'s baby.` : ''}${full && pins(p).length ? ` Remembered: ${cut(named(pins(p).at(-1).text, who), 120)}` : ''}`).join('\n');
    const house = home ? [homeLines(home, pets, who, Date.now(), !full), ...togetherLines(home, pets, who), ...careLines(home, pets, who), ...phoneLines(home, who, full)].filter(Boolean).join('\n') : '';
    return `[Shared pet${rest.length ? 's' : ''} of ${who.user} and ${who.char}:\n${describePet(pet, who)}${mem ? `\nImportant shared memories:\n${mem}` : ''}${recent ? `\nRecently: ${recent}.` : ''}${others ? `\nThey also keep:\n${others}` : ''}${house ? `\n${house}` : ''}\nThis is background knowledge. Mention the pet${rest.length ? 's' : ''} only when it fits the scene naturally.]`;
}

function languageRule(set, user) {
    if (set.lang === 'th') return 'Write in Thai.';
    if (set.lang === 'en') return 'Write in English.';
    return `Write in the language ${user} writes in, judging by ${user}'s own latest lines above. If ${user} has written nothing yet, use the language of the recent roleplay, or Thai if there is none.`;
}

function recentChat(count, who) {
    if (!count) return '';
    return (st().chat || []).filter(m => m && !m.is_system && m.mes).slice(-count)
        .map(m => `${m.name || (m.is_user ? who.user : who.char)}: ${cut(strip(m.mes), 700)}`).join('\n');
}

/** ตัวตนของตัวละคร ใช้กับทุกคำขอที่ต้องเป็นเสียงของเขา */
function persona(who, set, scene = '') {
    const f = who.fields || {};
    return [
        `You are ${who.char}. Stay completely in character: their personality, voice, habits and their relationship with ${who.user}.`,
        f.description && `[${who.char}]\n${cut(f.description, 5000)}`,
        f.personality && `[Personality]\n${cut(f.personality, 1200)}`,
        f.scenario && `[Scenario]\n${cut(f.scenario, 1200)}`,
        f.persona && `[${who.user}]\n${cut(f.persona, 1500)}`,
        scene === 'phone' ? `This is ${who.user} and ${who.char}'s private chat and calls on their phones: an ordinary couple talking about anything in their lives. It runs beside the main roleplay and does not advance its plot.`
            : `This is a small side scene: ${who.user} and ${who.char} are raising a pet together. It runs beside the main roleplay and does not advance its plot.`,
        set.note && `[Extra instructions]\n${cut(set.note, 1500)}`,
    ].filter(Boolean).join('\n\n');
}
function buildPrompt(pet, who, set, task) {
    const systemPrompt = persona(who, set);

    const chat = recentChat(set.context, who);
    const lines = pet.diary.slice(-10).map(d => d.kind === 'say' ? `${d.who}: ${d.text}` : `(${named(d.text, who)})`).join('\n');
    const prompt = [
        chat && `[Recent roleplay, for tone and relationship only]\n${chat}`,
        `[The pet]\n${describePet(pet, who)}\nPlace: ${placeOf(pet)}, ${{ day: 'daytime', dusk: 'dusk', night: 'night' }[daypart()]}.`,
        pins(pet).length && `[Important shared memories]\n${memories(pet, who, 8)}`,
        lines && `[What happened with the pet lately, oldest first]\n${lines}`,
        task,
        languageRule(set, who.user),
    ].filter(Boolean).join('\n\n');
    return { systemPrompt, prompt };
}

const STYLE = (who) => `Reply as ${who.char} only, in 1 to 3 short sentences. Speech is plain text; put a brief gesture in *asterisks* if it helps. The pet cannot speak human words. Do not write for ${who.user}, do not add a name label, headings, status blocks or commentary.`;

export function busyElsewhere() {
    try { return !!st().isGenerating?.(); } catch { return false; }
}
export function profiles() {
    try { return st().ConnectionManagerRequestService.getSupportedProfiles(); } catch { return []; }
}

/** แปลข้อผิดพลาดจากผู้ให้บริการให้รู้ว่าต้องทำอะไรต่อ */
function explain(e) {
    const m = String(e?.cause?.error?.message || e?.cause?.message || e?.error?.message || e?.message || e);
    if (/unauthori[sz]ed|invalid.*key|\b401\b/i.test(m)) return `ผู้ให้บริการ API ไม่รับคีย์นี้ ตรวจคีย์ หรือเลือกการเชื่อมต่ออื่นในแท็บตั้งค่า (${cut(m, 120)})`;
    if (/forbidden|\b403\b/i.test(m)) return `คีย์นี้ไม่มีสิทธิ์ใช้โมเดลที่เลือก (${cut(m, 120)})`;
    if (/too many|rate.?limit|quota|\b429\b/i.test(m)) return `ใช้เกินโควตาหรือถี่เกินไป รอสักครู่แล้วลองอีกครั้ง (${cut(m, 120)})`;
    return cut(m, 220);
}

/** generateRaw รับแต่ข้อความ จึงใส่รูปให้ตอน SillyTavern ประกอบคำขอเสร็จ เฉพาะคำขอนี้เท่านั้น */
function attach(prompt, image) {
    const { eventSource, eventTypes, event_types } = st(), E = (eventTypes || event_types).CHAT_COMPLETION_PROMPT_READY, mark = prompt.slice(0, 60);
    const on = (d) => { const m = d?.chat?.findLast?.(x => x.role === 'user' && typeof x.content === 'string' && x.content.includes(mark)); if (m) m.content = [{ type: 'text', text: m.content }, { type: 'image_url', image_url: { url: image, detail: 'low' } }]; };
    eventSource.on(E, on); return () => eventSource.removeListener(E, on);
}
async function send({ systemPrompt, prompt, image = '' }, set) {
    const ctx = st(), unhook = image ? attach(prompt, image) : null;
    let job;
    if (set.profile) {
        if (!profiles().some(p => p.id === set.profile)) throw new Error('ไม่พบโปรไฟล์การเชื่อมต่อที่เลือกไว้ เลือกใหม่ได้ในหน้าตั้งค่า');
        job = ctx.ConnectionManagerRequestService.sendRequest(set.profile, [{ role: 'system', content: systemPrompt }, { role: 'user', content: prompt }], Number(set.maxTokens) || 1000).then(r => r?.content ?? r);
    } else {
        if (ctx.onlineStatus === 'no_connection') throw new Error('SillyTavern ยังไม่ได้ต่อ API เชื่อมต่อที่ไอคอนปลั๊กก่อน แล้วกดลองอีกครั้ง');
        job = ctx.generateRaw({ prompt, systemPrompt });
    }
    let timer;
    const late = new Promise((_, no) => { timer = setTimeout(() => no(new Error('รอคำตอบเกิน 2 นาที ลองอีกครั้งได้เลย')), 120e3); });
    try {
        const text = strip(await Promise.race([job, late]));
        if (!text) throw new Error('โมเดลตอบกลับมาว่างเปล่า ลองเพิ่มความยาวคำตอบสูงสุดแล้วลองอีกครั้ง');
        return text;
    } catch (e) { throw new Error(explain(e), { cause: e }); } finally { clearTimeout(timer); unhook?.(); }
}

const tidy = (text, who) => {
    const n = who.char.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return cut(text.replace(new RegExp(`^\\s*\\**${n}\\**\\s*[:：]\\**\\s*`, 'i'), '').replace(/\n{2,}/g, '\n'), 900);
};

export async function react(pet, who, set, happened) {
    return tidy(await send(buildPrompt(pet, who, set, `[Just now]\n${happened}\n\n${STYLE(who)}`), set), who);
}

export async function takeOver(pet, who, set, options) {
    const task = `[Task]\n${who.user} asks ${who.char} to look after ${pet.name} for a moment. Choose the one thing ${who.char} would do, judging by what the pet needs and by ${who.char}'s personality.\nAllowed actions: ${options.join(', ')}.\nThe first line must be exactly "ACTION: <one allowed action>". From the second line on, write what ${who.char} does and says. ${STYLE(who)}`;
    const raw = await send(buildPrompt(pet, who, set, task), set);
    const m = raw.match(/ACTION\s*[:：]\s*["'<*]*([a-z]+)/i);
    const action = m && options.includes(m[1].toLowerCase()) ? m[1].toLowerCase() : '';
    const text = tidy(raw.replace(/^.*ACTION\s*[:：].*$/im, '').trim(), who);
    return { action, text };
}

/** ให้โมเดลที่มองรูปได้บอกว่าในรูปมีอะไร เก็บเป็นข้อความไว้ให้ตัวละครรู้ต่อไปโดยไม่ต้องส่งรูปซ้ำ */
export async function lookAt(dataUrl, who, set, names) {
    const text = `This photo is from ${who.user}'s album. The people in it are most likely ${who.user} and ${who.char}, who live together with their pet ${names}. Describe what the photo shows in one or two plain sentences: who is where, what they are doing, the place and the mood. Do not guess names you cannot tell apart; say "one of them" instead. Description only. ${languageRule(set, who.user)}`;
    return (await send({ systemPrompt: 'You describe photos briefly and accurately.', prompt: text, image: dataUrl }, { ...set, profile: '' })).replace(/\s+/g, ' ').slice(0, 400);
}

/** โน้ตที่ตัวละครแปะไว้ที่ตู้เย็น */
export async function writeNote(pets, who, set, home, { hours = 0, reply = '' } = {}) {
    const did = pets.flatMap(p => p.diary.filter(d => d.kind === 'care' && Date.now() - d.t < Math.max(hours, 6) * 3600e3).slice(-2).map(d => named(d.text, who)));
    const old = home.notes.filter(n => n.by === 'char').slice(-3).map(n => `"${cut(n.text, 120)}"`).join(' / ');
    const task = `[Task]\n${reply ? `${who.user} stuck this note on the fridge for ${who.char}: "${cut(reply, 500)}"\nWrite the note ${who.char} sticks underneath in answer.` : `${who.user} has been away for about ${hours} hour(s). ${who.char} was at home with ${pets.map(p => p.name).join(' and ')} and left a handwritten note on the fridge for ${who.user} to find. Write that note.`}
${did.length ? `While ${who.user} was away: ${did.join('; ')}.\n` : ''}${homeLines(home, pets, who)}
${old ? `Earlier notes by ${who.char}, do not repeat their ideas: ${old}\n` : ''}Write only what is on the paper, in ${who.char}'s own voice, 1 to 3 short sentences, as something small and domestic between two people who share a home. Mention something concrete about the pet or the day. Plain text: no narration, no asterisks, no quotation marks, no heading.`;
    return tidy(await send(buildPrompt(pets[0], who, set, task), set), who).replace(/\*/g, '').replace(/^["“”']+|["“”']+$/g, '').trim().slice(0, 600);
}

// ---------- สรุปจากแชทที่เล่นไว้ ----------
/** เวลาของข้อความในแชท รับได้ทั้งแบบข้อความและแบบ ISO */
export const sentAt = (m) => { const s = m?.send_date; if (!s) return 0; const t = typeof s === 'number' ? s : Date.parse(String(s).replace(/(\d)(am|pm)\b/i, '$1 $2')); return Number.isFinite(t) ? t : 0; };
const chatLines = (who, { count = 20, per = 700, since = 0 } = {}) => (st().chat || []).filter(m => m && !m.is_system && m.mes && (!since || sentAt(m) >= since)).slice(-count).map(m => `${m.name || (m.is_user ? who.user : who.char)}: ${cut(strip(m.mes), per)}`).join('\n');
/** แชทที่เปิดอยู่คุยกันไปเท่าไรในช่วงนั้น */
export function chatStats(from, to) {
    const days = new Set(); let msgs = 0;
    for (const m of st().chat || []) { if (!m || m.is_system) continue; const t = sentAt(m); if (!t) continue; if (t < from || t > to) continue; const d = new Date(t); msgs++; days.add(`${d.getMonth()}-${d.getDate()}`); }
    return { msgs, days: days.size };
}
/** เก็บช่วงล่าสุดของแชทเป็นความทรงจำหนึ่งบรรทัด ไม่ส่งการ์ดตัวละคร ใช้โทเคนเท่ากับบทที่ให้อ่าน  คืน null ถ้าแชทยังว่าง */
export function memoryPrompt(who, set, count) {
    const chat = chatLines(who, { count, per: 1200 }); if (!chat) return null;
    return { systemPrompt: 'You condense a roleplay log into one short memory note. You never continue the story.', prompt: `[Roleplay between ${who.user} and ${who.char}, oldest first]\n${chat}\n\n[Task]\nWrite ONE memory note about what happened above, so that it is still remembered much later. One or two sentences, at most 220 characters. Past tense, third person, calling them ${who.user} and ${who.nick}. Keep concrete facts: what happened, where, what was promised or decided, how it ended. No opinions, no quotation marks, no preface, no list.\n${languageRule(set, who.user)}` };
}
export const promptText = (p) => `${p.systemPrompt}\n${p.prompt}`;
export async function remember(p, set) { return (await send(p, set)).replace(/\s+/g, ' ').replace(/^["“”'*\-\s]+|["“”'*\s]+$/g, '').slice(0, 300); }
/** ไดอารี่ของตัวละคร: เขียนถึงวันนี้จากมุมของเขา */
export async function journal(pets, who, set) {
    const d = new Date(Date.now() - 5 * 3600e3); d.setHours(0, 0, 0, 0); const since = +d + 5 * 3600e3, today = chatLines(who, { count: 30, per: 500, since }), chat = today || chatLines(who, { count: 8, per: 500 });
    const did = pets.flatMap(p => p.diary.filter(x => x.t >= since && x.kind !== 'say').slice(-6).map(x => named(x.text, who)));
    const prompt = [chat && `[${today ? "Today's roleplay" : 'The most recent roleplay (may be from an earlier day)'}, oldest first]\n${chat}`, `[The pet${pets.length > 1 ? 's' : ''}]\n${pets.slice(0, 3).map(p => describePet(p, who)).join('\n\n')}`, did.length && `[What happened with the pet today]\n${did.join('\n')}`,
        `[Task]\nIt is the end of the day. Write ${who.char}'s private diary entry about today, in ${who.char}'s own voice and in the first person, 3 to 5 sentences. It is about ${who.user}, the day they had, and ${pets.map(p => p.name).join(' and ')}. Mention at least one concrete thing from today. Thoughts ${who.char} would not say aloud are welcome. Plain text only: no heading, no date, no asterisks, no quotation marks around the entry.`, languageRule(set, who.user)].filter(Boolean).join('\n\n');
    return tidy(await send({ systemPrompt: persona(who, set), prompt }, set), who).replace(/\*/g, '').replace(/^["“”']+|["“”']+$/g, '').trim().slice(0, 1200);
}
/** ให้ตัวละครเล่าเองว่าตอนเราไม่อยู่เป็นยังไงบ้าง  facts = สรุปที่คิดไว้แล้ว (ภาษาอังกฤษ) */
export async function sitStory(pets, who, set, facts) {
    const prompt = [`[The pet${pets.length > 1 ? 's' : ''}]\n${pets.slice(0, 3).map(p => describePet(p, who)).join('\n\n')}`, `[What happened while ${who.user} was away]\n${facts}`,
        `[Task]\n${who.user} has just come home. In ${who.char}'s own voice, speaking directly to ${who.user}, tell them how the time with ${pets.map(p => p.name).join(' and ')} went, in 2 to 4 sentences. Stay consistent with the facts above; one or two small invented details are welcome. Plain text only: no asterisks, no quotation marks around it.`, languageRule(set, who.user)].join('\n\n');
    return tidy(await send({ systemPrompt: persona(who, set), prompt }, set), who).replace(/\*/g, '').replace(/^["“”']+|["“”']+$/g, '').trim().slice(0, 700);
}
/** ตอบข้อความในมือถือ  thread = บทสนทนาช่วงท้าย  back = เวลาที่คาดว่าจะถึงบ้าน (ว่าง = ไม่ได้ไปทำงาน)  clock = เวลาตอนนี้ */
/** ข้อความล่าสุดของแชทหลัก ย่อไว้ให้แชทในมือถือไม่หลุดจากเรื่องที่เล่นอยู่ */
export function storyTail(n = 4, each = 280) {
    const chat = (st().chat || []).filter(m => !m.is_system && typeof m.mes === 'string' && m.mes.trim()).slice(-n);
    return chat.map(m => `${m.name}: ${cut(strip(m.mes).replace(/\s+/g, ' '), each)}`).join('\n');
}
/** น้องที่บ้านแบบย่อ บรรทัดเดียวต่อตัว (มือถือคุยได้ทุกเรื่อง น้องเป็นแค่ฉากหลัง) */
const petBrief = (p) => `${p.name}, a ${STAGES[stageOf(p)].en} ${p.image ? 'pet' : kindEn(p) || 'pet'} (${TRAITS[p.trait]?.en || 'sweet'}), currently ${status(p).en}`;
/** สรุปเรื่องของแชทหลักจากส่วนเสริม Summarize ของ SillyTavern ถ้าผู้เล่นเปิดใช้อยู่ */
function stSummary(max = 700) { try { const v = st().extensionPrompts?.['1_memory']?.value; return typeof v === 'string' && v.trim() ? cut(strip(v).replace(/\s+/g, ' '), max) : ''; } catch { return ''; } }
/** ส่วนหัวของคำขอฝั่งมือถือ ใช้ทั้งแชทและโทร */
function phoneFrame(pets, who, { back = '', clock = '', out = '', memo = '', storyN = 8 } = {}) {
    const names = pets.map(p => p.name).join(' and '), n = Math.max(0, Math.min(16, Number(storyN) || 0)), story = n ? storyTail(n, n > 8 ? 240 : 320) : '', sum = n ? stSummary() : '';
    return [`[Situation]\n${who.char} and ${who.user} are a couple who live together${clock ? `. It is ${clock} now` : ''}. ${out ? `${who.user} is out of the house right now and ${who.char} is at home. Right now at home: ${out}.` : back ? `${who.char} is away at work and expects to be home around ${back}; ${who.user} is at home.` : 'They are not in the same room at the moment.'}`,
        ...(pets.length ? [`[Background: the pet${pets.length > 1 ? 's' : ''} they raise together at home]\n${pets.slice(0, 4).map(petBrief).join('\n')}`] : []),
        ...(sum ? [`[Their story so far, summarized]\n${sum}`] : []),
        ...(story ? [`[Latest moments of their ongoing story, for continuity]\n${story}`] : []),
        ...(memo ? [`[What ${who.char} remembers from their earlier chats and calls on the phone]\n${cut(memo, 900)}`] : []),
        names];
}
const ANY = (who, names) => `The conversation can be about anything at all: their day, work, food, plans, feelings, teasing, flirting, worries, whatever is happening in their story. Follow what ${who.user} is talking about and stay on it. ${names ? `Mention ${names} only when ${who.user} brings them up or it comes up naturally; do not steer the talk back to the pets.` : ''}`;
/** ตอบแชทในมือถือ  opt = { memo, storyN, image (data URL ของรูปที่เราเพิ่งส่ง ให้โมเดลที่มองรูปได้) } */
export async function textBack(pets, who, set, thread, back, clock = '', out = '', opt = {}) {
    const frame = phoneFrame(pets, who, { back, clock, out, memo: opt.memo, storyN: opt.storyN }), names = frame.pop(), image = !set.profile && opt.image ? opt.image : '';
    const prompt = [...frame, `[Chat so far in their private messaging app]\n${thread}`,
        `[Task]\nWrite what ${who.char} sends next, in ${who.char}'s own voice and personality, the way a partner really texts: casual, warm in ${who.char}'s own way, reacting to what ${who.user} just said (answer any of ${who.user}'s messages that are still unanswered) and keeping the conversation going. ${ANY(who, names)}${image ? ` The attached image is the photo ${who.user} just sent: react to what is actually in it.` : ''} Send 1 to 3 short chat messages, each on its own line, most of them under 15 words. Emoji only if they suit ${who.char}. Plain text only: no narration, no actions, no asterisks, no quotation marks, no name in front.`, languageRule(set, who.user)].join('\n\n');
    return tidy(await send({ systemPrompt: persona(who, set, 'phone'), prompt, image }, set), who).replace(/\*[^*\n]*\*/g, '').replace(/\*/g, '').split('\n').map(l => l.replace(/^["“”']+|["“”']+$/g, '').trim()).filter(Boolean).join('\n').slice(0, 500);
}
/** โทรคุยกัน: สิ่งที่ตัวละครพูดในสาย ยาวกว่าแชท  call = { dir: 'out' | 'in', topic, said: [{ by, text }] } */
export async function phoneCall(pets, who, set, thread, back, clock, out, call, opt = {}) {
    const frame = phoneFrame(pets, who, { back, clock, out, memo: opt.memo, storyN: opt.storyN }), names = frame.pop(), said = Array.isArray(call.said) ? call.said : [], first = !said.length;
    const prompt = [...frame, ...(thread ? [`[Their recent text chat]\n${thread}`] : []),
        `[The phone call]\n${call.dir === 'in' ? `${who.char} has just phoned ${who.user}, and ${who.user} picked up.` : `${who.user} has just phoned ${who.char}, and ${who.char} picked up.`}${call.topic ? ` ${who.user} wants to talk about: "${cut(call.topic, 200)}".` : ''}${said.length ? `\nThe call so far:\n${said.slice(-8).map(x => `${x.by === 'u' ? who.user : who.char}: ${cut(x.text, 400)}`).join('\n')}` : ''}`,
        `[Task]\nWrite what ${who.char} says ${first ? 'as the call begins' : 'next on the call'}, in ${who.char}'s own speaking voice: natural spoken sentences, the way ${who.char} really talks on the phone with a partner${first && call.dir === 'in' ? `, including why ${who.char} is calling` : ''}. ${ANY(who, names)} This is a voice call, so let ${who.char} talk longer than in texts: 4 to 7 spoken lines, each on its own line, with small pauses, reactions and one or two questions that give ${who.user} room to answer. Spoken words only: no narration, no actions, no asterisks, no quotation marks, no name in front, and do not speak for ${who.user}.`, languageRule(set, who.user)].join('\n\n');
    return tidy(await send({ systemPrompt: persona(who, set, 'phone'), prompt }, set), who).replace(/\*[^*\n]*\*/g, '').replace(/\*/g, '').split('\n').map(l => l.replace(/^["“”'\-•\s]+|["“”'\s]+$/g, '').trim()).filter(Boolean).slice(0, 8).join('\n').slice(0, 1200);
}
/** สรุปเรื่องที่คุยกันในมือถือ เก็บเป็นความจำของตัวละคร  old = ความจำเดิม */
export async function phoneMemo(who, set, old, thread) {
    const prompt = [...(old ? [`[What ${who.char} already remembers]\n${cut(old, 900)}`] : []), `[New messages and calls between ${who.user} and ${who.char} on their phones]\n${thread}`,
        `[Task]\nUpdate the list of what ${who.char} should remember from their phone chats: merge the old memory with the new messages. Keep lasting things only: facts about ${who.user}'s life, plans and promises they made, things ${who.user} likes or dislikes, running jokes, worries, how they felt about each other. Drop greetings and small talk. Write 4 to 9 short lines, each starting with "- ", plain statements in the third person using the names ${who.user} and ${who.char}, at most 700 characters in total. Output the list only.`, languageRule(set, who.user)].join('\n\n');
    return (await send({ systemPrompt: 'You keep concise, accurate memory notes of a conversation. You never invent details.', prompt }, set)).replace(/\*/g, '').split('\n').map(l => l.replace(/^[-•\s]+/, '').trim()).filter(Boolean).slice(0, 10).map(l => `- ${l}`).join('\n').slice(0, 900);
}
/** ทักเช้าหรือบอกฝันดีในมือถือด้วยคำของตัวละครเอง  kind = 'am' | 'pm' */
export async function greeting(pets, who, set, kind, clock) {
    const names = pets.map(p => p.name).join(' and ');
    const prompt = [`[The pet${pets.length > 1 ? 's' : ''} they raise together]\n${pets.slice(0, 2).map(p => describePet(p, who)).join('\n\n')}`,
        `[Task]\nIt is ${clock}. ${who.char} and ${who.user} are a couple who live together with ${names}. Write the one short text message ${who.char} sends ${who.user} in their private chat app ${kind === 'am' ? 'to say good morning' : 'to say good night'}, in ${who.char}'s own voice, under 20 words, mentioning something small and concrete about ${names} or the day. Plain text only: no narration, no asterisks, no quotation marks, no name in front.`, languageRule(set, who.user)].join('\n\n');
    return tidy(await send({ systemPrompt: persona(who, set), prompt }, set), who).replace(/\*/g, '').replace(/^["“”']+|["“”']+$/g, '').replace(/\s+/g, ' ').trim().slice(0, 200);
}
/** คำตอบของตัวละครต่อคำถามประจำวัน  q = คำถาม (อังกฤษ)  mine = คำตอบของผู้เล่น */
export async function answerQuestion(pets, who, set, q, mine) {
    const prompt = [`[The pet${pets.length > 1 ? 's' : ''} they raise together]\n${pets.slice(0, 2).map(p => describePet(p, who)).join('\n\n')}`,
        `[The question of the day]\n${who.user} and ${who.char} each answer one small question a day in a notebook they share. Today's question: ${q}\n${who.user} wrote: "${cut(mine, 400)}"`,
        `[Task]\nWrite ${who.char}'s own answer to the same question, in ${who.char}'s voice, 1 to 3 sentences, honest and specific to their life together. ${who.char} may react briefly to what ${who.user} wrote. Plain text only: no asterisks, no quotation marks, no name in front.`, languageRule(set, who.user)].join('\n\n');
    return tidy(await send({ systemPrompt: persona(who, set), prompt }, set), who).replace(/\*/g, '').replace(/^["“”']+|["“”']+$/g, '').replace(/\s+/g, ' ').trim().slice(0, 500);
}
/** จดหมายถึงอนาคตที่ตัวละครเขียน เปิดอ่านอีก days วัน */
export async function capsuleLetter(pets, who, set, days) {
    const names = pets.map(p => p.name).join(' and ');
    const prompt = [`[The pet${pets.length > 1 ? 's' : ''} they raise together]\n${pets.slice(0, 2).map(p => describePet(p, who)).join('\n\n')}`,
        `[Task]\n${who.user} and ${who.char} are sealing letters to their future selves, to be opened together in ${days} day(s). Write ${who.char}'s letter to ${who.user}, in ${who.char}'s own voice: 3 to 6 sentences about how things are right now with ${names} and at home, one hope for the day the letter is opened, and something ${who.char} rarely says aloud. Plain text only: no asterisks, no headings.`, languageRule(set, who.user)].join('\n\n');
    return tidy(await send({ systemPrompt: persona(who, set), prompt }, set), who).replace(/\*/g, '').replace(/^["“”']+|["“”']+$/g, '').trim().slice(0, 1500);
}
/** คอมเมนต์สั้น ๆ ของตัวละครใต้โพสต์ในไทม์ไลน์ของน้อง */
export async function feedNote(pet, who, set, post) {
    const prompt = [`[The pet]\n${describePet(pet, who)}`, `[The post]\nOn the little photo feed ${who.user} and ${who.char} keep for ${pet.name}, there is this post: "${cut(post, 300)}"`,
        `[Task]\nWrite the short comment ${who.char} leaves under that post, in ${who.char}'s own voice: one sentence, under 20 words, fond or teasing in ${who.char}'s own way. Plain text only: no asterisks, no quotation marks, no name in front.`, languageRule(set, who.user)].join('\n\n');
    return tidy(await send({ systemPrompt: persona(who, set), prompt }, set), who).replace(/\*/g, '').replace(/^["“”']+|["“”']+$/g, '').replace(/\s+/g, ' ').trim().slice(0, 200);
}
/** จดหมายปิดท้ายสรุปปีหรือสรุปเดือน  label = เช่น 'the year 2026' หรือ 'December 2026'  facts = บรรทัดตัวเลขและเรื่องเด่น */
export async function recapLetter(pets, who, set, label, month, facts) {
    const span = month ? 'month' : 'year', prompt = `[${label}, which ${who.user} and ${who.char} spent raising ${pets.map(p => p.name).join(' and ')} together]\n${facts.join('\n')}\n\n[Task]\nWrite a short ${month ? 'note' : 'letter'} from ${who.char} to ${who.user} looking back on this ${span}, in ${who.char}'s own voice, ${month ? '3 to 4' : '4 to 6'} sentences. Refer to ${month ? 'one or two' : 'two'} concrete things from the list above, and end by looking forward to next ${span}. Plain text only: no heading, no date, no signature line, no asterisks.\n\n${languageRule(set, who.user)}`;
    return tidy(await send({ systemPrompt: persona(who, set), prompt }, set), who).replace(/\*/g, '').replace(/^["“”']+|["“”']+$/g, '').trim().slice(0, 1500);
}

export async function suggestName(draft, who, set) {
    const kind = draft.image ? (draft.desc ? `a pet (${draft.desc})` : 'a pet') : `a baby ${kindEn(draft).replace(/^baby /, '')}`;
    const f = who.fields || {};
    const out = await send({
        systemPrompt: `You are ${who.char}. Stay in character.\n\n${cut(f.description, 3000)}\n${cut(f.personality, 800)}`,
        prompt: `${recentChat(Math.min(set.context, 4), who)}\n\n${who.user} and ${who.char} have just taken in ${kind}${draft.story ? `, found ${draft.way === 'stray' ? draft.story.en : `at a shelter where it ${draft.story.en}`}` : ''}. What would ${who.char} name it? Answer with the name only: one word or two, no quotes, no explanation. ${languageRule(set, who.user)}`,
    }, set);
    return out.split('\n').map(x => x.trim()).filter(Boolean).pop().replace(/^["'“”«*]+|["'“”».*]+$/g, '').slice(0, 24);
}
