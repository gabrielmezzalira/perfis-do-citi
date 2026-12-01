// Foto fictícia: retrato ilustrado em SVG, gerado no navegador a partir do nome.
// Mesmo nome sempre gera o mesmo rosto; nenhum dado sai da máquina.

function hash(s) {
  let h = 2166136261;
  for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function gerador(seed) {
  let x = hash(seed) || 1;
  return n => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x % n; };
}

const PELES = ['#f6d3b3', '#eabf9a', '#d9a27a', '#c08356', '#9c6440', '#7a4a2e', '#5c3620'];
const CABELOS = ['#1b1512', '#2e2019', '#4a3020', '#6b4428', '#a8743f', '#d6b06a', '#8c8c8c', '#3a2a4a'];
const FUNDOS = ['#123122', '#163a29', '#0f2a1d', '#1a3326', '#142d20', '#1d3a2b'];
const ROUPAS = ['#3ee06f', '#2a9d52', '#c9f7d8', '#b197fc', '#f2c14e', '#7cc4ff', '#ff9a3c', '#f2f5f3'];

const CABELO_TRAS = [
  () => '',
  c => `<path d="M24 50c0-22 12-32 26-32s26 10 26 32v34H24z" fill="${c}"/>`,
  c => `<path d="M26 48c0-20 11-30 24-30s24 10 24 30v14c-6 4-8-8-8-8H34s-2 12-8 8z" fill="${c}"/>`,
  c => `<circle cx="50" cy="40" r="25" fill="${c}"/><circle cx="30" cy="52" r="10" fill="${c}"/><circle cx="70" cy="52" r="10" fill="${c}"/>`,
  c => `<circle cx="50" cy="14" r="9" fill="${c}"/>`,
];
const CABELO_FRENTE = [
  c => `<path d="M30 42c2-14 10-20 20-20s18 6 20 20c-8-6-20-8-40 0z" fill="${c}"/>`,
  c => `<path d="M30 44c0-16 9-22 20-22 12 0 20 7 20 20-10-2-22-8-26-14-2 8-8 13-14 16z" fill="${c}"/>`,
  c => `<path d="M29 46c-1-16 8-24 21-24s22 8 21 24c-4-8-10-12-21-12s-17 4-21 12z" fill="${c}"/>`,
  c => `<path d="M31 40c3-11 10-16 19-16s16 5 19 16c-6-3-12-4-19-4s-13 1-19 4z" fill="${c}"/>`,
  () => '',
];

export function avatarSVG(seed) {
  const r = gerador(seed);
  const pele = PELES[r(PELES.length)];
  const cabelo = CABELOS[r(CABELOS.length)];
  const fundo = FUNDOS[r(FUNDOS.length)];
  const roupa = ROUPAS[r(ROUPAS.length)];
  const tras = CABELO_TRAS[r(CABELO_TRAS.length)](cabelo);
  const frenteIdx = r(CABELO_FRENTE.length);
  const frente = CABELO_FRENTE[frenteIdx](cabelo);
  const oculos = r(5) === 0;
  const sorriso = ['M44 58q6 5 12 0', 'M44 57q6 3 12 0', 'M45 58h10'][r(3)];
  const olhoY = 47;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-hidden="true">`
    + `<rect width="100" height="100" fill="${fundo}"/>`
    + `<circle cx="80" cy="18" r="22" fill="#3ee06f" opacity=".07"/>`
    + tras
    + `<path d="M18 100c2-18 15-26 32-26s30 8 32 26z" fill="${roupa}"/>`
    + `<path d="M43 64h14v12c-4 4-10 4-14 0z" fill="${pele}"/>`
    + `<ellipse cx="50" cy="46" rx="18" ry="21" fill="${pele}"/>`
    + `<circle cx="32" cy="48" r="4" fill="${pele}"/><circle cx="68" cy="48" r="4" fill="${pele}"/>`
    + frente
    + `<circle cx="43" cy="${olhoY}" r="2.2" fill="#1b1512"/><circle cx="57" cy="${olhoY}" r="2.2" fill="#1b1512"/>`
    + (oculos ? `<g fill="none" stroke="#04120a" stroke-width="1.6"><circle cx="43" cy="${olhoY}" r="5.5"/><circle cx="57" cy="${olhoY}" r="5.5"/><path d="M48.5 ${olhoY}h3"/></g>` : '')
    + `<path d="${sorriso}" fill="none" stroke="#5a2a1e" stroke-width="1.8" stroke-linecap="round"/>`
    + `</svg>`;
}

export const avatarURL = seed => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(avatarSVG(seed));
