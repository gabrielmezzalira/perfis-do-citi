import { CAMPOS } from './columns.js';

const cel = v => {
  const s = String(v ?? '');
  return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

// CSV no mesmo formato que a plataforma lê (serve de backup e para montar times).
export function paraCSV(pessoas) {
  const campos = CAMPOS.filter(f => f.k !== 'foto' || pessoas.some(p => p.foto));
  const ano = pessoas.find(p => p.cargoFuturoAno)?.cargoFuturoAno;
  const rot = f => (f.k === 'cargoFuturo' && ano ? `Cargo ${ano}` : f.rot);
  const linhas = [campos.map(rot), ...pessoas.map(p => campos.map(f => p[f.k]))];
  return '﻿' + linhas.map(l => l.map(cel).join(';')).join('\r\n') + '\r\n';
}
