import { CAMPOS, mapearColunas, anoDoCabecalho } from './columns.js';
import { arrumaNome, arrumaArea, formatarTelefone, norm } from './normalize.js';

// CSV: descobre o separador (; , ou tab) e respeita aspas.
export function lerCSV(txt) {
  txt = String(txt).replace(/^﻿/, '');
  const prim = txt.split(/\r?\n/).find(l => l.trim()) || '';
  const sep = [';', ',', '\t'].map(s => [s, prim.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const linhas = [];
  let lin = [], cel = '', aspas = false;
  for (let i = 0; i < txt.length; i++) {
    const ch = txt[i];
    if (aspas) {
      if (ch === '"' && txt[i + 1] === '"') { cel += '"'; i++; }
      else if (ch === '"') aspas = false;
      else cel += ch;
    } else if (ch === '"') aspas = true;
    else if (ch === sep) { lin.push(cel); cel = ''; }
    else if (ch === '\n') { lin.push(cel.replace(/\r$/, '')); linhas.push(lin); lin = []; cel = ''; }
    else cel += ch;
  }
  if (cel || lin.length) { lin.push(cel.replace(/\r$/, '')); linhas.push(lin); }
  return linhas;
}

// Excel: lê a primeira aba como matriz de textos.
export async function lerXLSX(buffer) {
  const XLSX = await import('xlsx');
  const wb = XLSX.read(buffer, { type: 'array', cellDates: true });
  const ws = wb.Sheets[wb.SheetNames[0]];
  return XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '', dateNF: 'dd/mm/yyyy' });
}

export async function lerArquivo(file) {
  if (/\.csv$/i.test(file.name)) return lerCSV(await file.text());
  if (/\.xlsx?$/i.test(file.name)) return lerXLSX(await file.arrayBuffer());
  throw new Error('Formato não suportado. Envie um arquivo .xlsx, .xls ou .csv.');
}

export class ErroPlanilha extends Error {}

// Converte linhas cruas em pessoas + relatório de quais colunas viraram quais campos.
export function linhasParaPessoas(linhas) {
  linhas = (linhas || []).filter(l => l.some(c => String(c ?? '').trim()));
  if (linhas.length < 2) throw new ErroPlanilha('A planilha está vazia ou só tem cabeçalho.');
  const cab = linhas[0].map(c => String(c ?? '').trim());
  const { mapa, outras } = mapearColunas(cab);
  if (!('nome' in mapa)) throw new ErroPlanilha('Não achei a coluna de nome. Renomeie a coluna para "Nome" e tente de novo.');

  const anoFuturo = 'cargoFuturo' in mapa ? anoDoCabecalho(cab[mapa.cargoFuturo]) : '';
  const pessoas = linhas.slice(1).map(l => {
    const p = {};
    for (const f of CAMPOS) p[f.k] = f.k in mapa ? String(l[mapa[f.k]] ?? '').trim() : '';
    p.nome = arrumaNome(p.nome);
    p.area = arrumaArea(p.area);
    p.email = p.email.toLowerCase();
    if (p.telefone) p.telefone = formatarTelefone(p.telefone);
    p.cargoFuturoAno = p.cargoFuturo ? anoFuturo : '';
    p.extras = outras.map(i => [cab[i], String(l[i] ?? '').trim()]).filter(([, v]) => v);
    return p;
  }).filter(p => p.nome);

  // id estável para deep link: email, ou o nome normalizado.
  const vistos = new Set();
  for (const p of pessoas) {
    let id = (p.email || norm(p.nome).replace(/\s+/g, '-')) || 'pessoa';
    while (vistos.has(id)) id += '-2';
    vistos.add(id);
    p.id = id;
  }

  const relatorio = cab
    .map((c, i) => ({ coluna: c, campo: CAMPOS.find(f => mapa[f.k] === i)?.rot ?? null }))
    .filter(r => r.coluna);
  return { pessoas, relatorio };
}
