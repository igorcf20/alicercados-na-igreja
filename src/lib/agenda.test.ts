import { describe, expect, it } from 'vitest'
import type { Escala } from '../data/igreja'
import { montarAgenda, proximoLembrete } from './agenda'
import { arquivoDeCalendario } from './visita'

const agora = new Date('2026-12-16T12:00:00')
const escala: Escala = {
  id: 'e1',
  equipe: 'midia',
  culto: 'Noite de oração',
  inicio: new Date('2026-12-17T19:30:00'),
  funcoes: [
    { funcao: 'Reels', membro: '3', resposta: 'pendente' },
    { funcao: 'Projeção', membro: '3', resposta: 'recusou' },
  ],
}
const partes = {
  membro: '3',
  escalas: [escala],
  equipes: [{ id: 'midia', nome: 'Mídia' }],
  eventos: [],
  encontros: [{ nome: 'Centro', inicio: new Date('2026-12-22T20:00:00'), local: 'Rua A' }],
  compromissos: [
    { id: 'c1', titulo: 'Ensaio', inicio: '2026-12-20T16:00:00' },
    { id: 'c0', titulo: 'Já passou', inicio: '2026-12-10T16:00:00' },
  ],
  igreja: 'Rua B',
}

describe('agenda pessoal', () => {
  const itens = montarAgenda(partes, agora)

  it('junta tudo em ordem e deixa de fora o passado e o que foi recusado', () => {
    expect(itens.map((i) => i.id)).toEqual(['e1', 'c1', `celula-${partes.encontros[0].inicio.getTime()}`])
    expect(itens[0].detalhe).toBe('Reels · Noite de oração · falta confirmar')
  })

  it('lembra o que é hoje ou amanhã', () => {
    expect(proximoLembrete(itens, agora)?.id).toBe('e1')
    expect(proximoLembrete(itens, new Date('2026-12-14T12:00:00'))).toBeUndefined()
  })

  it('gera um calendário com um lembrete por compromisso, ou sem lembrete', () => {
    const com = arquivoDeCalendario(itens, 1440)
    expect(com.match(/BEGIN:VEVENT/g)).toHaveLength(3)
    expect(com.match(/TRIGGER:-PT24H/g)).toHaveLength(3)
    expect(arquivoDeCalendario(itens, 0)).not.toContain('VALARM')
  })
})
