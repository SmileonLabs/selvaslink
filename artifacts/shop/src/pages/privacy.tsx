import { AppLayout } from "@/components/layout/AppLayout";

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "1. 수집하는 개인정보 항목",
    body: [
      "회원가입 및 서비스 이용 과정에서 다음의 개인정보를 수집합니다.",
      "필수항목: 이름, 이메일 주소, 비밀번호, 휴대전화번호",
      "주문·배송 시: 수령인 이름, 배송지 주소, 연락처, 결제 정보",
      "자동 수집 항목: 접속 IP, 쿠키, 서비스 이용 기록, 기기 정보",
    ],
  },
  {
    title: "2. 개인정보의 수집 및 이용 목적",
    body: [
      "회원 식별 및 가입 의사 확인, 회원제 서비스 제공",
      "재화 또는 용역의 주문·결제·배송 및 본인 인증",
      "고객 문의 응대 및 공지사항 전달",
      "신규 서비스 안내 및 마케팅·광고 활용(동의한 경우에 한함)",
    ],
  },
  {
    title: "3. 개인정보의 보유 및 이용 기간",
    body: [
      "원칙적으로 개인정보 수집 및 이용 목적이 달성되면 지체 없이 파기합니다.",
      "다만 관련 법령에 따라 다음과 같이 일정 기간 보관합니다.",
      "계약 또는 청약철회 등에 관한 기록: 5년 (전자상거래법)",
      "대금결제 및 재화 등의 공급에 관한 기록: 5년 (전자상거래법)",
      "소비자의 불만 또는 분쟁처리에 관한 기록: 3년 (전자상거래법)",
    ],
  },
  {
    title: "4. 개인정보의 제3자 제공",
    body: [
      "회사는 이용자의 개인정보를 원칙적으로 외부에 제공하지 않습니다.",
      "다만 배송 등 서비스 이행을 위하여 필요한 최소한의 정보를 배송업체 및 결제대행사에 제공할 수 있으며, 법령에 근거가 있는 경우 예외로 합니다.",
    ],
  },
  {
    title: "5. 개인정보 처리의 위탁",
    body: [
      "회사는 원활한 서비스 제공을 위하여 결제대행, 배송, 고객 상담 등의 업무를 외부 전문업체에 위탁할 수 있습니다.",
      "위탁 시 관련 법령에 따라 위탁 계약을 통해 개인정보가 안전하게 관리되도록 규정합니다.",
    ],
  },
  {
    title: "6. 이용자의 권리와 행사 방법",
    body: [
      "이용자는 언제든지 자신의 개인정보를 조회·수정하거나 가입 해지(동의 철회)를 요청할 수 있습니다.",
      "개인정보의 열람·정정·삭제·처리정지 요청은 고객센터를 통해 할 수 있으며, 회사는 지체 없이 조치합니다.",
    ],
  },
  {
    title: "7. 개인정보의 안전성 확보 조치",
    body: [
      "비밀번호의 암호화 저장 및 전송 구간 암호화",
      "개인정보 접근 권한의 최소화 및 접근 통제",
      "해킹 등에 대비한 보안 시스템의 운영",
    ],
  },
  {
    title: "8. 개인정보 보호책임자",
    body: [
      "이름: 김민준",
      "직책: 개인정보 보호책임자",
      "이메일: privacy@sellink.io",
      "이용자는 서비스 이용 중 발생하는 모든 개인정보 보호 관련 문의를 위 책임자에게 신고할 수 있습니다.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <AppLayout>
      <div
        className="container mx-auto px-4 py-12 max-w-3xl"
        data-testid="page-privacy"
      >
        <h1 className="text-3xl font-bold text-foreground mb-2">
          개인정보처리방침
        </h1>
        <p className="text-sm text-muted-foreground mb-10">시행일: 2024년 1월 1일</p>

        <p className="text-sm text-muted-foreground leading-relaxed mb-10">
          Sellink(이하 &quot;회사&quot;)는 이용자의 개인정보를 중요하게 생각하며,
          「개인정보 보호법」 등 관련 법령을 준수합니다. 본 방침은 회사가 어떤
          개인정보를 수집·이용하며, 이를 어떻게 보호하는지를 안내합니다.
        </p>

        <div className="space-y-8">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="text-lg font-semibold text-foreground mb-3">
                {section.title}
              </h2>
              <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground leading-relaxed">
                {section.body.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
