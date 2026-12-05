export interface PushPreferences {
  alerts: boolean;
  arrivals: boolean;
  stopIds: string[];
}

export const PUSH_PREFERENCES_KEY = "arroyobus.push.preferences.v1";
export const MAX_PUSH_STOPS = 20;

export function pushErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    if (error.name === "NotAllowedError") return "El navegador no ha permitido activar las notificaciones. Revisa los permisos de ArroyoBus y vuelve a intentarlo.";
    if (error.name === "InvalidStateError") return "La suscripción de este dispositivo necesita renovarse. Desactiva y vuelve a activar las notificaciones.";
    if (/^(No |Las |Tu |La |Comprueba)/.test(error.message)) return error.message;
  }
  return "No hemos podido completar la operación. Comprueba la conexión y vuelve a intentarlo.";
}

export async function withPushTimeout<T>(promise: Promise<T>, milliseconds = 15000): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([promise, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("La conexión está tardando demasiado. Vuelve a intentarlo.")), milliseconds);
    })]);
  } finally { if (timer !== undefined) clearTimeout(timer); }
}

export function normalizePreferences(input: unknown, fallbackStops: string[] = []): PushPreferences {
  const value = input && typeof input === "object" ? input as Record<string, unknown> : {};
  const stops = Array.isArray(value["stopIds"]) ? value["stopIds"] : fallbackStops;
  return {
    alerts: typeof value["alerts"] === "boolean" ? value["alerts"] : true,
    arrivals: typeof value["arrivals"] === "boolean" ? value["arrivals"] : true,
    stopIds: [...new Set(stops.filter((id): id is string => typeof id === "string" && id.length > 0 && id.length <= 20))].slice(0, MAX_PUSH_STOPS),
  };
}

export function requirePushSuccess(result: { ok: boolean; error?: string }): void {
  if (!result.ok) throw new Error("No hemos podido guardar tus notificaciones. Comprueba la conexión y vuelve a intentarlo.");
}

export function arrivalIsDue(arrival: { estimatedArrival: number; isEstimated?: boolean }, now: number, minutes: number): boolean {
  const seconds = arrival.estimatedArrival - now;
  return arrival.isEstimated !== true && Number.isFinite(seconds) && seconds >= 0 && seconds <= minutes * 60;
}

export async function deliverArrivalOnce(notified: Record<string, number>, key: string, now: number, send: () => Promise<boolean>): Promise<boolean> {
  if (notified[key] !== undefined) return false;
  const delivered = await send();
  if (delivered) notified[key] = now;
  return delivered;
}
