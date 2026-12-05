import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Activity, Check, ExternalLink, KeyRound, Map, MessageCircle, Radio, RefreshCw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listSecretsStatus } from "@/lib/admin/settings.functions";

const LINKS = [
  { title: "Canal de Telegram", url: "https://t.me/arroyobus", icon: MessageCircle },
  { title: "Canal de WhatsApp", url: "https://whatsapp.com/channel/0029Vb8UC0KCBtx7VxjSsq2m", icon: MessageCircle },
  { title: "Bot de Telegram", url: "https://t.me/arroyobus_bot", icon: MessageCircle },
  { title: "Google Maps Platform", url: "https://console.cloud.google.com/google/maps-apis/overview", icon: Map },
  { title: "Google Search Console", url: "https://search.google.com/search-console", icon: Search },
  { title: "Posiciones · GTFS-RT", url: "/api/gtfs-rt/vehicle-positions?format=json", icon: Activity },
  { title: "Avisos · GTFS-RT", url: "/api/gtfs-rt/service-alerts?format=json", icon: Radio },
];

export default function AdminServices() {
  const fetchStatus = useServerFn(listSecretsStatus);
  const [list, setList] = useState<Array<{ name: string; present: boolean }> | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const refresh = useCallback(async () => {
    setLoading(true); setError("");
    try { setList(await fetchStatus()); }
    catch { setError("No se ha podido comprobar la configuración de los servicios."); }
    finally { setLoading(false); }
  }, [fetchStatus]);
  useEffect(() => { void refresh(); }, [refresh]);

  return <div className="grid gap-8 lg:grid-cols-2">
    <section aria-labelledby="services-title" className="min-w-0"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 id="services-title" className="flex items-center gap-2 font-display text-xl font-bold"><KeyRound className="size-5 text-primary" />Configuración de servicios</h2><Button variant="outline" disabled={loading} onClick={() => void refresh()}><RefreshCw className={loading ? "motion-safe:animate-spin" : ""} />Actualizar</Button></div>
      <p className="mb-4 text-sm text-muted-foreground">Solo se muestra si las claves están configuradas; sus valores permanecen privados.</p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {list === null && loading && <p role="status" className="text-sm text-muted-foreground">Comprobando servicios…</p>}
      <ul className="divide-y divide-border">{list?.map((item) => <li key={item.name} className="flex flex-wrap items-center justify-between gap-2 py-4"><span className="min-w-0 break-all font-mono text-xs">{item.name}</span><span className={`flex items-center gap-1 text-xs font-semibold ${item.present ? "text-primary" : "text-destructive"}`}>{item.present ? <Check className="size-4" /> : <X className="size-4" />}{item.present ? "Configurado" : "Sin configurar"}</span></li>)}</ul>
    </section>
    <section aria-labelledby="connectors-title" className="min-w-0 border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"><h2 id="connectors-title" className="mb-5 font-display text-xl font-bold">Accesos a servicios</h2><ul className="divide-y divide-border">{LINKS.map((item) => <li key={item.title}><Button asChild variant="ghost" className="h-auto min-h-14 w-full justify-start whitespace-normal px-0 text-left"><a href={item.url} target="_blank" rel="noopener noreferrer"><item.icon className="shrink-0 text-primary" /><span className="min-w-0 flex-1">{item.title}</span><ExternalLink className="shrink-0 text-muted-foreground" /><span className="sr-only">Abrir en otra pestaña</span></a></Button></li>)}</ul></section>
  </div>;
}
