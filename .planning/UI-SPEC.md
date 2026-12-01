# UI-SPEC — Perfis do CITi
Base: DESIGN.md (CITi tema escuro). Fonte Geist / Geist Mono. Verde #3ee06f único destaque. Sem emojis, sem ícones genéricos, sem travessões no texto.

## Tokens
--bg #030504 · --card grad #0e1913→#0a120d · --line rgba(62,224,111,.22) · --ink #f2f5f3 · --ink2 #c3cbc6 · --mut #8a948e · --g #3ee06f · --g2 #2a9d52 · --on-g #04120a · raio 14–16px · espaçamento 4/8/12/16/24/32/48/72.

## Dependências
xlsx (SheetJS, import dinâmico só no upload), Vite multi-página. Nenhuma lib de UI.

## Páginas
1. index.html — Capa: nav (logo + link Membros), rótulo "■ CITi · PESSOAS", título "O CITi é feito de pessoas.", subtítulo itálico verde, busca rápida com sugestões (nome/apelido/email) que abre o perfil, CTA "Conhecer o time", contadores (membros, áreas, cursos). Constelação: avatares flutuando em órbitas ao redor do título, reagem ao cursor (repulsão suave), hover mostra apelido, clique abre perfil. Em celular: faixa horizontal de avatares.
2. membros.html — header fixo com busca (placeholder "Nome, apelido, email, cargo, curso ou número"), select de área, contagem "x de n", índice A–Z (letras sem pessoa ficam apagadas #5d6661), seções por letra, cards (avatar, iniciais como fallback, nome, apelido, cargo, área). Painel "Trocar planilha": dropzone .xlsx/.csv + relatório "coluna → campo" + "voltar à base fictícia".
3. Perfil (dialog nativo): foto grande, nome, apelido, cargo · área, ações (Escrever email [mailto], Copiar email, WhatsApp, Salvar contato .vcf), grade de dados (Número, E-mail, Curso, Período, No CITi desde, Aniversário), habilidades em chips, projetos, sobre, redes, extras da planilha. Deep link membros.html#<id>.

## Estados
Vazio (busca sem resultado: mensagem + botão limpar busca), erro de planilha (faixa vermelha com mensagem), carregando planilha (texto "Lendo planilha..."), sucesso (toast "N perfis carregados").

## Acessibilidade
Contraste AA, cards são <button>, dialog com foco preso e Esc, labels visíveis/aria-label, foco visível verde, prefers-reduced-motion desliga flutuação e transições.

## Motion (Etapa 9)
1. Constelação: deriva lenta (rAF, transform), repulsão do cursor, easing exponencial. Reduced-motion: estática.
2. Entrada dos cards: fade+translateY 8px, 220ms ease-out, stagger 20ms (máx 12). Só no primeiro render e trocas de filtro.
3. Dialog: scale .97→1 + fade 200ms cubic-bezier(.2,.8,.2,1); saída 150ms.
Rejeitados: animar contadores no scroll (ruído), hover com escala grande nos cards (só borda/elevação sutil).
Taste check: sem gradiente chamativo, sem emoji, um único acento, hierarquia por tamanho/peso.
