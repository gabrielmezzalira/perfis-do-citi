import { norm, nomeCurto } from './normalize.js';
import { semestreDe } from './dates.js';
import { ordenarAlfabetico } from './search.js';
import { dividirItens } from './projects.js';

/* Quem sabe X? */
export function indiceHabilidades(pessoas) {
  const mapa = new Map();
  for (const p of pessoas) {
    for (const h of dividirItens(p.habilidades)) {
      const k = norm(h);
      if (!k) continue;
      if (!mapa.has(k)) mapa.set(k, { chave: k, nome: h, pessoas: [] });
      const item = mapa.get(k);
      if (!item.pessoas.includes(p)) item.pessoas.push(p);
    }
  }
  return [...mapa.values()].sort((a, b) => b.pessoas.length - a.pessoas.length || a.nome.localeCompare(b.nome, 'pt-BR'));
}

export const quemSabe = (pessoas, chave) =>
  ordenarAlfabetico(pessoas.filter(p => dividirItens(p.habilidades).some(h => norm(h) === chave)));

/* Organograma: nível e trilha a partir do cargo */
export const NIVEIS = ['Presidência e conselho', 'Diretoria', 'Liderança', 'Gerência', 'Especialistas', 'Time'];

export function nivelCargo(cargo) {
  const c = norm(cargo);
  if (/\b(presidente|vice presidente|ceo|conselheir[oa]|conselho)\b/.test(c)) return 0;
  if (/\b(diretor|diretora|cto|coo|cro|cfo|cmo)\b/.test(c)) return 1;
  // Gerente comercial / da área / geral fica acima dos demais gerentes da trilha.
  if (/\bgerente (comercial|da area|geral)\b/.test(c)) return 2;
  if (/\b(lider|lead|coordenador|coordenadora|scrum master)\b/.test(c)) return 2;
  if (/\b(gerente|head|gestor|gestora)\b/.test(c)) return 3;
  if (/\b(especialista|senior|customer success|relationship manager)\b/.test(c)) return 4;
  return 5;
}

// Trilha dentro da área (ex.: Soluções -> Dados, Produto, Software).
const TRILHAS = [
  ['Dados', /\b(dados|data|bi)\b/],
  ['Software', /\b(software|desenvolv\w*|dev|tech|front end|back end|full stack|tecnologia)\b/],
  ['Produto', /\b(produto|ux|ui|design\w*)\b/],
  ['Marketing', /\b(marketing|conteudo|social media)\b/],
  ['Customer Success', /\b(customer success|cs|sucesso do cliente)\b/],
  ['Comercial', /\b(contas?|conta chave|key account|comercial|relationship|vendas)\b/],
  ['Inovação', /\b(inovacao)\b/],
  ['Projetos', /\b(projetos?|scrum)\b/],
];
export function trilhaDe(cargo) {
  const c = norm(cargo).replace(/-/g, ' ');
  return TRILHAS.find(([, re]) => re.test(c))?.[0] ?? '';
}

// Liga cada pessoa ao gestor da coluna "Gestor" (por email, nome completo ou nome curto único).
export function resolverGestores(pessoas) {
  const porChave = new Map();
  const add = (k, p) => { if (!k) return; porChave.set(k, porChave.has(k) && porChave.get(k) !== p ? null : p); };
  for (const p of pessoas) { add(p.email, p); add(norm(p.nome), p); add(norm(nomeCurto(p.nome)), p); if (p.apelido) add(norm(p.apelido), p); }
  const gestores = new Map();
  for (const p of pessoas) {
    const g = String(p.gestor ?? '').trim();
    if (!g) continue;
    const alvo = porChave.get(g.toLowerCase()) ?? porChave.get(norm(g));
    if (alvo && alvo !== p) gestores.set(p.id, alvo);
  }
  // Quebra ciclos (A responde a B que responde a A).
  for (const [id] of gestores) {
    const vistos = new Set([id]);
    let atual = gestores.get(id);
    while (atual && gestores.has(atual.id)) {
      if (vistos.has(atual.id)) { gestores.delete(id); break; }
      vistos.add(atual.id);
      atual = gestores.get(atual.id);
    }
  }
  return gestores;
}

