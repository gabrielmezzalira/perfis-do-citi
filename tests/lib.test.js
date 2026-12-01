import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import * as XLSX from 'xlsx';
import { norm, arrumaNome, iniciais, formatarTelefone, letraDe, nomeCurto } from '../src/lib/normalize.js';
import { mapearColunas } from '../src/lib/columns.js';
import { lerCSV, lerXLSX, linhasParaPessoas, ErroPlanilha } from '../src/lib/parse.js';
import { buscar, ordenarAlfabetico, acharPorEmail, filtrarArea, areasDe, agruparPorLetra } from '../src/lib/search.js';
import { mailtoHref, whatsappHref, telHref, urlRede, vcard } from '../src/lib/contact.js';
import { avatarSVG } from '../src/lib/avatar.js';
import { carregarBase } from '../src/lib/store.js';

describe('normalize', () => {
  it('tira acento e caixa', () => expect(norm('  Área de ATUAÇÃO ')).toBe('area de atuacao'));
  it('arruma nome em caixa alta', () => expect(arrumaNome('  ANA DE SOUZA  ')).toBe('Ana de Souza'));
  it('mantém nome já bem escrito', () => expect(arrumaNome('João McDonald')).toBe('João McDonald'));
  it('nome curto pula preposição', () => { expect(nomeCurto('Felipe de Souza Lima')).toBe('Felipe Souza'); expect(nomeCurto('Ana')).toBe('Ana'); });
  it('iniciais ignoram preposição', () => expect(iniciais('Maria da Silva')).toBe('MS'));
  it('formata celular com DDI', () => expect(formatarTelefone('+55 (81) 99876-1203')).toBe('(81) 99876-1203'));
  it('formata fixo', () => expect(formatarTelefone('8133334444')).toBe('(81) 3333-4444'));
  it('letra agrupa acentos', () => { expect(letraDe('Ítalo')).toBe('I'); expect(letraDe('2Pac')).toBe('#'); });
});

describe('mapearColunas', () => {
  it('reconhece sinônimos e nomes com acento/pontuação', () => {
    const { mapa, outras } = mapearColunas(['E-mail institucional', 'Nome do membro', 'Função', 'Núcleo', 'Celular', 'Como prefere ser chamado', 'Semestre', 'Time do coração']);
    expect(mapa).toMatchObject({ email: 0, nome: 1, cargo: 2, area: 3, telefone: 4, apelido: 5, periodo: 6 });
    expect(outras).toEqual([7]);
  });
  it('2ª passada: coluna contém o sinônimo', () => {
    expect(mapearColunas(['Nome', 'Área de atuação']).mapa.area).toBe(1);
  });
});

describe('lerCSV', () => {
  it('detecta vírgula e respeita aspas', () => {
    expect(lerCSV('nome,skills\n"Ana","a, b"\n')).toEqual([['nome', 'skills'], ['Ana', 'a, b']]);
  });
  it('lida com BOM e CRLF', () => {
    expect(lerCSV('﻿nome;email\r\nAna;a@x.com\r\n')).toEqual([['nome', 'email'], ['Ana', 'a@x.com']]);
  });
});

describe('Planilha B (.csv bagunçado)', () => {
  const { pessoas, relatorio } = linhasParaPessoas(lerCSV(readFileSync(new URL('./fixtures/planilha-b.csv', import.meta.url), 'utf8')));
  it('ignora linha vazia e normaliza', () => {
    expect(pessoas).toHaveLength(3);
    const c = pessoas.find(p => p.apelido === 'Cami');
    expect(c).toMatchObject({ nome: 'Camila Torres', area: 'Pessoas', periodo: '8', telefone: '(81) 99876-1203', email: 'camila.torres@example.com' });
  });
  it('guarda colunas desconhecidas como extras', () => {
    expect(pessoas.find(p => p.apelido === 'Brunão').extras).toEqual([['Time do coração', 'Náutico']]);
  });
  it('desescapa aspas duplas', () => expect(pessoas.find(p => p.apelido === 'Bia').habilidades).toBe('Gestão "ágil"'));
  it('relatório mostra mapeamento', () => {
    expect(relatorio.find(r => r.coluna === 'WhatsApp').campo).toBe('Número');
    expect(relatorio.find(r => r.coluna === 'Time do coração').campo).toBeNull();
  });
});

