import { createFileRoute, Link } from "@tanstack/react-router";
import { ContentPage, seoHead } from "@/components/ContentPage";
import { GUIDES } from "@/lib/guias/content";

export const Route = createFileRoute("/guias/")({
  head: () => seoHead("Guías del autobús de Arroyo de la Encomienda · ArroyoBus", "Guías prácticas para moverse en bus por Arroyo: líneas, tarifas, BusCyL, transbordos con AUVASA, Búho nocturno y tiempo real."),
  component: () => (
    <ContentPage kicker="Guías" title="Guías para moverte en bus por Arroyo" intro="Explicaciones escritas por ArroyoBus para sacar partido al autobús urbano de Arroyo de la Encomienda y sus conexiones con Valladolid.">
      <ul className="grid gap-4 sm:grid-cols-2">
        {GUIDES.map((g) => (
          <li key={g.slug}>
            <Link to="/guias/$slug" params={{ slug: g.slug }} className="block h-full rounded-xl border border-border bg-card p-5 hover:border-primary transition-colors">
              <span className="text-2xl" aria-hidden>{g.emoji}</span>
              <h2 className="mt-2 font-semibold leading-snug">{g.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{g.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </ContentPage>
  ),
});