// {topo, areas: [{area, diretoria, trilhas: [{trilha, niveis: [[nivel, pessoas]]}]}], equipes: Map(gestorId -> pessoas)}
// Quem tem gestor (de liderança para baixo) sai do nível e aparece abaixo do gestor.
export function organograma(pessoas) {
  const gestores = resolverGestores(pessoas);
  const equipes = new Map();
  const penduradas = new Set();
  for (const p of pessoas) {
    const g = gestores.get(p.id);
    if (!g || nivelCargo(g.cargo) < 2 || nivelCargo(p.cargo) < 1) continue;
    if (!equipes.has(g.id)) equipes.set(g.id, []);
    equipes.get(g.id).push(p);
    penduradas.add(p.id);
  }
  for (const [k, l] of equipes) equipes.set(k, ordenarAlfabetico(l));

  const topo = ordenarAlfabetico(pessoas.filter(p => nivelCargo(p.cargo) === 0));
  const areas = new Map();
  for (const p of pessoas) {
    const n = nivelCargo(p.cargo);
    if (n === 0 || penduradas.has(p.id)) continue;
    const a = p.area || 'Sem área';
    if (!areas.has(a)) areas.set(a, { area: a, diretoria: [], resto: [] });
    (n === 1 ? areas.get(a).diretoria : areas.get(a).resto).push(p);
  }
  // Total da área inclui as equipes penduradas em gente da área.
  const contaEquipe = p => (equipes.get(p.id) || []).reduce((n, x) => n + 1 + contaEquipe(x), 0);
  const lista = [...areas.values()].map(g => {
    const porTrilha = new Map();
    for (const p of g.resto) {
      const t = trilhaDe(p.cargo);
      if (!porTrilha.has(t)) porTrilha.set(t, []);
      porTrilha.get(t).push(p);
    }
    const trilhas = [...porTrilha]
      .map(([trilha, ps]) => ({
        trilha,
        total: ps.length + ps.reduce((n, p) => n + contaEquipe(p), 0),
        niveis: [2, 3, 4, 5].map(n => [n, ordenarAlfabetico(ps.filter(p => nivelCargo(p.cargo) === n))]).filter(([, l]) => l.length),
      }))
      .sort((a, b) => (a.trilha === '') - (b.trilha === '') || b.total - a.total || a.trilha.localeCompare(b.trilha, 'pt-BR'));
    const membros = [...g.diretoria, ...g.resto];
    return { area: g.area, diretoria: ordenarAlfabetico(g.diretoria), trilhas, total: membros.length + membros.reduce((n, p) => n + contaEquipe(p), 0) };
  });
  lista.sort((a, b) => b.total - a.total || a.area.localeCompare(b.area, 'pt-BR'));
  return { topo, areas: lista, equipes };
}

// Rótulo curto para o organograma: apelido; sem apelido, o primeiro nome.
// Nomes repetidos ganham a inicial do sobrenome ("Felipe C.", "Felipe B.").
export function rotulosCurtos(pessoas) {
  const primeiro = p => String(p.nome).trim().split(/\s+/)[0];
  const base = p => p.apelido || primeiro(p);
  const contagem = new Map();
  for (const p of pessoas) contagem.set(norm(base(p)), (contagem.get(norm(base(p))) || 0) + 1);
  const rot = new Map();
  for (const p of pessoas) {
    const b = base(p);
    if (contagem.get(norm(b)) === 1) { rot.set(p.id, b); continue; }
    const sobrenome = nomeCurto(p.nome).split(' ')[1];
    rot.set(p.id, sobrenome && !p.apelido ? `${b} ${sobrenome[0].toUpperCase()}.` : b);
  }
  // Se ainda repetir (mesma inicial), usa o nome curto completo.
  const vistos = new Map();
  for (const [id, r] of rot) vistos.set(r, (vistos.get(r) || 0) + 1);
  for (const p of pessoas) if (vistos.get(rot.get(p.id)) > 1 && !p.apelido) rot.set(p.id, nomeCurto(p.nome));
  return rot;
}

/* Linha do tempo: quem entrou em cada semestre */
export function porSemestre(pessoas) {
  const mapa = new Map();
  const sem = [];
  for (const p of pessoas) {
    const s = semestreDe(p.entrada);
    if (!s) { sem.push(p); continue; }
    if (!mapa.has(s)) mapa.set(s, []);
    mapa.get(s).push(p);
  }
  const grupos = [...mapa].sort((a, b) => a[0].localeCompare(b[0])).map(([semestre, ps]) => ({ semestre, pessoas: ordenarAlfabetico(ps) }));
  return { grupos, sem: ordenarAlfabetico(sem) };
}

/* Jogo: Adivinhe quem é */
export function novaRodada(pessoas, usados = new Set(), rand = Math.random) {
  const validas = pessoas.filter(p => p.nome);
  if (validas.length < 2) return null;
  let candidatos = validas.filter(p => !usados.has(p.id));
  if (!candidatos.length) { usados.clear(); candidatos = validas; }
  const alvo = candidatos[Math.floor(rand() * candidatos.length)];
  const outros = validas.filter(p => p !== alvo && p.nome !== alvo.nome);
  const embaralhar = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const opcoes = embaralhar([alvo, ...embaralhar(outros).slice(0, 3)]);
  usados.add(alvo.id);
  return { alvo, opcoes };
}
