import type { Equipe, Escala, Resposta } from '../data/igreja'

/* Regras das escalas: contagem de respostas e avisos de quem ficou em dois lugares ao mesmo tempo. */

export const FUNCOES_COMUNS = [
  'Direção do culto',
  'Pregação',
  'Voz principal',
  'Back vocal',
  'Violão',
  'Guitarra',
  'Baixo',
  'Teclado',
  'Bateria',
  'Mesa de som',
  'Projeção',
  'Transmissão',
  'Recepção',
  'Sala das crianças',
  'Intercessão',
  'Limpeza',
]

export function resumoDaEscala(e: Escala) {
  const conta = (r: string) => e.funcoes.filter((f) => f.resposta === r).length
  return { total: e.funcoes.length, confirmados: conta('confirmado'), pendentes: conta('pendente'), recusas: conta('recusou') }
}

/** pessoas escaladas em mais de uma função do mesmo culto */
export function repetidosNa(e: Escala) {
  const vistos = new Map<string, string[]>()
  for (const f of e.funcoes) vistos.set(f.membro, [...(vistos.get(f.membro) ?? []), f.funcao])
  return [...vistos].filter(([, funcoes]) => funcoes.length > 1).map(([membro, funcoes]) => ({ membro, funcoes }))
}

/** a mesma pessoa em outro culto que começa no mesmo horário */
export function choquesCom(e: Escala, todas: Escala[], membro: string) {
  return todas.filter((o) => o.id !== e.id && o.inicio.getTime() === e.inicio.getTime() && o.funcoes.some((f) => f.membro === membro))
}

export const jaPassou = (e: Escala, agora = new Date()) => e.inicio.getTime() + 3 * 3_600_000 < agora.getTime()

/** Linhas da escala agrupadas por divisão, na ordem das divisões da equipe; divisões fora da lista vêm no fim. */
export function porDivisao(e: Escala, equipe?: Equipe) {
  const ordem = [...(equipe?.divisoes ?? [])]
  for (const f of e.funcoes) if (!ordem.includes(f.funcao)) ordem.push(f.funcao)
  return ordem.map((divisao) => ({
    divisao,
    pessoas: e.funcoes.map((f, indice) => ({ ...f, indice })).filter((f) => f.funcao === divisao),
  }))
}

/** as escalas de um mesmo culto (mesmo nome e horário), uma por equipe */
export function agruparPorCulto(escalas: Escala[]) {
  const grupos = new Map<string, { culto: string; inicio: Date; escalas: Escala[] }>()
  for (const e of escalas) {
    const chave = `${e.culto}|${e.inicio.getTime()}`
    const g = grupos.get(chave) ?? { culto: e.culto, inicio: e.inicio, escalas: [] }
    g.escalas.push(e)
    grupos.set(chave, g)
  }
  return [...grupos.values()]
}

export const rotulosDeResposta: Record<Resposta, { texto: string; tom: 'ok' | 'alerta' | 'erro'; quadro: string }> = {
  confirmado: { texto: 'Confirmado', tom: 'ok', quadro: 'bg-ok' },
  pendente: { texto: 'Aguardando', tom: 'alerta', quadro: 'bg-alerta/70' },
  recusou: { texto: 'Não pode', tom: 'erro', quadro: 'bg-erro' },
}

/** em que escalas a pessoa serve num dia, com as divisões; quem recusou não conta */
export function servicosNoDia(escalas: Escala[], membro: string, dia: Date) {
  return escalas
    .filter((e) => e.inicio.toDateString() === dia.toDateString())
    .map((escala) => ({ escala, divisoes: escala.funcoes.filter((f) => f.membro === membro && f.resposta !== 'recusou').map((f) => f.funcao) }))
    .filter((s) => s.divisoes.length > 0)
}
