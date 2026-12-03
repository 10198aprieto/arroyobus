type StreetResult = { street: string | null };
const cache = new Map<string, { result: StreetResult; expires: number }>();
const pending = new Map<string, Promise<StreetResult>>();
let queue: Promise<unknown> = Promise.resolve();
let nextRequestAt = 0;

export async function lookupBusStreet(lat: number, lon: number): Promise<StreetResult> {
  const key = `${lat.toFixed(4)},${lon.toFixed(4)}`;
  const cached = cache.get(key);
  if (cached && cached.expires > Date.now()) return cached.result;
  const existing = pending.get(key);
  if (existing) return existing;
  // Serialize provider requests to respect Nominatim's one-request-per-second policy.
  const request = queue.then(async (): Promise<StreetResult> => {
    const delay = nextRequestAt - Date.now();
    if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
    nextRequestAt = Date.now() + 1100;
    let result: StreetResult = { street: null };
    try {
      const url = new URL('https://nominatim.openstreetmap.org/reverse');
      url.search = new URLSearchParams({ format: 'jsonv2', lat: String(lat), lon: String(lon), zoom: '18', 'accept-language': 'es' }).toString();
      const response = await fetch(url, {
        headers: { Accept: 'application/json', 'User-Agent': 'ArroyoBus/1.0 (https://arroyobus.net)' },
        signal: AbortSignal.timeout(6000),
      });
      if (response.ok) {
        const data = await response.json() as { address?: { road?: string; pedestrian?: string; residential?: string; footway?: string } };
        const address = data.address;
        result = { street: address?.road || address?.pedestrian || address?.residential || address?.footway || null };
      } else {
        console.error('OpenStreetMap reverse lookup failed:', response.status);
      }
    } catch (error) {
      console.error('OpenStreetMap reverse lookup failed:', error);
    }
    if (cache.size >= 500) cache.clear();
    cache.set(key, { result, expires: Date.now() + (result.street ? 3600_000 : 30_000) });
    return result;
  });
  queue = request.catch(() => undefined);
  pending.set(key, request);
  try { return await request; }
  finally { pending.delete(key); }
}