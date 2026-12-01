// Utilidades de texto usadas por toda a plataforma.

export const norm = s =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9@._+-]+/g, ' ')
    .trim();

// Versão sem pontuação, para comparar nomes de coluna ("E-mail" == "email").
export const normCol = s => norm(s).replace(/[@._+-]+/g, ' ').replace(/\s+/g, ' ').trim();

const MINUSCULAS = ['da', 'de', 'do', 'das', 'dos', 'e'];

// Corrige nomes digitados TODO EM CAIXA ALTA ou todo minúsculo.
export function arrumaNome(s) {
  s = String(s ?? '').trim().replace(/\s+/g, ' ');
  if (s && (s === s.toUpperCase() || s === s.toLowerCase())) {
    s = s
      .toLowerCase()
      .split(' ')
      .map((w, i) => (i > 0 && MINUSCULAS.includes(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
      .join(' ');
  }
  return s;
}

// Só corrige áreas escritas TODO EM CAIXA ALTA ou todo minúsculo; "Gente e Gestão" fica como está.
export const arrumaArea = s => {
  s = String(s ?? '').trim().replace(/\s+/g, ' ');
  if (!s || (s !== s.toUpperCase() && s !== s.toLowerCase())) return s;
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
};

// "Felipe de Souza Lima" -> "Felipe Souza" (pula preposições).
export function nomeCurto(nome) {
  const w = String(nome ?? '').trim().split(/\s+/);
  const seg = w.slice(1).find(x => !MINUSCULAS.includes(x.toLowerCase()));
  return seg ? `${w[0]} ${seg}` : w[0] || '';
}

export function iniciais(nome) {
  const w = String(nome ?? '').split(' ').filter(x => x && !MINUSCULAS.includes(x.toLowerCase()));
  if (!w.length) return '?';
  return (w[0][0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase();
}

export const soDigitos = s => String(s ?? '').replace(/\D+/g, '');

// (81) 99876-5432. Se não reconhecer o formato, devolve o texto original.
export function formatarTelefone(s) {
  let d = soDigitos(s);
  if (d.startsWith('55') && d.length >= 12) d = d.slice(2);
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return String(s ?? '').trim();
}

export const emailValido = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s ?? '').trim());

// Primeira letra para agrupar a lista (Á -> A, números -> #).
export function letraDe(nome) {
  const c = norm(nome).charAt(0).toUpperCase();
  return /[A-Z]/.test(c) ? c : '#';
}
