# CITi · Design System (tema escuro)

Identidade usada nos documentos A4 da candidatura e na apresentação de slides. Siga à risca: os materiais precisam parecer da mesma família.

## Princípios
- Fundo quase preto, verde CITi como única cor de destaque, muito contraste entre fundo e card.
- Visual editorial e limpo: sem emojis, sem ícones genéricos, sem gradientes chamativos. Glow verde sutil é permitido.
- Português do Brasil, frases curtas e afirmativas, sem travessões.
- Números fortes em destaque; texto de apoio pequeno e cinza.

## Cores
- Fundo da página: #020403 a #030504
- Card: linear-gradient(180deg, #0e1913 0%, #0a120d 100%), borda 1px rgba(62,224,111,0.2 a 0.3), brilho interno inset 0 1px 0 rgba(62,224,111,0.12), raio 14 a 16px. O card sempre se destaca do fundo.
- Item dentro de card: fundo rgba(62,224,111,0.055), borda rgba(62,224,111,0.17)
- Trilho de barra / vazio: #13201a (alternativa #1d2420)
- Borda neutra: rgba(255,255,255,0.08); borda forte: rgba(255,255,255,0.14)
- Texto principal: #f2f5f3 (títulos #ffffff)
- Texto secundário: #c3cbc6
- Legenda / muted: #8a948e
- Zeros, apagado: #5d6661
- Cinza de gráfico (referência, "o restante"): #4a5550
- Verde CITi (destaque, o que existe, ativo): #3ee06f
- Verde escuro (secundário): #2a9d52
- Verde claro (realce suave): #c9f7d8
- Texto sobre verde: #04120a
- Violeta (pessoas, Discovery): #b197fc
- Âmbar (atenção, espera): #f2c14e
- Laranja (apoio): #ff9a3c
- Vermelho (alerta, problema): #ff6b6b
- Azul claro (apoio, uso raro): #7cc4ff

Regras de cor em gráficos: verde marca o que existe ou o maior; cinza marca o que falta ou o restante. Em comparação de dois grupos: grupo A em verde, grupo B em cinza claro (#c3cbc6), trilho em #13201a, sempre com legenda.

## Tipografia
- Geist (400, 500, 600, 700) para tudo; Geist Mono (400, 500, 600) para números, rótulos, datas, códigos.
- Google Fonts: https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap
- Títulos: peso 700, letter-spacing -0.03em a -0.04em, line-height 1.02 a 1.1.
- Subtítulo: itálico, verde #3ee06f.
- Rótulo de seção: Geist Mono, caixa alta, letter-spacing 0.16 a 0.2em, verde, precedido de um quadradinho verde (12×12 nos slides, ~7×7 no A4, raio 2px). Ex.: "■ 01 · A IA JÁ ESTÁ NOS PROJETOS".
- Números grandes dos cards: Geist 700, verde ou branco, letter-spacing negativo.
- Corpo: line-height 1.5 a 1.55, cor #c3cbc6 ou #f2f5f3. Use text-wrap: pretty.

## Componentes
- Topo do documento: logo CITi (branca) à esquerda; à direita um rótulo mono em caixa alta (ex.: "SOLUÇÕES").
- Título + subtítulo itálico verde.
- Linha de metadados: 3 colunas, rótulo mono pequeno muted (DATA, AMOSTRA, FONTE) e valor em branco.
- Caixa "O QUE ESTE DOCUMENTO MOSTRA": card com borda verde, rótulo mono verde e texto em destaque.
- "Em resumo": 4 cards lado a lado com número grande, descrição curta e legenda pequena muted.
- Barras horizontais de proporção: trilho #13201a, preenchimento verde, raio 4 a 6px, valor "x de n" ao lado em mono.
- Gráfico de colunas: verde, valor acima de cada coluna, eixo em mono pequeno.
- Mini cards de contagem em grade; zeros em cinza #5d6661.
- Tabelas limpas: cabeçalho em rótulo mono, linhas separadas por borda neutra, valores em verde, zeros em cinza.
- Faixa de destaque verde: fundo rgba(62,224,111,0.12), borda rgba(62,224,111,0.35), texto claro.
- Bloco de fechamento "Leitura": borda verde de 3 a 4px à esquerda, frase-chave em verde.
- Bloco "Método": fonte menor, lista com marcadores discretos, cor muted.
- Etiquetas de estado: "Já mede" em verde; "Novo na proposta" em cinza escuro com contorno.
- Personagens: ícone de linha (círculo da cabeça + arco do tronco), traço 3.5, cor por cargo, nome do cargo embaixo.
- Rodapé de cada página: "CITi · TÍTULO CURTO" em mono caixa alta à esquerda e "1 / 2" à direita, linha fina acima.

## Formatos
- Documento A4 retrato: folhas fixas de 210 × 297 mm, @page { size: A4; margin: 0 }, break-inside: avoid em cards, gráficos e tabelas, nenhuma página com metade vazia, de 2 a 3 páginas.
- Slides 1920 × 1080: margens laterais de 120px, rótulo de seção no topo, título 72px/700, texto nunca abaixo de 24px, animações acompanhando a fala (entra por clique, fade, blur, escala, barras que crescem, bolinha que percorre trilhas).

## Conteúdo
- Dados agregados e anonimizados: nenhum nome de pessoa, cliente ou projeto (use códigos GH-n ou tipo).
- Não inventar nem arredondar números.
- Sem travessões em nenhum texto.
