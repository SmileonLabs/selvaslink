import { sql } from "drizzle-orm";
import { db } from "./index";
import {
  usersTable,
  creatorsTable,
  productsTable,
  dealsTable,
  settlementsTable,
  activitiesTable,
  ordersTable,
  reviewsTable,
} from "./schema";

type SeedTx = Parameters<Parameters<(typeof db)["transaction"]>[0]>[0];

const SEED_LOCK_KEY = 918273645;

const SEED_PRODUCT_NAMES = [
  "글로우핏 콜라겐 젤리",
  "맘케어 유아 영양제 세트",
  "홈핏 접이식 요가매트",
  "홈핏 저항 밴드 세트",
  "글로우핏 다이어트 티",
  "맘케어 순면 포대기",
  "홈핏 스마트 줄넘기",
  "데일리모드 오버핏 후드 스웨트셔츠",
  "데일리모드 크루넥 니트 스웨터",
  "데일리모드 와이드핏 데님 팬츠",
  "데일리모드 오버사이즈 린넨 셔츠",
  "데일리모드 클래식 트렌치 코트",
  "데코하우스 라탄 우드 무드등",
  "데코하우스 세라믹 플라워 베이스",
  "데코하우스 코튼 니트 쿠션 커버",
  "데코하우스 우드 리드 디퓨저",
  "데코하우스 미니멀 우드 벽시계",
  "데일리모드 프리미엄 실크 블라우스",
  "데일리모드 이탤리언 린넨 수트 자켓",
  "데일리모드 실크 슬립 드레스",
  "데일리모드 프렌치 린넨 와이드 슬랙스",
  "데일리모드 수피마 코튼 니트 폴로",
  "데일리모드 홀리데이 맥시 원피스",
  "데일리모드 시어서커 셋업 수트",
  "데일리모드 캐시미어 블렌드 썸머 니트",
  "데일리모드 테일러드 린넨 트라우저",
  "데일리모드 리미티드 실크 트렌치 코트",
  "데일리모드 플로럴 셔링 미디 원피스",
  "데일리모드 퍼프 소매 코튼 블라우스",
  "데일리모드 하이웨이스트 린넨 쇼츠",
  "데일리모드 새틴 랩 미디 스커트",
  "데일리모드 시어 니트 가디건",
  "데일리모드 슬리브리스 리브드 니트 탑",
  "데일리모드 코튼 보일 티어드 원피스",
  "데일리모드 와이드 카라 스트라이프 셔츠",
  "데일리모드 뷔스티에 레이어드 세트",
  "데일리모드 플리츠 미디 스커트",
  "데일리모드 오프숄더 린넨 블라우스",
  "데일리모드 벨티드 와이드 점프수트",
  "데일리모드 셔벗 썸머 트위드 자켓",
  "데일리모드 실키 새틴 와이드 슬랙스",
  "데일리모드 크로셰 니트 베스트",
  "데일리모드 레이스 트리밍 캐미솔",
  "데일리모드 볼륨 슬리브 미니 원피스",
  "데일리모드 라이트 린넨 블렌드 재킷",
  "데일리모드 머메이드 롱 스커트",
  "데일리모드 프렌치 도트 랩 원피스",
];

const SEED_REVIEW_TARGETS: { name: string; category: string; tier?: "premium" | "summer" }[] = [
  { name: "글로우핏 콜라겐 젤리", category: "식품/건강" },
  { name: "맘케어 유아 영양제 세트", category: "육아" },
  { name: "홈핏 접이식 요가매트", category: "운동/헬스" },
  { name: "홈핏 저항 밴드 세트", category: "운동/헬스" },
  { name: "글로우핏 다이어트 티", category: "식품/건강" },
  { name: "맘케어 순면 포대기", category: "육아" },
  { name: "홈핏 스마트 줄넘기", category: "운동/헬스" },
  { name: "데일리모드 오버핏 후드 스웨트셔츠", category: "의류" },
  { name: "데일리모드 크루넥 니트 스웨터", category: "의류" },
  { name: "데일리모드 와이드핏 데님 팬츠", category: "의류" },
  { name: "데일리모드 오버사이즈 린넨 셔츠", category: "의류" },
  { name: "데일리모드 클래식 트렌치 코트", category: "의류" },
  { name: "데코하우스 라탄 우드 무드등", category: "인테리어" },
  { name: "데코하우스 세라믹 플라워 베이스", category: "인테리어" },
  { name: "데코하우스 코튼 니트 쿠션 커버", category: "인테리어" },
  { name: "데코하우스 우드 리드 디퓨저", category: "인테리어" },
  { name: "데코하우스 미니멀 우드 벽시계", category: "인테리어" },
  { name: "데일리모드 프리미엄 실크 블라우스", category: "의류", tier: "premium" },
  { name: "데일리모드 이탤리언 린넨 수트 자켓", category: "의류", tier: "premium" },
  { name: "데일리모드 실크 슬립 드레스", category: "의류", tier: "premium" },
  { name: "데일리모드 프렌치 린넨 와이드 슬랙스", category: "의류", tier: "premium" },
  { name: "데일리모드 수피마 코튼 니트 폴로", category: "의류", tier: "premium" },
  { name: "데일리모드 홀리데이 맥시 원피스", category: "의류", tier: "premium" },
  { name: "데일리모드 시어서커 셋업 수트", category: "의류", tier: "premium" },
  { name: "데일리모드 캐시미어 블렌드 썸머 니트", category: "의류", tier: "premium" },
  { name: "데일리모드 테일러드 린넨 트라우저", category: "의류", tier: "premium" },
  { name: "데일리모드 리미티드 실크 트렌치 코트", category: "의류", tier: "premium" },
  { name: "데일리모드 플로럴 셔링 미디 원피스", category: "의류", tier: "summer" },
  { name: "데일리모드 퍼프 소매 코튼 블라우스", category: "의류", tier: "summer" },
  { name: "데일리모드 하이웨이스트 린넨 쇼츠", category: "의류", tier: "summer" },
  { name: "데일리모드 새틴 랩 미디 스커트", category: "의류", tier: "summer" },
  { name: "데일리모드 시어 니트 가디건", category: "의류", tier: "summer" },
  { name: "데일리모드 슬리브리스 리브드 니트 탑", category: "의류", tier: "summer" },
  { name: "데일리모드 코튼 보일 티어드 원피스", category: "의류", tier: "summer" },
  { name: "데일리모드 와이드 카라 스트라이프 셔츠", category: "의류", tier: "summer" },
  { name: "데일리모드 뷔스티에 레이어드 세트", category: "의류", tier: "summer" },
  { name: "데일리모드 플리츠 미디 스커트", category: "의류", tier: "summer" },
  { name: "데일리모드 오프숄더 린넨 블라우스", category: "의류", tier: "summer" },
  { name: "데일리모드 벨티드 와이드 점프수트", category: "의류", tier: "summer" },
  { name: "데일리모드 셔벗 썸머 트위드 자켓", category: "의류", tier: "summer" },
  { name: "데일리모드 실키 새틴 와이드 슬랙스", category: "의류", tier: "summer" },
  { name: "데일리모드 크로셰 니트 베스트", category: "의류", tier: "summer" },
  { name: "데일리모드 레이스 트리밍 캐미솔", category: "의류", tier: "summer" },
  { name: "데일리모드 볼륨 슬리브 미니 원피스", category: "의류", tier: "summer" },
  { name: "데일리모드 라이트 린넨 블렌드 재킷", category: "의류", tier: "summer" },
  { name: "데일리모드 머메이드 롱 스커트", category: "의류", tier: "summer" },
  { name: "데일리모드 프렌치 도트 랩 원피스", category: "의류", tier: "summer" },
];

// Deterministic product registration timestamps: SEED_REVIEW_TARGETS order is
// the canonical registration order (2 days apart, starting 2026-04-01), so
// "newest first" sorting is stable across dev/prod instead of depending on
// same-instant transaction timestamps.
const PRODUCT_CREATED_ANCHOR_MS = Date.UTC(2026, 3, 1);
const PRODUCT_CREATED_STEP_MS = 2 * 86400000;

function seedProductCreatedAt(name: string): Date | undefined {
  const i = SEED_REVIEW_TARGETS.findIndex((t) => t.name === name);
  return i >= 0
    ? new Date(PRODUCT_CREATED_ANCHOR_MS + i * PRODUCT_CREATED_STEP_MS)
    : undefined;
}

// Separate pools for premium targets: the base pools/name array must stay
// untouched, otherwise the deterministic PRNG sampling for existing products
// would shift and the NOT EXISTS backfill would insert a second review set.
const PREMIUM_AUTHOR_NAMES = [
  "서지현", "김도영", "이하람", "박준영", "최서아", "정민규", "한예슬", "오지환",
  "윤소민", "임재현", "강수진", "송지안", "황민서", "조하늘", "배준서", "문소라",
  "양재민", "허윤아", "남기태", "권보람", "백지훈", "안세영", "유하진", "홍민아",
  "전상우", "고은채", "심재윤", "노아름", "하동현", "구예진", "성진우", "차수민",
  "표하은", "석지원", "명태호", "위아라", "국지훈", "제소연", "탁하늘", "피도윤",
  "손예림", "곽민준", "엄지수", "추성민", "변하윤", "설도영", "마세린", "길현우",
  "연지호", "봉수아", "감태윤", "옥서진", "빈하율", "선우진", "동예은",
];

