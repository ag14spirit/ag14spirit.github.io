#!/usr/bin/env node
/* Render the two iPhone lock screen wallpapers (1320 x 2868) into tools/out/.

     npm install --no-save playwright && npx playwright install chromium
     node tools/make_wallpaper.js            # add --guides to preview covered zones

   Name, title and company come from the .vcf; QR codes come from make_qr.py,
   so run that first if contact details changed. Needs a connection for Lato. */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const card = path.join(__dirname, "../vcard/joshuamckenna");
const out = path.join(__dirname, "out");
const dataUri = (file) => `data:image/jpeg;base64,${fs.readFileSync(file).toString("base64")}`;

const vcf = fs.readFileSync(path.join(card, "joshuamckenna.vcf"), "utf8");
const field = (name) => vcf.match(new RegExp(`^${name}:(.*)$`, "m"))[1].trim();
const [title, ...credentials] = field("TITLE").split("\\,").map((s) => s.trim());
const subtitle = [title, field("ORG"), ...credentials].join(" · ");

const versions = {
  lockscreen: ["qr-link.svg", "Scan for my digital card", "mcfam.cc/vcard/joshuamckenna"],
  "lockscreen-offline": ["qr-contact.svg", "Scan to add my contact", "Works without a connection"],
};

// Estimated areas iOS draws over. Adjust here if something is covered on your phone.
const guides = [["clock + date", 200, 620], ["widgets", 830, 210], ["flashlight · camera", 2560, 220]]
  .map(([label, top, height]) => `<div style="position:fixed;top:${top}px;height:${height}px;display:grid;
    place-items:center;background:rgba(255,80,0,.3);border:4px dashed #ff5;color:#ff5;
    font:700 44px Lato">${label}</div>`).join("");

const page = (qr, call, note) => `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lato:wght@400;700;900&display=swap">
<style>
body{margin:0;width:1320px;height:2868px;background:#0f1417;color:#e6ebee;font-family:Lato;overflow:hidden;text-align:center}
div,h1,p{position:absolute;left:0;width:100%;margin:0}
.cover{top:0;height:1500px;background:url(${dataUri(path.join(__dirname, "wallpaper-cover.jpeg"))}) 58% 0/cover}
.fade{top:0;height:1502px;background:linear-gradient(rgba(15,20,23,.45),rgba(15,20,23,.1) 35%,rgba(15,20,23,.55) 68%,#0f1417)}
.avatar{position:absolute;left:545px;top:1100px;width:230px;height:230px;border-radius:50%;border:8px solid #8cc3dc}
h1{top:1365px;font-size:104px;font-weight:900;line-height:1.2}
.role{top:1500px;font-size:50px;font-weight:700;color:#8cc3dc}
.qr{position:absolute;top:1605px;left:300px;width:720px;height:720px;border-radius:56px}
.call{top:2355px;font-size:48px;font-weight:700}
.note{top:2425px;font-size:40px;color:#9daab2}
</style>
<div class="cover"></div><div class="fade"></div>
<img class="avatar" src="${dataUri(path.join(card, "photo.jpeg"))}">
<h1>${field("FN")}</h1><p class="role">${subtitle}</p>
<img class="qr" src="data:image/svg+xml;base64,${fs.readFileSync(path.join(card, qr)).toString("base64")}">
<p class="call">${call}</p><p class="note">${note}</p>`;

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const tab = await browser.newPage({ viewport: { width: 1320, height: 2868 } });
  for (const [name, args] of Object.entries(versions)) {
    await tab.setContent(page(...args), { waitUntil: "networkidle" });
    await tab.evaluate(() => document.fonts.ready);
    if (process.argv.includes("--guides")) {
      await tab.evaluate((html) => document.body.insertAdjacentHTML("beforeend", html), guides);
    }
    const file = path.join(out, `joshua-mckenna-${name}.png`);
    await tab.screenshot({ path: file });
    console.log(file);
  }
  await browser.close();
})();
