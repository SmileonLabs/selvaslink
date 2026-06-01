export function formatPrice(price: number): string {
  return `₩${price.toLocaleString("ko-KR")}`;
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
}

export function formatFollowers(count: number): string {
  if (count >= 10000) {
    return `${(count / 10000).toFixed(1).replace(/\.0$/, '')}만`;
  }
  return count.toLocaleString("ko-KR");
}

export function formatPlatform(platform: string): string {
  const map: Record<string, string> = {
    instagram: "인스타그램",
    youtube: "유튜브",
    tiktok: "틱톡",
    blog: "블로그",
  };
  return map[platform] || platform;
}

export function formatStockStatus(status: string): string {
   const map: Record<string, string> = {
     in_stock: "재고있음",
     low_stock: "품절임박",
     out_of_stock: "품절"
   }
   return map[status] || status;
}
