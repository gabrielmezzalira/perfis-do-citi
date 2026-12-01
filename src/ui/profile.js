import { avatarURL } from '../lib/avatar.js';
import { iniciais } from '../lib/normalize.js';
import { mailtoHref, whatsappHref, telHref, urlRede, vcard } from '../lib/contact.js';
import { ehAniversario } from '../lib/birthday.js';
import { separarProjetos } from '../lib/projects.js';
import { formatarMes, duracao, tempoDeCasa } from '../lib/dates.js';
import { dividirItens } from '../lib/projects.js';
import { confete } from './confetti.js';
import { trajetoria, periodoCargo } from '../lib/cargos.js';

export const h = (tag, props = {}, ...filhos) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v);
  }
  el.append(...filhos.flat().filter(f => f != null && f !== false));
  return el;
};

export const ICONE_BUSCA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
const ICONE_FECHAR = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

// Chapéu de festa listrado em verde, para quem faz aniversário hoje.
const CHAPEU = '<svg viewBox="0 0 40 52" aria-hidden="true"><defs><clipPath id="cone"><path d="M20 4 36 48H4z"/></clipPath></defs>'
  + '<g clip-path="url(#cone)"><path d="M20 4 36 48H4z" fill="#3ee06f"/>'
  + '<path d="M0 18 40 8v7L0 25zM0 34l40-10v7L0 41z" fill="#c9f7d8"/>'
  + '<circle cx="14" cy="30" r="1.6" fill="#f2c14e"/><circle cx="26" cy="38" r="1.6" fill="#b197fc"/><circle cx="22" cy="20" r="1.4" fill="#7cc4ff"/></g>'
  + '<path d="M3 48q17 6 34 0" fill="none" stroke="#2a9d52" stroke-width="3" stroke-linecap="round"/>'
  + '<circle cx="20" cy="4" r="4.5" fill="#f2c14e"/></svg>';

// Foto da planilha (se houver URL) ou retrato fictício gerado. Iniciais se a imagem falhar.
export function avatar(p, tamanho) {
  const festa = ehAniversario(p);
  const box = h('span', { class: 'ava' + (festa ? ' festa' : ''), style: tamanho ? `width:${tamanho}px;height:${tamanho}px` : null });
  const gerado = avatarURL(p.id || p.nome);
  const src = /^https?:\/\//i.test(p.foto) ? p.foto : gerado;
  const img = h('img', { src, alt: '', loading: 'lazy', decoding: 'async' });
  img.addEventListener('error', () => {
    if (img.getAttribute('src') !== gerado) img.src = gerado;
    else img.replaceWith(h('span', { class: 'ini' }, iniciais(p.nome)));
  });
  box.append(img);
  if (festa) {
    const chapeu = h('span', { class: 'chapeu', title: 'Aniversário hoje' });
    chapeu.innerHTML = CHAPEU;
    box.append(chapeu);
  }
  return box;
}

let toastTimer;
export function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.append(t); }
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 2200);
}

export function baixar(nomeArquivo, conteudo, tipo) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = h('a', { href: url, download: nomeArquivo });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copiar(texto, msg) {
  try { await navigator.clipboard.writeText(texto); toast(msg); }
  catch { toast('Não consegui copiar. Selecione o texto manualmente.'); }
}

function dialogo() {
  let d = document.querySelector('dialog.perfil');
  if (d) return d;
  d = h('dialog', { class: 'perfil', 'aria-labelledby': 'perfil-nome' });
  d.addEventListener('click', e => { if (e.target === d) fechar(d); });
  d.addEventListener('cancel', e => { e.preventDefault(); fechar(d); });
  document.body.append(d);
  return d;
}

function fechar(d) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { d.close(); return; }
  d.classList.add('fechando');
  d.addEventListener('animationend', () => { d.classList.remove('fechando'); d.close(); }, { once: true });
}

const dado = (rot, valor, largo) => valor ? h('div', { class: largo ? 'largo' : null }, h('dt', {}, rot), h('dd', {}, valor)) : null;

// Link do perfil para QR code e compartilhamento.
export const linkPerfil = p => new URL(`membros.html#${encodeURIComponent(p.id)}`, location.href).href;

