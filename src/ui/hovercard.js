import { trajetoria, periodoCargo } from '../lib/cargos.js';
import { h, avatar } from './profile.js';

// Cartão flutuante com a trajetória de cargos: aparece ao passar o mouse ou focar com o teclado.
let card, timer, dono = null;

function garantir() {
  if (card) return card;
  card = h('div', { class: 'hovercard', role: 'tooltip', id: 'hovercard' });
  document.body.append(card);
  addEventListener('scroll', esconder, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape') esconder(); });
  return card;
}

function conteudo(p) {
  const t = trajetoria(p);
  return [
    h('div', { class: 'hc-cab' }, avatar(p), h('span', {}, h('b', {}, p.nome), p.area && h('small', {}, p.area), p.gestor && h('small', {}, `Responde a ${p.gestor}`))),
    h('ol', { class: 'hc-linha' },
      t.futuro && h('li', { class: 'futuro' }, h('span', { class: 'quando' }, t.futuro.ano ? `Em ${t.futuro.ano}` : 'Próximo'), h('b', {}, t.futuro.cargo)),
      h('li', { class: 'atual' }, h('span', { class: 'quando' }, 'Agora'), h('b', {}, t.atual || 'Cargo não informado')),
      t.anteriores.map(x => h('li', {}, h('span', { class: 'quando' }, periodoCargo(x) || 'Antes'), h('b', {}, x.cargo))),
    ),
    !t.anteriores.length && h('p', { class: 'hc-nota' }, 'Sem cargos anteriores na planilha.'),
  ];
}

function posicionar(el) {
  const r = el.getBoundingClientRect();
  const c = card.getBoundingClientRect();
  const m = 12;
  const limita = (v, max) => Math.max(m, Math.min(v, max - m));
  let x, y;
  if (r.right + m + c.width <= innerWidth - m) { x = r.right + m; y = r.top + r.height / 2 - c.height / 2; } // à direita
  else if (r.left - m - c.width >= m) { x = r.left - m - c.width; y = r.top + r.height / 2 - c.height / 2; } // à esquerda
  else { x = r.left + r.width / 2 - c.width / 2; y = r.bottom + m + c.height <= innerHeight - m ? r.bottom + m : r.top - m - c.height; } // embaixo ou em cima
  x = limita(x, innerWidth - c.width);
  y = limita(y, innerHeight - c.height);
  card.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}

function mostrar(el, p) {
  garantir();
  clearTimeout(timer);
  timer = setTimeout(() => {
    dono = el;
    card.replaceChildren(...conteudo(p).flat().filter(Boolean));
    card.classList.add('on');
    posicionar(el);
    el.setAttribute('aria-describedby', 'hovercard');
  }, dono ? 0 : 140);
}

export function esconder() {
  clearTimeout(timer);
  if (!card) return;
  card.classList.remove('on');
  dono?.removeAttribute('aria-describedby');
  dono = null;
}

export function comTrajetoria(el, p) {
  el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') mostrar(el, p); });
  el.addEventListener('pointerleave', esconder);
  el.addEventListener('focus', () => mostrar(el, p));
  el.addEventListener('blur', esconder);
  el.addEventListener('click', esconder);
  return el;
}
