import puppeteer from "puppeteer-core";
import { execSync } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const shots = path.join(dir, "shots");

const sections = [
  {
    title: "시작하기",
    desc: "Sellink 플랫폼 공통 화면",
    items: [
      ["00-landing", "랜딩 페이지", "Sellink 서비스 소개 및 시작 화면입니다."],
      ["01-login", "로그인", "이메일과 비밀번호로 로그인합니다. 역할(관리자/링커/크리에이터/브랜드)에 따라 자동으로 해당 대시보드로 이동합니다."],
    ],
  },
  {
    title: "관리자 (Admin)",
    desc: "전체 회원, 상품, 딜, 주문, 정산을 관리합니다.",
    items: [
      ["10-admin-dashboard", "관리자 대시보드", "주요 지표와 최근 활동을 한눈에 확인합니다."],
      ["11-admin-users", "회원 관리", "전체 회원 목록 조회 및 가입 승인 처리를 합니다."],
      ["12-admin-products", "상품 관리", "등록된 상품을 검토하고 승인/반려합니다."],
      ["13-admin-deals", "딜 관리", "진행 중인 딜 현황을 모니터링합니다."],
      ["14-admin-orders", "주문 관리", "쇼핑몰 주문 내역과 입금 확인을 처리합니다."],
      ["15-admin-settlements", "정산 관리", "역할별 정산 내역을 확인하고 지급 처리합니다."],
    ],
  },
  {
    title: "링커 (Linker)",
    desc: "브랜드 상품을 탐색하고 크리에이터에게 딜을 제안합니다.",
    items: [
      ["20-linker-dashboard", "링커 대시보드", "제안한 딜 현황과 수익 요약을 확인합니다."],
      ["21-linker-products", "상품 탐색", "브랜드가 등록한 상품을 둘러보고 딜을 제안할 상품을 찾습니다."],
      ["22-linker-my-products", "내 상품", "직접 등록하거나 담당 중인 상품을 관리합니다."],
      ["23-linker-creators", "크리에이터 탐색", "협업할 크리에이터를 검색하고 딜을 제안합니다."],
      ["24-linker-deals", "딜 관리", "제안한 딜의 진행 상태를 추적합니다."],
      ["25-linker-settlements", "정산 내역", "확정된 수익과 정산 상태를 확인합니다."],
    ],
  },
  {
    title: "크리에이터 (Creator)",
    desc: "받은 제안을 수락하고 캠페인을 진행합니다.",
    items: [
      ["30-creator-dashboard", "크리에이터 대시보드", "진행 중인 캠페인과 수익 요약을 확인합니다."],
      ["31-creator-offers", "받은 제안", "링커가 보낸 딜 제안을 검토하고 수락/거절합니다."],
      ["32-creator-my-products", "내 상품", "판매 중인 상품을 관리합니다."],
      ["33-creator-campaigns", "캠페인", "수락한 딜의 캠페인 진행 상황을 트래킹합니다."],
      ["34-creator-earnings", "수익 관리", "캠페인별 수익과 정산 내역을 확인합니다."],
    ],
  },
  {
    title: "브랜드 파트너 (Brand)",
    desc: "상품을 등록하고 딜 현황을 모니터링합니다.",
    items: [
      ["40-brand-dashboard", "브랜드 대시보드", "상품 판매 현황과 딜 요약을 확인합니다."],
      ["41-brand-products", "상품 관리", "상품을 등록하고 판매 상태를 관리합니다."],
      ["42-brand-deals", "딜 현황", "내 상품으로 진행 중인 딜을 확인합니다."],
      ["43-brand-settlements", "정산 내역", "커미션 정산 내역을 확인합니다."],
    ],
  },
  {
    title: "쇼핑몰 (Sellink Shop)",
    desc: "고객이 상품을 구매하는 쇼핑몰 화면입니다.",
    items: [
      ["50-shop-home", "쇼핑몰 홈", "추천 상품과 카테고리를 보여주는 메인 화면입니다."],
      ["51-shop-products", "상품 목록", "전체 상품을 카테고리와 검색으로 탐색합니다."],
      ["52-shop-product-detail", "상품 상세", "상품 정보, 구매후기, 크리에이터 정보를 확인하고 장바구니에 담습니다."],
      ["53-shop-creators", "크리에이터", "쇼핑몰에 입점한 크리에이터를 둘러봅니다."],
      ["54-shop-signup", "회원가입", "이름, 이메일, 비밀번호로 가입합니다."],
      ["55-shop-login", "로그인", "가입한 계정으로 로그인합니다."],
      ["56-shop-cart", "장바구니", "담은 상품의 수량을 조절하고 주문으로 진행합니다."],
      ["57-shop-checkout", "주문/결제", "배송 정보를 입력하고 무통장 입금으로 결제합니다. 입금 계좌: 국민은행 392801-04-200030 (주식회사 셀링크)"],
      ["58-shop-orders", "주문 내역", "주문 상태(입금 대기/결제 완료/배송 중/배송 완료)를 확인합니다."],
      ["59-shop-faq", "자주 묻는 질문", "배송, 교환/환불 등 자주 묻는 질문을 확인합니다."],
      ["60-shop-notices", "공지사항", "쇼핑몰 공지사항을 확인합니다."],
    ],
  },
];

