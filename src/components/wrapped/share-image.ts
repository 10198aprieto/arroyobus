import type { WrappedStats } from "@/lib/wrapped/stats";

export interface ShareData { stats: WrappedStats; stopName: string | null; lineName: string | null; sectionName: string | null; lost: number }

/** Composición propia 1080×1920 (9:16) para Stories/WhatsApp. */
export async function renderShareImage(d: ShareData): Promise<Blob> {
  try { await document.fonts.load('200px "Anton"'); } catch { /* fuente de reserva */ }
  const W = 1080, H = 1920;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d");
  if (!g) throw new Error("canvas");
  const F = '"Anton", "Impact", sans-serif';
  g.fillStyle = "#111111"; g.fillRect(0, 0, W, H);
  // formas
  g.fillStyle = "#d8ff38"; g.beginPath(); g.arc(W + 40, 180, 300, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#7b2ff7"; g.fillRect(-80, 1380, 640, 640);
  g.fillStyle = "#ff3ea5"; g.beginPath(); g.moveTo(W, 1500); g.lineTo(W, H); g.lineTo(560, H); g.closePath(); g.fill();
  // cabecera
  g.fillStyle = "#111111"; g.font = `110px ${F}`; g.fillText("🚌", 880, 150);
  g.fillStyle = "#ffffff"; g.font = `76px ${F}`; g.fillText("ARROYOBUS", 72, 150);
  g.fillStyle = "#d8ff38"; g.font = `300px ${F}`; g.fillStyle = "#ffffff"; g.fillText("2026", 60, 520);
  g.fillStyle = "#ffffff"; g.font = `92px ${F}`; g.fillText("WRAPPED", 72, 640);
  // estadísticas
  const rows: [string, string][] = [
    ["VISITAS", d.stats.visits.toLocaleString("es-ES")],
    ["DESDE EL MÓVIL", `${d.stats.devicePct["mobile"] ?? 0}%`],
    ["PARADA ESTRELLA", d.stopName ?? "—"],
    ["LÍNEA PROTAGONISTA", d.lineName ?? "Aún contando"],
    ["BUSES PERDIDOS*", String(d.lost)],
  ];
  let y = 790;
  for (const [k, v] of rows) {
    g.fillStyle = "#d8ff38"; g.font = `40px ${F}`; g.fillText(k, 72, y);
    g.fillStyle = "#ffffff"; let size = 96; g.font = `${size}px ${F}`;
    while (g.measureText(v.toUpperCase()).width > W - 144 && size > 40) { size -= 4; g.font = `${size}px ${F}`; }
    g.fillText(v.toUpperCase(), 72, y + size + 6); y += size + 110;
  }
  g.fillStyle = "#ffffff"; g.font = `40px ${F}`; g.fillText("NOS VEMOS EN LA PRÓXIMA PARADA", 72, 1800);
  g.fillStyle = "#ffffff"; g.font = `30px "Outfit", sans-serif`;
  g.fillText("arroyobus.net · *cifra de broma", 72, 1870);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("blob"))), "image/png"));
}
