import { createFileRoute, Link } from "@tanstack/react-router";
import { ContentPage, seoHead } from "@/components/ContentPage";
import { ROUTES } from "@/data/routes";
import { lineInfo } from "@/lib/lines";

export const Route = createFileRoute("/lineas")({
  head: () => seoHead("Líneas de autobús de Arroyo de la Encomienda · ArroyoBus", "Las líneas Azul, Roja, Verde y Búho de Arroyo de la Encomienda: recorrido, paradas, primer y último bus y número de viajes."),
  component: Lineas,
});

function Lineas() {
  return (
    <ContentPage kicker="Líneas" title="Líneas de autobús de Arroyo de la Encomienda" intro="El servicio urbano de Arroyo tiene cuatro líneas que conectan sus barrios con Valladolid. Elige una para ver su recorrido, sus paradas y su horario.">
      <ul className="space-y-3">
        {ROUTES.map((r) => {
          const info = lineInfo(r.id);
          return (
            <li key={r.id}>
              <Link to="/linea/$id" params={{ id: r.id }} className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 hover:border-primary transition-colors">
                <span className="w-3 self-stretch rounded-full shrink-0" style={{ background: r.color }} aria-hidden />
                <div className="min-w-0">
                  <h2 className="font-semibold">{r.name}</h2>
                  <p className="text-sm text-muted-foreground">{r.desc}{info ? ` · ${info.stops.length} paradas` : ""}</p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-muted-foreground">Las cuatro líneas comparten autobuses: un mismo vehículo puede alternar viajes de distintas líneas a lo largo del día.</p>
    </ContentPage>
  );
}
