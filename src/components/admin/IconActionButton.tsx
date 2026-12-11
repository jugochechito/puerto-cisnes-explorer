import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface IconActionButtonProps {
  icon: LucideIcon;
  onClick?: () => void;
  variant?: "default" | "primary" | "destructive";
  title?: string;
  className?: string;
}

const variantClasses: Record<NonNullable<IconActionButtonProps["variant"]>, string> = {
  default: "bg-muted/50 hover:bg-muted text-foreground",
  primary: "bg-primary/10 hover:bg-primary/20 text-primary",
  destructive: "bg-destructive/10 hover:bg-destructive/20 text-destructive",
};

export default function IconActionButton({ icon: Icon, onClick, variant = "default", title, className }: IconActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={cn("p-2.5 rounded-lg transition-colors shrink-0", variantClasses[variant], className)}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
}
