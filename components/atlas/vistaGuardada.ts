/**
 * Onde o leitor estava no mapa, para o dossiê ter volta.
 *
 * Em `sessionStorage`: vale na mesma aba, e aba nova é acesso novo, que abre no
 * globo e no ano corrente. Mapa em 1920 → dossiê → "← globo" devolve o mapa em
 * 1920, e não a tela de quem chegou agora.
 */
export interface VistaGuardada {
  tempo: number;
  modo: "globo" | "mapa";
  rotacao: [number, number];
  zoom: number;
  deslocamento: [number, number];
  selecionado: string | null;
}

const CHAVE = "atlas-vista";

const par = (v: unknown): v is [number, number] =>
  Array.isArray(v) && v.length === 2 && v.every((n) => Number.isFinite(n));

export function lerVista(): VistaGuardada | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(CHAVE) ?? "null") as VistaGuardada | null;
    const vale =
      v &&
      Number.isFinite(v.tempo) &&
      (v.modo === "globo" || v.modo === "mapa") &&
      par(v.rotacao) &&
      Number.isFinite(v.zoom) &&
      par(v.deslocamento);
    return vale ? v : null;
  } catch {
    /* armazenamento bloqueado ou texto estragado: é acesso novo */
    return null;
  }
}

export function guardarVista(v: VistaGuardada) {
  try {
    sessionStorage.setItem(CHAVE, JSON.stringify(v));
  } catch {
    /* sem armazenamento, voltar abre a tela inicial */
  }
}
