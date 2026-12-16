import { describe, expect, it } from 'vitest'
import { distanciaKm, maisPerto, rotuloDeDistancia, type Ponto } from './grupos'

describe('célula mais perto', () => {
  it('mede a distância em linha reta', () => {
    // um grau de latitude tem cerca de 111 km
    expect(distanciaKm([0, 0], [1, 0])).toBeCloseTo(111.19, 1)
    expect(distanciaKm([-16.68, -49.25], [-16.68, -49.25])).toBe(0)
  })

  it('escreve a distância do jeito que se fala', () => {
    expect(rotuloDeDistancia(0.04)).toBe('a 100 m')
    expect(rotuloDeDistancia(0.83)).toBe('a 800 m')
    expect(rotuloDeDistancia(2.44)).toBe('a 2,4 km')
    expect(rotuloDeDistancia(37.6)).toBe('a 38 km')
  })

  it('ordena da mais perto para a mais longe e ignora quem não tem ponto', () => {
    const aqui: Ponto = [-16.69, -49.27]
    const lista = maisPerto([{ id: 'longe', ponto: [-16.67, -49.24] as Ponto }, { id: 'sem' }, { id: 'perto', ponto: [-16.691, -49.271] as Ponto }], aqui)
    expect(lista.map((l) => l.grupo.id)).toEqual(['perto', 'longe'])
  })
})
