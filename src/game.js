// กติกาการเลี้ยงล้วน ๆ ไม่แตะ DOM และไม่แตะ SillyTavern

const X = await import(`./extras.js${new URL(import.meta.url).search}`); // แบ่งเวร คำขอประจำวัน ความฝัน
export const FOODS = {
    kibble: { label: 'อาหารเม็ด', price: 0, food: 28, fun: 0, en: 'a bowl of kibble' },
    berry: { label: 'เบอร์รี่สด', price: 6, food: 24, fun: 10, en: 'a handful of fresh berries' },
    fish: { label: 'ปลาย่าง', price: 9, food: 42, fun: 6, en: 'a grilled fish' },
    meat: { label: 'เนื้อย่าง', price: 12, food: 50, fun: 6, en: 'a piece of grilled meat' },
    cake: { label: 'เค้กชิ้นเล็ก', price: 16, food: 26, fun: 28, en: 'a small slice of cake' },
};
/** อาหารที่พิมพ์มาในแชทแต่ไม่มีในเมนู */
const ANY_FOOD = { label: 'อาหาร', price: 0, food: 28, fun: 4, en: 'some food' };
export const GAMES = {
    ball: { label: 'โยนลูกบอล', fun: 26, energy: -14, clean: -5, en: 'throwing a ball for it to fetch' },
    hide: { label: 'ซ่อนแอบ', fun: 22, energy: -9, clean: -3, en: 'playing hide-and-seek with it' },
    walk: { label: 'พาไปเดินเล่น', fun: 34, energy: -22, clean: -12, en: 'taking it out for a walk' },
    trick: { label: 'สอนท่าใหม่', fun: 16, energy: -10, clean: 0, xp: 5, en: 'trying to teach it a new trick' },
};
/** ท่าที่สอนได้ เรียงจากง่ายไปยาก  need = ต้องฝึกกี่วัน (วันละครั้ง) */
export const TRICKS = { sit: { label: 'นั่ง', en: 'sit', need: 2 }, paw: { label: 'ขอมือ', en: 'give a paw', need: 3 }, down: { label: 'หมอบ', en: 'lie down', need: 3 }, spin: { label: 'หมุนตัว', en: 'spin in a circle', need: 4 }, high: { label: 'ไฮไฟว์', en: 'high-five', need: 4 }, roll: { label: 'กลิ้งตัว', en: 'roll over', need: 5 }, bow: { label: 'โค้งคำนับ', en: 'take a bow', need: 5 } };
const trickN = (pet, k) => { const n = pet.tricks && typeof pet.tricks === 'object' ? Number(pet.tricks[k]) : 0; return n > 0 ? n : 0; };
export const knows = (pet) => Object.keys(TRICKS).filter(k => trickN(pet, k) >= TRICKS[k].need);
export const learning = (pet) => Object.keys(TRICKS).find(k => trickN(pet, k) < TRICKS[k].need) || '';
export const trickProgress = (pet, k) => Math.min(TRICKS[k].need, trickN(pet, k));
const localDay = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** ฝึกท่าที่กำลังเรียนอยู่หนึ่งครั้ง นับได้วันละครั้ง */
export function train(pet, now = Date.now()) {
    const k = learning(pet); if (!k) return null; if (!pet.tricks || typeof pet.tricks !== 'object') pet.tricks = {};
    if (pet.tricks.day === localDay(now)) return { k, n: trickN(pet, k), need: TRICKS[k].need, again: true };
    pet.tricks.day = localDay(now); pet.tricks[k] = trickN(pet, k) + 1;
    return { k, n: pet.tricks[k], need: TRICKS[k].need, done: pet.tricks[k] >= TRICKS[k].need };
}
export const TRAITS = {
    clingy: { label: 'ขี้อ้อน', en: 'clingy and affectionate', rate: { fun: 1.25 } },
    glutton: { label: 'ตะกละ', en: 'a glutton', rate: { food: 1.35 } },
    lazy: { label: 'ขี้เกียจ', en: 'lazy and sleepy', rate: { energy: 1.3, fun: 0.8 } },
    rascal: { label: 'ซนเป็นลิง', en: 'mischievous and hyperactive', rate: { fun: 1.2, clean: 1.4 } },
    shy: { label: 'ขี้อาย', en: 'shy, easily startled', rate: { food: 0.9 } },
    proud: { label: 'หยิ่ง', en: 'proud and a little haughty', rate: { clean: 0.7 } },
};
export const STATS = { food: 'อิ่ม', fun: 'สนุก', clean: 'สะอาด', energy: 'พลัง' };
export const STAGES = [{ label: 'แรกเกิด', en: 'baby', xp: 0 }, { label: 'วัยซน', en: 'young', xp: 80 }, { label: 'ตัวเต็มวัย', en: 'fully grown', xp: 300 }];

