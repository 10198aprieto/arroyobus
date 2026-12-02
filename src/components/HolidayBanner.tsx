import { useEffect, useState } from "react";

// Visible hasta el 10 de enero de 2027 (hora de Madrid).
const END = new Date("2027-01-10T00:00:00+01:00").getTime();
const EMOJIS = ["🎄", "✨", "🎁", "❄️", "⭐", "🎉", "🚌", "☃️"];

export default function HolidayBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => setShow(Date.now() < END), []);
  if (!show) return null;
  return (
    <div
      role="status"
      className="holiday-banner relative overflow-hidden bg-linear-to-r from-red-700 via-emerald-700 to-red-700 text-white"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {EMOJIS.concat(EMOJIS).map((e, i) => (
          <span
            key={i}
            className="holiday-flake absolute -top-4 text-sm"
            style={{ left: `${(i * 6.3) % 100}%`, animationDelay: `${(i * 0.7) % 6}s` }}
          >
            {e}
          </span>
        ))}
      </div>
      <p className="relative mx-auto flex max-w-5xl items-center justify-center gap-2 px-4 py-2 text-center text-sm font-semibold">
        <span aria-hidden className="holiday-bounce inline-block">🎅</span>
        ¡ArroyoBus te desea Felices Fiestas y un Feliz Año 2027! 🎄✨
        <span aria-hidden className="holiday-bounce inline-block" style={{ animationDelay: ".4s" }}>🎁</span>
      </p>
      <style>{`
        .holiday-flake{animation:holiday-fall 6s linear infinite;opacity:.8}
        @keyframes holiday-fall{0%{transform:translateY(0) rotate(0)}100%{transform:translateY(70px) rotate(360deg)}}
        .holiday-bounce{animation:holiday-bounce 1.2s ease-in-out infinite}
        @keyframes holiday-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
        @media (prefers-reduced-motion: reduce){.holiday-flake,.holiday-bounce{animation:none}.holiday-flake{display:none}}
      `}</style>
    </div>
  );
}
