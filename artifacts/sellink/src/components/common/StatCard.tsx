import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, type LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  iconColor?: string;
  trend?: { value: number; label?: string };
  suffix?: string;
  className?: string;
}

export function StatCard({ label, value, icon: Icon, iconColor = "text-primary", trend, suffix, className }: StatCardProps) {
  return (
    <div className={cn("bg-card border border-card-border rounded-xl p-5 flex flex-col gap-3", className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground font-medium">{label}</span>
        {Icon && (
          <div className={cn("w-9 h-9 rounded-lg bg-muted flex items-center justify-center", iconColor)}>
            <Icon size={18} />
          </div>
        )}
      </div>
      <div className="flex items-end justify-between gap-2">
        <div className="text-2xl font-bold text-foreground tabular-nums">
          {value}{suffix && <span className="text-base font-medium ml-0.5 text-muted-foreground">{suffix}</span>}
        </div>
        {trend && (
          <div className={cn("flex items-center gap-1 text-xs font-medium pb-0.5", trend.value >= 0 ? "text-emerald-600" : "text-destructive")}>
            {trend.value >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {Math.abs(trend.value)}%{trend.label && <span className="text-muted-foreground ml-1">{trend.label}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