const DECAY = { food: 6, fun: 5, clean: 3, energy: 4 }; // ต่อชั่วโมง
const HOUR = 3600e3;
export const clamp = (v, a = 0, b = 100) => Math.min(b, Math.max(a, v));
/** เว้นวรรคระหว่างอักษรไทยกับอังกฤษ */
export const space = (s) => s.replace(/([\u0E00-\u0E7F])(?=[A-Za-z0-9])/g, '$1 ').replace(/([A-Za-z0-9])(?=[\u0E00-\u0E7F])/g, '$1 ').replace(/ๆ(?=[\u0E00-\u0E7FA-Za-z0-9])/g, 'ๆ ');
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function createPet({ name, species, color, image = '', trait }, now = Date.now()) {
    return {
        v: 1, name, species, color, image, trait: trait || pick(Object.keys(TRAITS)),
        adoptedAt: now, lastTick: now, lastCare: now, lastStroke: 0, lastGift: '',
        stats: { food: 60, fun: 60, clean: 85, energy: 80 },
        xp: 0, coins: 30, bondUser: 5, bondChar: 5, asleep: false,
        wear: {}, owned: [], room: 'living', rooms: ['living'],
        diary: [], line: null,
    };
}

export const stageOf = (pet) => STAGES.reduce((n, s, i) => (pet.xp >= s.xp ? i : n), 0);
export const petDays = (pet, now = Date.now()) => Math.max(1, Math.floor((now - pet.adoptedAt) / 86400e3) + 1);

export function log(pet, kind, text, who = '', now = Date.now()) {
    const d = { id: `${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`, t: now, kind, text: kind === 'say' || kind === 'memo' ? text : space(text), who };
    // วันรับเลี้ยงและวันที่โตขึ้นเป็นความทรงจำสำคัญเสมอ
    if (kind === 'grow' || kind === 'memo') d.pin = true;
    pet.diary.push(d); trimDiary(pet);
    return d;
}
const KEEP = 150;
/** เก็บรายการล่าสุด ส่วนที่ปักหมุดไว้ไม่ถูกตัดทิ้ง */
export function trimDiary(pet) {
    let extra = pet.diary.filter(d => !d.pin).length - KEEP;
    if (extra > 0) pet.diary = pet.diary.filter(d => d.pin || extra-- <= 0);
}
export const pins = (pet) => pet.diary.filter(d => d.pin);

