import { ReactNode, useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingCart, Menu, X, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { Badge } from "@/components/ui/badge";

export function AppLayout({ children }: { children: ReactNode }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [location] = useLocation();
  const { totalCount } = useCart();

  // Close menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="font-bold text-2xl text-primary tracking-tight" data-testid="link-logo">
              Sellink
            </Link>
            
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
              <Link href="/products" className={`transition-colors hover:text-foreground ${location === '/products' ? 'text-foreground' : ''}`} data-testid="link-nav-products">
                전체 상품
              </Link>
              <Link href="/creators" className={`transition-colors hover:text-foreground ${location === '/creators' ? 'text-foreground' : ''}`} data-testid="link-nav-creators">
                크리에이터
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="hidden sm:flex" data-testid="button-search">
              <Search className="h-5 w-5" />
              <span className="sr-only">검색</span>
            </Button>
            
            <Link href="/cart" data-testid="link-nav-cart">
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingCart className="h-5 w-5" />
                {totalCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center rounded-full bg-primary text-[10px]" data-testid="badge-cart-count">
                    {totalCount}
                  </Badge>
                )}
                <span className="sr-only">장바구니</span>
              </Button>
            </Link>
            
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)} data-testid="button-mobile-menu">
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              <span className="sr-only">메뉴</span>
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t py-4 px-4 space-y-4 bg-background">
            <nav className="flex flex-col gap-4 text-sm font-medium">
              <Link href="/products" className="py-2 hover:text-primary transition-colors" data-testid="link-mobile-nav-products">
                전체 상품
              </Link>
              <Link href="/creators" className="py-2 hover:text-primary transition-colors" data-testid="link-mobile-nav-creators">
                크리에이터
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1 flex flex-col">
        {children}
      </main>

      <footer className="border-t bg-muted/40 py-12 mt-auto">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-bold text-lg mb-4 text-foreground">Sellink Shop</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              크리에이터와 함께하는 믿을 수 있는 공동구매 쇼핑몰입니다. 다양한 상품을 특별한 혜택가로 만나보세요.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-foreground">쇼핑 안내</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/products" className="hover:text-primary" data-testid="link-footer-products">전체 상품</Link></li>
              <li><Link href="/creators" className="hover:text-primary" data-testid="link-footer-creators">크리에이터</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-foreground">고객 센터</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>FAQ</li>
              <li>공지사항</li>
              <li>1:1 문의</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-foreground">회사 정보</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>이용약관</li>
              <li>개인정보처리방침</li>
              <li>사업자정보확인</li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-8 pt-8 border-t text-center text-xs text-muted-foreground">
          © 2024 Sellink. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
