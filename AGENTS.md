# Project architecture rules

- Use keyless OpenStreetMap raster tiles for the Leaflet basemap; CARTO requires credentials and otherwise renders API-key warning tiles.

- Pin the TanStack Start, React Router, router-core, and router-plugin dependencies to exact mutually compatible versions and synchronize both Bun and npm lockfiles after dependency changes; Vercel installs with npm and newer Start releases can require a different Vite major.- GTFS-RT upstreams live in src/lib/gtfsrt/upstreams.ts, tried in order (primary, then user-owned backup project); add new feed callers through fetchUpstream so fallback stays uniform.
