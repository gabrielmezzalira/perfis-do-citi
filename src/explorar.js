import { iniciarBase } from './lib/store.js';
import { indiceHabilidades, quemSabe, organograma, porSemestre, NIVEIS, rotulosCurtos } from './lib/explore.js';
import { comCargoFuturo, anoFuturoDe } from './lib/cargos.js';
import { comTrajetoria } from './ui/hovercard.js';
import { separarProjetos } from './lib/projects.js';
import { norm, nomeCurto } from './lib/normalize.js';
import { h, avatar, abrirPerfil, ICONE_BUSCA } from './ui/profile.js';

const $ = s => document.querySelector(s);
const { pessoas, origem, nomeArquivo } = await iniciarBase();
const params = new URLSearchParams(location.search);
$('#ico-busca').innerHTML = ICONE_BUSCA;
$('#origem').textContent = `${pessoas.length} pessoas ${origem === 'planilha' ? `da planilha ${nomeArquivo}` : origem === 'padrao' ? 'da planilha do CITi' : 'da base fictícia de demonstração'}`;

/* abas com hash (#quem-sabe, #organograma, #linha-do-tempo) */
const abas = [...document.querySelectorAll('[role=tab]')];
function ativar(id, foco) {
  if (!abas.some(a => a.dataset.aba === id)) id = 'quem-sabe';
  for (const a of abas) {
    const on = a.dataset.aba === id;
    a.setAttribute('aria-selected', String(on));
    a.tabIndex = on ? 0 : -1;
    document.getElementById(a.dataset.aba).hidden = !on;
    if (on && foco) a.focus();
  }
  if (location.hash !== `#${id}`) history.replaceState(null, '', `${location.pathname}${location.search}#${id}`);
}
abas.forEach((a, i) => {
  a.addEventListener('click', () => ativar(a.dataset.aba));
  a.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) ativar(abas[(i + d + abas.length) % abas.length].dataset.aba, true);
  });
});
addEventListener('hashchange', () => ativar(location.hash.slice(1)));
ativar(location.hash.slice(1));

const miniPessoa = (p, extra) => h('li', {}, h('button', { class: 'mini', type: 'button', onclick: () => abrirPerfil(p) },
  avatar(p), h('span', {}, h('b', {}, p.nome), h('small', {}, extra ?? [p.cargo, p.area].filter(Boolean).join(' · ')))));

/* Quem sabe? */
const indice = indiceHabilidades(pessoas);
const maxN = Math.max(1, ...indice.map(i => i.pessoas.length));
let escolhida = indice.find(i => i.chave === norm(params.get('habilidade')))?.chave ?? indice[0]?.chave;

function desenharNuvem() {
  const f = norm($('#filtro-hab').value);
  const vis = indice.filter(i => !f || i.chave.includes(f));
  $('#nuvem').replaceChildren(...(vis.length
    ? vis.map(i => h('button', {
        type: 'button', class: 'hab', 'aria-pressed': String(i.chave === escolhida),
        style: `--peso:${(i.pessoas.length / maxN).toFixed(2)}`,
        onclick: () => { escolhida = i.chave; desenharNuvem(); desenharQuem(); },
      }, i.nome, h('span', { class: 'n' }, String(i.pessoas.length))))
    : [h('p', { class: 'vazio-txt' }, 'Nenhuma habilidade com esse nome.')]));
}
function desenharQuem() {
  const item = indice.find(i => i.chave === escolhida);
  const alvo = $('#qs-resultado');
  if (!item) { alvo.replaceChildren(h('p', { class: 'vazio-txt' }, 'A planilha não tem coluna de habilidades.')); return; }
  const ps = quemSabe(pessoas, item.chave);
  alvo.replaceChildren(
    h('div', { class: 'qs-titulo' }, h('span', { class: 'num' }, String(ps.length)), h('span', {}, ps.length === 1 ? 'pessoa sabe' : 'pessoas sabem', h('b', {}, item.nome))),
    h('ul', { class: 'lista-mini' }, ps.map(p => miniPessoa(p))));
}
$('#filtro-hab').addEventListener('input', desenharNuvem);
desenharNuvem();
desenharQuem();

/* Organograma: níveis por cargo, trilhas por área, hover mostra a trajetória */
const anoFuturo = anoFuturoDe(pessoas);
let visao = params.get('visao') === 'futuro' && anoFuturo ? 'futuro' : 'hoje';
const original = new Map(pessoas.map(p => [p.id, p]));

