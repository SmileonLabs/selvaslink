import { useState } from "react";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppLayout } from "@/components/layout/AppLayout";

interface Faq {
  category: string;
  question: string;
  answer: string;
}

const FAQS: Faq[] = [
  {
    category: "주문/결제",
    question: "주문은 어떻게 하나요?",
    answer:
      "원하는 상품 페이지에서 수량을 선택한 뒤 장바구니에 담고, 장바구니에서 주문하기 버튼을 눌러 배송지와 결제수단을 입력하면 주문이 완료됩니다.",
  },
  {
    category: "주문/결제",
    question: "어떤 결제수단을 사용할 수 있나요?",
    answer:
      "신용카드, 실시간 계좌이체, 간편결제를 지원합니다. 결제 단계에서 원하는 수단을 선택하실 수 있습니다.",
  },
  {
    category: "주문/결제",
    question: "주문 내역은 어디서 확인하나요?",
    answer:
      "로그인 후 우측 상단 메뉴의 주문 내역 페이지에서 진행 상태와 상세 내용을 확인할 수 있습니다.",
  },
  {
    category: "배송",
    question: "배송은 얼마나 걸리나요?",
    answer:
      "결제 완료 후 영업일 기준 평균 2~3일 이내에 배송됩니다. 공동구매 상품의 경우 모집 마감 후 일괄 배송되어 다소 더 소요될 수 있습니다.",
  },
  {
    category: "배송",
    question: "배송 조회는 어떻게 하나요?",
    answer:
      "주문 내역 상세 페이지에서 배송 상태(상품 준비중, 배송중, 배송 완료)를 단계별로 확인할 수 있습니다.",
  },
  {
    category: "교환/환불",
    question: "단순 변심으로 반품할 수 있나요?",
    answer:
      "상품을 받으신 날부터 7일 이내에 청약철회가 가능합니다. 단순 변심에 의한 반품의 경우 반송 비용은 구매자가 부담합니다.",
  },
  {
    category: "교환/환불",
    question: "환불은 언제 처리되나요?",
    answer:
      "반품 상품이 회수·확인된 후 영업일 기준 3일 이내에 결제수단으로 환불됩니다. 카드 결제의 경우 카드사 사정에 따라 추가 시일이 소요될 수 있습니다.",
  },
  {
    category: "회원/기타",
    question: "회원가입 없이도 구매할 수 있나요?",
    answer:
      "주문 내역 관리와 혜택 적용을 위해 회원가입 후 이용을 권장합니다. 일부 기능은 로그인 시에만 제공됩니다.",
  },
  {
    category: "회원/기타",
    question: "크리에이터와의 협업은 어떻게 이루어지나요?",
    answer:
      "크리에이터 페이지에서 각 크리에이터가 추천하는 상품과 진행 중인 캠페인을 확인할 수 있으며, 해당 링크를 통해 구매하면 크리에이터에게 수익이 공유됩니다.",
  },
];

const CATEGORIES = ["전체", ...Array.from(new Set(FAQS.map((f) => f.category)))];

export default function FaqPage() {
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("전체");

  const filtered = FAQS.filter((f) => {
    const matchCategory = category === "전체" || f.category === category;
    const matchKeyword =
      keyword.trim() === "" ||
      f.question.toLowerCase().includes(keyword.toLowerCase()) ||
      f.answer.toLowerCase().includes(keyword.toLowerCase());
    return matchCategory && matchKeyword;
  });

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-12 max-w-3xl" data-testid="page-faq">
        <h1 className="text-3xl font-bold text-foreground mb-2">자주 묻는 질문</h1>
        <p className="text-sm text-muted-foreground mb-8">
          궁금한 점을 검색하거나 카테고리별로 확인해 보세요.
        </p>

        <Label htmlFor="faq-search" className="sr-only">
          질문 검색
        </Label>
        <Input
          id="faq-search"
          placeholder="질문을 검색해 보세요"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="mb-4"
          data-testid="input-faq-search"
        />

        <div className="flex flex-wrap gap-2 mb-6">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              data-testid={`filter-faq-${cat}`}
              className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                category === cat
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p
            className="text-center text-sm text-muted-foreground py-16"
            data-testid="faq-empty"
          >
            검색 결과가 없습니다.
          </p>
        ) : (
          <Accordion type="single" collapsible className="w-full">
            {filtered.map((faq, i) => (
              <AccordionItem key={faq.question} value={`faq-${i}`}>
                <AccordionTrigger
                  className="text-left"
                  data-testid={`faq-question-${i}`}
                >
                  <span>
                    <span className="text-primary mr-2 font-semibold">Q</span>
                    {faq.question}
                  </span>
                </AccordionTrigger>
                <AccordionContent
                  className="text-muted-foreground leading-relaxed"
                  data-testid={`faq-answer-${i}`}
                >
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </div>
    </AppLayout>
  );
}
