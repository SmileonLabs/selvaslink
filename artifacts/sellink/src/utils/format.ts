export function formatKRW(amount: number): string {
  return "₩" + amount.toLocaleString("ko-KR");
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}.${m}.${day}`;
}

export function formatFollowers(n: number): string {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
  if (n >= 1000) return (n / 1000).toFixed(0) + "K";
  return n.toString();
}

export function formatPercent(n: number): string {
  return n.toFixed(1) + "%";
}

export function formatNumber(n: number): string {
  return n.toLocaleString("ko-KR");
}
