import { describe, expect, it } from 'vitest'
import { aniversariantesDoMes, gradeDoMes } from './aniversarios'

describe('aniversários', () => {
  it('separa o mês e ordena por dia', () => {
    const pessoas = [
      { id: '1', nome: 'Bia', aniversario: '12-20' },
      { id: '2', nome: 'Ana', aniversario: '12-02' },
      { id: '3', nome: 'Caio', aniversario: '01-05' },
      { id: '4', nome: 'Sem data', aniversario: '' },
    ]
    expect(aniversariantesDoMes(pessoas, 11).map((p) => [p.nome, p.dia])).toEqual([['Ana', 2], ['Bia', 20]])
  })

  it('monta a grade a partir do domingo', () => {
    const dezembro = gradeDoMes(2026, 11)
    expect(dezembro.slice(0, 3)).toEqual([null, null, 1])
    expect(dezembro.at(-1)).toBe(31)
  })
})
