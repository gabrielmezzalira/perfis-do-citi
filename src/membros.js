import { iniciarBase, salvarLinhas, limpar } from './lib/store.js';
import { garantirAniversariante } from './lib/birthday.js';
import { buscar, filtrar, acharPorEmail, areasDe, agruparPorLetra, cursosDe, periodosDe, FAIXAS_TEMPO } from './lib/search.js';
import { paraCSV } from './lib/export.js';
import { separarProjetos } from './lib/projects.js';
import { lerArquivo, linhasParaPessoas } from './lib/parse.js';
import { CAMPOS } from './lib/columns.js';
import { mailtoHref } from './lib/contact.js';
import { norm } from './lib/normalize.js';
import { h, avatar, abrirPerfil, toast, baixar, ICONE_BUSCA } from './ui/profile.js';
import { comTrajetoria } from './ui/hovercard.js';

const $ = s => document.querySelector(s);
const params = new URLSearchParams(location.search);
let base = await iniciarBase();
let animar = true;

$('#ico-busca').innerHTML = ICONE_BUSCA;
const busca = $('#busca');
const area = $('#area');
const fCurso = $('#f-curso'), fPeriodo = $('#f-periodo'), fTempo = $('#f-tempo');
const filtrosAtivos = () => ({ area: area.value, curso: fCurso.value, periodo: fPeriodo.value, tempo: fTempo.value });
const visiveis = () => filtrar(buscar(base.pessoas, busca.value), filtrosAtivos());

function opcoes(sel, primeiro, itens, manter) {
  sel.replaceChildren(h('option', { value: '' }, primeiro), ...itens.map(([v, t]) => h('option', { value: v }, t)));
  sel.value = itens.some(([v]) => String(v) === String(manter)) ? manter : '';
}
function montarFiltros(p = {}) {
  opcoes(fCurso, 'Todos os cursos', cursosDe(base.pessoas).map(c => [c, c]), p.curso ?? fCurso.value);
  opcoes(fPeriodo, 'Todos os períodos', periodosDe(base.pessoas).map(n => [n, `${n}º período`]), p.periodo ?? fPeriodo.value);
  opcoes(fTempo, 'Qualquer tempo', FAIXAS_TEMPO.map(f => [f.k, f.rot]), p.tempo ?? fTempo.value);
}
busca.value = params.get('q') || '';

function montarAreas(manter) {
  area.replaceChildren(h('option', { value: '' }, 'Todas as áreas'), ...areasDe(base.pessoas).map(a => h('option', { value: a }, a)));
  area.value = areasDe(base.pessoas).includes(manter) ? manter : '';
}

function montarOrigem() {
  $('#origem').replaceChildren(
    h('b', {}, `${base.pessoas.length} pessoas`),
    base.origem === 'planilha' ? ` da planilha ${base.nomeArquivo}` : base.origem === 'padrao' ? ' da planilha do CITi' : ' da base fictícia de demonstração',
  );
}

// Destaca os termos buscados sem usar innerHTML (dados da planilha não são confiáveis).
function realce(texto, termos) {
  texto = String(texto ?? '');
  if (!termos.length || !texto) return texto;
  const plano = [...texto].map(c => c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().charAt(0) || c).join('');
  const marcas = new Array(texto.length).fill(false);
  for (const t of termos) {
    let i = plano.indexOf(t);
    while (t && i !== -1) { for (let k = i; k < i + t.length; k++) marcas[k] = true; i = plano.indexOf(t, i + t.length); }
  }
  const chars = [...texto];
  const partes = [];
  let buf = '', emMarca = false;
  chars.forEach((c, i) => {
    if (marcas[i] !== emMarca) { if (buf) partes.push(emMarca ? h('mark', {}, buf) : buf); buf = ''; emMarca = marcas[i]; }
    buf += c;
  });
  if (buf) partes.push(emMarca ? h('mark', {}, buf) : buf);
  return partes;
}

