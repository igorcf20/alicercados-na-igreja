import { describe, expect, it } from 'vitest'
import type { Escala } from '../data/igreja'
import { choquesCom, jaPassou, repetidosNa, resumoDaEscala } from './escalas'

const domingo = new Date('2026-12-20T10:00:00')
const escala = (id: string, funcoes: Escala['funcoes'], inicio = domingo): Escala => ({ id, culto: 'Culto da família', inicio, funcoes })

describe('escalas', () => {
  const manha = escala('m', [
    { funcao: 'Violão', membro: '3', resposta: 'confirmado' },
    { funcao: 'Projeção', membro: '3', resposta: 'pendente' },
    { funcao: 'Bateria', membro: '13', resposta: 'recusou' },
  ])

  it('conta as respostas', () => {
    expect(resumoDaEscala(manha)).toEqual({ total: 3, confirmados: 1, pendentes: 1, recusas: 1 })
  })

  it('acha quem está em duas funções do mesmo culto', () => {
    expect(repetidosNa(manha)).toEqual([{ membro: '3', funcoes: ['Violão', 'Projeção'] }])
  })

  it('acha choque de horário com outro culto', () => {
    const outra = escala('o', [{ funcao: 'Recepção', membro: '13', resposta: 'pendente' }])
    const noite = escala('n', [{ funcao: 'Recepção', membro: '13', resposta: 'pendente' }], new Date('2026-12-20T18:30:00'))
    expect(choquesCom(manha, [manha, outra, noite], '13').map((e) => e.id)).toEqual(['o'])
    expect(choquesCom(manha, [manha, outra, noite], '3')).toEqual([])
  })

  it('considera passado só depois do fim do culto', () => {
    expect(jaPassou(manha, new Date('2026-12-20T11:00:00'))).toBe(false)
    expect(jaPassou(manha, new Date('2026-12-20T14:00:00'))).toBe(true)
  })
})
