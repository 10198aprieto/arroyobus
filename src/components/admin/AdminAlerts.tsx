import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, Eye, Loader2, MapPin, Plus, Radio, RefreshCw, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { createAlert, listAlertsAdmin, deactivateAlert, CAUSE_LABELS, EFFECT_LABELS, CAUSES, EFFECTS } from "@/lib/admin/alerts.functions";
import { alertStatus, normalizedSearch, publicationFeedback, validateAlertDates, type AdminAlert, type AlertStatus } from "@/lib/admin/presentation";
import stopsData from "@/data/stops.json";

const STOPS = stopsData as Array<{ id: string; name: string }>;
const ROUTES = ["Roja", "Azul", "Verde", "Buho"];
const STATUS_LABELS = { active: "Activo", scheduled: "Programado", ended: "Finalizado" };
const selectClass = "min-h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm text-foreground";

export default function AdminAlerts() {
  const create = useServerFn(createAlert);
  const list = useServerFn(listAlertsAdmin);
  const deactivate = useServerFn(deactivateAlert);
  const [items, setItems] = useState<AdminAlert[] | null>(null);
  const [now, setNow] = useState(0);
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState("");
  const [header, setHeader] = useState("");
  const [description, setDescription] = useState("");
  const [cause, setCause] = useState<typeof CAUSES[number]>("CONSTRUCTION");
  const [effect, setEffect] = useState<typeof EFFECTS[number]>("DETOUR");
  const [stopIds, setStopIds] = useState<string[]>([]);
  const [routeIds, setRouteIds] = useState<string[]>([]);
  const [url, setUrl] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [stopSearch, setStopSearch] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<AlertStatus | "all">("active");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [confirmDeactivate, setConfirmDeactivate] = useState<AdminAlert | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true); setListError("");
    try { setItems(await list() as AdminAlert[]); setNow(Date.now()); }
    catch { setListError("No se han podido cargar los avisos. Vuelve a intentarlo."); }
    finally { setLoading(false); }
  }, [list]);
  useEffect(() => { void refresh(); const timer = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(timer); }, [refresh]);

  const requestPublication = (e: React.FormEvent) => {
    e.preventDefault(); setFeedback(null);
    const dateError = validateAlertDates(startsAt, endsAt);
    if (dateError) { setFeedback({ ok: false, text: dateError }); return; }
    if (!header.trim()) { setFeedback({ ok: false, text: "Escribe un título para el aviso." }); return; }
    setConfirmPublish(true);
  };

  const publish = async () => {
    const dateError = validateAlertDates(startsAt, endsAt);
    if (dateError) { setFeedback({ ok: false, text: dateError }); setConfirmPublish(false); return; }
    setBusy(true); setFeedback(null);
    try {
      const result = await create({ data: { header, description, cause, effect, stop_ids: stopIds, route_ids: routeIds, ...(url.trim() ? { url: url.trim() } : {}), ...(startsAt ? { starts_at: new Date(startsAt).toISOString() } : {}), ...(endsAt ? { ends_at: new Date(endsAt).toISOString() } : {}) } });
      if (!result.ok) { setFeedback({ ok: false, text: `No se ha publicado el aviso. ${result.error}` }); return; }
      setFeedback({ ok: true, text: publicationFeedback(result) });
      if (result.scheduled) setFilter("scheduled");
      setHeader(""); setDescription(""); setStopIds([]); setRouteIds([]); setUrl(""); setStartsAt(""); setEndsAt(""); setStopSearch("");
      await refresh();
    } catch { setFeedback({ ok: false, text: "No hemos podido confirmar la publicación. Actualiza la lista antes de reintentarlo para evitar duplicados." }); }
    finally { setBusy(false); setConfirmPublish(false); }
  };

  const endAlert = async () => {
    if (!confirmDeactivate) return;
    setBusy(true); setFeedback(null);
    try {
      const result = await deactivate({ data: { id: confirmDeactivate.id } });
      if (!result.ok) { setFeedback({ ok: false, text: `No se ha desactivado el aviso. ${result.error}` }); return; }
      setFeedback({ ok: true, text: "Aviso desactivado." }); await refresh();
    } catch { setFeedback({ ok: false, text: "No se ha podido desactivar el aviso. Vuelve a intentarlo." }); }
    finally { setBusy(false); setConfirmDeactivate(null); }
  };

  const counts = { active: 0, scheduled: 0, ended: 0 };
  for (const item of items ?? []) counts[alertStatus(item, now)]++;
  const visible = (items ?? []).filter((item) => (filter === "all" || alertStatus(item, now) === filter) && normalizedSearch(`${item.header} ${item.description} ${item.route_ids.join(" ")}`).includes(normalizedSearch(search)));
  const filteredStops = normalizedSearch(stopSearch) ? STOPS.filter((stop) => normalizedSearch(`${stop.id} ${stop.name}`).includes(normalizedSearch(stopSearch))).slice(0, 20) : [];

  const preview = <div className="space-y-3 break-words">
    <div className="flex items-center gap-2 text-xs font-semibold uppercase text-primary"><Radio className="size-4" />Aviso de servicio</div>
    <h3 className="font-display text-xl font-bold">{header.trim() || "Título del aviso"}</h3>
    <p className="whitespace-pre-wrap text-sm text-muted-foreground">{description || "Descripción del aviso"}</p>
    <div className="flex flex-wrap gap-2 text-xs"><span className="rounded-md bg-muted px-2 py-1">{CAUSE_LABELS[cause]}</span><span className="rounded-md bg-muted px-2 py-1">{EFFECT_LABELS[effect]}</span></div>
    <p className="text-sm">{routeIds.length ? `Líneas: ${routeIds.map((id) => id === "Buho" ? "Búho" : id).join(", ")}` : "Todas las líneas"}</p>
    {stopIds.length > 0 && <p className="text-sm text-muted-foreground">{stopIds.map((id) => STOPS.find((stop) => stop.id === id)?.name ?? id).join(" · ")}</p>}
    <p className="text-xs text-muted-foreground">{startsAt ? `Desde ${new Date(startsAt).toLocaleString("es-ES")}` : "Publicación inmediata"}</p>
    <p className="text-xs text-muted-foreground">{endsAt ? `Hasta ${new Date(endsAt).toLocaleString("es-ES")}` : "Sin fecha de finalización"}</p>
    {url && <p className="break-all text-xs text-muted-foreground">{url}</p>}
  </div>;

  return <div className="space-y-8">
    <div className="grid grid-cols-3 divide-x divide-border border-y border-border py-5">
      {(Object.keys(counts) as AlertStatus[]).map((key) => <div key={key} className="px-3 first:pl-0"><p className="font-display text-3xl font-bold">{items ? counts[key] : "—"}</p><p className="mt-1 text-xs text-muted-foreground">{key === "active" ? "Activos" : key === "scheduled" ? "Programados" : "Finalizados"}</p></div>)}
    </div>
    {feedback && <p role={feedback.ok ? "status" : "alert"} className={`rounded-md border p-3 text-sm ${feedback.ok ? "border-primary/30 bg-primary/5 text-foreground" : "border-destructive/30 bg-destructive/5 text-destructive"}`}>{feedback.text}</p>}
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section aria-labelledby="new-alert-title" className="min-w-0">
        <h2 id="new-alert-title" className="mb-5 flex items-center gap-2 font-display text-xl font-bold"><Plus className="size-5 text-primary" />Nuevo aviso</h2>
        <form onSubmit={requestPublication} className="space-y-5">
          <fieldset disabled={busy} className="space-y-5 disabled:opacity-70">
            <div className="space-y-2"><label htmlFor="alert-header" className="text-sm font-semibold">Título del aviso <span className="text-destructive">*</span></label><Input id="alert-header" value={header} onChange={(e) => setHeader(e.target.value)} required maxLength={200} placeholder="Desvío por obras en Avenida de Castilla" className="min-h-11" /><p className="text-right text-xs text-muted-foreground">{header.length}/200</p></div>
            <div className="space-y-2"><label htmlFor="alert-description" className="text-sm font-semibold">Descripción</label><Textarea id="alert-description" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={2000} rows={4} placeholder="Qué cambia, a quién afecta y hasta cuándo." /><p className="text-right text-xs text-muted-foreground">{description.length}/2000</p></div>
            <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><label htmlFor="alert-cause" className="text-sm font-semibold">Causa</label><select id="alert-cause" value={cause} onChange={(e) => { const value = CAUSES.find((item) => item === e.target.value); if (value) setCause(value); }} className={selectClass}>{CAUSES.map((value) => <option key={value} value={value}>{CAUSE_LABELS[value]}</option>)}</select></div><div className="space-y-2"><label htmlFor="alert-effect" className="text-sm font-semibold">Efecto</label><select id="alert-effect" value={effect} onChange={(e) => { const value = EFFECTS.find((item) => item === e.target.value); if (value) setEffect(value); }} className={selectClass}>{EFFECTS.map((value) => <option key={value} value={value}>{EFFECT_LABELS[value]}</option>)}</select></div></div>
            <fieldset><legend className="mb-2 text-sm font-semibold">Líneas afectadas</legend><div className="flex flex-wrap gap-x-5 gap-y-1">{ROUTES.map((route) => <label key={route} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm"><Checkbox checked={routeIds.includes(route)} onCheckedChange={(checked) => setRouteIds(checked ? [...routeIds, route] : routeIds.filter((value) => value !== route))} />{route === "Buho" ? "Búho" : route}</label>)}</div></fieldset>
            <div className="space-y-2"><label htmlFor="alert-stop-search" className="text-sm font-semibold">Paradas afectadas</label><Input id="alert-stop-search" value={stopSearch} onChange={(e) => setStopSearch(e.target.value)} placeholder="Buscar por nombre o número" className="min-h-11" />
              {filteredStops.length > 0 && <div className="max-h-48 overflow-y-auto rounded-md border border-border">{filteredStops.map((stop) => <label key={stop.id} className="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2 text-sm hover:bg-accent"><Checkbox checked={stopIds.includes(stop.id)} onCheckedChange={(checked) => setStopIds(checked ? [...stopIds, stop.id] : stopIds.filter((value) => value !== stop.id))} /><span className="text-xs text-muted-foreground">{stop.id}</span><span className="min-w-0 break-words">{stop.name}</span></label>)}</div>}
              {stopSearch && filteredStops.length === 0 && <p className="text-sm text-muted-foreground">No hay paradas coincidentes.</p>}
              <ul className="space-y-1">{stopIds.map((stopId) => <li key={stopId} className="flex items-center gap-2 border-b border-border text-sm"><MapPin className="size-4 shrink-0 text-primary" /><span className="min-w-0 flex-1 break-words">{STOPS.find((stop) => stop.id === stopId)?.name ?? stopId}</span><Button type="button" variant="ghost" size="icon" className="size-11 shrink-0" aria-label={`Quitar parada ${stopId}`} onClick={() => setStopIds(stopIds.filter((value) => value !== stopId))}><X /></Button></li>)}</ul>
            </div>
            <div className="space-y-2"><label htmlFor="alert-start" className="text-sm font-semibold">Fecha de inicio (opcional)</label><Input id="alert-start" type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} aria-describedby="alert-start-help" className="min-h-11 min-w-0" /><p id="alert-start-help" className="text-xs text-muted-foreground">Sin fecha: publicar ahora. Horas en la zona de tu dispositivo.</p></div>
            <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><label htmlFor="alert-url" className="text-sm font-semibold">Enlace adicional</label><Input id="alert-url" type="url" maxLength={500} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" className="min-h-11" /></div><div className="space-y-2"><label htmlFor="alert-end" className="text-sm font-semibold">Finalización</label><Input id="alert-end" type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className="min-h-11 min-w-0" /></div></div>
          </fieldset>
          <Button type="submit" disabled={busy || !header.trim()} className="min-h-11 w-full sm:w-auto">{busy ? <Loader2 className="motion-safe:animate-spin" /> : <Eye />}{startsAt ? "Revisar y programar" : "Revisar y publicar"}</Button>
        </form>
      </section>
      <aside aria-label="Vista previa del aviso" className="min-w-0 border-t border-border pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"><p className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground"><Eye className="size-4" />Vista previa</p>{preview}</aside>
    </div>
    <section aria-labelledby="alert-list-title" className="border-t border-border pt-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 id="alert-list-title" className="font-display text-xl font-bold">Avisos publicados</h2><Button variant="outline" className="min-h-11" disabled={loading} onClick={() => void refresh()}><RefreshCw className={loading ? "motion-safe:animate-spin" : ""} />Actualizar</Button></div>
      <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]"><div className="relative"><Search className="absolute left-3 top-3.5 size-4 text-muted-foreground" /><Input aria-label="Buscar avisos" placeholder="Buscar aviso o línea" value={search} onChange={(e) => setSearch(e.target.value)} className="min-h-11 pl-9" /></div><select aria-label="Filtrar avisos por estado" value={filter} onChange={(e) => { const value = e.target.value; if (value === "all" || value === "active" || value === "scheduled" || value === "ended") setFilter(value); }} className={selectClass}><option value="active">Activos</option><option value="scheduled">Programados</option><option value="ended">Finalizados</option><option value="all">Todos</option></select></div>
      {listError && <p role="alert" className="py-3 text-sm text-destructive">{listError}</p>}
      {items === null && loading && <p role="status" className="py-8 text-sm text-muted-foreground">Cargando avisos…</p>}
      {items !== null && visible.length === 0 && <div className="flex items-center gap-3 border-y border-border py-8 text-muted-foreground"><Check className="size-5" /><p className="text-sm">{search ? "No hay avisos que coincidan con tu búsqueda." : "No hay avisos en este estado."}</p></div>}
      <ul className="divide-y divide-border">{visible.map((item) => <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 py-5"><div className="min-w-0 flex-1 basis-56"><div className="flex flex-wrap items-center gap-2"><h3 className="break-words text-sm font-semibold">{item.header}</h3><span className={`rounded-md px-2 py-1 text-xs ${alertStatus(item, now) === "active" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{STATUS_LABELS[alertStatus(item, now)]}</span></div><p className="mt-2 whitespace-pre-wrap break-words text-sm text-muted-foreground">{item.description}</p><p className="mt-2 text-xs text-muted-foreground">{EFFECT_LABELS[item.effect] ?? item.effect}{item.route_ids.length ? ` · ${item.route_ids.join(", ")}` : " · Todas las líneas"}{` · Desde ${new Date(item.starts_at).toLocaleString("es-ES")}`}{item.ends_at ? ` · Hasta ${new Date(item.ends_at).toLocaleString("es-ES")}` : " · Sin fecha de fin"}</p></div>{item.active && <Button variant="outline" className="min-h-11 text-destructive" disabled={busy} onClick={() => setConfirmDeactivate(item)}><Trash2 />Desactivar</Button>}</li>)}</ul>
    </section>
    <Dialog open={confirmPublish} onOpenChange={(open) => { if (!busy) setConfirmPublish(open); }}><DialogContent className="max-h-[85dvh] overflow-y-auto"><DialogHeader><DialogTitle>{startsAt ? "¿Programar este aviso?" : "¿Publicar este aviso?"}</DialogTitle><DialogDescription>{startsAt ? "Se mostrará en la web a partir de la fecha de inicio. Telegram y las notificaciones esperarán a la siguiente comprobación automática; no se enviarán ahora." : "Se publicará en la web y se intentará enviar a Telegram y a los dispositivos con notificaciones activadas."}</DialogDescription></DialogHeader>{preview}<DialogFooter className="gap-2"><Button variant="outline" disabled={busy} onClick={() => setConfirmPublish(false)}>Seguir editando</Button><Button disabled={busy} onClick={() => void publish()}>{busy ? <Loader2 className="motion-safe:animate-spin" /> : <Radio />}{busy ? "Guardando…" : startsAt ? "Confirmar programación" : "Confirmar publicación"}</Button></DialogFooter></DialogContent></Dialog>
    <Dialog open={confirmDeactivate !== null} onOpenChange={(open) => { if (!open && !busy) setConfirmDeactivate(null); }}><DialogContent><DialogHeader><DialogTitle>¿Desactivar el aviso?</DialogTitle><DialogDescription>Dejará de mostrarse como aviso activo. El mensaje ya enviado a Telegram no se eliminará.</DialogDescription></DialogHeader><p className="break-words text-sm font-semibold">{confirmDeactivate?.header}</p><DialogFooter className="gap-2"><Button variant="outline" disabled={busy} onClick={() => setConfirmDeactivate(null)}>Cancelar</Button><Button variant="destructive" disabled={busy} onClick={() => void endAlert()}>{busy ? <Loader2 className="motion-safe:animate-spin" /> : <Trash2 />}Desactivar aviso</Button></DialogFooter></DialogContent></Dialog>
  </div>;
}