describe('Planilha A (.xlsx, outras colunas e ordem)', () => {
  it('lê xlsx e mapeia', async () => {
    const ws = XLSX.utils.aoa_to_sheet([
      ['Departamento', 'Nome Completo', 'Cargo', 'Email', 'Período atual', 'Curso', 'Telefone', 'Data de ingresso'],
      ['Dados', 'GABRIELA ROCHA', 'Analista de Dados', 'Gabriela.Rocha@Example.com', '6º', 'Estatística', '81998761207', '21/08/2023'],
    ]);
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Membros');
    const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
    const { pessoas } = linhasParaPessoas(await lerXLSX(buf));
    expect(pessoas[0]).toMatchObject({ nome: 'Gabriela Rocha', area: 'Dados', email: 'gabriela.rocha@example.com', periodo: '6º', entrada: '21/08/2023', telefone: '(81) 99876-1207', id: 'gabriela.rocha@example.com' });
  });
});

describe('erros de planilha', () => {
  it('vazia', () => expect(() => linhasParaPessoas([['nome']])).toThrow(ErroPlanilha));
  it('sem coluna de nome', () => expect(() => linhasParaPessoas([['cargo'], ['Dev']])).toThrow(/coluna de nome/));
  it('ids únicos mesmo sem email', () => {
    const { pessoas } = linhasParaPessoas([['nome'], ['Ana'], ['Ana']]);
    expect(new Set(pessoas.map(p => p.id)).size).toBe(2);
  });
});

describe('busca', () => {
  const { pessoas } = carregarBase();
  it('base fictícia tem todos os campos pedidos', () => {
    for (const p of pessoas) for (const k of ['nome', 'apelido', 'email', 'telefone', 'cargo', 'periodo', 'curso']) expect(p[k], `${p.nome}.${k}`).toBeTruthy();
  });
  it('ordem alfabética pt-BR', () => {
    const nomes = ordenarAlfabetico(pessoas).map(p => p.nome);
    expect(nomes[0]).toBe('Ana Beatriz Lima');
    expect(nomes.indexOf('Wesley Tavares')).toBeLessThan(nomes.indexOf('Yasmin Arruda'));
  });
  it('busca por email retorna a pessoa', () => {
    expect(buscar(pessoas, 'samuel.vieira@example.com').map(p => p.nome)).toEqual(['Samuel Vieira']);
    expect(acharPorEmail(pessoas, ' SAMUEL.VIEIRA@example.com ').nome).toBe('Samuel Vieira');
  });
  it('busca por apelido, sem acento, multi-termo', () => {
    expect(buscar(pessoas, 'lucao').map(p => p.apelido)).toEqual(['Lucão']);
    expect(buscar(pessoas, 'design ux').map(p => p.nome)).toEqual(['Olívia Pacheco']);
  });
  it('busca por número', () => expect(buscar(pessoas, '99876-1210')[0].nome).toBe('João Pedro Albuquerque'));
  it('filtro por área e lista de áreas', () => {
    expect(filtrarArea(pessoas, 'Dados').every(p => p.area === 'Dados')).toBe(true);
    expect(areasDe(pessoas)).toContain('Diretoria Executiva');
  });
  it('agrupa por letra', () => expect(agruparPorLetra(pessoas)[0][0]).toBe('A'));
});

describe('contato', () => {
  const p = { nome: 'Ana Beatriz Lima', apelido: 'Bia', email: 'ana.lima@example.com', telefone: '(81) 99876-1201', cargo: 'GP' };
  it('mailto com assunto e saudação', () => {
    const h = mailtoHref(p);
    expect(h.startsWith('mailto:ana.lima@example.com?')).toBe(true);
    expect(decodeURIComponent(h)).toContain('Oi, Bia!');
    expect(h).not.toContain('+');
  });
  it('mailto nulo sem email válido', () => expect(mailtoHref({ ...p, email: 'x' })).toBeNull());
  it('whatsapp e tel', () => {
    expect(whatsappHref(p)).toBe('https://wa.me/5581998761201');
    expect(telHref(p)).toBe('tel:+5581998761201');
  });
  it('urls de redes', () => {
    expect(urlRede('github', '@lipe')).toBe('https://github.com/lipe');
    expect(urlRede('linkedin', 'linkedin.com/in/ana')).toBe('https://linkedin.com/in/ana');
  });
  it('vcard', () => expect(vcard(p)).toContain('NICKNAME:Bia'));
});

describe('avatar', () => {
  it('determinístico e diferente por pessoa', () => {
    expect(avatarSVG('a@x.com')).toBe(avatarSVG('a@x.com'));
    expect(avatarSVG('a@x.com')).not.toBe(avatarSVG('b@x.com'));
    expect(avatarSVG('a')).toMatch(/^<svg[\s\S]*<\/svg>$/);
  });
});

describe('planilha modelo', () => {
  it('todos os rótulos do modelo voltam para o próprio campo', async () => {
    const { CAMPOS } = await import('../src/lib/columns.js');
    const { mapa } = mapearColunas(CAMPOS.map(f => f.rot));
    CAMPOS.forEach((f, i) => expect(mapa[f.k], f.rot).toBe(i));
  });
});
