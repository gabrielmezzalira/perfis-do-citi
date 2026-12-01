import { describe, it, expect } from 'vitest';
import { parseData, duracao, semestreDe, tempoDeCasa, formatarMes } from '../src/lib/dates.js';
import { diaMes, ehAniversario, aniversariantesHoje, aniversariantesDoMes, garantirAniversariante } from '../src/lib/birthday.js';
import { dividirItens, parseProjeto, separarProjetos, projetoParaTexto } from '../src/lib/projects.js';
import { indiceHabilidades, quemSabe, nivelCargo, trilhaDe, organograma, porSemestre, novaRodada, rotulosCurtos, NIVEIS, resolverGestores } from '../src/lib/explore.js';
import { trajetoria, periodoCargo } from '../src/lib/cargos.js';
import { filtrar, cursosDe, periodosDe } from '../src/lib/search.js';
import { mapearColunas } from '../src/lib/columns.js';
import { paraCSV } from '../src/lib/export.js';
import { lerCSV, linhasParaPessoas } from '../src/lib/parse.js';
import { carregarBase } from '../src/lib/store.js';

const HOJE = new Date(2026, 11, 1); // 01/12/2026

describe('datas', () => {
  it.each([
    ['21/08/2023', { ano: 2023, mes: 8 }], ['08/2023', { ano: 2023, mes: 8 }], ['2023', { ano: 2023, mes: 1 }],
    ['2023.2', { ano: 2023, mes: 7 }], ['2023-08-21', { ano: 2023, mes: 8 }], ['ago 2023', { ano: 2023, mes: 8 }], ['Março/2024', { ano: 2024, mes: 3 }],
  ])('parseData(%s)', (s, esperado) => expect(parseData(s)).toEqual(esperado));
  it('inválidas', () => { expect(parseData('13/2024')).toBeNull(); expect(parseData('abc')).toBeNull(); expect(parseData('')).toBeNull(); });
  it('duração', () => { expect(duracao(0)).toBe('menos de 1 mês'); expect(duracao(1)).toBe('1 mês'); expect(duracao(15)).toBe('1 ano e 3 meses'); expect(duracao(24)).toBe('2 anos'); });
  it('semestre e tempo de casa', () => {
    expect(semestreDe('21/08/2023')).toBe('2023.2');
    expect(tempoDeCasa({ entrada: '01/12/2025' }, HOJE)).toBe(12);
    expect(tempoDeCasa({ entrada: '' }, HOJE)).toBeNull();
    expect(formatarMes({ ano: 2025, mes: 3 })).toBe('mar 2025');
  });
});

describe('aniversário', () => {
  it('formatos', () => { expect(diaMes('01/12')).toEqual({ dia: 1, mes: 12 }); expect(diaMes('2003-12-01')).toEqual({ dia: 1, mes: 12 }); expect(diaMes('31/02/2003')).toEqual({ dia: 31, mes: 2 }); expect(diaMes('x')).toBeNull(); });
  it('é hoje', () => {
    expect(ehAniversario({ aniversario: '01/12/2004' }, HOJE)).toBe(true);
    expect(ehAniversario({ aniversario: '02/12' }, HOJE)).toBe(false);
  });
  it('base fictícia sempre tem alguém fazendo aniversário hoje', () => {
    expect(aniversariantesHoje(carregarBase().pessoas).map(p => p.apelido)).toContain('Nico');
  });
  it('do mês, ordenado por dia', () => {
    const r = aniversariantesDoMes([{ aniversario: '20/12' }, { aniversario: '03/12' }, { aniversario: '03/11' }], HOJE);
    expect(r.map(([, d]) => d.dia)).toEqual([3, 20]);
  });
});