// No organograma só aparece o apelido; cargo e nome completo ficam no hover e no leitor de tela.
const rotulo = rotulosCurtos(pessoas);
const no = (p, cls = '') => {
  const real = original.get(p.id) || p;
  return comTrajetoria(h('button', {
    type: 'button', class: `no-org ${cls}${p.mudouCargo ? ' mudou' : ''}`, onclick: () => abrirPerfil(real),
    'aria-label': `${p.nome}, ${p.cargo || 'cargo não informado'}${p.mudouCargo ? `, hoje ${p.cargoHoje}` : ''}`,
  }, avatar(p), h('b', {}, rotulo.get(p.id) || nomeCurto(p.nome))), real);
};

function desenharOrg() {
  const base = visao === 'futuro' ? comCargoFuturo(pessoas) : pessoas;
  const org = organograma(base);
  const mudam = base.filter(p => p.mudouCargo).length;
  $('#org-visao').replaceChildren(...(anoFuturo
    ? [h('div', { class: 'seletor', role: 'group', 'aria-label': 'Ver organograma de' },
        ...[['hoje', 'Hoje'], ['futuro', anoFuturo === 'futuro' ? 'Futuro' : anoFuturo]].map(([v, t]) => h('button', {
          type: 'button', 'aria-pressed': String(visao === v),
          onclick: () => { visao = v; const u = new URL(location.href); v === 'futuro' ? u.searchParams.set('visao', 'futuro') : u.searchParams.delete('visao'); history.replaceState(null, '', u); desenharOrg(); },
        }, t))),
      h('p', { class: 'org-legenda' }, visao === 'futuro'
        ? `${mudam} ${mudam === 1 ? 'pessoa muda' : 'pessoas mudam'} de cargo em ${anoFuturo}. Quem não tem cargo previsto aparece com o cargo atual.`
        : 'Passe o mouse sobre alguém para ver os cargos por onde já passou.')]
    : [h('p', { class: 'org-legenda' }, 'Passe o mouse sobre alguém para ver os cargos por onde já passou. Adicione as colunas "Cargos anteriores" e "Cargo 2027" na planilha para ver a trajetória e o organograma do próximo ano.')]));

  $('#org').replaceChildren(arvore(org));
  ajustarZoom(true);
}

// Árvore: CITi/presidência -> áreas (diretoria) -> trilhas -> gerência -> liderança -> especialistas -> time.
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const ramo = (conteudo, filhos) => h('li', {}, conteudo, filhos?.length ? h('ul', {}, filhos) : null);

function grupo(n, ps) {
  return h('div', { class: `t-grupo n${n}` + (ps.length > 8 ? ' duas' : '') },
    h('span', { class: 'rot' }, NIVEIS[n], h('em', {}, String(ps.length))),
    h('div', { class: 't-nos' }, ps.map(p => no(p))));
}

// Equipes da coluna "Gestor": ramo "Equipe de X" abaixo da caixa onde X está.
let equipes = new Map();
function ramosDeEquipe(ps, vistos = new Set()) {
  return ps.filter(p => equipes.has(p.id) && !vistos.has(p.id)).map(p => {
    vistos.add(p.id);
    const time = equipes.get(p.id);
    return ramo(h('div', { class: 't-grupo equipe' + (time.length > 8 ? ' duas' : '') },
      h('span', { class: 'rot' }, `Equipe de ${rotulo.get(p.id) || nomeCurto(p.nome)}`, h('em', {}, String(time.length))),
      h('div', { class: 't-nos' }, time.map(x => no(x)))), ramosDeEquipe(time, vistos));
  });
}

// Níveis em cadeia: cada nível é filho único do anterior (mais as equipes de quem está no nível).
function cadeia(niveis) {
  if (!niveis.length) return [];
  const [[n, ps], ...resto] = niveis;
  return [ramo(grupo(n, ps), [...cadeia(resto), ...ramosDeEquipe(ps)])];
}

