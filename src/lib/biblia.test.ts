import { describe, expect, it } from 'vitest'
import { formatarReferencia, lerReferencia } from './biblia'

describe('lerReferencia', () => {
  it('entende nome completo com versículo', () => {
    const p = lerReferencia('João 3:16')!
    expect(p.livro.codigo).toBe('joh')
    expect([p.capitulo, p.de, p.ate]).toEqual([3, 16, 16])
  })

  it('entende abreviação, intervalo e falta de acento', () => {
    const p = lerReferencia('jo 3 16-18')!
    expect(p.livro.codigo).toBe('joh')
    expect([p.de, p.ate]).toEqual([16, 18])
    expect(lerReferencia('salmos 23.1-3')!.livro.codigo).toBe('psa')
    expect(lerReferencia('sl23')!.capitulo).toBe(23)
  })

  it('não confunde João com Jó nem 1 João com João', () => {
    expect(lerReferencia('Jó 1')!.livro.codigo).toBe('job')
    expect(lerReferencia('1 João 4:8')!.livro.codigo).toBe('1jo')
    expect(lerReferencia('1co 13')!.livro.codigo).toBe('1co')
  })

  it('aceita capítulo inteiro', () => {
    const p = lerReferencia('Romanos 8')!
    expect(p.de).toBeUndefined()
    expect(formatarReferencia(p)).toBe('Romanos 8')
  })

  it('recusa livro inexistente, capítulo fora do livro e intervalo invertido', () => {
    expect(lerReferencia('Hezequias 3:1')).toBeNull()
    expect(lerReferencia('Judas 2')).toBeNull()
    expect(lerReferencia('João 3:18-16')).toBeNull()
    expect(lerReferencia('')).toBeNull()
  })

  it('formata de volta', () => {
    expect(formatarReferencia(lerReferencia('jo 3 16-18')!)).toBe('João 3:16-18')
    expect(formatarReferencia(lerReferencia('sl 23:1')!)).toBe('Salmos 23:1')
  })
})
