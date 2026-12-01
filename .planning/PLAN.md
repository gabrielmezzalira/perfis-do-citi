# Plano — Perfis do CITi

## Onda 1 — Lógica (src/lib, testes em tests/)
1. `normalize.js`: norm(), arrumaNome(), iniciais(), formatarTelefone().
2. `columns.js`: CAMPOS com sinônimos (nome, apelido, email, telefone, cargo, area, curso, periodo, entrada, aniversario, linkedin, github, instagram, habilidades, sobre, foto) + mapearColunas() em 2 passadas.
3. `parse.js`: lerCSV() (detecta ; , tab, aspas, BOM), lerPlanilha(File) via SheetJS, linhasParaPessoas().
4. `search.js`: ordenarAlfabetico() (localeCompare pt), buscar(q) em nome/apelido/email/cargo/curso/telefone/habilidades, filtrarArea(), acharPorEmail() exato.
5. `avatar.js`: avatarSVG(seed) determinístico (pele, cabelo, roupa, fundo).
6. `contact.js`: mailtoHref(), whatsappHref(), telHref(), vcard().
7. `store.js`: persistência em localStorage (planilha enviada fica no navegador) + base fictícia `data/membros.js`.
Testes: Vitest cobrindo cada módulo + fixtures planilha A (.xlsx gerada em teste) e B (.csv) com colunas diferentes.

## Onda 2 — UI (só após Onda 1 verde)
- `index.html`: capa interativa (constelação de avatares que reage ao mouse, título, contadores, CTA "Conhecer o time", busca rápida).
- `membros.html`: barra de busca + filtro de área + índice A–Z, lista alfabética agrupada por letra, cards; perfil em diálogo com todos os campos, mailto, copiar email, WhatsApp, vCard; upload de planilha com relatório de colunas reconhecidas; deep link `#email`.
- Motion: entrada escalonada dos cards, abertura do diálogo, constelação (respeitando prefers-reduced-motion).
