import { dividirItens, parseProjeto } from './projects.js';

// Trajetória de cargos: anteriores (com período), atual e futuro.
// "Analista de Dados (2025.1 - 2025.2); Trainee (2024.2)"
export function trajetoria(p) {
  const anteriores = dividirItens(p.cargosAnteriores)
    .map(t => parseProjeto(t, { atualPadrao: false }))
    .map(x => ({ cargo: x.papel ? `${x.nome} · ${x.papel}` : x.nome, inicio: x.inicio, fim: x.fim, texto: x.texto }))
    .filter(x => x.cargo)
    .sort((a, b) => chave(b.fim ?? b.inicio) - chave(a.fim ?? a.inicio));
  const futuro = String(p.cargoFuturo ?? '').trim();
  return {
    anteriores,
    atual: p.cargo || '',
    futuro: futuro ? { cargo: futuro, ano: p.cargoFuturoAno || '' } : null,
  };
}
const chave = d => (d ? d.ano * 12 + d.mes : -Infinity);

// Mostra o período como foi escrito na planilha: "2025.1 - 2025.2" -> "2025.1 a 2025.2".
export const periodoCargo = x => String(x.texto ?? '').replace(/\s*(?:-|–|—|até|ate)\s*/gi, ' a ').replace(/\s+a\s+a\s+/g, ' a ').trim();

// Organograma "no futuro": usa o cargo previsto quando existir.
export const comCargoFuturo = pessoas =>
  pessoas.map(p => (p.cargoFuturo ? { ...p, cargo: p.cargoFuturo, mudouCargo: p.cargo !== p.cargoFuturo, cargoHoje: p.cargo } : p));

export const anoFuturoDe = pessoas => pessoas.find(p => p.cargoFuturoAno)?.cargoFuturoAno || (pessoas.some(p => p.cargoFuturo) ? 'futuro' : '');
