import { norm, soDigitos, letraDe } from './normalize.js';
import { tempoDeCasa } from './dates.js';

export const ordenarAlfabetico = pessoas =>
  [...pessoas].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' }));

const CAMPOS_BUSCA = ['nome', 'apelido', 'email', 'cargo', 'area', 'curso', 'habilidades', 'projetos', 'historico'];

// Busca por qualquer pedaço de nome, apelido, email, cargo, curso, habilidade ou número.
// Todos os termos precisam aparecer (ex.: "ana design").
export function buscar(pessoas, consulta) {
  const q = norm(consulta);
  if (!q) return pessoas;
  const termos = q.split(' ');
  const qDig = soDigitos(consulta);
  return pessoas.filter(p => {
    const alvo = norm(CAMPOS_BUSCA.map(k => p[k]).join(' '));
    if (termos.every(t => alvo.includes(t))) return true;
    return qDig.length >= 4 && soDigitos(p.telefone).includes(qDig);
  });
}

export const filtrarArea = (pessoas, area) => (area ? pessoas.filter(p => p.area === area) : pessoas);

// Correspondência exata de email: usada para abrir o perfil direto.
export function acharPorEmail(pessoas, email) {
  const e = String(email ?? '').trim().toLowerCase();
  return e ? pessoas.find(p => p.email === e) ?? null : null;
}

export const areasDe = pessoas =>
  [...new Set(pessoas.map(p => p.area).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));

// [[letra, pessoas[]], ...] já em ordem alfabética.
export function agruparPorLetra(pessoas) {
  const grupos = new Map();
  for (const p of ordenarAlfabetico(pessoas)) {
    const l = letraDe(p.nome);
    if (!grupos.has(l)) grupos.set(l, []);
    grupos.get(l).push(p);
  }
  return [...grupos];
}

// Faixas de tempo de CITi para o filtro combinado.
export const FAIXAS_TEMPO = [
  { k: 'novato', rot: 'Menos de 6 meses', min: 0, max: 5 },
  { k: 'meio', rot: '6 meses a 1 ano', min: 6, max: 11 },
  { k: 'um', rot: '1 a 2 anos', min: 12, max: 23 },
  { k: 'veterano', rot: 'Veteranos (2 anos ou mais)', min: 24, max: Infinity },
];

export const cursosDe = pessoas => [...new Set(pessoas.map(p => p.curso).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));

const numPeriodo = s => parseInt(String(s ?? '').replace(/\D+/g, ''), 10);
export const periodosDe = pessoas =>
  [...new Set(pessoas.map(p => numPeriodo(p.periodo)).filter(n => n > 0))].sort((a, b) => a - b);

// Filtros combinados: {area, curso, periodo (número), tempo (chave de FAIXAS_TEMPO)}
export function filtrar(pessoas, { area = '', curso = '', periodo = '', tempo = '' } = {}, hoje = new Date()) {
  const faixa = FAIXAS_TEMPO.find(f => f.k === tempo);
  return pessoas.filter(p =>
    (!area || p.area === area) &&
    (!curso || p.curso === curso) &&
    (!periodo || numPeriodo(p.periodo) === +periodo) &&
    (!faixa || ((m => m != null && m >= faixa.min && m <= faixa.max)(tempoDeCasa(p, hoje)))));
}
