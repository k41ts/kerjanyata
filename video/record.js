// Records the prototype demo (live site) at 1920x1080 as four clips that follow the Figma storyboard:
// A owner posts a task, B student claims & submits, C owner reviews with the rubric, D public proof card.
// Usage: node record.js [baseUrl]   → public/clips/{a,b,c,d}.webm
const puppeteer = require("puppeteer-core");
const fs = require("fs");
const path = require("path");

const BASE = process.argv[2] || "https://kerjanyata.vercel.app";
const OUT = path.join(__dirname, "public", "clips");
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Visible cursor that follows real mouse events, with a click ripple.
const CURSOR = `
(() => {
  const mount = () => {
    if (document.getElementById('kn-cursor') || !document.body) return;
    const c = document.createElement('div');
    c.id = 'kn-cursor';
    c.innerHTML = '<svg width="34" height="34" viewBox="0 0 24 24"><path d="M4 2.5l15 8.6-6.6 1.6-3 6.3z" fill="#1d2621" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    Object.assign(c.style, { position: 'fixed', left: '0', top: '0', zIndex: 2147483647, pointerEvents: 'none',
      transform: 'translate(' + (window.__knX ?? 960) + 'px,' + (window.__knY ?? 540) + 'px)', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.35))' });
    document.body.appendChild(c);
  };
  document.addEventListener('mousemove', (e) => {
    window.__knX = e.clientX; window.__knY = e.clientY;
    const c = document.getElementById('kn-cursor');
    if (c) c.style.transform = 'translate(' + (e.clientX - 4) + 'px,' + (e.clientY - 2) + 'px)';
  }, true);
  document.addEventListener('mousedown', (e) => {
    const r = document.createElement('div');
    Object.assign(r.style, { position: 'fixed', left: e.clientX - 22 + 'px', top: e.clientY - 22 + 'px', width: '44px', height: '44px',
      borderRadius: '50%', border: '3px solid #1f6b4f', zIndex: 2147483646, pointerEvents: 'none', opacity: '0.9',
      transition: 'transform 450ms cubic-bezier(.2,.8,.2,1), opacity 450ms ease-out' });
    document.body.appendChild(r);
    requestAnimationFrame(() => { r.style.transform = 'scale(1.6)'; r.style.opacity = '0'; });
    setTimeout(() => r.remove(), 500);
  }, true);
  setInterval(mount, 100);
  document.addEventListener('DOMContentLoaded', mount);
})();`;

