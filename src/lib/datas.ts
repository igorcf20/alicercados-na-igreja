const DIA = 24 * 60 * 60 * 1000

export function inicioDoDia(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

export function somarDias(d: Date, dias: number) {
  const r = new Date(d)
  r.setDate(r.getDate() + dias)
  return r
}

/** Próxima ocorrência de um dia da semana (0 = domingo) a partir de hoje, inclusive. */
export function proximoDiaDaSemana(dia: number, de = new Date()) {
  const base = inicioDoDia(de)
  return somarDias(base, (dia - base.getDay() + 7) % 7)
}

export function comHora(d: Date, hora: number, minuto = 0) {
  const r = new Date(d)
  r.setHours(hora, minuto, 0, 0)
  return r
}

export function chaveDoDia(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${dia}`
}

export function diasEntre(a: Date, b: Date) {
  return Math.round((inicioDoDia(b).getTime() - inicioDoDia(a).getTime()) / DIA)
}

/** Número do dia dentro do ano (1 a 366), usado para escolher o versículo do dia. */
export function diaDoAno(d = new Date()) {
  return diasEntre(new Date(d.getFullYear(), 0, 1), d) + 1
}

const fmt = (opcoes: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('pt-BR', opcoes)
const semPonto = (s: string) => s.replace('.', '')

export const formatar = {
  diaSemana: (d: Date) => fmt({ weekday: 'long' }).format(d),
  diaSemanaCurto: (d: Date) => semPonto(fmt({ weekday: 'short' }).format(d)),
  dia: (d: Date) => String(d.getDate()).padStart(2, '0'),
  mesCurto: (d: Date) => semPonto(fmt({ month: 'short' }).format(d)),
  mesAno: (d: Date) => fmt({ month: 'long', year: 'numeric' }).format(d),
  dataLonga: (d: Date) => fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(d),
  dataCurta: (d: Date) => fmt({ day: '2-digit', month: '2-digit' }).format(d),
  dataCompleta: (d: Date) => fmt({ day: '2-digit', month: '2-digit', year: 'numeric' }).format(d),
  hora: (d: Date) => fmt({ hour: '2-digit', minute: '2-digit' }).format(d),
}

/** "hoje", "amanhã", "em 3 dias", "há 2 dias" */
export function relativo(d: Date, agora = new Date()) {
  const n = diasEntre(agora, d)
  if (n === 0) return 'hoje'
  if (n === 1) return 'amanhã'
  if (n === -1) return 'ontem'
  return n > 0 ? `em ${n} dias` : `há ${-n} dias`
}

export function saudacao(agora = new Date()) {
  const h = agora.getHours()
  if (h < 12) return 'Bom dia'
  if (h < 18) return 'Boa tarde'
  return 'Boa noite'
}
