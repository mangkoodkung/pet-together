// ตัวโหลด: ถามเวอร์ชันล่าสุดจาก manifest.json ทุกครั้ง แล้วโหลดไฟล์จริงด้วยที่อยู่ที่มีเลขเวอร์ชัน
// ไฟล์นี้แทบไม่ต้องแก้อีก จึงถูกเบราว์เซอร์จำไว้ได้โดยไม่เป็นไร ของที่แก้บ่อยอยู่ใน src/
const HERE = new URL('.', import.meta.url).href;

async function latest() {
    const r = await fetch(`${HERE}manifest.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) throw new Error(`manifest ${r.status}`);
    return String((await r.json()).version);
}

let running = '';
try { running = await latest(); } catch (e) { console.warn('[Pet Together] ถามเวอร์ชันไม่ได้ ใช้ไฟล์ล่าสุดแทน', e); }
await import(`./src/main.js?v=${encodeURIComponent(running || Date.now())}`);

// มือถือมักเปิดหน้าเดิมค้างไว้ข้ามวัน พอกลับมาที่แท็บจึงเช็กว่ามีเวอร์ชันใหม่ไหม
let checked = Date.now(), told = '';
document.addEventListener('visibilitychange', async () => {
    if (globalThis.petTogetherUpdates) return; // ตัวหลักแจ้งเองกลางจอแล้ว
    if (document.hidden || !running || Date.now() - checked < 60e3) return;
    checked = Date.now();
    const now = await latest().catch(() => running);
    if (now === running || now === told) return;
    told = now;
    toastr.info('แตะที่นี่เพื่อโหลดหน้าใหม่ ส่งข้อความที่พิมพ์ค้างไว้ก่อนนะ', `เลี้ยงน้องด้วยกัน ${now} มาแล้ว`, { timeOut: 0, extendedTimeOut: 0, onclick: () => location.reload() });
});
