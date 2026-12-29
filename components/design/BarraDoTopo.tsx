import Link from "next/link";
import { SeletorDeTema } from "@/components/conteudo/SeletorDeTema";
import { SeletorDeIdioma } from "@/components/i18n/SeletorDeIdioma";
import { Traduzido } from "@/components/i18n/Traduzido";

interface Props {
  /** Para onde a página volta, ao lado da marca (que leva sempre ao globo). */
  voltar?: { href: string; rotulo: string };
  /** Links à direita, antes do tema. */
  links?: { href: string; rotulo: string }[];
  /** A largura do conteúdo da página, para a barra alinhar com ele. */
  largura?: string;
}

/**
 * A barra do topo de toda página: a marca e a volta à esquerda, idioma e tema à
 * direita, presa no alto ao rolar. Uma só, para o tema estar sempre no mesmo
 * lugar — antes cada página tinha o seu "← globo" num canto diferente.
 *
 * A marca leva ao globo e a seta leva um nível acima. Quando o nível acima é o
 * próprio globo, as duas são um link só: dois links iguais lado a lado fariam
 * quem usa Tab ou leitor de tela passar duas vezes pelo mesmo destino.
 *
 * Link para o globo não faz `prefetch`: é a página mais pesada do atlas, quase
 * 1 MB, e todo leitor de dossiê a baixava sem pedir.
 */
export function BarraDoTopo({ voltar, links = [], largura = "max-w-6xl" }: Props) {
  const paraOGlobo = voltar?.href === "/";
  const marca = <span aria-hidden className="marca-atlas h-8 w-8 shrink-0" />;
  const link = "controle rounded-lg text-sm text-zinc-400 transition-colors hover:text-zinc-100";
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md">
      <div className={`mx-auto flex h-14 items-center justify-between gap-1 px-2 min-[380px]:px-4 sm:gap-4 sm:px-6 ${largura}`}>
        {!voltar ? (
          <Link href="/" prefetch={false} className="controle shrink-0 justify-start rounded-lg">
            <span className="marca-atlas h-8 w-8 min-[440px]:w-[109px]" />
            <span className="sr-only">Atlas</span>
          </Link>
        ) : (
          <div className="flex min-w-0 items-center gap-1">
            {!paraOGlobo && (
              <Link href="/" prefetch={false} className="controle shrink-0 justify-start rounded-lg">
                {marca}
                <span className="sr-only">
                  Atlas, <Traduzido pt="globo" />
                </span>
              </Link>
            )}
            <Link href={voltar.href} prefetch={paraOGlobo ? false : null} className={`${link} min-w-0 gap-2`}>
              {paraOGlobo && marca}
              <span className="truncate">
                ← <Traduzido pt={voltar.rotulo} />
              </span>
            </Link>
          </div>
        )}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`${link} px-1 min-[380px]:px-2 sm:px-3`}
            >
              <Traduzido pt={l.rotulo} />
            </Link>
          ))}
          <SeletorDeIdioma />
          <SeletorDeTema />
        </div>
      </div>
    </header>
  );
}
