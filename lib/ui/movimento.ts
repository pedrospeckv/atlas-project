/**
 * O leitor pediu menos movimento no sistema?
 *
 * Perguntado na hora do gesto, e não guardado: a preferência pode mudar com a
 * página aberta. `?.` porque `matchMedia` não existe em todo ambiente.
 */
export const movimentoReduzido = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/** O `behavior` de `scrollIntoView` e `scrollTo` conforme a preferência. */
export const rolagem = (): ScrollBehavior => (movimentoReduzido() ? "auto" : "smooth");
