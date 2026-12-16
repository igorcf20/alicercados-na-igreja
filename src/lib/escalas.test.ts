import { describe, expect, it } from 'vitest'
import type { Equipe, Escala } from '../data/igreja'
import { agruparPorCulto, choquesCom, jaPassou, porDivisao, repetidosNa, resumoDaEscala, servicosNoDia } from './escalas'

const domingo = new Date('2026-12-20T10:00:00')
const escala = (id: string, funcoes: Escala['funcoes'], inicio = domingo): Escala => ({ id, equipe: 'midia', culto: 'Culto da família', inicio, funcoes })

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

  it('agrupa várias pessoas na mesma divisão, na ordem da equipe', () => {
    const equipe: Equipe = { id: 'midia', nome: 'Mídia', lider: '3', divisoes: ['Câmera principal', 'Reels', 'Vídeos'], membros: [] }
    const e = escala('r', [
      { funcao: 'Reels', membro: '24', resposta: 'confirmado' },
      { funcao: 'Câmera principal', membro: '19', resposta: 'confirmado' },
      { funcao: 'Reels', membro: '21', resposta: 'pendente' },
      { funcao: 'Som do palco', membro: '15', resposta: 'pendente' },
    ])
    const grupos = porDivisao(e, equipe)
    expect(grupos.map((g) => [g.divisao, g.pessoas.map((p) => p.membro)])).toEqual([
      ['Câmera principal', ['19']],
      ['Reels', ['24', '21']],
      ['Vídeos', []],
      ['Som do palco', ['15']],
    ])
    expect(grupos[1].pessoas[1].indice).toBe(2)
  })

  it('junta as escalas das equipes do mesmo culto', () => {
    const a = escala('a', [])
    const b = { ...escala('b', []), equipe: 'louvor' }
    const c = escala('c', [], new Date('2026-12-20T18:30:00'))
    expect(agruparPorCulto([a, b, c]).map((g) => g.escalas.map((e) => e.id))).toEqual([['a', 'b'], ['c']])
  })

  it('diz onde a pessoa serve no dia, sem contar recusa nem outro dia', () => {
    const a = escala('a', [
      { funcao: 'Reels', membro: '3', resposta: 'pendente' },
      { funcao: 'Vídeos', membro: '3', resposta: 'confirmado' },
    ])
    const b = escala('b', [{ funcao: 'Violão', membro: '3', resposta: 'recusou' }])
    const c = escala('c', [{ funcao: 'Violão', membro: '3', resposta: 'confirmado' }], new Date('2026-12-27T10:00:00'))
    expect(servicosNoDia([a, b, c], '3', new Date('2026-12-20T18:30:00')).map((s) => [s.escala.id, s.divisoes])).toEqual([['a', ['Reels', 'Vídeos']]])
  })
})
