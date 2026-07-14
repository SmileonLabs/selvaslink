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

await page.evaluate(() => {
  const values = ["홍길동", "010-1234-5678", "서울특별시 강남구 테헤란로 123", "45동 678호", "부재 시 문 앞에 놓아주세요"];
  const els = Array.from(document.querySelectorAll("input, textarea"));
  els.forEach((el, i) => {
    if (i >= values.length) return;
    const setter = Object.getOwnPropertyDescriptor(
      el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
      "value"
    ).set;
    setter.call(el, values[i]);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });

  // Replace payment method card content with Toss Pay UI (capture-only)
  const card = document.querySelector('[data-testid="section-payment-method"]');
  if (card) {
    const content = card.querySelector('[data-testid="section-payment-method"] > div:last-child') || card.children[1];
    content.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px">
        <div style="display:flex;align-items:center;gap:12px;border:2px solid #0064FF;background:#f0f6ff;border-radius:10px;padding:16px">
          <div style="width:22px;height:22px;border-radius:50%;border:6px solid #0064FF;box-sizing:border-box"></div>
          <div style="flex:1">
            <div style="display:flex;align-items:center;gap:8px">
              <span style="font-weight:800;font-size:15px;color:#0064FF;letter-spacing:-0.3px">toss pay</span>
              <span style="font-size:11px;font-weight:600;color:#0064FF;background:#e0edff;border-radius:4px;padding:1px 6px">간편결제</span>
            </div>
            <p style="font-size:12px;color:#64748b;margin-top:3px">토스 앱으로 간편하고 안전하게 결제합니다.</p>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:12px;border:1px solid #e2e8f0;border-radius:10px;padding:16px">
          <div style="width:22px;height:22px;border-radius:50%;border:2px solid #cbd5e1;box-sizing:border-box"></div>
          <div>
            <p style="font-size:14px;font-weight:500;color:#334155">무통장 입금</p>
            <p style="font-size:12px;color:#94a3b8;margin-top:2px">주문 후 안내 계좌로 직접 입금합니다.</p>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;background:#f8fafc;border-radius:8px;padding:10px 14px">
          <span style="font-size:12px;color:#64748b">결제 완료 즉시 주문이 확정되며, 토스 앱 알림으로 결제 내역을 확인할 수 있습니다.</span>
        </div>
      </div>`;
  }

  // Order button → Toss Pay style
  const btn = document.querySelector('[data-testid="button-place-order"]');
  if (btn) {
    btn.textContent = "토스페이로 결제하기";
    btn.style.background = "#0064FF";
  }
  const note = btn && btn.nextElementSibling;
  if (note) note.textContent = "토스 결제창으로 이동합니다";

  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  window.scrollTo(0, 0);
});

await page.evaluateHandle("document.fonts.ready");
await new Promise((r) => setTimeout(r, 800));
await page.screenshot({ path: path.join(dir, "screen-checkout-tosspay.png") });
await browser.close();
console.log("captured toss pay checkout");
