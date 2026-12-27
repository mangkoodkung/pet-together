// น้องชุดสติกเกอร์: รูปสำเร็จแยกตามวัยและอารมณ์ พร้อมจุดวางของแต่งตัวของแต่ละรูป
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const ROOT = new URL('../packs/', import.meta.url).href;

/**
 * หนึ่งชุด = { label ชื่อไทย, base สายพันธุ์ที่ใช้กติกาเดียวกัน (ของโปรด ฯลฯ), en คำเรียกภาษาอังกฤษที่ส่งให้โมเดล, stages }
 * stages[วัย 0-2][normal|happy|sad|sleep] = จุดวางในพิกัดของรูป (w × h ตามรูปต้นฉบับ ไฟล์จริงย่อได้):
 *   e    [x, y] กึ่งกลางระหว่างตาสองข้าง     ed  ระยะจากกึ่งกลางถึงตาแต่ละข้าง
 *   s    ขนาดหัวเทียบกับน้องแบบวาด (ราว ed / 21)   r   องศาที่หัวเอียง
 *   top  [x, y] จุดวางหมวก     neck [x, y] จุดวางของที่คอ
 *   body [x, y] กลางลำตัวสำหรับของด้านหลัง     sb  ขนาดของด้านหลัง
 *   hide ช่องที่ไม่แสดงในท่านี้ เช่น ท่านอนขดตัวไม่เห็นคอ
 * วัยที่ยังไม่มีรูปจะยืมรูปของวัยใกล้ที่สุด ไฟล์อยู่ที่ packs/<id>/<วัย>-<อารมณ์>.webp
 */
export const PACKS = {
    tabby: {
        label: 'แมวส้ม', base: 'cat', en: 'fluffy orange tabby cat',
        stages: {
            0: {
                normal: { w: 481, h: 547, e: [261, 211], ed: 71, s: 3.4, r: 0, top: [262, 100], neck: [262, 318], body: [262, 385], sb: 3.5 },
                happy: { w: 473, h: 547, e: [258, 195], ed: 75, s: 3.4, r: 0, top: [258, 100], neck: [258, 318], body: [258, 385], sb: 3.5 },
                sad: { w: 501, h: 525, e: [272, 210], ed: 72, s: 3.4, r: 0, top: [272, 66], neck: [268, 312], body: [268, 375], sb: 3.5 },
                sleep: { w: 589, h: 427, e: [256, 268], ed: 70.6, s: 3.36, r: -20.7, top: [207, 137], neck: [300, 360], body: [320, 300], sb: 3.5, hide: ['neck', 'back'] },
            },
            1: {
                normal: { w: 425, h: 583, e: [250, 184], ed: 63, s: 3, r: 0, top: [250, 66], neck: [250, 288], body: [250, 355], sb: 3.2 },
                happy: { w: 425, h: 583, e: [250, 180], ed: 65, s: 3, r: 0, top: [250, 66], neck: [250, 288], body: [250, 355], sb: 3.2 },
                sad: { w: 453, h: 558, e: [254, 151], ed: 64, s: 3, r: 0, top: [254, 34], neck: [252, 255], body: [252, 325], sb: 3.2 },
                sleep: { w: 456, h: 417, e: [236, 292], ed: 68, s: 3.2, r: 0, top: [236, 134], neck: [236, 380], body: [236, 250], sb: 3.2, hide: ['neck', 'back'] },
            },
            2: {
                normal: { w: 497, h: 601, e: [304, 183], ed: 64, s: 3.05, r: 0, top: [304, 66], neck: [304, 295], body: [300, 365], sb: 3.4 },
                happy: { w: 497, h: 601, e: [305, 182], ed: 67, s: 3.05, r: 0, top: [305, 66], neck: [305, 295], body: [300, 365], sb: 3.4 },
                sad: { w: 519, h: 576, e: [310, 141], ed: 67, s: 3.05, r: 0, top: [310, 30], neck: [310, 262], body: [305, 335], sb: 3.4 },
                sleep: { w: 543, h: 455, e: [276, 318], ed: 72, s: 3.3, r: 0, top: [276, 158], neck: [276, 410], body: [276, 270], sb: 3.4, hide: ['neck', 'back'] },
            },
        },
    },
};

export const isPack = (p) => !!p && typeof p.pack === 'string' && Object.hasOwn(PACKS, p.pack);
/** วัยที่จะใช้รูป: วัยตัวเองก่อน แล้ววัยเด็กกว่าที่ใกล้สุด แล้วค่อยวัยโตกว่า */
export const packStage = (id, stage) => [stage, ...[2, 1, 0].filter(s => s < stage), ...[0, 1, 2].filter(s => s > stage)].find(s => PACKS[id].stages[s]) ?? 0;
/** รูปและจุดวางของท่านั้น (ไม่มีท่านั้นใช้ท่าปกติ) */
export function packPose(id, stage, mood) {
    const st = packStage(id, stage), set = PACKS[id].stages[st], key = Object.hasOwn(set, mood) ? mood : mood === 'eat' && set.happy ? 'happy' : 'normal';
    return { ...set[key], unit: 150 / set.normal.h, url: `${ROOT}${id}/${st}-${key}.webp${V}` };
}
