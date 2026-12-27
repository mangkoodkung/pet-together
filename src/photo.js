// โหมดภาพจริง: เลือกรูปตามอารมณ์ และคำสั่งสำหรับตัวสร้างภาพ
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const { ROOMS } = await import(`./rooms.js${V}`);
const { stageOf } = await import(`./game.js${V}`);
const { PACKS, isPack } = await import(`./pet-art.js${V}`);

export const SLOTS = { normal: 'ปกติ', happy: 'ดีใจ', sad: 'เศร้า', sleep: 'หลับ' };

/** อัลบั้มแยกตามวัย { 0: {normal, happy, …}, 1: …, 2: … } รูปจากรุ่นก่อนย้ายเข้าวัยปัจจุบัน */
export function album(p) {
    if (p.photos) { p.album = { ...p.album, [stageOf(p)]: { ...p.photos, ...p.album?.[stageOf(p)] } }; delete p.photos; }
    return p.album || {};
}
/** รูปที่ใส่ไว้ในช่องนั้นจริง ๆ (รูปวันรับเลี้ยงนับเป็น "แรกเกิด ปกติ") */
export const slotPhoto = (p, stage, slot) => album(p)[stage]?.[slot] || (stage === 0 && slot === 'normal' ? p.image : '') || '';
/** วัยที่จะยืมรูปมาใช้: วัยตัวเองก่อน แล้ววัยเด็กกว่าที่ใกล้สุด แล้วค่อยวัยโตกว่า คืน -1 ถ้าไม่มีเลย */
export const sourceStage = (p, stage) => [stage, ...[2, 1, 0].filter(s => s < stage), ...[1, 2].filter(s => s > stage)].find(s => slotPhoto(p, s, 'normal')) ?? -1;

export const isPhoto = (p) => !!p.image || (p.look === 'photo' && sourceStage(p, 0) >= 0);
export function photoOf(p, mood = 'normal', stage = stageOf(p)) {
    const k = mood === 'eat' ? 'happy' : mood, s = sourceStage(p, stage);
    return s < 0 ? '' : slotPhoto(p, s, k) || slotPhoto(p, s, 'normal');
}

const LOOKS = {
    cat: ['orange tabby', 'blue-grey', 'sleek black', 'fluffy cream white'],
    dog: ['light brown and cream', 'golden cream fluffy', 'dark chocolate brown', 'silver grey'],
    bunny: ['fluffy white', 'light brown', 'soft grey', 'dark charcoal'],
    fox: ['red', 'white arctic', 'dark silver', 'reddish cross'],
    dragon: ['green', 'crimson red', 'sapphire blue', 'black and violet'],
    slime: ['teal', 'pink', 'periwinkle blue', 'amber yellow'],
};
const AGE = { cat: ['kitten', 'young cat', 'adult cat'], dog: ['puppy', 'young dog', 'adult dog'], bunny: ['baby rabbit', 'young rabbit', 'adult rabbit'], fox: ['fox cub', 'young fox', 'adult fox'], dragon: ['baby dragon', 'young dragon', 'adult dragon'], slime: ['tiny slime creature', 'slime creature', 'large slime creature'] };

/** คำบรรยายตั้งต้น ผู้เล่นแก้ได้ */
export function defaultLook(p, stage = stageOf(p)) {
    if (p.image) return '';
    if (isPack(p)) return `${['baby', 'young', 'adult'][stage] || 'adult'} ${PACKS[p.pack].en}`;
    const base = `${LOOKS[p.species]?.[p.color] || ''} ${AGE[p.species]?.[stage] || 'pet'}`.trim();
    if (p.species === 'dragon') return `${base} with detailed scales and small wings`;
    if (p.species === 'slime') return `${base}, glossy translucent jelly body, two cute eyes`;
    return base;
}

const POSE = {
    normal: 'sitting upright, calm, looking at the camera',
    happy: 'joyful, playful, mouth slightly open, bright eyes, looking at the camera',
    sad: 'sad and tired, head lowered, droopy ears, big pleading eyes',
    sleep: 'curled up asleep, eyes closed, peaceful',
};
export const petPrompt = (look, slot) => `photorealistic photograph of one ${look}, ${POSE[slot]}, full body, entire animal in frame, centered, plain light grey studio backdrop, soft diffused light, highly detailed fur and texture, sharp focus, 85mm photo`;
export const PET_NEGATIVE = 'cartoon, anime, illustration, drawing, painting, plush toy, text, watermark, person, human, hands, cropped, out of frame, multiple animals, extra legs, deformed';
export const bgPrompt = (place) => `photorealistic photograph of ${place}, empty scene without people or animals, open floor or ground in the foreground, low eye-level view, natural light, highly detailed, 35mm photo`;
export const BG_NEGATIVE = 'cartoon, anime, illustration, drawing, text, watermark, person, human, animal, blurry, distorted';

/** คำเรียกสถานที่ที่ส่งให้ตัวละครรู้ */
export const placeOf = (p) => p.bg ? p.bg.place || 'home' : ROOMS[p.room]?.en || 'home';
/** ชื่อไฟล์ฉากของ SillyTavern เช่น "bedroom tatami.jpg" ใช้เป็นชื่อสถานที่ได้เลย */
export const placeFromFile = (f) => f.replace(/\.[^.]+$/, '').replace(/\(.*?\)/g, '').replace(/[_-]+/g, ' ').trim();
