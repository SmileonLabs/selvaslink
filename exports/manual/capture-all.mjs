import puppeteer from "puppeteer-core";
import { execSync } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(dir, "shots");
fs.mkdirSync(outDir, { recursive: true });
const ROOT = "http://localhost:80";
const chromium = execSync("which chromium").toString().trim();

const browser = await puppeteer.launch({
  executablePath: chromium,
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 2 });

async function shot(name) {
  await page.evaluateHandle("document.fonts.ready");
  await new Promise((r) => setTimeout(r, 900));
  await page.screenshot({ path: path.join(outDir, name + ".png"), fullPage: true });
  console.log("captured", name);
}

async function go(url) {
  await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
}

async function loginToken(email) {
  const res = await fetch(ROOT + "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "password123" }),
  });
  if (!res.ok) throw new Error("login failed: " + email + " " + res.status);
  return (await res.json()).token;
}

const PART = process.argv[2] || "1";

// ---------- Sellink public ----------
if (PART === "1") {
  await go(ROOT + "/");
  await shot("00-landing");
  await go(ROOT + "/login");
  await shot("01-login");
}

// ---------- role sections ----------
const sections = [
  {
    email: "admin@sellink.io",
    pages: [
      ["/admin", "10-admin-dashboard"],
      ["/admin/users", "11-admin-users"],
      ["/admin/products", "12-admin-products"],
      ["/admin/deals", "13-admin-deals"],
      ["/admin/orders", "14-admin-orders"],
      ["/admin/settlements", "15-admin-settlements"],
    ],
  },
  {
    email: "linker@sellink.io",
    pages: [
      ["/linker", "20-linker-dashboard"],
      ["/linker/products", "21-linker-products"],
      ["/linker/my-products", "22-linker-my-products"],
      ["/linker/creators", "23-linker-creators"],
      ["/linker/deals", "24-linker-deals"],
      ["/linker/settlements", "25-linker-settlements"],
    ],
  },
  {
    email: "creator@sellink.io",
    pages: [
      ["/creator", "30-creator-dashboard"],
      ["/creator/offers", "31-creator-offers"],
      ["/creator/my-products", "32-creator-my-products"],
      ["/creator/campaigns", "33-creator-campaigns"],
      ["/creator/earnings", "34-creator-earnings"],
    ],
  },
  {
    email: "brand@sellink.io",
    pages: [
      ["/brand", "40-brand-dashboard"],
      ["/brand/products", "41-brand-products"],
      ["/brand/deals", "42-brand-deals"],
      ["/brand/settlements", "43-brand-settlements"],
    ],
  },
];

const partSections = { "1": [sections[0]], "2": [sections[1]], "3": [sections[2], sections[3]] }[PART] || [];
for (const sec of partSections) {
  const token = await loginToken(sec.email);
  await go(ROOT + "/login");
  await page.evaluate((t) => localStorage.setItem("sellink_jwt", t), token);
  for (const [route, name] of sec.pages) {
    await go(ROOT + route);
    await shot(name);
  }
  await page.evaluate(() => localStorage.removeItem("sellink_jwt"));
}

// ---------- Shop ----------
if (PART !== "4") {
  await browser.close();
  console.log("part", PART, "done");
  process.exit(0);
}
const SHOP = ROOT + "/shop";
await go(SHOP + "/");
await shot("50-shop-home");
await go(SHOP + "/products");
await shot("51-shop-products");

const firstProduct = await page.evaluate(async () => {
  const res = await fetch("/shop/../api/products?status=active");
  const data = await res.json();
  const list = Array.isArray(data) ? data : data.products || data.items || [];
  return list.length
    ? { id: list[0].id, name: list[0].name, price: Number(list[0].price), imageUrl: list[0].imageUrl || (list[0].imageUrls && list[0].imageUrls[0]), brandName: list[0].brandName }
    : null;
});
if (firstProduct) {
  await go(SHOP + "/products/" + firstProduct.id);
  await shot("52-shop-product-detail");
}

await go(SHOP + "/creators");
await shot("53-shop-creators");
await go(SHOP + "/signup");
await shot("54-shop-signup");
await go(SHOP + "/login");
await shot("55-shop-login");

const shopToken = await page.evaluate(async () => {
  const res = await fetch("/shop/../api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "customer@sellink.io", password: "password123" }),
  });
  if (!res.ok) return null;
  return (await res.json()).token;
});
if (!shopToken) throw new Error("shop customer login failed");
await page.evaluate(
  (item, tok) => {
    localStorage.setItem("sellink_shop_jwt", tok);
    if (item) localStorage.setItem("sellink_shop_cart", JSON.stringify([{ ...item, productId: item.id, quantity: 1 }]));
  },
  firstProduct,
  shopToken
);

await go(SHOP + "/cart");
await shot("56-shop-cart");
await go(SHOP + "/checkout");
await new Promise((r) => setTimeout(r, 800));
const fields = await page.$$("input, textarea");
const sample = ["홍길동", "010-1234-5678", "서울특별시 강남구 테헤란로 123, 45동 678호", "문 앞에 놓아주세요"];
for (let i = 0; i < fields.length && i < sample.length; i++) {
  await fields[i].type(sample[i]);
}
await shot("57-shop-checkout");
await go(SHOP + "/orders");
await shot("58-shop-orders");
await go(SHOP + "/faq");
await shot("59-shop-faq");
await go(SHOP + "/notices");
await shot("60-shop-notices");

await browser.close();
console.log("all done");