const PREMIUM_REVIEW_POOL: { rating: number; comment: string }[] = [
  { rating: 5, comment: "소재가 정말 고급스러워요. 백화점 명품관에서 보던 퀄리티인데 가격은 훨씬 합리적입니다. 처음 만져봤을 때 이 가격이 맞나 싶을 정도였고, 실제로 입어보니 라인 떨어지는 것부터 다르더라고요. 요즘 제일 아끼는 옷입니다." },
  { rating: 5, comment: "원단 촉감이 차원이 달라요. 입는 순간 좋은 옷이라는 게 느껴집니다." },
  { rating: 5, comment: "여름에 입기 딱 좋아요. 통기성이 좋아서 한여름 출근길에도 쾌적하고, 에어컨 바람 아래에서도 춥지 않아서 하루 종일 편하게 입을 수 있습니다." },
  { rating: 5, comment: "핏이 정말 우아하게 떨어져요. 몸매가 좋아 보인다는 말을 여러 번 들었어요. 어깨 라인이랑 허리 라인이 자연스럽게 잡혀서 따로 수선할 필요도 없었습니다." },
  { rating: 5, comment: "마감 하나하나가 꼼꼼해요. 안감 처리까지 완벽해서 감동했습니다." },
  { rating: 5, comment: "휴가지에서 입으려고 샀는데 사진마다 인생샷 건졌어요. 바람에 살랑거리는 느낌이 사진에 그대로 담겨서 남편이 계속 찍어줬을 정도예요. 다음 여행에도 무조건 챙겨갈 옷입니다." },
  { rating: 5, comment: "고민하다 큰맘 먹고 샀는데 후회 없어요. 소장 가치 충분합니다." },
  { rating: 5, comment: "디테일이 남달라요. 단추 하나까지 고급스럽습니다." },
  { rating: 5, comment: "실물이 사진보다 열 배는 예뻐요. 광택과 색감이 정말 고급스럽습니다. 화면으로는 이 은은한 광이 다 안 담기는 것 같아요." },
  { rating: 5, comment: "특별한 자리에 입고 갔는데 어디 브랜드냐고 다들 물어봤어요. 명품인 줄 알았다고 하셔서 어깨가 으쓱했습니다. 링크 공유해달라는 분만 세 분이었어요." },
  { rating: 5, comment: "옷이 태가 나요. 입기만 해도 격이 달라지는 느낌입니다." },
  { rating: 5, comment: "바느질 상태가 정말 훌륭해요. 솔기며 밑단이며 꼼꼼히 뜯어봐도 흠잡을 데가 하나도 없습니다. 옷 좀 아는 친구가 보더니 이 가격이면 무조건 사라고 하더라고요." },
  { rating: 5, comment: "가볍고 시원한데 고급스러움은 그대로예요. 여름 필수템입니다." },
  { rating: 5, comment: "결혼 전 상견례 때 입었는데 정말 잘 산 것 같아요. 단정하면서도 세련돼 보여서 어른들께 좋은 인상을 드린 것 같습니다." },
  { rating: 5, comment: "명품 부럽지 않은 퀄리티예요. 지인들에게 계속 추천하고 있습니다." },
  { rating: 5, comment: "색감이 정말 우아해요. 화면보다 실물이 훨씬 고급스럽습니다." },
  { rating: 5, comment: "출장이 잦은 직업이라 옷 관리가 늘 고민인데, 이 옷은 캐리어에 넣었다 꺼내도 구김이 심하지 않아서 정말 애용하고 있어요. 호텔에서 하룻밤 걸어두면 웬만한 구김은 다 펴집니다. 출장룩으로 강력 추천해요." },
  { rating: 5, comment: "선물로 드렸는데 너무 좋아하셔서 저도 하나 더 샀습니다." },
  { rating: 5, comment: "라인이 정말 예쁘게 떨어져요. 디자이너 감각이 느껴지는 옷입니다." },
  { rating: 5, comment: "몇 번을 입고 세탁해도 형태가 처음 그대로예요. 좋은 소재는 확실히 다르네요. 싸구려 옷 여러 벌 사는 것보다 이런 옷 한 벌이 낫다는 걸 배웠습니다." },
  { rating: 5, comment: "해외여행 때 입으려고 샀는데 현지에서도 칭찬 많이 받았어요." },
  { rating: 5, comment: "옷장에서 제일 아끼는 옷이 됐어요. 특별한 날마다 찾게 됩니다. 입을 때마다 기분이 좋아지는 옷은 오랜만이에요." },
  { rating: 5, comment: "촉감이 부드러워서 하루 종일 입어도 편안해요. 고급 소재의 힘입니다." },
  { rating: 5, comment: "재질, 핏, 마감 뭐 하나 빠지는 게 없어요. 완벽한 쇼핑이었습니다. 리뷰 잘 안 쓰는데 이건 써야 할 것 같아서 남깁니다." },
  { rating: 5, comment: "여름 휴가룩으로 최고예요. 시원하면서도 격식 있어 보입니다." },
  { rating: 5, comment: "입어보면 가격이 이해되는 옷이에요. 소재부터 다릅니다." },
  { rating: 5, comment: "은은한 광택이 정말 고급스러워요. 낮에는 차분해 보이고 조명 아래에서는 살짝 광이 돌아서 저녁 모임에도 잘 어울립니다. 하나로 두 가지 분위기를 낼 수 있어요." },
  { rating: 5, comment: "체형 커버가 잘 돼요. 편하면서도 정돈돼 보이는 실루엣입니다." },
  { rating: 5, comment: "매년 여름마다 꺼내 입을 것 같아요. 유행 타지 않는 클래식한 디자인이라 몇 년을 입어도 촌스러워질 걱정이 없습니다. 오래 두고 입을 옷을 찾으신다면 이만한 게 없어요." },
  { rating: 5, comment: "포장부터 고급스러웠어요. 더스트백까지 챙겨주셔서 감동했습니다." },
  { rating: 4, comment: "소재와 핏 모두 만족스러워요. 가격이 조금 있지만 그만한 값을 합니다." },
  { rating: 4, comment: "고급스러운 건 확실해요. 배송이 이틀 늦은 것만 아쉬웠습니다." },
  { rating: 4, comment: "퀄리티는 정말 훌륭해요. 다만 사이즈가 살짝 크게 나온 것 같습니다. 평소 M 입는데 어깨가 조금 남아서 고민하다가 그냥 입기로 했어요. 정사이즈 딱 맞게 입고 싶으신 분들은 한 치수 아래도 고려해보세요." },
  { rating: 4, comment: "실물 색감이 화면과 조금 달라요. 그래도 실물이 더 고급스러워서 만족합니다." },
  { rating: 4, comment: "여름에 시원하게 입기 좋아요. 관리가 살짝 까다로운 건 감안하세요." },
  { rating: 4, comment: "핏이 예쁘고 소재도 좋아요. 다만 세탁은 꼭 드라이클리닝 하셔야 합니다. 멋모르고 물세탁할 뻔했는데 케어라벨 꼭 확인하세요." },
  { rating: 4, comment: "가격대가 있지만 그만큼 오래 입을 수 있는 옷이에요. 만족합니다." },
  { rating: 4, comment: "디테일이 섬세하고 마감이 좋아요. 한 치수 작게 입어도 될 것 같아요." },
  { rating: 4, comment: "출퇴근룩으로 손색없어요. 아침에 입고 나가면 퇴근까지 단정함이 유지됩니다. 구김만 조금 신경 쓰면 완벽해요." },
  { rating: 4, comment: "전체적으로 훌륭해요. 부속 여분이 없는 점만 아쉽습니다." },
  { rating: 4, comment: "선물용으로 좋아요. 받는 분이 소재 좋다고 바로 알아보시더라고요. 포장도 선물하기 좋게 와서 따로 포장할 필요가 없었습니다." },
  { rating: 4, comment: "여행 가서 잘 입었어요. 가볍고 부피도 작아서 캐리어에 넣기 좋습니다." },
  { rating: 4, comment: "고급 소재답게 착용감이 좋아요. 재구매 의사 있습니다." },
  { rating: 4, comment: "클래식한 디자인이라 오래 입을 수 있을 것 같아요. 유행 안 타는 옷에 투자한다고 생각하면 충분히 값어치합니다." },
  { rating: 4, comment: "품질 좋고 핏도 예뻐요. 색상 옵션이 더 다양해지면 좋겠어요." },
  { rating: 4, comment: "손이 자주 가는 옷이에요. 여름 내내 잘 입을 것 같습니다." },
  { rating: 4, comment: "원단이 확실히 달라요. 세탁 후에도 촉감이 그대로라 놀랐습니다. 다른 색상도 나오면 또 구매하고 싶어요." },
  { rating: 4, comment: "격식 있는 자리에 입기 좋아요. 편안함까지 갖춰서 만족스럽습니다." },
  { rating: 4, comment: "질 좋은 여름 옷 찾기가 생각보다 힘든데 드디어 찾았어요. 시원한 옷은 싸 보이기 쉽고 고급스러운 옷은 덥기 마련인데 이 옷은 둘 다 잡았습니다. 추천해요." },
  { rating: 4, comment: "브랜드 제품 못지않은 완성도예요. 아는 사람만 아는 명품 느낌입니다." },
  { rating: 3, comment: "품질은 좋은데 가격을 생각하면 기대치가 높아져서인지 조금 아쉬워요. 나쁜 옷은 절대 아니지만 이 가격대라면 완벽하길 바라게 되잖아요. 소재는 확실히 좋으니 핏만 취향에 맞으면 만족하실 거예요." },
  { rating: 3, comment: "소재는 확실히 고급인데 제 체형에는 핏이 살짝 아쉽네요." },
  { rating: 3, comment: "예쁘긴 한데 관리가 까다로워요. 드라이클리닝 필수에 보관도 신경 써야 해서 편하게 막 입을 옷은 아닙니다. 특별한 날용으로 생각하시면 좋아요." },
  { rating: 3, comment: "나쁘지 않아요. 다만 이 가격대면 선택지가 많아서 고민은 해보세요." },
  { rating: 3, comment: "무난하게 잘 입고 있어요. 기대가 컸던 만큼 감동까지는 아니었습니다." },
];

// Dedicated pools for the "recent" review pass (2026-07-01 ~ 2026-07-20).
// Separate author names guarantee no (product, author, created_at) collision
// with the base/premium passes, keeping the backfill idempotent.
const RECENT_AUTHOR_NAMES = [
  "김하늘", "이서준", "박다현", "최윤아", "정재원", "한소이", "오태경", "윤채린",
  "임도하", "강예원", "송하람", "황지안", "조민서", "배아현", "문준혁", "양세아",
  "허도윤", "남주아", "권시현", "백하준", "안유나", "유강민", "홍세린", "전지후",
  "고나연", "심우진", "노시아", "하람결", "구서하", "성민아",
];

const RECENT_REVIEW_POOL: { rating: number; comment: string }[] = [
  { rating: 5, comment: "이번 여름 세일에 구매했는데 정말 만족스러워요. 배송도 빨랐고 포장 상태도 깔끔했습니다. 여름 내내 잘 쓸 것 같아요." },
  { rating: 5, comment: "재구매 고민 없이 바로 주문했어요. 역시 믿고 사는 곳입니다." },
  { rating: 5, comment: "휴가 가기 전에 급하게 주문했는데 이틀 만에 도착했어요. 품질도 기대 이상이라 아주 만족합니다." },
  { rating: 5, comment: "요즘 매일 쓰고 있어요. 진작 살 걸 그랬습니다." },
  { rating: 5, comment: "후기 보고 반신반의하며 샀는데 실물 받아보니 왜 평이 좋은지 알겠네요. 지인에게도 추천했습니다." },
  { rating: 5, comment: "선물로 구매했는데 받으신 분이 정말 좋아하셨어요. 포장도 선물용으로 손색없었습니다." },
  { rating: 5, comment: "여름에 딱 맞는 아이템이에요. 고민하는 분들께 추천합니다." },
  { rating: 4, comment: "전체적으로 만족해요. 무더위에 배송이 하루 늦어진 것만 빼면 흠잡을 데 없습니다." },
  { rating: 4, comment: "품질 대비 가격이 괜찮아요. 재구매 의사 있습니다." },
  { rating: 4, comment: "사진과 거의 동일하고 상태도 좋아요. 다만 여름 성수기라 그런지 배송 안내가 조금 늦었어요. 제품 자체는 만족합니다." },
  { rating: 4, comment: "실사용 일주일 차인데 만족스러워요. 세세한 부분까지 신경 쓴 게 느껴집니다." },
  { rating: 4, comment: "무난하게 잘 쓰고 있어요. 기대했던 만큼은 해줍니다." },
  { rating: 3, comment: "쓸만해요. 아주 뛰어나지도 나쁘지도 않은 딱 가격만큼의 제품입니다. 급하게 필요하신 분들께는 괜찮은 선택일 것 같아요." },
  { rating: 3, comment: "보통이에요. 배송은 빨랐는데 제품은 큰 감동까진 아니었습니다." },
];

// Recent review window: 2026-07-01 00:00 UTC + 0..19 days → Jul 1..Jul 20.
const RECENT_REVIEW_START_MS = Date.UTC(2026, 6, 1);
const RECENT_REVIEW_RANGE_DAYS = 20;

const REVIEW_AUTHOR_NAMES = [
  "김소연", "이준호", "박서윤", "최민재", "정하은", "강도윤", "윤지우", "임서연",
  "한지민", "오세훈", "신유나", "송민석", "황예린", "조은우", "배수아", "문지호",
  "양하린", "허준서", "남소율", "권태윤", "백서현", "안도현", "유채원", "홍시우",
  "전예나", "고건우", "심다은", "노주원", "하윤서", "구민찬", "성아린", "차은호",
  "표지안", "석하람", "명주하", "위서준", "국세아", "제이든", "탁윤호", "피현서",
];

