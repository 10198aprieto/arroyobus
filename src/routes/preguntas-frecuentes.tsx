import { createFileRoute, Link } from "@tanstack/react-router";
import { ContentPage, seoHead } from "@/components/ContentPage";

const FAQ: { q: string; a: string }[] = [
  { q: "¿Cuánto cuesta el autobús urbano de Arroyo?", a: "El billete sencillo cuesta 1,80 € y se compra a bordo. Con la tarjeta BusCyL de la Junta de Castilla y León hay descuentos, y es gratuita para las personas empadronadas en la comunidad." },
  { q: "¿Sirve la tarjeta BusCyL en los autobuses de Valladolid?", a: "No. Los autobuses urbanos de Valladolid (AUVASA) tienen su propio sistema de pago, y el transbordo entre el bus de Arroyo y AUVASA no es gratuito con BusCyL." },
  { q: "¿Qué líneas hay?", a: "Cuatro: Azul (Valladolid · La Vega · Sotoverde), Roja (Valladolid · La Flecha · Sotoverde), Verde (Arroyo · Universidades) y Búho, el servicio nocturno de fin de semana entre Plaza Poniente y Arroyo." },
  { q: "¿Por qué no veo ningún autobús en el mapa?", a: "Cuando los vehículos no transmiten GPS, el mapa se queda vacío y aparece un aviso. No significa necesariamente que no haya servicio: los horarios programados siguen disponibles en cada parada." },
  { q: "¿Qué significa «En vivo» y «Horario» en las llegadas?", a: "«En vivo» se calcula con la posición real del autobús; «Horario» es la hora programada, que mostramos cuando no hay posición disponible." },
  { q: "¿Es ArroyoBus la web oficial del Ayuntamiento o del operador?", a: "No. ArroyoBus es un proyecto independiente que reúne y presenta datos públicos del servicio. Para reclamaciones oficiales dirígete al Ayuntamiento o al operador." },
  { q: "¿Cómo recibo un aviso cuando llega mi bus?", a: "Activa las notificaciones en la portada y añade tus paradas (hasta 20). También puedes usar el bot de Telegram o preguntar a Alexa." },
  { q: "¿Puedo usar los datos en mi propia aplicación?", a: "Sí. ArroyoBus publica los horarios en GTFS y las posiciones en tiempo real en GTFS-RT, formatos estándar abiertos." },
  { q: "¿Hay app para Android?", a: "Sí, estamos trabajando para que ArroyoBus (proyecto independiente) tenga una aplicación Android que muestre la misma información que la web y reciba las mismas notificaciones." },
  { q: "He visto un error en una parada o un horario, ¿qué hago?", a: "Escríbenos desde la página de contacto indicando la parada y lo que has visto. Revisamos cada mensaje." },
];

export const Route = createFileRoute("/preguntas-frecuentes")({
  head: () => {
    const h = seoHead("Preguntas frecuentes sobre el bus de Arroyo · ArroyoBus", "Respuestas sobre tarifas, BusCyL, líneas, tiempo real, notificaciones y datos abiertos del autobús de Arroyo de la Encomienda.");
    return { ...h, scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }] };
  },
  component: () => (
    <ContentPage kicker="Ayuda" title="Preguntas frecuentes" intro="Lo que más nos preguntan sobre el autobús de Arroyo de la Encomienda y sobre ArroyoBus.">
      <div className="divide-y divide-border border-y border-border">
        {FAQ.map((f) => (
          <details key={f.q} className="py-4 group">
            <summary className="font-semibold cursor-pointer">{f.q}</summary>
            <p className="mt-2 text-muted-foreground">{f.a}</p>
          </details>
        ))}
      </div>
      <p className="text-sm">¿No encuentras tu respuesta? <Link to="/contacto" className="underline">Escríbenos</Link> o lee las <Link to="/guias" className="underline">guías</Link>.</p>
    </ContentPage>
  ),
});
