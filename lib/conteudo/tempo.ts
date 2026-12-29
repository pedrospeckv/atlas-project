import { partesDe, DataHistorica } from "./primitivos";
import type { Pais, Periodo } from "./pais";
import type { Viagem } from "./viagem";

const DIAS_POR_MES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const MESES = [
  "jan", "fev", "mar", "abr", "mai", "jun",
  "jul", "ago", "set", "out", "nov", "dez",
];

/**
 * Idioma das datas. O tipo é repetido de `lib/i18n/idioma.ts` de propósito:
 * aquele módulo é de cliente, e este roda também no servidor e nos scripts.
 */
export type IdiomaDaData = "pt" | "en" | "es";

const MESES_POR_IDIOMA: Record<IdiomaDaData, string[]> = {
  pt: MESES,
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"],
};

const LOCALE: Record<IdiomaDaData, string> = { pt: "pt-BR", en: "en", es: "es" };

/** "a.C." em português, "BC" em inglês, "a. C." em espanhol (norma da RAE). */
const ANTES_DE_CRISTO: Record<IdiomaDaData, string> = { pt: "a.C.", en: "BC", es: "a. C." };

/**
 * O ano escrito vira posição numa linha numérica contínua, e vice-versa.
 *
 * Não existe ano zero: 1 a.C. é seguido diretamente por 1 d.C. Para que a
 * aritmética funcione sem caso especial, 1 a.C. ocupa o intervalo [0,1), 2
 * a.C. ocupa [-1,0), e assim por diante. Logo o ano N a.C. começa em 1-N.
 *
 *   221 a.C. → escrito "-221" → posição -220
 *     1 a.C. → escrito  "-1"  → posição    0
 *     1 d.C. → escrito   "1"  → posição    1
 */
function anoEscritoParaLinha(ano: number): number {
  return ano < 0 ? ano + 1 : ano;
}

function linhaParaAnoEscrito(anoLinha: number): number {
  return anoLinha <= 0 ? anoLinha - 1 : anoLinha;
}

/**
 * Posição na linha em ano escrito, com a fração. É o que as fatias de fronteira
 * comparam: 221 a.C. está na posição -220, e a fatia dele se chama -221.
 */
export function anoEscritoDaPosicao(anoFrac: number): number {
  return anoFrac < 1 ? anoFrac - 1 : anoFrac;
}

/**
 * Converte ano fracionário em DataHistorica.
 *
 * Aproximação de 365 dias, sem bissexto: isto é um controle de navegação, não
 * um calendário. A folga de 1e-6 é do ponto flutuante: sem ela, uma data digitada
 * podia voltar para a tela um dia antes.
 */
export function dataDeAnoFracionario(anoFrac: number): string {
  const anoLinha = Math.floor(anoFrac);
  const diaDoAno = Math.min(364, Math.max(0, Math.floor((anoFrac - anoLinha) * 365 + 1e-6)));

  let mes = 0;
  let restante = diaDoAno;
  while (mes < 11 && restante >= DIAS_POR_MES[mes]) {
    restante -= DIAS_POR_MES[mes];
    mes++;
  }

  const mm = String(mes + 1).padStart(2, "0");
  const dd = String(restante + 1).padStart(2, "0");
  return `${linhaParaAnoEscrito(anoLinha)}-${mm}-${dd}`;
}

/** DataHistorica em ano fracionário. Granularidade ausente conta como início. */
export function anoFracionarioDe(data: string): number {
  const [ano, mes, dia] = partesDe(data);
  const diasAntes = DIAS_POR_MES.slice(0, Math.max(0, mes - 1)).reduce(
    (a, b) => a + b,
    0
  );
  const diaDoAno = diasAntes + Math.max(0, dia - 1);
  return anoEscritoParaLinha(ano) + diaDoAno / 365;
}

/**
 * Período do país vigente naquele instante, ou null se o país não existia.
 *
 * O null é a parte importante: é o que faz o globo apagar o Brasil em 843, em
 * vez de fingir que ele sempre esteve lá. É a expressão visual da decisão
 * país × período.
 */
export function periodoVigente(pais: Pais, anoFrac: number): Periodo | null {
  let achado: Periodo | null = null;

  for (const p of pais.periodos) {
    const ini = anoFracionarioDe(p.inicio);
    const fim = p.fim === undefined ? Infinity : anoFracionarioDe(p.fim);
    if (anoFrac >= ini && anoFrac <= fim) {
      // Na virada, o período que COMEÇA vence o que termina.
      if (!achado || ini > anoFracionarioDe(achado.inicio)) achado = p;
    }
  }

  return achado;
}

/**
 * Do período mais antigo do acervo até o último dia do ano corrente.
 *
 * O último dia, e não o ano seguinte: com o ano seguinte a barra abria em 2027
 * durante 2026. E não o dia de hoje, porque o servidor e o navegador precisam
 * chegar ao mesmo número.
 */
export function intervaloDoAcervo(paises: Pais[]): [number, number] {
  const hoje = new Date().getFullYear() + 364 / 365;
  const inicios = paises.flatMap((p) =>
    p.periodos.map((x) => anoFracionarioDe(x.inicio))
  );
  if (inicios.length === 0) return [1900, hoje];
  return [Math.floor(Math.min(...inicios)), hoje];
}