async function mostrarQR(p, alvo, botao) {
  if (!alvo.hidden) { alvo.hidden = true; botao.setAttribute('aria-expanded', 'false'); return; }
  const QR = await import('qrcode');
  const svg = await QR.toString(linkPerfil(p), { type: 'svg', margin: 1, color: { dark: '#04120a', light: '#ffffff' } });
  const quadro = h('div', { class: 'qr-img', role: 'img', 'aria-label': `QR code do perfil de ${p.nome}` });
  quadro.innerHTML = svg;
  alvo.replaceChildren(quadro, h('div', {},
    h('b', {}, 'Aponte a câmera para abrir este perfil'),
    h('p', {}, 'Bom para crachá e eventos. Quem abrir precisa ter a mesma planilha carregada, ou ver a base de demonstração.'),
    h('button', { class: 'btn', type: 'button', onclick: () => copiar(linkPerfil(p), 'Link do perfil copiado') }, 'Copiar link')));
  alvo.hidden = false;
  botao.setAttribute('aria-expanded', 'true');
}

function blocoTrajetoria(p) {
  const t = trajetoria(p);
  if (!t.anteriores.length && !t.futuro) return null;
  return h('section', { class: 'bloco' }, h('h3', {}, 'Trajetória no CITi'),
    h('ol', { class: 'traj' },
      t.futuro && h('li', { class: 'futuro' }, h('span', { class: 'quando' }, t.futuro.ano ? `Em ${t.futuro.ano}` : 'Próximo cargo'), h('b', {}, t.futuro.cargo)),
      h('li', { class: 'atual' }, h('span', { class: 'quando' }, 'Agora'), h('b', {}, t.atual || 'Cargo não informado')),
      t.anteriores.map(x => h('li', {}, h('span', { class: 'quando' }, periodoCargo(x) || 'Antes'), h('b', {}, x.cargo)))));
}

function blocoProjetos(p) {
  const { atuais, anteriores } = separarProjetos(p);
  if (!atuais.length && !anteriores.length) return null;
  const periodo = x => {
    if (!x.inicio) return x.atual ? 'Em andamento' : '';
    return x.atual ? `desde ${formatarMes(x.inicio)}` : `${formatarMes(x.inicio)} a ${formatarMes(x.fim) || '?'}`;
  };
  return h('section', { class: 'bloco projetos' },
    atuais.length > 0 && h('div', {},
      h('h3', {}, 'Alocado agora'),
      h('ul', { class: 'proj-atuais' }, atuais.map(x => h('li', {},
        h('span', { class: 'vivo', 'aria-hidden': 'true' }),
        h('span', {}, h('b', {}, x.nome), x.papel && h('small', {}, x.papel)),
        h('span', { class: 'quando' }, periodo(x), x.meses != null && h('em', {}, duracao(x.meses))))))),
    anteriores.length > 0 && h('div', {},
      h('h3', {}, 'Já fez parte'),
      h('ol', { class: 'proj-linha' }, anteriores.map(x => h('li', {},
        h('span', { class: 'quando' }, periodo(x)),
        h('b', {}, x.nome),
        (x.papel || x.meses != null) && h('small', {}, [x.papel, x.meses != null ? duracao(x.meses) : ''].filter(Boolean).join(' · ')))))),
  );
}

