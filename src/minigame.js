// มินิเกม "รับขนม": เลื่อนน้องไปรับของที่ตกลงมา 30 วินาที
// ส่ง ?v=เวอร์ชัน ต่อไปยังไฟล์ที่โหลดต่อ ทุกไฟล์จึงเปลี่ยนที่อยู่พร้อมกันเมื่ออัปเดต
const V = new URL(import.meta.url).search;
const { ITEM, ICON } = await import(`./icons.js${V}`);

export const DAILY = 40; // เหรียญสูงสุดต่อวันจากมินิเกม
const LENGTH = 30;
const SOCK = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M13 4h13v17l7 6q4 4 0 8q-4 3-9 0L13 26Z" fill="#463750"/><path d="M13 3h13v17l7 6q4 4 0 8q-4 3-9 0L13 25Z" fill="#8D7A9B"/><path d="M13 3h13v6H13Z" fill="#C8466B"/></svg>';
const DROPS = [['berry', ITEM.berry, 1, 34], ['fish', ITEM.fish, 2, 22], ['cake', ITEM.cake, 3, 10], ['coin', ICON.coin, 2, 14], ['sock', SOCK, -2, 20]];

/** mount = กล่องที่จะวางเกม, pet = HTML ของน้อง คืน Promise ของคะแนน หรือ null ถ้าออกกลางคัน */
export function playCatch({ mount, pet, name, left }) {
    return new Promise((done) => {
        const el = document.createElement('div'); el.className = 'game'; el.tabIndex = -1;
        el.innerHTML = `<div class="hud"><b class="pts">0</b><span class="time"><i></i></span><button class="iconbtn quit" aria-label="ออกจากเกม">${ICON.close}</button></div><div class="field-g" role="application" aria-label="เกมรับขนม ใช้ลูกศรซ้ายขวา"><div class="runner">${pet}</div><p class="how">ลากนิ้วหรือกดลูกศรซ้ายขวา<br>รับขนม หลบถุงเท้า</p></div>`;
        mount.append(el);
        const field = el.querySelector('.field-g'), run = el.querySelector('.runner'), pts = el.querySelector('.pts'), bar = el.querySelector('.time i');
        let x = .5, goal = .5, keys = 0, score = 0, t = 0, next = .7, last = 0, raf = 0, over = false; const live = [];
        const sum = DROPS.reduce((n, d) => n + d[3], 0);
        const spawn = () => {
            let r = Math.random() * sum; const d = DROPS.find(k => (r -= k[3]) < 0) || DROPS[0], n = document.createElement('div');
            n.className = 'drop'; n.innerHTML = d[1]; field.append(n); live.push({ n, x: .07 + Math.random() * .86, y: -.12, v: .34 + t / LENGTH * .34 + Math.random() * .12, pts: d[2] });
        };
        const pop = (o) => { const s = document.createElement('b'); s.className = `gain ${o.pts < 0 ? 'bad' : ''}`; s.textContent = o.pts > 0 ? `+${o.pts}` : o.pts; s.style.left = `${o.x * 100}%`; field.append(s); setTimeout(() => s.remove(), 700); };
        const stop = (result) => { if (over) return; over = true; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', hide); el.remove(); done(result); };
        const hide = () => { last = 0; };
        const frame = (now) => {
            if (over) return;
            const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; t += dt; next -= dt;
            if (t > 2.4) el.querySelector('.how')?.remove();
            if (next <= 0 && t < LENGTH - 1.2) { spawn(); next = .78 - t / LENGTH * .36; }
            if (keys) goal = Math.min(.94, Math.max(.06, goal + keys * dt * 1.25));
            const px = x; x += (goal - x) * Math.min(1, dt * 14); run.style.left = `${x * 100}%`; run.style.setProperty('--lean', `${Math.max(-9, Math.min(9, (x - px) * 420))}deg`);
            const H = field.clientHeight, W = field.clientWidth;
            for (let i = live.length - 1; i >= 0; i--) {
                const o = live[i]; o.y += o.v * dt; o.n.style.transform = `translate(${o.x * W - 19}px, ${o.y * H}px) rotate(${Math.sin(o.y * 9 + o.x * 9) * 14}deg)`;
                if (o.y > .7 && o.y < .93 && Math.abs(o.x - x) * W < 46) { score = Math.max(0, score + o.pts); pts.textContent = score; pop(o); run.classList.remove('yum', 'yuck'); void run.offsetWidth; run.classList.add(o.pts > 0 ? 'yum' : 'yuck'); o.n.remove(); live.splice(i, 1); }
                else if (o.y > 1.05) { o.n.remove(); live.splice(i, 1); }
            }
            bar.style.width = `${Math.max(0, 100 - t / LENGTH * 100)}%`;
            if (t >= LENGTH) return finish();
            raf = requestAnimationFrame(frame);
        };
        const finish = () => {
            const coins = Math.min(left, Math.ceil(score / 2)); cancelAnimationFrame(raf);
            field.innerHTML = `<div class="result"><b>${score} คะแนน</b><p>${coins ? `ได้ ${coins} เหรียญ` : left ? 'ลองใหม่อีกรอบนะ' : 'วันนี้ได้เหรียญครบแล้ว พรุ่งนี้มาใหม่ได้อีก'}</p><button class="btn berry wide">เสร็จแล้ว</button></div>`;
            const b = field.querySelector('button'); b.onclick = (e) => { e.stopPropagation(); stop({ score, coins }); }; b.focus({ preventScroll: true });
        };
        const aim = (e) => { const r = field.getBoundingClientRect(); goal = Math.min(.94, Math.max(.06, (e.clientX - r.left) / r.width)); };
        field.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) { aim(e); field.setPointerCapture(e.pointerId); } }); field.addEventListener('pointermove', aim);
        el.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') keys = -1; else if (e.key === 'ArrowRight') keys = 1; else if (e.key === 'Escape') stop(null); else return; e.preventDefault(); e.stopPropagation(); });
        el.addEventListener('keyup', (e) => { if (e.key.startsWith('Arrow')) keys = 0; });
        el.querySelector('.quit').onclick = (e) => { e.stopPropagation(); stop(null); };
        document.addEventListener('visibilitychange', hide);
        el.focus({ preventScroll: true }); raf = requestAnimationFrame(frame);
        el.cancel = () => stop(null); el.debug = { get score() { return score; }, skip: () => { t = LENGTH; }, live, aim: (v) => { goal = v; } };
    });
}
