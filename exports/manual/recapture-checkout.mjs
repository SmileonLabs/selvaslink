import puppeteer from "puppeteer-core";
import { execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = "http://localhost:80/shop";
const chromium = execSync("which chromium").toString().trim();

const browser = await puppeteer.launch({
  executablePath: chromium,
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 1500, deviceScaleFactor: 2 });

await page.goto(BASE + "/products", { waitUntil: "domcontentloaded" });
const products = await page.evaluate(async () => {
  const res = await fetch("/shop/../api/products?status=active");
  const data = await res.json();
  const list = Array.isArray(data) ? data : data.products || data.items || [];
  return list.slice(0, 2).map((p) => ({
    productId: p.id,
    name: p.name,
    price: Number(p.price),
    imageUrl: p.imageUrl || (p.imageUrls && p.imageUrls[0]),
    brandName: p.brandName,
    quantity: 1,
  }));
});
const token = await page.evaluate(async () => {
  const res = await fetch("/shop/../api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "customer@sellink.io", password: "password123" }),
  });
  const data = await res.json();
  return data.token;
});
await page.evaluate((items, tok) => {
  localStorage.setItem("sellink_shop_cart", JSON.stringify(items));
  localStorage.setItem("sellink_shop_jwt", tok);
}, products, token);

await page.goto(BASE + "/checkout", { waitUntil: "networkidle0", timeout: 60000 });
await new Promise((r) => setTimeout(r, 2500));

// Set React controlled inputs via native setter + input event
await page.evaluate(() => {
  const values = [
    "홍길동",
    "010-1234-5678",
    "서울특별시 강남구 테헤란로 123",
    "45동 678호",
    "부재 시 문 앞에 놓아주세요",
    "홍길동",
  ];
  const els = Array.from(document.querySelectorAll("input, textarea"));
  els.forEach((el, i) => {
    if (i >= values.length) return;
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, values[i]);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  window.scrollTo(0, 0);
});

await page.evaluateHandle("document.fonts.ready");
await new Promise((r) => setTimeout(r, 800));
await page.screenshot({ path: path.join(dir, "screen-checkout.png") });
await browser.close();
console.log("recaptured checkout");