export function abrirPerfil(p, { aoFechar } = {}) {
  const d = dialogo();
  const festa = ehAniversario(p);
  const chamado = p.apelido || p.nome.split(' ')[0];
  const mailto = mailtoHref(p);
  const parabens = mailtoHref(p, 'Feliz aniversário!');
  const zap = whatsappHref(p);
  const tel = telHref(p);
  const casa = tempoDeCasa(p);
  const redes = ['linkedin', 'github', 'instagram']
    .map(r => [r, urlRede(r, p[r])])
    .filter(([, u]) => u)
    .map(([r, u]) => h('a', { class: 'btn', href: u, target: '_blank', rel: 'noopener noreferrer' }, { linkedin: 'LinkedIn', github: 'GitHub', instagram: 'Instagram' }[r]));

  const qrBox = h('div', { class: 'qr', id: 'perfil-qr', hidden: '' });
  const btnQR = h('button', { class: 'btn', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'perfil-qr' }, 'QR code');
  btnQR.addEventListener('click', () => mostrarQR(p, qrBox, btnQR));

  const cab = h('header', { class: 'cab' + (festa ? ' em-festa' : '') },
    avatar(p),
    h('div', {},
      h('h2', { id: 'perfil-nome' }, p.nome),
      p.apelido && h('p', { class: 'apelido' }, `"${p.apelido}"`),
      (p.cargo || p.area) && h('p', { class: 'funcao' }, p.cargo && h('b', {}, p.cargo), p.cargo && p.area ? ' · ' : '', p.area || ''),
      h('div', { class: 'acoes' },
        mailto && h('a', { class: 'btn prim', href: mailto }, 'Escrever email'),
        p.email && h('button', { class: 'btn', type: 'button', onclick: () => copiar(p.email, 'Email copiado') }, 'Copiar email'),
        zap && h('a', { class: 'btn', href: zap, target: '_blank', rel: 'noopener noreferrer' }, 'WhatsApp'),
        h('button', { class: 'btn', type: 'button', onclick: () => baixar(`${p.nome}.vcf`, vcard(p), 'text/vcard') }, 'Salvar contato'),
        btnQR,
      ),
    ),
  );

  const faixaFesta = festa && h('div', { class: 'faixa-festa', role: 'note' },
    h('div', {}, h('b', {}, `Hoje é aniversário de ${chamado}!`), h('span', {}, p.aniversarioExemplo ? 'Aniversário de exemplo, só para demonstração.' : 'Que tal mandar os parabéns?')),
    h('div', { class: 'faixa-acoes' },
      parabens && h('a', { class: 'btn prim', href: parabens }, 'Mandar parabéns'),
      h('button', { class: 'btn', type: 'button', onclick: () => confete() }, 'Mais confete')));

  const emailDd = p.email ? (mailto ? h('a', { href: mailto }, p.email) : p.email) : null;
  const telDd = p.telefone ? (tel ? h('a', { href: tel }, p.telefone) : p.telefone) : null;
  const periodoTxt = p.periodo && (/^\d+$/.test(p.periodo) ? `${p.periodo}º período` : p.periodo.includes('º') ? `${p.periodo} período` : p.periodo);
  const corpo = h('div', { class: 'corpo' },
    faixaFesta,
    qrBox,
    h('dl', { class: 'dados' },
      dado('E-mail', emailDd, true),
      dado('Número', telDd),
      dado('Responde a', p.gestor),
      dado('Curso', p.curso),
      dado('Período', periodoTxt),
      dado('No CITi desde', p.entrada && (casa != null ? `${p.entrada} (${duracao(casa)})` : p.entrada), casa != null),
      dado('Aniversário', p.aniversario && (p.aniversarioExemplo ? `${p.aniversario} (exemplo)` : p.aniversario)),
      ...(p.extras || []).map(([k, v]) => dado(k, v)),
    ),
    blocoTrajetoria(p),
    blocoProjetos(p),
    p.sobre && h('section', { class: 'bloco' }, h('h3', {}, 'Sobre'), h('p', { class: 'sobre' }, p.sobre)),
    dividirItens(p.habilidades).length > 0 && h('section', { class: 'bloco' }, h('h3', {}, 'Habilidades'),
      h('ul', { class: 'chips' }, dividirItens(p.habilidades).map(x => h('li', {}, h('a', { href: `explorar.html?habilidade=${encodeURIComponent(x)}#quem-sabe`, title: `Quem mais sabe ${x}?` }, x))))),
    redes.length > 0 && h('section', { class: 'bloco' }, h('h3', {}, 'Redes'), h('div', { class: 'redes' }, redes)),
  );

  const btnFechar = h('button', { class: 'fechar', type: 'button', 'aria-label': 'Fechar perfil', onclick: () => fechar(d) });
  btnFechar.innerHTML = ICONE_FECHAR;
  d.replaceChildren(btnFechar, cab, corpo);
  d.onclose = () => aoFechar?.();
  if (!d.open) d.showModal();
  d.scrollTop = 0;
  btnFechar.focus();
  if (festa) setTimeout(() => confete(), 260);
}
