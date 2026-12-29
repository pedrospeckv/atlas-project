import { definirTextos } from "@/lib/i18n/textos";

/** Textos da busca de país da primeira tela. Português é a referência. */
export const TEXTOS_BUSCA_DE_PAIS = definirTextos({
  pt: {
    buscarPais: "Buscar país",
    umResultado: "1 país encontrado",
    resultados: "{n} países encontrados",
    nenhum: "Nenhum país com dossiê para “{consulta}”. A busca usa os nomes de hoje.",
    semPeriodo: "Sem período do atlas nesta data",
  },
  en: {
    buscarPais: "Find a country",
    umResultado: "1 country found",
    resultados: "{n} countries found",
    nenhum: "No country with a dossier for “{consulta}”. The search uses today's names.",
    semPeriodo: "No atlas period on this date",
  },
  es: {
    buscarPais: "Buscar país",
    umResultado: "1 país encontrado",
    resultados: "{n} países encontrados",
    nenhum: "Ningún país con dossier para “{consulta}”. La búsqueda usa los nombres de hoy.",
    semPeriodo: "Sin período del atlas en esta fecha",
  },
});