describe('projetos', () => {
  it('divide sem quebrar parênteses', () => expect(dividirItens('A (01/2024 - 03/2024), B; C | D')).toEqual(['A (01/2024 - 03/2024)', 'B', 'C', 'D']));
  it('parse completo', () => expect(parseProjeto('Portal Usina · Gerente (03/2025 - atual)')).toMatchObject({ nome: 'Portal Usina', papel: 'Gerente', inicio: { ano: 2025, mes: 3 }, fim: null, atual: true }));
  it('parse fechado e com "a"', () => expect(parseProjeto('Site / Dev (jan 2024 a jun 2024)')).toMatchObject({ nome: 'Site', papel: 'Dev', fim: { ano: 2024, mes: 6 }, atual: false }));
  it('sem datas', () => expect(parseProjeto('Hub', { atualPadrao: false })).toMatchObject({ nome: 'Hub', inicio: null, atual: false }));
  it('separa atuais e anteriores, ordena e calcula duração', () => {
    const { atuais, anteriores } = separarProjetos({
      projetos: 'A (03/2025 - atual); B (01/2024 - 06/2024); C (01/2026 - 12/2026)',
      historico: 'D (01/2023 - 12/2023)',
    }, HOJE);
    expect(atuais.map(x => x.nome)).toEqual(['C', 'A']);
    expect(atuais.find(x => x.nome === 'A').meses).toBe(21);
    expect(anteriores.map(x => x.nome)).toEqual(['B', 'D']);
    expect(anteriores[0].meses).toBe(5);
  });
  it('volta para texto', () => expect(projetoParaTexto(parseProjeto('X · Dev (03/2025 - atual)'))).toBe('X · Dev (03/2025 - atual)'));
  it('colunas atuais/anteriores reconhecidas, inclusive com sufixo', () => {
    const { mapa } = mapearColunas(['Nome', 'Projetos anteriores (com datas)', 'Alocado em']);
    expect(mapa).toMatchObject({ historico: 1, projetos: 2 });
  });
  it('toda pessoa da base tem projeto atual com data', () => {
    for (const p of carregarBase().pessoas) expect(separarProjetos(p, HOJE).atuais[0]?.inicio, p.nome).toBeTruthy();
  });
});

describe('explorar', () => {
  const { pessoas } = carregarBase();
  it('quem sabe python', () => {
    const py = indiceHabilidades(pessoas).find(h => h.chave === 'python');
    expect(py.pessoas.length).toBeGreaterThanOrEqual(3);
    expect(quemSabe(pessoas, 'python').map(p => p.apelido)).toContain('Gabi');
  });
  it('níveis de cargo', () => {
    expect(nivelCargo('Presidente')).toBe(0);
    expect(nivelCargo('Diretora de Pessoas')).toBe(1);
    expect(nivelCargo('Gerente de Projetos')).toBe(3);
    expect(nivelCargo('Trainee')).toBe(5);
    expect(nivelCargo('Diretor Institucional (CEO)')).toBe(0);
    expect(nivelCargo('Diretora de Operações (COO)')).toBe(1);
    expect(nivelCargo('Head de Inovação')).toBe(3);
    expect(nivelCargo('Líder de Dados')).toBe(2);
    expect(nivelCargo('Especialista em Produto')).toBe(4);
    expect(nivelCargo('Relationship Manager')).toBe(4);
    expect(nivelCargo('Pessoa Desenvolvedora')).toBe(5);
  });
  it('trilhas', () => {
    expect(trilhaDe('Gerente de Dados')).toBe('Dados');
    expect(trilhaDe('Pessoa Desenvolvedora')).toBe('Software');
    expect(trilhaDe('Líder de Desenvolvimento')).toBe('Software');
    expect(trilhaDe('Gerente de Contas-Chave')).toBe('Comercial');
    expect(trilhaDe('Gerente de CS')).toBe('Customer Success');
    expect(trilhaDe('Customer Success')).toBe('Customer Success');
    expect(nivelCargo('Gerente Comercial')).toBe(2);
    expect(nivelCargo('Gerente de Contas-Chave')).toBe(3);
    expect(trilhaDe('Analista de Gente e Gestão')).toBe('');
    expect(trilhaDe('Tech Lead')).toBe('Software');
    expect(nivelCargo('Conselheira')).toBe(0);
  });
  it('organograma em trilhas (estrutura da planilha 2026)', () => {
    const ps = [
      ['Ana', 'Institucional', 'Diretor Institucional (CEO)'], ['Bia', 'Soluções', 'Diretor de Soluções (CTO)'],
      ['Caio', 'Soluções', 'Gerente de Dados'], ['Duda', 'Soluções', 'Líder de Dados'], ['Enzo', 'Soluções', 'Analista de Dados'],
      ['Fê', 'Soluções', 'Pessoa Desenvolvedora'], ['Gil', 'Soluções', 'Gerente de Software'],
    ].map(([nome, area, cargo]) => ({ nome, area, cargo, id: nome }));
    const o = organograma(ps);
    expect(o.topo.map(p => p.nome)).toEqual(['Ana']);
    const sol = o.areas.find(a => a.area === 'Soluções');
    expect(sol.diretoria.map(p => p.nome)).toEqual(['Bia']);
    const dados = sol.trilhas.find(t => t.trilha === 'Dados');
    expect(dados.niveis.map(([n, l]) => [n, l.map(p => p.nome)])).toEqual([[2, ['Duda']], [3, ['Caio']], [5, ['Enzo']]]);
    expect(sol.trilhas.find(t => t.trilha === 'Software').total).toBe(2);
  });
  it('organograma', () => {
    const o = organograma(pessoas);
    expect(o.topo.map(p => p.apelido)).toEqual(['Isa']);
    const tec = o.areas.find(a => a.area === 'Tecnologia');
    expect(tec.diretoria.map(p => p.apelido)).toEqual(['PH']);
    expect(o.areas.find(a => a.area === 'Diretoria Executiva')).toBeUndefined();
    const total = o.topo.length + o.areas.reduce((n, a) => n + a.total, 0);
    expect(total).toBe(pessoas.length);
  });
  it('linha do tempo por semestre', () => {
    const { grupos } = porSemestre(pessoas);
    expect(grupos[0].semestre).toBe('2022.1');
    expect(grupos.reduce((n, g) => n + g.pessoas.length, 0)).toBe(pessoas.length);
  });
  it('jogo: 4 opções distintas com a resposta, sem repetir até acabar', () => {
    const usados = new Set();
    const vistos = new Set();
    for (let i = 0; i < pessoas.length; i++) {
      const r = novaRodada(pessoas, usados);
      expect(r.opcoes).toHaveLength(4);
      expect(r.opcoes).toContain(r.alvo);
      expect(new Set(r.opcoes).size).toBe(4);
      vistos.add(r.alvo.id);
    }
    expect(vistos.size).toBe(pessoas.length);
    expect(novaRodada(pessoas.slice(0, 1))).toBeNull();
  });
});

