// เหตุการณ์สุ่ม ไม่เรียกโมเดล
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const G = await import(`./game.js${V}`);
const HOUR = 3600e3;

/** fx = ค่าที่เปลี่ยน  th/en = สิ่งที่เกิดขึ้น ใช้จดไดอารี่และเล่าต่อในแชท ({p} น้อง {c} ตัวละคร) */
export const EVENTS = {
    coin: { text: '{p}คาบอะไรมาวางตรงหน้าคุณ เป็นเหรียญนี่นา', a: { label: 'รับไว้', fx: { coins: 10 }, th: '{p}คาบเหรียญมาให้', en: '{p} proudly brought a few coins as a present' }, b: { label: 'ให้เก็บไว้เอง', fx: { fun: 14, bondUser: 4 }, th: '{p}คาบเหรียญมาอวด แล้วเก็บเป็นสมบัติส่วนตัว', en: '{p} found some coins and was allowed to keep them as its own treasure' } },
    sock: { text: 'ถุงเท้าของ{c}หายไปข้างหนึ่ง และ{p}ทำหน้ามีพิรุธ', a: { label: 'ช่วยปิดบัง', fx: { bondUser: 5, fun: 6 }, th: '{p}ขโมยถุงเท้าของ{c} แล้วมีคนช่วยปิดบัง', en: "{p} stole one of {c}'s socks and the two of them are hiding the evidence" }, b: { label: 'บอก{c}', fx: { bondChar: 4, fun: -4 }, th: '{p}ขโมยถุงเท้าของ{c} แล้วโดนจับได้', en: "{p} was caught stealing one of {c}'s socks" } },
    plant: { text: 'เสียงโครมดังลั่น {p}นั่งอยู่ข้างกระถางที่ล้ม ดินเต็มตัว', a: { label: 'หัวเราะ', fx: { fun: 14, clean: -18, bondUser: 3 }, th: '{p}ทำกระถางต้นไม้ล้มจนเลอะไปทั้งตัว แต่ไม่มีใครโกรธ', en: '{p} knocked over a potted plant, got soil everywhere, and everyone ended up laughing' }, b: { label: 'ดุเบา ๆ', fx: { fun: -8, clean: -10, xp: 4 }, th: '{p}ทำกระถางต้นไม้ล้ม เลยโดนดุเบา ๆ', en: '{p} knocked over a potted plant and got a gentle scolding' } },
    lap: { text: '{p}เดินวนอยู่ระหว่างคุณกับ{c} เลือกไม่ถูกว่าจะนอนตักใคร', a: { label: 'ตบตักเรียก', fx: { bondUser: 6, energy: 8 }, th: '{p}เลือกนอนตักคุณ', en: '{p} had to pick a lap to sleep on and chose {u} over {c}' }, b: { label: 'ยกให้{c}', fx: { bondChar: 6, energy: 8 }, th: '{p}เลือกนอนตัก{c}', en: '{p} had to pick a lap to sleep on and chose {c}' } },
    friend: { text: 'มีนกตัวเล็กมาเกาะหน้าต่าง {p}จ้องไม่กะพริบตา', a: { label: 'เปิดหน้าต่าง', fx: { fun: 16, energy: -6 }, th: '{p}ได้เพื่อนใหม่เป็นนกตัวเล็กที่หน้าต่าง', en: '{p} made friends with a small bird that landed on the windowsill' }, b: { label: 'นั่งดูด้วยกัน', fx: { fun: 8, bondUser: 3, bondChar: 3 }, th: 'นั่งดูนกที่หน้าต่างกับ{p}', en: '{u}, {c} and {p} sat together quietly watching a small bird at the window' } },
    rain: { text: 'ฟ้าร้องดังครืน {p}มุดหนีไปอยู่ใต้ผ้าห่ม', a: { label: 'มุดเข้าไปกอด', fx: { bondUser: 6, fun: 6 }, th: 'กอดปลอบ{p}ตอนฟ้าร้อง', en: '{p} was frightened by thunder and {u} crawled under the blanket to hold it' }, b: { label: 'ให้{c}ปลอบ', fx: { bondChar: 6, fun: 6 }, th: '{c}ปลอบ{p}ตอนฟ้าร้อง', en: '{p} was frightened by thunder and {c} comforted it' } },
    trick: { text: 'อยู่ดี ๆ {p}ก็ทำท่าเลียนแบบ{c}ได้เหมือนเป๊ะ', a: { label: 'ขอดูอีกที', fx: { fun: 12, xp: 6 }, th: '{p}ทำท่าเลียนแบบ{c}ได้', en: '{p} has learned to imitate one of {c}\'s mannerisms perfectly' }, b: { label: 'ให้ขนมเป็นรางวัล', fx: { food: 10, xp: 4, fun: 4 }, th: '{p}ได้ขนมเป็นรางวัลที่เลียนแบบ{c}ได้', en: '{p} imitated {c} perfectly and earned a treat for it' } },
    shoe: { text: 'รองเท้าข้างโปรดของ{c}มีรอยฟันเต็มไปหมด {p}นั่งหางตกอยู่ข้าง ๆ', a: { label: 'ดุเบา ๆ แล้วให้{c}โอ๋', fx: { bondChar: 5, fun: -4 }, th: '{p}กัดรองเท้าของ{c} โดนดุแล้ว{c}ก็โอ๋เอง', en: "{p} chewed up {c}'s favourite shoe; {u} scolded it gently and {c} ended up comforting it" }, b: { label: 'ช่วย{p}ขอโทษ', fx: { bondUser: 5, fun: 4 }, th: '{p}กัดรองเท้าของ{c} แล้วมีคนช่วยขอโทษแทน', en: "{p} chewed up {c}'s favourite shoe and {u} apologised on its behalf" } },
    vase: { text: 'เสียงเพล้งมาจากห้องนั่งเล่น แจกันแตก {p}ทำเป็นมองไปทางอื่น', a: { label: 'ให้{c}เป็นคนดุ', fx: { bondUser: 4, fun: -3 }, th: '{p}ทำแจกันแตก {c}ดุ ส่วนอีกคนแอบโอ๋', en: '{p} knocked over a vase; {c} did the scolding while {u} secretly comforted it' }, b: { label: 'เก็บกวาดด้วยกัน', fx: { bondUser: 3, bondChar: 3 }, th: '{p}ทำแจกันแตก เลยช่วยกันเก็บกวาดสองคน', en: '{p} knocked over a vase and {u} and {c} cleaned it up together' } },
    lost: { text: 'หา{p}ไม่เจอ ทั้งบ้านเงียบผิดปกติ {c}เริ่มหน้าเสีย', a: { label: 'เรียกชื่อดัง ๆ', fx: { bondUser: 5, bondChar: 3 }, th: '{p}หายไปพักใหญ่ ตามหากันทั้งบ้าน สุดท้ายหลับอยู่ในตะกร้าผ้า', en: '{p} went missing for a while; after searching the whole house they found it asleep in the laundry basket' }, b: { label: 'เขย่าถุงขนม', fx: { food: 8, bondUser: 3, bondChar: 3 }, th: '{p}หายไปพักใหญ่ พอเขย่าถุงขนมก็โผล่หัวออกมาจากกล่องพัสดุ', en: '{p} went missing for a while, then popped out of a delivery box the moment the treat bag rattled' } },
    bath: { when: (pet) => pet.stats.clean < 45, text: 'วันนี้วันอาบน้ำ {p}ได้ยินเสียงเปิดก๊อกแล้ววิ่งหนีไปใต้เตียง', a: { label: 'ต้อนคนละฝั่งกับ{c}', fx: { clean: 60, fun: -4, bondUser: 3, bondChar: 3 }, th: 'วันอาบน้ำ ต้อน{p}คนละฝั่งกับ{c}จนจับได้ เปียกกันทั้งสามคน', en: 'bath day: {u} and {c} cornered {p} from both sides and all three ended up soaked' }, b: { label: 'ล่อด้วยขนม', fx: { clean: 55, food: 8, bondUser: 4 }, th: 'วันอาบน้ำ ล่อ{p}ด้วยขนมจนยอมลงอ่าง {c}เป็นคนเป่าขน', en: 'bath day: {u} lured {p} into the tub with a treat and {c} did the blow-drying' } },
    dream: { asleep: true, text: '{p}ละเมอขยับขาไปมา เหมือนกำลังวิ่งอยู่ในฝัน', a: { label: 'ห่มผ้าให้', fx: { energy: 10, bondUser: 3 }, th: 'ห่มผ้าให้{p}ตอนละเมอ', en: '{p} was running in its dreams and {u} tucked the blanket back around it' }, b: { label: 'แอบถ่ายรูป', fx: { bondUser: 2, bondChar: 2, xp: 2 }, th: 'แอบถ่ายรูป{p}ตอนละเมอ', en: '{p} was running in its dreams and {u} secretly took a photo to show {c}' } },
};
export const MEDICINE = 12, NURSE_GAP = 10 * 60e3;
const fill = (s, pet, who) => s.replaceAll('{p}', pet.name).replaceAll('{c}', who.nick).replaceAll('{u}', who.user);
const fillEn = (s, pet, who) => s.replaceAll('{p}', pet.name).replaceAll('{c}', who.char).replaceAll('{u}', who.user);
export const eventView = (pet, who) => { const e = EVENTS[pet.event?.id]; return e && { text: G.space(fill(e.text, pet, who)), a: G.space(fill(e.a.label, pet, who)), b: G.space(fill(e.b.label, pet, who)) }; };

