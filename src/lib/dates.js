const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

// Aceita 21/08/2023, 08/2023, 2023, 2023.2, 2023-08-21, "ago 2023", "agosto/2023".
// Devolve {ano, mes} (mes 1..12) ou null.
export function parseData(s) {
  // Sem acento e minúsculo, mas mantendo / . - (norm() os removeria).
  const t = String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
  if (!t) return null;
  let m;
  if ((m = t.match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?/))) return ok(+m[1], +m[2]);
  if ((m = t.match(/^\d{1,2}\/(\d{1,2})\/(\d{2,4})$/))) return ok(ano4(m[2]), +m[1]);
  if ((m = t.match(/^(\d{1,2})\/(\d{4})$/))) return ok(+m[2], +m[1]);
  if ((m = t.match(/^(\d{4})\.([12])$/))) return ok(+m[1], m[2] === '1' ? 1 : 7);
  if ((m = t.match(/^([a-z]{3})[a-z]*[ /.-]*(?:de )?(\d{4})$/))) {
    const i = MESES.indexOf(m[1]);
    if (i >= 0) return ok(+m[2], i + 1);
  }
  if ((m = t.match(/^(\d{4})$/))) return ok(+m[1], 1);
  return null;
}
const ano4 = a => (a.length === 2 ? 2000 + +a : +a);
const ok = (ano, mes) => (mes >= 1 && mes <= 12 && ano > 1900 ? { ano, mes } : null);

export const hojeMes = (hoje = new Date()) => ({ ano: hoje.getFullYear(), mes: hoje.getMonth() + 1 });
export const mesesEntre = (a, b) => (b.ano - a.ano) * 12 + (b.mes - a.mes);
export const formatarMes = d => (d ? `${MESES[d.mes - 1]} ${d.ano}` : '');

export function duracao(meses) {
  if (meses < 1) return 'menos de 1 mês';
  const a = Math.floor(meses / 12), m = meses % 12;
  const pa = a ? `${a} ${a === 1 ? 'ano' : 'anos'}` : '';
  const pm = m ? `${m} ${m === 1 ? 'mês' : 'meses'}` : '';
  return [pa, pm].filter(Boolean).join(' e ');
}

export function semestreDe(s) {
  const d = parseData(s);
  return d ? `${d.ano}.${d.mes <= 6 ? 1 : 2}` : null;
}

// Meses desde a entrada no CITi, ou null se não souber.
export function tempoDeCasa(p, hoje = new Date()) {
  const d = parseData(p.entrada);
  return d ? Math.max(0, mesesEntre(d, hojeMes(hoje))) : null;
}
