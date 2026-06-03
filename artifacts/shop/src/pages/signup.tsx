import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/use-auth";

interface SignupForm {
  name: string;
  email: string;
  password: string;
  passwordConfirm: string;
}

export default function SignupPage() {
  const { signup } = useAuth();
  const [, setLocation] = useLocation();
  const [form, setForm] = useState<SignupForm>({ name: "", email: "", password: "", passwordConfirm: "" });
  const [errors, setErrors] = useState<Partial<SignupForm>>({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const e: Partial<SignupForm> = {};
    if (!form.name.trim()) e.name = "이름을 입력해주세요";
    if (!form.email.trim()) e.email = "이메일을 입력해주세요";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "올바른 이메일을 입력해주세요";
    if (!form.password) e.password = "비밀번호를 입력해주세요";
    else if (form.password.length < 6) e.password = "비밀번호는 6자 이상이어야 합니다";
    if (form.password !== form.passwordConfirm) e.passwordConfirm = "비밀번호가 일치하지 않습니다";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setIsSubmitting(true);
    try {
      await signup(form.name, form.email, form.password);
      const redirect = new URLSearchParams(window.location.search).get("redirect");
      setLocation(redirect || "/");
    } catch (err) {
      const status = (err as { status?: number })?.status;
      setServerError(status === 409 ? "이미 가입된 이메일입니다" : "회원가입에 실패했습니다. 다시 시도해주세요");
    } finally {
      setIsSubmitting(false);
    }
  };

  const update = (key: keyof SignupForm, value: string) => {
    setForm(f => ({ ...f, [key]: value }));
    setErrors(er => ({ ...er, [key]: "" }));
  };

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-16 max-w-md" data-testid="page-signup">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-center">회원가입</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">이름</Label>
                <Input id="name" value={form.name} onChange={e => update("name", e.target.value)} placeholder="홍길동" className="mt-1" data-testid="input-name" />
                {errors.name && <p className="text-destructive text-xs mt-1" data-testid="error-name">{errors.name}</p>}
              </div>
              <div>
                <Label htmlFor="email">이메일</Label>
                <Input id="email" type="email" value={form.email} onChange={e => update("email", e.target.value)} placeholder="email@example.com" className="mt-1" data-testid="input-email" />
                {errors.email && <p className="text-destructive text-xs mt-1" data-testid="error-email">{errors.email}</p>}
              </div>
              <div>
                <Label htmlFor="password">비밀번호</Label>
                <Input id="password" type="password" value={form.password} onChange={e => update("password", e.target.value)} placeholder="6자 이상" className="mt-1" data-testid="input-password" />
                {errors.password && <p className="text-destructive text-xs mt-1" data-testid="error-password">{errors.password}</p>}
              </div>
              <div>
                <Label htmlFor="password-confirm">비밀번호 확인</Label>
                <Input id="password-confirm" type="password" value={form.passwordConfirm} onChange={e => update("passwordConfirm", e.target.value)} placeholder="비밀번호 재입력" className="mt-1" data-testid="input-password-confirm" />
                {errors.passwordConfirm && <p className="text-destructive text-xs mt-1" data-testid="error-password-confirm">{errors.passwordConfirm}</p>}
              </div>
              {serverError && <p className="text-destructive text-sm" data-testid="error-signup">{serverError}</p>}
              <Button type="submit" className="w-full" size="lg" disabled={isSubmitting} data-testid="button-signup">
                {isSubmitting ? "가입 중..." : "회원가입"}
              </Button>
            </form>
            <p className="text-sm text-muted-foreground text-center mt-6">
              이미 회원이신가요?{" "}
              <Link href="/login" className="text-primary font-medium hover:underline" data-testid="link-login">
                로그인
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
