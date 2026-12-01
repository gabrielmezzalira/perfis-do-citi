# Plano ciclo 2
## Onda 1 (src/lib + testes)
- dates.js: parseData (dd/mm/aaaa, mm/aaaa, aaaa, aaaa.1, ISO, "mar 2025"), mesesEntre, formatarMes, duracao, semestreDe, tempoDeCasa.
- birthday.js: diaMes, ehAniversario(p, hoje), aniversariantesHoje.
- projects.js: dividirItens (respeita parênteses), parseProjeto, separarProjetos(p, hoje) -> {atuais, anteriores} ordenados.
- columns.js: campo historico (Projetos anteriores); projetos = Projetos atuais.
- skills.js: indiceHabilidades, quemSabe.
- org.js: nivelCargo, organograma.
- game.js: novaRodada.
- export.js: paraCSV.
- search.js: filtrar({area, curso, periodo, tempo}), cursosDe, periodosDe, FAIXAS_TEMPO.
- data.js: colunas de projetos com datas; um membro faz aniversário hoje (demo).
## Onda 2
- Chapéu de festa no avatar (cards, constelação, perfil) + confete ao abrir perfil / capa; banner "Hoje é aniversário".
- Perfil: Projetos agora (com tempo) + Já fez parte (linha do tempo com datas) + QR code.
- membros: filtros curso/período/tempo de CITi, exportar CSV, imprimir PDF.
- explorar.html: abas Quem sabe? | Organograma | Linha do tempo.
- jogo.html: Adivinhe quem é.
