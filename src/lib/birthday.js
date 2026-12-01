// Aniversário: aceita 12/04, 12/04/2003 ou 2003-04-12.
export function diaMes(s) {
  const t = String(s ?? '').trim();
  let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return valida(+m[3], +m[2]);
  m = t.match(/^(\d{1,2})[/.-](\d{1,2})(?:[/.-]\d{2,4})?$/);
  return m ? valida(+m[1], +m[2]) : null;
}
const valida = (dia, mes) => (dia >= 1 && dia <= 31 && mes >= 1 && mes <= 12 ? { dia, mes } : null);

export function ehAniversario(p, hoje = new Date()) {
  const d = diaMes(p.aniversario);
  return !!d && d.dia === hoje.getDate() && d.mes === hoje.getMonth() + 1;
}

export const aniversariantesHoje = (pessoas, hoje = new Date()) => pessoas.filter(p => ehAniversario(p, hoje));

export const aniversariantesDoMes = (pessoas, hoje = new Date()) =>
  pessoas
    .map(p => [p, diaMes(p.aniversario)])
    .filter(([, d]) => d && d.mes === hoje.getMonth() + 1)
    .sort((a, b) => a[1].dia - b[1].dia);
