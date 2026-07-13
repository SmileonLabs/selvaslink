import puppeteer from "puppeteer-core";
import { execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const chromium = execSync("which chromium").toString().trim();

const browser = await puppeteer.launch({
  executablePath: chromium,
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"],
});
const page = await browser.newPage();
await page.goto("file://" + path.join(dir, "sellink-user-manual.html"), {
  waitUntil: "networkidle0",
  timeout: 60000,
});
await page.evaluateHandle("document.fonts.ready");
await page.pdf({
  path: path.join(dir, "Sellink-사용자-매뉴얼.pdf"),
  format: "A4",
  printBackground: true,
  preferCSSPageSize: true,
});
await browser.close();
console.log("PDF generated");
