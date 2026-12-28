// รวมสิ่งที่ทำกับน้องเป็นข้อความเดียว แล้วให้ตัวละครเขียนต่อในแชทหลัก
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const { SPECIES, kindTh } = await import(`./pet-art.js${V}`);
const { space } = await import(`./game.js${V}`);

export const MAX_PENDING = 8;

/** event = { actor: 'user' | 'both' | 'char' | '', th, en } */
export function addEvent(pet, event) {
    const q = pet.pending ||= [], last = q[q.length - 1];
    if (last && last.th === event.th && last.actor === event.actor) return;
    q.push(event);
    if (q.length > MAX_PENDING) q.splice(0, q.length - MAX_PENDING);
}

const NAMES = (who) => ({ user: who.user, both: null, char: who.nick });

export function compose(pet, who, english) {
    const groups = [];
    for (const e of pet.pending || []) {
        const g = groups[groups.length - 1];
        if (g && g.actor && g.actor === e.actor) g.list.push(e); else groups.push({ actor: e.actor, list: [e] });
    }
    if (english) {
        return groups.map(({ actor, list }) => {
            if (!actor) return `${list[0].en}.`;
            const acts = list.map(e => e.en), body = acts.length > 1 ? `${acts.slice(0, -1).join(', ')}, then ${acts[acts.length - 1]}` : acts[0];
            if (actor === 'char') return `${who.user} left ${pet.name} with ${who.nick}, who ${body}.`;
            return `${actor === 'both' ? `${who.user} and ${who.nick}` : NAMES(who)[actor]} ${body}.`;
        }).join(' ');
    }
    return space(groups.map(({ actor, list }) => {
        if (!actor) return list[0].th;
        const body = list.map(e => e.th).join(' แล้ว');
        if (actor === 'char') return `${who.user}ฝาก${pet.name}ไว้กับ${who.nick} แล้ว${who.nick}ก็${body}`;
        return `${actor === 'both' ? `${who.user}กับ${who.nick}` : who.user}${body}`;
    }).join(' จากนั้น'));
}

/** ภาษาของบทที่ส่งเข้าแชท: ตามที่ผู้เล่นพิมพ์ล่าสุด */
export function useEnglish(lang, chat) {
    if (lang === 'en') return true;
    if (lang === 'th') return false;
    const mine = (chat || []).filter(m => m.is_user && !m.extra?.pet_together && m.mes).slice(-3).map(m => m.mes).join(' ');
    return !!mine && !/[\u0E00-\u0E7F]/.test(mine);
}

/** คำสั่งที่แทรกเฉพาะตอนตอบข้อความเรื่องน้อง ใช้ซ้ำได้เมื่อ swipe หรือ regenerate */
export function scenePrompt(scene, who, state) {
    if (scene.phone) return `[Phone scene. ${who.user}'s latest message is what they just sent to ${who.char}'s phone in the couple's private chat app. ${scene.where === 'work' ? `${who.char} is away at work${scene.back ? ` and expects to be home around ${scene.back}` : ''}; ${who.user} is at home with ${scene.name}.` : scene.where === 'out' ? `${who.user} is out of the house right now; ${who.char} is at home looking after ${scene.name}.` : `${who.char} and ${who.user} are not in the same room right now.`}
${state}
${scene.facts.length ? `Keep in mind: ${scene.facts.join('; ')}.\n` : ''}Continue the roleplay from the current moment as a narrative reply in the same style, point of view, formatting and language as earlier replies in this chat: show ${who.char} noticing the message, how they take it and what they do. ${who.char} answers by text. Write every message ${who.char} sends back on its own line that starts with "> " (a quote line), exactly as typed on the phone, 1 to 3 short messages. Do not write ${who.user}'s words, thoughts or decisions.]`;
    const lead = scene.typed
        ? `In their latest message ${who.user} does something with ${scene.name}, the pet they are raising together with ${who.char}. Answer everything in that message, not only the pet.`
        : scene.photo ? `${who.user}'s latest message shows ${who.char} a photo from their life together. Let ${who.char} look at it and react to what is in it. ${scene.name} is the pet they are raising together.`
        : `${who.user}'s latest message is about ${scene.name}, the pet they are raising together with ${who.char}.`;
    return `[Pet scene. ${lead}
${state}
${scene.facts.length ? `${scene.typed ? 'Keep in mind' : 'What just happened'}: ${scene.facts.join('; ')}.\n` : ''}Continue the roleplay from the current moment as a full narrative reply, in the same style, point of view, formatting, language and length as earlier replies in this chat. Weave the pet into the scene: how ${scene.name} moves, sounds and reacts, and what ${who.char} does, says and feels about it, true to their personality and their relationship with ${who.user}. Let the moment develop and lead somewhere instead of listing the events. ${scene.name} cannot speak human words. Do not write ${who.user}'s words, thoughts or decisions.]`;
}

/** หลายตัวรวมในบทเดียว */
export const composeAll = (pets, who, english) => pets.filter(p => p.pending?.length).map(p => compose(p, who, english)).join(english ? ' ' : ' แล้ว');
export const facts = (pet, who) => (pet.pending || []).map(e => e.actor ? `${{ user: who.user, both: `${who.user} and ${who.char}`, char: `${who.char}, on their own,` }[e.actor]} ${e.en}` : e.en);

/** ดึงประโยคพูดจากบทในแชท มาไว้เป็นคำพูดในหน้าต่างและความทรงจำของน้อง โดยไม่เรียกโมเดลเพิ่ม */
export function quoteFrom(mes) {
    const t = String(mes || '').replace(/<(think|thinking|reasoning)>[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, '');
    const all = [...t.matchAll(/["“«「]([^"“”«»「」\n]{4,220})["”»」]/g)].map(m => m[1].trim());
    return all.sort((a, b) => Number(b.length > 12) - Number(a.length > 12))[0] || '';
}

/** ชื่อแชทที่ SillyTavern ตั้งให้เป็นวันที่ยาว ๆ ย่อให้อ่านง่าย ชื่อที่ผู้เล่นตั้งเองคงไว้ */
export function chatLabel(name, char) {
    const m = String(name).match(/^(.*?)\s*-\s*(\d{4})-(\d{1,2})-(\d{1,2})\s*@?\s*(\d{1,2})h\s*(\d{1,2})m[\s\d]*s?[\s\d]*(?:ms)?(.*)$/);
    if (!m || (m[1] && m[1] !== char)) return name;
    const d = new Date(+m[2], m[3] - 1, +m[4]);
    return `วันที่ ${d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })} ${m[5].padStart(2, '0')}:${m[6].padStart(2, '0')}${m[7] ? ` ${m[7].trim()}` : ''}`;
}

export const kindOf = (pet) => pet.image ? pet.desc || 'สัตว์เลี้ยง' : kindTh(pet) || 'สัตว์เลี้ยง';
