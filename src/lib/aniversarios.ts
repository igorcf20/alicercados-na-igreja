/* Aniversários guardados como "MM-DD", sem o ano. */

export type Aniversariante = { id: string; nome: string; aniversario: string }

/** quem faz aniversário no mês (0 = janeiro), em ordem de dia */
export function aniversariantesDoMes<T extends Aniversariante>(pessoas: T[], mes: number) {
  return pessoas
    .filter((p) => /^\d\d-\d\d$/.test(p.aniversario) && Number(p.aniversario.slice(0, 2)) === mes + 1)
    .map((p) => ({ ...p, dia: Number(p.aniversario.slice(3)) }))
    .sort((a, b) => a.dia - b.dia || a.nome.localeCompare(b.nome, 'pt-BR'))
}

/** casas do calendário: vazias antes do dia 1 (semana começa no domingo) e depois os dias */
export function gradeDoMes(ano: number, mes: number): (number | null)[] {
  const vazias = new Date(ano, mes, 1).getDay()
  const dias = new Date(ano, mes + 1, 0).getDate()
  return [...Array<null>(vazias).fill(null), ...Array.from({ length: dias }, (_, i) => i + 1)]
}
