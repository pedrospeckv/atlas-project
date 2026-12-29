"use client";

import { useState } from "react";
import { definirTextos, useTextos } from "@/lib/i18n/textos";

const TEXTOS = definirTextos({
  pt: { indisponivel: "Imagem indisponível" },
  en: { indisponivel: "Image unavailable" },
  es: { indisponivel: "Imagen no disponible" },
});

/**
 * A imagem do acervo, e o que fica no lugar dela quando não chega.
 *
 * As imagens moram fora daqui (Commons, Google Books) e às vezes somem. Sem isto
 * a moldura ficava preta, ou com o ícone quebrado do navegador, e a legenda
 * creditava uma imagem que ninguém via. No lugar entra a descrição que ela já tem.
 *
 * `compacta` é para moldura estreita, onde a descrição não cabe: ela fica só para
 * o leitor de tela.
 *
 * `<img>` e não `next/image`: `next.config.ts` não declara `remotePatterns`.
 */
export function Imagem({
  src,
  alt,
  className,
  compacta = false,
}: {
  src: string;
  alt: string;
  className?: string;
  compacta?: boolean;
}) {
  const t = useTextos(TEXTOS);
  /* Guarda QUAL endereço falhou: trocar a imagem já é uma tentativa nova. */
  const [falhou, setFalhou] = useState<string | null>(null);

  if (falhou === src)
    return (
      <div
        role="img"
        aria-label={`${alt} (${t("indisponivel")})`}
        className={`flex flex-col gap-1 bg-zinc-900 text-xs leading-snug text-zinc-400 ${compacta ? "p-2" : "p-4"} ${className ?? ""}`}
      >
        <span className="text-zinc-300">{t("indisponivel")}</span>
        {!compacta && <span className="line-clamp-4 [text-wrap:balance]">{alt}</span>}
      </div>
    );

  return (
    // eslint-disable-next-line @next/next/no-img-element -- imagem hospedada fora, ver acima
    <img
      key={src}
      ref={(el) => {
        /* A página é estática: a imagem pode ter falhado antes de o React chegar, e aí não há `onError`. */
        if (el?.complete && el.currentSrc && el.naturalWidth === 0) setFalhou(src);
      }}
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFalhou(src)}
      className={className}
    />
  );
}
