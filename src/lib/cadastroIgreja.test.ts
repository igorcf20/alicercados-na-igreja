import { describe, expect, it } from 'vitest'
import { completar, horaDoCampo, horaParaCampo, linhasDoLema } from './cadastroIgreja'

describe('cadastro da igreja', () => {
  it('completa com o exemplo o que não foi preenchido', () => {
    const d = completar({ nome: 'Igreja da Serra' })
    expect(d.nome).toBe('Igreja da Serra')
    expect(d.cultos.length).toBeGreaterThan(0)
  })
  it('lista de cultos vazia não deixa o site sem horário', () => {
    expect(completar({ cultos: [] }).cultos.length).toBeGreaterThan(0)
  })
  it('quebra a frase de abertura em linhas curtas', () => {
    expect(linhasDoLema('Uma casa firmada na Palavra')).toEqual(['Uma casa', 'firmada', 'na Palavra'])
    expect(linhasDoLema('Um lugar para recomeçar com fé')).toEqual(['Um lugar para', 'recomeçar', 'com fé'])
    expect(linhasDoLema('Bem-vindo.')).toEqual(['Bem-vindo'])
  })
  it('converte o horário de ida e volta', () => {
    for (const [hora, campo] of [
      ['10h', '10:00'],
      ['18h30', '18:30'],
      ['9h05', '09:05'],
    ]) {
      expect(horaParaCampo(hora)).toBe(campo)
      expect(horaDoCampo(campo)).toBe(hora)
    }
  })
})