const GENERIC_REVIEW_POOL: { rating: number; comment: string }[] = [
  { rating: 5, comment: "배송도 빠르고 포장도 꼼꼼했어요. 주문 다음 날 바로 도착해서 놀랐고, 뽁뽁이로 겹겹이 싸여 있어서 제품 상태도 아주 좋았습니다. 판매자분이 신경 쓰신 게 느껴지는 포장이었어요." },
  { rating: 5, comment: "기대 이상이에요. 주변에도 추천했습니다." },
  { rating: 5, comment: "사진이랑 똑같아요. 믿고 구매하셔도 됩니다." },
  { rating: 5, comment: "선물용으로 샀는데 받으신 분이 정말 좋아하셨어요. 어디서 샀냐고 물어보셔서 링크까지 보내드렸습니다. 선물 고민되시는 분들께 추천해요." },
  { rating: 5, comment: "재구매입니다. 처음 써보고 만족해서 또 샀어요." },
  { rating: 5, comment: "품질 대비 가격이 정말 착해요. 사기 전에 비슷한 제품들 가격 비교를 꽤 했는데 이만한 게 없었습니다. 강력 추천합니다." },
  { rating: 5, comment: "고민 많이 했는데 사길 잘했어요. 대만족입니다." },
  { rating: 5, comment: "마감이 깔끔하고 디테일이 좋아요. 구석구석 살펴봐도 허술한 부분이 없어서 오래 쓸 수 있을 것 같습니다." },
  { rating: 5, comment: "세 번째 구매예요. 늘 한결같은 품질이라 믿고 삽니다. 처음엔 반신반의로 샀는데 이제는 지인들 선물까지 여기서 해결하고 있어요." },
  { rating: 5, comment: "리뷰 보고 샀는데 후기가 괜히 좋은 게 아니었네요." },
  { rating: 4, comment: "전반적으로 만족합니다. 배송이 하루 늦은 것만 빼면 좋아요." },
  { rating: 4, comment: "가성비 좋아요. 이 가격에 이 정도 품질이면 충분하고도 남습니다. 비싼 제품이랑 비교해도 크게 밀리지 않는 것 같아요." },
  { rating: 4, comment: "품질은 좋은데 포장이 조금 아쉬웠어요. 제품 자체는 만족합니다." },
  { rating: 4, comment: "실물이 사진보다 조금 다르긴 한데 전체적으로 만족스러워요. 색감이 화면보다 살짝 진한 편이니 참고하세요." },
  { rating: 4, comment: "무난하게 잘 쓰고 있어요. 재구매 의사 있습니다." },
  { rating: 4, comment: "생각보다 괜찮네요. 지인 추천으로 샀는데 만족합니다." },
  { rating: 4, comment: "배송이 빨라서 좋았어요. 급하게 필요했는데 이틀 만에 와서 살았습니다. 품질도 준수해요." },
  { rating: 4, comment: "딱 설명대로예요. 과장 없이 정직한 제품입니다." },
  { rating: 3, comment: "쓸만해요. 특별히 좋지도 나쁘지도 않은 평범한 제품입니다. 가격만큼의 역할은 하니까 큰 기대 없이 사시면 무난할 거예요." },
  { rating: 3, comment: "가격 생각하면 나쁘지 않아요. 큰 기대는 안 하는 게 좋아요." },
  { rating: 3, comment: "보통이에요. 급하게 필요해서 샀는데 그럭저럭 만족합니다." },
];

const CATEGORY_REVIEW_POOL: Record<string, { rating: number; comment: string }[]> = {
  "식품/건강": [
    { rating: 5, comment: "맛이 깔끔하고 먹기 편해요. 아침마다 챙겨 먹은 지 한 달쯤 됐는데 습관 들이기 좋은 제품입니다. 계속 꾸준히 먹으려고요." },
    { rating: 5, comment: "매일 챙겨 먹기 부담 없어서 좋아요. 효과도 조금씩 느껴집니다." },
    { rating: 5, comment: "가족들이랑 같이 먹으려고 추가 주문했어요." },
    { rating: 4, comment: "맛은 좋은데 양이 조금 아쉬워요. 하루 권장량 먹다 보면 금방 없어지더라고요. 그래도 품질이 좋아서 재구매 예정입니다." },
    { rating: 4, comment: "휴대하기 편해서 회사에서도 챙겨 먹기 좋아요." },
    { rating: 5, comment: "유통기한도 넉넉하고 포장 상태 완벽했습니다." },
    { rating: 4, comment: "향이 은은하고 부담스럽지 않아요. 매일 먹기 좋습니다." },
    { rating: 3, comment: "맛은 무난한데 아직 효과는 잘 모르겠어요. 이런 건 원래 꾸준히 먹어야 한다니까 한 통은 다 먹어보고 판단하려고요." },
    { rating: 5, comment: "부모님 드리려고 샀는데 맛있다고 하셔서 또 주문했어요." },
  ],
  "육아": [
    { rating: 5, comment: "아이가 잘 받아들여서 다행이에요. 까다로운 편이라 걱정했는데 첫날부터 거부감 없이 잘 적응했습니다. 엄마들 사이에서 입소문 난 이유가 있네요." },
    { rating: 5, comment: "아기한테 쓰는 거라 꼼꼼히 알아보고 샀는데 믿을 만해요." },
    { rating: 5, comment: "둘째 때도 쓰려고 하나 더 구매했습니다." },
    { rating: 4, comment: "아이가 좋아해요. 가격이 조금만 더 저렴하면 좋겠어요." },
    { rating: 5, comment: "선물 받고 너무 좋아서 저도 하나 더 샀어요. 처음엔 이런 게 왜 필요하나 싶었는데 써보니 없으면 안 되는 육아 필수템입니다." },
    { rating: 4, comment: "품질이 안심되는 제품이에요. 성분이랑 인증 다 확인하고 샀는데 믿고 쓸 수 있어서 조리원 동기들한테도 추천했어요." },
    { rating: 5, comment: "아기 피부에 자극 없이 잘 쓰고 있어요. 순한 제품 찾으신다면 추천해요." },
    { rating: 3, comment: "무난해요. 아이마다 다를 수 있으니 참고하세요." },
    { rating: 5, comment: "출산 선물로 최고예요. 실용적이라 받는 분마다 좋아하세요." },
  ],
  "운동/헬스": [
    { rating: 5, comment: "홈트 시작하면서 샀는데 운동할 맛 나요. 퇴근하고 유튜브 틀어놓고 매일 쓰고 있습니다. 장비가 좋으니까 확실히 운동을 미루지 않게 되네요." },
    { rating: 5, comment: "내구성이 좋아서 험하게 써도 끄떡없어요." },
    { rating: 4, comment: "초보자가 쓰기 딱 좋아요. 설명서도 친절합니다." },
    { rating: 5, comment: "운동 자극이 확실히 달라요. 진작 살 걸 그랬습니다." },
    { rating: 4, comment: "부피가 크지 않아서 원룸에서도 부담 없이 쓸 수 있어요. 쓰고 나서 침대 밑에 쏙 들어가는 사이즈라 보관 걱정도 없습니다." },
    { rating: 5, comment: "헬스장 안 가고 집에서 운동하기 딱이에요. 강추합니다." },
    { rating: 4, comment: "마감이 튼튼하고 그립감이 좋아요. 운동할 때 안정적입니다." },
    { rating: 3, comment: "무난한 제품이에요. 홈트 입문용으로는 충분한데 고급 장비 기대하시면 아쉬울 수 있어요. 가격 생각하면 적당한 수준입니다." },
    { rating: 5, comment: "매일 30분씩 쓰고 있는데 운동 습관 만드는 데 큰 도움이 됐어요." },
  ],
  "의류": [
    { rating: 5, comment: "핏이 정말 예뻐요. 색깔도 화면과 거의 똑같습니다. 모델 착용샷 보고 반신반의했는데 제가 입어도 그 느낌이 나서 놀랐어요." },
    { rating: 5, comment: "원단이 탄탄하고 마감이 깔끔해요. 이 가격에 이 퀄리티 놀랍습니다." },
    { rating: 4, comment: "사이즈 정사이즈예요. 평소 입는 사이즈로 주문하시면 됩니다." },
    { rating: 5, comment: "매일 손이 가는 옷이에요. 옷장에 옷은 많은데 결국 이것만 입게 되네요. 색상별로 하나씩 더 사고 싶어요." },
    { rating: 4, comment: "세탁 후에도 형태가 잘 유지돼요. 몇 번을 돌려도 목 늘어남이나 보풀이 없어서 관리하기 편한 옷입니다." },
    { rating: 5, comment: "데일리로 입기 딱 좋아요. 어디에나 잘 어울립니다." },
    { rating: 4, comment: "촉감이 부드럽고 착용감이 편해요. 하루 종일 입어도 불편함이 없어요." },
    { rating: 3, comment: "디자인은 마음에 드는데 원단이 생각보다 얇아요. 한여름용이라고 생각하면 괜찮은데 간절기까지 입기엔 무리일 것 같습니다." },
    { rating: 5, comment: "친구가 어디서 샀냐고 물어봐서 링크 공유했어요. 만족스러운 쇼핑!" },
  ],
  "인테리어": [
    { rating: 5, comment: "집 분위기가 확 달라졌어요. 이거 하나 놨을 뿐인데 거실이 카페처럼 변했습니다. 손님들이 다 어디서 샀냐고 물어봐요." },
    { rating: 5, comment: "사진보다 실물이 더 예뻐요. 배치하자마자 만족했습니다." },
    { rating: 4, comment: "퀄리티 대비 가격이 합리적이에요. 인테리어 소품으로 추천합니다." },
    { rating: 5, comment: "선물용으로도 좋을 것 같아요. 포장도 고급스럽습니다." },
    { rating: 4, comment: "어떤 인테리어에도 잘 어울리는 무난하고 예쁜 디자인이에요. 저희 집은 우드톤인데 튀지 않고 자연스럽게 녹아들어서 만족합니다." },
    { rating: 5, comment: "집들이 선물로 샀다가 저도 하나 더 주문했어요." },
    { rating: 4, comment: "마감이 깔끔하고 조립도 간단했어요. 여자 혼자서도 10분이면 충분합니다. 설명서대로 하면 금방이에요." },
    { rating: 3, comment: "예쁘긴 한데 크기가 생각보다 작아요. 상세페이지 치수를 제가 제대로 안 본 탓이긴 하지만, 구매 전에 꼭 사이즈 확인하고 주문하세요." },
    { rating: 5, comment: "자취방 분위기 내기에 최고예요. 가성비 인테리어템입니다." },
  ],
};

