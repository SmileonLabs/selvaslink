import { AppLayout } from "@/components/layout/AppLayout";

const INFO: { label: string; value: string }[] = [
  { label: "상호명", value: "주식회사 셀링크" },
  { label: "대표자", value: "김민준" },
  { label: "사업자등록번호", value: "123-45-67890" },
  { label: "통신판매업신고번호", value: "제2024-서울강남-01234호" },
  { label: "주소", value: "서울특별시 강남구 테헤란로 123, 4층 (역삼동)" },
  { label: "고객센터", value: "1588-0000 (평일 10:00 ~ 18:00, 주말·공휴일 휴무)" },
  { label: "이메일", value: "help@sellink.io" },
  { label: "개인정보 보호책임자", value: "김민준 (privacy@sellink.io)" },
  { label: "호스팅 서비스 제공자", value: "Replit, Inc." },
];

export default function BusinessPage() {
  return (
    <AppLayout>
      <div
        className="container mx-auto px-4 py-12 max-w-3xl"
        data-testid="page-business"
      >
        <h1 className="text-3xl font-bold text-foreground mb-2">사업자정보확인</h1>
        <p className="text-sm text-muted-foreground mb-10">
          Sellink Shop을 운영하는 사업자 정보를 안내합니다.
        </p>

        <div className="overflow-hidden rounded-lg border">
          <table className="w-full text-sm">
            <tbody>
              {INFO.map((row) => (
                <tr
                  key={row.label}
                  className="border-b last:border-b-0"
                  data-testid={`row-business-${row.label}`}
                >
                  <th className="bg-muted/40 text-left font-medium text-foreground align-top px-4 py-3 w-40 whitespace-nowrap">
                    {row.label}
                  </th>
                  <td className="px-4 py-3 text-muted-foreground">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-muted-foreground mt-6 leading-relaxed">
          사업자정보는 공정거래위원회 통신판매사업자 등록 현황에서도 확인하실 수
          있습니다.
        </p>
      </div>
    </AppLayout>
  );
}
