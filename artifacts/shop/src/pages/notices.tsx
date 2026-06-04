import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { AppLayout } from "@/components/layout/AppLayout";

interface Notice {
  category: "공지" | "이벤트" | "점검";
  title: string;
  date: string;
  body: string[];
}

const NOTICES: Notice[] = [
  {
    category: "이벤트",
    title: "신규 회원 첫 구매 5% 할인 쿠폰 증정",
    date: "2024.05.20",
    body: [
      "신규 가입 회원을 대상으로 첫 구매 시 사용할 수 있는 5% 할인 쿠폰을 드립니다.",
      "쿠폰은 가입 후 자동으로 발급되며, 발급일로부터 30일간 사용할 수 있습니다.",
    ],
  },
  {
    category: "공지",
    title: "공동구매 배송 일정 안내",
    date: "2024.05.10",
    body: [
      "공동구매 상품은 모집 마감 후 일괄 발송됩니다.",
      "정확한 발송 일정은 각 상품 상세 페이지에서 확인하실 수 있습니다.",
    ],
  },
  {
    category: "점검",
    title: "서비스 정기 점검 안내 (5월 1일 새벽)",
    date: "2024.04.28",
    body: [
      "보다 안정적인 서비스 제공을 위해 아래 일정으로 정기 점검을 진행합니다.",
      "점검 일시: 2024년 5월 1일(수) 02:00 ~ 04:00 (약 2시간)",
      "점검 중에는 일시적으로 서비스 이용이 제한될 수 있습니다.",
    ],
  },
  {
    category: "공지",
    title: "개인정보처리방침 개정 안내",
    date: "2024.04.01",
    body: [
      "개인정보 보호 관련 법령 개정에 따라 개인정보처리방침이 일부 변경되었습니다.",
      "자세한 내용은 하단 개인정보처리방침 페이지에서 확인하실 수 있습니다.",
    ],
  },
  {
    category: "이벤트",
    title: "크리에이터 추천 상품 기획전 오픈",
    date: "2024.03.15",
    body: [
      "인기 크리에이터가 직접 추천하는 상품을 한곳에 모았습니다.",
      "기획전 기간 동안 특별 혜택가로 만나보세요.",
    ],
  },
];

const VARIANT: Record<Notice["category"], "default" | "secondary" | "outline"> = {
  공지: "secondary",
  이벤트: "default",
  점검: "outline",
};

export default function NoticesPage() {
  return (
    <AppLayout>
      <div
        className="container mx-auto px-4 py-12 max-w-3xl"
        data-testid="page-notices"
      >
        <h1 className="text-3xl font-bold text-foreground mb-2">공지사항</h1>
        <p className="text-sm text-muted-foreground mb-8">
          Sellink Shop의 새로운 소식과 안내를 확인하세요.
        </p>

        <Accordion type="single" collapsible className="w-full">
          {NOTICES.map((notice, i) => (
            <AccordionItem key={notice.title} value={`notice-${i}`}>
              <AccordionTrigger
                className="text-left"
                data-testid={`notice-title-${i}`}
              >
                <span className="flex items-center gap-3">
                  <Badge variant={VARIANT[notice.category]}>
                    {notice.category}
                  </Badge>
                  <span className="font-medium">{notice.title}</span>
                </span>
              </AccordionTrigger>
              <AccordionContent data-testid={`notice-body-${i}`}>
                <p className="text-xs text-muted-foreground mb-3">{notice.date}</p>
                <div className="space-y-2 text-sm text-muted-foreground leading-relaxed">
                  {notice.body.map((line, j) => (
                    <p key={j}>{line}</p>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </AppLayout>
  );
}
