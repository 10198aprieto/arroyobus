export interface AdminAlert {
  id: string;
  header: string;
  description: string;
  cause: string;
  effect: string;
  active: boolean;
  starts_at: string;
  ends_at: string | null;
  route_ids: string[];
  stop_ids: string[];
}

export type AlertStatus = "active" | "scheduled" | "ended";
export function alertStatus(alert: Pick<AdminAlert, "active" | "starts_at" | "ends_at">, now: number): AlertStatus {
  if (!alert.active || (alert.ends_at && Date.parse(alert.ends_at) <= now)) return "ended";
  if (Date.parse(alert.starts_at) > now) return "scheduled";
  return "active";
}

export function validateAlertEnd(value: string, now = Date.now()): string | null {
  if (!value) return null;
  const end = Date.parse(value);
  if (!Number.isFinite(end) || end <= now) return "La fecha de finalización debe ser posterior al momento actual.";
  return null;
}

export function normalizedSearch(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function publicationFeedback(result: { channel: { ok: boolean }; push: { sent: number } }): string {
  const telegram = result.channel.ok ? "Telegram: enviado." : "Telegram: no se ha podido enviar.";
  return `Aviso publicado en la web. ${telegram} Notificaciones push: ${result.push.sent} envíos aceptados.`;
}