function cartao(p, i, termos) {
  const mailto = mailtoHref(p);
  return h('article', { class: 'membro' + (animar && i < 14 ? ' entra' : ''), style: `--i:${Math.min(i, 13)}` },
    comTrajetoria(h('button', { class: 'abrir', type: 'button', onclick: () => abrir(p), 'aria-label': `Ver perfil de ${p.nome}` },
      avatar(p),
      h('span', {},
        h('span', { class: 'nome' }, realce(p.nome, termos)),
        p.apelido && h('span', { class: 'ape' }, realce(p.apelido, termos)),
        h('span', { class: 'cargo' }, realce(p.cargo || 'Sem cargo informado', termos)),
        (a => a.length > 0 && h('span', { class: 'agora' }, 'Agora em ', h('b', {}, realce(a.map(x => x.nome).join(', '), termos))))(separarProjetos(p).atuais),
      ),
    ), p),
    h('div', { class: 'rodape-card' },
      mailto ? h('a', { class: 'mail', href: mailto, title: `Escrever para ${p.email}` }, realce(p.email, termos)) : h('span', { class: 'mail' }, ''),
      h('span', { class: 'area-tag' }, p.area || 'Sem área'),
    ),
  );
}

function desenhar() {
  const vis = visiveis();
  $('#limpar-filtros').hidden = !Object.values(filtrosAtivos()).some(Boolean) && !busca.value;
  const termos = norm(busca.value).split(' ').filter(t => t.length > 1);
  const grupos = agruparPorLetra(vis);
  const letras = new Set(grupos.map(([l]) => l));

  $('#contagem').textContent = `${vis.length} de ${base.pessoas.length}`;
  $('#az').replaceChildren(...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l =>
    letras.has(l) ? h('a', { href: `#letra-${l}` }, l) : h('span', { 'aria-hidden': 'true' }, l)));

  const lista = $('#lista');
  if (!vis.length) {
    lista.replaceChildren(h('div', { class: 'card vazio' },
      h('h2', {}, 'Ninguém encontrado'),
      h('p', {}, busca.value ? `Nenhum membro combina com "${busca.value}" com esses filtros.` : 'Ninguém combina com esses filtros.'),
      h('button', { class: 'btn', type: 'button', onclick: limparTudo }, 'Limpar busca e filtros')));
    return;
  }
  let i = 0;
  lista.replaceChildren(...grupos.map(([l, ps]) => h('section', { class: 'letra', id: `letra-${l}`, 'aria-label': `Letra ${l}` },
    h('h2', {}, l),
    h('div', { class: 'grade' }, ps.map(p => cartao(p, i++, termos))))));
  animar = false;
}

function sincronizarURL() {
  const u = new URL(location.href);
  busca.value.trim() ? u.searchParams.set('q', busca.value.trim()) : u.searchParams.delete('q');
  for (const [k, v] of Object.entries(filtrosAtivos())) v ? u.searchParams.set(k, v) : u.searchParams.delete(k);
  history.replaceState(null, '', u);
}

function limparTudo() {
  busca.value = ''; area.value = ''; fCurso.value = ''; fPeriodo.value = ''; fTempo.value = '';
  animar = true; sincronizarURL(); desenhar(); busca.focus();
}

// Perfil com link compartilhável: membros.html#email
function abrir(p) {
  history.replaceState(null, '', `${location.pathname}${location.search}#${encodeURIComponent(p.id)}`);
  abrirPerfil(p, {
    aoFechar: () => {
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    },
  });
}

function abrirDoHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id || id.startsWith('letra-')) return;
  if (id === 'planilha') { abrirPainel(); return; }
  const p = base.pessoas.find(x => x.id === id) || acharPorEmail(base.pessoas, id);
  if (p) abrir(p);
}

let tempo;
busca.addEventListener('input', () => { clearTimeout(tempo); tempo = setTimeout(() => { animar = true; sincronizarURL(); desenhar(); }, 80); });
busca.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  // Email exato: abre o perfil direto.
  const p = acharPorEmail(base.pessoas, busca.value);
  if (p) abrir(p);
  else {
    const vis = visiveis();
    if (vis.length === 1) abrir(vis[0]);
  }
});
for (const sel of [area, fCurso, fPeriodo, fTempo]) sel.addEventListener('change', () => { animar = true; sincronizarURL(); desenhar(); });
$('#limpar-filtros').addEventListener('click', limparTudo);
$('#exportar-csv').addEventListener('click', () => {
  const vis = visiveis();
  baixar(`membros-citi-${vis.length}.csv`, paraCSV(vis), 'text/csv;charset=utf-8');
  toast(`${vis.length} ${vis.length === 1 ? 'membro exportado' : 'membros exportados'}`);
});
$('#imprimir').addEventListener('click', () => print());
addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement !== busca && !document.querySelector('dialog[open]')) { e.preventDefault(); busca.focus(); }
});
addEventListener('hashchange', abrirDoHash);

