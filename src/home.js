import { iniciarBase, CHAVE } from './lib/store.js';
import { buscar, ordenarAlfabetico, acharPorEmail, areasDe } from './lib/search.js';
import { norm } from './lib/normalize.js';
import { aniversariantesHoje, aniversariantesDoMes } from './lib/birthday.js';
import { h, avatar, abrirPerfil, ICONE_BUSCA } from './ui/profile.js';
import { confete } from './ui/confetti.js';

const $ = s => document.querySelector(s);
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const { pessoas, origem, nomeArquivo } = await iniciarBase();
const ordenadas = ordenarAlfabetico(pessoas);

$('#ico-busca').innerHTML = ICONE_BUSCA;

/* números */
const cursos = new Set(pessoas.map(p => norm(p.curso)).filter(Boolean));
const areas = areasDe(pessoas);
$('#n-membros').textContent = pessoas.length;
$('#n-areas').textContent = areas.length;
// Terceiro número: cursos, ou cargos quando a planilha não tem coluna de curso.
const cargos = new Set(pessoas.map(p => norm(p.cargo)).filter(Boolean));
const [rotTerceiro, valTerceiro] = cursos.size ? ['Cursos', cursos.size] : cargos.size ? ['Cargos', cargos.size] : ['Cursos', 0];
$('#n-cursos').previousElementSibling.textContent = rotTerceiro;
$('#n-cursos').textContent = valTerceiro;
$('#nucleo-num').textContent = pessoas.length;

// De onde vêm os números: planilha carregada ou base de demonstração.
$('#fonte').replaceChildren(...(origem !== 'exemplo'
  ? [h('span', { class: 'ponto ok' }), origem === 'padrao' ? 'Dados da planilha do CITi' : `Dados da planilha ${nomeArquivo}`]
  : [h('span', { class: 'ponto' }), 'Base fictícia de demonstração. ', h('a', { href: 'membros.html#planilha' }, 'Carregar a planilha do CITi')]));

// Planilha trocada em outra aba: atualiza a capa.
addEventListener('storage', e => { if (e.key === CHAVE || e.key === null) location.reload(); });

/* constelação: anéis concêntricos que giram devagar e se afastam do cursor */
const palco = $('#palco');
const nos = $('#nos');
const nucleo = $('.nucleo');
const ANEIS = [{ r: 0.24, cap: 6, v: 0.05 }, { r: 0.36, cap: 9, v: -0.035 }, { r: 0.47, cap: Infinity, v: 0.025 }];
const exibidas = ordenadas.slice(0, 32);
const itens = [];
{
  let i = 0;
  for (const [ai, anel] of ANEIS.entries()) {
    const resto = exibidas.length - i;
    if (resto <= 0) break;
    const n = Math.min(anel.cap, resto);
    for (let k = 0; k < n; k++, i++) {
      const p = exibidas[i];
      const el = h('button', { class: 'no', type: 'button', 'aria-label': `${p.nome}${p.cargo ? ', ' + p.cargo : ''}`, style: `--s:${[56, 50, 44][ai]}px` }, avatar(p));
      el.addEventListener('click', () => abrirPerfil(p));
      el.addEventListener('pointerenter', () => mostrar(p));
      el.addEventListener('focus', () => mostrar(p));
      el.addEventListener('pointerleave', limpar);
      el.addEventListener('blur', limpar);
      nos.append(el);
      itens.push({ el, anel, ang: (k / n) * Math.PI * 2 + ai * 0.4, dx: 0, dy: 0 });
    }
  }
}

function mostrar(p) {
  nucleo.classList.add('pessoa');
  $('#nucleo-num').textContent = p.apelido || p.nome.split(' ')[0];
  $('#nucleo-rot').textContent = p.cargo || p.area || '';
}
function limpar() {
  nucleo.classList.remove('pessoa');
  $('#nucleo-num').textContent = pessoas.length;
  $('#nucleo-rot').textContent = 'pessoas no CITi';
}

