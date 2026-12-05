import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import { supabase } from "@/integrations/supabase/client";
import { computeWrapped, LIVE_FROM, YEAR_END, type LiveRow } from "@/lib/wrapped/stats";

const Wrapped = lazy(() => import("@/components/wrapped/Wrapped"));

export const Route = createFileRoute("/wrapped-2026")({
  head: () => ({
    meta: [
      { title: "ArroyoBus Wrapped 2026 — Un año entero en movimiento" },
      { name: "description", content: "Descubre cómo ha sido el año 2026 de ArroyoBus: la parada estrella, la línea protagonista, las visitas y mucho más." },
      { property: "og:title", content: "ArroyoBus Wrapped 2026" },
      { property: "og:description", content: "Un año entero en movimiento. Descubre el resumen de ArroyoBus en 2026." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#111111" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Anton&display=swap" },
    ],
  }),
  component: WrappedPage,
});

function madridToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
}

function WrappedPage() {
  const q = useQuery({
    queryKey: ["wrapped-2026"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_wrapped_stats", { _from: LIVE_FROM, _to: YEAR_END });
      const rows: LiveRow[] = error || !data ? [] : (data as LiveRow[]);
      return computeWrapped(rows, madridToday());
    },
    staleTime: 60_000,
  });
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-wr-ink" />}>
      <Wrapped stats={q.data ?? null} loading={q.isPending} />
    </Suspense>
  );
}
