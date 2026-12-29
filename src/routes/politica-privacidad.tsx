import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/politica-privacidad")({
  component: PoliticaPrivacidad,
  head: () => ({
    meta: [
      { title: "Política de Privacidad — ArroyoBus" },
      { name: "description", content: "Política de privacidad y protección de datos de ArroyoBus conforme al RGPD y la LOPDGDD." },
      { property: "og:title", content: "Política de Privacidad — ArroyoBus" },
      { property: "og:description", content: "Información sobre el tratamiento de datos personales en ArroyoBus." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function PoliticaPrivacidad() {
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
          <ShieldCheck className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold tracking-tight">Política de Privacidad</h1>
        </div>
        <p className="text-muted-foreground mb-12 text-lg">
          Última actualización: 29 de diciembre de 2026
        </p>

        <div className="space-y-8 text-sm leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold mb-3">1. Responsable del tratamiento</h2>
            <p className="text-muted-foreground">
              El responsable del tratamiento de los datos personales que pudieran recogerse a
              través de este sitio web es <strong className="text-foreground">Mateo Fernández Prieto</strong>,
              titular del proyecto ArroyoBus - Autobuses en Tiempo Real. Datos de contacto:
            </p>
            <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
              <li><strong className="text-foreground">NIF:</strong> 71572693-M.</li>
              <li><strong className="text-foreground">Dirección:</strong> C/ San Quince, nº 7, Chalet, 47195 — Arroyo de la Encomienda (Valladolid).</li>
              <li><strong className="text-foreground">Teléfono:</strong> <a href="tel:+34644869070" className="text-primary underline">644 869 070</a>.</li>
              <li><strong className="text-foreground">Email:</strong> <a href="mailto:arroyobusmaps@gmail.com" className="text-primary underline">arroyobusmaps@gmail.com</a>.</li>
              <li><strong className="text-foreground">Sitios web:</strong> arroyobus.lovable.app y www.arroyobus.net.</li>
              <li><strong className="text-foreground">Contacto adicional:</strong> formulario de <Link to="/contacto" className="text-primary underline">contacto</Link>.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">2. Normativa aplicable</h2>
            <p className="text-muted-foreground mb-2">
              Esta política está adaptada a la normativa española y europea vigente en materia de
              protección de datos personales en internet. En concreto, respeta:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              <li>Reglamento (UE) 2016/679, de 27 de abril de 2016 (RGPD).</li>
              <li>Ley Orgánica 3/2018, de 5 de diciembre, de Protección de Datos Personales y garantía de los derechos digitales (LOPD-GDD).</li>
              <li>Real Decreto 1720/2007, de 21 de diciembre (RDLOPD).</li>
              <li>Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE).</li>
            </ul>
            <p className="text-muted-foreground mt-2">
              En cumplimiento del RGPD y la LOPD-GDD, los datos recabados mediante los formularios
              del sitio quedarán incorporados y serán tratados con el fin de facilitar, agilizar y
              cumplir los compromisos establecidos con el Usuario, o para atender su solicitud o
              consulta. Salvo que resulte de aplicación la excepción del artículo 30.5 del RGPD, se
              mantiene un registro de actividades de tratamiento.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">3. Principios aplicables al tratamiento</h2>
            <p className="text-muted-foreground mb-2">
              El tratamiento de los datos personales del Usuario se somete a los principios del
              artículo 5 del RGPD y del artículo 4 y siguientes de la LOPD-GDD:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              <li><strong className="text-foreground">Licitud, lealtad y transparencia:</strong> se requerirá el consentimiento previa información transparente de los fines.</li>
              <li><strong className="text-foreground">Limitación de la finalidad:</strong> fines determinados, explícitos y legítimos.</li>
              <li><strong className="text-foreground">Minimización de datos:</strong> únicamente los estrictamente necesarios.</li>
              <li><strong className="text-foreground">Exactitud:</strong> datos exactos y actualizados.</li>
              <li><strong className="text-foreground">Limitación del plazo de conservación:</strong> solo durante el tiempo necesario.</li>
              <li><strong className="text-foreground">Integridad y confidencialidad:</strong> garantizando su seguridad.</li>
              <li><strong className="text-foreground">Responsabilidad proactiva:</strong> el Responsable asegura el cumplimiento de los anteriores.</li>
            </ul>
            <p className="text-muted-foreground mt-2">
              Las categorías de datos tratadas son las descritas en el apartado 4 y siguientes, como datos
              identificativos y de contacto, ubicación cuando la compartes, preferencias de uso y el
              contenido de tus mensajes. No se solicitan categorías especiales de datos en el sentido del
              artículo 9 del RGPD; no las incluyas en tus mensajes.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">4. Datos que se tratan</h2>
            <p className="text-muted-foreground mb-2">
              ArroyoBus es un servicio de consulta de transporte público. El uso ordinario del
              sitio <strong className="text-foreground">no requiere registro</strong> y no se
              recopilan datos personales identificativos por defecto. Únicamente se tratan:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              <li><strong className="text-foreground">Ubicación:</strong> solo si la autorizas en tu navegador o en la app. Sirve para mostrar las paradas cercanas y planificar rutas, y se usa en tu dispositivo. Si envías un aviso de «¿Pasa algo en tu bus?», tu posición se usa en ese momento para comprobar que estás cerca del bus (radio de 1,5 km) y no se guarda junto al aviso.</li>
              <li><strong className="text-foreground">Avisos de pasajeros:</strong> la categoría, el texto (máx. 300 caracteres) y el bus elegido se publican de forma anónima en la web y en el canal de Telegram, y se borran automáticamente a los 15 minutos.</li>
              <li><strong className="text-foreground">Notificaciones:</strong> si las activas, guardamos el identificador de notificaciones de tu dispositivo (Firebase Cloud Messaging, de Google) y tus preferencias: avisos, llegadas y hasta 20 paradas vigiladas. Se borran cuando desactivas las notificaciones o el identificador deja de ser válido.</li>
              <li><strong className="text-foreground">Cuenta y asistente:</strong> si inicias sesión (correo o Google), guardamos tu correo y una única conversación privada vinculada a tu cuenta. Las preguntas se procesan mediante Lovable AI Gateway para responder sobre transporte; no incluyas información sensible. Si pides que te contactemos, guardamos tu nombre, correo y consulta, te enviamos un correo de confirmación y avisamos al equipo en hola@arroyobus.net.</li>
              <li><strong className="text-foreground">Formulario de contacto y opiniones:</strong> nombre, correo y mensaje que nos envíes voluntariamente, solo para responderte.</li>
              <li><strong className="text-foreground">Bot de Telegram:</strong> identificador de chat, comandos, favoritos y suscripciones a alertas, si usas el bot voluntariamente. Se eliminan al darte de baja.</li>
              <li><strong className="text-foreground">Bot de WhatsApp:</strong> se detalla en el apartado 4 ter.</li>
              <li><strong className="text-foreground">Contadores anónimos:</strong> contamos visitas y, para ArroyoBus Wrapped, qué paradas y líneas se consultan, una vez por sesión y sin identificarte.</li>
              <li><strong className="text-foreground">Datos guardados en tu dispositivo:</strong> favoritos, tarjetas Buscyl, preferencias de panel y notificaciones, tu elección sobre cookies y si has cerrado banners. Se quedan en tu navegador y puedes borrarlos limpiando sus datos.</li>
              <li><strong className="text-foreground">Calle de un autobús:</strong> al abrir la ficha de un bus en el mapa, nuestro servidor consulta a OpenStreetMap (Nominatim) la calle de la posición del bus. No se envía ningún dato tuyo.</li>
              <li><strong className="text-foreground">Registros técnicos:</strong> dirección IP, navegador y fecha de acceso en los registros de nuestros proveedores, solo para seguridad y funcionamiento.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">4 bis. Estadísticas, publicidad y servicios de terceros</h2>
            <p className="text-muted-foreground mb-2"><strong className="text-foreground">Estadísticas de Lovable.</strong> Nuestro proveedor de alojamiento recoge estadísticas de uso que no utilizan cookies, no guardan nada en tu dispositivo, no conservan direcciones IP y no te identifican. Registra las páginas visitadas, de dónde llegas, tu país, navegador, sistema operativo y tipo de dispositivo, cuánto tiempo permaneces, la velocidad de carga, los errores y los clics en botones y enlaces. Registramos los clics y otras acciones de todos los visitantes, salvo que tu navegador envíe una señal Global Privacy Control. Los datos detallados se conservan 90 días y los resúmenes diarios un año. Lovable recoge estos datos por nosotros. <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer" className="text-primary underline">La política de privacidad de Lovable</a> explica cómo los trata.</p>
            <p className="text-muted-foreground mb-2"><strong className="text-foreground">Cookie técnica de alojamiento.</strong> Nuestro proveedor de alojamiento establece una cookie estrictamente necesaria que garantiza que todas las páginas que cargas provienen de la misma versión del sitio. No contiene información sobre ti y caduca en un máximo de 7 días.</p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              <li><strong className="text-foreground">Google Analytics:</strong> solo se carga si aceptas las cookies analíticas en el banner, con la IP anonimizada. Lo recibe Google.</li>
              <li><strong className="text-foreground">Google AdSense:</strong> el script publicitario de Google se carga en las páginas y Google puede usar cookies o identificadores para mostrar y medir anuncios. Más información en <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer" className="text-primary underline">la política de publicidad de Google</a>.</li>
              <li><strong className="text-foreground">Vercel Analytics:</strong> en arroyobus.net, Vercel mide visitas de forma agregada.</li>
              <li><strong className="text-foreground">Recepcionista de voz (Arsys):</strong> el widget de voz se carga desde Arsys; si hablas con él, Arsys procesa la conversación.</li>
              <li><strong className="text-foreground">Mapas e imágenes:</strong> las teselas del mapa se cargan desde OpenStreetMap y la vista de calle de las paradas desde Google, que reciben tu IP al cargarlas.</li>
              <li><strong className="text-foreground">Inicio de sesión con Google:</strong> si lo eliges, Google nos comparte tu nombre y correo.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">4 ter. Bot de WhatsApp</h2>
            <p className="text-muted-foreground">
              El bot de WhatsApp de ArroyoBus (+34 983 18 21 17) es voluntario y solo trata datos cuando tú le escribes. Los mensajes pasan por WhatsApp (Meta), que aplica además <a href="https://www.whatsapp.com/legal/privacy-policy-eea" target="_blank" rel="noopener noreferrer" className="text-primary underline">la política de privacidad de WhatsApp</a>.
            </p>
            <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
              <li><strong className="text-foreground">Número de teléfono:</strong> para responderte y asociar tus preferencias.</li>
              <li><strong className="text-foreground">Preferencias:</strong> paradas favoritas, casa, trabajo, última parada consultada, fecha de tu último mensaje y avisos de llegada pendientes (vigentes como máximo 1 hora).</li>
              <li><strong className="text-foreground">Reportes y sugerencias:</strong> la parada, el tipo de problema o el texto que envíes, junto a tu número.</li>
              <li><strong className="text-foreground">Ubicación:</strong> si la envías, se usa en ese momento para buscar las paradas cercanas y el bot no la guarda, salvo lo indicado sobre la atención personal.</li>
              <li><strong className="text-foreground">Atención personal:</strong> si eliges «Hablar con un agente», tus mensajes (y la ubicación que envíes en ese modo) se reenvían al WhatsApp del Responsable, donde quedan en la conversación, y el sistema guarda la referencia de cada reenvío junto a tu número.</li>
              <li><strong className="text-foreground">Estadísticas:</strong> se cuentan las paradas y rutas consultadas sin asociarlas a tu número.</li>
              <li><strong className="text-foreground">Control técnico:</strong> identificadores de mensajes, para no procesarlos dos veces.</li>
            </ul>
            <p className="text-muted-foreground mt-2">
              Escribe <strong className="text-foreground">BORRAR</strong> al bot y confirma para eliminar tus preferencias, favoritos, avisos, reportes, sugerencias y referencias de atención. Para borrar también la conversación de atención personal, solicítalo por los medios del apartado 8.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">5. Base jurídica y finalidad</h2>
            <p className="text-muted-foreground">
              El tratamiento se basa en el <strong className="text-foreground">consentimiento del
              interesado</strong> (art. 6.1.a RGPD) para la geolocalización y los bots de Telegram y WhatsApp, en
              la <strong className="text-foreground">ejecución de medidas precontractuales</strong>
              (art. 6.1.b RGPD) para las consultas recibidas, incluidas las que hagas por WhatsApp, y en el <strong className="text-foreground">
              interés legítimo</strong> (art. 6.1.f RGPD) del responsable para garantizar la
              seguridad y el correcto funcionamiento del servicio.
            </p>
            <p className="text-muted-foreground mt-2">
              El Usuario tendrá derecho a retirar su consentimiento en cualquier momento, siendo tan
              fácil retirarlo como darlo; como regla general, su retirada no condicionará el uso del
              Sitio Web. Cuando el Usuario facilite datos a través de formularios, se le informará
              de cuáles son de cumplimentación obligatoria por resultar imprescindibles para el
              correcto desarrollo de la operación.
            </p>
            <p className="text-muted-foreground mt-2">
              Los datos podrán utilizarse, además, con finalidad operativa y estadística y para
              actividades propias del objeto del proyecto, así como para mejorar la calidad, el
              funcionamiento y la navegación por el Sitio Web. En el momento de la obtención de los
              datos se informará del fin o fines específicos del tratamiento.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">6. Plazos de conservación</h2>
            <p className="text-muted-foreground">
              Los datos se conservarán durante el tiempo estrictamente necesario para la finalidad
              para la que fueron recabados y, en su caso, durante los plazos legalmente exigidos.
              Los registros técnicos del servidor se conservan, por regla general, un máximo de
              30 días. Los datos del bot de Telegram se eliminan al desuscribirse el usuario.
              En el bot de WhatsApp, los identificadores de mensajes se eliminan a los 7 días, las
              referencias de atención personal a los 30 días, y los reportes, sugerencias y
              preferencias de usuarios inactivos a los 18 meses, o antes si usas BORRAR.
            </p>
            <p className="text-muted-foreground mt-2">
              Con carácter general, y salvo los plazos más breves indicados, los datos personales se
              conservarán durante un máximo de <strong className="text-foreground">18 meses</strong>,
              o hasta que el Usuario solicite su supresión.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">7. Destinatarios y transferencias internacionales</h2>
            <p className="text-muted-foreground">
              No se cederán datos a terceros salvo obligación legal. La infraestructura del sitio
              se apoya en proveedores de servicios en la nube (Lovable Cloud / Supabase y
              Cloudflare) que pueden alojar datos en servidores ubicados en la Unión Europea o
              en países con un nivel adecuado de protección reconocido por la Comisión Europea,
              o bajo Cláusulas Contractuales Tipo.
            </p>
            <p className="text-muted-foreground mt-2">
              Los datos personales del Usuario podrán ser comunicados a los siguientes destinatarios
              o categorías de destinatarios:
            </p>
            <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
              <li><strong className="text-foreground">Google Ireland Limited</strong>, Gordon House, Barrow Street, Dublín 4, Irlanda.</li>
              <li><strong className="text-foreground">Lovable Labs Incorporated</strong>, Estocolmo, Suecia (alojamiento, base de datos, correo, estadísticas y asistente).</li>
              <li><strong className="text-foreground">Vercel Inc.</strong> (alojamiento de arroyobus.net) y <strong className="text-foreground">OpenStreetMap Foundation</strong> (mapas y nombres de calles).</li>
              <li><strong className="text-foreground">WhatsApp Ireland Limited</strong> (Meta), Merrion Road, Dublín 4, D04 X2K5, Irlanda (mensajería del bot de WhatsApp).</li>
              <li><strong className="text-foreground">Supabase, Inc.</strong> (funciones y base de datos del bot de WhatsApp).</li>
              <li><strong className="text-foreground">Telegram FZ-LLC</strong>, Dubái Media City, Dubái, Emiratos Árabes Unidos.</li>
              <li><strong className="text-foreground">Arsys Internet, S.L.U.</strong>, C/ Madre de Dios, 21, 26004 Logroño (La Rioja), España, CIF B85294916.</li>
            </ul>
            <p className="text-muted-foreground mt-2">
              En caso de que el Responsable tenga la intención de transferir datos personales a un
              tercer país u organización internacional, se informará al Usuario, en el momento de la
              obtención de los datos, del destino y de la existencia o ausencia de una decisión de
              adecuación de la Comisión Europea.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">8. Derechos del interesado</h2>
            <p className="text-muted-foreground">
              El usuario puede ejercer en cualquier momento los derechos de <strong className="text-foreground">
              acceso, rectificación, supresión, limitación del tratamiento, oposición y
              portabilidad</strong>, así como retirar el consentimiento prestado, dirigiendo su
              solicitud a través del formulario de contacto, acreditando su identidad.
            </p>
            <p className="text-muted-foreground mt-2">
              También le asiste el <strong className="text-foreground">derecho a no ser objeto de
              decisiones basadas únicamente en el tratamiento automatizado</strong>, incluida la
              elaboración de perfiles, salvo que la legislación vigente establezca lo contrario.
            </p>
            <p className="text-muted-foreground mt-2">
              Los derechos podrán ejercitarse mediante comunicación escrita dirigida al Responsable
              con la referencia <strong className="text-foreground">"RGPD-arroyobus.lovable.app / www.arroyobus.net"</strong>, indicando:
            </p>
            <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
              <li>Nombre y apellidos del Usuario y copia del DNI (o cualquier otro medio válido en derecho que acredite su identidad). En caso de representación, identificación y documento acreditativo del representante.</li>
              <li>Petición con los motivos específicos de la solicitud o la información a la que se quiere acceder.</li>
              <li>Domicilio a efectos de notificaciones.</li>
              <li>Fecha y firma del solicitante.</li>
              <li>Todo documento que acredite la petición formulada.</li>
            </ul>
            <p className="text-muted-foreground mt-2">
              La solicitud puede enviarse a: C/ San Quince, nº 7, Chalet, 47195 — Arroyo de la
              Encomienda (Valladolid), o a{" "}
              <a href="mailto:arroyobusmaps@gmail.com" className="text-primary underline">arroyobusmaps@gmail.com</a>.
            </p>
            <p className="text-muted-foreground mt-2">
              Asimismo, tiene derecho a presentar una reclamación ante la <strong className="text-foreground">
              Agencia Española de Protección de Datos</strong> (<a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer" className="text-primary underline">www.aepd.es</a>)
              si considera que el tratamiento de sus datos infringe la normativa aplicable.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">9. Medidas de seguridad</h2>
            <p className="text-muted-foreground">
              Se aplican las medidas técnicas y organizativas adecuadas para garantizar un nivel
              de seguridad apropiado al riesgo, incluyendo el cifrado de las comunicaciones
              mediante HTTPS y controles de acceso a los sistemas.
            </p>
            <p className="text-muted-foreground mt-2">
              El Sitio Web cuenta con certificado SSL (Secure Socket Layer), de modo que la
              transmisión de datos entre el servidor y el Usuario está cifrada. No obstante, dado
              que no es posible garantizar la inexpugnabilidad de internet, el Responsable se
              compromete a comunicar al Usuario sin dilación indebida cualquier violación de la
              seguridad de los datos personales que entrañe un alto riesgo para sus derechos y
              libertades. Los datos serán tratados como confidenciales por el Responsable y por toda
              persona a la que les haga accesibles.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">10. Menores de edad</h2>
            <p className="text-muted-foreground">
              El servicio puede ser utilizado por menores siempre que cuenten con la autorización
              de sus padres o tutores. No se recogen intencionadamente datos personales de
              menores de 14 años.
            </p>
            <p className="text-muted-foreground mt-2">
              Conforme a los artículos 8 del RGPD y 7 de la LOPD-GDD, solo los mayores de 14 años
              podrán otorgar válidamente su consentimiento; para los menores de esa edad será
              necesario el consentimiento de sus padres o tutores.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">11. Enlaces a sitios web de terceros</h2>
            <p className="text-muted-foreground">
              El Sitio Web puede incluir hipervínculos que permiten acceder a páginas web de terceros
              que no son operadas por ArroyoBus. Sus titulares disponen de sus propias políticas de
              protección de datos, siendo en cada caso responsables de sus propios ficheros y
              prácticas de privacidad.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">12. Aceptación y cambios en esta política</h2>
            <p className="text-muted-foreground">
              Es necesario que el Usuario haya leído y esté conforme con las condiciones de
              protección de datos contenidas en esta Política de Privacidad. El uso del Sitio Web
              implica su aceptación.
            </p>
            <p className="text-muted-foreground mt-2">
              ArroyoBus se reserva el derecho a modificar esta Política, ya sea por criterio propio o
              motivado por cambios legislativos, jurisprudenciales o doctrinales de la Agencia
              Española de Protección de Datos. Los cambios no serán notificados de forma explícita,
              por lo que se recomienda consultar esta página periódicamente.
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
