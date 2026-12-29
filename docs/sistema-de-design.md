# O sistema de design do atlas

Existe para que país novo entre e saia parecido com os que já estão, sem que
isso dependa de alguém lembrar as classes certas. Antes deste documento, o
cabeçalho de seção estava copiado em dez lugares com as mesmas classes escritas
de novo a cada vez — e já tinha divergido em dois deles.

A regra é curta: **peça nova de tela se monta destas primitivas; classe solta
só quando nenhuma serve, e aí a primitiva é que precisa crescer.**

---

## A linguagem

Vem do memorial da Segunda Guerra, que é o template que o projeto adotou.

| papel | como |
|---|---|
| fundo | `bg-zinc-950`, cartão em `bg-zinc-900/40` |
| borda | `border-zinc-800` no cartão, `border-zinc-700` no controle |
| título e leitura longa | `font-serif` (EB Garamond), `tracking-tight`, `text-zinc-50` |
| interface | Geist, a fonte do `body`; os nomes no mapa também |
| metadado | `font-mono` (Geist Mono), `text-xs`, `text-zinc-500` |
| acento | `amber-500` — **o único**, e sempre para o que é datado ou contável |
| corpo | `text-zinc-400`, `leading-relaxed` |

Amber é acento, não decoração: ele marca data, contagem e o estado de foco.
Espalhá-lo por outra coisa tira dele o poder de dizer "olhe aqui".

### Tamanho e contraste

- **Nada abaixo de 12 px** (`text-xs`). Havia mais de cinquenta trechos em 9, 10
  e 11 px, quase todos crédito, licença e data: justo o que dá lastro ao resto.
- **Texto cinza vai até `zinc-500`.** `zinc-600` tem 2,6:1 no escuro e fica para
  borda. O `zinc-500` do atlas é mais claro que o do Tailwind (`globals.css`),
  para passar de 4,5:1 também em cima de cartão.
- **Amber em texto é sólido.** `amber-500/70` caía para 3,5:1 no tema claro.

### Temas

Escreve-se para o escuro. No claro, `:root[data-tema="claro"] .atlas-tema`
redefine as cores `zinc`, `slate`, `amber`, `rose` e `sky`: a mesma classe serve
aos dois, e cor escrita à mão (`#…`) fica de fora da troca.

### O que não vira amber

As cores que informam ficam como estão: as dos países no mapa, o rosa dos
acontecimentos e as de `StatusBadge` (condenado, anulado, em curso). Unificá-las
apagaria a informação.

---

## As primitivas

### `controle` e `botao.ts` — `app/globals.css`, `components/design/botao.ts`

`controle` é o tamanho de tudo que se aperta: 36 px com ponteiro fino, 44 px no
toque e em tela estreita. `BOTAO` e `BOTAO_PRINCIPAL` são a pele: borda e fundo,
ou amber cheio. Principal, só um por contexto (abrir o dossiê, enviar).

Quem alterna estado escreve `aria-pressed`, e a cor vem junto. O foco do teclado
é um só, em `globals.css`; componente só o troca quando o alvo é invisível, como
na barra de tempo, em que ele aparece no punho.

### O mapa — `components/atlas/Atlas.tsx`

- **O que o ponteiro faz, o teclado faz.** Com o mapa em foco, setas movem, `+` e
  `-` ampliam e `0` mostra o mundo inteiro, no globo e no mapa plano.
- **Nada cobre a barra de tempo.** No celular o cartão do país vem embaixo do mapa,
  sem a imagem; do tablet em diante, flutua no canto. Em janela baixa quem encolhe
  é o mapa, até 680 px, e os controles ficam com a largura deles.
- **Tela cheia sempre abre.** Se o navegador não oferece (iPhone) ou recusa, o mapa
  cobre a janela por CSS, e Escape sai.
- **A home só leva o que mostra.** Campo novo no mapa passa por `acervoDoMapa`, em
  `lib/conteudo/mapa.ts`: tudo que entra ali viaja no HTML da primeira página.

### `BarraDoTopo` — `components/design/BarraDoTopo.tsx`

A marca leva ao globo, a seta sobe um nível. No celular o idioma é o `<select>`
do sistema: três botões de 44 px não cabem ao lado do tema em 320 px.

### `Imagem` — `components/conteudo/Imagem.tsx`

Toda imagem de fora (Commons, Google Books) passa por ela. Se não chegar, a
descrição ocupa a mesma moldura, sem deslocar a leitura; crédito e licença
continuam embaixo, porque são de quem usa.

