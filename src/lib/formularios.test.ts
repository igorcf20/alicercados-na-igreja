import { describe, expect, it } from 'vitest'
import { contarOpcoes, formulariosIniciais, paraPlanilha, situacaoDe, validarResposta, type CampoDoFormulario, type Formulario } from './formularios'

const campos: CampoDoFormulario[] = [
  { id: 'nome', rotulo: 'Nome', tipo: 'texto', obrigatorio: true },
  { id: 'tel', rotulo: 'Telefone', tipo: 'telefone', obrigatorio: true },
  { id: 'email', rotulo: 'E-mail', tipo: 'email', obrigatorio: false },
  { id: 'turma', rotulo: 'Turma', tipo: 'escolha', obrigatorio: true, opcoes: ['Sábado', 'Domingo'] },
  { id: 'areas', rotulo: 'Áreas', tipo: 'varias', obrigatorio: true, opcoes: ['Recepção', 'Cozinha'] },
]

describe('validarResposta', () => {
  it('aponta cada campo obrigatório vazio', () => {
    const erros = validarResposta(campos, { areas: [] })
    expect(Object.keys(erros).sort()).toEqual(['areas', 'nome', 'tel', 'turma'])
    expect(erros.areas).toMatch(/pelo menos uma/)
  })

  it('aceita respostas completas e ignora opcional vazio', () => {
    const erros = validarResposta(campos, { nome: 'Ana Lima', tel: '(11) 98765-4321', turma: 'Sábado', areas: ['Cozinha'] })
    expect(erros).toEqual({})
  })

  it('recusa telefone sem DDD, e-mail sem domínio e opção que não está na lista', () => {
    const erros = validarResposta(campos, { nome: 'Ana', tel: '98765-4321', email: 'ana@', turma: 'Segunda', areas: ['Cozinha'] })
    expect(Object.keys(erros).sort()).toEqual(['email', 'tel', 'turma'])
  })
})

describe('situacaoDe', () => {
  const base: Formulario = { id: 'x', titulo: 'X', descricao: '', onde: 'site', ativo: true, campos }
  const hoje = new Date('2026-12-16T10:00')

  it('fica aberto até o fim do último dia', () => {
    expect(situacaoDe({ ...base, encerraEm: '2026-12-16' }, hoje)).toBe('aberto')
    expect(situacaoDe({ ...base, encerraEm: '2026-12-15' }, hoje)).toBe('encerrado')
  })

  it('pausado vale mais que o prazo', () => {
    expect(situacaoDe({ ...base, ativo: false, encerraEm: '2027-01-30' }, hoje)).toBe('pausado')
  })
})

describe('resumo e planilha', () => {
  const f = formulariosIniciais.find((x) => x.id === 'voluntarios-natal')!
  const respostas = [
    { id: '1', formulario: f.id, em: '2026-12-10T12:00:00.000Z', membro: '9', valores: { areas: ['Recepção', 'Cozinha'], quando: 'Nos dois dias', pessoas: '2' } },
    { id: '2', formulario: f.id, em: '2026-12-11T12:00:00.000Z', membro: '22', valores: { areas: ['Recepção'], quando: 'Só no dia 24', pessoas: '' } },
  ]

  it('conta as opções marcadas, inclusive nas de várias escolhas', () => {
    const areas = contarOpcoes(f.campos[0], respostas)
    expect(areas.find((o) => o.opcao === 'Recepção')?.vezes).toBe(2)
    expect(areas.find((o) => o.opcao === 'Cozinha')?.vezes).toBe(1)
    expect(areas.find((o) => o.opcao === 'Louvor')?.vezes).toBe(0)
  })

  it('gera planilha com cabeçalho, nome do membro e ponto e vírgula', () => {
    const csv = paraPlanilha(f, respostas, (id) => ({ '9': 'Samuel Rocha', '22': 'Sara Quintela' })[id])
    const linhas = csv.replace('﻿', '').split('\r\n')
    expect(linhas).toHaveLength(3)
    expect(linhas[0]).toBe('Recebida em;Membro;Onde você quer servir;Disponibilidade;Quantas pessoas da sua casa vêm servir')
    expect(linhas[1]).toContain(';Samuel Rocha;Recepção, Cozinha;Nos dois dias;2')
  })

  it('protege células com ponto e vírgula ou aspas', () => {
    const g: Formulario = { ...f, onde: 'site', campos: [{ id: 'obs', rotulo: 'Obs', tipo: 'paragrafo', obrigatorio: false }] }
    const csv = paraPlanilha(g, [{ id: '1', formulario: g.id, em: '2026-12-10T12:00:00.000Z', valores: { obs: 'sim; e "talvez"' } }], () => undefined)
    expect(csv).toContain('"sim; e ""talvez"""')
  })
})
