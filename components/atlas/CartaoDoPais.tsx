"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Imagem } from "@/components/conteudo/Imagem";
import { BOTAO, BOTAO_PRINCIPAL } from "@/components/design/botao";
import { resumoDe, type Pais, type Periodo } from "@/lib/conteudo/pais";
import { rotuloDeData } from "@/lib/conteudo/tempo";
import { nomeDoPais } from "@/lib/i18n/paises";
import { rolagem } from "@/lib/ui/movimento";
import { useTextos } from "@/lib/i18n/textos";
import { TEXTOS_CARTAO_DO_PAIS } from "./textos/CartaoDoPais.textos";

interface Props {
  /** País do acervo, ou `null` quando o ponto clicado ainda não tem dossiê. */
  pais: Pais | null;
  /** Nome do território sem dossiê, como a geometria o traz. */
  nomeSemDossie?: string | null;
  periodo: Periodo | null;
  /** A entidade da base no ponto clicado: "Holy Roman Empire" em 1337, onde hoje é a Alemanha. */
  entidade?: string | null;
  ano?: string;
  /** Leva o foco ao cartão quando ele abre: para quem chegou pela busca, no teclado. */
  focar?: boolean;
  onFechar: () => void;
}

/** Tira a marcação do Markdown para o resumo caber num cartão. */
function semMarcacao(t: string): string {
  return t.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_#>`]/g, "").trim();
}

/**
 * O que o clique num país abre: o período em vigor na data da barra, com a
 * imagem, um resumo e a porta para o dossiê. Antes o clique só selecionava e
 * escrevia uma linha embaixo do mapa, e quem esperava entrar no país não entrava.
 */
export function CartaoDoPais({ pais, nomeSemDossie, periodo, entidade, ano, focar = false, onFechar }: Props) {
  const t = useTextos(TEXTOS_CARTAO_DO_PAIS);
  const nome = pais ? nomeDoPais(pais.nome, t.idioma) : (nomeSemDossie ?? "");
  const cartao = useRef<HTMLElement>(null);
  useEffect(() => {
    if (focar) cartao.current?.focus({ preventScroll: true });
    /* No celular ele abre embaixo do mapa, que em tela baixa é fora de vista. */
    cartao.current?.scrollIntoView?.({ block: "nearest", behavior: rolagem() });
  }, [focar, nome]);
  return (
    <section
      ref={cartao}
      tabIndex={-1}
      aria-label={t("paisSelecionado")}
      className="mt-2 w-full scroll-mt-20 scroll-mb-3 rounded-2xl border border-zinc-700/60 bg-zinc-950 sm:absolute sm:right-3 sm:top-3 sm:z-20 sm:mt-0 sm:max-h-[calc(100%-1.5rem)] sm:w-80 sm:overflow-auto sm:overscroll-contain sm:bg-zinc-950/90 sm:shadow-2xl sm:shadow-black/30 sm:backdrop-blur-xl"
    >
      {periodo?.imagem && (
        <Imagem src={periodo.imagem.url} alt={periodo.imagem.alt} className="hidden h-32 w-full object-cover sm:block" />
      )}
      <div className="space-y-2 px-4 pt-4">
        {entidade && (
          <p className="text-xs text-zinc-400 [text-wrap:balance]">
            {t("pontoEm", { ano: ano ?? "" })}<span className="text-zinc-200">{entidade}</span>
          </p>
        )}
        <h2 className="font-serif text-3xl leading-none tracking-tight text-zinc-100 [text-wrap:balance]">{nome}</h2>
        {!pais ? (
          <p className="text-sm leading-relaxed text-zinc-400 [text-wrap:pretty]">
            {t("semDossie")}
          </p>
        ) : periodo ? (
          <>
            <p className="text-[15px] font-medium leading-snug text-zinc-200 [text-wrap:balance]">{periodo.rotulo}</p>
            <p className="text-xs text-zinc-400 [text-wrap:balance]">
              {periodo.regime} · {t("intervalo", {
                inicio: rotuloDeData(periodo.inicio, t.idioma),
                fim: periodo.fim ? rotuloDeData(periodo.fim, t.idioma) : t("hoje"),
              })}
            </p>
            {resumoDe(periodo) && (
              <p className="line-clamp-2 sm:line-clamp-4 text-sm leading-relaxed text-zinc-400 [text-wrap:pretty]">
                {semMarcacao(resumoDe(periodo)!)}
              </p>
            )}
          </>
        ) : (
          <p className="text-sm leading-relaxed text-zinc-400">{t("naoExistia", { nome })}</p>
        )}
        {/* Presas embaixo: com texto longo o cartão rola, e abrir e fechar continuam à mão. */}
        <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-2 rounded-b-2xl bg-zinc-950 px-4 pb-4 pt-2">
          {pais ? (
            <Link
              href={periodo ? `/pais/${pais.iso}/${periodo.id}` : `/pais/${pais.iso}`}
              className={BOTAO_PRINCIPAL}
            >
              {t("abrirDossie")}
            </Link>
          ) : (
            <a
              href="https://github.com/pedrospeckv/globe-project/blob/master/CONTRIBUTING.md"
              className={BOTAO}
            >
              {t("comoContribuir")}
            </a>
          )}
          {pais && periodo && (
            /* `#tutor` abre o painel do tutor já na chegada: ver `Tutor`. */
            <Link
              href={`/pais/${pais.iso}/${periodo.id}#tutor`}
              className={BOTAO}
            >
              {t("perguntar")}
            </Link>
          )}
          <button
            type="button"
            onClick={onFechar}
            aria-label={t("fechar")}
            title={t("fechar")}
            className={`${BOTAO} ml-auto text-lg leading-none`}
          >
            ×
          </button>
        </div>
      </div>
    </section>
  );
}