/** เดินเวลา คืนรายการสิ่งที่เกิดขึ้นเอง */
export function tick(pet, { now = Date.now(), helper = '', silent = false } = {}) {
    let h = clamp((now - pet.lastTick) / HOUR, 0, 96);
    if (now < pet.lastTick) h = 0;
    pet.lastTick = now;
    const s = pet.stats, rate = TRAITS[pet.trait]?.rate || {}, events = [];
    const drain = (hours, k) => { for (const key of ['food', 'fun', 'clean']) s[key] = clamp(s[key] - DECAY[key] * (rate[key] || 1) * hours * k, 4); };

    if (pet.asleep && h > 0) {
        const need = (100 - s.energy) / 18, slept = Math.min(h, need);
        s.energy = clamp(s.energy + slept * 18);
        drain(slept, 0.5);
        h -= slept;
        if (s.energy >= 99.99) { pet.asleep = false; events.push('woke'); if (!silent) log(pet, 'event', `${pet.name}ตื่นแล้ว หลับเต็มอิ่มเลย`, '', now); }
    }
    const ill = pet.sick ? 1.5 : 1; // ป่วยแล้วหมดแรงและเบื่อเร็วขึ้น
    if (h > 0) { drain(h, 1); s.energy = clamp(s.energy - DECAY.energy * (rate.energy || 1) * ill * h, 4); if (pet.sick) s.fun = clamp(s.fun - 2.5 * h, 4); }
    if (pet.sick && now - pet.sick.t > 36 * HOUR) { pet.sick = null; events.push('healed'); if (!silent) log(pet, 'event', `${pet.name}หายป่วยแล้ว`, '', now); }

    // เราหายไปนาน ตัวละครแวะมาดูแลแทน
    if (helper && now - pet.lastCare > 2 * HOUR) {
        const did = [];
        if (s.food < 30) { s.food = 55; did.push('ให้อาหาร'); }
        if (s.fun < 25) { s.fun = 45; did.push('เล่นเป็นเพื่อน'); }
        if (s.clean < 20) { s.clean = 60; did.push('อาบน้ำให้'); }
        if (s.energy < 15 && !pet.asleep) { s.energy = 60; did.push('กล่อมนอน'); }
        if (did.length) {
            pet.bondChar = clamp(pet.bondChar + did.length * 2);
            log(pet, 'care', `ตอนคุณไม่อยู่ ${helper}แวะมา${did.join(' ')}`, helper, now);
            events.push('helped');
        }
    }
    return events;
}

/** เหตุผลที่ทำไม่ได้ หรือ '' ถ้าทำได้ */
export function blocked(pet, act, item) {
    const n = pet.name, s = pet.stats;
    if (act === 'sleep' || act === 'wake') return act === 'sleep' && s.energy > 92 ? `${n}ยังไม่ง่วงเลย` : '';
    if (pet.asleep && act !== 'stroke') return `${n}หลับอยู่ ปลุกก่อนนะ`;
    if (act === 'feed') {
        if (s.food > 94) return `${n}อิ่มแปล้แล้ว กินไม่ไหว`;
        if ((FOODS[item]?.price || 0) > pet.coins) return 'เหรียญไม่พอ คุยในแชทเพื่อเก็บเหรียญเพิ่ม';
    }
    if (act === 'play' && s.energy < 15) return `${n}หมดแรงแล้ว ให้นอนก่อนนะ`;
    if (act === 'bath' && s.clean > 94) return `${n}สะอาดเอี่ยมอยู่แล้ว`;
    return '';
}

/** เหตุผลเดียวกันเป็นภาษาอังกฤษ ให้โมเดลเล่าปฏิกิริยาของน้องได้ถูก */
export function blockedEn(pet, act) {
    const n = pet.name, s = pet.stats;
    if (pet.asleep && !['stroke', 'wake', 'sleep'].includes(act)) return `${n} is fast asleep right now, so it does not really take part`;
    if (act === 'feed' && s.food > 94) return `${n} is already completely full and does not want to eat`;
    if (act === 'play' && s.energy < 15) return `${n} is too exhausted to play`;
    if (act === 'bath' && s.clean > 94) return `${n} was already spotless`;
    if (act === 'sleep' && s.energy > 92) return `${n} is wide awake and not sleepy at all`;
    return '';
}

/**
 * by: 'user' | 'both' | 'char'
 * คืน { grew, th, en } โดย en ใช้บอกโมเดลว่าเกิดอะไรขึ้น
 */