describe('filtros combinados', () => {
  const { pessoas } = carregarBase();
  it('curso + período', () => {
    const r = filtrar(pessoas, { curso: 'Ciência da Computação', periodo: '5' }, HOJE);
    expect(r.map(p => p.apelido)).toEqual(['JP']);
  });
  it('veteranos', () => {
    const r = filtrar(pessoas, { tempo: 'veterano' }, HOJE);
    expect(r.length).toBeGreaterThan(0);
    expect(r.every(p => /2022|2023/.test(p.entrada) || p.entrada.endsWith('2024'))).toBe(true);
  });
  it('listas de opções', () => {
    expect(cursosDe(pessoas)[0]).toBe('Administração');
    expect(periodosDe(pessoas)).toEqual([2, 3, 4, 5, 6, 7, 8, 9]);
  });
});

describe('exportar CSV', () => {
  it('ida e volta preserva os dados', () => {
    const { pessoas } = carregarBase();
    const volta = linhasParaPessoas(lerCSV(paraCSV(pessoas))).pessoas;
    expect(volta).toHaveLength(pessoas.length);
    const a = pessoas[0], b = volta.find(p => p.email === a.email);
    for (const k of ['nome', 'apelido', 'telefone', 'projetos', 'historico', 'sobre']) expect(b[k]).toBe(a[k]);
  });
});

describe('trajetória de cargos', () => {
  it('colunas "Cargos anteriores" e "Cargo 2027"', () => {
    const { pessoas, relatorio } = linhasParaPessoas([
      ['Nome', 'Cargo', 'Cargos anteriores', 'Cargo 2027'],
      ['Ana', 'Gerente de Dados', 'Analista de Dados (2024.1 - 2024.2); Líder de Dados (2025.1 - 2025.2)', 'Diretora de Soluções'],
      ['Bia', 'Analista', '', ''],
    ]);
    expect(relatorio.find(r => r.coluna === 'Cargo 2027').campo).toBe('Cargo futuro');
    const t = trajetoria(pessoas[0]);
    expect(t.anteriores.map(x => x.cargo)).toEqual(['Líder de Dados', 'Analista de Dados']);
    expect(t.anteriores[0].inicio).toEqual({ ano: 2025, mes: 1 });
    expect(t.futuro).toEqual({ cargo: 'Diretora de Soluções', ano: '2027' });
    expect(trajetoria(pessoas[1])).toEqual({ anteriores: [], atual: 'Analista', futuro: null });
    expect(periodoCargo(t.anteriores[0])).toBe('2025.1 a 2025.2');
  });
  it('"Cargo em 2028" e "Próximo cargo" também', () => {
    expect(mapearColunas(['Nome', 'Cargo', 'Cargo em 2028']).mapa.cargoFuturo).toBe(2);
    expect(mapearColunas(['Nome', 'Cargo', 'Próximo cargo']).mapa.cargoFuturo).toBe(2);
    expect(mapearColunas(['Nome', 'Cargo atual']).mapa.cargo).toBe(1);
  });
  it('CSV exportado mantém o ano no cabeçalho', () => {
    const { pessoas } = linhasParaPessoas([['Nome', 'Cargo 2027'], ['Ana', 'Diretora']]);
    expect(paraCSV(pessoas)).toContain('Cargo 2027');
  });
});

