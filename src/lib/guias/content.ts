// Guías editoriales de ArroyoBus. Conjunto pequeño y fijo de páginas; si crece mucho, mover fuera del código.
export interface GuideSection { h: string; p: string[]; list?: string[] }
export interface Guide { slug: string; title: string; summary: string; emoji: string; sections: GuideSection[]; links?: GuideLink[] }
export type GuideLink = { to: "/" | "/lineas" | "/paradas" | "/asistentes" | "/avisos"; label: string } | { guide: string; label: string } | { line: string; label: string };

export const GUIDES: Guide[] = [
  {
    slug: "como-moverse-en-bus-por-arroyo",
    emoji: "🚌",
    title: "Cómo moverse en autobús por Arroyo de la Encomienda",
    summary: "Las cuatro líneas urbanas, qué zonas cubre cada una y cómo elegir la tuya.",
    sections: [
      { h: "Un municipio repartido en barrios", p: [
        "Arroyo de la Encomienda no es un núcleo compacto: La Vega, La Flecha, Sotoverde, el casco antiguo y la zona comercial de Río Shopping están separados por avenidas y rotondas. Por eso el autobús urbano no da una vuelta única, sino que se organiza en varias líneas que conectan cada barrio con Valladolid.",
        "Todas las líneas comparten flota: el mismo autobús puede hacer un viaje de la Línea Roja y el siguiente de la Azul. Por eso, cuando consultas una parada en ArroyoBus, verás el número de vehículo y la línea que está haciendo en ese momento.",
      ]},
      { h: "Las líneas", p: ['Cada línea tiene su color, el mismo que verás en el mapa y en "los paneles de llegada":'], list: [
        "Línea Azul: Valladolid · La Vega · Sotoverde. Sale de la Estación de Autobuses de Valladolid, pasa por Vega Mahía, Vega de la Encomienda, Arroyo, Las Lomas, Sotoverde, RÍO Shopping, Doña Juana, Aranzana, La Flecha, y acaba en la Estación de Autobuses de Valladolid.",
        "Línea Roja: Valladolid · La Flecha · Sotoverde. Sentido contrario a la Línea Azul: Sale de la Estación de Autobuses de Valladolid, pasa por La Flecha, Aranzana, Doña Juana, RÍO Shopping, Sotoverde, Las Lomas, Arroyo, Vega de la Encomienda, Vega Mahía, y acaba en la Estación de Autobuses de Valladolid.",
        "Línea Verde: une Arroyo con la zona de universidades de Valladolid.",
        "Búho: servicio nocturno entre Plaza Poniente (Valladolid) y Arroyo, las noches de fin de semana. Hace el mismo recorrido de la Línea Roja.",
      ]},
      { h: "Cómo saber qué línea te conviene", p: [
        "Lo más rápido es abrir la ficha de la parada más cercana a tu casa: ahí aparecen las líneas que paran en ella y sus destinos. Si no sabes cuál es tu parada, el listado de paradas te muestra la que tienes más cerca usando la ubicación del móvil.",
        "Si tu destino está dentro de Valladolid, el planificador «¿A dónde vas?» de la portada combina las líneas de Arroyo con las de AUVASA y te dice dónde bajarte y qué autobús coger después.",
      ]},
    ],
    links: [{ to: "/lineas", label: "Ver todas las líneas" }, { to: "/paradas", label: "Buscar mi parada" }],
  },
  {
    slug: "tarifas-y-tarjeta-buscyl",
    emoji: "🎫",
    title: "Tarifas del autobús de Arroyo y tarjeta BusCyL",
    summary: "Cuánto cuesta el billete, qué es la tarjeta BusCyL y cómo se valida al subir.",
    sections: [
      { h: "Billete sencillo", p: ["El billete sencillo se compra a bordo al conductor y cuesta 1,80 €. Es la opción para viajes puntuales o si todavía no tienes tarjeta."] },
      { h: "Qué es la tarjeta BusCyL", p: [
        "BusCyL es la tarjeta de transporte de la Junta de Castilla y León. Sustituye a los antiguos carnés de transporte gratuito y a los abonos metropolitanos. Es gratuita para las personas empadronadas en Castilla y León y aplica descuentos generales a todos los usuarios.",
        "Se solicita en buscyl.es o en las oficinas de la Junta y de la Estación de Autobuses. Desde ArroyoBus puedes guardar tu tarjeta en el móvil para tenerla siempre a mano.",
      ]},
      { h: "Cómo validar al subir", p: ["Acerca la tarjeta (o el código en la pantalla del móvil) al escáner-validador nada más subir. Si usas la tarjeta metropolitana antigua, acércala al lector marcado con tres rayitas."] },
      { h: "Ojo: BusCyL no vale en los autobuses de Valladolid", p: ["Los autobuses urbanos de Valladolid (AUVASA) tienen su propio sistema de pago. Con BusCyL el transbordo entre el bus de Arroyo y AUVASA no es gratuito: allí necesitas la Tarjeta de Servicios Municipales, el QR de AUVASA, el Bono Joven o el Bono30, entre otros."] },
    ],
    links: [{ guide: "transbordos-con-auvasa", label: "Cómo combinar con AUVASA" }],
  },
  {
    slug: "transbordos-con-auvasa",
    emoji: "🔁",
    title: "Cómo combinar el bus de Arroyo con AUVASA en Valladolid",
    summary: "Dónde bajarse para llegar al Río Hortega, al Clínico, a la universidad, a la Plaza Mayor o al tren.",
    sections: [
      { h: "Antes de empezar", p: ["El bus de Arroyo te deja en el sur y el centro de Valladolid. Para el resto de la ciudad lo normal es cambiar a un autobús de AUVASA. Recuerda que el transbordo no es gratuito con BusCyL: necesitas un título de AUVASA."] },
      { h: "Hospital Universitario Río Hortega", p: ["Bájate en la parada Paseo de Zorrilla 65, frente al centro comercial. Desde allí, las líneas 9, C1, 6, H y 7 de AUVASA te acercan al hospital."] },
      { h: "Hospital Clínico Universitario", p: ["Desde el centro, toma la línea 1 o la 2 de AUVASA en dirección Covaresa o San Pedro Regalado. Son unos 17 minutos (8 paradas) hasta «Avenida Ramón y Cajal 3 Hospital Clínico»."] },
      { h: "Campus Miguel Delibes (UVa)", p: ["Bájate en la Estación de Autobuses y camina hasta la parada de AUVASA de Calle Recondo 4. Allí, la línea 2 en dirección San Pedro Regalado te deja en Plaza Carmen Ferreiro, junto al campus."] },
      { h: "Plaza Mayor y Plaza España", p: [
        "Para la Plaza Mayor, bájate en Paseo de Zorrilla 65 y toma la línea 1 o 2 de AUVASA hasta Plaza Fuente Dorada.",
        "Plaza España está a un paseo desde la Estación de Autobuses: sigue por Calle Recondo, Calle Gamazo y Plaza Madrid.",
      ]},
      { h: "Estación de tren Campo Grande", p: ["Bájate en la Estación de Autobuses y camina hacia el este por Calle Recondo: la estación de tren está a pocos minutos a pie."] },
      { h: "Hazlo automático", p: ["El planificador de la portada usa los datos abiertos de AUVASA para calcular estas combinaciones por ti, con caminatas incluidas, desde tu ubicación actual."] },
    ],
    links: [{ to: "/", label: "Abrir el planificador" }],
  },
  {
    slug: "buho-autobus-nocturno",
    emoji: "🦉",
    title: "El Búho: autobús nocturno entre Valladolid y Arroyo",
    summary: "Cuándo funciona, dónde se coge y consejos para volver de noche.",
    sections: [
      { h: "Qué es", p: ["El Búho es la línea nocturna que une Plaza Poniente, en el centro de Valladolid, con Arroyo de la Encomienda. Funciona las noches de sábado y de domingos y festivos, cuando el resto de líneas ya ha terminado."] },
      { h: "Horarios", p: ["Los horarios exactos de cada parada están en su ficha y en la página de la línea. Como hay pocos viajes por noche, conviene mirarlos antes de salir y llegar a la parada con unos minutos de margen."] },
      { h: "Consejos", p: [], list: [
        "Activa las notificaciones de llegada para tu parada: te avisaremos cuando el bus esté cerca.",
        "Si el mapa no muestra el autobús, no significa necesariamente que no circule: a veces los vehículos no transmiten GPS. Usa el horario programado.",
        "Ten preparado el billete o la tarjeta antes de subir.",
      ]},
    ],
    links: [{ line: "Buho", label: "Ver la línea Búho" }],
  },
  {
    slug: "tiempo-real-como-funciona",
    emoji: "📡",
    title: "Cómo funciona el tiempo real de ArroyoBus",
    summary: "De dónde salen las posiciones de los autobuses, qué significa «En vivo» y «Horario» y por qué a veces no hay datos.",
    sections: [
      { h: "De dónde vienen los datos", p: ["Los autobuses llevan un GPS que envía su posición. ArroyoBus recoge esas posiciones de la fuente pública del operador cada pocos segundos, las convierte al estándar abierto GTFS-RT y calcula cuánto falta para que cada bus llegue a cada parada."] },
      { h: "«En vivo» y «Horario»", p: [
        "Cuando una llegada aparece como «En vivo», el tiempo se ha calculado con la posición real del autobús. Cuando aparece como «Horario», no hay posición disponible y te mostramos la hora programada.",
        "Como las líneas comparten autobuses, un mismo vehículo puede aparecer para varias líneas; ArroyoBus se queda con la llegada más cercana para no duplicarlo.",
      ]},
      { h: "Cuando no hay autobuses en el mapa", p: ["Si ningún vehículo está transmitiendo GPS, verás un aviso encima del mapa. No quiere decir que no haya servicio: los horarios, rutas y paradas siguen disponibles y el aviso desaparece solo cuando vuelven los datos."] },
      { h: "Ocupación estimada", p: ["La ocupación que aparece en cada bus es una estimación, no un recuento de viajeros: la fuente del operador no publica ese dato."] },
    ],
  },
  {
    slug: "avisos-y-notificaciones",
    emoji: "🔔",
    title: "Cómo recibir avisos del bus en el móvil",
    summary: "Notificaciones de llegada, avisos de servicio, Telegram y asistentes de voz.",
    sections: [
      { h: "Notificaciones en el navegador o la app", p: ["En la portada, pulsa «Activar» en el bloque de notificaciones y elige hasta 20 paradas. Puedes recibir avisos de servicio (desvíos, cortes, fiestas) y avisos cuando tu bus está a punto de llegar. Las preferencias se guardan en tu dispositivo."] },
      { h: "Canal y bot de Telegram", p: ["El bot de Telegram responde a consultas de paradas, tarifas y transbordos, y el canal publica las incidencias del servicio en cuanto se conocen."] },
      { h: "Alexa y otros asistentes", p: ["Puedes preguntar a Alexa cuándo llega el bus a tu parada, si hay avisos o cuánto cuesta el billete. Las instrucciones están en la página de asistentes."] },
      { h: "Avisos de pasajeros", p: ["Si ves algo en tu bus (retraso, avería, aglomeración) puedes contarlo desde «¿Pasa algo en tu bus?». Esos avisos se marcan como «publicado por pasajeros · no verificado» y desaparecen a los 15 minutos."] },
    ],
    links: [{ to: "/asistentes", label: "Asistentes de voz" }, { to: "/avisos", label: "Avisos actuales" }],
  },
  {
    slug: "horarios-laborables-sabados-festivos",
    emoji: "🗓️",
    title: "Horarios: laborables, sábados y domingos y festivos",
    summary: "Cómo leer los horarios del bus de Arroyo y por qué cambian según el día.",
    sections: [
      { h: "Tres calendarios", p: ["El servicio tiene tres tipos de día: laborables (de lunes a viernes), sábados y domingos y festivos. Los fines de semana hay muchos menos viajes, así que merece la pena consultar el horario antes de salir."] },
      { h: "Dónde consultarlos", p: ["Cada ficha de parada incluye el horario programado del día con todas las líneas que pasan por ella. En la página de cada línea verás cuántos viajes hace al día y a qué hora empieza y termina el servicio."] },
      { h: "Fiestas y cortes", p: ["En fiestas como San Antonio o durante obras pueden cambiar recorridos y paradas. Esos cambios se publican en Avisos y, si tienes las notificaciones activadas, te llegan al móvil."] },
    ],
    links: [{ to: "/lineas", label: "Resumen de horarios por línea" }],
  },
  {
    slug: "datos-abiertos-gtfs",
    emoji: "🧩",
    title: "Datos abiertos del bus de Arroyo (GTFS y GTFS-RT)",
    summary: "Para desarrolladores y apps: cómo usar los datos que publica ArroyoBus.",
    sections: [
      { h: "Qué publicamos", p: ["ArroyoBus publica el horario del servicio en formato GTFS estático (paradas, líneas, viajes y calendarios) y las posiciones en tiempo real en GTFS-RT, el estándar que usan Google Maps y la mayoría de apps de transporte."] },
      { h: "Para qué sirve", p: ["Cualquier aplicación compatible puede mostrar el bus de Arroyo con estos datos. El objetivo del proyecto es que la información del transporte del municipio sea abierta y fácil de reutilizar."] },
      { h: "Dónde están", p: ["La documentación de los puntos de acceso está en la web de la API de ArroyoBus."] },
    ],
  },
];

export function guideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
