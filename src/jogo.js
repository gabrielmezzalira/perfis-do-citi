import { iniciarBase } from './lib/store.js';
import { novaRodada } from './lib/explore.js';
import { separarProjetos } from './lib/projects.js';
import { h, avatar, abrirPerfil } from './ui/profile.js';
import { confete } from './ui/confetti.js';

const $ = s => document.querySelector(s);
const { pessoas } = await iniciarBase();
const usados = new Set();
const CHAVE_RECORDE = 'citi-perfis:recorde';
let pontos = 0, seq = 0, acertos = 0, total = 0, rodada = null, dicas = 0, respondida = false;
let recorde = 0;
try { recorde = +localStorage.getItem(CHAVE_RECORDE) || 0; } catch { /* sem storage */ }

function placar() {
  $('#pontos').textContent = pontos;
  $('#seq').textContent = seq;
  $('#acertos').textContent = `${acertos} de ${total}`;
  $('#recorde').textContent = recorde;
}

function listaDicas(p) {
  const projeto = separarProjetos(p).atuais[0]?.nome;
  return [
    p.cargo && ['Cargo', p.cargo],
    p.curso && ['Curso', `${p.curso}${p.periodo ? `, ${p.periodo} período`.replace('ºº', 'º') : ''}`],
    projeto && ['Projeto atual', projeto],
    p.sobre && ['Curiosidade', p.sobre],
  ].filter(Boolean).slice(0, 3);
}

function nova() {
  rodada = novaRodada(pessoas, usados);
  dicas = 0;
  respondida = false;
  desenhar();
}

function desenhar() {
  const mesa = $('#mesa');
  if (!rodada) { mesa.replaceChildren(h('p', {}, 'Precisa de pelo menos 2 pessoas na planilha para jogar.')); return; }
  const { alvo, opcoes } = rodada;
  const todas = listaDicas(alvo);
  const vale = Math.max(1, 3 - dicas);

  const foto = h('div', { class: 'foto' }, avatar(alvo));
  const dicasEl = h('div', { class: 'dicas' },
    h('ul', {}, todas.slice(0, dicas).map(([r, t]) => h('li', {}, h('span', {}, r), t))),
    !respondida && dicas < todas.length && h('button', { class: 'btn sutil', type: 'button', onclick: () => { dicas++; desenhar(); } },
      `Abrir dica ${dicas + 1} de ${todas.length}`),
    !respondida && h('p', { class: 'vale' }, `Vale ${vale} ${vale === 1 ? 'ponto' : 'pontos'}`));

  const botoes = opcoes.map((p, i) => {
    const b = h('button', { class: 'opcao', type: 'button', 'data-tecla': String(i + 1) }, h('kbd', {}, String(i + 1)), p.nome);
    if (respondida) {
      b.disabled = true;
      if (p === alvo) b.classList.add('certa');
      if (p === rodada.escolha && p !== alvo) b.classList.add('errada');
    } else b.addEventListener('click', () => responder(p));
    return b;
  });

  const resultado = respondida && h('div', { class: 'resultado ' + (rodada.escolha === alvo ? 'ok' : 'nao') },
    h('b', {}, rodada.escolha === alvo ? `Isso! É ${alvo.apelido || alvo.nome.split(' ')[0]}.` : `Era ${alvo.nome}.`),
    h('div', { class: 'res-acoes' },
      h('button', { class: 'btn', type: 'button', onclick: () => abrirPerfil(alvo) }, 'Ver perfil'),
      h('button', { class: 'btn prim', type: 'button', id: 'proxima', onclick: nova }, 'Próxima')));

  mesa.replaceChildren(h('div', { class: 'lado' }, foto, dicasEl), h('div', { class: 'opcoes' }, h('p', { class: 'pergunta' }, 'Quem é?'), botoes, resultado));
  if (respondida) $('#proxima')?.focus();
}

function responder(p) {
  if (respondida) return;
  respondida = true;
  rodada.escolha = p;
  total++;
  if (p === rodada.alvo) {
    acertos++; seq++;
    pontos += Math.max(1, 3 - dicas);
    if (seq > 0 && seq % 5 === 0) confete({ x: 0.5, y: 0.4, quantidade: 120 });
  } else seq = 0;
  if (pontos > recorde) {
    recorde = pontos;
    try { localStorage.setItem(CHAVE_RECORDE, String(recorde)); } catch { /* sem storage */ }
  }
  placar();
  desenhar();
}

addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]')) return;
  if (!respondida && /^[1-4]$/.test(e.key) && rodada) responder(rodada.opcoes[+e.key - 1]);
});

placar();
nova();
