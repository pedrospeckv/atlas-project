# [![Atlas — A história do mundo em mapas](app/opengraph-image.png)](https://atlas-mundo.vercel.app/)

Um atlas histórico e geopolítico navegável, feito para **estudar**: um mapa que
mostra as fronteiras de qualquer data entre 123.000 a.C. e hoje, e dossiês que
contam o que estava acontecendo dentro delas.

Não é obra acadêmica e não é produto. É uma ferramenta de estudo, aberta, para
quem quiser entender melhor mundo e geografia — e para quem quiser ajudar a
escrevê-la.

[**Explorar o Atlas**](https://atlas-mundo.vercel.app/) · [**Contribuir**](CONTRIBUTING.md)

Os **174 países e territórios** representados no mapa têm dossiê, num total de
**891 períodos**. O acervo reúne ainda **2.136 eventos**, **5 episódios**,
**1.206 obras** (em 694 dos 891 períodos), **1.595 fontes**, **29 notas**,
**5 figuras**, **11 alegações**, **2 nações**, **1 eleição**, **2 viagens**,
**2 indicadores** e **17 ilhas**. Consulte a [cobertura](docs/cobertura.md).

Experimente procurar a Polônia em 1914 e em 1920. O que mudou?
O [dossiê da Segunda República Polonesa](https://atlas-mundo.vercel.app/pais/POL/pl-segunda-republica)
conta como o país recuperou a independência em 1918 e indica as fontes para continuar a leitura.

## O que ele faz

- **62 fatias de fronteira**, de 123.000 a.C. a 2022. Arrastar a barra do tempo
  troca o mapa do mundo inteiro, não só a data no cabeçalho.
- **Globo com relevo e mapa plano** como dois modos. O globo usa relevo,
  sombreamento e profundidade do mar; o mapa é o que serve para estudar, porque
  mostra o mundo todo de uma vez.
- **Uma cor por entidade**, estável de uma data para a outra, para o olho não
  perder o sujeito ao atravessar o tempo.
- **Dossiê por país × período.** "França 1420" e "França 2026" são o mesmo tipo de
  objeto, e é por isso que geopolítica atual não é um módulo separado: é o último
  período da linha do tempo.
- **Eventos, episódios e obras.** Datas ligadas no mapa, recortes narrados em
  blocos e as obras escritas em cada período completam o dossiê.
- **Interface e conteúdo em PT, EN e ES.** O idioma é do leitor: o padrão vem do
  navegador e a escolha fica guardada nele.
- **Tutor do período.** Conversa sobre o dossiê usando a chave do próprio leitor
  (BYOK, Anthropic ou qualquer API compatível com OpenAI). A chave fica no
  navegador e vai direto ao provedor.
- **Biblioteca e estante.** Os livros lidos, com capa e nota de leitura, ficam
  reunidos em `/biblioteca` e na estante de cada país.
- **Cada afirmação contestada carrega fonte**, e o build recusa conteúdo sem ela.

## O que ele NÃO faz, e assume

Três limitações declaradas na própria tela, porque esconder limitação num atlas é
pior que tê-la:

1. **A fronteira mostrada é a da última fatia anterior à data.** Um aviso graduado
   diz de quanto é a defasagem — em 1650 o vão mediano entre fatias é de 70 anos.
2. **A base reaproveita nomes modernos para predecessores.** "Gana" em 800 é o
   Império do Gana, em território que não é o do Gana de hoje. E território sem
   nome não quer dizer território sem Estado: quer dizer que a fonte não o
   atribui.
3. **A geometria dos países acesos é a moderna.** Desenhar a fronteira interalemã
   de 1961 exigiria geometria histórica própria para cada dossiê; onde ela falta, o
   mapa hachura e admite.

A precisão de cada linha é declarada por fatia, e há duas datas — 1938 e 1945 —
em que o atlas **corrige** a base, com o que foi mudado e por quê registrado em
[`docs/auditoria-anacronismos.md`](docs/auditoria-anacronismos.md).

## Como o acervo é escrito

A IA atua como ferramenta de autoria — pesquisa, estruturação e redação dos
arquivos de conteúdo —, com revisão e a regra de fonte obrigatória: toda
afirmação precisa de lastro, e o build recusa conteúdo sem fonte. O tutor do
período usa a chave do próprio leitor (BYOK), guardada no navegador.

## Rodar

Precisa de Node 24 e [pnpm](https://pnpm.io).

```bash
pnpm install
```

```bash
pnpm dev
```

Abre em <http://localhost:3000>, e o mapa é a própria página inicial.

Os comandos que importam:

| comando | o que faz |
|---|---|
| `pnpm validar` | confere schema, fontes e ligações do conteúdo |
| `pnpm test` | a suíte de testes |
| `pnpm build` | valida o conteúdo e gera as páginas estáticas |
| `pnpm tsx scripts/cobertura.ts` | regera `docs/cobertura.md` |

As 62 fatias de fronteira já vêm versionadas em `public/geo/fatias/` — não é
preciso baixar nada para o mapa funcionar.

## Como está organizado

```
conteudo/     o atlas em si: países, eventos, obras, episódios, notas, figuras, fontes, ilhas, traduções
lib/conteudo/ os schemas (zod) que dizem o que cada um desses arquivos precisa ter
lib/geo/      fatias de fronteira, cores, rótulos, projeção, relevo
lib/i18n/     idiomas e textos traduzidos
lib/tutor/    tutor do período e chave do leitor
components/   a interface; components/atlas/ é o mapa
scripts/      construção das fatias, validação, cobertura
docs/         decisões, auditorias, guias
public/geo/   a geometria servida ao navegador
```

Quem for mexer em conteúdo passa quase todo o tempo em `conteudo/` e
`lib/conteudo/`. Quem for mexer no mapa, em `lib/geo/` e `components/atlas/`.

## Contribuir

Encontrou uma data errada? [Abra uma issue com a fonte](https://github.com/pedrospeckv/globe-project/issues/new?template=erro-de-fato.yml).
Também dá para ampliar um período, acrescentar uma obra, revisar uma tradução, conferir links ou melhorar o mapa.

Leia [`CONTRIBUTING.md`](CONTRIBUTING.md). A regra que resume o projeto: **toda
afirmação precisa de fonte, e nenhuma URL pode ser inventada.** O `pnpm validar`
cobra isso antes de você abrir o PR, e o CI cobra de novo.

## Créditos e licença

As fronteiras históricas vêm do
[historical-basemaps](https://github.com/aourednik/historical-basemaps), de
A. Ourednik, sob CC BY-SA 4.0. A fatia moderna vem do
[Natural Earth](https://www.naturalearthdata.com/) (domínio público), via
[world-atlas](https://github.com/topojson/world-atlas).

O relevo combina ETOPO1 e GMTED2010 via Terrain Tiles. Os [créditos completos
dos dados de relevo](LICENSE-CONTEUDO.md) incluem ArcticDEM e as demais bases.
O globo da capa usa imagens Blue Marble e Black Marble da NASA Earth Observatory.
Os [arquivos da marca](public/marca/) incluem o símbolo, a assinatura em SVG
para fundos claros e escuros e o avatar.

Duas licenças, e [`LICENSE-CONTEUDO.md`](LICENSE-CONTEUDO.md) diz qual pasta segue
qual:

- **código** — [MIT](LICENSE)
- **texto e geometria** — CC BY-SA 4.0

Share-alike não foi escolha estética: a base de fronteiras é BY-SA, o atlas a
deriva, e obra derivada continua sob a mesma licença. Quem usar este atlas tem de
creditar e tem de manter aberto.
