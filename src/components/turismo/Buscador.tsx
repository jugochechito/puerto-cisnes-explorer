import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

interface Props {
  valorInicial?: string;
  grande?: boolean;
  autoFocus?: boolean;
  /** Si se pasa, se llama en cada tecla (búsqueda en vivo) en lugar de navegar. */
  onCambio?: (q: string) => void;
}

export default function Buscador({ valorInicial = "", grande = false, autoFocus = false, onCambio }: Props) {
  const navigate = useNavigate();
  const [q, setQ] = useState(valorInicial);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const limpio = q.trim();
    navigate(limpio ? `/buscar?q=${encodeURIComponent(limpio)}` : "/buscar");
  };

  return (
    <form onSubmit={enviar} role="search" className="w-full">
      <label htmlFor="buscador" className="sr-only">Buscar en Puerto Cisnes</label>
      <div
        className={`flex items-center gap-2 bg-card rounded-full shadow-lg ring-1 ring-black/5 focus-within:ring-2 focus-within:ring-primary ${
          grande ? "pl-5 pr-1.5 py-1.5" : "pl-4 pr-1 py-1"
        }`}
      >
        <Search className={`${grande ? "w-5 h-5" : "w-4 h-4 hidden sm:block"} text-muted-foreground shrink-0`} aria-hidden="true" />
        <input
          id="buscador"
          type="search"
          value={q}
          autoFocus={autoFocus}
          autoComplete="off"
          onChange={(e) => {
            setQ(e.target.value);
            onCambio?.(e.target.value);
          }}
          placeholder={grande ? "¿Qué buscas? Hamburguesas, cabañas, kayak…" : "Buscar lugares, comida…"}
          className={`flex-1 min-w-0 bg-transparent outline-none text-foreground placeholder:text-muted-foreground ${
            grande ? "text-base md:text-lg py-2" : "text-sm py-1.5"
          }`}
        />
        <button
          type="submit"
          className={`shrink-0 rounded-full bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity ${
            grande ? "px-5 md:px-7 py-2.5 md:py-3 text-sm md:text-base" : "px-3 sm:px-4 py-1.5 text-sm"
          }`}
        >
          {grande ? "Buscar" : (
            <>
              <Search className="w-4 h-4 sm:hidden" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Buscar</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
