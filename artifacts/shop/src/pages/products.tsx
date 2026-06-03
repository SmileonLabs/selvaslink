import { useState } from "react";
import { Link } from "wouter";
import { Search, Package, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AppLayout } from "@/components/layout/AppLayout";
import { useListProducts } from "@workspace/api-client-react";
import type { Product } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/hooks/use-cart";

const CATEGORIES = ["전체", "식품/건강", "뷰티", "패션", "운동/헬스", "육아", "생활/주방", "전자제품", "기타"];

function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  return (
    <Card className="group overflow-hidden hover:shadow-md transition-shadow" data-testid={`product-card-${product.id}`}>
      <div className="aspect-square bg-muted relative overflow-hidden">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="h-12 w-12 text-muted-foreground/30" />
          </div>
        )}
        {product.stockStatus === "low_stock" && (
          <Badge className="absolute top-2 left-2 bg-warning text-warning-foreground text-xs">품절임박</Badge>
        )}
        {product.stockStatus === "out_of_stock" && (
          <Badge className="absolute top-2 left-2 bg-destructive text-destructive-foreground text-xs">품절</Badge>
        )}
      </div>
      <CardContent className="p-4">
        <p className="text-xs text-muted-foreground mb-1">{product.brandName}</p>
        <Link href={`/products/${product.id}`}>
          <h3 className="font-semibold text-sm leading-snug mb-2 line-clamp-2 hover:text-primary transition-colors cursor-pointer" data-testid={`product-name-${product.id}`}>{product.name}</h3>
        </Link>
        <p className="font-bold text-primary">{formatPrice(product.price)}</p>
        {(product.activeDeals ?? 0) > 0 && (
          <p className="text-xs text-muted-foreground mt-1">{product.activeDeals}개 딜 진행중</p>
        )}
        <div className="mt-3 flex gap-2">
          <Link href={`/products/${product.id}`} className="flex-1">
            <Button variant="outline" size="sm" className="w-full" data-testid={`button-detail-${product.id}`}>상세보기</Button>
          </Link>
          <Button
            size="sm"
            disabled={product.stockStatus === "out_of_stock"}
            onClick={() => addItem({ productId: product.id, name: product.name, price: product.price, imageUrl: product.imageUrl ?? undefined, brandName: product.brandName ?? undefined })}
            data-testid={`button-add-cart-${product.id}`}
          >
            담기
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("전체");

  const { data: products, isLoading } = useListProducts({
    status: "active",
    ...(category !== "전체" ? { category } : {}),
    ...(search ? { search } : {}),
  });

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8" data-testid="page-products">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-1">전체 상품</h1>
          <p className="text-muted-foreground text-sm">크리에이터가 추천하는 상품을 만나보세요</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6" data-testid="section-filters">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="상품명, 브랜드 검색"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              data-testid="input-search"
            />
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-full sm:w-44" data-testid="select-category">
              <SlidersHorizontal className="mr-2 h-4 w-4 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map(cat => (
                <SelectItem key={cat} value={cat} data-testid={`category-option-${cat}`}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-72" />)}
          </div>
        ) : !Array.isArray(products) || products.length === 0 ? (
          <div className="text-center py-24" data-testid="empty-products">
            <Package className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">조건에 맞는 상품이 없습니다.</p>
            <Button variant="outline" className="mt-4" onClick={() => { setSearch(""); setCategory("전체"); }} data-testid="button-reset-filters">
              필터 초기화
            </Button>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-4" data-testid="product-count">총 {products.length}개 상품</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {products.map(product => <ProductCard key={product.id} product={product} />)}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
