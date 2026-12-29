"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { BOTAO } from "@/components/design/botao";
import {
  dataDeAnoFracionario,
  posicaoDaData,
  rotuloDeAno,
  rotuloDeData,
} from "@/lib/conteudo/tempo";
import { useTextos } from "@/lib/i18n/textos";
import { TEXTOS_TIME_SCRUBBER } from "./textos/TimeScrubber.textos";

interface Props {
  valor: number;
  dominio: [number, number];
  onChange: (v: number) => void;
  /**
   * Até onde o campo de data alcança, quando é mais longe que a barra.
   *
   * O mapa começa em 123.000 a.C. e o acervo em 4000 a.C.: a barra cobre um
   * trecho de cada vez, e a data digitada pode cair no outro. Quem recebe o
   * `onChange` troca o domínio.
   */
  limites?: [number, number];
  /** O trecho vizinho da linha do tempo, e a ponta da barra em que ele fica. */
  vizinho?: { lado: "inicio" | "fim"; rotulo: string; aoIr: () => void };
  /** Datas com botão próprio, onde a barra é grossa demais para acertá-las. */
  paradas?: number[];
  /** Marcas opcionais — inícios de período, paradas de viagem, eventos. */
  marcas?: { pos: number; rotulo: string; tipo?: "periodo" | "evento" }[];
  /** De que ano é o mapa na tela, dito junto da data pedida. */
  children?: ReactNode;
}

/**
 * O painel de tempo: o ano em destaque, a entrada de data e a reprodução ao
 * lado dele, a barra, e embaixo o que o mapa tem de fato naquela data.
 */
