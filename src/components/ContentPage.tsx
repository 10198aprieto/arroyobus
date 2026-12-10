import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

export const CONTENT_NAV = [
  { to: "/guias", label: "Guías" },
  { to: "/lineas", label: "Líneas" },
  { to: "/paradas", label: "Paradas" },
  { to: "/preguntas-frecuentes", label: "Preguntas" },
  { to: "/sobre-nosotros", label: "Sobre ArroyoBus" },
] as const;

export function ContentPage({ kicker, title, intro, children }: { kicker?: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <nav aria-label="Secciones" className="max-w-3xl mx-auto px-5 py-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <Link to="/" className="inline-flex items-center gap-1 font-bold"><ArrowLeft className="w-4 h-4" /> ArroyoBus</Link>
          {CONTENT_NAV.map((n) => (
            <Link key={n.to} to={n.to} className="text-muted-foreground hover:text-foreground" activeProps={{ className: "text-foreground font-semibold" }}>{n.label}</Link>
          ))}
        </nav>
      </header>
      <main className="max-w-3xl mx-auto px-5 py-10">
        {kicker && <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">{kicker}</p>}
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">{title}</h1>
        {intro && <p className="mt-4 text-lg text-muted-foreground leading-relaxed">{intro}</p>}
        <div className="mt-8 space-y-8 leading-relaxed">{children}</div>
      </main>
      <footer className="max-w-3xl mx-auto px-5 pb-12 pt-6 border-t border-border text-xs text-muted-foreground flex flex-wrap gap-x-3 gap-y-1">
        <span>© {new Date().getFullYear()} Mateo Fernández Prieto · Proyecto independiente</span>
        <Link to="/contacto" className="underline">Contacto</Link>
        <Link to="/aviso-legal" className="underline">Aviso legal</Link>
        <Link to="/politica-privacidad" className="underline">Privacidad</Link>
        <Link to="/condiciones-servicio" className="underline">Condiciones del Servicio</Link>
      </footer>
    </div>
  );
}

export function seoHead(title: string, description: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
