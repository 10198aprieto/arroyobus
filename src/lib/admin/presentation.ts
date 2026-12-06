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

export function validateAlertDates(start: string, end: string, now = Date.now()): string | null {
  if (start && (!Number.isFinite(Date.parse(start)) || Date.parse(start) < now)) return "La fecha de inicio debe ser posterior al momento actual o dejarse vacía para publicar ahora.";
  const endError = validateAlertEnd(end, now);
  if (endError) return endError;
  if (start && end && Date.parse(end) <= Date.parse(start)) return "La fecha de finalización debe ser posterior a la fecha de inicio.";
  return null;
}

export function alertNotificationsDue(alert: Pick<AdminAlert, "active" | "starts_at" | "ends_at"> & { notifications_scheduled: boolean }, now: number): boolean {
  return alert.notifications_scheduled && alertStatus(alert, now) === "active";
}

export function normalizedSearch(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function publicationFeedback(result: { scheduled?: boolean; channel: { ok: boolean }; push: { sent: number } }): string {
  if (result.scheduled) return "Aviso programado. Se mostrará a partir de la fecha de inicio; las notificaciones se enviarán en la siguiente comprobación automática, no ahora.";
  const telegram = result.channel.ok ? "Telegram: enviado." : "Telegram: no se ha podido enviar.";
  return `Aviso publicado en la web. ${telegram} Notificaciones push: ${result.push.sent} envíos aceptados.`;
}
