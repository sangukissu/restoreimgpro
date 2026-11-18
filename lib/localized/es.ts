import { DASHBOARD_CTA } from "@/lib/site-copy"
import { FAMILY_PLAN, FEATURE_CREDIT_COSTS, PRO_PLAN, STARTER_PLAN } from "@/lib/pricing"
import type { LocalizedPageData } from "./types"

const restore = FEATURE_CREDIT_COSTS.restore.credits
const unit = (FAMILY_PLAN.priceUsd / FAMILY_PLAN.credits).toFixed(2).replace(".", ",")

export const es: LocalizedPageData = {
  lang: "es",
  locale: "es-ES",
  slug: "/es/recrear-fotos-con-ai",
  topic: "restoration",
  ctaHref: DASHBOARD_CTA.restore,
  meta: {
    title: "Restaurar fotos antiguas con IA: rotas, manchadas o borrosas",
    description:
      "Recupera fotos antiguas rotas, con humedad, descoloridas o borrosas con IA. Elige mantener el blanco y negro o colorear, compara antes de descargar. 1 crédito por foto.",
    keywords: [
      "restaurar fotos antiguas",
      "recrear fotos con ia",
      "restaurar fotos con ia",
      "arreglar fotos rotas",
      "recuperar fotos antiguas dañadas",
      "quitar manchas de humedad foto",
    ],
  },
  ui: {
    before: "Antes",
    after: "Después",
    step: "Paso",
    input: "Original",
    result: "Resultado",
    seeExamples: "Ver ejemplos reales",
    popular: "Más elegido",
  },
  hero: {
    eyebrow: "Restauración de fotos con IA",
    h1: "Restaura fotos antiguas sin perder a quien aparece en ellas",
    intro:
      "Sube la foto de la boda de tus abuelos, el retrato rasgado o la copia que se manchó de humedad en el trastero. BringBack repara grietas, roturas, manchas y decoloración, y te deja decidir si conservar el blanco y negro original o añadir color.",
    cta: "Restaurar una foto",
    facts: [
      `${restore} crédito por foto`,
      "Pago único, sin suscripción",
      "Funciona desde el navegador del móvil",
    ],
    visual: {
      kind: "pair",
      before: "/torn.webp",
      after: "/torn-restored.webp",
      alt: "Retrato sepia de una pareja con grietas y trozos de emulsión perdidos, antes y después de restaurarlo con IA",
      title: "Retrato agrietado de una pareja",
      note: "Grietas y desconchones reparados; el color es una interpretación de la IA.",
    },
  },
  answer: {
    question: "¿Cómo se restaura una foto antigua con IA?",
    answer:
      "Escanea o fotografía la copia en plano y con luz uniforme, súbela y elige «solo restaurar» para mantener el blanco y negro o sepia, o «restaurar y colorear». La IA rellena grietas, roturas y manchas a partir de la imagen que sobrevive. Antes de descargar, compara cada cara con el original. Cada foto cuesta 1 crédito.",
  },
  examples: {
    eyebrow: "Ejemplos reales",
    heading: "Lo que se puede recuperar, y lo que no",
    intro:
      "Tres restauraciones hechas con BringBack, con una nota honesta en cada una: qué se reparó y qué conviene revisar antes de imprimir o compartir.",
    items: [
      {
        kind: "pair",
        before: "/faded.webp",
        after: "/fade-restored.webp",
        alt: "Foto familiar de seis personas en un porche, muy descolorida y con una mancha de agua, antes y después de restaurarla",
        title: "Foto de familia descolorida y con mancha de agua",
        note:
          "Se recuperaron las seis caras, la mancha sobre la puerta y el trozo que faltaba encima del niño de la derecha. El césped verde y los árboles de la derecha los inventó la IA: en el original esa zona era ilegible.",
      },
      {
        kind: "pair",
        before: "/water-damaged.webp",
        after: "/water-damage-restored.webp",
        alt: "Foto antigua de tres marineros en un puerto con grandes manchas de humedad, antes y después de restaurarla",
        title: "Marineros en el puerto, con daños por humedad",
        note:
          "Las manchas marrones y la grieta horizontal desaparecen y los uniformes recuperan el detalle. El barco y el cielo del fondo están reconstruidos: revisa que no haya detalles que no estaban.",
      },
      {
        kind: "pair",
        before: "/ripped.webp",
        after: "/ripped-restored.webp",
        alt: "Foto rota en varios trozos de un bebé con su padre, antes y después de restaurarla",
        title: "Foto rota en varios trozos",
        note:
          "El bebé y el padre quedan como si la foto nunca se hubiera roto. Pero fíjate: en el borde derecho del original asomaba media cara de otra persona y en el resultado ha desaparecido. Si alguien importa en la foto, compruébalo siempre.",
      },
    ],
  },
  steps: {
    eyebrow: "Cómo funciona",
    heading: "Cuatro pasos, unos minutos",
    items: [
      {
        title: "Digitaliza la foto",
        text: "Un escáner plano es lo ideal, pero una foto con el móvil sirve si la copia está bien plana, sin cristal delante y con luz uniforme.",
      },
      {
        title: "Elige el modo",
        text: "«Solo restaurar» mantiene el blanco y negro o el sepia. «Restaurar y colorear» añade color. Ambos cuestan lo mismo.",
      },
      {
        title: "Compara con el original",
        text: "Usa el comparador para revisar ojos, boca, manos y texto a tamaño completo. Si algo no se parece, no lo descargues.",
      },
      {
        title: "Descarga y comparte",
        text: "Guarda la imagen en alta resolución para imprimirla, enmarcarla o mandarla al grupo familiar de WhatsApp.",
      },
    ],
  },
  guide: {
    eyebrow: "Guía práctica",
    heading: "Antes de subir esa foto, conviene saber esto",
    intro:
      "La calidad de una restauración depende más del escaneo y de las expectativas que de la herramienta. Esto es lo que aprendemos al ver miles de fotos familiares.",
    sections: [
      {
        heading: "Cómo digitalizar la foto sin empeorarla",
        paragraphs: [
          "Si tienes escáner, usa 600 ppp para copias pequeñas (las típicas de 6×9 o 9×13 cm) y 300 ppp para copias grandes. Escanear a 1200 ppp no recupera detalle que la foto ya no tiene; solo genera archivos enormes.",
          "Con el móvil, coloca la foto sobre una superficie oscura, junto a una ventana pero sin sol directo, y dispara desde arriba, en paralelo a la foto. Saca la foto del marco: el reflejo del cristal es uno de los problemas más difíciles de corregir después.",
          "Si la foto está rota en trozos, júntalos en su posición original antes de escanear. La IA rellena mejor una grieta fina que un hueco donde falta información.",
        ],
      },
      {
        heading: "Restaurar o colorear: no es lo mismo",
        paragraphs: [
          "Restaurar significa reparar el daño: grietas, manchas, decoloración y desenfoque. Colorear es otra decisión: la IA propone colores plausibles para la piel, la ropa y el fondo, pero no puede saber de qué color era realmente el vestido de tu abuela.",
          "Para fotos de valor documental o genealógico, guarda siempre una versión «solo restaurada». Puedes colorear después una copia para regalarla.",
        ],
      },
      {
        heading: "Cuándo la IA no es la mejor opción",
        paragraphs: [
          "Si la cara está completamente perdida, borrada o tapada por una mancha opaca, cualquier IA tendrá que inventarla. El resultado puede parecer nítido y aun así no ser esa persona.",
          `Para originales frágiles que quieres conservar físicamente, o para trabajos con valor legal o de archivo, acude a un restaurador profesional, que presupuesta cada foto según el daño. Para el resto, BringBack sale por unos ${unit} $ por foto con el pack Family.`,
        ],
      },
    ],
  },
  limits: {
    heading: "Lo que la IA puede cambiar",
    intro: "Lo decimos claro para que revises tu foto con criterio:",
    items: [
      "Puede reconstruir rasgos que no se ven en el original, sobre todo en caras pequeñas o muy borrosas.",
      "Los colores de «restaurar y colorear» son una interpretación, no un dato histórico.",
      "En zonas donde falta papel o hay manchas opacas, el contenido se rellena con algo plausible, no con lo que había.",
      "Si el resultado no se parece a quien recuerdas, no lo guardes: prueba con un escaneo mejor o quédate con el original.",
    ],
  },
  pricing: {
    eyebrow: "Precios",
    heading: "Pagas una vez y usas los créditos cuando quieras",
    intro: `Cada restauración cuesta ${restore} crédito, tanto si solo restauras como si también coloreas. Los créditos no caducan y no hay suscripción.`,
    plans: [
      {
        name: "Starter",
        price: STARTER_PLAN.priceDisplay,
        credits: `${STARTER_PLAN.credits} créditos`,
        covers: `${STARTER_PLAN.credits / restore} fotos restauradas`,
      },
      {
        name: "Value",
        price: PRO_PLAN.priceDisplay,
        credits: `${PRO_PLAN.credits} créditos`,
        covers: `${PRO_PLAN.credits / restore} fotos restauradas`,
        featured: true,
      },
      {
        name: "Family",
        price: FAMILY_PLAN.priceDisplay,
        credits: `${FAMILY_PLAN.credits} créditos`,
        covers: `${FAMILY_PLAN.credits / restore} fotos, unos ${unit} $ por foto`,
      },
    ],
    note: "Precios en dólares estadounidenses. No hay versión gratuita. Garantía de devolución de 30 días y, si una restauración falla por un error del sistema, el crédito se devuelve automáticamente.",
  },
  privacy: {
    heading: "Tus fotos siguen siendo tuyas",
    text: "Procesamos cada foto solo para la función que pides. Los resultados quedan en tu cuenta hasta que los borras, y no usamos tus fotos familiares para entrenar modelos de IA de uso general.",
  },
  faq: {
    eyebrow: "Preguntas frecuentes",
    heading: "Dudas habituales",
    items: [
      {
        question: "¿Es gratis restaurar fotos en BringBack?",
        answer: `No. No hay plan gratuito. El pack más pequeño cuesta ${STARTER_PLAN.priceDisplay} e incluye ${STARTER_PLAN.credits} créditos, suficientes para ${STARTER_PLAN.credits / restore} fotos. Es un pago único, los créditos no caducan y tienes 30 días de garantía de devolución.`,
      },
      {
        question: "¿Qué formatos y tamaños puedo subir?",
        answer: "JPG, PNG o WebP de hasta 10 MB. Una foto hecha con el móvil a una copia bien iluminada funciona; un escaneo plano funciona mejor.",
      },
      {
        question: "¿Puedo restaurar sin que la IA le ponga color?",
        answer: "Sí. Elige «solo restaurar» y la foto mantiene su blanco y negro, sepia o el color que ya tenía. Colorear es siempre opcional.",
      },
      {
        question: "¿Me va a cambiar la cara de mis abuelos?",
        answer: "Puede pasar cuando la cara está muy dañada, es muy pequeña o está muy borrosa: la IA reconstruye rasgos plausibles en lugar de recuperar los reales. Por eso te mostramos el antes y el después antes de descargar.",
      },
      {
        question: "¿Sirve para imprimir en grande?",
        answer: "Depende de la resolución del original. Para copias de 10×15 o 13×18 cm suele ser suficiente. Antes de encargar una ampliación, revisa las dimensiones en píxeles del archivo descargado.",
      },
      {
        question: "¿Hace falta instalar una aplicación?",
        answer: "No. BringBack funciona en el navegador de tu móvil u ordenador. Subes la foto desde la galería y descargas el resultado al mismo sitio.",
      },
      {
        question: "¿Qué pasa con mis fotos después?",
        answer: "Los resultados se guardan en tu cuenta para que puedas descargarlos más tarde, y puedes borrarlos cuando quieras desde «My Media». Las fotos que subes se borran a los 30 días. Si no entras en 3 meses, te enviamos un correo y borramos tus resultados una semana después. Los proveedores de alojamiento, pagos e IA solo tratan los datos necesarios para prestar el servicio. Más detalles en nuestra política de privacidad.",
      },
    ],
  },
  cta: {
    heading: "Esa foto lleva años en una caja",
    text: "Restaurarla cuesta un crédito y unos minutos. Si el resultado no te convence, no lo descargas.",
    button: "Restaurar mi foto",
  },
}
