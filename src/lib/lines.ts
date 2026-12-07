import summary from "@/data/line-summary.json";
import stopsData from "@/data/stops.json";
import { ROUTES, type RouteMeta } from "@/data/routes";

export interface Stop { id: string; name: string; desc: string; lat: number; lon: number }
export const STOPS = stopsData as Stop[];
interface Svc { trips: number; first: number; last: number }
interface LineSummary { stops: string[]; heads: string[]; svc: Record<string, Svc> }
const SUMMARY = summary as Record<string, LineSummary>;

export const SERVICE_LABELS: Record<string, string> = { laborales: "Laborables (lunes a viernes)", sabados: "Sábados", domingos_y_festivos: "Domingos y festivos" };
export const SERVICE_ORDER = ["laborales", "sabados", "domingos_y_festivos"];

export function hhmm(sec: number): string {
  const s = ((sec % 86400) + 86400) % 86400;
  return `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}`;
}

export function lineInfo(id: string): { meta: RouteMeta; summary: LineSummary; stops: Stop[] } | undefined {
  const meta = ROUTES.find((r) => r.id === id);
  const s = SUMMARY[id];
  if (!meta || !s) return undefined;
  const stops = s.stops.map((sid) => STOPS.find((x) => x.id === sid)).filter((x): x is Stop => !!x);
  return { meta, summary: s, stops };
}
