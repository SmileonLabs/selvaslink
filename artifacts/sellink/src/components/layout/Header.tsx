import { Bell, Menu } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";

interface HeaderProps {
  title: string;
  onMenuClick?: () => void;
}

export function Header({ title, onMenuClick }: HeaderProps) {
  const { currentUser } = useAuth();

  return (
    <header className="h-14 shrink-0 flex items-center justify-between px-4 sm:px-6 bg-card border-b border-border">
      <div className="flex items-center gap-3 min-w-0">
        <button
          data-testid="button-menu"
          onClick={onMenuClick}
          className="lg:hidden w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors shrink-0"
        >
          <Menu size={17} />
        </button>
        <h1 className="text-sm sm:text-base font-semibold text-foreground truncate">{title}</h1>
      </div>
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          data-testid="button-notifications"
          className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors relative"
        >
          <Bell size={16} />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary" />
        </button>
        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
          <span className="text-xs font-bold text-primary-foreground">
            {currentUser?.name?.[0] ?? "U"}
          </span>
        </div>
      </div>
    </header>
  );
}