let body = `
<div class="cover">
  <div class="cover-inner">
    <p class="cover-brand">Sellink</p>
    <h1>서비스 화면 매뉴얼</h1>
    <p class="cover-sub">관리자 · 링커 · 크리에이터 · 브랜드 · 쇼핑몰 전체 화면 안내</p>
    <p class="cover-date">2026.07.20</p>
  </div>
</div>`;

let sectionNo = 0;
for (const sec of sections) {
  sectionNo++;
  body += `
<div class="section-cover">
  <div class="section-cover-inner">
    <p class="section-no">${String(sectionNo).padStart(2, "0")}</p>
    <h2>${sec.title}</h2>
    <p>${sec.desc}</p>
  </div>
</div>`;
  let itemNo = 0;
  for (const [file, title, desc] of sec.items) {
    itemNo++;
    const p = path.join(shots, file + ".png");
    if (!fs.existsSync(p)) { console.warn("missing", file); continue; }
    const data = fs.readFileSync(p).toString("base64");
    body += `
<div class="page">
  <div class="page-head">
    <span class="crumb">${sec.title}</span>
    <h3>${sectionNo}-${itemNo}. ${title}</h3>
    <p class="desc">${desc}</p>
  </div>
  <div class="img-wrap"><img src="data:image/png;base64,${data}" /></div>
</div>`;
  }
}

const html = `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/static/pretendard.min.css">
<style>
  @page { size: A4; margin: 0; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: "Pretendard", sans-serif; color: #1e293b; }
  .cover, .section-cover { width: 210mm; height: 296mm; page-break-after: always; display: flex; align-items: center; justify-content: center; }
  .cover { background: #2563EB; color: #fff; text-align: center; }
  .cover-brand { font-size: 18pt; font-weight: 700; letter-spacing: 2px; opacity: .85; margin-bottom: 8mm; }
  .cover h1 { font-size: 34pt; font-weight: 800; margin-bottom: 6mm; }
  .cover-sub { font-size: 12pt; opacity: .9; }
  .cover-date { margin-top: 14mm; font-size: 10pt; opacity: .7; }
  .section-cover { background: #f1f5f9; }
  .section-cover-inner { text-align: center; }
  .section-no { font-size: 16pt; color: #2563EB; font-weight: 800; margin-bottom: 4mm; }
  .section-cover h2 { font-size: 26pt; font-weight: 800; margin-bottom: 4mm; }
  .section-cover p { font-size: 11pt; color: #64748b; }
  .page { width: 210mm; height: 296mm; page-break-after: always; padding: 12mm 14mm; display: flex; flex-direction: column; }
  .crumb { font-size: 8pt; color: #2563EB; font-weight: 700; letter-spacing: 1px; }
  .page-head h3 { font-size: 14pt; font-weight: 800; margin: 2mm 0; }
  .desc { font-size: 9.5pt; color: #475569; margin-bottom: 4mm; line-height: 1.5; }
  .img-wrap { flex: 1; min-height: 0; border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden; display: flex; justify-content: center; background: #f8fafc; }
  .img-wrap img { width: 100%; height: auto; object-fit: contain; object-position: top; max-height: 100%; }
</style></head><body>${body}</body></html>`;

const htmlPath = path.join(dir, "full-manual.html");
fs.writeFileSync(htmlPath, html);

const chromium = execSync("which chromium").toString().trim();
const browser = await puppeteer.launch({ executablePath: chromium, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const page = await browser.newPage();
await page.goto("file://" + htmlPath, { waitUntil: "networkidle0", timeout: 90000 });
await page.evaluateHandle("document.fonts.ready");
await page.pdf({ path: path.join(dir, "Sellink-전체-화면-매뉴얼.pdf"), format: "A4", printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log("pdf done");
