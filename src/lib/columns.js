import { normCol } from './normalize.js';

// Campos que a plataforma conhece e os nomes de coluna que aceita.
// A ordem importa: campos mais específicos vêm antes dos genéricos.
export const CAMPOS = [
  { k: 'nome', rot: 'Nome completo', sin: ['nome', 'nome completo', 'nome do membro', 'membro', 'pessoa', 'name', 'full name', 'integrante', 'colaborador'] },
  { k: 'apelido', rot: 'Apelido', sin: ['apelido', 'como prefere ser chamado', 'como gosta de ser chamado', 'nome social', 'nickname', 'nick', 'vulgo'] },
  { k: 'email', rot: 'E-mail', sin: ['email', 'e mail', 'email institucional', 'e mail institucional', 'correio', 'mail', 'endereco de email'] },
  { k: 'telefone', rot: 'Número', sin: ['telefone', 'numero', 'celular', 'whatsapp', 'whats', 'zap', 'contato', 'fone', 'phone', 'tel', 'numero de telefone'] },
  { k: 'cargo', rot: 'Cargo', sin: ['cargo', 'cargo atual', 'funcao', 'papel', 'posicao', 'role', 'atribuicao'] },
  { k: 'gestor', rot: 'Gestor', sin: ['gestor', 'gestora', 'gestor direto', 'gestor imediato', 'responde a', 'reporta a', 'reporta para', 'lider direto', 'superior', 'superior imediato', 'chefe', 'gerente responsavel'] },
  { k: 'cargosAnteriores', rot: 'Cargos anteriores', sin: ['cargos anteriores', 'cargo anterior', 'historico de cargos', 'cargos passados', 'trajetoria', 'trajetoria no citi', 'ja foi'] },
  { k: 'cargoFuturo', rot: 'Cargo futuro', sin: ['cargo futuro', 'proximo cargo', 'cargo previsto', 'futuro cargo', 'cargo planejado'] },
  { k: 'area', rot: 'Área', sin: ['area', 'setor', 'nucleo', 'departamento', 'diretoria', 'time', 'equipe', 'squad'] },
  { k: 'curso', rot: 'Curso', sin: ['curso', 'graduacao', 'course', 'formacao'] },
  { k: 'periodo', rot: 'Período', sin: ['periodo', 'semestre', 'periodo atual'] },
  { k: 'entrada', rot: 'No CITi desde', sin: ['entrada', 'entrada no citi', 'ingresso', 'data de entrada', 'data de ingresso', 'desde', 'membro desde'] },
  { k: 'aniversario', rot: 'Aniversário', sin: ['aniversario', 'nascimento', 'data de nascimento', 'birthday'] },
  { k: 'linkedin', rot: 'LinkedIn', sin: ['linkedin', 'perfil linkedin', 'perfil no linkedin'] },
  { k: 'github', rot: 'GitHub', sin: ['github', 'git', 'perfil github'] },
  { k: 'instagram', rot: 'Instagram', sin: ['instagram', 'insta', 'ig'] },
  { k: 'habilidades', rot: 'Habilidades', sin: ['habilidades', 'skills', 'competencias', 'ferramentas', 'stack', 'tecnologias'] },
  { k: 'projetos', rot: 'Projetos atuais', sin: ['projetos atuais', 'projeto atual', 'projetos', 'projeto', 'alocacao', 'alocado em', 'alocada em', 'clientes'] },
  { k: 'historico', rot: 'Projetos anteriores', sin: ['projetos anteriores', 'projetos passados', 'historico de projetos', 'historico', 'ja participou', 'projetos concluidos'] },
  { k: 'sobre', rot: 'Sobre', sin: ['sobre', 'bio', 'descricao', 'curiosidade', 'fun fact', 'sobre mim'] },
  { k: 'foto', rot: 'Foto', sin: ['foto', 'imagem', 'avatar', 'photo', 'url da foto'] },
];

// Devolve {mapa: {campo: índice}, outras: [índices não reconhecidos]}.
export function mapearColunas(cabecalho) {
  const mapa = {};
  const usadas = new Set();
  const cab = cabecalho.map(c => normCol(c));
  // "Cargo 2027", "Cargo em 2027", "Cargo previsto para 2027" -> cargo futuro.
  cab.forEach((n, i) => {
    if (!('cargoFuturo' in mapa) && /^(cargo|funcao)\b.*\b20\d\d$/.test(n)) { mapa.cargoFuturo = i; usadas.add(i); }
  });
  // 1ª passada: nome idêntico a um sinônimo.
  cab.forEach((n, i) => {
    if (usadas.has(i)) return;
    for (const f of CAMPOS) {
      if (!(f.k in mapa) && f.sin.includes(n)) { mapa[f.k] = i; usadas.add(i); break; }
    }
  });
  // 2ª passada: o nome da coluna contém um sinônimo (ex.: "Área de atuação").
  cab.forEach((n, i) => {
    if (usadas.has(i) || !n) return;
    // Vence o sinônimo mais longo ("projetos anteriores" ganha de "projetos").
    const pad = ' ' + n + ' ';
    let melhor = null, tam = 0;
    for (const f of CAMPOS) {
      if (f.k in mapa) continue;
      for (const s of f.sin) if (s.length > tam && pad.includes(' ' + s + ' ')) { melhor = f; tam = s.length; }
    }
    if (melhor) { mapa[melhor.k] = i; usadas.add(i); }
  });
  const outras = cabecalho.map((_, i) => i).filter(i => !usadas.has(i) && String(cabecalho[i] ?? '').trim());
  return { mapa, outras };
}

// Ano escrito no cabeçalho do cargo futuro ("Cargo 2027" -> "2027").
export const anoDoCabecalho = c => String(c ?? '').match(/\b(20\d\d)\b/)?.[1] ?? '';

export const rotuloDe = k => CAMPOS.find(f => f.k === k)?.rot ?? k;
