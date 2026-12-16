import { describe, expect, it } from 'vitest'
import { eventos, membrosIniciais, type Evento } from '../data/igreja'
import { ehPublico, gruposDe, podeVer } from './dados'

const evento = (restrito?: Evento['restrito']): Evento => ({ ...eventos[0], restrito })
const pessoa = (id: string) => membrosIniciais.find((m) => m.id === id)!

describe('quem vê cada evento', () => {
  it('evento sem restrição é público, inclusive para quem não tem cadastro', () => {
    expect(ehPublico(evento())).toBe(true)
    expect(ehPublico(evento([]))).toBe(true)
    expect(podeVer(evento(), gruposDe(undefined))).toBe(true)
  })

  it('evento de líderes não aparece para visitante do site nem para membro comum', () => {
    const reuniao = evento(['lideres'])
    expect(ehPublico(reuniao)).toBe(false)
    expect(podeVer(reuniao, gruposDe(undefined))).toBe(false)
    expect(podeVer(reuniao, gruposDe(pessoa('4')))).toBe(false) // Marina: membro e voluntária, não líder
    expect(podeVer(reuniao, gruposDe(pessoa('1')))).toBe(true) // Daniel: pastor
  })

  it('basta fazer parte de um dos grupos marcados', () => {
    const treinamento = evento(['voluntarios', 'lideres'])
    expect(podeVer(treinamento, gruposDe(pessoa('4')))).toBe(true)
    expect(podeVer(treinamento, gruposDe(pessoa('21')))).toBe(false) // Felipe: congregado, não serve
  })

  it('visitante cadastrado não entra em nenhum grupo', () => {
    expect(gruposDe(pessoa('27'))).toEqual([])
  })

  it('a demonstração tem eventos reservados e nenhum deles é público', () => {
    const reservados = eventos.filter((e) => e.restrito?.length)
    expect(reservados.length).toBeGreaterThan(0)
    expect(reservados.every((e) => !ehPublico(e))).toBe(true)
  })
})
