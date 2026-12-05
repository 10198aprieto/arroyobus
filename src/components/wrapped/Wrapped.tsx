import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Download, Pause, Play, RotateCcw, Share2, Volume2, VolumeX, X } from "lucide-react";
import stopsData from "@/data/stops.json";
import shapesData from "@/data/shapes.json";
import { ROUTES, routeMeta } from "@/data/routes";
import { SECTION_LABELS, BASELINE_FROM, formatDateEs, randomLostBuses, type WrappedStats } from "@/lib/wrapped/stats";
import { renderShareImage } from "./share-image";

const songModules = import.meta.glob<{ default: { url: string; original_filename: string } }>("@/assets/wrapped/*.mp3.asset.json", { eager: true });
const SONGS = Object.values(songModules).map((m) => m.default.url);

interface Stop { id: string; name: string; desc: string; lat: number; lon: number }
const stops = stopsData as Stop[];
const shapes = shapesData as unknown as Record<string, [number, number][]>;
const STORY_MS = 7500;
const TOTAL = 12;

function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    setR(q.matches);
    const f = () => setR(q.matches);
    q.addEventListener("change", f);
    return () => q.removeEventListener("change", f);
  }, []);
  return r;
}

function CountUp({ to, ms = 1800, reduced }: { to: number; ms?: number; reduced: boolean }) {
  const [v, setV] = useState(reduced ? to : 0);
  useEffect(() => {
    if (reduced) { setV(to); return; }
    let raf = 0; const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, ms, reduced]);
  return <>{v.toLocaleString("es-ES")}</>;
}

/** Mini mapa SVG: todas las líneas, con una resaltada o un punto. */
function MiniMap({ highlight, point, stroke = "#111111", className = "" }: { highlight?: string[]; point?: { lat: number; lon: number }; stroke?: string; className?: string }) {
  const all = Object.entries(shapes);
  const pts = all.flatMap(([, s]) => s);
  const lats = pts.map((p) => p[0]); const lons = pts.map((p) => p[1]);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats), minLon = Math.min(...lons), maxLon = Math.max(...lons);
  const W = 100, H = 100 * ((maxLat - minLat) / ((maxLon - minLon) * Math.cos((minLat * Math.PI) / 180)));
  const xy = (lat: number, lon: number) => [((lon - minLon) / (maxLon - minLon)) * W, H - ((lat - minLat) / (maxLat - minLat)) * H] as const;
  const path = (s: [number, number][]) => s.map((p, i) => { const [x, y] = xy(p[0], p[1]); return `${i ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`; }).join("");
  return (
    <svg viewBox={`-4 -4 ${W + 8} ${H + 8}`} className={className} aria-hidden>
      {all.map(([k, s]) => {
        const on = highlight?.includes(k);
        return <path key={k} d={path(s)} fill="none" stroke={stroke} strokeOpacity={on ? 1 : 0.22} strokeWidth={on ? 2.6 : 1.2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} className={on ? "wr-draw" : ""} />;
      })}
      {point && (() => { const [x, y] = xy(point.lat, point.lon); return (<g><circle cx={x} cy={y} r={7} fill="#ff3ea5" opacity={0.35} className="wr-pop" /><circle cx={x} cy={y} r={3.2} fill="#ff3ea5" stroke="#111" strokeWidth={1} /></g>); })()}
    </svg>
  );
}

const Big = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <h2 className={`font-wr uppercase leading-[0.86] tracking-tight ${className}`}>{children}</h2>
);

function Unavailable({ text }: { text: string }) {
  return <p className="wr-rise text-[5cqw] font-semibold leading-snug [animation-delay:.4s]">{text}</p>;
}

