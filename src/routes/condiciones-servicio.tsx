import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, FileText } from "lucide-react";

export const Route = createFileRoute("/condiciones-servicio")({
  component: CondicionesServicio,
  head: () => ({
    meta: [
      { title: "Condiciones del Servicio — ArroyoBus" },
      {
        name: "description",
        content:
          "Condiciones del servicio de ArroyoBus: qué ofrece, cómo se activan las notificaciones, uso correcto, fiabilidad de los datos, feed GTFS y responsabilidades.",
      },
      { property: "og:title", content: "Condiciones del Servicio — ArroyoBus" },
      {
        property: "og:description",
        content:
          "Reglas de uso del mapa en vivo, los horarios, el asistente y las notificaciones de ArroyoBus.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function CondicionesServicio() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Volver al inicio
        </Link>

        <div className="flex items-center gap-3 mb-2">
          <FileText className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold tracking-tight">Condiciones del Servicio</h1>
        </div>
        <p className="text-muted-foreground mb-12 text-lg">
          Última actualización: 29 de diciembre de 2026
        </p>

        <div className="space-y-8 text-sm leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold mb-3">1. Aceptación de estas condiciones</h2>
            <p className="text-muted-foreground">
              Las presentes Condiciones del Servicio regulan el uso de ArroyoBus y de las funciones
              que ofrece: el mapa con autobuses en tiempo real, las fichas de paradas y líneas, los
              horarios, el planificador de viajes, las notificaciones, el asistente de consultas, el bot de WhatsApp y
              los datos abiertos (feeds GTFS y GTFS Realtime).
            </p>
            <p className="text-muted-foreground mt-2">
              Al usar la web, la aplicación de Android o cualquiera de estos servicios, aceptas estas
              condiciones. Si no estás de acuerdo con alguna de ellas, deja de usar el servicio.
              Estas condiciones se complementan con el{" "}
              <Link to="/aviso-legal" className="text-primary underline">Aviso Legal</Link>, la{" "}
              <Link to="/politica-privacidad" className="text-primary underline">Política de Privacidad</Link>{" "}
              y la <Link to="/politica-cookies" className="text-primary underline">Política de Cookies</Link>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">2. Qué es ArroyoBus y qué no es</h2>
            <p className="text-muted-foreground">
              ArroyoBus es un proyecto personal, independiente y gratuito que muestra información de
              transporte público. <strong className="text-foreground">No está afiliado, asociado ni
              respaldado</strong> por ActioSAE, por el Ayuntamiento de Arroyo de la Encomienda, por
              AUVASA ni por ninguna empresa operadora de autobuses.
            </p>
            <p className="text-muted-foreground mt-2">
              ArroyoBus <strong className="text-foreground">no vende billetes, no gestiona rutas,
              no programa horarios y no puede modificar el servicio</strong>. Si un autobús no pasa,
              se retrasa o un horario cambia, la causa y la solución están siempre en el operador del
              servicio.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">3. Origen y fiabilidad de la información</h2>
            <p className="text-muted-foreground">
              La información en tiempo real procede de fuentes de terceros: la API pública de ActioSAE
              (autobuses de Arroyo de la Encomienda), los datos GTFS de AUVASA para el planificador de
              Valladolid a través del repositorio <em>api-auvasa</em> de VallaBus, y las imágenes del
              mapa de OpenStreetMap. El bot de WhatsApp usa los datos de api.arroyobus.net y, para el
              tiempo, los de Open-Meteo.
            </p>
            <p className="text-muted-foreground mt-2">
              Esa información puede llegar con retraso, incompleta, con errores o dejar de llegar.
              Cuando la fuente no envía posiciones con GPS, el mapa puede no mostrar autobuses aunque
              estén circulando; en esos casos se muestra un aviso. La ocupación que aparece en el mapa
              es una <strong className="text-foreground">estimación</strong>, no un dato del operador.
              ArroyoBus no garantiza exactitud, puntualidad, completitud ni disponibilidad.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">4. Cómo se usa el servicio</h2>
            <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
              <li>El acceso a la web es libre y gratuito: no hay que pagar ni contratar nada.</li>
              <li>
                Las funciones que guardan datos en tu cuenta (favoritos, historial del asistente)
                requieren iniciar sesión.
              </li>
              <li>
                Las notificaciones solo se envían si tú las activas desde el botón correspondiente y
                tu navegador o dispositivo lo permite; puedes desactivarlas cuando quieras.
              </li>
              <li>
                La ubicación aproximada solo se usa si la concedes, para buscar paradas cercanas o
                planificar un viaje desde donde estás.
              </li>
              <li>
                El asistente de consultas responde con información de ArroyoBus y puede pedirte tu
                nombre y correo para poder responderte una duda que no haya sabido resolver.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">5. Avisos e incidencias enviadas por pasajeros</h2>
            <p className="text-muted-foreground">
              Cualquier persona puede enviar un aviso de lo que está pasando en un autobús. Estos
              mensajes <strong className="text-foreground">no son verificados</strong>: los escribe
              otra gente y ArroyoBus no comprueba si son ciertos. Se publican en la página de avisos y
              en el canal de Telegram, y se borran automáticamente a los 15 minutos.
            </p>
            <p className="text-muted-foreground mt-2">
              Al enviar uno, aceptas que se publique de forma pública indicando que procede de
              pasajeros, y te comprometes a no enviar información falsa, spam, datos personales de
              terceros ni contenidos que vulneren la ley. ArroyoBus puede retirar los que incumplan
              estas condiciones.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">5 bis. Bot de WhatsApp</h2>
            <p className="text-muted-foreground">
              El bot de WhatsApp (+34 983 18 21 17) permite consultar llegadas, paradas cercanas, rutas directas, líneas, horarios, avisos, autobuses en vivo y el tiempo, guardar paradas, pedir un aviso de llegada, enviar reportes y sugerencias y hablar con una persona. Al usarlo aceptas estas condiciones y las de WhatsApp.
            </p>
            <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
              <li>ArroyoBus no cobra por usarlo; tu operador puede aplicarte el consumo de datos.</li>
              <li>El aviso de llegada es orientativo: puede llegar tarde, basarse en el horario previsto o no enviarse.</li>
              <li>La atención personal no es inmediata ni tiene un plazo de respuesta garantizado, y no sirve para emergencias (llama al 112).</li>
              <li>Los reportes enviados a ArroyoBus no son una reclamación oficial ante el operador ni el Ayuntamiento.</li>
              <li>No envíes spam, insultos, contenido ilícito ni datos de terceros; el acceso puede bloquearse.</li>
            </ul>
            <p className="text-muted-foreground mt-2">
              El tratamiento de tus datos se explica en la <Link to="/politica-privacidad" className="text-primary underline">Política de Privacidad</Link>. Puedes eliminarlos escribiendo BORRAR.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">6. Uso correcto del servicio</h2>
            <p className="text-muted-foreground">Te comprometes a no:</p>
            <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
              <li>Hacer un uso ilícito, lesivo de derechos de terceros o contrario al orden público.</li>
              <li>
                Enviar peticiones automatizadas masivas o repetir consultas sin descanso que
                sobrecarguen la web o las fuentes de datos de terceros.
              </li>
              <li>Suplantar a otra persona, acceder a zonas privadas sin autorización o intentar dañar el servicio.</li>
              <li>Difundir malware o intentar obtener datos ajenos.</li>
              <li>
                Vender, revender o comercializar la información de ArroyoBus sin autorización expresa.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">7. Datos abiertos: feed GTFS y GTFS Realtime</h2>
            <p className="text-muted-foreground">
              Los endpoints <code className="bg-muted px-1.5 py-0.5 rounded text-xs">/api/gtfs-rt/*</code> y
              el archivo GTFS estático se ofrecen gratuitamente para aplicaciones de información al
              viajero. A cambio se pide un uso razonable (sin peticiones excesivas), citar la fuente
              y no presentar los datos como oficiales del operador. El acceso puede limitarse o
              retirarse sin previo aviso.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">8. Disponibilidad e interrupciones</h2>
            <p className="text-muted-foreground">
              El servicio se ofrece «tal cual» y «según disponibilidad». Puede dejar de funcionar por
              mantenimiento, por cambios en las fuentes de datos, por incidencias técnicas o por
              decisión del titular, sin previo aviso y sin derecho a indemnización. No hay un nivel de
              servicio garantizado.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">9. Propiedad intelectual</h2>
            <p className="text-muted-foreground">
              El código, el diseño y la implementación de ArroyoBus son propiedad de Mateo Fernández
              Prieto. Los datos y las marcas de terceros (ActioSAE, AUVASA, OpenStreetMap, Google, WhatsApp, Meta, Open-Meteo)
              pertenecen a sus respectivos titulares y se citan con fines informativos. No se permite
              copiar o explotar el sitio sin autorización expresa y por escrito.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">10. Responsabilidad</h2>
            <p className="text-muted-foreground">
              ArroyoBus no responde de las decisiones que tomes a partir de su información (perder un
              autobús, un retraso, un viaje mal planificado), ni de los contenidos o servicios de
              terceros enlazados, ni de los avisos escritos por pasajeros. El usuario es responsable
              de hacer un uso correcto del servicio conforme a la ley y a estas condiciones.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">11. Suspensión del uso</h2>
            <p className="text-muted-foreground">
              Si se usa el servicio de forma que dañe a otras personas, a la infraestructura o a las
              fuentes de datos de terceros, el titular puede limitar o suspender el acceso a quien lo
              provoque, sin perjuicio de las acciones legales que correspondan.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">12. Cambios en las condiciones</h2>
            <p className="text-muted-foreground">
              Estas condiciones pueden actualizarse para reflejar nuevas funciones o cambios
              legales. La versión vigente es siempre la publicada en esta página, con su fecha de
              actualización. Te recomendamos revisarla de vez en cuando.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">13. Legislación aplicable</h2>
            <p className="text-muted-foreground">
              Estas condiciones se rigen por la legislación española. Salvo que la normativa en
              materia de consumidores disponga otra cosa, las partes se someten a los Juzgados y
              Tribunales de Valladolid (España).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">14. Contacto</h2>
            <p className="text-muted-foreground">
              Para cualquier duda sobre estas condiciones: Mateo Fernández Prieto, NIF 71572693-M,
              C/ San Quince, nº 7, Chalet, 47195 — Arroyo de la Encomienda (Valladolid). Teléfono{" "}
              <a href="tel:644869070" className="text-primary underline">644 869 070</a> · Email{" "}
              <a href="mailto:arroyobusmaps@gmail.com" className="text-primary underline">arroyobusmaps@gmail.com</a>.
              También puedes escribir desde la página de <Link to="/contacto" className="text-primary underline">contacto</Link>.
            </p>
          </section>
        </div>

        <footer className="mt-16 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Mateo Fernández Prieto · Todos los derechos reservados
        </footer>
      </div>
    </div>
  );
}
