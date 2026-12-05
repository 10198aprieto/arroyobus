/**
 * ArroyoBus Wrapped 2026 — cálculo de estadísticas.
 *
 * Fuentes reales, sin solaparse:
 *  1. BASELINE: analítica de visitantes de Lovable del sitio publicado,
 *     1 ene 2026 – 4 dic 2026 (sesiones, dispositivos, páginas).
 *  2. Contadores propios (tabla wrapped_counts) desde el 5 dic 2026.
 */
export const WRAPPED_YEAR = 2026;
export const BASELINE_FROM = "2026-01-01";
export const BASELINE_TO = "2026-12-04";
export const LIVE_FROM = "2026-12-05";
export const YEAR_END = "2026-12-31";

export const BASELINE = {
  visits: 4098, // sesiones (visitas), no personas únicas
  devices: { mobile: 3466, desktop: 628, tablet: 3 } as Record<string, number>,
  // sesiones que vieron cada página/sección
  sections: { "/": 2947, "/app": 1833, "/avisos": 231, "/paradas": 0 } as Record<string, number>,
  // sesiones que vieron la ficha de la parada (por id real de parada)
  stops: { "30": 67 } as Record<string, number>,
  // la analítica previa no registraba qué línea se consultaba
  lines: {} as Record<string, number>,
};

export interface LiveRow { kind: string; key: string; total: number; last_day: string | null }

export const SECTION_LABELS: Record<string, string> = {
  "/": "La portada y su mapa en vivo",
  "/app": "La app de llegadas en vivo",
  "/avisos": "Avisos del servicio",
  "/paradas": "Paradas",
  "/parada": "Fichas de paradas",
  "/buses": "Autobuses en ruta",
  "/watch": "ArroyoBus para el reloj",
  "/asistentes": "Asistentes de voz",
};

/** Normaliza una ruta a su sección ("/avisos/san-antonio" → "/avisos"). */
export function sectionForPath(pathname: string): string | null {
  const seg = pathname.split("/").filter(Boolean)[0];
  const s = seg ? `/${seg}` : "/";
  return SECTION_LABELS[s] ? s : null;
}

/** Porcentajes enteros que suman exactamente 100 (resto mayor). */
export function percentages(counts: Record<string, number>): Record<string, number> {
  const entries = Object.entries(counts).filter(([, v]) => v > 0);
  const sum = entries.reduce((a, [, v]) => a + v, 0);
  const out: Record<string, number> = {};
  if (sum === 0) return out;
  const raw = entries.map(([k, v]) => ({ k, exact: (v / sum) * 100 }));
  let used = 0;
  for (const r of raw) { out[r.k] = Math.floor(r.exact); used += Math.floor(r.exact); }
  raw.sort((a, b) => (b.exact - Math.floor(b.exact)) - (a.exact - Math.floor(a.exact)));
  for (let i = 0; i < 100 - used; i++) { const r = raw[i % raw.length]; if (r) out[r.k] = (out[r.k] ?? 0) + 1; }
  return out;
}

function merge(base: Record<string, number>, live: LiveRow[], kind: string) {
  const m: Record<string, number> = { ...base };
  for (const r of live) if (r.kind === kind) m[r.key] = (m[r.key] ?? 0) + Number(r.total);
  return m;
}

function top(m: Record<string, number>): { key: string; count: number } | null {
  let best: { key: string; count: number } | null = null;
  for (const [key, count] of Object.entries(m)) if (count > 0 && (!best || count > best.count)) best = { key, count };
  return best;
}

export interface WrappedStats {
  visits: number;
  devicePct: Record<string, number>;
  topStop: { key: string; count: number } | null;
  topLine: { key: string; count: number } | null;
  topSection: { key: string; count: number } | null;
  periodTo: string; // último día cubierto
  lineTrackedFrom: string;
}

export function computeWrapped(live: LiveRow[], today: string): WrappedStats {
  const visitsLive = live.filter((r) => r.kind === "visit").reduce((a, r) => a + Number(r.total), 0);
  const end = today > YEAR_END ? YEAR_END : today;
  return {
    visits: BASELINE.visits + visitsLive,
    devicePct: percentages(merge(BASELINE.devices, live, "device")),
    topStop: top(merge(BASELINE.stops, live, "stop")),
    topLine: top(merge(BASELINE.lines, live, "line")),
    topSection: top(merge(BASELINE.sections, live, "section")),
    periodTo: end < BASELINE_TO ? BASELINE_TO : end,
    lineTrackedFrom: LIVE_FROM,
  };
}

/** Cifra de broma "buses perdidos": entero 0–200. */
export function randomLostBuses(rand: () => number = Math.random): number {
  return Math.min(200, Math.floor(rand() * 201));
}

export function formatDateEs(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const months = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  return `${d} de ${months[(m ?? 1) - 1]} de ${y}`;
}
