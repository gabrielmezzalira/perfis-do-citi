# Perfis do CITi

Plataforma que transforma qualquer planilha de membros (.xlsx ou .csv) em perfis navegáveis. Feita para o desafio final do Treinamento CITi.

A planilha é lida **no navegador**: nenhum dado vai para servidor, e não há chamada a API de IA.

## O que tem

- **Capa interativa**: constelação de membros que reage ao mouse, busca rápida (nome, apelido, email, número), números da base, aniversariantes do mês.
- **Membros**: ordem alfabética com índice A–Z, busca, filtros combinados (área, curso, período, tempo de CITi), exportar CSV, imprimir/PDF.
- **Perfil**: foto (ou retrato fictício gerado no navegador), contatos (email abre o cliente de email, WhatsApp, salvar contato, QR code), projetos atuais e anteriores com datas, trajetória de cargos e cargo futuro.
- **Organograma em árvore**: presidência, diretoria por área, trilhas (Software, Dados, Produto, Comercial...), liderança, gerência, especialistas e time. Coluna "Gestor" coloca a pessoa abaixo de quem ela responde. Hover mostra os cargos por onde a pessoa passou; botão Hoje/2027.
- **Explorar**: "Quem sabe?" (habilidades), linha do tempo de entradas por semestre.
- **Jogo "Adivinhe quem é"** para decorar nomes e rostos.
- **Aniversário**: chapéu de festa e confete no dia.

## Colunas reconhecidas

Os nomes das colunas podem variar (ex.: "Função" vira Cargo, "Setor" vira Área, "WhatsApp" vira Número). Baixe a planilha modelo no botão "Trocar planilha" da página Membros.

| Campo | Exemplos de cabeçalho |
|---|---|
| Nome completo | Nome, Membro, Integrante |
| Apelido | Como prefere ser chamado |
| E-mail | Email institucional |
| Número | Telefone, Celular, WhatsApp |
| Cargo / Área | Função, Setor, Núcleo |
| Gestor | Responde a, Gestor direto |
| Cargos anteriores | `Analista (2025.1 - 2025.2); Trainee (2024.2)` |
| Cargo 2027 | Cargo em 2028, Próximo cargo |
| Projetos atuais / anteriores | `Portal X · Dev (03/2025 - atual)` |
| Curso, Período, Entrada, Aniversário, LinkedIn, GitHub, Habilidades, Sobre, Foto | |

## Rodar

```bash
npm install
npm run dev     # desenvolvimento
npm test        # testes (Vitest)
npm run build   # gera dist/ para publicar
```

## Dados

O site carrega sozinho a planilha padrão `public/dados/membros.xlsx` (dados do CITi, publicados com autorização). Para atualizar, substitua esse arquivo. Quem quiser ver outra planilha pode carregá-la no botão "Trocar planilha": ela fica só no navegador de quem enviou. Sem a planilha padrão, o site usa uma base fictícia de demonstração. Outras `.xlsx` continuam bloqueadas no `.gitignore`.
