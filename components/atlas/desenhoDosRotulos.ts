import type { OpcoesDeRevelacao, Rotulo } from "@/lib/geo/rotulos";

/**
 * Como os nomes se escrevem, igual no mapa e no globo.
 *
 * Dois níveis, como no Google Maps: o nome COMUM, em sans de 10 px com halo
 * (medido na fatia de 2018: o 10 nomeia 52 países num mapa de 1472 px, o 11
 * nomeia 46), e o nome de REGIÃO — entidade que ocupa muito da tela —, em
 * versalete espaçado da Garamond, mais claro. O de região não compete com os
 * comuns: ele diz "aqui é a Rússia" do jeito que um título de prancha diz.
 */
export const FONTE = 10;
export const FONTE_DESTAQUE = 11;
const ESPACO_DESTAQUE = "0.2em";

/**
 * Revelação comum aos dois modos: um nome precisa de ~30 × 30 px de território
 * para nascer, e vai em destaque acima de 30 vezes isso.
 */
export const REVELAR: Required<Omit<OpcoesDeRevelacao, "revelacao" | "exibir">> = {
  limiar: 900,
  multiploDestaque: 30,
  fonteDestaque: FONTE_DESTAQUE,
};

/** De 0 a 1 entre `de` e `ate`, com entrada e saída suaves. */
export function rampa(v: number, de: number, ate: number): number {
  const x = Math.max(0, Math.min(1, (v - de) / (ate - de)));
  return x * x * (3 - 2 * x);
}

/** As famílias carregadas pelo `next/font`, cujo nome tem hash: o canvas não lê `var()`. */
function familias() {
  const de = (variavel: string, reserva: string) => {
    if (typeof document === "undefined") return reserva;
    const v = getComputedStyle(document.documentElement).getPropertyValue(variavel).trim();
    return v ? `${v}, ${reserva}` : reserva;
  };
  return { serif: de("--font-garamond", "Georgia, serif"), sans: de("--font-geist-sans", "system-ui, sans-serif") };
}

type Ctx = CanvasRenderingContext2D & { letterSpacing?: string };

function vestir(ctx: Ctx, destaque: boolean, { serif, sans }: ReturnType<typeof familias>) {
  if (destaque) {
    ctx.font = `500 ${FONTE_DESTAQUE}px ${serif}`;
    ctx.letterSpacing = ESPACO_DESTAQUE;
  } else {
    ctx.font = `500 ${FONTE}px ${sans}`;
    ctx.letterSpacing = "0px";
  }
}

const textoDe = (nome: string, destaque: boolean) => (destaque ? nome.toUpperCase() : nome);

/**
 * Medidor com memória. No globo os nomes são recolocados a cada quadro em que a
 * câmera anda, e medir centenas de textos por quadro é desperdício: a largura de
 * um nome não muda.
 */
export function criarMedidor(ctx: CanvasRenderingContext2D) {
  const memoria = new Map<string, number>();
  const familia = familias();
  return (nome: string, destaque = false) => {
    const chave = (destaque ? "D" : "c") + nome;
    let w = memoria.get(chave);
    if (w === undefined) {
      vestir(ctx as Ctx, destaque, familia);
      w = ctx.measureText(textoDe(nome, destaque)).width;
      memoria.set(chave, w);
    }
    return w;
  };
}

/**
 * Halo da cor do fundo por baixo e texto por cima: é o que torna o nome legível
 * sobre 24 cores diferentes, sem escolher cor de texto por país.
 */
export function desenharRotulos(ctx: CanvasRenderingContext2D, rotulos: Rotulo[], claro: boolean) {
  const c = ctx as Ctx;
  const familia = familias();
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineJoin = "round";
  for (const r of rotulos) {
    vestir(c, r.destaque, familia);
    c.globalAlpha = r.opacidade;
    c.lineWidth = r.destaque ? 2.5 : 3;
    c.strokeStyle = claro ? "rgba(246,239,222,0.9)" : "rgba(4,10,22,0.85)";
    c.fillStyle = r.destaque
      ? claro
        ? "rgba(70,52,30,0.8)"
        : "rgba(226,232,240,0.78)"
      : claro
        ? "#231a10"
        : "#f1f5f9";
    const t = textoDe(r.texto, r.destaque);
    c.strokeText(t, r.x, r.y);
    c.fillText(t, r.x, r.y);
  }
  c.globalAlpha = 1;
  c.letterSpacing = "0px";
}
