// Captures prototype screenshots for the proposal (Figure 3). Requires the dev server on :3007.
const puppeteer = require("puppeteer-core");
const BASE = process.env.BASE || "http://localhost:3007";
const OUT = __dirname + "/figures/";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

  const clickText = async (text, sel = "button, a, label") => {
    await page.waitForFunction(
      (t, s) => [...document.querySelectorAll(s)].some((e) => e.textContent.includes(t)),
      { timeout: 10000 }, text, sel,
    );
    await page.evaluate((t, s) => {
      const el = [...document.querySelectorAll(s)].find((e) => e.textContent.includes(t));
      el.scrollIntoView({ block: "center" });
      el.click();
    }, text, sel);
    await sleep(500);
  };
  const go = async (path) => { await page.goto(BASE + path, { waitUntil: "networkidle0" }); await sleep(600); };
  const shot = async (name, scrollText) => {
    if (scrollText) {
      await page.evaluate((t) => {
        const el = [...document.querySelectorAll("h1,h2,p,legend,span")].find((e) => e.textContent.trim().startsWith(t));
        if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70);
      }, scrollText);
      await sleep(400);
    } else {
      await page.evaluate(() => window.scrollTo(0, 0));
    }
    await page.screenshot({ path: OUT + name + ".png" });
    console.log("saved", name);
  };
  const login = async (who) => { await go("/"); await clickText(who); await sleep(500); };

  await go("/");
  await page.evaluate(() => localStorage.clear());
  await login("Warung Bu Sari");

  await go("/owner/new");
  await clickText("Daftar harga / menu cetak");
  await page.type("#items", "Nasi ayam geprek - 15000\nNasi telur balado - 12000\nEs teh manis - 4000");
  await clickText("Lihat brief");
  await shot("s1-brief", "Daftar harga / menu cetak —");
  await clickText("Pasang tugas");
  await sleep(800);
  const taskId = page.url().split("/owner/tasks/")[1].split("?")[0];

  await login("Dimas Pratama");
  await go("/student");
  await shot("s2-board");
  await go("/student/tasks/" + taskId);
  await clickText("Klaim tugas ini");
  await page.evaluate(() => document.querySelector('img[alt="File contoh"]').closest("button").click());
  await sleep(300);
  await clickText("Kirim untuk dicek");

  await login("Warung Bu Sari");
  await go("/owner/tasks/" + taskId);
  await page.waitForSelector('input[type="checkbox"]');
  for (let i = 0; i < 4; i++) {
    await page.evaluate((n) => document.querySelectorAll('input[type="checkbox"]')[n].click(), i);
    await sleep(150);
  }
  await sleep(300);
  await shot("s3-review", "Centang yang sudah");
  await clickText("Konfirmasi hasil");
  await clickText("Tandai sudah dibayar");
  await clickText("Lihat proof card");
  await sleep(800);
  await shot("s4-proof");

  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
