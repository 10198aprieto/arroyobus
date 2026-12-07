import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ContentPage, seoHead } from "@/components/ContentPage";
import { slugForStop } from "@/data/stop-slugs";
import { hhmm, lineInfo, SERVICE_LABELS, SERVICE_ORDER } from "@/lib/lines";

export const Route = createFileRoute("/linea/$id")({
  loader: ({ params }) => {
    const info = lineInfo(params.id);
    if (!info) throw notFound();
    return info;
  },
  head: ({ loaderData }) => loaderData
    ? seoHead(`${loaderData.meta.name}: paradas y horarios · ArroyoBus`, `${loaderData.meta.name} (${loaderData.meta.desc}): ${loaderData.stops.length} paradas, primer y último autobús y número de viajes por tipo de día.`)
    : { meta: [{ title: "Línea no encontrada · ArroyoBus" }, { name: "robots", content: "noindex" }] },
  component: LineaPage,
  notFoundComponent: () => <ContentPage title="Línea no encontrada"><Link to="/lineas" className="underline">Ver todas las líneas</Link></ContentPage>,
  errorComponent: () => <ContentPage title="No se pudo cargar la línea"><Link to="/lineas" className="underline">Ver todas las líneas</Link></ContentPage>,
});

function LineaPage() {
  const { meta, summary, stops } = Route.useLoaderData();
  const services = SERVICE_ORDER.filter((s) => summary.svc[s]);
  return (
    <ContentPage kicker="Línea" title={meta.name} intro={`${meta.desc}. Destinos: ${summary.heads.join(" / ")}.`}>
      <div className="h-2 rounded-full" style={{ background: meta.color }} aria-hidden />
      <section>
        <h2 className="text-xl font-semibold mb-3">Horario del servicio</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-border rounded-lg">
            <thead className="bg-muted"><tr><th className="text-left p-2">Día</th><th className="p-2">Viajes</th><th className="p-2">Primer paso</th><th className="p-2">Último paso</th></tr></thead>
            <tbody>
              {services.map((s) => {
                const v = summary.svc[s];
                if (!v) return null;
                return <tr key={s} className="border-t border-border"><td className="p-2">{SERVICE_LABELS[s] ?? s}</td><td className="p-2 text-center tabular-nums">{v.trips}</td><td className="p-2 text-center tabular-nums">{hhmm(v.first)}</td><td className="p-2 text-center tabular-nums">{hhmm(v.last)}</td></tr>;
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">Primer y último paso por cualquiera de sus paradas, según el horario programado vigente. {services.length < 3 ? "La línea no circula los días que no aparecen en la tabla." : ""}</p>
      </section>
      <section>
        <h2 className="text-xl font-semibold mb-3">Paradas ({stops.length})</h2>
        <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm list-disc pl-5">
          {stops.map((s) => {
            const slug = slugForStop(s.id);
            return <li key={s.id}>{slug ? <Link to="/parada/$slug" params={{ slug }} className="underline">{s.name}</Link> : s.name} <span className="text-muted-foreground">· {s.desc}</span></li>;
          })}
        </ul>
      </section>
      <p className="text-sm"><Link to="/app" className="underline">Ver llegadas en tiempo real</Link> · <Link to="/guias/$slug" params={{ slug: "horarios-laborables-sabados-festivos" }} className="underline">Cómo leer los horarios</Link></p>
    </ContentPage>
  );
}
