import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ContentPage, seoHead } from "@/components/ContentPage";
import { GUIDES, guideBySlug } from "@/lib/guias/content";

export const Route = createFileRoute("/guias/$slug")({
  loader: ({ params }) => {
    const guide = guideBySlug(params.slug);
    if (!guide) throw notFound();
    return { guide };
  },
  head: ({ loaderData }) => loaderData
    ? seoHead(`${loaderData.guide.title} · ArroyoBus`, loaderData.guide.summary)
    : { meta: [{ title: "Guía no encontrada · ArroyoBus" }, { name: "robots", content: "noindex" }] },
  component: GuidePage,
  notFoundComponent: () => (
    <ContentPage title="Guía no encontrada"><Link to="/guias" className="underline">Ver todas las guías</Link></ContentPage>
  ),
  errorComponent: () => <ContentPage title="No se pudo cargar la guía"><Link to="/guias" className="underline">Volver a las guías</Link></ContentPage>,
});

function GuidePage() {
  const { guide } = Route.useLoaderData();
  const others = GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 3);
  return (
    <ContentPage kicker={`${guide.emoji} Guía`} title={guide.title} intro={guide.summary}>
      <article className="space-y-8">
        {guide.sections.map((s) => (
          <section key={s.h}>
            <h2 className="text-xl font-semibold mb-2">{s.h}</h2>
            {s.p.map((t, i) => <p key={i} className="mb-3">{t}</p>)}
            {s.list && <ul className="list-disc pl-5 space-y-1.5">{s.list.map((t) => <li key={t}>{t}</li>)}</ul>}
          </section>
        ))}
      </article>
      {guide.links && (
        <div className="flex flex-wrap gap-2">
          {guide.links.map((l) => {
            const cls = "px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold";
            if ("guide" in l) return <Link key={l.label} to="/guias/$slug" params={{ slug: l.guide }} className={cls}>{l.label}</Link>;
            if ("line" in l) return <Link key={l.label} to="/linea/$id" params={{ id: l.line }} className={cls}>{l.label}</Link>;
            return <Link key={l.label} to={l.to} className={cls}>{l.label}</Link>;
          })}
        </div>
      )}
      <aside className="border-t border-border pt-6">
        <h2 className="text-sm font-semibold mb-3">Otras guías</h2>
        <ul className="space-y-2 text-sm">
          {others.map((g) => <li key={g.slug}><Link to="/guias/$slug" params={{ slug: g.slug }} className="underline">{g.emoji} {g.title}</Link></li>)}
        </ul>
      </aside>
    </ContentPage>
  );
}
