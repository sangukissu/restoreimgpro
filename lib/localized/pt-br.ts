import { DASHBOARD_CTA } from "@/lib/site-copy"
import { FAMILY_PLAN, FEATURE_CREDIT_COSTS, PRO_PLAN, STARTER_PLAN } from "@/lib/pricing"
import type { LocalizedPageData } from "./types"

const restore = FEATURE_CREDIT_COSTS.restore.credits
const unit = (FAMILY_PLAN.priceUsd / FAMILY_PLAN.credits).toFixed(2).replace(".", ",")

export const ptBr: LocalizedPageData = {
  lang: "pt-br",
  locale: "pt-BR",
  slug: "/pt-br/restaurar-fotos-antigas",
  topic: "restoration",
  ctaHref: DASHBOARD_CTA.restore,
  meta: {
    title: "Restaurar fotos antigas com IA: rasgadas, manchadas e desbotadas",
    description:
      "Restaure fotos antigas rasgadas, manchadas de umidade, desbotadas ou borradas com IA. Mantenha o preto e branco ou colorize e compare antes de baixar. 1 crédito por foto.",
    keywords: [
      "restaurar fotos antigas",
      "recuperar fotos antigas",
      "restaurar foto rasgada",
      "restaurar foto desbotada",
      "restaurar fotos com ia",
      "tirar mancha de umidade da foto",
    ],
  },
  ui: {
    before: "Antes",
    after: "Depois",
    step: "Passo",
    input: "Original",
    result: "Resultado",
    seeExamples: "Ver exemplos reais",
    popular: "Mais escolhido",
  },
  hero: {
    eyebrow: "Restauração de fotos com IA",
    h1: "Restaure fotos antigas da família sem sair de casa",
    intro:
      "Aquela foto dos bisavós que ficou presa no plástico do álbum, o retrato desbotado do casamento dos pais, a foto 3×4 que rasgou na carteira. O BringBack repara rasgos, manchas, desbotamento e desfoque, e você escolhe se quer manter o preto e branco original ou colorizar.",
    cta: "Restaurar uma foto",
    facts: [
      `${restore} crédito por foto`,
      "Pagamento único, sem assinatura",
      "Funciona no navegador do celular",
    ],
    visual: {
      kind: "pair",
      before: "/yellowandfaded.webp",
      after: "/yellowandfaded-restored.webp",
      alt: "Retrato amarelado de quatro pessoas com uma rachadura atravessando a foto, antes e depois da restauração com IA",
      title: "Retrato de família amarelado e rachado",
      note: "Rachadura e amarelado removidos, tom original preservado.",
    },
  },
  answer: {
    question: "Como restaurar uma foto antiga com IA?",
    answer:
      "Digitalize a foto com scanner ou fotografe com o celular, sem reflexo e com a foto bem plana. Envie o arquivo e escolha «só restaurar», para manter o preto e branco ou sépia, ou «restaurar e colorizar». A IA preenche rasgos, manchas e falhas. Compare cada rosto com o original antes de baixar. Cada foto custa 1 crédito.",
  },
  examples: {
    eyebrow: "Exemplos reais",
    heading: "Três restaurações, sem maquiagem",
    intro:
      "Resultados do BringBack com uma observação sincera em cada um: o que foi recuperado e o que você precisa conferir antes de imprimir.",
    items: [
      {
        kind: "pair",
        before: "/scratched.webp",
        after: "/scratched-restored.webp",
        alt: "Foto antiga de duas mulheres e uma criança com rachaduras e cantos rasgados, antes e depois da restauração",
        title: "Mãe e filhas, com rachaduras e cantos rasgados",
        note:
          "As rachaduras sobre os rostos sumiram e a expressão das três foi mantida. Os cantos onde o papel foi arrancado continuam em branco: a IA não inventa a parte da foto que deixou de existir.",
      },
      {
        kind: "pair",
        before: "/blurred.webp",
        after: "/blurred-restored.webp",
        alt: "Foto muito desbotada e borrada de três crianças, antes e depois da restauração",
        title: "Foto de três crianças quase apagada",
        note:
          "O original estava tão desbotado que os rostos mal apareciam. O resultado é nítido, mas boa parte dos traços foi reconstruída. Em fotos assim, mostre o resultado para quem conheceu essas pessoas antes de imprimir.",
      },
      {
        kind: "pair",
        before: "/under-exposed.webp",
        after: "/under-exposed-restored.webp",
        alt: "Foto escura e rachada de cinco crianças, digitalizada em tamanho muito pequeno, antes e depois da restauração",
        title: "Foto escura digitalizada em tamanho minúsculo",
        note:
          "O arquivo original tinha só 259 pixels de largura. A imagem ficou mais clara e maior, mas algumas rachaduras continuam e o menino da esquerda parece mais velho do que no original. Digitalizar de novo em tamanho maior teria dado um resultado bem melhor.",
      },
    ],
  },
  steps: {
    eyebrow: "Como funciona",
    heading: "Do álbum para o celular em quatro passos",
    items: [
      {
        title: "Digitalize",
        text: "Scanner é o ideal. Com o celular, tire a foto do álbum, apoie em uma superfície escura e fotografe de cima, perto de uma janela.",
      },
      {
        title: "Escolha o modo",
        text: "«Só restaurar» mantém o preto e branco ou sépia. «Restaurar e colorizar» adiciona cor. O preço é o mesmo.",
      },
      {
        title: "Compare",
        text: "Use o comparador para conferir olhos, boca e detalhes da roupa no tamanho real. Se não parecer a pessoa, não baixe.",
      },
      {
        title: "Baixe e compartilhe",
        text: "Salve em alta resolução para imprimir, emoldurar ou mandar no grupo da família no WhatsApp.",
      },
    ],
  },
  guide: {
    eyebrow: "Guia prático",
    heading: "Dicas para quem vai restaurar fotos da família",
    intro:
      "A maior parte do resultado se decide antes do upload. Estas são as situações que mais aparecem nas fotos que chegam até nós.",
    sections: [
      {
        heading: "Foto grudada no plástico do álbum",
        paragraphs: [
          "Os álbuns de folha adesiva dos anos 80 e 90 amarelam e grudam na foto. Não force: se a foto não sai com facilidade, fotografe ou escaneie ela ainda dentro do álbum, com a página bem plana. Arrancar costuma rasgar justamente a camada da imagem.",
          "Manchas de umidade e marcas do plástico são o tipo de dano que a IA mais consegue reduzir, desde que o rosto não esteja coberto por uma mancha opaca.",
        ],
      },
      {
        heading: "Fotos 3×4 e fotos muito pequenas",
        paragraphs: [
          "Muitas vezes a única foto de um avô é uma 3×4 de documento. Escaneie a 1200 dpi: em fotos minúsculas, cada pixel a mais faz diferença. Em fotos 10×15, 600 dpi é suficiente.",
          "Quanto menor o rosto no arquivo, mais a IA precisa reconstruir. Uma foto pequena pode ficar nítida e mesmo assim parecer outra pessoa, então compare com atenção.",
        ],
      },
      {
        heading: "Restaurar não é o mesmo que colorizar",
        paragraphs: [
          "Restaurar repara o estrago: rasgos, manchas, desbotamento, desfoque. Colorizar é uma interpretação: a IA escolhe cores prováveis, mas não sabe a cor real do vestido da sua bisavó.",
          `Guarde sempre uma versão «só restaurada» para o arquivo da família e colorize uma cópia se quiser presentear. Os dois modos custam ${restore} crédito.`,
        ],
      },
      {
        heading: "Quando procurar um restaurador profissional",
        paragraphs: [
          `Se o original é frágil e precisa ser conservado fisicamente, ou se a foto tem valor de arquivo ou jurídico, procure um profissional, que vai orçar cada foto conforme o dano. Para as fotos do dia a dia da família, o BringBack sai por cerca de US$ ${unit} por foto no pacote Family.`,
        ],
      },
    ],
  },
  limits: {
    heading: "O que a IA pode alterar",
    intro: "Para você conferir o resultado sabendo o que procurar:",
    items: [
      "Traços do rosto podem ser reconstruídos quando o original está muito borrado, pequeno ou danificado.",
      "As cores de «restaurar e colorizar» são uma interpretação, não um registro histórico.",
      "Onde falta papel ou há mancha opaca, a IA preenche com algo plausível, não com o que existia ali.",
      "Se o resultado não parecer quem você lembra, não salve: tente uma digitalização melhor ou fique com o original.",
    ],
  },
  pricing: {
    eyebrow: "Preços",
    heading: "Pague uma vez, use quando quiser",
    intro: `Cada restauração custa ${restore} crédito, com ou sem colorização. Os créditos não expiram e não existe assinatura.`,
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
        covers: `${FAMILY_PLAN.credits / restore} fotos, cerca de US$ ${unit} cada`,
      },
    ],
    note: "Valores em dólares americanos. Não há versão gratuita. Garantia de reembolso de 30 dias e, se uma restauração falhar por erro do sistema, o crédito volta automaticamente.",
  },
  privacy: {
    heading: "Suas fotos continuam sendo suas",
    text: "Cada foto é processada só para a função que você pediu. Os resultados ficam na sua conta até você apagar, e não usamos fotos de família para treinar modelos de IA de uso geral.",
  },
  faq: {
    eyebrow: "Perguntas frequentes",
    heading: "Dúvidas comuns",
    items: [
      {
        question: "Restaurar fotos no BringBack é grátis?",
        answer: `Não. Não existe plano gratuito. O menor pacote custa ${STARTER_PLAN.priceDisplay} e traz ${STARTER_PLAN.credits} créditos, ou seja, ${STARTER_PLAN.credits / restore} fotos. É pagamento único, os créditos não expiram e há garantia de reembolso de 30 dias.`,
      },
      {
        question: "Quais formatos posso enviar?",
        answer: "JPG, PNG ou WebP de até 10 MB. Uma foto bem iluminada tirada com o celular funciona; um scanner de mesa funciona melhor.",
      },
      {
        question: "Dá para restaurar sem colorir?",
        answer: "Sim. Escolha «só restaurar» e a foto mantém o preto e branco, o sépia ou a cor que já tinha. Colorizar é sempre opcional.",
      },
      {
        question: "A IA pode mudar o rosto dos meus avós?",
        answer: "Pode, quando o rosto está muito danificado, pequeno ou borrado: a IA reconstrói traços prováveis em vez de recuperar os verdadeiros. Por isso você vê o antes e depois antes de baixar.",
      },
      {
        question: "Dá para imprimir em tamanho grande?",
        answer: "Depende da resolução do original. Para 10×15 ou 13×18 costuma ser suficiente. Antes de mandar ampliar, confira as dimensões em pixels do arquivo baixado.",
      },
      {
        question: "Preciso instalar aplicativo?",
        answer: "Não. O BringBack funciona no navegador do celular ou do computador. Você envia a foto da galeria e baixa o resultado no mesmo lugar.",
      },
      {
        question: "O que acontece com as minhas fotos depois?",
        answer: "Os resultados ficam guardados na sua conta para você baixar quando quiser, e você pode apagar tudo a qualquer momento em «My Media». As fotos que você envia são apagadas após 30 dias. Se você ficar 3 meses sem visitar, enviamos um e-mail e apagamos seus resultados uma semana depois. Os fornecedores de hospedagem, pagamento e IA só tratam os dados necessários para o serviço funcionar. Detalhes na nossa política de privacidade.",
      },
    ],
  },
  cta: {
    heading: "A foto está esperando na gaveta há anos",
    text: "Restaurar custa um crédito e poucos minutos. Se não gostar do resultado, é só não baixar.",
    button: "Restaurar minha foto",
  },
}