export default function Wrapped({ stats, loading }: { stats: WrappedStats | null; loading: boolean }) {
  const reduced = useReducedMotion();
  const [started, setStarted] = useState(false);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const [lost, setLost] = useState(0);
  const [run, setRun] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => { try { setMuted(sessionStorage.getItem("ab-wr-muted") === "1"); } catch { /* noop */ } }, []);

  // Bloquea el scroll de la página mientras dura la experiencia
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; audioRef.current?.pause(); };
  }, []);

  const startMusic = useCallback(() => {
    if (!SONGS.length) return;
    let last = -1;
    try { last = Number(sessionStorage.getItem("ab-wr-song") ?? -1); } catch { /* noop */ }
    let pick = Math.floor(Math.random() * SONGS.length);
    if (SONGS.length > 1 && pick === last) pick = (pick + 1 + Math.floor(Math.random() * (SONGS.length - 1))) % SONGS.length;
    try { sessionStorage.setItem("ab-wr-song", String(pick)); } catch { /* noop */ }
    audioRef.current?.pause();
    const a = new Audio(SONGS[pick]);
    a.loop = true; a.volume = 0.35; a.preload = "auto";
    a.muted = (() => { try { return sessionStorage.getItem("ab-wr-muted") === "1"; } catch { return false; } })();
    a.addEventListener("error", () => setToast("No se ha podido cargar la música. Sigue disfrutando en silencio."));
    audioRef.current = a;
    a.play().catch(() => setToast("Toca el altavoz para activar la música."));
  }, []);

  const begin = () => {
    setLost(randomLostBuses());
    setRun((r) => r + 1);
    setIdx(1); setElapsed(0); setPaused(false); setStarted(true);
    startMusic();
  };

  const go = useCallback((d: number) => {
    setElapsed(0);
    setIdx((i) => Math.max(started ? 1 : 0, Math.min(TOTAL - 1, i + d)));
  }, [started]);

  // Reloj de avance automático
  const halted = !started || paused || held || idx >= TOTAL - 1;
  useEffect(() => {
    if (halted) return;
    const t = setInterval(() => setElapsed((e) => e + 100), 100);
    return () => clearInterval(t);
  }, [halted]);
  useEffect(() => { if (elapsed >= STORY_MS) go(1); }, [elapsed, go]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (!started) return;
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === " ") { e.preventDefault(); setPaused((p) => !p); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [go, started]);

  const toggleMute = () => {
    const m = !muted; setMuted(m);
    try { sessionStorage.setItem("ab-wr-muted", m ? "1" : "0"); } catch { /* noop */ }
    const a = audioRef.current;
    if (a) { a.muted = m; if (!m && a.paused) a.play().catch(() => setToast("El navegador no deja reproducir música ahora.")); }
  };

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3500); return () => clearTimeout(t); }, [toast]);

  const stop = useMemo(() => stats?.topStop ? stops.find((s) => s.id === stats.topStop?.key) ?? null : null, [stats]);
  const line = stats?.topLine ? routeMeta(stats.topLine.key) ?? null : null;
  const sectionName = stats?.topSection ? SECTION_LABELS[stats.topSection.key] ?? stats.topSection.key : null;
  const period = stats ? `${formatDateEs(BASELINE_FROM)} – ${formatDateEs(stats.periodTo)}` : "";
  const partial = stats ? stats.periodTo < "2026-12-31" : false;

  const share = async (download: boolean) => {
    if (!stats) return;
    setPaused(true);
    try {
      const blob = await renderShareImage({ stats, stopName: stop?.name ?? null, lineName: line?.name ?? null, sectionName, lost });
      const file = new File([blob], "arroyobus-wrapped-2026.png", { type: "image/png" });
      const text = "Mi ArroyoBus Wrapped 2026 🚌💚 https://arroyobus.net/wrapped-2026";
      if (!download && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "ArroyoBus Wrapped 2026", text });
        return;
      }
      if (!download && navigator.share) { await navigator.share({ title: "ArroyoBus Wrapped 2026", text, url: "https://arroyobus.net/wrapped-2026" }); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = file.name; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      if (!download) {
        try { await navigator.clipboard.writeText(text); setToast("Imagen descargada y enlace copiado para compartir."); } catch { setToast("Imagen descargada. Compártela desde tu galería."); }
      } else setToast("Imagen descargada.");
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) setToast("No se ha podido crear la imagen.");
    }
  };

  const replay = () => { begin(); };

  const pending = loading && !stats;
  const story = (i: number): { bg: string; node: ReactNode } => {
    switch (i) {
      case 0: return { bg: "bg-wr-acid text-wr-ink", node: (
        <div className="relative flex h-full flex-col justify-between p-[7cqw]">
          <div aria-hidden className="wr-spin absolute -right-[30cqw] -top-[20cqw] size-[90cqw] rounded-full border-[6cqw] border-dashed border-wr-ink/15" />
          <div className="wr-rise flex items-center gap-[2cqw] text-[5cqw] font-black"><span className="grid size-[11cqw] place-items-center rounded-[3cqw] bg-wr-ink text-[6cqw]">🚌</span>ArroyoBus</div>
          <div>
            <Big className="wr-rise text-[21cqw] [animation-delay:.15s]">Arroyo<br />Bus</Big>
            <Big className="wr-pop mt-[2cqw] inline-block -rotate-3 bg-wr-ink px-[3cqw] py-[1cqw] text-[13cqw] text-wr-acid [animation-delay:.35s]">Wrapped 2026</Big>
            <p className="wr-rise mt-[5cqw] text-[6cqw] font-bold [animation-delay:.55s]">Un año entero en movimiento.</p>
          </div>
          <button onClick={(e) => { e.stopPropagation(); begin(); }} className="wr-pop relative z-10 w-full rounded-full bg-wr-ink py-[4.5cqw] font-wr text-[8cqw] uppercase tracking-wide text-wr-acid transition-transform hover:scale-[1.03] focus-visible:outline-4 focus-visible:outline-wr-pink [animation-delay:.75s]">Comenzar</button>
        </div>) };
      case 1: {
        const items = [
          ["ABR", "Arranca ArroyoBus", "Mapa en la portada y vista móvil"],
          ["MAY", "Bots y asistentes", "Telegram, WhatsApp, Siri y Alexa"],
          ["AGO", "Calidad del aire", "Indicador de aire en la web"],
          ["SEP", "Dashboard y Auvasa", "Modo nocturno, paradas y planificador"],
          ["OCT", "Push e incidencias", "Ocupación estimada, avisos y reportes"],
          ["DIC", "Mapa renovado", "Calles al tocar un bus y versión reloj"],
        ];
        return { bg: "bg-wr-ink text-wr-paper", node: (
          <div className="flex h-full flex-col p-[7cqw] pt-[20cqw]">
            <p className="wr-rise text-[4.5cqw] font-bold uppercase tracking-widest text-wr-acid">La evolución</p>
            <Big className="wr-rise text-[13cqw] [animation-delay:.1s]"><span className="text-wr-acid">473</span> cambios<br />publicados</Big>
            <ol className="mt-[5cqw] space-y-[2.6cqw]">
              {items.map(([m, t, d], k) => (
                <li key={m} className="wr-rise grid grid-cols-[16cqw_minmax(0,1fr)] items-baseline gap-[3cqw]" style={{ animationDelay: `${0.3 + k * 0.15}s` }}>
                  <span className="font-wr text-[8cqw] text-wr-pink">{m}</span>
                  <span className="min-w-0"><span className="block font-wr text-[6cqw] uppercase leading-none">{t}</span><span className="text-[3.6cqw] text-wr-paper/70">{d}</span></span>
                </li>
              ))}
            </ol>
            <p className="mt-auto text-[3cqw] text-wr-paper/50">Según el historial de versiones del proyecto en 2026.</p>
          </div>) };
      }
      case 2: return { bg: "bg-wr-pink text-wr-ink", node: (
        <div className="flex h-full flex-col p-[7cqw] pt-[20cqw]">
          <Big className="wr-rise text-[14cqw]">Tenemos una favorita</Big>
          {pending ? <Unavailable text="Calculando…" /> : stop && stats?.topStop ? (<>
            <div className="wr-pop mt-[4cqw] -rotate-2 bg-wr-acid p-[4cqw] [animation-delay:.3s]">
              <p className="font-wr text-[4.5cqw] uppercase">Parada nº {stop.id}</p>
              <p className="font-wr text-[9cqw] uppercase leading-[0.9]">{stop.name}</p>
            </div>
            <p className="wr-rise mt-[4cqw] font-wr text-[18cqw] leading-none [animation-delay:.5s]"><CountUp to={stats.topStop.count} reduced={reduced} /></p>
            <p className="text-[4cqw] font-semibold">visitas a su ficha en ArroyoBus. No son viajeros: son consultas en la web.</p>
            <MiniMap point={stop} className="mt-auto h-[38cqw] w-full" />
          </>) : <Unavailable text="Todavía no tenemos datos suficientes de consultas de paradas. ¡El año que viene habrá ganadora!" />}
        </div>) };
      case 3: return { bg: "bg-wr-violet text-wr-paper", node: (
        <div className="flex h-full flex-col p-[7cqw] pt-[20cqw]">
          <Big className="wr-rise text-[11cqw]">Esta línea se ha llevado todo el protagonismo</Big>
          {pending ? <Unavailable text="Calculando…" /> : line && stats?.topLine ? (<>
            <p className="wr-pop mt-[5cqw] inline-block self-start rounded-full px-[5cqw] py-[2cqw] font-wr text-[11cqw] uppercase" style={{ backgroundColor: line.color }}>{line.name}</p>
            <p className="mt-[3cqw] font-wr text-[16cqw] leading-none text-wr-acid"><CountUp to={stats.topLine.count} reduced={reduced} /></p>
            <p className="text-[4cqw]">consultas de la línea en el mapa, desde el {formatDateEs(stats.lineTrackedFrom)}.</p>
            <MiniMap highlight={line.shapes} stroke="#d8ff38" className="mt-auto h-[45cqw] w-full" />
          </>) : (<>
            <div className="mt-[6cqw] flex gap-[2cqw]">{ROUTES.map((r, k) => <span key={r.id} className="wr-pop size-[14cqw] rounded-full border-[1cqw] border-wr-paper" style={{ backgroundColor: r.color, animationDelay: `${0.2 + k * 0.12}s` }} />)}</div>
            <Unavailable text="Empezamos a contar las consultas por línea el 5 de diciembre de 2026. Aún no hay una ganadora clara: ¡vuelve pronto!" />
          </>)}
        </div>) };
      case 4: return { bg: "bg-wr-acid text-wr-ink", node: (
        <div className="flex h-full flex-col justify-center p-[7cqw]">
          <Big className="wr-rise text-[15cqw]">¡Pero cuánta gente!</Big>
          {pending || !stats ? <Unavailable text="Calculando…" /> : (<>
            <p className="wr-pop my-[3cqw] font-wr text-[30cqw] leading-none [animation-delay:.3s]"><CountUp to={stats.visits} reduced={reduced} /></p>
            <p className="font-wr text-[8cqw] uppercase">visitas (sesiones)</p>
            <p className="mt-[3cqw] text-[3.8cqw] font-semibold">Cada visita es una sesión de navegación, no una persona única. Periodo: {period}{partial ? " (año en curso)" : ""}.</p>
          </>)}
        </div>) };
      case 5: {
        const p = stats?.devicePct ?? {};
        const bars: [string, string, string][] = [["mobile", "Móvil", "bg-wr-acid"], ["desktop", "Ordenador", "bg-wr-pink"], ["tablet", "Tablet", "bg-wr-blue"]];
        return { bg: "bg-wr-ink text-wr-paper", node: (
          <div className="flex h-full flex-col p-[7cqw] pt-[20cqw]">
            <Big className="wr-rise text-[14cqw]">No te separas del móvil</Big>
            {pending ? <Unavailable text="Calculando…" /> : (<>
              <p className="wr-pop font-wr text-[34cqw] leading-none text-wr-acid [animation-delay:.2s]"><CountUp to={p["mobile"] ?? 0} reduced={reduced} />%</p>
              <div className="mt-auto grid h-[55cqw] grid-cols-3 items-end gap-[4cqw]">
                {bars.map(([k, label, c], n) => (
                  <div key={k} className="flex h-full flex-col justify-end text-center">
                    <span className="font-wr text-[7cqw]">{p[k] ?? 0}%</span>
                    <div className={`wr-grow ${c} rounded-t-[3cqw]`} style={{ height: `${Math.max(2, p[k] ?? 0)}%`, animationDelay: `${0.4 + n * 0.15}s` }} />
                    <span className="mt-[2cqw] text-[3.8cqw] font-bold uppercase">{label}</span>
                  </div>
                ))}
              </div>
              <p className="mt-[3cqw] text-[3cqw] text-wr-paper/60">Porcentaje de visitas con dispositivo identificado · {period}.</p>
            </>)}
          </div>) };
      }
      case 6: return { bg: "bg-wr-orange text-wr-ink", node: (
        <div className="flex h-full flex-col p-[7cqw] pt-[20cqw]">
          <Big className="wr-rise text-[12cqw]">Aquí es donde más tiempo pasáis</Big>
          {pending ? <Unavailable text="Calculando…" /> : sectionName && stats?.topSection ? (<>
            <div className="wr-pop mt-[6cqw] rotate-2 bg-wr-ink p-[5cqw] text-wr-acid [animation-delay:.25s]">
              <p className="font-wr text-[10cqw] uppercase leading-[0.9]">{sectionName}</p>
              <p className="mt-[2cqw] text-[4cqw] text-wr-paper">arroyobus.net{stats.topSection.key === "/" ? "" : stats.topSection.key}</p>
            </div>
            <p className="mt-[5cqw] font-wr text-[17cqw] leading-none"><CountUp to={stats.topSection.count} reduced={reduced} /></p>
            <p className="text-[4cqw] font-semibold">visitas que pasaron por esta sección.</p>
            <MiniMap className="mt-auto h-[32cqw] w-full" />
          </>) : <Unavailable text="Aún no hay datos de secciones." />}
        </div>) };
      case 7: return { bg: "bg-wr-blue text-wr-paper", node: (
        <div className="relative flex h-full flex-col overflow-hidden p-[7cqw] pt-[20cqw]">
          <Big className="wr-rise text-[13cqw]">Tu relación con el bus es complicada</Big>
          <p className="wr-rise mt-[5cqw] text-[6.5cqw] font-bold [animation-delay:.4s]">Tú lo esperas.<br />Él no siempre aparece.</p>
          <div aria-hidden className="absolute bottom-[22cqw] left-0 w-full text-[26cqw]"><span className="wr-drive inline-block -scale-x-100">🚌</span></div>
          <div aria-hidden className="absolute bottom-[8cqw] left-[8cqw] text-[18cqw] wr-bob">🧍</div>
          <div aria-hidden className="absolute bottom-[34cqw] left-[20cqw] font-wr text-[10cqw] text-wr-acid wr-pop [animation-delay:2.4s]">¿¡EH!?</div>
          <div aria-hidden className="absolute bottom-0 left-0 h-[6cqw] w-[200%] wr-marquee bg-[repeating-linear-gradient(90deg,var(--color-wr-acid)_0_8cqw,transparent_8cqw_16cqw)]" />
        </div>) };
      case 8: return { bg: "bg-wr-acid text-wr-ink", node: (
        <div className="flex h-full flex-col justify-center p-[7cqw]">
          <Big className="wr-rise text-[18cqw]">Has perdido...</Big>
          <p className="wr-pop font-wr text-[42cqw] leading-none text-wr-violet [animation-delay:.4s]"><CountUp key={run} to={lost} ms={2200} reduced={reduced} /></p>
          <p className="font-wr text-[12cqw] uppercase">Buses 🚌</p>
          <p className="mt-[4cqw] text-[5.5cqw] font-bold">El próximo sí que lo pillas. Seguro.</p>
          <p className="mt-[3cqw] text-[3cqw] opacity-60">Cifra inventada, solo para reír. No es un dato real.</p>
        </div>) };
      case 9: return { bg: "bg-wr-ink text-wr-paper", node: (
        <div className="relative flex h-full flex-col items-center overflow-hidden p-[7cqw] pt-[20cqw] text-center">
          <div aria-hidden className="absolute inset-x-0 bottom-[10cqw] text-[40cqw] opacity-15">🚌</div>
          <Big className="wr-rise text-[12cqw] text-wr-acid">Premio al mejor atleta del año</Big>
          <div aria-hidden className="wr-pop my-[6cqw] text-[40cqw] leading-none [animation-delay:.3s]"><span className="inline-block wr-bob">🏅</span></div>
          <p className="wr-rise text-[6cqw] font-bold [animation-delay:.6s]">Por todos los esprints hasta la parada.</p>
          <div aria-hidden className="mt-auto text-[16cqw] wr-run">🏃💨</div>
        </div>) };
      case 10: return { bg: "bg-wr-pink text-wr-ink", node: (
        <div className="relative flex h-full flex-col justify-center overflow-hidden p-[7cqw]">
          <div aria-hidden className="absolute -left-[20cqw] -top-[20cqw] size-[70cqw] rounded-full bg-wr-acid/70 wr-pop" />
          <div aria-hidden className="absolute -bottom-[15cqw] -right-[15cqw] size-[60cqw] rotate-12 bg-wr-violet wr-pop [animation-delay:.2s]" />
          <Big className="wr-rise relative text-[16cqw]">ArroyoBus sois vosotros 💚</Big>
          <p className="wr-rise relative mt-[5cqw] text-[5.2cqw] font-bold leading-snug [animation-delay:.4s]">Cada visita, cada consulta y cada persona que utiliza ArroyoBus ayuda a que el transporte público de Arroyo de la Encomienda esté un poquito más conectado.</p>
        </div>) };
      default: return { bg: "bg-wr-acid text-wr-ink", node: (
        <div className="flex h-full flex-col p-[6cqw] pt-[19cqw]">
          <Big className="wr-rise text-[11cqw]">Gracias por viajar con nosotros</Big>
          <p className="wr-rise text-[4cqw] font-semibold [animation-delay:.2s]">Esto ha sido ArroyoBus Wrapped 2026. Nos vemos en la próxima parada.</p>
          <div className="wr-pop relative mt-[4cqw] flex-1 overflow-hidden rounded-[4cqw] bg-wr-ink p-[5cqw] text-wr-paper [animation-delay:.35s]">
            <div aria-hidden className="absolute -right-[12cqw] -top-[12cqw] size-[40cqw] rounded-full bg-wr-acid" />
            <div aria-hidden className="absolute -bottom-[8cqw] -left-[8cqw] size-[30cqw] bg-wr-violet" />
            <p className="relative font-wr text-[5cqw]">🚌 ARROYOBUS</p>
            <p className="relative font-wr text-[20cqw] leading-none text-wr-acid">2026</p>
            <dl className="relative mt-[3cqw] grid grid-cols-2 gap-[3cqw]">
              {[["Visitas", stats?.visits.toLocaleString("es-ES") ?? "—"], ["Desde el móvil", `${stats?.devicePct["mobile"] ?? 0}%`], ["Parada estrella", stop?.name ?? "—"], ["Buses perdidos*", String(lost)]].map(([k, v]) => (
                <div key={k} className="min-w-0"><dt className="text-[3cqw] uppercase text-wr-acid">{k}</dt><dd className="font-wr text-[5.5cqw] uppercase leading-tight break-words">{v}</dd></div>
              ))}
            </dl>
          </div>
          <div className="mt-[4cqw] grid grid-cols-3 gap-[2cqw]" onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
            <button onClick={() => void share(false)} className="flex flex-col items-center gap-1 rounded-[3cqw] bg-wr-ink py-[3cqw] text-[3.4cqw] font-bold text-wr-acid"><Share2 className="size-[6cqw]" />Compartir</button>
            <button onClick={() => void share(true)} className="flex flex-col items-center gap-1 rounded-[3cqw] bg-wr-ink py-[3cqw] text-[3.4cqw] font-bold text-wr-acid"><Download className="size-[6cqw]" />Descargar</button>
            <button onClick={replay} className="flex flex-col items-center gap-1 rounded-[3cqw] bg-wr-ink py-[3cqw] text-[3.4cqw] font-bold text-wr-acid"><RotateCcw className="size-[6cqw]" />Repetir</button>
          </div>
        </div>) };
    }
  };

  const s = story(idx);
  const onTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!started) return;
    const r = e.currentTarget.getBoundingClientRect();
    go(e.clientX - r.left < r.width / 3 ? -1 : 1);
  };

  return (
    <div className="wr-root fixed inset-0 z-[995] grid touch-none select-none place-items-center overscroll-none bg-wr-ink" role="dialog" aria-modal="true" aria-label="ArroyoBus Wrapped 2026">
      <div className="@container relative aspect-[9/16] h-[100dvh] max-w-[100vw] overflow-hidden sm:h-[min(94dvh,920px)] sm:rounded-[28px] sm:shadow-[0_30px_80px_-20px_rgba(216,255,56,.35)]">
        <div
          key={`${idx}-${run}`}
          className={`absolute inset-0 ${s.bg} animate-in fade-in zoom-in-95 duration-500`}
          onClick={onTap}
          onPointerDown={() => started && setHeld(true)}
          onPointerUp={() => setHeld(false)}
          onPointerLeave={() => setHeld(false)}
          onPointerCancel={() => setHeld(false)}
          aria-live="polite"
        >
          {s.node}
        </div>

        {started && (
          <div className="absolute inset-x-[3cqw] top-[3cqw] z-10 flex gap-[1cqw]" aria-hidden>
            {Array.from({ length: TOTAL - 1 }, (_, k) => k + 1).map((k) => (
              <div key={k} className="h-[1cqw] min-h-[3px] flex-1 overflow-hidden rounded-full bg-wr-paper/35 mix-blend-difference">
                <div className="h-full bg-wr-paper" style={{ width: k < idx ? "100%" : k === idx ? `${(idx >= TOTAL - 1 ? 1 : elapsed / STORY_MS) * 100}%` : "0%" }} />
              </div>
            ))}
          </div>
        )}

        <div className="absolute right-[3cqw] top-[6cqw] z-20 flex gap-[2cqw]">
          {started && (<>
            <button onClick={toggleMute} aria-label={muted ? "Activar sonido" : "Silenciar"} className="grid size-[10cqw] min-h-9 min-w-9 place-items-center rounded-full bg-wr-ink/70 text-wr-paper backdrop-blur">{muted ? <VolumeX className="size-[5cqw] min-h-4 min-w-4" /> : <Volume2 className="size-[5cqw] min-h-4 min-w-4" />}</button>
            <button onClick={() => setPaused((p) => !p)} aria-label={paused ? "Reanudar" : "Pausar"} className="grid size-[10cqw] min-h-9 min-w-9 place-items-center rounded-full bg-wr-ink/70 text-wr-paper backdrop-blur">{paused ? <Play className="size-[5cqw] min-h-4 min-w-4" /> : <Pause className="size-[5cqw] min-h-4 min-w-4" />}</button>
          </>)}
          <Link to="/" aria-label="Salir del Wrapped" className="grid size-[10cqw] min-h-9 min-w-9 place-items-center rounded-full bg-wr-ink/70 text-wr-paper backdrop-blur"><X className="size-[5cqw] min-h-4 min-w-4" /></Link>
        </div>

        {started && (<>
          {idx > 1 && <button onClick={() => go(-1)} aria-label="Historia anterior" className="absolute bottom-[3cqw] left-[3cqw] z-20 grid size-[10cqw] min-h-9 min-w-9 place-items-center rounded-full bg-wr-ink/70 text-wr-paper"><ChevronLeft className="size-[6cqw]" /></button>}
          {idx < TOTAL - 1 && <button onClick={() => go(1)} aria-label="Historia siguiente" className="absolute bottom-[3cqw] right-[3cqw] z-20 grid size-[10cqw] min-h-9 min-w-9 place-items-center rounded-full bg-wr-ink/70 text-wr-paper"><ChevronRight className="size-[6cqw]" /></button>}
        </>)}

        {toast && <div role="status" className="absolute inset-x-[6cqw] bottom-[16cqw] z-30 rounded-full bg-wr-ink px-4 py-2 text-center text-[3.6cqw] font-semibold text-wr-acid">{toast}</div>}
      </div>
    </div>
  );
}