function arvore(org) {
  equipes = org.equipes;
  const areas = org.areas.map(a => {
    const cab = h('div', { class: 't-area' },
      h('span', { class: 't-area-nome' }, a.area, h('em', {}, plural(a.total, 'pessoa', 'pessoas'))),
      a.diretoria.length ? h('div', { class: 't-nos' }, a.diretoria.map(p => no(p, 'dir'))) : h('span', { class: 't-vazio' }, 'Sem diretoria'));
    const filhos = a.trilhas.length > 1
      ? a.trilhas.map(t => ramo(h('span', { class: 't-trilha' }, t.trilha || 'Geral', h('em', {}, String(t.total))), cadeia(t.niveis)))
      : cadeia(a.trilhas[0]?.niveis ?? []);
    return ramo(cab, filhos);
  });
  const raiz = org.topo.length
    ? h('div', { class: 't-raiz' }, h('span', { class: 'rot' }, NIVEIS[0]), h('div', { class: 't-nos' }, org.topo.map(p => no(p, 'destaque'))))
    : h('div', { class: 't-raiz' }, h('span', { class: 't-area-nome' }, 'CITi'));
  return h('ul', { class: 'arvore' }, ramo(raiz, areas));
}

/* zoom e arrastar para navegar na árvore */
const vista = $('#org-vista');
let zoom = 1;
function aplicarZoom(z) {
  zoom = Math.min(1.4, Math.max(0.35, Math.round(z * 100) / 100));
  $('#org').style.zoom = zoom;
  $('#zoom-valor').textContent = `${Math.round(zoom * 100)}%`;
}
// Padrão: legível (mínimo 55%) com rolagem; "Ajustar à tela" encaixa a árvore inteira.
function ajustarZoom(centralizar, inteira = false) {
  const el = $('#org');
  el.style.zoom = 1;
  const largura = el.scrollWidth;
  aplicarZoom(Math.min(1, Math.max(inteira ? 0.35 : 0.55, (vista.clientWidth - 32) / largura)));
  if (centralizar) requestAnimationFrame(() => { vista.scrollLeft = (vista.scrollWidth - vista.clientWidth) / 2; vista.scrollTop = 0; });
}
$('#zoom-menos').addEventListener('click', () => aplicarZoom(zoom - 0.1));
$('#zoom-mais').addEventListener('click', () => aplicarZoom(zoom + 0.1));
$('#zoom-ajustar').addEventListener('click', () => ajustarZoom(true, true));
{
  let arrasto = null;
  vista.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.target.closest('button')) return;
    arrasto = { x: e.clientX, y: e.clientY, l: vista.scrollLeft, t: vista.scrollTop };
    vista.classList.add('arrastando');
    vista.setPointerCapture(e.pointerId);
  });
  vista.addEventListener('pointermove', e => {
    if (!arrasto) return;
    vista.scrollLeft = arrasto.l - (e.clientX - arrasto.x);
    vista.scrollTop = arrasto.t - (e.clientY - arrasto.y);
  });
  const soltar = () => { arrasto = null; vista.classList.remove('arrastando'); };
  vista.addEventListener('pointerup', soltar);
  vista.addEventListener('pointercancel', soltar);
}
// A aba começa escondida: ajusta o zoom quando ela aparece.
new ResizeObserver(() => { if (vista.clientWidth) ajustarZoom(false); }).observe(vista);

desenharOrg();

/* Linha do tempo */
const { grupos, sem } = porSemestre(pessoas);
const maxSem = Math.max(1, ...grupos.map(g => g.pessoas.length));
const ativos = pessoas.filter(p => separarProjetos(p).atuais.length).length;
$('#ldt-resumo').replaceChildren(
  ...[
    ['Semestres', grupos.length],
    ['Turma maior', grupos.length ? grupos.reduce((a, b) => (b.pessoas.length > a.pessoas.length ? b : a)).semestre : '—'],
    ['Alocados em projeto', `${ativos} de ${pessoas.length}`],
  ].map(([r, v]) => h('div', { class: 'card' }, h('span', { class: 'rot' }, r), h('b', {}, String(v)))));
$('#ldt').replaceChildren(
  ...grupos.map(g => h('li', {},
    h('div', { class: 'sem' }, h('b', {}, g.semestre), h('span', {}, `${g.pessoas.length} ${g.pessoas.length === 1 ? 'entrada' : 'entradas'}`),
      h('span', { class: 'barra' }, h('span', { style: `--p:${g.pessoas.length / maxSem}` }))),
    h('ul', { class: 'lista-mini' }, g.pessoas.map(p => miniPessoa(p))))),
  sem.length > 0 && h('li', { class: 'sem-data' },
    h('div', { class: 'sem' }, h('b', {}, 'Sem data'), h('span', {}, `${sem.length}`)),
    h('ul', { class: 'lista-mini' }, sem.map(p => miniPessoa(p)))),
);