export function apply(pet, act, item, { by = 'user', charName = '', fav = '', now = Date.now() } = {}) {
    const s = pet.stats, before = stageOf(pet);
    const useful = { feed: s.food < 90, play: s.fun < 90, bath: s.clean < 85, sleep: s.energy < 60, stroke: now - pet.lastStroke > 60e3 }[act];
    const actor = by === 'char' ? charName : by === 'both' ? `คุณกับ${charName}` : 'คุณ';
    let th = '', en = '', xp = 0, trickDone = '';

    if (act === 'feed') {
        const f = FOODS[item] || (item === 'any' ? ANY_FOOD : FOODS.kibble), loved = item === fav;
        s.food = clamp(s.food + f.food); s.fun = clamp(s.fun + f.fun + (loved ? 12 : 0)); s.clean = clamp(s.clean - 2);
        if (by !== 'char') pet.coins -= f.price;
        th = `${actor}ป้อน${f.label}ให้${pet.name}${loved ? ' ของโปรดเลย' : ''}`; en = `fed ${pet.name} ${f.en}${loved ? ' (its absolute favourite food)' : ''}`; xp = 6;
    } else if (act === 'play') {
        const g = GAMES[item] || GAMES.ball;
        s.fun = clamp(s.fun + g.fun); s.energy = clamp(s.energy + g.energy); s.clean = clamp(s.clean + g.clean);
        th = item === 'walk' ? `${actor}พา${pet.name}ไปเดินเล่น` : `${actor}${{ ball: 'โยนลูกบอลให้', hide: 'เล่นซ่อนแอบกับ', trick: 'สอนท่าใหม่ให้' }[item] || 'เล่นกับ'}${pet.name}`; en = `spent time ${g.en}`; xp = 7 + (g.xp || 0);
        if (item === 'trick') { // สอนท่า: ฝึกวันละครั้ง หลายวันถึงจะเป็น
            const r = train(pet, now), T = r && TRICKS[r.k];
            if (!r) { th += ' ทบทวนท่าที่เป็นแล้วครบทุกท่า'; en += `, running through every trick ${pet.name} already knows`; }
            else if (r.again) { th += ` วันนี้ฝึกท่า${T.label}ไปแล้ว พรุ่งนี้ฝึกต่อ`; en += ` (they already practised "${T.en}" today)`; }
            else if (r.done) { th += ` ${pet.name}ทำท่า${T.label}เป็นแล้ว!`; en += `, and ${pet.name} has finally learned to ${T.en} on command`; xp += 10; trickDone = T.label; (pet.trickBy && typeof pet.trickBy === 'object' ? pet.trickBy : (pet.trickBy = {}))[r.k] = by === 'char' ? 'c' : by === 'both' ? 'b' : 'u'; }
            else { th += ` ฝึกท่า${T.label}ครั้งที่ ${r.n} จาก ${r.need}`; en += ` (teaching it to ${T.en}: practice ${r.n} of ${r.need})`; }
        }
    } else if (act === 'bath') {
        s.clean = 100; s.fun = clamp(s.fun - 4);
        th = `${actor}อาบน้ำให้${pet.name}`; en = `gave ${pet.name} a bath`; xp = 6;
    } else if (act === 'stroke') {
        s.fun = clamp(s.fun + (useful ? 6 : 1)); pet.lastStroke = now;
        th = `${actor}ลูบหัว${pet.name}`; en = `petted and stroked ${pet.name}${pet.asleep ? ' while it slept' : ''}`; xp = 3;
    } else if (act === 'sleep') {
        pet.asleep = true;
        th = `${actor}พา${pet.name}เข้านอน`; en = `tucked ${pet.name} in to sleep`; xp = 4;
    } else if (act === 'wake') {
        pet.asleep = false;
        th = `${actor}ปลุก${pet.name}`; en = `woke ${pet.name} up`;
    }
    if (useful) {
        pet.xp += xp;
        if (by !== 'char') pet.bondUser = clamp(pet.bondUser + 2);
        if (by !== 'user') pet.bondChar = clamp(pet.bondChar + 2);
    }
    if (by !== 'char') pet.lastCare = now;
    // ลูบซ้ำ ๆ ไม่ต้องจดทุกครั้ง
    if (act !== 'stroke' || useful) log(pet, by === 'char' ? 'care' : 'act', th, by === 'user' ? '' : charName, now);
    const after = stageOf(pet), grew = after > before;
    if (grew) log(pet, 'grow', `${pet.name}โตเป็น${STAGES[after].label}แล้ว!`, '', now);
    if (trickDone) log(pet, 'grow', `${pet.name}ทำท่า${trickDone}เป็นแล้ว`, '', now);
    // แบ่งเวร: ครั้งแรกของสัปดาห์ใหม่ จดสรุปของสัปดาห์ก่อน
    const wk = X.choreAdd(pet, act, item, by, now); if (wk) log(pet, 'event', X.choreLine(wk, pet.name, charName || 'แฟน'), '', now + 2);
    // คำขอประจำวัน: ทำตรงกับที่น้องขอไว้ ได้เหรียญ
    const wish = X.wishCheck(pet, { act, item, by, loved: act === 'feed' && !!fav && item === fav }, now);
    if (wish) { pet.coins += X.WISH_COINS; s.fun = clamp(s.fun + 10); log(pet, 'event', `${pet.name}ได้สิ่งที่ขอไว้วันนี้ (${wish.th.replace('{c}', charName || 'แฟน')}) ดีใจจนคาบเหรียญมาให้ ${X.WISH_COINS} เหรียญ`, '', now + 3); }
    // ความฝัน: ปลุกแล้วเล่าว่าเมื่อกี้ฝันว่าอะไร วันละครั้ง
    if (act === 'wake' && pet.dreamDay !== X.dayKey(now)) { pet.dreamDay = X.dayKey(now); log(pet, 'event', `${pet.name}ตื่นมางัวเงีย เมื่อกี้${X.dreamOf(pet, now)}`, '', now + 4); }
    return { th, en, verb: th.slice(actor.length), grew, useful, wish: wish ? wish.th.replace('{c}', charName || 'แฟน') : '' };
}