/**
 * Intervalo da viagem, com folga de 20% em cada lado.
 *
 * Existe porque numa barra de 843 até hoje os 46 dias do Cabral ocupam menos
 * de um pixel — a rota se desenhando seria invisível.
 */
export function intervaloDaViagem(viagem: Viagem): [number, number] {
  const datas = viagem.paradas.map((p) => anoFracionarioDe(p.data));
  const ini = Math.min(...datas);
  const fim = Math.max(...datas);
  const folga = Math.max((fim - ini) * 0.2, 0.02);
  return [ini - folga, fim + folga];
}

/**
 * Formata uma DataHistorica para exibição.
 *
 * Existe porque o sinal negativo NUNCA deve chegar à tela: "-300" é 300 a.C.,
 * não menos trezentos. Todo lugar que renderiza data crua passa por aqui.
 *
 * Datas d.C. saem inalteradas, para não mexer no que já estava certo.
 */
/**
 * Lê uma data escrita à mão e devolve a forma do acervo, ou null.
 *
 * Aceita o que uma pessoa realmente digita: `2014`, `1500-04-22`,
 * `221 a.C.`, `221 aC`, `-221`, `44 d.C.`. É a volta do `rotuloDeData` — o
 * que a tela mostra tem que poder ser digitado de novo.
 */
export function interpretarData(texto: string): string | null {
  const t = texto.trim();
  if (!t) return null;

  /* Também como se digita em inglês e espanhol: `500 BC`, `500 BCE`, `500 a. C.`. */
  const antes = /^(\d{1,4})\s*(?:a\.?\s*c\.?|b\.?\s*c\.?(?:\s*e\.?)?)$/i.exec(t);
  if (antes) {
    const ano = Number(antes[1]);
    return ano === 0 ? null : `-${ano}`;
  }

  const depois =
    /^(\d{1,4})\s*(?:d\.?\s*c\.?|a\.?\s*d\.?|c\.?\s*e\.?)$/i.exec(t) ?? /^a\.?\s*d\.?\s*(\d{1,4})$/i.exec(t);
  if (depois) {
    const ano = Number(depois[1]);
    return ano === 0 ? null : String(ano);
  }

  const r = DataHistorica.safeParse(t);
  return r.success ? r.data : null;
}

/**
 * O que foi digitado, como posição na linha do tempo, ou null.
 *
 * Além do que `interpretarData` lê, aceita a pré-história, onde só o mapa chega:
 * `123000 a.C.`, `123.000 a.C.`, `123,000 BC`. Fica fora de `DataHistorica` de
 * propósito: nenhum conteúdo do acervo tem data de cinco dígitos.
 */
export function posicaoDaData(texto: string): number | null {
  const data = interpretarData(texto);
  if (data !== null) return anoFracionarioDe(data);
  const m =
    /^(\d{1,3}(?:[.,\s]\d{3})+|\d{5,6})\s*(?:a\.?\s*c\.?|b\.?\s*c\.?(?:\s*e\.?)?)$/i.exec(texto.trim());
  return m ? anoEscritoParaLinha(-Number(m[1].replace(/\D/g, ""))) : null;
}

export function rotuloDeData(data: string, idioma: IdiomaDaData = "pt"): string {
  const [ano] = partesDe(data);
  if (ano >= 0) return data;

  const resto = data.replace(/^-\d{1,4}/, "");
  return `${Math.abs(ano)} ${ANTES_DE_CRISTO[idioma]}${resto ? ` (${resto.slice(1)})` : ""}`;
}

/**
 * Rótulo adequado à escala: só o ano em escala longa, mês e ano em curta.
 * O sinal negativo nunca aparece na tela — vira o sufixo "a.C.".
 */
/**
 * Ano histórico já escrito, com o sufixo em vez do sinal.
 *
 * Recebe o ano ESCRITO (-323 é 323 a.C.), e não a coordenada da linha do
 * tempo — quem tem coordenada precisa passar por `linhaParaAnoEscrito` antes.
 * Existe separado porque as fatias de fronteira guardam ano escrito e só
 * querem o rótulo do ano, sem o mês que `rotuloDeAno` acrescenta em escala
 * curta.
 */
export function rotuloDeAnoHistorico(anoEscrito: number, idioma: IdiomaDaData = "pt"): string {
  if (anoEscrito >= 0) return String(anoEscrito);
  const ano = Math.abs(anoEscrito);
  /* De cinco dígitos em diante, com separador: "123000" não se lê de relance. */
  return `${ano < 10000 ? ano : ano.toLocaleString(LOCALE[idioma])} ${ANTES_DE_CRISTO[idioma]}`;
}

export function rotuloDeAno(anoFrac: number, amplitude: number, idioma: IdiomaDaData = "pt"): string {
  const anoEscrito = linhaParaAnoEscrito(Math.floor(anoFrac));
  const rotuloAno = rotuloDeAnoHistorico(anoEscrito, idioma);

  if (amplitude > 5) return rotuloAno;

  const [, mes] = partesDe(dataDeAnoFracionario(anoFrac));
  const m = MESES_POR_IDIOMA[idioma][Math.max(0, mes - 1)];
  return idioma === "en" ? `${m} ${rotuloAno}` : `${m} de ${rotuloAno}`;
}
