import { createFileRoute, Link } from "@tanstack/react-router";
import { ContentPage, seoHead } from "@/components/ContentPage";

export const Route = createFileRoute("/sobre-nosotros")({
  head: () => seoHead("Sobre ArroyoBus · Proyecto independiente de transporte en Arroyo", "Quién hace ArroyoBus, por qué existe y de dónde salen sus datos sobre el autobús urbano de Arroyo de la Encomienda."),
  component: () => (
    <ContentPage kicker="Sobre nosotros" title="Qué es ArroyoBus" intro="ArroyoBus es un proyecto independiente creado por Mateo Fernández Prieto para que cualquier vecino de Arroyo de la Encomienda sepa cuándo llega su autobús.">
      <section>
        <h2 className="text-xl font-semibold mb-2">Por qué existe</h2>
        <p>La información del autobús urbano de Arroyo estaba dispersa y era difícil de consultar desde el móvil. ArroyoBus reúne en un solo sitio el mapa en tiempo real, las llegadas a cada parada, los horarios, los avisos del servicio y las conexiones con los autobuses de Valladolid.</p>
      </section>
      <section>
        <h2 className="text-xl font-semibold mb-2">De dónde salen los datos</h2>
        <p className="mb-3">Las posiciones de los autobuses proceden de la fuente pública del operador (ActioSAE). Los horarios forman parte del horario programado del servicio, y los datos de AUVASA para el planificador proceden del repositorio abierto api-auvasa de VallaBus. Los lugares cercanos a cada parada salen de OpenStreetMap.</p>
        <p>ArroyoBus no es la web oficial del Ayuntamiento ni del operador. Intentamos que todo sea exacto, pero ante cualquier duda manda la información oficial.</p>
      </section>
      <section>
        <h2 className="text-xl font-semibold mb-2">Qué puedes hacer aquí</h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Ver los autobuses moviéndose en el mapa y las llegadas a tu parada.</li>
          <li>Consultar líneas, paradas y horarios, y lo que hay cerca de cada parada.</li>
          <li>Planificar un trayecto hasta cualquier punto de Valladolid.</li>
          <li>Recibir avisos en el móvil, por Telegram o preguntar a Alexa.</li>
          <li>Leer guías sobre tarifas, BusCyL, transbordos y el Búho.</li>
        </ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold mb-2">Contacto</h2>
        <p>Sugerencias, errores o propuestas: <Link to="/contacto" className="underline">formulario de contacto</Link>. También estamos en Instagram, TikTok y X como @arroyobusapp.</p>
      </section>
    </ContentPage>
  ),
});