/* painel da planilha */
const painel = $('#painel-planilha');
function abrirPainel() { $('#status').textContent = ''; $('#status').className = 'status'; $('#relatorio').replaceChildren(); painel.showModal(); }
$('#abrir-planilha').addEventListener('click', abrirPainel);
painel.addEventListener('close', () => { if (location.hash === '#planilha') history.replaceState(null, '', location.pathname + location.search); });

function status(msg, erro) { const s = $('#status'); s.textContent = msg; s.className = 'status' + (erro ? ' erro' : ''); }

async function receber(file) {
  if (!file) return;
  status('Lendo planilha...');
  try {
    const linhas = await lerArquivo(file);
    const resultado = linhasParaPessoas(linhas);
    salvarLinhas(linhas, file.name);
    base = { ...resultado, pessoas: garantirAniversariante(resultado.pessoas), origem: 'planilha', nomeArquivo: file.name };
    const n = resultado.pessoas.length;
    status(`${n} ${n === 1 ? 'perfil gerado' : 'perfis gerados'} a partir de ${file.name}.`);
    $('#relatorio').replaceChildren(h('table', { class: 'mapa' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Coluna na planilha'), h('th', {}, 'Virou o campo'))),
      h('tbody', {}, resultado.relatorio.map(r => h('tr', {}, h('td', {}, r.coluna), h('td', { class: r.campo ? '' : 'nao' }, r.campo ?? 'Outros dados do perfil'))))));
    busca.value = ''; montarAreas(''); montarFiltros({ curso: '', periodo: '', tempo: '' }); montarOrigem(); sincronizarURL(); animar = true; desenhar();
    toast(`${n} ${n === 1 ? 'perfil carregado' : 'perfis carregados'}`);
  } catch (err) {
    status(err.message || 'Não consegui ler essa planilha.', true);
  }
}

$('#arquivo').addEventListener('change', e => { receber(e.target.files[0]); e.target.value = ''; });
const soltar = $('#soltar');
['dragenter', 'dragover'].forEach(ev => soltar.addEventListener(ev, e => { e.preventDefault(); soltar.classList.add('sobre'); }));
['dragleave', 'drop'].forEach(ev => soltar.addEventListener(ev, e => { e.preventDefault(); soltar.classList.remove('sobre'); }));
soltar.addEventListener('drop', e => receber(e.dataTransfer.files[0]));

$('#usar-exemplo').addEventListener('click', async () => {
  limpar(); base = await iniciarBase();
  busca.value = ''; montarAreas(''); montarFiltros({ curso: '', periodo: '', tempo: '' }); montarOrigem(); sincronizarURL(); animar = true; desenhar();
  status(base.origem === 'padrao' ? `Planilha padrão restaurada (${base.pessoas.length} pessoas).` : 'Base fictícia restaurada.');
});

$('#modelo').addEventListener('click', () => {
  const cab = CAMPOS.map(f => f.rot).join(';');
  const ex = ['Maria Exemplo da Silva', 'Mari', 'maria.exemplo@example.com', '(81) 99999-0000', 'Desenvolvedora', 'Tecnologia', 'Ciência da Computação', '3º', '01/03/2025', '10/10', 'maria-exemplo', 'mariaex', '', 'React, Figma', 'Perfis do CITi', 'Uma curiosidade sobre você', ''].join(';');
  const url = URL.createObjectURL(new Blob(['﻿' + cab + '\n' + ex + '\n'], { type: 'text/csv;charset=utf-8' }));
  const a = h('a', { href: url, download: 'modelo-perfis-citi.csv' });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

montarAreas(params.get('area') || '');
montarFiltros({ curso: params.get('curso') || '', periodo: params.get('periodo') || '', tempo: params.get('tempo') || '' });
montarOrigem();
desenhar();
abrirDoHash();
