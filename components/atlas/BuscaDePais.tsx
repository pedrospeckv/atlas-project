"use client";

import { useRef, useState } from "react";
import { CampoDeBusca } from "@/components/design/CampoDeBusca";
import { periodoVigente } from "@/lib/conteudo/tempo";
import type { Pais } from "@/lib/conteudo/pais";
import type { Alpha3 } from "@/lib/geo/iso";
import { nomeDoPais } from "@/lib/i18n/paises";
import { useTextos } from "@/lib/i18n/textos";
import { filtrar } from "@/lib/ui/busca";
import { TEXTOS_BUSCA_DE_PAIS } from "./textos/BuscaDePais.textos";

/** O nome em cada idioma e a sigla: quem lê em português também digita "Germany". */
const textoDe = (p: Pais) => `${p.nome} ${nomeDoPais(p.nome, "en")} ${nomeDoPais(p.nome, "es")} ${p.iso}`;

/**
 * Achar um país pelo nome, sem ter de saber onde ele fica no globo.
 *
 * Procura entre os países de HOJE que têm dossiê, e cada resultado diz o que
 * havia ali na data da barra: "Itália" em 1500 não era um Estado, e a busca não
 * pode sugerir que era.
 */
export function BuscaDePais({
  paises,
  tempo,
  aoEscolher,
}: {
  paises: Pais[];
  tempo: number;
  aoEscolher: (iso: Alpha3) => void;
}) {
  const t = useTextos(TEXTOS_BUSCA_DE_PAIS);
  const raiz = useRef<HTMLDivElement>(null);
  const [consulta, setConsulta] = useState("");
  const aberta = consulta.trim() !== "";
  const achados = aberta
    ? filtrar(paises, consulta, textoDe).sort((a, b) =>
        nomeDoPais(a.nome, t.idioma).localeCompare(nomeDoPais(b.nome, t.idioma), t.idioma)
      )
    : [];

  const escolher = (p: Pais) => {
    setConsulta("");
    aoEscolher(p.iso as Alpha3);
  };

  /* Seta anda entre o campo e os resultados; Enter no campo escolhe o primeiro. */
  const aoTeclar = (e: React.KeyboardEvent) => {
    if (!aberta) return;
    const campo = raiz.current?.querySelector("input");
    if (e.key === "Escape") {
      e.preventDefault();
      setConsulta("");
      campo?.focus();
    } else if (e.key === "Enter" && e.target === campo) {
      e.preventDefault();
      if (achados[0]) escolher(achados[0]);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const itens = [campo, ...(raiz.current?.querySelectorAll<HTMLElement>("li button") ?? [])];
      const i = itens.indexOf(document.activeElement as HTMLInputElement);
      itens[Math.max(0, Math.min(itens.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus();
    }
  };

  return (
    <div
      ref={raiz}
      onKeyDown={aoTeclar}
      /* Sair com Tab ou tocando fora fecha a lista. */
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setConsulta("");
      }}
      className="relative w-full sm:w-64"
    >
      <CampoDeBusca
        valor={consulta}
        aoMudar={setConsulta}
        rotulo={t("buscarPais")}
        placeholder={t("buscarPais")}
      />
      <p role="status" className="sr-only">
        {aberta && (achados.length === 1 ? t("umResultado") : t("resultados", { n: achados.length }))}
      </p>
      {aberta && (
        <div className="absolute inset-x-0 top-full z-40 mt-1 max-h-72 overflow-y-auto overscroll-contain rounded-xl border border-zinc-700 bg-zinc-950 p-1 shadow-2xl shadow-black/30">
          {achados.length === 0 ? (
            <p className="px-3 py-2 text-sm text-zinc-400 [text-wrap:balance]">
              {t("nenhum", { consulta: consulta.trim() })}
            </p>
          ) : (
            <ul>
              {achados.map((p) => (
                <li key={p.iso}>
                  <button
                    type="button"
                    onClick={() => escolher(p)}
                    /* Safari não foca botão no clique, e o `onBlur` acima fecharia a lista antes dele. */
                    onMouseDown={(e) => e.preventDefault()}
                    className="flex min-h-11 w-full flex-col justify-center rounded-lg px-3 py-1.5 text-left transition-colors hover:bg-zinc-900 focus-visible:-outline-offset-2"
                  >
                    <span className="text-sm text-zinc-100">{nomeDoPais(p.nome, t.idioma)}</span>
                    <span className="line-clamp-1 text-xs text-zinc-400">
                      {periodoVigente(p, tempo)?.rotulo ?? t("semPeriodo")}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