/** เรียกได้บ่อย ตัวฟังก์ชันคุมเองว่าไม่ถี่เกินไป คืน 'event' | 'sick' | '' */
export function roll(pet, now = Date.now(), rnd = Math.random) {
    if (pet.event || now - (pet.eventCheck || 0) < 0.5 * HOUR) return '';
    pet.eventCheck = now;
    if (now - pet.adoptedAt < HOUR) return '';
    if (!pet.sick && !(pet.immune > now) && now - (pet.lastSick || pet.adoptedAt) > 72 * HOUR && rnd() < (pet.stats.clean < 25 || pet.stats.food < 15 ? 0.25 : 0.03)) {
        pet.sick = { t: now, care: 0, last: 0 }; pet.lastSick = now; { const hl = pet.health && typeof pet.health === 'object' ? pet.health : (pet.health = {}), d = new Date(now); (hl.ill && typeof hl.ill === 'object' ? hl.ill : (hl.ill = {}))[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`] = 1; }
        G.log(pet, 'event', `${pet.name}ไม่ค่อยสบาย`, '', now); return 'sick';
    }
    if (now - (pet.lastEvent || pet.adoptedAt) < 4 * HOUR || rnd() > 0.4) return '';
    const pool = Object.entries(EVENTS).filter(([id, e]) => !!e.asleep === !!pet.asleep && id !== pet.lastEventId && (!e.when || e.when(pet)));
    if (!pool.length) return '';
    const [id] = pool[Math.floor(rnd() * pool.length)];
    pet.event = { id, t: now }; pet.lastEvent = now; pet.lastEventId = id;
    return 'event';
}
/** เลือกคำตอบ คืนเหตุการณ์สำหรับเล่าต่อ */
export function answer(pet, which, who, now = Date.now()) {
    const e = EVENTS[pet.event?.id], o = e?.[which]; if (!o) { pet.event = null; return null; }
    for (const [k, v] of Object.entries(o.fx)) { if (k in pet.stats) pet.stats[k] = G.clamp(pet.stats[k] + v); else pet[k] = G.clamp(pet[k] + v, 0, k.startsWith('bond') ? 100 : 1e9); }
    pet.event = null; pet.lastCare = now;
    const th = G.space(fill(o.th, pet, who)); G.log(pet, 'event', th, '', now);
    return { actor: '', th, en: fillEn(o.en, pet, who) };
}
export function nurse(pet, how, who, now = Date.now()) {
    if (!pet.sick) return { no: `${pet.name}หายดีแล้ว` };
    if (how === 'medicine') { if (pet.coins < MEDICINE) return { no: 'เหรียญไม่พอซื้อยา เฝ้าไข้แทนได้ ไม่เสียเหรียญ' }; pet.coins -= MEDICINE; pet.sick.care = 3; }
    else { const wait = NURSE_GAP - (now - (pet.sick.last || 0)); if (wait > 0) return { no: `${pet.name}กำลังพัก อีก ${Math.ceil(wait / 60e3)} นาทีค่อยมาดูใหม่นะ` }; pet.sick.care++; pet.sick.last = now; }
    pet.lastCare = now; pet.bondUser = G.clamp(pet.bondUser + 3); pet.stats.energy = G.clamp(pet.stats.energy + 10);
    const well = pet.sick.care >= 3; if (well) { pet.sick = null; pet.xp += 5; }
    const th = `${how === 'medicine' ? 'ให้ยา' : 'เฝ้าไข้'}${pet.name}${well ? 'จนหายดี' : ''}`; G.log(pet, 'act', `คุณ${th}`, '', now);
    return { well, th: `คุณ${th}`, event: { actor: 'user', th, en: `${how === 'medicine' ? `gave ${pet.name} medicine` : `sat up nursing the sick ${pet.name}`}${well ? ', and it has finally recovered' : '; it is still feverish'}` } };
}