(async () => {
  const browser = await puppeteer.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
    args: ["--hide-scrollbars", "--window-size=1920,1080"],
  });
  const page = await browser.newPage();
  global.__page = page;
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await page.evaluateOnNewDocument(CURSOR);
  // Enlarge the app 4/3 (renders a 1440-px layout crisply at 1920 px) without zooming the cursor.
  await page.evaluateOnNewDocument(`setInterval(() => { const r = document.querySelector('body > div.min-h-screen'); if (r && r.style.zoom !== '1.3333') r.style.zoom = '1.3333'; }, 50);`);
  let mx = 960, my = 540;

  const box = async (text, sel = "button, a, label") => {
    await page.waitForFunction((t, s) => [...document.querySelectorAll(s)].some((e) => e.textContent.includes(t) && e.offsetParent), { timeout: 15000 }, text, sel);
    return page.evaluate((t, s) => {
      const el = [...document.querySelectorAll(s)].filter((e) => e.textContent.includes(t) && e.offsetParent).pop();
      el.scrollIntoView({ block: "center", behavior: "smooth" });
      return true;
    }, text, sel).then(async () => {
      await sleep(650);
      return page.evaluate((t, s) => {
        const el = [...document.querySelectorAll(s)].filter((e) => e.textContent.includes(t) && e.offsetParent).pop();
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }, text, sel);
    });
  };
  const boxSel = async (sel, index = 0) => {
    await page.waitForSelector(sel, { visible: true });
    await page.evaluate((s, i) => document.querySelectorAll(s)[i].scrollIntoView({ block: "center", behavior: "smooth" }), sel, index);
    await sleep(600);
    return page.evaluate((s, i) => { const r = document.querySelectorAll(s)[i].getBoundingClientRect(); return { x: r.left + Math.min(r.width / 2, 40), y: r.top + r.height / 2 }; }, sel, index);
  };
  const glide = async (p) => {
    const steps = 28;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, e = 1 - Math.pow(1 - t, 3);
      await page.mouse.move(mx + (p.x - mx) * e, my + (p.y - my) * e);
      await sleep(14);
    }
    mx = p.x; my = p.y;
  };
  const click = async (p, after = 700) => { await glide(p); await sleep(180); await page.mouse.down(); await sleep(90); await page.mouse.up(); await sleep(after); };
  const clickText = (t, sel, after) => box(t, sel).then((p) => click(p, after));
  const typeInto = async (sel, text, { clear = false, delay = 45 } = {}) => {
    const p = await boxSel(sel);
    await click(p, 250);
    if (clear) { await page.keyboard.down("Control"); await page.keyboard.press("KeyA"); await page.keyboard.up("Control"); await page.keyboard.press("Backspace"); await sleep(250); }
    await page.keyboard.type(text, { delay });
  };
  const scrollBy = async (dy, steps = 30) => { for (let i = 0; i < steps; i++) { await page.mouse.wheel({ deltaY: dy / steps }); await sleep(20); } await sleep(400); };
  const switchTo = async (persona) => { await clickText("Ganti persona", "button", 1200); await clickText(persona, "button", 1500); };
  const record = async (name, fn) => {
    const rec = await page.screencast({ path: path.join(OUT, `${name}.webm`) });
    await sleep(400);
    await fn();
    await sleep(600);
    await rec.stop();
    console.log("recorded", name);
  };

  // fresh demo state
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.evaluate(() => localStorage.clear());
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await sleep(800);

  let taskId;
  await record("a", async () => {
    await sleep(900);
    await clickText("Warung Bu Sari", "button", 1400);
    await clickText("Pasang tugas baru", "a", 1300);
    await clickText("Daftar harga / menu cetak", "button", 900);
    await typeInto("#items", "Nasi ayam geprek - 15000\nNasi telur balado - 12000\nEs teh manis - 4000", { delay: 38 });
    await sleep(600);
    await typeInto("#fee", "50000", { clear: true, delay: 90 });
    await clickText("Lihat brief", "button", 1600); // rejected: below minimum
    await typeInto("#fee", "80000", { clear: true, delay: 90 });
    await clickText("Lihat brief", "button", 1400);
    await scrollBy(300);
    await clickText("Pasang tugas", "button", 2200);
    taskId = page.url().split("/owner/tasks/")[1].split("?")[0];
  });

  await record("b", async () => {
    await switchTo("Dimas Pratama");
    await sleep(600);
    await clickText("Daftar harga / menu cetak", "a", 1500);
    await clickText("Klaim tugas ini", "button", 1300);
    const img = await boxSel('img[alt="File contoh"]');
    await click(img, 600);
    await typeInto("#note", "Sudah sesuai menu. File Canva menyusul.", { delay: 30 });
    await clickText("Kirim untuk dicek", "button", 1800);
  });

  await record("c", async () => {
    await switchTo("Warung Bu Sari");
    await sleep(500);
    await clickText("Perlu dicek", "a", 1500);
    await scrollBy(250);
    const n = await page.$$eval('input[type="checkbox"]', (els) => els.length);
    for (let i = 0; i < Math.min(4, n); i++) { const p = await boxSel('input[type="checkbox"]', i); await click(p, 350); }
    await clickText("Konfirmasi hasil", "button", 1600);
    await clickText("Tandai sudah dibayar", "button", 1200);
    await clickText("Lihat proof card", "a", 2000);
  });

  await record("d", async () => {
    await sleep(1500);
    await glide({ x: 1200, y: 600 });
    await scrollBy(350, 40);
    await sleep(2000);
  });

  fs.writeFileSync(path.join(OUT, "task.json"), JSON.stringify({ taskId, base: BASE }));
  await browser.close();
})().catch(async (e) => { console.error(String(e).slice(0, 300)); try { const b = global.__page; if (b) { await b.screenshot({ path: path.join(OUT, "fail.png") }); console.error("url", b.url()); } } catch {} process.exit(1); });
