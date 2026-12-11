import { Link } from "react-router-dom";

export default function PieDePagina() {
  return (
    <footer className="bg-card border-t border-border mt-6">
      <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col md:flex-row gap-4 md:items-center justify-between text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} Puerto Cisnes Turismo</p>
        <nav className="flex flex-wrap gap-x-5 gap-y-2">
          <Link to="/buscar" className="hover:text-foreground">Explorar todo</Link>
          <Link to="/galeria" className="hover:text-foreground">Galería de fotos</Link>
          <Link to="/para-negocios" className="hover:text-foreground">Para negocios</Link>
          <Link to="/login" className="hover:text-foreground">Iniciar sesión</Link>
          <Link to="/privacidad" className="hover:text-foreground">Privacidad</Link>
          <Link to="/terminos" className="hover:text-foreground">Términos</Link>
        </nav>
      </div>
    </footer>
  );
}
