import { BASE_FICTICIA } from './data.js';
import { linhasParaPessoas, lerCSV, lerXLSX } from './parse.js';
import { garantirAniversariante } from './birthday.js';

// A planilha enviada fica só neste navegador (localStorage). Nada vai para servidor.
export const CHAVE = 'citi-perfis:planilha';

function storage() {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

export function salvarLinhas(linhas, nomeArquivo) {
  try { storage()?.setItem(CHAVE, JSON.stringify({ linhas, nomeArquivo, em: Date.now() })); } catch { /* sem espaço ou bloqueado */ }
}

export function limpar() {
  try { storage()?.removeItem(CHAVE); } catch { /* ignore */ }
}

function lerSalvo() {
  try {
    const salvo = JSON.parse(storage()?.getItem(CHAVE) || 'null');
    if (salvo?.linhas) return { ...linhasParaPessoas(salvo.linhas), origem: 'planilha', nomeArquivo: salvo.nomeArquivo };
  } catch { limpar(); }
  return null;
}

const ficticia = () => ({ ...linhasParaPessoas(BASE_FICTICIA), origem: 'exemplo', nomeArquivo: 'base fictícia' });

// Versão síncrona (testes e fallback): planilha enviada ou base fictícia.
export function carregarBase() {
  return lerSalvo() ?? ficticia();
}

// Planilha padrão do projeto: public/dados/membros.xlsx (ou .csv), carregada sozinha
// quando ninguém enviou outra planilha neste navegador.
const PADRAO = ['dados/membros.xlsx', 'dados/membros.csv'];
let cachePadrao;
async function lerPadrao() {
  for (const caminho of PADRAO) {
    try {
      const r = await fetch(new URL(caminho, document.baseURI), { cache: 'no-cache' });
      if (!r.ok || /text\/html/.test(r.headers.get('content-type') || '')) continue;
      const linhas = caminho.endsWith('.csv') ? lerCSV(await r.text()) : await lerXLSX(await r.arrayBuffer());
      return { ...linhasParaPessoas(linhas), origem: 'padrao', nomeArquivo: caminho.split('/').pop() };
    } catch { /* sem arquivo ou inválido: tenta o próximo */ }
  }
  return null;
}

// Ordem: planilha enviada neste navegador > planilha padrão do projeto > base fictícia.
export async function iniciarBase() {
  let base = lerSalvo();
  if (!base) { cachePadrao ??= lerPadrao(); base = (await cachePadrao) ?? ficticia(); }
  return { ...base, pessoas: garantirAniversariante(base.pessoas) };
}
