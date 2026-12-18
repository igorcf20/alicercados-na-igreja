import { describe, expect, it } from 'vitest'
import { buscarMusicas, partesParaTexto, slidesDaMusica, textoParaPartes } from './letras'

describe('letras', () => {
  it('separa partes por linha em branco e lê os nomes', () => {
    const partes = textoParaPartes('[Verso 1]\nA\nB\n\nRefrão:\nC\nD\n\n\nE\nF\r\n\r\nG')
    expect(partes).toEqual([
      { nome: 'Verso 1', linhas: ['A', 'B'] },
      { nome: 'Refrão', linhas: ['C', 'D'] },
      { nome: 'Parte 1', linhas: ['E', 'F'] },
      { nome: 'Parte 2', linhas: ['G'] },
    ])
  })
  it('uma frase comum com dois-pontos não vira nome de parte', () => {
    expect(textoParaPartes('Eu te digo:\nvem')[0].nome).toBe('Parte 1')
  })
  it('ida e volta entre texto e partes não perde nada', () => {
    const partes = [{ nome: 'Ponte', linhas: ['x', 'y'] }]
    expect(textoParaPartes(partesParaTexto(partes))).toEqual(partes)
  })
  it('parte longa vira slides do mesmo tamanho', () => {
    const m = { id: 'm', titulo: 'T', tom: 'C', partes: [{ nome: 'Refrão', linhas: ['1', '2', '3', '4', '5', '6'] }] }
    const s = slidesDaMusica(m)
    expect(s.map((x) => x.slide.linhas.length)).toEqual([3, 3])
    expect(s[1].rotulo).toBe('Refrão (2 de 2)')
  })
  it('busca sem acento no título e na letra', () => {
    const lista = [{ id: 'a', titulo: 'Coração', tom: 'C', partes: [{ nome: 'V', linhas: ['luz do dia'] }] }]
    expect(buscarMusicas(lista, 'coracao')).toHaveLength(1)
    expect(buscarMusicas(lista, 'LUZ')).toHaveLength(1)
    expect(buscarMusicas(lista, 'mar')).toHaveLength(0)
  })
})
