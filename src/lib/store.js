import { BASE_FICTICIA } from './data.js';
import { linhasParaPessoas } from './parse.js';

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

// Devolve {pessoas, relatorio, origem, nomeArquivo}.
export function carregarBase() {
  try {
    const salvo = JSON.parse(storage()?.getItem(CHAVE) || 'null');
    if (salvo?.linhas) return { ...linhasParaPessoas(salvo.linhas), origem: 'planilha', nomeArquivo: salvo.nomeArquivo };
  } catch { limpar(); }
  return { ...linhasParaPessoas(BASE_FICTICIA), origem: 'exemplo', nomeArquivo: 'base fictícia' };
}
