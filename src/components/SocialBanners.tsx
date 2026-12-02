const NETWORKS = [
  { name: "Instagram", href: "https://www.instagram.com/arroyobusapp", cls: "bg-linear-to-br from-purple-600 via-pink-500 to-orange-400", ig: true, icon: "M12 7a5 5 0 100 10 5 5 0 000-10zm0 8.2a3.2 3.2 0 110-6.4 3.2 3.2 0 010 6.4zM17.3 5.5a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4zM12 2c-2.7 0-3 0-4.1.1C4.2 2.2 2.2 4.2 2.1 7.9 2 9 2 9.3 2 12s0 3 .1 4.1c.1 3.7 2.1 5.7 5.8 5.8 1.1.1 1.4.1 4.1.1s3 0 4.1-.1c3.7-.1 5.7-2.1 5.8-5.8.1-1.1.1-1.4.1-4.1s0-3-.1-4.1c-.1-3.7-2.1-5.7-5.8-5.8C15 2 14.7 2 12 2z" },
  { name: "TikTok", href: "https://www.tiktok.com/@arroyobusapp", cls: "bg-neutral-900", icon: "M16.6 5.8A4.3 4.3 0 0115.5 3h-3.2v12.4a2.6 2.6 0 11-1.8-2.5V9.6a5.8 5.8 0 105 5.8V9a7.4 7.4 0 004.3 1.4V7.2a4.3 4.3 0 01-3.2-1.4z" },
  { name: "X", href: "https://x.com/arroyobusapp", cls: "bg-black", icon: "M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z" },
];

export default function SocialBanners() {
  return (
    <section aria-labelledby="redes-title" className="space-y-3">
      <h2 id="redes-title" className="text-2xl font-bold">📲 Síguenos en redes y entérate antes que nadie</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {NETWORKS.map((n) => (
          <a key={n.name} href={n.href} target="_blank" rel="noopener noreferrer"
            className={`${n.cls} flex items-center gap-3 rounded-2xl p-5 text-white shadow-lg ring-2 ring-white/20 transition-transform hover:-translate-y-1 hover:shadow-xl`}>
            {"ig" in n ? (
              <svg viewBox="0 0 24 24" className="h-10 w-10 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-10 w-10 shrink-0 fill-current" aria-hidden><path d={n.icon} /></svg>
            )}
            <span className="min-w-0">
              <span className="block text-lg font-bold">{n.name}</span>
              <span className="block truncate text-sm opacity-90">@arroyobusapp · Seguir →</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
