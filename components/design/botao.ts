/**
 * O botão de controle do atlas: a mesma altura, borda e raio na primeira tela, no
 * cartão do país e nas seções. O tamanho do alvo vem de `controle`, em `globals.css`.
 *
 * `aria-pressed` pinta o estado ligado, então quem alterna só precisa dizê-lo.
 */
export const BOTAO =
  "controle gap-2 rounded-lg border border-zinc-700 px-3 text-sm text-zinc-300 transition-colors " +
  "hover:border-zinc-600 hover:bg-zinc-800 hover:text-zinc-100 " +
  "aria-pressed:bg-zinc-700 aria-pressed:text-zinc-50 " +
  "disabled:pointer-events-none disabled:opacity-40";

/** A ação principal, uma por contexto: abrir o dossiê, ler no dossiê, enviar. */
export const BOTAO_PRINCIPAL =
  "controle gap-2 rounded-lg bg-amber-400 px-4 text-sm font-semibold text-zinc-950 transition " +
  "hover:brightness-110 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40";