describe('organograma: liderança acima de gerência e rótulos curtos', () => {
  it('ordem dos níveis', () => expect(NIVEIS.indexOf('Liderança')).toBeLessThan(NIVEIS.indexOf('Gerência')));
  it('apelido, primeiro nome e desempate', () => {
    const ps = [
      { id: 1, nome: 'Ana Beatriz Lima', apelido: 'Bia' },
      { id: 2, nome: 'Felipe de Souza Costa' },
      { id: 3, nome: 'Felipe Brito' },
      { id: 4, nome: 'Davi Peixoto' },
      { id: 5, nome: 'Lucas Carvalho' }, { id: 6, nome: 'Lucas Cunha' },
    ];
    const r = rotulosCurtos(ps);
    expect([...r.values()]).toEqual(['Bia', 'Felipe S.', 'Felipe B.', 'Davi', 'Lucas Carvalho', 'Lucas Cunha']);
  });
});

describe('coluna Gestor', () => {
  const linhas = [
    ['Nome', 'E-mail', 'Área', 'Cargo', 'Responde a'],
    ['Daniel Martins', 'd@x', 'Institucional', 'Diretor Institucional (CEO)', ''],
    ['Francisco Faustino', 'f@x', 'Institucional', 'Gerente Institucional', 'Daniel Martins'],
    ['Victor Nunes', 'v@x', 'Negócios', 'Relationship Manager', 'Francisco Faustino'],
    ['Carla Comercial', 'c@x', 'Negócios', 'Gerente Comercial', ''],
    ['Rafael Dias', 'r@x', 'Negócios', 'Gerente de Contas-Chave', ''],
    ['Tiago Lucena', 't@x', 'Negócios', 'Gerente de Contas', ''],
    ['Ana A', 'a@x', 'X', 'Analista', 'b@x'], ['Bia B', 'b@x', 'X', 'Analista', 'a@x'],
  ];
  const { pessoas, relatorio } = linhasParaPessoas(linhas);
  it('reconhece "Responde a"', () => expect(relatorio.find(r => r.coluna === 'Responde a').campo).toBe('Gestor'));
  it('resolve por nome e email e quebra ciclos', () => {
    const g = resolverGestores(pessoas);
    expect(g.get('v@x').nome).toBe('Francisco Faustino');
    expect(g.has('a@x') && g.has('b@x')).toBe(false);
  });
  it('pendura a pessoa abaixo do gestor, mesmo em outra área', () => {
    const o = organograma(pessoas);
    expect(o.equipes.get('f@x').map(p => p.nome)).toEqual(['Victor Nunes']);
    const neg = o.areas.find(a => a.area === 'Negócios');
    const com = neg.trilhas.find(t => t.trilha === 'Comercial');
    expect(com.niveis.map(([n, l]) => [NIVEIS[n], l.map(p => p.nome)])).toEqual([
      ['Liderança', ['Carla Comercial']], ['Gerência', ['Rafael Dias', 'Tiago Lucena']],
    ]);
    expect(o.areas.find(a => a.area === 'Institucional').total).toBe(2);
  });
});

describe('aniversário de exemplo', () => {
  const ps = ['a', 'b', 'c', 'd'].map(id => ({ id, nome: id.toUpperCase(), aniversario: '' }));
  it('sem aniversariante: escolhe uma pessoa, marca como exemplo', () => {
    const r = garantirAniversariante(ps, HOJE);
    const hoje = aniversariantesHoje(r, HOJE);
    expect(hoje).toHaveLength(1);
    expect(hoje[0]).toMatchObject({ aniversario: '01/12', aniversarioExemplo: true });
    expect(ps.every(p => !p.aniversario)).toBe(true); // não altera o original
  });
  it('mesma pessoa no mesmo dia, independente da ordem', () => {
    const a = aniversariantesHoje(garantirAniversariante(ps, HOJE), HOJE)[0].id;
    const b = aniversariantesHoje(garantirAniversariante([...ps].reverse(), HOJE), HOJE)[0].id;
    expect(a).toBe(b);
  });
  it('prefere a pessoa configurada (Gabriella, de Inovação)', () => {
    const comGabi = [...ps, { id: 'gabriellaoliveira@citi.org', email: 'gabriellaoliveira@citi.org', nome: 'Gabriella Giovana Oliveira', aniversario: '' }];
    expect(aniversariantesHoje(garantirAniversariante(comGabi, HOJE), HOJE).map(p => p.nome)).toEqual(['Gabriella Giovana Oliveira']);
  });
  it('com aniversariante real, não inventa', () => {
    const real = [...ps, { id: 'e', nome: 'E', aniversario: '01/12/2000' }];
    const r = garantirAniversariante(real, HOJE);
    expect(r).toBe(real);
    expect(r.some(p => p.aniversarioExemplo)).toBe(false);
  });
});