/** สิ่งที่น้องต้องการที่สุดตอนนี้ ใช้ตอนฝากตัวละครดูแล */
export function neediest(pet) {
    const s = pet.stats;
    if (pet.asleep) return ['stroke', ''];
    if (s.energy < 20) return ['sleep', ''];
    const [k] = ['food', 'fun', 'clean'].map(x => [x, s[x]]).sort((a, b) => a[1] - b[1])[0];
    if (s[k] > 85) return ['stroke', ''];
    return { food: ['feed', 'kibble'], fun: ['play', 'ball'], clean: ['bath', ''] }[k];
}

export function status(pet) {
    const s = pet.stats;
    if (pet.asleep) return { th: 'หลับปุ๋ย', en: 'fast asleep', mood: 'sleep' };
    if (pet.sick) return { th: 'ไม่ค่อยสบาย', en: 'sick with a mild fever, listless and clingy', mood: 'sad' };
    if (s.food < 25) return { th: 'ท้องร้องแล้ว', en: 'hungry and whining for food', mood: 'sad' };
    if (s.energy < 18) return { th: 'ง่วงจนตาจะปิด', en: 'exhausted and sleepy', mood: 'sad' };
    if (s.clean < 25) return { th: 'มอมแมมไปหมด', en: 'filthy and in need of a bath', mood: 'sad' };
    if (s.fun < 25) return { th: 'เหงา อยากให้เล่นด้วย', en: 'bored and lonely', mood: 'sad' };
    if (s.food > 70 && s.fun > 70 && s.clean > 50) return { th: 'อารมณ์ดีสุด ๆ', en: 'delighted', mood: 'happy' };
    return { th: 'สบายดี', en: 'content', mood: 'normal' };
}
export const needsCare = (pet) => !!pet.sick || !!pet.event || !pet.asleep && Math.min(...Object.values(pet.stats)) < 25;

export function dailyGift(pet, now = new Date()) {
    const d = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    if (pet.lastGift === d) return 0;
    const first = !pet.lastGift; pet.lastGift = d;
    if (first) return 0;
    pet.coins += 15;
    return 15;
}
