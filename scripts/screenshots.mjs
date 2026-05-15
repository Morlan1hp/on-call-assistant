import puppeteer from "puppeteer";

const BASE = "http://localhost:5000";
const OUT = "/workspace/projects/screenshot";

const pages = [
  { path: "/", name: "01-homepage" },
  { path: "/v1", name: "02-v1-search" },
  { path: "/v1?q=OOM", name: "03-v1-search-oom" },
  { path: "/v2", name: "04-v2-search" },
  { path: "/v2?q=服务器挂了", name: "05-v2-search-server-down" },
  { path: "/v3", name: "06-v3-chat" },
  { path: "/v1/document/sop-001", name: "07-v1-document" },
  { path: "/v2/document/sop-005", name: "08-v2-document" },
];

const browser = await puppeteer.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});

for (const { path, name } of pages) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  try {
    await page.goto(`${BASE}${path}`, { waitUntil: "networkidle0", timeout: 30000 });
    await new Promise((r) => setTimeout(r, 1000));
    await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
    console.log(`✅ ${name}.png`);
  } catch (e) {
    console.log(`❌ ${name}.png - ${e.message}`);
  }

  await page.close();
}

await browser.close();
console.log("\n🎉 All screenshots done!");