### `CabecalhoDeSecao` — `components/design/CabecalhoDeSecao.tsx`

Título em serifa, contador em mono amber, régua embaixo, e um canto direito
para controle.

```tsx
<CabecalhoDeSecao
  titulo="Figuras"
  contador={`${figuras.length} PESSOAS`}
  acao={<CampoDeBusca … />}
/>
```

É o título de **seção editorial**. Agrupador de índice ("CONTEMPORÂNEOS", nas
anotações e na biblioteca) é menor e em mono de propósito: ali o destaque é dos
itens.

O contador é `ReactNode`, não `string`, porque episódio precisa de dois
números (`8 MOMENTOS · 8 IMAGENS`) e período de um só.

`acao` fica alinhado à base do título. É onde entra a busca, e é sempre o mesmo
lugar em toda seção do atlas — quem procura olha ali primeiro.

### `CampoDeBusca` — `components/design/CampoDeBusca.tsx`

Lupa à esquerda, texto no meio, botão de limpar que só aparece quando há o que
limpar. **Controlado**: quem usa guarda a consulta.

Não é escolha estética:

- `type="search"` dá a semântica certa ao leitor de tela e o teclado de busca
  no celular; `autoComplete="off"` impede o navegador de oferecer endereço
  salvo num campo que só procura nome.
- `<label>` de verdade em `sr-only`. `aria-label` sozinho não é lido por toda
  combinação de navegador e leitor.
- **Escape limpa e mantém o foco.** Sem isso a única saída é apagar caractere
  por caractere.
- **Nunca `autoFocus`.** A seção fica no meio da página; roubar o foco jogaria
  a rolagem de quem chegou para ler o topo.

### `Icones` — `components/design/Icones.tsx`

SVG à mão, traço 1.5, `currentColor`, `aria-hidden`. O projeto não tem
biblioteca de ícones e não vai ter: puxar mil para gastar dois custa mais do
que resolve. Ícone aqui nunca carrega informação que o texto ao lado não dê.

### `busca` — `lib/ui/busca.ts`

`normalizar`, `casa`, `filtrar`. Puro e testado à parte, pela mesma razão de
`paralaxe.ts`: o que pode estar errado é a regra de casamento, não o `<input>`.

**Acento é a parte que importa.** Metade dos nomes deste atlas tem um — Luiz
Inácio, Fábio Luís, João Maurício, Antônio Filipe. Comparar caracteres crus faz
"inacio" não achar "Inácio", e quem digita não tem como saber que o problema é
o acento. A normalização vem antes de qualquer comparação, **dos dois lados**.

Cada palavra da consulta precisa aparecer em algum lugar, e a ordem não importa:
`lula silva` acha `Luiz Inácio Lula da Silva`, e `silva lula` também.

`filtrar` **não reordena por relevância**. A ordem de origem é editorial —
figuras por número de alegações, períodos por cronologia — e um ranking a
embaralharia sem avisar. Filtrar é esconder o que não serve, não reorganizar o
que serve.

---

## Como fazer uma ala buscável

`components/conteudo/GradeDeFiguras.tsx` é o modelo. Três coisas a copiar:

**1. Componente de cliente, lista completa no HTML.** O atlas é estático e não
tem onde rodar consulta. Filtrar no navegador é instantâneo e funciona sem
rede, o que num site de leitura vale mais que qualquer índice.

**2. Um tipo reduzido para a fronteira.** `FiguraNaGrade` tem nome, cargo e a
CONTAGEM de alegações — nunca as alegações. O mapeamento (`paraGrade`) vive na
página, do lado servidor, e é ele que impede o texto mais pesado e mais
sensível do acervo de ser serializado para o navegador só para ser contado.

**3. Três estados, não dois.**

| estado | o que a tela diz |
|---|---|
| lista cheia | `3 PESSOAS` |
| filtrando | `1 DE 3 PESSOAS` |
| nada casou | repete o termo digitado **e** lembra quantas existem |

O terceiro é o que costuma faltar. "Nenhuma figura com *churchill*" lido sem o
"o país tem 3 registradas" vira "este país não tem figuras" na cabeça de quem
lê — e num atlas cuja promessa é não enganar, isso importa.

---

## O que ainda não está aqui

- **Cartão.** O padrão `rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4/5
  transition-colors hover:border-amber-500/40` se repete com padding e conteúdo
  diferentes, e continua escrito à mão.
