"use client";

import { ehIdioma, IDIOMAS, useIdioma } from "@/lib/i18n/idioma";

/**
 * PT · EN · ES na barra do topo, ao lado do tema. Três botões e não um menu:
 * com três idiomas, a escolha inteira cabe à vista e custa um toque.
 *
 * No celular os três não cabem com tamanho de dedo (mediam 30 × 25), e aí vira o
 * `<select>` do sistema, do tamanho do botão de tema e por cima da sigla.
 */
export function SeletorDeIdioma() {
  const [idioma, escolher] = useIdioma();
  const nome = "Idioma · Language";
  return (
    <>
    <span className="controle relative min-w-11 shrink-0 rounded-lg border border-zinc-800 font-mono text-xs text-zinc-300 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-amber-500 sm:hidden">
      <span aria-hidden>{IDIOMAS.find((i) => i.id === idioma)?.curto}</span>
      <select
        aria-label={nome}
        value={idioma}
        onChange={(e) => {
          if (ehIdioma(e.target.value)) escolher(e.target.value);
        }}
        className="absolute -inset-px cursor-pointer bg-zinc-950 text-base text-zinc-100 opacity-0"
      >
        {IDIOMAS.map((i) => (
          <option key={i.id} value={i.id} lang={i.bcp47}>
            {i.nome}
          </option>
        ))}
      </select>
    </span>
    <div
      role="group"
      aria-label={nome}
      className="hidden shrink-0 divide-x divide-zinc-800 overflow-hidden rounded-lg border border-zinc-800 sm:flex"
    >
      {IDIOMAS.map((i) => (
        <button
          key={i.id}
          type="button"
          lang={i.bcp47}
          aria-pressed={idioma === i.id}
          aria-label={i.nome}
          title={i.nome}
          onClick={() => escolher(i.id)}
          className="controle px-2.5 font-mono text-xs tracking-wide text-zinc-400 transition-colors hover:text-zinc-100 focus-visible:-outline-offset-2 aria-pressed:bg-zinc-800 aria-pressed:text-zinc-100"
        >
          {i.curto}
        </button>
      ))}
    </div>
    </>
  );
}
