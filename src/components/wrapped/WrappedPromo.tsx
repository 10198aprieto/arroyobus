import { Link } from "@tanstack/react-router";

export default function WrappedPromo() {
  return (
    <Link to="/wrapped-2026" className="group relative block overflow-hidden rounded-3xl bg-wr-ink p-6 text-wr-paper shadow-lg transition-transform hover:-translate-y-0.5 focus-visible:outline-4 focus-visible:outline-wr-acid sm:p-8">
      <div aria-hidden className="absolute -right-10 -top-10 size-40 rounded-full bg-wr-acid transition-transform group-hover:scale-110" />
      <div aria-hidden className="absolute -bottom-8 right-24 size-20 rotate-12 bg-wr-pink" />
      <p className="relative text-xs font-bold uppercase tracking-widest text-wr-acid">Nuevo · Resumen del año</p>
      <p className="relative mt-1 font-wr text-4xl uppercase leading-none sm:text-5xl" style={{ fontFamily: '"Anton","Outfit",Impact,sans-serif' }}>ArroyoBus<br />Wrapped 2026</p>
      <p className="relative mt-2 font-semibold">Descubre cómo ha sido nuestro año →</p>
    </Link>
  );
}
