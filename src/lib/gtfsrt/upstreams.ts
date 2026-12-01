/** Orígenes GTFS-RT: primero el principal; si falla, el de respaldo del proyecto propio. */
export const UPSTREAM_BASES = [
  "https://enzeyiwpoomhlxmcjivn.supabase.co/functions/v1",
  "https://wcmbvrqcnkplsodqybba.supabase.co/functions/v1",
] as const;

/** Prueba cada origen en orden y devuelve la primera respuesta correcta (HTTP 2xx). */
export async function fetchUpstream(pathAndQuery: string, init: RequestInit = {}, timeoutMs = 8000): Promise<Response> {
  let lastError: unknown = null;
  for (const base of UPSTREAM_BASES) {
    try {
      const res = await fetch(`${base}/${pathAndQuery.replace(/^\//, "")}`, { ...init, signal: AbortSignal.timeout(timeoutMs) });
      if (res.ok) return res;
      lastError = new Error(`${base} status ${res.status}`);
    } catch (e) {
      lastError = e;
    }
    console.error(`[gtfs-rt] origen ${base} falló:`, (lastError as Error)?.message);
  }
  throw lastError ?? new Error("Sin orígenes GTFS-RT disponibles");
}
