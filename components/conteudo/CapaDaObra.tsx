import type { Imagem } from "@/lib/conteudo/imagem";
import { Imagem as Foto } from "./Imagem";

/**
 * Capa, folha de rosto ou manuscrito da obra, em miniatura no canto do cartão.
 *
 * Só existe quando o arquivo é livre (domínio público ou licença aberta) e vem
 * do Commons: `Imagem` exige crédito e licença, e eles ficam aqui embaixo, sempre,
 * porque publicar sem atribuir é violar a licença. A moldura é de livro (2:3,
 * sem recorte): uma capa cortada deixa de ser a capa.
 */
export function CapaDaObra({ imagem }: { imagem: Imagem }) {
  return (
    <figure className="w-20 shrink-0 space-y-1 sm:w-24">
      <div className="overflow-hidden rounded-md border border-zinc-800 bg-zinc-900">
        <Foto src={imagem.url} alt={imagem.alt} compacta className="aspect-[2/3] w-full object-contain" />
      </div>
      <figcaption className="font-mono text-xs leading-snug tracking-wide text-zinc-500">
        {imagem.origem ? (
          <a href={imagem.origem} target="_blank" rel="noreferrer" className="hover:text-amber-500">
            {imagem.credito}
          </a>
        ) : (
          imagem.credito
        )}
        {" · "}
        {imagem.licenca}
      </figcaption>
    </figure>
  );
}
