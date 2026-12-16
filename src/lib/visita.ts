import { SALAS } from './criancas'
import { chaveDoDia } from './datas'

/*
  Primeira visita planejada pelo site e convites feitos pelos membros.
  Quem avisa que vem recebe um roteiro (dia, horário, sala das crianças, mapa, agenda);
  a recepção vê a lista no painel e, quando a pessoa chega, abre a ficha de visitante.
*/

export type Culto = { dia: string; hora: string; nome: string }

export type Visita = {
  id?: string
  nome: string
  /** texto do culto, como "Domingo, 10h · Culto da família" */
  culto: string
  pessoas: number
  telefone?: string
  comoConheceu?: string
  /** id do membro que convidou, vindo do link de convite */
  convidadoPor?: string
  /** idioma de quem vem, quando não fala português (ex.: espanhol, Libras); vazio = fala português */
  idioma?: string
  /** idades das crianças que vêm junto */
  criancas?: number[]
  /** AAAA-MM-DD do culto escolhido */
  dia?: string
  /** quando o aviso foi feito (ISO) */
  em?: string
  /** id da ficha de visitante aberta quando a pessoa chegou */
  chegou?: string
}

const DIAS_DA_SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']

/** "10h" ou "18h30" em horas e minutos */
export function horaDoCulto(hora: string) {
  const [h, m] = hora.replace('h', ':').split(':')
  return { h: Number(h), m: Number(m || 0) }
}

/** a próxima vez que o culto acontece, a partir de agora (hoje conta se ainda não começou) */
export function proximaData(culto: Pick<Culto, 'dia' | 'hora'>, agora = new Date()) {
  const alvo = DIAS_DA_SEMANA.indexOf(culto.dia.toLowerCase())
  const { h, m } = horaDoCulto(culto.hora)
  const d = new Date(agora)
  d.setHours(h, m, 0, 0)
  let dias = (alvo - agora.getDay() + 7) % 7
  if (dias === 0 && d.getTime() <= agora.getTime()) dias = 7
  d.setDate(d.getDate() + dias)
  return d
}

export const rotuloDoCulto = (c: Culto) => `${c.dia}, ${c.hora} · ${c.nome}`

export const salaPorIdade = (anos: number) => SALAS.find((s) => anos >= s.de && anos <= s.ate)

const doisDigitos = (n: number) => String(n).padStart(2, '0')
const carimbo = (d: Date) => `${d.getUTCFullYear()}${doisDigitos(d.getUTCMonth() + 1)}${doisDigitos(d.getUTCDate())}T${doisDigitos(d.getUTCHours())}${doisDigitos(d.getUTCMinutes())}00Z`
const escapar = (t: string) => t.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n')

/** arquivo .ics para pôr o culto na agenda do celular */
export type ItemDeCalendario = { titulo: string; inicio: Date; minutos?: number; local: string; descricao?: string }

/** arquivo .ics com um ou vários compromissos; `avisarAntes` é o lembrete do celular, em minutos (0 = sem) */
export function arquivoDeCalendario(itens: ItemDeCalendario[], avisarAntes = 120) {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Alicercados na Igreja//PT',
    ...itens.flatMap(({ titulo, inicio, minutos = 90, local, descricao = '' }) => [
      'BEGIN:VEVENT',
      `UID:${carimbo(inicio)}-${titulo.length}@alicercados`,
      `DTSTAMP:${carimbo(new Date())}`,
      `DTSTART:${carimbo(inicio)}`,
      `DTEND:${carimbo(new Date(inicio.getTime() + minutos * 60_000))}`,
      `SUMMARY:${escapar(titulo)}`,
      `LOCATION:${escapar(local)}`,
      `DESCRIPTION:${escapar(descricao)}`,
      ...(avisarAntes > 0 ? ['BEGIN:VALARM', `TRIGGER:-PT${avisarAntes % 60 ? `${avisarAntes}M` : `${avisarAntes / 60}H`}`, 'ACTION:DISPLAY', `DESCRIPTION:${escapar(titulo)}`, 'END:VALARM'] : []),
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ].join('\r\n')
}

export const arquivoDeAgenda = (item: ItemDeCalendario) => arquivoDeCalendario([item])

export const linkDoMapaDe = (endereco: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(endereco)}`

/** link pessoal que cada membro compartilha; quem chega por ele aparece como convidado da pessoa */
export const linkDeConvite = (origem: string, membro: string) => `${origem}/igreja?convite=${encodeURIComponent(membro)}#visite`

export const linkDoWhatsApp = (texto: string, telefone?: string) => `https://wa.me/${telefone ? telefone.replace(/\D/g, '') : ''}?text=${encodeURIComponent(texto)}`

/** visitas que ainda vão acontecer (ou são de hoje), da mais próxima para a mais distante */
export function visitasPorVir<T extends Visita>(visitas: T[], agora = new Date()) {
  const hoje = chaveDoDia(agora)
  return visitas.filter((v) => !v.chegou && (!v.dia || v.dia >= hoje)).sort((a, b) => (a.dia ?? '').localeCompare(b.dia ?? ''))
}

/** quantas pessoas cada membro trouxe: avisos de visita e fichas de visitante com o convite dele */
export function convitesPorMembro(visitas: Pick<Visita, 'convidadoPor'>[]) {
  const conta = new Map<string, number>()
  for (const v of visitas) if (v.convidadoPor) conta.set(v.convidadoPor, (conta.get(v.convidadoPor) ?? 0) + 1)
  return [...conta].map(([membro, total]) => ({ membro, total })).sort((a, b) => b.total - a.total)
}
