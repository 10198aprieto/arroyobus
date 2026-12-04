import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import stopsData from "@/data/stops.json";
import { loadPlaces, type FavoritePlace } from "@/lib/favorites";

type Stop = { id: string; name: string; lat: number; lon: number };
type Arrival = {
  tripId: string;
  routeShortName: string;
  routeColor?: string;
  tripHeadsign?: string;
  minutesAway: number;
  isScheduled: boolean;
};

const STOPS = stopsData as Stop[];

export const Route = createFileRoute("/watch")({
  component: WatchPage,
  head: () => ({
    meta: [
      { title: "ArroyoBus para reloj" },
      { name: "description", content: "Versión de ArroyoBus para Apple Watch y relojes inteligentes: próximos buses de tus paradas de un vistazo." },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
    ],
  }),
});

function distance(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const dx = (a.lon - b.lon) * Math.cos((a.lat * Math.PI) / 180);
  const dy = a.lat - b.lat;
  return Math.sqrt(dx * dx + dy * dy) * 111_320;
}

function buzz() {
  try { navigator.vibrate?.(30); } catch { /* ignore */ }
}

function WatchPage() {
  const [favs, setFavs] = useState<FavoritePlace[]>([]);
  const [stop, setStop] = useState<{ id: string; name: string } | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");

  useEffect(() => {
    const sync = () => setFavs(loadPlaces());
    sync();
    window.addEventListener("arroyobus:favorites", sync);
    return () => window.removeEventListener("arroyobus:favorites", sync);
  }, []);

  const nearest = () => {
    buzz();
    setGeoError("");
    if (!navigator.geolocation) return setGeoError("Sin GPS");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setLocating(false);
        const me = { lat: p.coords.latitude, lon: p.coords.longitude };
        const best = [...STOPS].sort((a, b) => distance(me, a) - distance(me, b))[0];
        if (best) setStop({ id: best.id, name: best.name });
      },
      () => { setLocating(false); setGeoError("No se pudo localizar"); },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 },
    );
  };

  if (stop) return <StopView stop={stop} onBack={() => { buzz(); setStop(null); }} />;

  return (
    <main className="min-h-dvh bg-black px-4 py-5 text-white" style={{ paddingTop: "max(1.25rem, env(safe-area-inset-top))" }}>
      <h1 className="text-center text-lg font-bold tracking-tight">🚌 ArroyoBus</h1>
      <div className="mx-auto mt-3 flex max-w-xs flex-col gap-2">
        <button onClick={nearest} className="min-h-14 rounded-full bg-emerald-500 px-4 text-base font-bold text-black active:scale-95">
          {locating ? "Buscando…" : "📍 Parada cercana"}
        </button>
        {geoError && <p role="alert" className="text-center text-sm text-red-400">{geoError}</p>}

        <h2 className="mt-2 text-center text-xs font-semibold uppercase tracking-widest text-white/60">Favoritas</h2>
        {favs.length === 0 && (
          <p className="text-center text-sm text-white/70">Guarda paradas en la web desde el móvil y aparecerán aquí.</p>
        )}
        {favs.map((f) => (
          <button key={f.stopId} onClick={() => { buzz(); setStop({ id: f.stopId, name: f.label }); }}
            className="min-h-14 rounded-2xl bg-white/10 px-4 text-left text-base font-semibold active:scale-95">
            <span aria-hidden>{f.emoji} </span>{f.label}
          </button>
        ))}

        <h2 className="mt-2 text-center text-xs font-semibold uppercase tracking-widest text-white/60">Todas</h2>
        <StopPicker onPick={(s) => { buzz(); setStop(s); }} />

        <Link to="/" className="mt-3 text-center text-sm text-white/60 underline">Web completa</Link>
      </div>
    </main>
  );
}

function StopPicker({ onPick }: { onPick: (s: { id: string; name: string }) => void }) {
  const [q, setQ] = useState("");
  const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const list = q.trim() ? STOPS.filter((s) => norm(s.name).includes(norm(q)) || s.id === q.trim()).slice(0, 6) : [];
  return (
    <>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar parada" aria-label="Buscar parada"
        className="min-h-12 rounded-full bg-white/10 px-4 text-base text-white placeholder:text-white/50 outline-hidden focus:ring-2 focus:ring-emerald-400" />
      {list.map((s) => (
        <button key={s.id} onClick={() => onPick(s)} className="min-h-12 rounded-2xl bg-white/5 px-4 text-left text-sm active:scale-95">
          {s.name}
        </button>
      ))}
    </>
  );
}

function StopView({ stop, onBack }: { stop: { id: string; name: string }; onBack: () => void }) {
  const [arrivals, setArrivals] = useState<Arrival[] | null>(null);
  const [error, setError] = useState(false);
  const [updated, setUpdated] = useState<Date | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/stops/${encodeURIComponent(stop.id)}`);
      if (!r.ok) throw new Error();
      const j = await r.json();
      setArrivals((j.arrivals ?? []).slice(0, 4));
      setError(false);
      setUpdated(new Date());
    } catch { setError(true); }
  }, [stop.id]);

  useEffect(() => {
    load();
    const t = setInterval(load, 20000);
    return () => clearInterval(t);
  }, [load]);

  return (
    <main className="min-h-dvh bg-black px-4 py-5 text-white" style={{ paddingTop: "max(1.25rem, env(safe-area-inset-top))" }}>
      <button onClick={onBack} className="mx-auto block min-h-11 rounded-full bg-white/10 px-4 text-sm font-semibold">‹ Volver</button>
      <h1 className="mt-2 text-center text-base font-bold leading-tight">{stop.name}</h1>
      <div className="mx-auto mt-3 flex max-w-xs flex-col gap-2" aria-live="polite">
        {arrivals === null && !error && <p className="text-center text-white/70">Cargando…</p>}
        {error && <p role="alert" className="text-center text-red-400">Sin conexión. Reintentando…</p>}
        {arrivals?.length === 0 && <p className="text-center text-white/70">No hay buses próximos.</p>}
        {arrivals?.map((a) => (
          <div key={a.tripId} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-2xl bg-white/10 px-3 py-2">
            <span className="rounded-lg px-2 py-1 text-sm font-black" style={{ background: a.routeColor ? `#${a.routeColor.replace("#", "")}` : "#10b981", color: "#000" }}>
              {a.routeShortName}
            </span>
            <span className="min-w-0 truncate text-sm text-white/80">{a.tripHeadsign}</span>
            <span className="text-right">
              <span className="block text-2xl font-black leading-none">{a.minutesAway === 0 ? "Ya" : a.minutesAway}</span>
              <span className="block text-[10px] text-white/60">{a.minutesAway === 0 ? "" : "min"}{a.isScheduled ? " · horario" : " · vivo"}</span>
            </span>
          </div>
        ))}
        <button onClick={() => { buzz(); load(); }} className="mt-1 min-h-12 rounded-full bg-emerald-500 text-base font-bold text-black active:scale-95">↻ Actualizar</button>
        {updated && <p className="text-center text-xs text-white/50">Actualizado {updated.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}</p>}
      </div>
    </main>
  );
}
