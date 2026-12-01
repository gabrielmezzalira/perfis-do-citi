import { soDigitos, emailValido } from './normalize.js';

export function mailtoHref(pessoa, assunto = 'Contato pelo Perfis do CITi') {
  if (!emailValido(pessoa.email)) return null;
  const nome = pessoa.apelido || pessoa.nome.split(' ')[0];
  const params = new URLSearchParams({ subject: assunto, body: `Oi, ${nome}!\n\n` });
  return `mailto:${pessoa.email}?${params.toString().replace(/\+/g, '%20')}`;
}

function digitosBR(tel) {
  let d = soDigitos(tel);
  if (d.length === 10 || d.length === 11) d = '55' + d;
  return d.length >= 12 ? d : null;
}

export function telHref(pessoa) {
  const d = digitosBR(pessoa.telefone);
  return d ? `tel:+${d}` : null;
}

export function whatsappHref(pessoa) {
  const d = digitosBR(pessoa.telefone);
  return d ? `https://wa.me/${d}` : null;
}

// Aceita "usuario", "@usuario" ou URL completa.
export function urlRede(rede, valor) {
  const v = String(valor ?? '').trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  const u = v.replace(/^@/, '').replace(/^\/+/, '');
  const base = { linkedin: 'https://www.linkedin.com/in/', github: 'https://github.com/', instagram: 'https://www.instagram.com/' }[rede];
  if (!base) return null;
  if (/^(www\.)?(linkedin|github|instagram)\.com\//i.test(u)) return 'https://' + u;
  return base + u;
}

const esc = s => String(s ?? '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');

// Cartão de contato para salvar direto na agenda do celular.
export function vcard(p) {
  const partes = p.nome.split(' ');
  const linhas = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${esc(partes.slice(1).join(' '))};${esc(partes[0])};;;`,
    `FN:${esc(p.nome)}`,
    p.apelido && `NICKNAME:${esc(p.apelido)}`,
    'ORG:CITi',
    p.cargo && `TITLE:${esc(p.cargo)}`,
    p.email && `EMAIL;TYPE=INTERNET:${p.email}`,
    digitosBR(p.telefone) && `TEL;TYPE=CELL:+${digitosBR(p.telefone)}`,
    'END:VCARD',
  ];
  return linhas.filter(Boolean).join('\r\n');
}
