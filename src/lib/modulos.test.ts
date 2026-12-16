import { describe, expect, it } from 'vitest'
import { membrosIniciais } from '../data/igreja'
import { descreverPublico, recebe } from './avisos'
import { idade, mesmoCodigo, novoCodigo, presentes, rotuloDeIdade, salaPara, type Entrada } from './criancas'
import { gruposDe } from './dados'
import { alerta, planilhaDeVisitantes, presencasDe, proximaEtapa, resumo, situacaoDoContato, visitantesIniciais, type Visitante } from './visitantes'

const hoje = new Date(2026, 11, 16, 15, 0)

describe('ministério infantil', () => {
  it('conta a idade só depois do aniversário', () => {
    expect(idade('2020-12-17', hoje)).toBe(5)
    expect(idade('2020-12-16', hoje)).toBe(6)
    expect(rotuloDeIdade('2026-08-10', hoje)).toBe('4 meses')
    expect(rotuloDeIdade('2025-12-01', hoje)).toBe('1 ano')
  })

  it('manda cada idade para a sala certa e ninguém acima de 11 anos', () => {
    expect(salaPara('2026-01-01', hoje)?.id).toBe('bercario')
    expect(salaPara('2023-06-01', hoje)?.id).toBe('maternal')
    expect(salaPara('2019-12-16', hoje)?.id).toBe('primarios')
    expect(salaPara('2014-01-01', hoje)).toBeUndefined()
  })

  it('não repete código no mesmo dia e evita letras confusas', () => {
    const sorteios = [0, 0, 0, 0, 0.5, 0.5]
    const codigo = novoCodigo(['A10'], () => sorteios.shift() ?? 0.9)
    expect(codigo).not.toBe('A10')
    for (let i = 0; i < 200; i++) expect(novoCodigo([])).toMatch(/^[ABCDEFGHJKLMNPRSTUVWXZ][1-9]\d$/)
  })

  it('confere o código sem ligar para espaço ou maiúscula', () => {
    const e: Entrada = { crianca: 'c1', sala: 'jardim', codigo: 'K38', entrada: '', quem: '3' }
    expect(mesmoCodigo(e, ' k 38 ')).toBe(true)
    expect(mesmoCodigo(e, 'K83')).toBe(false)
    expect(presentes({ c1: e, c2: { ...e, crianca: 'c2', saida: 'x' } })).toHaveLength(1)
  })
})

describe('visitantes', () => {
  const base = visitantesIniciais(hoje)
  const v = (id: string) => base.find((x) => x.id === id)!

  it('avisa quem está sem contato há 3 dias ou mais', () => {
    expect(alerta(v('v1'), hoje)).toBe('Sem contato há 4 dias')
    expect(alerta(v('v2'), hoje)).toBeNull()
  })

  it('avisa quem não voltou em duas semanas e quem não tem responsável', () => {
    expect(alerta({ ...v('v4'), proximoContato: undefined }, hoje)).toBe('Não voltou em 17 dias')
    const semNinguem: Visitante = { ...v('v5'), responsavel: undefined }
    expect(alerta(semNinguem, hoje)).toBe('Sem ninguém acompanhando')
  })

  it('não cobra quem já é membro ou teve o acompanhamento encerrado', () => {
    expect(alerta(v('v8'), hoje)).toBeNull()
    expect(alerta({ ...v('v1'), etapa: 'membro' }, hoje)).toBeNull()
    expect(proximaEtapa('classe')).toBe('membro')
    expect(proximaEtapa('membro')).toBeUndefined()
  })
})

describe('gestão de visitantes', () => {
  const base = visitantesIniciais(hoje)
  const v = (id: string) => base.find((x) => x.id === id)!

  it('o contato marcado e atrasado vem antes dos outros alertas', () => {
    expect(alerta(v('v4'), hoje)).toBe('Contato atrasado há 2 dias')
    expect(situacaoDoContato(v('v3'), hoje)).toEqual({ dias: 0, atrasado: false, hoje: true })
    expect(situacaoDoContato(v('v1'), hoje)).toBeNull()
  })

  it('conta a primeira visita como presença, sem repetir dias', () => {
    expect(presencasDe(v('v1'))).toEqual([v('v1').primeiraVisita])
    expect(presencasDe({ ...v('v1'), presencas: [v('v1').primeiraVisita, '2026-12-13'] })).toHaveLength(2)
  })

  it('resume o mês e o ano', () => {
    expect(resumo(base, hoje)).toEqual({ novos30: 5, voltaram30: 1, membrosNoAno: 0, contatosHoje: 1 })
  })

  it('monta a planilha com cabeçalho e uma linha por pessoa', () => {
    const linhas = planilhaDeVisitantes(base, () => 'Samuel Rocha').split('\r\n')
    expect(linhas).toHaveLength(base.length + 1)
    expect(linhas[0]).toContain('Vezes que veio')
  })
})

describe('avisos por grupo', () => {
  const rafael = membrosIniciais.find((m) => m.id === '3')!
  const felipe = membrosIniciais.find((m) => m.id === '21')!

  it('sem público marcado, vai para todos', () => {
    expect(recebe(felipe, undefined, gruposDe)).toBe(true)
    expect(recebe(felipe, { acesso: [], pequenos: [] }, gruposDe)).toBe(true)
    expect(descreverPublico({ acesso: [], pequenos: [] })).toBe('Toda a igreja')
  })

  it('basta estar em um dos grupos marcados', () => {
    const p = { acesso: ['lideres' as const], pequenos: ['Setor Sul'] }
    expect(recebe(rafael, p, gruposDe)).toBe(true)
    expect(recebe(felipe, p, gruposDe)).toBe(true)
    expect(recebe(felipe, { acesso: ['lideres'], pequenos: [] }, gruposDe)).toBe(false)
    expect(descreverPublico(p)).toBe('Líderes e grupo Setor Sul')
  })
})
