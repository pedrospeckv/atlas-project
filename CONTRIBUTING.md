# Contribuir

Os [174 países e territórios do mapa](docs/cobertura.md) já têm dossiê.
Você pode ajudar a revisar fontes e links, corrigir datas, ampliar um período, acrescentar uma obra ou traduzir um texto.

Para começar sem programar, escolha uma afirmação no [Atlas](https://atlas-mundo.vercel.app/),
confira a referência e, se encontrar um erro, [abra uma issue](https://github.com/pedrospeckv/atlas-project/issues/new?template=erro-de-fato.yml).
Inclua o país, o período, o trecho, a correção e a fonte.

O acervo usa IA como ferramenta de autoria — pesquisa, estruturação e redação —,
com revisão e fonte obrigatória; o tutor do período usa a chave do leitor.

## A regra que resume o projeto

**Toda afirmação precisa de fonte, e nenhuma URL pode ser inventada.**

Não é formalidade. O atlas existe porque mapas históricos costumam desenhar linhas
sem dizer de onde vieram, e porque um texto sobre política sem lastro é opinião com
cara de fato. O `pnpm validar` cobra isso antes de você abrir o PR, e o CI cobra de
novo.

Três consequências práticas:

- **Livro entra sem URL.** Se você não sabe onde o documento está publicado
  online, ele entra sem `url`, com autor, título e data. Uma URL plausível que você
  não abriu é pior que nenhuma.
- **Citação é resumo do que a fonte sustenta**, escrito por você, não trecho
  copiado. Ver os exemplos em `conteudo/fontes/fontes.json`.
- **Imagem só do Wikimedia Commons**, com crédito e licença. Não se hotlinka imagem
  de veículo de imprensa, e não se sobe imagem cuja licença não se sabe.

## O que dá para contribuir

| tipo | onde | dificuldade |
|---|---|---|
| um período novo ou uma obra num país que já existe | `conteudo/paises/<pais>.json`, `conteudo/obras/` | menor ainda |
| corrigir erro de fato, com fonte ([abrir issue](https://github.com/pedrospeckv/atlas-project/issues/new?template=erro-de-fato.yml)) | qualquer lugar | pequena |
| traduzir um texto para inglês ou espanhol | `conteudo/traducoes/` | pequena |
| revisar links e fontes | `conteudo/fontes/fontes.json` | pequena |
| nota de livro, figura, evento, ilha | `conteudo/notas/`, `figuras/`, ... (molde de nota de livro: `docs/exemplos/livros/`) | pequena |
| fatia de fronteira de uma data que falta | `conteudo/fatias/` | precisa de base real, ver abaixo |
| mapa, interface, desempenho | `lib/geo/`, `components/` | precisa de TypeScript |

### Um período ou uma obra

O guia passo a passo, com um exemplo real, está em
[`docs/adicionar-um-pais.md`](docs/adicionar-um-pais.md). O resumo para um período novo:

1. Abra uma issue dizendo qual país e período — para
   duas pessoas não escreverem o mesmo.
2. Edite `conteudo/paises/<pais>.json` e acrescente o período. Período é um recorte
   com rótulo próprio — "Grão-Principado de Moscou", não "Idade Média". Entre 6 e 16
   é a faixa dos que já existem.
3. Cada período com prosa precisa de pelo menos uma fonte em
   `conteudo/fontes/fontes.json`.
4. `pnpm validar && pnpm test`.

Uma obra entra em `conteudo/obras/<pais>.json` e aparece no período a que pertence.

### Uma fatia de fronteira

Precisa vir de **base real**, com procedência declarada no manifesto. Desenhar
fronteira à mão sem fonte é exatamente a afirmação sem lastro que o projeto recusa
em prosa, e o build recusa em geometria. Ver `scripts/fatias-locais.ts`, que
explica o contrato, e `scripts/gerar-fatias-corrigidas.ts`, que mostra o caso de
derivar uma fatia corrigida de outra.

## Cada país é um arquivo, e nada mais

Vale dizer explicitamente, porque em muitos projetos não é assim: **um período novo
não precisa tocar em nenhum arquivo compartilhado.** Você edita
`conteudo/paises/<pais>.json`, acrescenta as fontes que citou, e pronto. Nenhuma
tabela central, nenhum registro, nenhum `index` para atualizar.

Até 2026-08-19 não era assim: havia uma tabela à mão em `lib/geo/iso.ts` que
traduzia o código numérico do mapa (`"076"`) para o alpha-3 do conteúdo (`"BRA"`),
e todo país novo precisava de uma linha nela. Com 165 países por escrever, era o
lugar onde os PRs colidiriam uns com os outros. O código numérico passou a morar
no arquivo do próprio país, no campo `isoNumerico`.

O que substitui a tabela é conferência: `pnpm validar` verifica que existe um país
com aquele código na geometria que o projeto empacota, e imprime qual —
`PER 604 → Peru`. Código inexistente ou repetido reprova o build. É a mesma regra
da alegação sem fonte, aplicada a código de país.

## O fluxo

```bash
pnpm install
pnpm validar   # o que mais importa para quem escreve conteúdo
pnpm test
```

Depois: branch, commit, PR. O CI roda `validar`, tipos, testes, lint e build em
cada PR, e a Vercel publica um preview — dá para ver a sua alteração no mapa antes
de alguém revisar.

### Sobre as mensagens de commit

O projeto escreve mensagens que explicam **por que**, não o que o diff já mostra, e
que registram o que foi considerado e descartado. Não é exigência para aceitar um
PR de conteúdo, mas é o costume da casa e ajuda muito quem vier depois. Veja
`git log` para calibrar.

### Idioma

O conteúdo original é em **português**; inglês e espanhol ficam em
`conteudo/traducoes/` como camada por cima — campo ausente cai no português. O
código, os identificadores e os comentários também são em português — `periodos`,
`fontes`, `rotulo`. Nomes de países dentro da geometria ficam como a base os traz,
em inglês, e é `lib/geo/nomes.ts` que cuida das grafias.

## O que provavelmente será recusado

Dito com antecedência para ninguém perder trabalho:

- **Afirmação sem fonte**, ou com fonte que não sustenta o que a frase diz.
- **URL não conferida.** Acontece com quem escreve com ajuda de IA: o modelo produz
  um link verossímil que nunca existiu. Abra cada link que você citar.
- **Fronteira desenhada à mão** sem base de origem.
- **Apagar território para "limpar" o mapa.** A base nomeia 627 entidades na
  América do Sul de 1492; apagá-las afirmaria vazio onde a fonte afirma povos. O
  ruído visual se resolve por tamanho, não por omissão.
- **Tom de campanha.** Em assunto contestado o objetivo declarado é que leitor de
  esquerda e de direita vejam a mesma tela. Alegação contestada é uma entidade com
  `status` e fonte obrigatória, não um adjetivo na prosa.
- **Nome moderno para entidade histórica** onde a diferença importa. Em 1938
  aquele território era o Mandato Britânico da Palestina, e o atlas já corrigiu a
  base nesse ponto.

## Código de convivência

Assunto histórico e geopolítico é assunto que as pessoas sentem. A régua aqui é
simples: discuta a **fonte** e o **texto**, não a pessoa que escreveu. Quem não
conseguir, não vai contribuir aqui.

## Licença da sua contribuição

Ao abrir um PR você concorda em licenciar o que enviou sob as licenças do projeto:
**MIT** para código, **CC BY-SA 4.0** para texto e geometria. Ver
[`LICENSE-CONTEUDO.md`](LICENSE-CONTEUDO.md).

## Anotações pessoais

Anotações suas (de estudo, do Obsidian, etc.) **não vão para o repositório**: ficam em `conteudo/privado/`, pasta ignorada pelo git
que só aparece na sua máquina. Ver [`docs/notas-privadas.md`](docs/notas-privadas.md).