// Deterministic PRNG (mulberry32) so every boot generates the exact same
// review set — this is what keeps the backfill idempotent and dev/prod data
// identical without storing hundreds of literals.
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export interface SeedReviewRow {
  productName: string;
  customerEmail: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

const SEED_CUSTOMER_EMAILS = [
  "customer@sellink.io",
  "customer2@sellink.io",
  "customer3@sellink.io",
];

// Fixed anchor date: review timestamps must be stable across boots, or the
// NOT EXISTS backfill guard would see "new" rows every restart.
const REVIEW_DATE_ANCHOR_MS = Date.UTC(2026, 6, 1);
const REVIEW_DATE_RANGE_DAYS = 180;

export function generateSeedReviews(): SeedReviewRow[] {
  const rows: SeedReviewRow[] = [];
  for (const target of SEED_REVIEW_TARGETS) {
    const rand = mulberry32(hashString(target.name));
    const premium = target.tier === "premium";
    const summer = target.tier === "summer";
    // Summer tier reuses the premium pools (clothing-toned, large enough for
    // up to 48 samples). Per-product PRNG streams are independent (seeded by
    // product name), so sharing pool arrays never shifts existing products.
    const count = premium
      ? 20 + Math.floor(rand() * 31) // 20..50
      : summer
        ? 20 + Math.floor(rand() * 29) // 20..48
        : 10 + Math.floor(rand() * 21); // 10..30
    const pool =
      premium || summer
        ? PREMIUM_REVIEW_POOL
        : [...(CATEGORY_REVIEW_POOL[target.category] ?? []), ...GENERIC_REVIEW_POOL];
    const authorNames = premium || summer ? PREMIUM_AUTHOR_NAMES : REVIEW_AUTHOR_NAMES;
    // Sample comments and author names without replacement so every
    // (product, author, comment) row is unique.
    const poolIdx = pool.map((_, i) => i);
    const nameIdx = authorNames.map((_, i) => i);
    for (let n = 0; n < count && poolIdx.length > 0 && nameIdx.length > 0; n++) {
      const pi = poolIdx.splice(Math.floor(rand() * poolIdx.length), 1)[0]!;
      const ni = nameIdx.splice(Math.floor(rand() * nameIdx.length), 1)[0]!;
      const entry = pool[pi]!;
      const dayOffset = Math.floor(rand() * REVIEW_DATE_RANGE_DAYS);
      const secondOffset = Math.floor(rand() * 86400);
      const createdAt = new Date(
        REVIEW_DATE_ANCHOR_MS - dayOffset * 86400000 + secondOffset * 1000,
      ).toISOString();
      rows.push({
        productName: target.name,
        customerEmail:
          SEED_CUSTOMER_EMAILS[n % SEED_CUSTOMER_EMAILS.length]!,
        authorName: authorNames[ni]!,
        rating: entry.rating,
        comment: entry.comment,
        createdAt,
      });
    }
    // Second pass: 5..10 recent reviews (2026-07-01 ~ 2026-07-20) for every
    // product. Separate PRNG stream + separate pools, so this never disturbs
    // the base pass sampling above.
    const recentRand = mulberry32(hashString("recent|" + target.name));
    const recentCount = 5 + Math.floor(recentRand() * 6); // 5..10
    const recentPoolIdx = RECENT_REVIEW_POOL.map((_, i) => i);
    const recentNameIdx = RECENT_AUTHOR_NAMES.map((_, i) => i);
    for (
      let n = 0;
      n < recentCount && recentPoolIdx.length > 0 && recentNameIdx.length > 0;
      n++
    ) {
      const pi = recentPoolIdx.splice(
        Math.floor(recentRand() * recentPoolIdx.length),
        1,
      )[0]!;
      const ni = recentNameIdx.splice(
        Math.floor(recentRand() * recentNameIdx.length),
        1,
      )[0]!;
      const entry = RECENT_REVIEW_POOL[pi]!;
      const dayOffset = Math.floor(recentRand() * RECENT_REVIEW_RANGE_DAYS);
      const secondOffset = Math.floor(recentRand() * 86400);
      const createdAt = new Date(
        RECENT_REVIEW_START_MS + dayOffset * 86400000 + secondOffset * 1000,
      ).toISOString();
      rows.push({
        productName: target.name,
        customerEmail: SEED_CUSTOMER_EMAILS[n % SEED_CUSTOMER_EMAILS.length]!,
        authorName: RECENT_AUTHOR_NAMES[ni]!,
        rating: entry.rating,
        comment: entry.comment,
        createdAt,
      });
    }
  }
  return rows;
}

const SEED_CREATOR_NAMES = [
  "김아린 ARINKIM",
  "연두네 greeny",
  "다솔맘 홈트레이닝",
  "토르로그 Thorlog",
  "패션마케터 가영",
  "샐럽요리 selfloveyori",
];

export interface SeedCounts {
  users: number;
  creators: number;
  products: number;
  deals: number;
}

type SeedMode = "full" | "additive";

async function insertUsersForMode(
  tx: SeedTx,
  values: (typeof usersTable.$inferInsert)[],
  mode: SeedMode,
): Promise<(typeof usersTable.$inferSelect)[]> {
  if (mode === "additive") {
    const existing = await tx.select({ email: usersTable.email }).from(usersTable);
    const have = new Set(existing.map((u) => u.email));
    const missing = values.filter((v) => !have.has(v.email));
    if (missing.length > 0) {
      await tx.insert(usersTable).values(missing);
    }
    return tx.select().from(usersTable);
  }
  return tx.insert(usersTable).values(values).returning();
}

async function insertCreatorsForMode(
  tx: SeedTx,
  values: (typeof creatorsTable.$inferInsert)[],
  mode: SeedMode,
): Promise<(typeof creatorsTable.$inferSelect)[]> {
  if (mode === "additive") {
    const existing = await tx
      .select({ name: creatorsTable.channelName })
      .from(creatorsTable);
    const have = new Set(existing.map((c) => c.name));
    const missing = values.filter((v) => !have.has(v.channelName));
    if (missing.length > 0) {
      await tx.insert(creatorsTable).values(missing);
    }
    return tx.select().from(creatorsTable);
  }
  return tx.insert(creatorsTable).values(values).returning();
}

async function insertProductsForMode(
  tx: SeedTx,
  values: (typeof productsTable.$inferInsert)[],
  mode: SeedMode,
): Promise<(typeof productsTable.$inferSelect)[]> {
  if (mode === "additive") {
    const existing = await tx
      .select({ name: productsTable.name })
      .from(productsTable);
    const have = new Set(existing.map((p) => p.name));
    const missing = values.filter((v) => !have.has(v.name));
    if (missing.length > 0) {
      await tx.insert(productsTable).values(missing);
    }
    return tx.select().from(productsTable);
  }
  return tx.insert(productsTable).values(values).returning();
}

export async function runSeedInserts(
  tx: SeedTx,
  passwordHash: string,
  mode: SeedMode = "full",
): Promise<SeedCounts> {
  const userValues: (typeof usersTable.$inferInsert)[] = [
      { name: "Sellink Admin", email: "admin@sellink.io", passwordHash, role: "admin", status: "active" },
      { name: "김민준", email: "linker@sellink.io", passwordHash, role: "linker", status: "active" },
      { name: "이서연", email: "linker2@sellink.io", passwordHash, role: "linker", status: "active" },
      { name: "박지훈", email: "linker3@sellink.io", passwordHash, role: "linker", status: "pending" },
      { name: "한소희", email: "creator@sellink.io", passwordHash, role: "creator", status: "active" },
      { name: "최유나", email: "creator2@sellink.io", passwordHash, role: "creator", status: "active" },
      { name: "강태양", email: "creator3@sellink.io", passwordHash, role: "creator", status: "active" },
      { name: "윤서진", email: "creator4@sellink.io", passwordHash, role: "creator", status: "pending" },
      { name: "Glowfit", email: "brand@sellink.io", passwordHash, role: "brand", status: "active" },
      { name: "Mom&Care", email: "brand2@sellink.io", passwordHash, role: "brand", status: "active" },
      { name: "HomeFit", email: "brand3@sellink.io", passwordHash, role: "brand", status: "active" },
      { name: "PetDaily", email: "brand4@sellink.io", passwordHash, role: "brand", status: "pending" },
      { name: "DailyMode", email: "brand5@sellink.io", passwordHash, role: "brand", status: "active" },
      { name: "Decohaus", email: "brand6@sellink.io", passwordHash, role: "brand", status: "active" },
      { name: "김소연", email: "customer@sellink.io", passwordHash, role: "customer", status: "active" },
      { name: "이준호", email: "customer2@sellink.io", passwordHash, role: "customer", status: "active" },
      { name: "박서윤", email: "customer3@sellink.io", passwordHash, role: "customer", status: "active" },
  ];
  const users = await insertUsersForMode(tx, userValues, mode);

  const byEmail = (email: string) => users.find((u) => u.email === email)!;
  const admin = byEmail("admin@sellink.io");
  const linker1 = byEmail("linker@sellink.io");
  const linker2 = byEmail("linker2@sellink.io");
  const creator1 = byEmail("creator@sellink.io");
  const creator2 = byEmail("creator2@sellink.io");
  const creator3 = byEmail("creator3@sellink.io");
  const creator4 = byEmail("creator4@sellink.io");
  const brand1 = byEmail("brand@sellink.io");
  const brand2 = byEmail("brand2@sellink.io");
  const brand3 = byEmail("brand3@sellink.io");
  const brand5 = byEmail("brand5@sellink.io");
  const brand6 = byEmail("brand6@sellink.io");
  const customer1 = byEmail("customer@sellink.io");
  const customer2 = byEmail("customer2@sellink.io");
  const customer3 = byEmail("customer3@sellink.io");

  const creatorValues: (typeof creatorsTable.$inferInsert)[] = [
      { userId: creator1.id, channelName: "김아린 ARINKIM", platform: "youtube", profileUrl: "https://www.youtube.com/@_ARINKIM", avatarUrl: "/shop/creators/arinkim.jpg", followers: 70800, category: "뷰티", linkerId: linker1.id, totalCampaigns: 8, totalRevenue: "1200000" },
      { userId: creator2.id, channelName: "연두네 greeny", platform: "youtube", profileUrl: "https://www.youtube.com/@greeny0314", avatarUrl: "/shop/creators/greeny.jpg", followers: 63700, category: "육아", linkerId: linker1.id, totalCampaigns: 6, totalRevenue: "900000" },
      { userId: creator3.id, channelName: "다솔맘 홈트레이닝", platform: "youtube", profileUrl: "https://www.youtube.com/@dasolmomhomefit", avatarUrl: "/shop/creators/dasolmom.jpg", followers: 66800, category: "운동/헬스", linkerId: linker1.id, totalCampaigns: 9, totalRevenue: "1500000" },
      { userId: creator4.id, channelName: "토르로그 Thorlog", platform: "youtube", profileUrl: "https://www.youtube.com/@Thorlog", avatarUrl: "/shop/creators/thorlog.jpg", followers: 26300, category: "반려동물", linkerId: linker2.id, totalCampaigns: 4, totalRevenue: "600000" },
      { userId: creator1.id, channelName: "패션마케터 가영", platform: "youtube", profileUrl: "https://www.youtube.com/@gy_leveje", avatarUrl: "/shop/creators/gayoung.jpg", followers: 28600, category: "패션", linkerId: linker2.id, totalCampaigns: 5, totalRevenue: "750000" },
      { userId: creator2.id, channelName: "샐럽요리 selfloveyori", platform: "youtube", profileUrl: "https://www.youtube.com/@selfloveyori", avatarUrl: "/shop/creators/selflove.jpg", followers: 9800, category: "식품/건강", linkerId: linker1.id, totalCampaigns: 3, totalRevenue: "400000" },
  ];
  const creators = await insertCreatorsForMode(tx, creatorValues, mode);

  const productValues: (typeof productsTable.$inferInsert)[] = [
      { brandId: brand1.id, name: "글로우핏 콜라겐 젤리", imageUrl: "/shop/products/collagen-jelly.png", category: "식품/건강", price: "28000", commissionRate: "15", description: "피부 탄력과 보습을 위한 저분자 콜라겐 1,000mg을 담은 스틱형 젤리입니다. 비타민C를 함께 배합해 흡수를 도왔으며, 새콤달콤한 자몽맛으로 물 없이 간편하게 섭취할 수 있습니다. 하루 한 포로 데일리 이너뷰티를 챙겨보세요.", targetCustomer: "피부 탄력 관리에 관심 있는 20-50대", sellingPoints: ["저분자 콜라겐 1,000mg", "비타민C 함유", "휴대 간편한 스틱형", "새콤달콤 자몽맛"], caution: "1일 권장 섭취량을 지켜 드세요. 임산부 또는 특정 질환이 있는 경우 전문가와 상담 후 섭취하시기 바랍니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand2.id, name: "맘케어 유아 영양제 세트", imageUrl: "/shop/products/kids-vitamins.png", category: "육아", price: "45000", commissionRate: "12", description: "성장기 아이에게 필요한 핵심 영양소를 한 번에 챙기는 종합 세트입니다. 두뇌 발달을 돕는 DHA, 면역에 도움을 주는 아연, 뼈 건강을 위한 비타민D를 균형 있게 담았습니다. 아이들이 좋아하는 맛으로 거부감 없이 섭취할 수 있습니다.", targetCustomer: "1-5세 유아를 둔 부모", sellingPoints: ["DHA·아연·비타민D", "성장기 맞춤 배합", "아이가 좋아하는 맛", "3종 종합 세트"], caution: "권장 섭취량을 초과하지 마세요. 알레르기 체질이거나 약을 복용 중인 경우 섭취 전 전문가와 상담하세요.", stockStatus: "in_stock", status: "pending" },
      { brandId: brand3.id, name: "홈핏 접이식 요가매트", imageUrl: "/shop/products/yoga-mat.png", category: "운동/헬스", price: "39000", commissionRate: "18", description: "휴대성과 쿠셔닝을 모두 갖춘 프리미엄 접이식 요가매트입니다. 친환경 TPE 소재에 6mm 두께로 무릎과 관절을 편안하게 보호하며, 양면 미끄럼 방지 처리로 안정적인 자세를 잡아줍니다. 접어서 가방에 넣어 어디서든 홈트와 요가를 즐기세요.", targetCustomer: "홈트와 요가를 즐기는 20-50대", sellingPoints: ["친환경 TPE 소재", "6mm 쿠셔닝", "양면 미끄럼 방지", "접이식 휴대 설계"], caution: "최초 개봉 시 특유의 냄새가 날 수 있으며 통풍이 잘 되는 곳에 두면 사라집니다. 날카로운 물체에 닿지 않도록 주의하세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand3.id, name: "홈핏 저항 밴드 세트", imageUrl: "/shop/products/resistance-bands.png", category: "운동/헬스", price: "25000", commissionRate: "20", description: "초보자부터 전문가까지 사용할 수 있는 5단계 강도의 저항 밴드 세트입니다. 친환경 천연고무 소재로 탄성과 내구성이 뛰어나며, 상·하체는 물론 전신 근력 운동에 활용할 수 있습니다. 전용 파우치가 포함되어 보관과 휴대가 편리합니다.", targetCustomer: "홈트 초보자부터 전문가까지", sellingPoints: ["5단계 강도 구성", "친환경 천연고무", "전신 운동 활용", "전용 파우치 포함"], caution: "운동 전 밴드의 손상 여부를 확인하고 과도하게 늘리지 마세요. 얼굴 방향으로 당기지 않도록 주의하세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand1.id, name: "글로우핏 다이어트 티", imageUrl: "/shop/products/diet-tea.png", category: "식품/건강", price: "22000", commissionRate: "14", description: "식이 관리를 돕는 천연 허브 블렌딩 티입니다. 카페인을 첨가하지 않아 자기 전에도 부담 없이 즐길 수 있으며, 깔끔하고 은은한 풍미로 데일리 티로 마시기 좋습니다. 따뜻하게 또는 차갑게 우려 취향껏 즐기세요.", targetCustomer: "건강한 식이 관리에 관심 있는 분", sellingPoints: ["천연 허브 블렌딩", "카페인 무첨가", "은은한 풍미", "온·냉 모두 가능"], caution: "본 제품은 의약품이 아니며 균형 잡힌 식단·운동과 병행할 때 도움이 됩니다. 특정 허브에 알레르기가 있는 경우 성분을 확인 후 드세요.", stockStatus: "low_stock", status: "active" },
      { brandId: brand2.id, name: "맘케어 순면 포대기", imageUrl: "/shop/products/baby-wrap.png", category: "육아", price: "35000", commissionRate: "10", description: "신생아의 연약한 피부를 위한 100% 순면 포대기입니다. 피부 자극을 최소화한 저자극 원단으로 사계절 사용이 가능하며, 통기성이 좋아 땀이 많은 아기도 보송하게 감싸줍니다. 세탁 후에도 형태가 잘 유지됩니다.", targetCustomer: "신생아를 둔 부모", sellingPoints: ["100% 순면", "피부 저자극 원단", "사계절 사용", "우수한 통기성"], caution: "첫 사용 전 한 번 세탁 후 사용하세요. 표백제 사용을 피하고 직사광선에서 건조하면 변형될 수 있습니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand3.id, name: "홈핏 스마트 줄넘기", imageUrl: "/shop/products/smart-jumprope.png", category: "운동/헬스", price: "48000", commissionRate: "16", description: "운동량을 자동으로 기록하는 스마트 줄넘기입니다. 횟수와 소모 칼로리, 운동 시간을 LCD 화면에 실시간으로 표시하며, USB 충전식으로 건전지 교체가 필요 없습니다. 무선 모드를 지원해 좁은 실내에서도 층간소음 걱정 없이 운동할 수 있습니다.", targetCustomer: "실내 유산소 운동을 찾는 전 연령대", sellingPoints: ["횟수·칼로리 자동 기록", "LCD 실시간 표시", "USB 충전식", "무선 모드 지원"], caution: "충전 중에는 사용하지 마세요. 물에 직접 닿지 않도록 하고 사용 후 마른 천으로 닦아 보관하세요.", stockStatus: "in_stock", status: "pending" },
      { brandId: brand5.id, name: "데일리모드 오버핏 후드 스웨트셔츠", imageUrl: "/shop/products/hoodie-sweatshirt.png", category: "의류", price: "49000", commissionRate: "17", description: "부드러운 기모 안감으로 포근하게 입는 오버핏 후드 스웨트셔츠입니다. 적당한 두께의 코튼 혼방 원단으로 사계절 활용도가 높으며, 떨어지는 핏과 넉넉한 품으로 편안한 데일리룩을 완성합니다. 군더더기 없는 디자인으로 누구나 부담 없이 매치할 수 있습니다.", targetCustomer: "편안한 데일리룩을 찾는 10-30대", sellingPoints: ["기모 안감", "코튼 혼방 원단", "오버핏 실루엣", "데일리 활용"], caution: "첫 세탁 시 단독으로 찬물 세탁을 권장합니다. 건조기 사용 시 수축될 수 있습니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 크루넥 니트 스웨터", imageUrl: "/shop/products/knit-sweater.png", category: "의류", price: "59000", commissionRate: "16", description: "부드러운 감촉과 탄탄한 짜임이 돋보이는 크루넥 니트 스웨터입니다. 보풀이 적은 고급 아크릴 혼방사로 형태 변형이 적고 관리가 편리하며, 베이직한 라운드넥 디자인으로 이너부터 단독 착용까지 다양하게 연출할 수 있습니다.", targetCustomer: "베이직한 니트를 찾는 20-40대", sellingPoints: ["보풀 적은 혼방사", "탄탄한 짜임", "형태 안정성", "데일리 베이직"], caution: "변형 방지를 위해 손세탁 또는 드라이클리닝을 권장합니다. 옷걸이 보관 시 늘어날 수 있어 접어서 보관하세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 와이드핏 데님 팬츠", imageUrl: "/shop/products/denim-pants.png", category: "의류", price: "54000", commissionRate: "15", description: "트렌디한 실루엣의 와이드핏 데님 팬츠입니다. 적당한 무게감의 데님 원단으로 자연스러운 주름과 핏을 살렸으며, 다리 라인을 편안하게 감싸 활동성이 뛰어납니다. 어떤 상의와도 잘 어울려 매일 손이 가는 기본 데님입니다.", targetCustomer: "와이드 데님을 즐기는 10-30대", sellingPoints: ["와이드핏 실루엣", "적당한 무게감", "뛰어난 활동성", "데일리 매치"], caution: "이염될 수 있으니 밝은 의류와 분리 세탁하세요. 뒤집어 세탁하면 색 빠짐을 줄일 수 있습니다.", stockStatus: "low_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 오버사이즈 린넨 셔츠", imageUrl: "/shop/products/linen-shirt.png", category: "의류", price: "45000", commissionRate: "16", description: "통기성이 우수한 린넨 혼방 소재의 오버사이즈 셔츠입니다. 여름철에도 시원하게 착용할 수 있으며, 자연스러운 구김이 멋스러운 분위기를 더합니다. 단독으로도, 가볍게 걸치는 아우터로도 활용도가 높은 여름 필수 아이템입니다.", targetCustomer: "여름 데일리룩을 찾는 20-40대", sellingPoints: ["우수한 통기성", "린넨 혼방 소재", "오버사이즈 핏", "다양한 연출"], caution: "린넨 특성상 구김이 생길 수 있습니다. 고온 다림질 시 변색될 수 있으니 중온으로 다려주세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 클래식 트렌치 코트", imageUrl: "/shop/products/trench-coat.png", category: "의류", price: "129000", commissionRate: "14", description: "시즌리스로 활용 가능한 클래식 트렌치 코트입니다. 탄탄한 코튼 개버딘 원단에 더블 브레스트 디자인과 허리 벨트로 세련된 실루엣을 완성합니다. 간절기 아우터로 제격이며, 캐주얼부터 포멀룩까지 폭넓게 매치할 수 있습니다.", targetCustomer: "클래식한 아우터를 찾는 20-50대", sellingPoints: ["코튼 개버딘 원단", "더블 브레스트", "허리 벨트 포함", "시즌리스 아이템"], caution: "오염 시 드라이클리닝을 권장합니다. 장기간 보관 시 통풍이 잘 되는 곳에 옷걸이에 걸어 보관하세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand6.id, name: "데코하우스 라탄 우드 무드등", imageUrl: "/shop/products/rattan-lamp.png", category: "인테리어", price: "38000", commissionRate: "16", description: "은은한 빛으로 공간 분위기를 살려주는 라탄 우드 무드등입니다. 천연 라탄과 원목을 결합해 따뜻한 질감을 더했으며, 부드러운 전구색 조명이 침실과 거실 어디에나 아늑한 무드를 연출합니다. USB 전원으로 간편하게 사용할 수 있습니다.", targetCustomer: "분위기 있는 조명을 찾는 1인 가구·신혼부부", sellingPoints: ["천연 라탄·원목 소재", "따뜻한 전구색 조명", "USB 전원 사용", "공간 무드 연출"], caution: "물기가 있는 곳에서 사용하지 마세요. 전구 교체 시 전원을 분리한 후 진행하세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand6.id, name: "데코하우스 세라믹 플라워 베이스", imageUrl: "/shop/products/ceramic-vase.png", category: "인테리어", price: "29000", commissionRate: "15", description: "매트한 질감이 고급스러운 세라믹 플라워 베이스입니다. 군더더기 없는 곡선 디자인으로 생화는 물론 드라이플라워와도 잘 어울리며, 단독으로 두어도 오브제 역할을 톡톡히 합니다. 어떤 인테리어에도 자연스럽게 녹아드는 베이직 컬러입니다.", targetCustomer: "홈 스타일링에 관심 있는 2030", sellingPoints: ["매트 세라믹 질감", "생화·드라이플라워 모두", "오브제 활용 가능", "베이직 컬러"], caution: "도자기 특성상 충격에 깨질 수 있으니 취급에 주의하세요. 급격한 온도 변화를 피해주세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand6.id, name: "데코하우스 코튼 니트 쿠션 커버", imageUrl: "/shop/products/knit-cushion.png", category: "인테리어", price: "22000", commissionRate: "14", description: "도톰한 짜임이 포근한 코튼 니트 쿠션 커버입니다. 부드러운 감촉의 면 혼방 소재로 사계절 사용이 가능하며, 차분한 베이지 톤이 소파와 침대를 한층 아늑하게 만들어줍니다. 지퍼형으로 커버만 분리해 세탁할 수 있습니다.", targetCustomer: "포근한 홈 무드를 원하는 분", sellingPoints: ["도톰한 니트 짜임", "면 혼방 소재", "지퍼형 분리 세탁", "차분한 베이지 톤"], caution: "쿠션 솜은 포함되지 않은 커버 단품입니다. 단독 찬물 세탁을 권장합니다.", stockStatus: "low_stock", status: "active" },
      { brandId: brand6.id, name: "데코하우스 우드 리드 디퓨저", imageUrl: "/shop/products/reed-diffuser.png", category: "인테리어", price: "26000", commissionRate: "15", description: "은은한 향이 오래 지속되는 우드 리드 디퓨저입니다. 라탄 스틱이 향을 천천히 발산해 과하지 않게 공간을 채우며, 깔끔한 글라스 보틀 디자인으로 어디에 두어도 인테리어 소품이 됩니다. 현관, 욕실, 거실에 두기 좋습니다.", targetCustomer: "은은한 룸 프래그런스를 찾는 분", sellingPoints: ["오래 지속되는 향", "라탄 스틱 포함", "깔끔한 글라스 보틀", "공간별 활용"], caution: "직사광선을 피해 보관하세요. 내용물이 피부나 눈에 닿지 않도록 주의하고, 도장면 위에 직접 올려두지 마세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand6.id, name: "데코하우스 미니멀 우드 벽시계", imageUrl: "/shop/products/wall-clock.png", category: "인테리어", price: "34000", commissionRate: "16", description: "깔끔한 원목 프레임의 미니멀 벽시계입니다. 군더더기 없는 화이트 문자판과 무소음 무브먼트로 조용한 공간에서도 부담이 없으며, 어떤 벽에 걸어도 잘 어울리는 시야가 넓은 디자인입니다. 거실, 침실, 주방 어디에나 무난하게 매치됩니다.", targetCustomer: "심플한 인테리어를 선호하는 분", sellingPoints: ["원목 프레임", "무소음 무브먼트", "넓은 시야 디자인", "공간 범용성"], caution: "건전지(AA 1개)는 포함되어 있지 않습니다. 습기가 많은 곳에는 설치를 피해주세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 프리미엄 실크 블라우스", imageUrl: "/shop/products/silk-blouse.png", category: "의류", price: "189000", commissionRate: "12", description: "100% 멀버리 실크로 제작한 프리미엄 블라우스입니다. 은은한 광택과 부드러운 드레이프가 우아한 실루엣을 완성하며, 자개 단추와 프렌치 심 마감으로 디테일까지 고급스럽습니다. 여름 오피스룩부터 특별한 자리까지 폭넓게 활용할 수 있습니다.", targetCustomer: "고급 여름 오피스룩을 찾는 20-40대 여성", sellingPoints: ["멀버리 실크 100%", "자개 단추 디테일", "프렌치 심 마감", "우아한 드레이프"], caution: "실크 소재 특성상 드라이클리닝을 권장합니다. 직사광선에 장시간 노출 시 변색될 수 있습니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 이탤리언 린넨 수트 자켓", imageUrl: "/shop/products/linen-suit-jacket.png", category: "의류", price: "459000", commissionRate: "10", description: "이탈리아산 프리미엄 린넨 원단으로 제작한 여름 수트 자켓입니다. 가볍고 통기성이 뛰어나 한여름에도 쾌적하며, 혼 버튼과 핸드 스티치 라펠로 클래식 테일러링의 품격을 담았습니다. 비즈니스 캐주얼부터 여름 결혼식 하객룩까지 완벽합니다.", targetCustomer: "품격 있는 여름 수트를 찾는 30-50대", sellingPoints: ["이탈리아산 린넨", "혼 버튼", "핸드 스티치 라펠", "싱글 브레스트 클래식 핏"], caution: "린넨 특성상 자연스러운 구김이 생길 수 있습니다. 드라이클리닝 전용입니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 실크 슬립 드레스", imageUrl: "/shop/products/silk-slip-dress.png", category: "의류", price: "329000", commissionRate: "12", description: "샴페인 컬러의 실크 샤르뫼즈 슬립 드레스입니다. 바이어스 컷으로 몸의 곡선을 따라 흐르듯 떨어지며, 섬세한 레이스 트임이 여성스러움을 더합니다. 여름 저녁 모임, 리조트, 특별한 기념일에 어울리는 럭셔리 아이템입니다.", targetCustomer: "특별한 자리를 위한 드레스를 찾는 20-40대 여성", sellingPoints: ["실크 샤르뫼즈", "바이어스 컷", "레이스 트임 디테일", "샴페인 컬러"], caution: "섬세한 소재로 착용 시 액세서리 걸림에 주의하세요. 드라이클리닝을 권장합니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 프렌치 린넨 와이드 슬랙스", imageUrl: "/shop/products/linen-slacks.png", category: "의류", price: "219000", commissionRate: "13", description: "프랑스 노르망디산 린넨으로 제작한 와이드 슬랙스입니다. 오트밀 컬러의 내추럴한 텍스처와 깔끔한 핀턱 라인이 세련된 무드를 연출하며, 사이드 어저스터로 벨트 없이도 깔끔한 허리 라인을 완성합니다.", targetCustomer: "고급 여름 하의를 찾는 20-40대", sellingPoints: ["노르망디산 린넨", "핀턱 와이드 핏", "사이드 어저스터", "내추럴 텍스처"], caution: "린넨 특성상 구김이 생길 수 있으며 중온 다림질을 권장합니다. 단독 세탁하세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 수피마 코튼 니트 폴로", imageUrl: "/shop/products/supima-polo.png", category: "의류", price: "159000", commissionRate: "14", description: "수피마 코튼 100%로 짜낸 파인 게이지 니트 폴로입니다. 실키한 광택과 부드러운 촉감이 일반 폴로와 차원이 다르며, 자개 단추와 립 카라로 클래식한 완성도를 높였습니다. 여름 비즈니스 캐주얼의 정석입니다.", targetCustomer: "고급 여름 캐주얼을 찾는 30-50대 남성", sellingPoints: ["수피마 코튼 100%", "파인 게이지 니트", "자개 단추", "실키한 광택"], caution: "니트 소재 특성상 손세탁 또는 세탁망 사용을 권장합니다. 건조기 사용을 피해주세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 홀리데이 맥시 원피스", imageUrl: "/shop/products/maxi-dress.png", category: "의류", price: "389000", commissionRate: "12", description: "테라코타 컬러의 홀리데이 맥시 원피스입니다. 바람에 흐르는 에어리한 비스코스 원단과 셔링, 러플 헴 디테일이 휴양지 무드를 완성합니다. 리조트 디너부터 선셋 비치까지, 여름 휴가의 모든 순간을 특별하게 만들어줍니다.", targetCustomer: "여름 휴양지 룩을 찾는 20-40대 여성", sellingPoints: ["에어리한 비스코스", "셔링 디테일", "러플 헴", "테라코타 컬러"], caution: "섬세한 원단으로 거친 표면에 걸리지 않도록 주의하세요. 손세탁을 권장합니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 시어서커 셋업 수트", imageUrl: "/shop/products/seersucker-suit.png", category: "의류", price: "690000", commissionRate: "10", description: "라이트 블루 스트라이프의 시어서커 셋업 수트입니다. 특유의 요철 조직이 피부에 닿는 면적을 줄여 한여름에도 시원하며, 자켓과 팬츠 셋업 구성으로 격식과 청량감을 동시에 잡았습니다. 여름 하객룩과 리조트 포멀룩의 완성입니다.", targetCustomer: "여름 포멀룩이 필요한 30-50대", sellingPoints: ["시어서커 원단", "자켓+팬츠 셋업", "시원한 착용감", "라이트 블루 스트라이프"], caution: "셋업 구성으로 상하의 함께 드라이클리닝 하시면 색상 차이를 막을 수 있습니다.", stockStatus: "low_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 캐시미어 블렌드 썸머 니트", imageUrl: "/shop/products/summer-cashmere-knit.png", category: "의류", price: "279000", commissionRate: "12", description: "여름용으로 얇게 짜낸 캐시미어 블렌드 니트입니다. 하이게이지 조직으로 가볍고 통기성이 좋아 냉방이 강한 실내나 여름밤 겉옷으로 완벽하며, 크림 컬러의 은은한 헤일로가 고급스러움을 더합니다.", targetCustomer: "사계절 니트를 즐기는 20-40대", sellingPoints: ["캐시미어 블렌드", "하이게이지 경량 니트", "우수한 통기성", "크림 컬러"], caution: "캐시미어 혼방 특성상 손세탁 또는 드라이클리닝을 권장합니다. 접어서 보관하세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 테일러드 린넨 트라우저", imageUrl: "/shop/products/tailored-linen-trousers.png", category: "의류", price: "245000", commissionRate: "13", description: "차콜 컬러의 테일러드 린넨 트라우저입니다. 날렵한 센터 크리스와 익스텐션 탭 허리 마감으로 포멀한 무드를 살렸으며, 린넨 특유의 통기성으로 여름 출퇴근길에도 쾌적합니다. 셔츠, 니트 어디에나 어울리는 프리미엄 하의입니다.", targetCustomer: "여름 비즈니스룩을 찾는 30-50대", sellingPoints: ["테일러드 핏", "센터 크리스", "익스텐션 탭", "린넨 통기성"], caution: "형태 유지를 위해 드라이클리닝을 권장합니다. 중온으로 다림질하세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 리미티드 실크 트렌치 코트", imageUrl: "/shop/products/silk-trench-coat.png", category: "의류", price: "980000", commissionRate: "10", description: "실크 블렌드 원단으로 제작한 리미티드 에디션 트렌치 코트입니다. 샴페인 베이지 컬러의 고혹적인 광택과 유려한 드레이프가 걸을 때마다 우아한 실루엣을 그리며, 혼 버튼과 정교한 스톰 플랩 스티칭으로 완성도를 높였습니다. 소량 한정 생산 제품입니다.", targetCustomer: "특별한 아우터를 찾는 30-50대", sellingPoints: ["실크 블렌드 원단", "리미티드 에디션", "혼 버튼", "고혹적인 광택"], caution: "한정 수량 제품으로 재입고가 어려울 수 있습니다. 드라이클리닝 전용이며 직사광선을 피해 보관하세요.", stockStatus: "low_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 플로럴 셔링 미디 원피스", imageUrl: "/shop/products/floral-midi-dress.png", category: "의류", price: "89000", commissionRate: "15", description: "코랄 톤의 플로럴 패턴이 화사한 셔링 미디 원피스입니다. 가슴 라인의 셔링 디테일이 자연스러운 볼륨을 만들고, 가벼운 원단이 여름 바람에 부드럽게 흐릅니다. 데이트룩부터 휴가룩까지 두루 활용하기 좋습니다.", targetCustomer: "화사한 여름 원피스를 찾는 20-30대 여성", sellingPoints: ["플로럴 패턴", "셔링 디테일", "가벼운 여름 원단", "미디 기장"], caution: "섬세한 원단으로 단독 손세탁을 권장합니다. 직사광선 아래 건조 시 변색될 수 있습니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 퍼프 소매 코튼 블라우스", imageUrl: "/shop/products/puff-blouse.png", category: "의류", price: "59000", commissionRate: "16", description: "청순한 무드의 퍼프 소매 코튼 블라우스입니다. 통기성 좋은 코튼 원단으로 한여름에도 쾌적하며, 은은한 퍼프 소매가 팔 라인을 여리여리하게 연출합니다. 스커트와 팬츠 어디에나 잘 어울리는 여름 베이직 아이템입니다.", targetCustomer: "여름 오피스룩과 데일리룩을 찾는 20-30대 여성", sellingPoints: ["코튼 100%", "퍼프 소매", "우수한 통기성", "베이직 디자인"], caution: "흰색 제품 특성상 색이 있는 의류와 분리 세탁하세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 하이웨이스트 린넨 쇼츠", imageUrl: "/shop/products/linen-shorts.png", category: "의류", price: "52000", commissionRate: "17", description: "베이지 톤의 하이웨이스트 린넨 쇼츠입니다. 허리 라인을 높게 잡아 다리가 길어 보이고, 벨트 디테일이 캐주얼함 속에 단정함을 더합니다. 시원한 린넨 혼방 소재로 한여름 데일리 하의로 제격입니다.", targetCustomer: "시원한 여름 하의를 찾는 20-30대 여성", sellingPoints: ["하이웨이스트 핏", "린넨 혼방", "벨트 디테일", "다리 길어 보이는 실루엣"], caution: "린넨 특성상 구김이 생길 수 있습니다. 중온 다림질을 권장합니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 새틴 랩 미디 스커트", imageUrl: "/shop/products/satin-wrap-skirt.png", category: "의류", price: "78000", commissionRate: "15", description: "샴페인 컬러의 새틴 랩 미디 스커트입니다. 은은한 광택과 부드러운 드레이프가 걸음마다 우아하게 흐르며, 랩 디자인으로 체형에 맞게 조절할 수 있습니다. 티셔츠와 매치하면 캐주얼하게, 블라우스와 매치하면 격식 있게 연출됩니다.", targetCustomer: "우아한 여름 스커트를 찾는 20-40대 여성", sellingPoints: ["새틴 광택", "랩 디자인", "허리 조절 가능", "우아한 드레이프"], caution: "새틴 소재 특성상 올 뜯김에 주의하세요. 손세탁 또는 드라이클리닝을 권장합니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 시어 니트 가디건", imageUrl: "/shop/products/sheer-cardigan.png", category: "의류", price: "69000", commissionRate: "16", description: "페일 민트 컬러의 시어 니트 가디건입니다. 비치는 듯한 얇은 짜임으로 한여름 냉방 대비용으로 부담 없이 걸치기 좋고, 여름 니트 특유의 산뜻한 무드를 연출합니다. 민소매 톱이나 원피스 위에 가볍게 레이어드하세요.", targetCustomer: "여름 레이어드 아이템을 찾는 20-30대 여성", sellingPoints: ["시어한 여름 니트", "페일 민트 컬러", "가벼운 무게감", "냉방 대비 레이어드"], caution: "얇은 니트 특성상 액세서리 걸림에 주의하세요. 세탁망 사용을 권장합니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 슬리브리스 리브드 니트 탑", imageUrl: "/shop/products/ribbed-knit-top.png", category: "의류", price: "55000", commissionRate: "17", description: "크림 컬러의 슬리브리스 리브드 니트 탑입니다. 골지 조직이 바디 라인을 슬림하게 잡아주면서도 신축성이 좋아 활동이 편하며, 단독으로도 이너로도 활용도가 높습니다. 여름 내내 손이 가는 베이직 톱입니다.", targetCustomer: "베이직한 여름 톱을 찾는 20-30대 여성", sellingPoints: ["리브드 조직", "슬림 핏", "우수한 신축성", "단독·이너 겸용"], caution: "니트 소재로 손세탁을 권장하며 건조기 사용 시 수축될 수 있습니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 코튼 보일 티어드 원피스", imageUrl: "/shop/products/tiered-dress.png", category: "의류", price: "98000", commissionRate: "15", description: "순백의 코튼 보일 티어드 맥시 원피스입니다. 층층이 이어지는 티어드 셔링이 여름 바람에 살랑이며, 비침이 적은 이중 원단 구성으로 데일리로도 부담 없습니다. 휴양지와 피크닉, 어디서든 청량한 무드를 완성합니다.", targetCustomer: "청량한 여름 원피스를 찾는 20-40대 여성", sellingPoints: ["코튼 보일 원단", "티어드 셔링", "이중 원단 구성", "맥시 기장"], caution: "흰색 제품으로 이염에 주의하세요. 단독 세탁을 권장합니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 와이드 카라 스트라이프 셔츠", imageUrl: "/shop/products/stripe-shirt.png", category: "의류", price: "65000", commissionRate: "16", description: "블루 스트라이프 패턴의 와이드 카라 셔츠입니다. 여유로운 실루엣과 시원한 카라 라인이 여름 특유의 청량함을 살리며, 단독 착용은 물론 비치웨어 위 커버업으로도 좋습니다. 남녀 커플룩으로도 인기 있는 디자인입니다.", targetCustomer: "시원한 여름 셔츠를 찾는 20-30대 여성", sellingPoints: ["블루 스트라이프", "와이드 카라", "루즈 핏", "커버업 활용"], caution: "형태 유지를 위해 옷걸이에 걸어 보관하세요. 중온 다림질을 권장합니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 뷔스티에 레이어드 세트", imageUrl: "/shop/products/bustier-set.png", category: "의류", price: "115000", commissionRate: "14", description: "아이보리 컬러의 뷔스티에와 이너 톱 레이어드 세트입니다. 하나로 두 가지 스타일링이 가능해 여행 짐을 줄여주고, 뷔스티에 단독 매치로 트렌디한 여름룩을 완성할 수 있습니다. 세트 구성으로 실패 없는 코디가 가능합니다.", targetCustomer: "트렌디한 여름룩을 찾는 20-30대 여성", sellingPoints: ["2피스 세트", "다양한 레이어드", "아이보리 톤", "여행룩 활용"], caution: "뷔스티에는 형태 유지를 위해 손세탁을 권장합니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 플리츠 미디 스커트", imageUrl: "/shop/products/pleats-skirt.png", category: "의류", price: "85000", commissionRate: "15", description: "라이트 라벤더 컬러의 플리츠 미디 스커트입니다. 잔잔한 주름이 걸을 때마다 우아하게 퍼지며, 허리 밴딩으로 착용감도 편안합니다. 은은한 파스텔 톤이 여름 코디에 산뜻한 포인트가 되어줍니다.", targetCustomer: "여성스러운 여름 스커트를 찾는 20-40대 여성", sellingPoints: ["섬세한 플리츠", "라벤더 파스텔 톤", "허리 밴딩", "우아한 실루엣"], caution: "플리츠 형태 유지를 위해 드라이클리닝을 권장합니다. 접어 보관하지 마세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 오프숄더 린넨 블라우스", imageUrl: "/shop/products/offshoulder-blouse.png", category: "의류", price: "72000", commissionRate: "16", description: "웜 샌드 컬러의 오프숄더 린넨 블라우스입니다. 어깨 라인을 살짝 드러내는 디자인으로 여름 휴양지 무드를 연출하며, 시원한 린넨 소재로 무더위에도 쾌적합니다. 데님과 스커트 모두에 잘 어울립니다.", targetCustomer: "휴양지 룩을 찾는 20-30대 여성", sellingPoints: ["오프숄더 디자인", "린넨 소재", "웜 샌드 컬러", "휴양지 무드"], caution: "린넨 특성상 구김이 자연스럽게 생깁니다. 단독 세탁을 권장합니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 벨티드 와이드 점프수트", imageUrl: "/shop/products/belted-jumpsuit.png", category: "의류", price: "139000", commissionRate: "14", description: "올리브 카키 컬러의 슬리브리스 벨티드 점프수트입니다. 하나만 입어도 코디가 완성되는 올인원 아이템으로, 와이드 팬츠 라인과 허리 벨트가 비율을 살려줍니다. 캐주얼부터 세미 포멀까지 폭넓게 활용됩니다.", targetCustomer: "간편하면서 세련된 여름룩을 찾는 20-40대 여성", sellingPoints: ["올인원 코디", "허리 벨트", "와이드 레그", "올리브 카키 톤"], caution: "벨트는 분리 보관하세요. 뒤집어 세탁하면 색 바램을 줄일 수 있습니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 셔벗 썸머 트위드 자켓", imageUrl: "/shop/products/tweed-jacket.png", category: "의류", price: "189000", commissionRate: "13", description: "셔벗 파스텔 톤의 여름용 크롭 트위드 자켓입니다. 성글게 짠 서머 트위드 원단으로 한여름에도 무겁지 않게 걸칠 수 있으며, 크롭 기장이 하의 어떤 실루엣과도 균형을 이룹니다. 하객룩과 오피스룩에 두루 좋습니다.", targetCustomer: "여름 자켓을 찾는 20-40대 여성", sellingPoints: ["서머 트위드", "크롭 기장", "셔벗 파스텔 톤", "하객룩 활용"], caution: "트위드 특성상 올 뜯김에 주의하세요. 드라이클리닝 전용입니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 실키 새틴 와이드 슬랙스", imageUrl: "/shop/products/satin-slacks.png", category: "의류", price: "109000", commissionRate: "14", description: "샴페인 베이지 컬러의 실키 새틴 와이드 슬랙스입니다. 흐르는 듯한 광택 원단이 다리 라인을 길고 우아하게 연출하며, 밴딩 없는 깔끔한 허리 라인으로 셔츠 턱인 스타일링에도 완벽합니다.", targetCustomer: "우아한 여름 하의를 찾는 20-40대 여성", sellingPoints: ["새틴 광택", "와이드 실루엣", "깔끔한 허리 라인", "긴 다리 연출"], caution: "새틴 소재로 마찰에 의한 올 뜯김에 주의하세요. 드라이클리닝을 권장합니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 크로셰 니트 베스트", imageUrl: "/shop/products/crochet-vest.png", category: "의류", price: "88000", commissionRate: "15", description: "내추럴 에크루 컬러의 크로셰 니트 베스트입니다. 손뜨개 감성의 성근 짜임이 여름 코디에 빈티지한 포인트를 더하며, 티셔츠나 원피스 위에 레이어드하면 밋밋한 룩이 단번에 살아납니다.", targetCustomer: "레이어드 포인트 아이템을 찾는 20-30대 여성", sellingPoints: ["크로셰 짜임", "빈티지 무드", "레이어드 활용", "에크루 컬러"], caution: "성근 짜임 특성상 걸림에 주의하세요. 손세탁 후 뉘어서 건조하세요.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 레이스 트리밍 캐미솔", imageUrl: "/shop/products/lace-camisole.png", category: "의류", price: "62000", commissionRate: "16", description: "소프트 핑크 컬러의 레이스 트리밍 캐미솔입니다. 네크라인의 섬세한 레이스가 여성스러움을 더하고, 부드러운 원단이 맨살에 닿아도 편안합니다. 단독으로도 시어 셔츠 이너로도 활용도가 높습니다.", targetCustomer: "여름 이너와 홈웨어를 찾는 20-30대 여성", sellingPoints: ["레이스 트리밍", "소프트 핑크", "부드러운 촉감", "단독·이너 겸용"], caution: "레이스 부분 걸림에 주의하세요. 세탁망 사용 손세탁을 권장합니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 볼륨 슬리브 미니 원피스", imageUrl: "/shop/products/volume-mini-dress.png", category: "의류", price: "125000", commissionRate: "14", description: "레몬 옐로 컬러의 볼륨 슬리브 미니 원피스입니다. 풍성한 소매 볼륨이 팔 라인을 커버하면서 러블리한 실루엣을 만들고, 비비드한 컬러가 여름 분위기를 한껏 살립니다. 여름 파티와 브런치 모임에 잘 어울립니다.", targetCustomer: "러블리한 여름 원피스를 찾는 20-30대 여성", sellingPoints: ["볼륨 슬리브", "레몬 옐로 컬러", "미니 기장", "팔 라인 커버"], caution: "선명한 컬러 특성상 단독 세탁을 권장합니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 라이트 린넨 블렌드 재킷", imageUrl: "/shop/products/linen-jacket.png", category: "의류", price: "165000", commissionRate: "13", description: "라이트 오트밀 컬러의 린넨 블렌드 테일러드 재킷입니다. 안감을 덜어낸 경량 구조로 한여름 냉방 실내와 아침저녁 산책에 가볍게 걸치기 좋으며, 단정한 테일러링으로 여름 비즈니스 캐주얼을 완성합니다.", targetCustomer: "여름 재킷을 찾는 20-40대 여성", sellingPoints: ["린넨 블렌드", "경량 언라인드", "테일러드 핏", "오트밀 컬러"], caution: "린넨 혼방 특성상 구김이 생길 수 있습니다. 드라이클리닝을 권장합니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 머메이드 롱 스커트", imageUrl: "/shop/products/mermaid-skirt.png", category: "의류", price: "148000", commissionRate: "14", description: "더스티 블루 컬러의 머메이드 라인 롱 스커트입니다. 힙에서 무릎까지 슬림하게 떨어지다 밑단에서 우아하게 퍼지는 실루엣이 여성스러운 무드를 극대화합니다. 여름 저녁 모임과 특별한 자리에 어울립니다.", targetCustomer: "우아한 실루엣을 찾는 20-40대 여성", sellingPoints: ["머메이드 라인", "더스티 블루", "롱 기장", "특별한 자리용"], caution: "슬림 핏 특성상 사이즈표를 꼭 확인하세요. 드라이클리닝을 권장합니다.", stockStatus: "in_stock", status: "active" },
      { brandId: brand5.id, name: "데일리모드 프렌치 도트 랩 원피스", imageUrl: "/shop/products/dot-wrap-dress.png", category: "의류", price: "132000", commissionRate: "14", description: "네이비 바탕에 화이트 도트가 클래식한 프렌치 랩 원피스입니다. 랩 디자인이 허리 라인을 잡아 체형 보정 효과가 있으며, 도트 패턴 특유의 시대를 타지 않는 세련됨으로 매년 여름 꺼내 입게 되는 원피스입니다.", targetCustomer: "클래식한 여름 원피스를 찾는 20-40대 여성", sellingPoints: ["프렌치 도트 패턴", "랩 디자인", "체형 보정 효과", "타임리스 디자인"], caution: "랩 스타일 특성상 앉을 때 밑단 벌어짐에 주의하세요. 손세탁을 권장합니다.", stockStatus: "in_stock", status: "active" },
  ];
  for (const pv of productValues) {
    const createdAt = seedProductCreatedAt(pv.name);
    if (createdAt) {
      pv.createdAt = createdAt;
    }
    if (pv.imageUrl) {
      pv.images = [
        pv.imageUrl,
        pv.imageUrl.replace(".png", "-detail.png"),
        pv.imageUrl.replace(".png", "-styled.png"),
      ];
    }
  }
  const products = await insertProductsForMode(tx, productValues, mode);

  if (mode === "additive") {
    return {
      users: users.length,
      creators: creators.length,
      products: products.length,
      deals: 0,
    };
  }

  const [colla, , yoga, band, tea, wrap] = products;
  const [, , c3, c4, c5, c6] = creators;
  const c1 = creators[0]!;
  const c2 = creators[1]!;

  await tx.insert(dealsTable).values([
    { productId: yoga!.id, brandId: brand3.id, linkerId: linker1.id, creatorId: c3!.id, status: "in_progress", trackingLink: "https://sell.ink/D4E5F6", discountCode: "HOME15", clicks: 2150, salesCount: 95, revenue: "3705000", linkerCommission: "333450", creatorCommission: "333450", proposalMessage: "요가·홈트 콘텐츠와 완벽한 조합입니다." },
    { productId: colla!.id, brandId: brand1.id, linkerId: linker1.id, creatorId: c1.id, status: "in_progress", trackingLink: "https://sell.ink/J1K2L3", discountCode: "GLOW15", clicks: 4230, salesCount: 321, revenue: "8988000", linkerCommission: "673350", creatorCommission: "673350", proposalMessage: "뷰티 콘텐츠에 잘 맞는 콜라겐 제품입니다." },
    { productId: tea!.id, brandId: brand1.id, linkerId: linker1.id, creatorId: c6!.id, status: "in_progress", trackingLink: "https://sell.ink/M4N5O6", discountCode: "GREEN10", clicks: 980, salesCount: 67, revenue: "1474000", linkerCommission: "103180", creatorCommission: "103180", proposalMessage: "건강 식품 채널과 잘 어울리는 다이어트 티입니다." },
    { productId: band!.id, brandId: brand3.id, linkerId: linker2.id, creatorId: c4!.id, status: "completed", trackingLink: "https://sell.ink/P7Q8R9", discountCode: "BAND20", clicks: 5670, salesCount: 412, revenue: "10300000", linkerCommission: "1030000", creatorCommission: "1030000" },
    { productId: wrap!.id, brandId: brand2.id, linkerId: linker1.id, creatorId: c2.id, status: "accepted", trackingLink: "https://sell.ink/S1T2U3", discountCode: "BABY10", clicks: 0, salesCount: 0, revenue: "0", linkerCommission: "0", creatorCommission: "0", proposalMessage: "육아 채널에서 포대기 협업 부탁드립니다." },
    { productId: yoga!.id, brandId: brand3.id, linkerId: linker1.id, creatorId: c6!.id, status: "rejected", trackingLink: null, discountCode: null, clicks: 0, salesCount: 0, revenue: "0", linkerCommission: "0", creatorCommission: "0", proposalMessage: "요가매트 리뷰 콘텐츠 제안드립니다." },
  ]);

  await tx.insert(settlementsTable).values([
    { userId: linker1.id, role: "linker", amount: "850000", status: "pending", memo: "4월 딜 수익 정산 신청" },
    { userId: creator3.id, role: "creator", amount: "691890", status: "pending", memo: "3-4월 캠페인 수익" },
    { userId: linker2.id, role: "linker", amount: "1030000", status: "approved", memo: "밴드 세트 캠페인 정산" },
    { userId: creator1.id, role: "creator", amount: "776700", status: "paid", paidAt: new Date("2024-04-01"), memo: "Q1 정산" },
    { userId: linker1.id, role: "linker", amount: "1269145", status: "paid", paidAt: new Date("2024-03-15"), memo: "3월 정산 완료" },
  ]);

  await tx.insert(activitiesTable).values([
    { userId: linker1.id, type: "deal_proposed", message: "글로우유니에게 콜라겐 딜 제안이 전송되었습니다." },
    { userId: creator1.id, type: "deal_accepted", message: "한소희님이 딜 제안을 수락했습니다." },
    { userId: linker2.id, type: "settlement_requested", message: "링커 이서연님이 정산을 신청했습니다." },
    { userId: creator1.id, type: "settlement_paid", message: "한소희님 정산이 완료되었습니다." },
    { userId: brand3.id, type: "product_created", message: "홈핏 접이식 요가매트가 등록되었습니다." },
    { userId: linker1.id, type: "settlement_requested", message: "링커 김민준님이 정산을 신청했습니다." },
    { userId: creator3.id, type: "settlement_requested", message: "크리에이터 강태양님이 정산을 신청했습니다." },
    { userId: admin.id, type: "settlement_paid", message: "이서연님 정산이 완료되었습니다." },
  ]);

  const reviewRows = generateSeedReviews().map((r) => {
    const product = products.find((p) => p.name === r.productName)!;
    const user = byEmail(r.customerEmail);
    return {
      productId: product.id,
      userId: user.id,
      authorName: r.authorName,
      rating: r.rating,
      comment: r.comment,
      createdAt: new Date(r.createdAt),
    };
  });
  await tx.insert(reviewsTable).values(reviewRows);

  return {
    users: users.length,
    creators: creators.length,
    products: products.length,
    deals: 6,
  };
}

export interface SeedIfEmptyResult {
  seeded: boolean;
  counts?: SeedCounts;
}

export async function seedIfEmpty(
  passwordHash: string,
): Promise<SeedIfEmptyResult> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(${SEED_LOCK_KEY})`);
    const existing = await tx
      .select({ id: productsTable.id })
      .from(productsTable)
      .limit(1);
    if (existing.length > 0) {
      return { seeded: false };
    }
    const counts = await runSeedInserts(tx, passwordHash);
    return { seeded: true, counts };
  });
}

function sameNameSet(actual: string[], expected: string[]): boolean {
  if (actual.length !== expected.length) {
    return false;
  }
  const set = new Set(actual);
  return expected.every((name) => set.has(name));
}

async function isInSyncWithSeed(tx: SeedTx): Promise<boolean> {
  const products = await tx
    .select({ name: productsTable.name })
    .from(productsTable);
  const creators = await tx
    .select({ name: creatorsTable.channelName })
    .from(creatorsTable);
  return (
    sameNameSet(
      products.map((p) => p.name),
      SEED_PRODUCT_NAMES,
    ) &&
    sameNameSet(
      creators.map((c) => c.name),
      SEED_CREATOR_NAMES,
    )
  );
}

async function backfillSeedReviews(tx: SeedTx): Promise<void> {
  // Seed author names are sampled without replacement per product, so
  // (product_id, author_name, seed user_id) uniquely identifies a seed review.
  // Update-then-insert keeps the backfill idempotent AND lets edited pool
  // comments/ratings propagate to existing rows on both dev and prod.
  for (const r of generateSeedReviews()) {
    await tx.execute(sql`
      UPDATE reviews rv
      SET comment = ${r.comment}, rating = ${r.rating}
      FROM (
        SELECT id FROM products
        WHERE name = ${r.productName}
        ORDER BY created_at ASC, id ASC
        LIMIT 1
      ) p, users u
      WHERE u.email = ${r.customerEmail}
        AND rv.product_id = p.id
        AND rv.user_id = u.id
        AND rv.author_name = ${r.authorName}
        AND rv.created_at = ${r.createdAt}::timestamptz
        AND (rv.comment IS DISTINCT FROM ${r.comment} OR rv.rating IS DISTINCT FROM ${r.rating})
    `);
    await tx.execute(sql`
      INSERT INTO reviews (product_id, user_id, author_name, rating, comment, created_at)
      SELECT p.id, u.id, ${r.authorName}, ${r.rating}, ${r.comment}, ${r.createdAt}::timestamptz
      FROM (
        SELECT id FROM products
        WHERE name = ${r.productName}
        ORDER BY created_at ASC, id ASC
        LIMIT 1
      ) p
      JOIN users u ON u.email = ${r.customerEmail}
      WHERE NOT EXISTS (
        SELECT 1 FROM reviews rv
        WHERE rv.product_id = p.id
          AND rv.user_id = u.id
          AND rv.author_name = ${r.authorName}
          AND rv.created_at = ${r.createdAt}::timestamptz
      )
    `);
  }
}

export type SeedResyncAction =
  | "seeded"
  | "in-sync"
  | "resynced"
  | "additive-synced"
  | "skipped-has-orders";

export interface SeedResyncResult {
  action: SeedResyncAction;
  counts?: SeedCounts;
}

/**
 * Keeps the demo dataset aligned with the current seed definition.
 *
 * - Empty DB: seeds fresh (same as seedIfEmpty).
 * - Non-empty demo DB (no real shop orders) whose product/creator set differs
 *   from the seed: rebuilds the seed tables so the deployment matches the seed.
 * - Once real shop orders exist, it never touches data again — protecting live data.
 *
 * Runs inside a single transaction guarded by an advisory lock, so it is safe
 * across multiple autoscale instances and rolls back fully on error.
 */
export async function seedOrResync(
  passwordHash: string,
): Promise<SeedResyncResult> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(${SEED_LOCK_KEY})`);

    // Non-destructive backfill: populate the images gallery for any product
    // that predates the images column. Derives [-detail, -styled] variants
    // from image_url (same filename convention as the seed). Safe to run on
    // every boot — only touches rows where images is still NULL/empty, and
    // never modifies order data.
    await tx.execute(sql`
      UPDATE products
      SET images = ARRAY[
        image_url,
        regexp_replace(image_url, '\\.png$', '-detail.png'),
        regexp_replace(image_url, '\\.png$', '-styled.png')
      ]
      WHERE image_url IS NOT NULL
        AND image_url LIKE '/shop/products/%.png'
        AND (images IS NULL OR cardinality(images) = 0)
    `);

    // Non-destructive backfill: ensure the demo customer accounts exist on
    // databases seeded before customers were added to the seed (e.g. an
    // in-sync production DB, where the product-set check short-circuits
    // before any additive user sync). Insert-if-missing by unique email only.
    const seedCustomers = [
      { name: "김소연", email: "customer@sellink.io" },
      { name: "이준호", email: "customer2@sellink.io" },
      { name: "박서윤", email: "customer3@sellink.io" },
    ];
    for (const c of seedCustomers) {
      await tx.execute(sql`
        INSERT INTO users (name, email, password_hash, role, status)
        VALUES (${c.name}, ${c.email}, ${passwordHash}, 'customer', 'active')
        ON CONFLICT (email) DO NOTHING
      `);
    }

    // Non-destructive backfill: seed the demo purchase reviews on databases
    // that predate the reviews seed (e.g. production with real orders, where
    // the destructive resync path is intentionally skipped). The review set is
    // deterministically generated, each row targets exactly one product
    // (oldest row wins if names ever collide) and is keyed per-row on
    // (product, seed user, author, deterministic created_at) — update in
    // place when pool text changes, insert when missing — so it is
    // idempotent, self-heals partial states, and never duplicates or
    // touches user-written reviews.
    await backfillSeedReviews(tx);

    // Backfill: align seed product registration timestamps with the
    // deterministic per-product values (databases seeded before explicit
    // createdAt existed share one transaction timestamp, which makes
    // "newest first" ordering meaningless). Keyed on the oldest row per seed
    // name, idempotent, never touches user-registered products. Gated on the
    // real-orders check: once real shop orders exist, product metadata is
    // never rewritten (the live DB already has meaningful timestamps).
    const [preOrders] = await tx
      .select({ count: sql<number>`count(*)::int` })
      .from(ordersTable);
    if ((preOrders?.count ?? 0) === 0) {
      for (const t of SEED_REVIEW_TARGETS) {
        const ts = seedProductCreatedAt(t.name)!.toISOString();
        await tx.execute(sql`
          UPDATE products p
          SET created_at = ${ts}::timestamptz
          FROM (
            SELECT id FROM products
            WHERE name = ${t.name}
            ORDER BY created_at ASC, id ASC
            LIMIT 1
          ) sel
          WHERE p.id = sel.id
            AND p.created_at IS DISTINCT FROM ${ts}::timestamptz
        `);
      }
    }

    const existing = await tx
      .select({ id: productsTable.id })
      .from(productsTable)
      .limit(1);
    if (existing.length === 0) {
      const counts = await runSeedInserts(tx, passwordHash);
      return { action: "seeded", counts };
    }

    // Steady state: already matches the seed. Bail out before taking any
    // table locks so normal boots never interfere with live order traffic.
    if (await isInSyncWithSeed(tx)) {
      return { action: "in-sync" };
    }

    // Drift detected and a rebuild may be needed. Lock the order tables in
    // ACCESS EXCLUSIVE so no order can be inserted between the count check and
    // the rebuild (safe across autoscale instances), then re-confirm there are
    // no real orders before mutating anything.
    await tx.execute(sql`LOCK TABLE orders, order_items IN ACCESS EXCLUSIVE MODE`);
    const [orders] = await tx
      .select({ count: sql<number>`count(*)::int` })
      .from(ordersTable);
    if ((orders?.count ?? 0) > 0) {
      // Real orders exist: never destroy live data. Additively insert any NEW
      // seed rows (brands/creators/products) that are missing by unique key,
      // leaving every existing row — and all order data — untouched.
      const [before] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(productsTable);
      const counts = await runSeedInserts(tx, passwordHash, "additive");
      // Newly added products didn't exist yet when the review backfill ran at
      // the top of this transaction — run it again so their seed reviews land
      // on the same boot instead of waiting for the next cold start.
      await backfillSeedReviews(tx);
      const added = counts.products - (before?.count ?? 0);
      return {
        action: added > 0 ? "additive-synced" : "skipped-has-orders",
        counts,
      };
    }

    // FK-safe explicit deletes (children first). Never CASCADE — if any row in
    // orders/order_items referenced a product the delete would error and the
    // whole transaction would roll back, so real order data can never be lost.
    await tx.delete(reviewsTable);
    await tx.delete(activitiesTable);
    await tx.delete(settlementsTable);
    await tx.delete(dealsTable);
    await tx.delete(productsTable);
    await tx.delete(creatorsTable);
    await tx.delete(usersTable);
    const counts = await runSeedInserts(tx, passwordHash);
    return { action: "resynced", counts };
  });
}
