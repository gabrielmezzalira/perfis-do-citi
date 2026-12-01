import { parseData, hojeMes, mesesEntre } from './dates.js';
import { norm } from './normalize.js';

// Separa "A (01/2024 - 03/2024), B; C | D" sem quebrar o que está dentro de parênteses.
export function dividirItens(s) {
  const itens = [];
  let atual = '', prof = 0;
  for (const ch of String(s ?? '')) {
    if (ch === '(') prof++;
    if (ch === ')') prof = Math.max(0, prof - 1);
    if (prof === 0 && /[;,|\n]/.test(ch)) { itens.push(atual); atual = ''; }
    else atual += ch;
  }
  itens.push(atual);
  return itens.map(x => x.trim()).filter(Boolean);
}

const ABERTO = /^(atual|atualmente|hoje|presente|agora|em andamento|o momento|-)?$/;

// "Portal Usina · Gerente (03/2025 - atual)" -> {nome, papel, inicio, fim, atual}
export function parseProjeto(texto, { atualPadrao = true } = {}) {
  const m = String(texto).trim().match(/^(.*?)\s*(?:\(([^)]*)\))?\s*$/);
  let [nome, papel = ''] = m[1].split(/\s+[·/]\s+/);
  nome = nome.trim();
  let inicio = null, fim = null, atual = atualPadrao;
  if (m[2] != null) {
    const partes = m[2].split(/\s+(?:-|–|—|a|até|ate)\s+|\s*[–—]\s*/i);
    inicio = parseData(partes[0]);
    const fimTxt = partes.length > 1 ? partes[1] : '';
    if (partes.length === 1) atual = atualPadrao;
    else if (ABERTO.test(norm(fimTxt))) atual = true;
    else { fim = parseData(fimTxt); atual = false; }
  }
  return { nome, papel: papel.trim(), inicio, fim, atual, texto: (m[2] ?? '').trim() };
}

// Junta as colunas "Projetos atuais" e "Projetos anteriores" e classifica pelas datas.
export function separarProjetos(p, hoje = new Date()) {
  const agora = hojeMes(hoje);
  const daColunaAtual = dividirItens(p.projetos).map(t => {
    const x = parseProjeto(t, { atualPadrao: true });
    // Na coluna de atuais, fim no futuro ainda conta como atual.
    if (!x.atual && x.fim && mesesEntre(agora, x.fim) >= 0) x.atual = true;
    return x;
  });
  const daColunaAnterior = dividirItens(p.historico).map(t => ({ ...parseProjeto(t, { atualPadrao: false }), atual: false }));
  const todos = [...daColunaAtual, ...daColunaAnterior].filter(x => x.nome);
  for (const x of todos) {
    const ini = x.inicio, fim = x.atual ? agora : x.fim;
    x.meses = ini && fim ? Math.max(0, mesesEntre(ini, fim)) : null;
  }
  const chave = d => (d ? d.ano * 12 + d.mes : -Infinity);
  const atuais = todos.filter(x => x.atual).sort((a, b) => chave(b.inicio) - chave(a.inicio));
  const anteriores = todos.filter(x => !x.atual).sort((a, b) => chave(b.fim ?? b.inicio) - chave(a.fim ?? a.inicio));
  return { atuais, anteriores };
}

export function projetoParaTexto(x) {
  const fmt = d => (d ? `${String(d.mes).padStart(2, '0')}/${d.ano}` : '');
  const nome = x.papel ? `${x.nome} · ${x.papel}` : x.nome;
  if (!x.inicio) return nome;
  return `${nome} (${fmt(x.inicio)} - ${x.atual ? 'atual' : fmt(x.fim)})`;
}