export function TimeScrubber({
  valor, dominio, onChange, limites = dominio, vizinho, paradas = [], marcas = [], children,
}: Props) {
  const t = useTextos(TEXTOS_TIME_SCRUBBER);
  const idRetorno = useId();
  const [ini, fim] = dominio;
  const amplitude = fim - ini;
  const longa = amplitude > 5;
  const pct = amplitude === 0 ? 0 : Math.min(100, Math.max(0, ((valor - ini) / amplitude) * 100));

  const tocando = useRef<gsap.core.Tween | null>(null);
  const [emCurso, setEmCurso] = useState(false);
  useEffect(() => () => void tocando.current?.kill(), []);

  /**
   * Escala longa anda de ano em ano; escala curta é contínua.
   *
   * O `step` precisa ser 1 — não `amplitude/1000` — porque o navegador ancora
   * os passos em `min`. Com passo fracionário, nenhuma posição cai num ano
   * inteiro: pedir 1400 entrega 1399,48, e arredondar depois não recupera o
   * ano perdido. Num atlas histórico, o rótulo e a lógica de período precisam
   * concordar com o que o usuário pediu.
   *
   * Na pré-história o passo é de mil anos: são 119 mil, e a seta do teclado não
   * pode levar um dia para chegar ao mapa seguinte.
   */
  const passo = amplitude > 20000 ? 1000 : longa ? 1 : amplitude / 1000;
  /* O último ano inteiro da barra vale o fim dela, que é o último dia do ano. */
  const normalizar = useCallback(
    (v: number) => (!longa ? v : v >= Math.floor(fim) ? fim : Math.round(v)),
    [longa, fim]
  );

  const parar = useCallback(() => {
    tocando.current?.kill();
    tocando.current = null;
    setEmCurso(false);
  }, []);

  /*
   * Digitar a data.
   *
   * Numa barra que cobre 6.000 anos em 900 pixels, cada pixel vale mais de seis
   * anos: arrastar não alcança 2014, nem 1206, nem nenhum ano específico. A
   * barra serve para percorrer; o campo serve para chegar.
   */
  const [texto, setTexto] = useState("");
  const [retorno, setRetorno] = useState<"invalida" | "foraDoAlcance" | null>(null);

  /** Toda mudança de data passa por aqui, para o aviso anterior não ficar velho. */
  const mudar = useCallback(
    (v: number) => {
      parar();
      setTexto("");
      setRetorno(null);
      onChange(v);
    },
    [parar, onChange]
  );

  const irPara = (e: React.FormEvent) => {
    e.preventDefault();
    const alvo = posicaoDaData(texto);
    if (alvo === null) {
      setRetorno("invalida");
      return;
    }
    /* Fora do alcance, encosta na ponta e diz que encostou. A data completa não é arredondada. */
    const cabe = Math.min(Math.max(alvo, limites[0]), limites[1]);
    mudar(cabe);
    /* O ano corrente cabe inteiro: pedir 31 de dezembro não é passar do fim. */
    if (Math.floor(cabe) !== Math.floor(alvo)) setRetorno("foraDoAlcance");
  };

  const tocar = () => {
    if (emCurso) return parar();
    // Se já está no fim, recomeça — senão o botão não faria nada.
    const alvo = { v: valor >= fim - amplitude * 0.01 ? ini : valor };
    mudar(normalizar(alvo.v));
    setEmCurso(true);
    tocando.current = gsap.to(alvo, {
      v: fim,
      duration: 6,
      ease: "none",
      onUpdate: () => onChange(normalizar(alvo.v)),
      onComplete: () => setEmCurso(false),
    });
  };

  const ponta = (v: number) => rotuloDeAno(v, 900, t.idioma);
  /* Data com dia, digitada na escala longa: mostra o dia pedido, não só o ano. */
  const rotulo =
    longa && valor !== fim && !Number.isInteger(valor)
      ? rotuloDeData(dataDeAnoFracionario(valor), t.idioma)
      : rotuloDeAno(valor, amplitude, t.idioma);

  const irAoVizinho = vizinho && (
    <button
      type="button"
      onClick={() => {
        parar();
        setRetorno(null);
        vizinho.aoIr();
      }}
      className="controle px-1 text-xs text-zinc-400 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-amber-500"
    >
      {vizinho.rotulo}
    </button>
  );

  return (
    <section
      aria-label={t("painel")}
      className="w-full rounded-2xl border border-zinc-800 bg-zinc-900/40 px-3 py-2.5 sm:px-5"
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-2 sm:gap-y-1">
        <p className="mr-auto font-mono text-2xl leading-none tracking-tight text-amber-400 tabular-nums sm:text-3xl">
          {rotulo}
        </p>
        <button type="button" onClick={tocar} className={BOTAO}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-3.5">
            <path d={emCurso ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M6 3.5v17l14-8.5z"} />
          </svg>
          <span className="sr-only sm:not-sr-only">{emCurso ? t("pausar") : t("reproduzir")}</span>
        </button>
        <button
          type="button"
          onClick={() => mudar(limites[1])}
          disabled={valor === limites[1]}
          className={BOTAO}
        >
          {t("hoje")}
        </button>
        <form onSubmit={irPara} noValidate className="flex w-full gap-2 sm:w-auto">
          <input
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value);
              setRetorno(null);
            }}
            autoComplete="off"
            enterKeyHint="go"
            placeholder={t("exemploData")}
            aria-label={t("irParaData")}
            aria-invalid={retorno === "invalida"}
            aria-describedby={idRetorno}
            className={`controle min-w-0 flex-1 rounded-lg border bg-zinc-950/60 px-3 font-mono text-base text-zinc-100 placeholder:text-zinc-500 sm:w-40 sm:flex-none sm:text-sm ${
              retorno === "invalida" ? "border-rose-400" : "border-zinc-700 hover:border-zinc-600"
            }`}
          />
          <button type="submit" className={BOTAO}>
            {t("ir")}
          </button>
        </form>
        {/* Sempre presente: a mensagem troca de texto sem empurrar a barra. */}
        <p
          id={idRetorno}
          role="status"
          className={`min-h-4 w-full text-xs sm:text-right ${
            retorno === "invalida" ? "text-rose-300" : retorno ? "text-amber-400" : "text-zinc-500"
          }`}
        >
          {retorno === "invalida"
            ? t("dataInvalida")
            : retorno === "foraDoAlcance"
              ? t("foraDoAlcance", { ini: ponta(limites[0]), fim: ponta(limites[1]) })
              : t("ajudaDaData")}
        </p>
      </div>

      <div className="relative flex h-11 items-center sm:h-9">
        <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-700">
          <div className="h-2 bg-amber-500" style={{ width: `${pct}%` }} />
        </div>

        {/*
          Marcas discretas: cada evento é um traço neutro quase transparente, e
          a sobreposição deles vira uma faixa de densidade, mais escura onde há
          mais história. Eram 2.800 riscos rosa e azuis, e a barra virava ruído.
          O início de período fica só como alvo de tooltip, sem traço visível.
        */}
        {marcas.map((m) => (
          <span
            key={`${m.pos}-${m.rotulo}`}
            title={m.rotulo}
            data-tipo={m.tipo ?? "periodo"}
            className={
              m.tipo === "evento"
                ? "pointer-events-none absolute top-[calc(50%+8px)] h-1.5 w-px bg-zinc-400/25"
                : "pointer-events-none absolute top-3 h-5 w-px"
            }
            style={{ left: `${((m.pos - ini) / amplitude) * 100}%` }}
          />
        ))}

        <input
          type="range"
          min={ini}
          max={fim}
          step={passo}
          value={valor}
          onChange={(e) => mudar(normalizar(Number(e.target.value)))}
          className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
          aria-label={t("linhaDoTempo")}
          aria-valuetext={rotulo}
        />

        {/* A barra nativa é transparente, então o foco do teclado aparece no punho. */}
        <span
          className="pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400 ring-2 ring-amber-400/30 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-amber-500"
          style={{ left: `${pct}%` }}
        />
      </div>

      {/* As pontas usam o mesmo formatador do rótulo, senão 221 a.C. vaza como "-220". */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 font-mono text-xs text-zinc-500 sm:-my-1.5">
        <span className="flex items-center gap-2">
          {ponta(ini)}
          {vizinho?.lado === "inicio" && irAoVizinho}
        </span>
        <span className="flex items-center gap-2">
          {vizinho?.lado === "fim" && irAoVizinho}
          {ponta(fim)}
        </span>
      </div>

      {paradas.length > 0 && (
        <div role="group" aria-label={t("mapasDisponiveis")} className="mt-1 flex flex-wrap gap-2">
          {paradas.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={valor === p}
              onClick={() => mudar(p)}
              className={`${BOTAO} font-mono`}
            >
              {ponta(p)}
            </button>
          ))}
        </div>
      )}

      {children && <div className="mt-1">{children}</div>}
    </section>
  );
}