let mouse = null, pausado = false, ultimo = performance.now(), tamanho = palco.clientWidth;
new ResizeObserver(() => { tamanho = palco.clientWidth; if (reduz) quadro(ultimo); }).observe(palco);
palco.addEventListener('pointermove', e => { const r = palco.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
palco.addEventListener('pointerleave', () => { mouse = null; });
let rodando = false;
function iniciar() {
  if (rodando || reduz || pausado || document.hidden) return;
  rodando = true;
  ultimo = performance.now();
  requestAnimationFrame(quadro);
}
new IntersectionObserver(([e]) => { pausado = !e.isIntersecting; iniciar(); }).observe(palco);

function quadro(t) {
  const dt = Math.min(0.05, (t - ultimo) / 1000);
  ultimo = t;
  const c = tamanho / 2;
  for (const it of itens) {
    if (!reduz) it.ang += it.anel.v * dt;
    const bx = c + Math.cos(it.ang) * it.anel.r * tamanho;
    const by = c + Math.sin(it.ang) * it.anel.r * tamanho;
    // repulsão do cursor, suavizada para não tremer
    let tx = 0, ty = 0;
    if (mouse) {
      const ddx = bx - mouse.x, ddy = by - mouse.y, d = Math.hypot(ddx, ddy), raio = tamanho * 0.18;
      if (d < raio && d > 0.01) { const f = (1 - d / raio) ** 2 * tamanho * 0.07; tx = (ddx / d) * f; ty = (ddy / d) * f; }
    }
    it.dx += (tx - it.dx) * 0.12;
    it.dy += (ty - it.dy) * 0.12;
    it.el.style.transform = `translate3d(${bx + it.dx}px, ${by + it.dy}px, 0)`;
  }
  if (rodando && !pausado && !document.hidden) requestAnimationFrame(quadro);
  else rodando = false;
}
document.addEventListener('visibilitychange', iniciar);
quadro(performance.now());
iniciar();

/* busca rápida com sugestões (combobox) */
const q = $('#q');
const lista = $('#sugestoes');
let resultados = [], ativo = -1;

function render() {
  const termo = q.value.trim();
  if (!termo) { fecharLista(); return; }
  resultados = ordenarAlfabetico(buscar(pessoas, termo)).slice(0, 6);
  ativo = resultados.length ? 0 : -1;
  lista.replaceChildren(...(resultados.length
    ? resultados.map((p, i) => {
        const li = h('li', { role: 'option', id: `sug-${i}`, 'aria-selected': String(i === ativo) },
          avatar(p), h('span', {}, h('b', {}, p.nome, p.apelido ? ` · ${p.apelido}` : ''), h('small', {}, p.email || p.cargo || '')));
        li.addEventListener('mousedown', e => { e.preventDefault(); escolher(p); });
        return li;
      })
    : [h('li', { class: 'vazio', role: 'option', 'aria-disabled': 'true' }, 'Ninguém com esse nome, apelido ou email.')]));
  lista.hidden = false;
  q.setAttribute('aria-expanded', 'true');
  q.setAttribute('aria-activedescendant', ativo >= 0 ? `sug-${ativo}` : '');
}
function marcar(i) {
  ativo = i;
  [...lista.children].forEach((li, j) => li.setAttribute('aria-selected', String(j === i)));
  q.setAttribute('aria-activedescendant', `sug-${i}`);
}
function fecharLista() { lista.hidden = true; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); }
function escolher(p) { fecharLista(); abrirPerfil(p, { aoFechar: () => q.focus() }); }

q.addEventListener('input', render);
q.addEventListener('blur', () => setTimeout(fecharLista, 100));
q.addEventListener('focus', () => q.value.trim() && render());
q.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' && resultados.length) { e.preventDefault(); marcar((ativo + 1) % resultados.length); }
  else if (e.key === 'ArrowUp' && resultados.length) { e.preventDefault(); marcar((ativo - 1 + resultados.length) % resultados.length); }
  else if (e.key === 'Escape') fecharLista();
  else if (e.key === 'Enter') {
    e.preventDefault();
    const exato = acharPorEmail(pessoas, q.value);
    if (exato) escolher(exato);
    else if (resultados[ativo]) escolher(resultados[ativo]);
    else if (q.value.trim()) location.href = `membros.html?q=${encodeURIComponent(q.value.trim())}`;
  }
});
addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement !== q && !document.querySelector('dialog[open]')) { e.preventDefault(); q.focus(); }
});

