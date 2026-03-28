import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface BackButtonProps {
  label?: string;
  to?: string;
  variant?: "overlay" | "inline";
}

export default function BackButton({ label = "Volver", to, variant = "overlay" }: BackButtonProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (to) {
      navigate(to);
    } else {
      navigate(-1);
    }
  };

  if (variant === "inline") {
    return (
      <button
        onClick={handleClick}
        className="group flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-all duration-300"
      >
        <span className="flex items-center justify-center w-8 h-8 rounded-full border border-border bg-card/50 group-hover:bg-primary group-hover:border-primary group-hover:text-primary-foreground transition-all duration-300">
          <ArrowLeft className="w-4 h-4" />
        </span>
        {label}
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      className="group flex items-center gap-2.5 text-sm bg-card/40 backdrop-blur-lg text-foreground pl-3 pr-5 py-2.5 rounded-full border border-border/50 hover:bg-card/70 hover:border-primary/30 shadow-lg shadow-background/20 transition-all duration-300"
    >
      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/15 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
        <ArrowLeft className="w-3.5 h-3.5" />
      </span>
      {label}
    </button>
  );
}
