import type { Equipe, Escala, Evento } from '../data/igreja'

/* Agenda pessoal: junta o que já é da pessoa (escalas, eventos, célula) com o que ela mesma anota. */

export type Compromisso = { id: string; titulo: string; inicio: string; local?: string }

export type ItemDaAgenda = {
  id: string
  tipo: 'escala' | 'evento' | 'celula' | 'pessoal'
  titulo: string
  detalhe: string
  inicio: Date
  local: string
  /** página do portal com os detalhes */
  para?: string
}

type Partes = {
  membro: string
  escalas: Escala[]
  equipes: Pick<Equipe, 'id' | 'nome'>[]
  /** só os que a pessoa vai: inscritos ou reservados aos grupos dela */
  eventos: Evento[]
  /** próximos encontros da célula dela */
  encontros: { nome: string; inicio: Date; local: string }[]
  compromissos: Compromisso[]
  igreja: string
}

/** o que vem pela frente, em ordem; o que começou há mais de 2 horas já saiu */
export function montarAgenda({ membro, escalas, equipes, eventos, encontros, compromissos, igreja }: Partes, agora = new Date()): ItemDaAgenda[] {
  const itens: ItemDaAgenda[] = [
    ...escalas.flatMap((e) => {
      const minhas = e.funcoes.filter((f) => f.membro === membro && f.resposta !== 'recusou')
      if (minhas.length === 0) return []
      const equipe = equipes.find((q) => q.id === e.equipe)?.nome ?? ''
      const pendente = minhas.some((f) => f.resposta === 'pendente')
      return [{ id: e.id, tipo: 'escala' as const, titulo: `Você serve na equipe ${equipe}`, detalhe: `${minhas.map((f) => f.funcao).join(' e ')} · ${e.culto}${pendente ? ' · falta confirmar' : ''}`, inicio: e.inicio, local: igreja, para: '/membro' }]
    }),
    ...eventos.map((e) => ({ id: e.id, tipo: 'evento' as const, titulo: e.titulo, detalhe: 'Evento', inicio: e.inicio, local: e.local, para: `/membro/eventos/${e.id}` })),
    ...encontros.map((c) => ({ id: `celula-${c.inicio.getTime()}`, tipo: 'celula' as const, titulo: `Célula ${c.nome}`, detalhe: 'Reunião da célula', inicio: c.inicio, local: c.local, para: '/membro/grupo' })),
    ...compromissos.map((c) => ({ id: c.id, tipo: 'pessoal' as const, titulo: c.titulo, detalhe: 'Anotado por você', inicio: new Date(c.inicio), local: c.local ?? '' })),
  ]
  const corte = agora.getTime() - 2 * 36e5
  return itens.filter((i) => i.inicio.getTime() > corte).sort((a, b) => a.inicio.getTime() - b.inicio.getTime())
}

/** o primeiro item de hoje ou de amanhã, para o lembrete no topo */
export function proximoLembrete(itens: ItemDaAgenda[], agora = new Date()) {
  const amanha = new Date(agora.getTime() + 864e5).toDateString()
  return itens.find((i) => [agora.toDateString(), amanha].includes(i.inicio.toDateString()))
}