/* barras por área */
const barras = $('#barras');
const contagem = areas.map(a => [a, pessoas.filter(p => p.area === a).length]).sort((a, b) => b[1] - a[1]);
const max = Math.max(1, ...contagem.map(c => c[1]));
barras.classList.add('antes');
barras.replaceChildren(...contagem.map(([a, n]) => h('li', {},
  h('a', { href: `membros.html?area=${encodeURIComponent(a)}` },
    h('span', { class: 'nome-area' }, a),
    h('span', { class: 'trilho' }, h('span', { class: 'cheio', style: `--p:${n / max}` })),
    h('span', { class: 'qtd' }, `${n} de ${pessoas.length}`)))));
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { barras.classList.remove('antes'); o.disconnect(); } }, { threshold: 0.3 }).observe(barras);

/* aniversariantes do mês */
const hoje = new Date();
$('#mes').textContent = hoje.toLocaleDateString('pt-BR', { month: 'long' });
const niver = aniversariantesDoMes(pessoas, hoje);
$('#niver').replaceChildren(...(niver.length
  ? niver.map(([p, { dia }]) => h('li', {}, h('button', { type: 'button', class: dia === hoje.getDate() ? 'hoje' : null, onclick: () => abrirPerfil(p) },
      avatar(p), h('span', {}, h('b', {}, p.apelido || p.nome.split(' ')[0]), h('small', {}, dia === hoje.getDate() ? 'É hoje!' : (p.area || p.cargo || ''))),
      h('span', { class: 'dia' }, String(dia).padStart(2, '0')))))
  : [h('li', { class: 'vazio' }, pessoas.some(p => p.aniversario)
      ? 'Ninguém faz aniversário este mês.'
      : 'A planilha não tem coluna de aniversário. Adicione "Aniversário" (dd/mm) para ver quem comemora.')]));

/* aniversário hoje: faixa + confete (uma vez por dia neste navegador) */
const hojeNiver = aniversariantesHoje(pessoas, hoje);
if (hojeNiver.length) {
  const nomes = hojeNiver.map(p => p.apelido || p.nome.split(' ')[0]);
  const texto = nomes.length === 1 ? `Hoje é aniversário de ${nomes[0]}` : `Hoje é aniversário de ${nomes.slice(0, -1).join(', ')} e ${nomes.at(-1)}`;
  const faixa = $('#festa-hoje');
  faixa.replaceChildren(
    h('span', { class: 'festa-avas' }, hojeNiver.slice(0, 3).map(p => avatar(p))),
    h('span', {}, h('b', {}, texto), h('small', {}, hojeNiver.every(p => p.aniversarioExemplo) ? 'Aniversário de exemplo · clique para ver o perfil' : 'Clique para ver o perfil e mandar os parabéns')));
  faixa.setAttribute('role', 'button');
  faixa.tabIndex = 0;
  const abrir = () => abrirPerfil(hojeNiver[0]);
  faixa.addEventListener('click', abrir);
  faixa.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } });
  faixa.hidden = false;
  const chave = `citi-perfis:confete:${hoje.toDateString()}`;
  let jaFoi = false;
  try { jaFoi = localStorage.getItem(chave) === '1'; localStorage.setItem(chave, '1'); } catch { /* sem storage */ }
  if (!jaFoi) setTimeout(() => confete({ x: 0.3, y: 0.2 }), 500);
}
