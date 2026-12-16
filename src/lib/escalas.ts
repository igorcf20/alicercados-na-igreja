import type { Escala } from '../data/igreja'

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
