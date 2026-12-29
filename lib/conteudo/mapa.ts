import type { Acervo } from "./integridade";
import { resumoDe } from "./pais";

/**
 * Só o que o mapa mostra, para a página inicial não levar o acervo inteiro.
 *
 * A home é um componente de cliente: tudo que entra nas props viaja no HTML. O
 * texto dos dossiês ia junto, 471 KB comprimidos, para o cartão do país mostrar
 * um parágrafo. O resto está a um clique, na página do período.
 *
 * As listas de fontes de período e de evento saem vazias, porque o mapa não as
 * lê; as fontes que ficam são as que as conexões e as viagens citam na tela.
 */
export function acervoDoMapa(acervo: Acervo): Acervo {
  const citadas = new Set([...acervo.conexoes, ...acervo.viagens].flatMap((x) => x.fontes));
  return {
    ...acervo,
    paises: acervo.paises.map((p) => ({
      ...p,
      periodos: p.periodos.map((per) => ({
        ...per,
        textoMdx: resumoDe(per),
        fontes: [],
        imagem: per.imagem && { ...per.imagem, origem: undefined, legenda: undefined },
      })),
    })),
    eventos: acervo.eventos.map((e) => ({ ...e, fontes: [], imagem: undefined })),
    fontes: acervo.fontes.filter((f) => citadas.has(f.id)),
  };
}
