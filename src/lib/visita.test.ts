import { describe, expect, it } from 'vitest'
import { arquivoDeAgenda, convitesPorMembro, horaDoCulto, linkDeConvite, proximaData, salaPorIdade, visitasPorVir } from './visita'

describe('visita planejada', () => {
  // quarta-feira, 16/12/2026, 20h
  const quarta20h = new Date(2026, 11, 16, 20, 0)

  it('lê horários como 10h e 18h30', () => {
    expect(horaDoCulto('10h')).toEqual({ h: 10, m: 0 })
    expect(horaDoCulto('18h30')).toEqual({ h: 18, m: 30 })
  })

  it('acha o próximo culto e pula o de hoje que já começou', () => {
    const domingo = proximaData({ dia: 'Domingo', hora: '10h' }, quarta20h)
    expect([domingo.getDate(), domingo.getHours()]).toEqual([20, 10])
    const quarta = proximaData({ dia: 'Quarta', hora: '19h30' }, quarta20h)
    expect(quarta.getDate()).toBe(23)
    const hojeAinda = proximaData({ dia: 'Quarta', hora: '19h30' }, new Date(2026, 11, 16, 9, 0))
    expect([hojeAinda.getDate(), hojeAinda.getMinutes()]).toEqual([16, 30])
  })

  it('manda cada criança para a sala da idade', () => {
    expect(salaPorIdade(0)?.nome).toBe('Berçário')
    expect(salaPorIdade(5)?.nome).toBe('Jardim')
    expect(salaPorIdade(11)?.nome).toBe('Juniores')
  })

  it('gera um arquivo de agenda com lembrete e texto escapado', () => {
    const ics = arquivoDeAgenda({ titulo: 'Culto da família', inicio: quarta20h, local: 'Rua das Acácias, 120', descricao: 'Chegue cedo; tem café' })
    expect(ics).toContain('BEGIN:VEVENT')
    expect(ics).toContain('LOCATION:Rua das Acácias\\, 120')
    expect(ics).toContain('DESCRIPTION:Chegue cedo\\; tem café')
    expect(ics).toContain('TRIGGER:-PT2H')
  })

  it('monta o link de convite e conta quem cada membro trouxe', () => {
    expect(linkDeConvite('https://igreja.test', '3')).toBe('https://igreja.test/igreja?convite=3#visite')
    expect(convitesPorMembro([{ convidadoPor: '3' }, { convidadoPor: '7' }, { convidadoPor: '3' }, {}])).toEqual([
      { membro: '3', total: 2 },
      { membro: '7', total: 1 },
    ])
  })

  it('lista só as visitas que ainda vão acontecer e que ninguém recebeu', () => {
    const v = (dia: string, chegou?: string) => ({ nome: 'A', culto: 'x', pessoas: 1, dia, chegou })
    const lista = visitasPorVir([v('2026-12-20'), v('2026-12-13'), v('2026-12-16'), v('2026-12-18', 'vt1')], quarta20h)
    expect(lista.map((x) => x.dia)).toEqual(['2026-12-16', '2026-12-20'])
  })
})
