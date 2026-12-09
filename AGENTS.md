# Project architecture rules

- Keep the assistant's single account-owned UIMessage conversation in assistant_conversations; validate bearer identity in streaming handlers and retain full history so private chats cannot cross accounts.
- Assistant follow-up requests are explicitly consented records in assistant_requests, visible through the existing admin authorization; send managed email confirmations and fixed-recipient owner notices from saved account-owned records with per-template event idempotency keys, and report confirmation only after provider acceptance so retries and sending failures never lose a request or misstate delivery.
- App emails use the managed template registry and server-only helper; never add queue infrastructure or a generic browser-callable send endpoint because delivery and suppression are platform-managed. Keep /lovable/* free of app redirects or request guards; the preview authenticates itself.
- Use AI Elements for the assistant transcript/composer/tool cards and adapt Gateway Responses events server-side; persist completed replies once and never automatically replay uncertain inference.

- Use keyless OpenStreetMap raster tiles for the Leaflet basemap; CARTO requires credentials and otherwise renders API-key warning tiles.
- Resolve bus street names through a public server function only when a vehicle popup is open; cache and serialize Nominatim lookups to respect provider usage limits without delaying GPS refreshes.

- Pin the TanStack Start, React Router, router-core, and router-plugin dependencies to exact mutually compatible versions and synchronize both Bun and npm lockfiles after dependency changes; Vercel installs with npm and newer Start releases can require a different Vite major.- GTFS-RT upstreams live in src/lib/gtfsrt/upstreams.ts, tried in order (primary, then user-owned backup project); add new feed callers through fetchUpstream so fallback stays uniform.

- Wrapped 2026 stats = fixed Lovable-analytics baseline (1 Jan–4 Dec 2026) in src/lib/wrapped/stats.ts plus anonymous per-session counters in wrapped_counts from 5 Dec only, so the two never overlap; counters record only on the published hosts.
- Wrapped songs are Lovable Assets pointers in src/assets/wrapped/, discovered via import.meta.glob; add a song by uploading another pointer there.

- Push notifications use Firebase Cloud Messaging through its linked connector; store registration tokens in fcm_subscriptions and expose only the connection-provided VITE web configuration to browser code. Preferences stay device-local and explicitly synchronized through the FCM subscription RPC; migrate favorites only on first use so notification stop edits never change favorites. Keep firebase-messaging-sw.js separate from any offline worker.
- Record an arrival notification as delivered only after the push provider accepts it, so transient delivery failures remain retryable.

- Keep admin presentation in focused panels under `src/components/admin`, with browser-safe status and validation helpers in `src/lib/admin/presentation.ts`; retain existing server authorization and mutation functions so presentation changes do not alter permissions or delivery rules.
- Scheduled service alerts reuse the existing Telegram tick for delayed delivery; gate notifications by the active interval and record acceptance per recipient to prevent premature sends and allow retries.

- Keep festive visibility in the browser-safe holiday helper and styles scoped to the festive band; this makes expiry testable without affecting transport indicators.
- The Android shell lives in `android/` and uses Capacitor to load `https://arroyobus.net`; keep its Firebase package `com.android.arroyobusproyectoindependiente` aligned with `google-services.json`, and send native notification presentation plus safe web data in the shared FCM payload.
