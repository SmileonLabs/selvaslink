import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/format";

const STORAGE_PREFIX = "sellink_shop_inquiries";

function storageKeyFor(userId: string | undefined) {
  return `${STORAGE_PREFIX}:${userId ?? "guest"}`;
}

const CATEGORIES = [
  "주문/결제",
  "배송",
  "교환/환불",
  "상품 문의",
  "회원/기타",
] as const;

interface Inquiry {
  id: string;
  category: string;
  title: string;
  message: string;
  name: string;
  email: string;
  createdAt: string;
  status: "received";
}

function isInquiry(value: unknown): value is Inquiry {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.category === "string" &&
    typeof v.title === "string" &&
    typeof v.message === "string" &&
    typeof v.name === "string" &&
    typeof v.email === "string" &&
    typeof v.createdAt === "string"
  );
}

function loadInquiries(userId: string | undefined): Inquiry[] {
  try {
    const raw = localStorage.getItem(storageKeyFor(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isInquiry) : [];
  } catch {
    return [];
  }
}

export default function InquiryPage() {
  const { currentUser } = useAuth();
  const [category, setCategory] = useState<string>("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);

  useEffect(() => {
    setInquiries(loadInquiries(currentUser?.id));
    if (currentUser) {
      setName((prev) => prev || currentUser.name);
      setEmail((prev) => prev || currentUser.email);
    }
  }, [currentUser]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!category) {
      toast({ title: "문의 유형을 선택해 주세요" });
      return;
    }
    if (!title.trim() || !message.trim() || !name.trim() || !email.trim()) {
      toast({ title: "모든 항목을 입력해 주세요" });
      return;
    }

    const inquiry: Inquiry = {
      id: crypto.randomUUID(),
      category,
      title: title.trim(),
      message: message.trim(),
      name: name.trim(),
      email: email.trim(),
      createdAt: new Date().toISOString(),
      status: "received",
    };

    const next = [inquiry, ...inquiries];
    setInquiries(next);
    localStorage.setItem(storageKeyFor(currentUser?.id), JSON.stringify(next));

    setCategory("");
    setTitle("");
    setMessage("");

    toast({
      title: "문의가 접수되었습니다",
      description: "빠른 시일 내에 답변드리겠습니다.",
    });
  };

  return (
    <AppLayout>
      <div
        className="container mx-auto px-4 py-12 max-w-2xl"
        data-testid="page-inquiry"
      >
        <h1 className="text-3xl font-bold text-foreground mb-2">1:1 문의</h1>
        <p className="text-sm text-muted-foreground mb-8">
          궁금한 점이나 불편한 사항을 남겨주시면 확인 후 답변드립니다.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5" data-testid="form-inquiry">
          <div className="space-y-2">
            <Label htmlFor="inquiry-category">문의 유형</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger id="inquiry-category" data-testid="select-inquiry-category">
                <SelectValue placeholder="문의 유형을 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem
                    key={cat}
                    value={cat}
                    data-testid={`inquiry-category-${cat}`}
                  >
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="inquiry-name">이름</Label>
              <Input
                id="inquiry-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="이름"
                data-testid="input-inquiry-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="inquiry-email">이메일</Label>
              <Input
                id="inquiry-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="답변받을 이메일"
                data-testid="input-inquiry-email"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="inquiry-title">제목</Label>
            <Input
              id="inquiry-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="문의 제목"
              data-testid="input-inquiry-title"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="inquiry-message">문의 내용</Label>
            <Textarea
              id="inquiry-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="문의하실 내용을 자세히 입력해 주세요"
              rows={6}
              data-testid="textarea-inquiry-message"
            />
          </div>

          <Button type="submit" className="w-full" data-testid="button-inquiry-submit">
            문의 접수하기
          </Button>
        </form>

        {inquiries.length > 0 && (
          <div className="mt-12" data-testid="inquiry-history">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              내 문의 내역
            </h2>
            <div className="space-y-3">
              {inquiries.map((item) => (
                <Card key={item.id} data-testid={`inquiry-item-${item.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="secondary">{item.category}</Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(item.createdAt)}
                          </span>
                        </div>
                        <p className="font-medium text-foreground truncate">
                          {item.title}
                        </p>
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                          {item.message}
                        </p>
                      </div>
                      <Badge data-testid={`inquiry-status-${item.id}`}>접수완료</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
