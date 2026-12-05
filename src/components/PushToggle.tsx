import { useEffect, useId, useState } from "react";
import { Bell, BellOff, Check, Loader2, MapPin, RefreshCw, Save, Send, X } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { VAPID_PUBLIC_KEY } from "@/lib/push/config";
import { savePushSubscription, deletePushSubscription } from "@/lib/push/push.functions";
import { MAX_PUSH_STOPS, PUSH_PREFERENCES_KEY, normalizePreferences, requirePushSuccess, pushErrorMessage, withPushTimeout, type PushPreferences } from "@/lib/push/preferences";
import { loadPlaces } from "@/lib/favorites";
import stopsData from "@/data/stops.json";

const STOPS = (stopsData as Array<{ id: string; name: string }>).slice().sort((a, b) => a.name.localeCompare(b.name, "es"));
type State = "loading" | "unsupported" | "iframe" | "ios-install" | "denied" | "off" | "on";
const searchText = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function b64ToBytes(b64: string) {
  const s = atob((b64 + "=".repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

async function registration() {
  const reg = await navigator.serviceWorker.register("/sw-push.js");
  if (reg.active) return reg;
  // A subscription requires an activated worker, not merely a registered one.
  await new Promise<void>((resolve, reject) => {
    const worker = reg.installing ?? reg.waiting;
    if (!worker) { reject(new Error("No se han preparado las notificaciones. Vuelve a intentarlo.")); return; }
    const timeout = window.setTimeout(() => { worker.removeEventListener("statechange", check); reject(new Error("Las notificaciones tardan en prepararse. Vuelve a intentarlo.")); }, 15000);
    function check() {
      if (worker?.state === "activated") { clearTimeout(timeout); worker.removeEventListener("statechange", check); resolve(); }
      else if (worker?.state === "redundant") { clearTimeout(timeout); worker.removeEventListener("statechange", check); reject(new Error("No se han preparado las notificaciones. Vuelve a intentarlo.")); }
    }
    worker.addEventListener("statechange", check);
    check();
  });
  return reg;
}

export default function PushToggle() {
  const id = useId();
  const [state, setState] = useState<State>("loading");
  const [busy, setBusy] = useState(false);
  const [prefs, setPrefs] = useState<PushPreferences>(normalizePreferences(null));
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const save = useServerFn(savePushSubscription);
  const del = useServerFn(deletePushSubscription);

  const sync = async (sub: PushSubscription, next: PushPreferences) => {
    const json = sub.toJSON();
    const p256dh = json.keys?.["p256dh"];
    const auth = json.keys?.["auth"];
    if (!p256dh || !auth) throw new Error("No se ha creado la suscripción. Desactiva y vuelve a activar las notificaciones.");
    requirePushSuccess(await withPushTimeout(save({ data: { endpoint: sub.endpoint, p256dh, auth, ...next } })));
    try { localStorage.setItem(PUSH_PREFERENCES_KEY, JSON.stringify(next)); } catch { /* Storage can be unavailable in private mode. */ }
    setDirty(false);
  };

  useEffect(() => {
    let cancelled = false;
    let initial = normalizePreferences(null, loadPlaces().map((p) => p.stopId));
    try { initial = normalizePreferences(JSON.parse(localStorage.getItem(PUSH_PREFERENCES_KEY) || "null"), initial.stopIds); } catch { /* Use favorites only for initial migration. */ }
    setPrefs(initial);
    const init = async () => {
      if (window.top !== window.self) { setState("iframe"); return; }
      if (!window.isSecureContext) { setState("unsupported"); return; }
      const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
      const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone;
      if (ios && !standalone) { setState("ios-install"); return; }
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) { setState("unsupported"); return; }
      if (Notification.permission === "denied") { setState("denied"); return; }
      const reg = await navigator.serviceWorker.getRegistration("/sw-push.js");
      const sub = await reg?.pushManager.getSubscription();
      if (cancelled) return;
      setState(sub ? "on" : "off");
      if (sub) {
        setBusy(true);
        try { await sync(sub, initial); }
        catch { if (!cancelled) { setDirty(true); setError("La suscripción de este dispositivo no se ha podido sincronizar. Pulsa Guardar preferencias para reintentarlo."); } }
        finally { if (!cancelled) setBusy(false); }
      }
    };
    void init().catch(() => { if (!cancelled) { setState("off"); setError("No hemos podido comprobar las notificaciones. Puedes volver a intentarlo."); } });
    return () => { cancelled = true; };
    // Run once; settings are explicitly saved, never overwritten by favorite changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const run = async (action: () => Promise<void>) => {
    setBusy(true); setError(""); setStatus("");
    try { await action(); }
    catch (e) { setError(pushErrorMessage(e)); }
    finally { setBusy(false); }
  };

  const activate = () => {
    // Request permission directly in the tap handler, before awaiting worker setup (Safari).
    const permission = Notification.permission === "granted" ? Promise.resolve("granted") : Notification.requestPermission();
    void run(async () => {
      const result = await permission;
      if (result !== "granted") {
        if (result === "denied") setState("denied");
        else setStatus("No se han activado las notificaciones. Puedes intentarlo cuando quieras.");
        return;
      }
      const reg = await registration();
      const sub = await reg.pushManager.getSubscription() ?? await withPushTimeout(reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(VAPID_PUBLIC_KEY) }));
      await sync(sub, prefs);
      setState("on"); setStatus("Notificaciones activadas en este dispositivo.");
    });
  };

  const deactivate = () => void run(async () => {
    const reg = await navigator.serviceWorker.getRegistration("/sw-push.js");
    const sub = await reg?.pushManager.getSubscription();
    if (sub) {
      requirePushSuccess(await withPushTimeout(del({ data: { endpoint: sub.endpoint } })));
      if (!await sub.unsubscribe()) throw new Error("No se ha podido desactivar este dispositivo. Vuelve a intentarlo.");
    }
    setState("off"); setStatus("Notificaciones desactivadas en este dispositivo.");
  });

  const saveSettings = () => void run(async () => {
    const reg = await navigator.serviceWorker.getRegistration("/sw-push.js");
    const sub = await reg?.pushManager.getSubscription();
    if (!sub) { setState("off"); throw new Error("Tu suscripción ha caducado. Activa las notificaciones de nuevo."); }
    await sync(sub, prefs); setStatus("Preferencias guardadas.");
  });

  const test = () => void run(async () => {
    const reg = await registration();
    await reg.showNotification("🚌 ArroyoBus · prueba", { body: "Así verás los avisos en este dispositivo.", icon: "/apple-touch-icon.png", tag: "arroyobus-local-test", data: { url: "/" } });
    setStatus("Prueba enviada a este dispositivo; no comprueba la entrega desde el servidor.");
  });

  const change = (next: PushPreferences) => { setPrefs(next); setDirty(true); setStatus(""); };
  const msg: Partial<Record<State, string>> = {
    unsupported: "Este navegador no permite notificaciones. Prueba con un navegador actualizado y una conexión segura.",
    iframe: "Abre ArroyoBus en una pestaña propia para activar las notificaciones.",
    "ios-install": "En iPhone o iPad: Compartir → Añadir a pantalla de inicio. Después abre ArroyoBus desde su icono (iOS 16.4 o posterior).",
    denied: "Las notificaciones están bloqueadas. Permítelas en los ajustes de esta web en tu navegador y vuelve a cargar la página.",
  };
  const matches = STOPS.filter((stop) => !prefs.stopIds.includes(stop.id) && searchText(`${stop.name} ${stop.id}`).includes(searchText(search)));

  return (
    <section aria-labelledby={`${id}-title`} className="rounded-lg border border-border bg-background p-4 sm:p-5">
      <div className="flex flex-wrap items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {state === "on" ? <Bell aria-hidden="true" /> : <BellOff aria-hidden="true" />}
        </div>
        <div className="min-w-0 flex-1">
          <h3 id={`${id}-title`} className="font-display text-lg font-bold">Tu bus, sin estar pendiente</h3>
          <p className="mt-1 text-sm text-muted-foreground">{msg[state] ?? (state === "loading" ? "Comprobando notificaciones…" : state === "on" ? "Notificaciones activadas en este dispositivo." : "Recibe avisos del servicio y próximas llegadas.")}</p>
        </div>
        {(state === "off" || state === "on") && <Button variant={state === "on" ? "outline" : "default"} className="min-h-11 w-full sm:w-auto" disabled={busy} onClick={state === "on" ? deactivate : activate}>
          {busy ? <Loader2 className="motion-safe:animate-spin" /> : state === "on" ? <BellOff /> : <Bell />}{state === "on" ? "Desactivar" : "Activar"}
        </Button>}
        {state === "denied" && <Button variant="outline" className="min-h-11" onClick={() => window.location.reload()}><RefreshCw />Comprobar de nuevo</Button>}
      </div>
      {state === "on" && <div className="mt-5 space-y-4 border-t border-border pt-4">
        <div className="flex items-center justify-between gap-4"><label htmlFor={`${id}-alerts`} className="text-sm font-semibold">Avisos e incidencias</label><Switch id={`${id}-alerts`} checked={prefs.alerts} disabled={busy} onCheckedChange={(alerts) => change({ ...prefs, alerts })} /></div>
        <div className="flex items-center justify-between gap-4"><label htmlFor={`${id}-arrivals`} className="text-sm font-semibold">Bus llegando · aviso a 5 min</label><Switch id={`${id}-arrivals`} checked={prefs.arrivals} disabled={busy} onCheckedChange={(arrivals) => change({ ...prefs, arrivals })} /></div>
        {prefs.arrivals && <div className="space-y-3">
          <div className="flex items-center justify-between gap-3"><h4 className="text-sm font-semibold">Paradas vigiladas</h4><span className="text-xs text-muted-foreground">{prefs.stopIds.length}/{MAX_PUSH_STOPS}</span></div>
          <ul className="space-y-1">
            {prefs.stopIds.map((stopId) => <li key={stopId} className="flex items-center gap-2 border-b border-border py-1"><MapPin className="size-4 shrink-0 text-primary" /><span className="min-w-0 flex-1 break-words text-sm">{STOPS.find((stop) => stop.id === stopId)?.name ?? `Parada ${stopId}`}</span><Button variant="ghost" size="icon" className="size-11 shrink-0" disabled={busy} aria-label={`Quitar ${STOPS.find((stop) => stop.id === stopId)?.name ?? stopId}`} onClick={() => change({ ...prefs, stopIds: prefs.stopIds.filter((value) => value !== stopId) })}><X /></Button></li>)}
          </ul>
          {prefs.stopIds.length === 0 && <p className="text-sm text-muted-foreground">Añade una parada para recibir avisos de llegada.</p>}
          <label htmlFor={`${id}-search`} className="sr-only">Buscar parada por nombre o número</label>
          <Input id={`${id}-search`} placeholder="Buscar parada por nombre o número" value={search} disabled={busy || prefs.stopIds.length >= MAX_PUSH_STOPS} onChange={(e) => setSearch(e.target.value)} className="min-h-11" />
          <label htmlFor={`${id}-stop`} className="sr-only">Añadir parada vigilada</label>
          <select id={`${id}-stop`} value="" disabled={busy || prefs.stopIds.length >= MAX_PUSH_STOPS} onChange={(e) => { if (!e.target.value) return; change({ ...prefs, stopIds: [...prefs.stopIds, e.target.value] }); setSearch(""); }} className="min-h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm text-foreground">
            <option value="">{matches.length ? "+ Añadir parada…" : "No hay paradas coincidentes"}</option>
            {matches.map((stop) => <option key={stop.id} value={stop.id}>{stop.id} · {stop.name}</option>)}
          </select>
          <p className="text-xs text-muted-foreground">Estas paradas son independientes de tus favoritos. Las llegadas requieren datos del operador.</p>
        </div>}
        <div className="flex flex-wrap gap-2">
          <Button className="min-h-11" disabled={busy || !dirty} onClick={saveSettings}>{busy ? <Loader2 className="motion-safe:animate-spin" /> : dirty ? <Save /> : <Check />}{dirty ? "Guardar preferencias" : "Guardado"}</Button>
          <Button variant="outline" className="min-h-11" disabled={busy} onClick={test}><Send />Probar en este dispositivo</Button>
        </div>
        {dirty && <p className="text-xs text-muted-foreground">Hay cambios pendientes de guardar.</p>}
      </div>}
      {error && <p role="alert" className="mt-3 break-words text-sm text-destructive">{error}</p>}
      <p role="status" aria-live="polite" className={status ? "mt-3 text-sm text-muted-foreground" : "sr-only"}>{status}</p>
    </section>
  );
}
