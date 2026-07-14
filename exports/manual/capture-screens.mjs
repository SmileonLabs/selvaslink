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
await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 2 });

async function fullShot(name) {
  await page.evaluateHandle("document.fonts.ready");
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: path.join(dir, name), fullPage: true });
  console.log("captured", name);
}

// 1. Signup page (with sample values typed)
await page.goto(BASE + "/signup", { waitUntil: "networkidle0", timeout: 60000 });
const inputs = await page.$$("input");
const sample = ["홍길동", "hong@example.com", "password123", "password123"];
for (let i = 0; i < inputs.length && i < sample.length; i++) {
  await inputs[i].type(sample[i]);
}
await fullShot("screen-signup.png");

// Fetch two real products for the cart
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
  }));
});
if (!products.length) throw new Error("No products fetched for cart");

// Log in as seeded customer so checkout is reachable
const token = await page.evaluate(async () => {
  const res = await fetch("/shop/../api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "customer@sellink.io", password: "password123" }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.token || null;
});
if (!token) throw new Error("Customer login failed");

await page.evaluate(
  (items, tok) => {
    localStorage.setItem(
      "sellink_shop_cart",
      JSON.stringify(items.map((i) => ({ ...i, quantity: 1 })))
    );
    localStorage.setItem("sellink_shop_jwt", tok);
  },
  products,
  token
);

// 2. Cart page
await page.goto(BASE + "/cart", { waitUntil: "networkidle0", timeout: 60000 });
await fullShot("screen-cart.png");

// 3. Checkout page (with sample delivery info typed)
await page.goto(BASE + "/checkout", { waitUntil: "networkidle0", timeout: 60000 });
await new Promise((r) => setTimeout(r, 1000));
const fields = await page.$$("input, textarea");
const checkoutSample = ["홍길동", "010-1234-5678", "서울특별시 강남구 테헤란로 123, 45동 678호", "홍길동"];
for (let i = 0; i < fields.length && i < checkoutSample.length; i++) {
  await fields[i].type(checkoutSample[i]);
}
await fullShot("screen-checkout.png");

await browser.close();
console.log("done");
