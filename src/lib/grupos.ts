import type { Membro } from '../data/igreja'
import { chaveDoDia, inicioDoDia, somarDias } from './datas'

/*
  Pequenos grupos: reuniões semanais nas casas. O líder faz a chamada pelo celular
  e a liderança acompanha a frequência e quem deixou de aparecer.
*/

export type PequenoGrupo = {
  id: string
  /** é também o nome que aparece no cadastro de cada pessoa */
  nome: string
  /** id do membro que lidera */
  lider: string
  /** 0 = domingo */
  dia: number
  hora: string
  local: string
  descricao: string
  /** bairro ou região, para a pessoa achar a mais perto */
  bairro?: string
  /** para quem é: famílias, jovens, casais... */
  publico?: string
  /** quem abre a casa */
  anfitriao?: string
  /** id de quem ajuda o líder e está sendo preparado para liderar */
  colider?: string
  /** foto de capa: chave da biblioteca ou imagem enviada */
  foto?: string
  /** recebe gente nova agora? */
  aberta?: boolean
  /** ponto aproximado do bairro [latitude, longitude], nunca o da casa; serve para achar a célula mais perto */
  ponto?: Ponto
}

export type Ponto = [number, number]

/** distância em linha reta, em km (fórmula de haversine) */
export function distanciaKm([lat1, lon1]: Ponto, [lat2, lon2]: Ponto) {
  const rad = (g: number) => (g * Math.PI) / 180
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(a))
}

/** "a 800 m", "a 2,4 km", "a 37 km" */
export function rotuloDeDistancia(km: number) {
  if (km < 1) return `a ${Math.max(100, Math.round(km * 10) * 100)} m`
  if (km < 10) return `a ${km.toFixed(1).replace('.', ',')} km`
  return `a ${Math.round(km)} km`
}

/** células com ponto, da mais perto para a mais longe */
export function maisPerto<T extends { ponto?: Ponto }>(grupos: T[], daqui: Ponto) {
  return grupos
    .filter((g): g is T & { ponto: Ponto } => !!g.ponto)
    .map((g) => ({ grupo: g, km: distanciaKm(daqui, g.ponto) }))
    .sort((a, b) => a.km - b.km)
}

export const PUBLICOS = ['Todas as idades', 'Famílias', 'Jovens', 'Casais', 'Mulheres', 'Homens'] as const

/** Pedido de alguém do portal para participar de uma célula. */
export type PedidoDeCelula = { id: string; grupo: string; membro: string; em: string; mensagem?: string }

/** Link para abrir o endereço no mapa do celular. */
export const linkDoMapa = (g: Pick<PequenoGrupo, 'local' | 'bairro'>) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([g.local, g.bairro].filter(Boolean).join(', '))}`

/** "Terça, 20h" */
export const quandoSeReune = (g: Pick<PequenoGrupo, 'dia' | 'hora'>) => `${DIAS[g.dia]}, ${g.hora.replace(':00', 'h').replace(':', 'h')}`

export type Chamada = {
  presentes: string[]
  visitantes: number
  nota: string
  /** quando a chamada foi gravada, em ISO */
  em: string
}

export const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

// pontos aproximados de cada bairro, só para a demonstração (a igreja é fictícia)
export const gruposIniciais: PequenoGrupo[] = [
  { id: 'centro', nome: 'Centro', lider: '7', dia: 2, hora: '20:00', local: 'Rua dos Ipês, 48', bairro: 'Centro', anfitriao: 'Helena Prates', publico: 'Todas as idades', foto: 'celula', ponto: [-16.6786, -49.2539], aberta: true, descricao: 'A célula mais antiga da igreja. Estudo do livro de Atos, um capítulo por semana.' },
  { id: 'jardim-primavera', nome: 'Jardim Primavera', lider: '3', dia: 2, hora: '20:00', local: 'Rua das Begônias, 215', bairro: 'Jardim Primavera', anfitriao: 'Rafael Nogueira', publico: 'Famílias', foto: 'recepcao', ponto: [-16.6905, -49.2702], aberta: true, descricao: 'Famílias com crianças pequenas. Começa com um lanche, e as crianças têm atividade na sala ao lado.' },
  { id: 'vila-nova', nome: 'Vila Nova', lider: '5', dia: 4, hora: '19:30', local: 'Travessa Bela Vista, 12', bairro: 'Vila Nova', anfitriao: 'Bianca Teles', publico: 'Todas as idades', foto: 'louvor', ponto: [-16.6712, -49.2413], aberta: true, descricao: 'Célula de oração e louvor, com espaço para quem quer aprender a tocar.' },
  { id: 'setor-sul', nome: 'Setor Sul', lider: '9', dia: 4, hora: '20:00', local: 'Salão do condomínio Morada do Sol, Av. das Palmeiras, 900', bairro: 'Setor Sul', anfitriao: 'Condomínio Morada do Sol', publico: 'Jovens', foto: 'jovens', ponto: [-16.695, -49.258], aberta: false, descricao: 'Jovens adultos e recém-casados. Estudo em duplas e conversa no fim. Está cheia; a próxima turma abre em fevereiro.' },
]

export const chaveDaChamada = (grupo: string, dia: string) => `${grupo}:${dia}`

/** Os últimos `quantos` dias de reunião do grupo até hoje, do mais recente para o mais antigo. */
export function encontros(grupo: Pick<PequenoGrupo, 'dia'>, quantos: number, hoje = new Date()) {
  const base = inicioDoDia(hoje)
  const recente = somarDias(base, -((base.getDay() - grupo.dia + 7) % 7))
  return Array.from({ length: quantos }, (_, i) => chaveDoDia(somarDias(recente, -7 * i)))
}

/** A reunião daquele dia já começou? Antes disso a chamada não está atrasada. */
export function jaAconteceu(grupo: Pick<PequenoGrupo, 'hora'>, dia: string, agora = new Date()) {
  return new Date(`${dia}T${grupo.hora}`) <= agora
}

/** Próxima reunião, contando hoje. */
export function proximoEncontro(grupo: Pick<PequenoGrupo, 'dia' | 'hora'>, agora = new Date()) {
  const base = inicioDoDia(agora)
  const d = somarDias(base, (grupo.dia - base.getDay() + 7) % 7)
  const [h, m] = grupo.hora.split(':').map(Number)
  d.setHours(h, m, 0, 0)
  return d
}

/**
 * Histórico de demonstração: seis semanas de chamadas, com presença variando de forma
 * previsível. Duas pessoas faltaram às últimas três reuniões, para o alerta aparecer.
 * A reunião mais recente do Jardim Primavera fica sem chamada: é a que o Rafael faz no portal.
 */
export function chamadasIniciais(membrosPorGrupo: Record<string, string[]>, hoje = new Date()) {
  const sumidos = ['21', '24']
  const mapa: Record<string, Chamada> = {}
  gruposIniciais.forEach((g, n) => {
    const datas = encontros(g, 6, hoje)
    datas.forEach((dia, semana) => {
      if (semana === 0 && (g.id === 'jardim-primavera' || !jaAconteceu(g, dia, hoje))) return
      const ids = membrosPorGrupo[g.nome] ?? []
      const presentes = ids.filter((id) => {
        if (sumidos.includes(id) && semana < 3) return false
        if (id === g.lider) return true
        return (Number(id) * 7 + semana * 3 + n) % 10 < 8
      })
      mapa[chaveDaChamada(g.id, dia)] = {
        presentes,
        visitantes: (semana + n) % 3,
        nota: '',
        em: new Date(`${dia}T22:00`).toISOString(),
      }
    })
  })
  return mapa
}

/** Presença por reunião, da mais antiga para a mais recente. */
export function frequencia(grupo: PequenoGrupo, total: number, chamadas: Record<string, Chamada>, datas: string[]) {
  return [...datas].reverse().map((dia) => {
    const c = chamadas[chaveDaChamada(grupo.id, dia)]
    return { dia, presentes: c?.presentes.length ?? 0, visitantes: c?.visitantes ?? 0, total, feita: !!c }
  })
}

/** Média de presença das reuniões com chamada feita, em porcentagem inteira. */
export function mediaDePresenca(linhas: ReturnType<typeof frequencia>) {
  const feitas = linhas.filter((l) => l.feita && l.total > 0)
  if (feitas.length === 0) return null
  return Math.round((feitas.reduce((s, l) => s + l.presentes / l.total, 0) / feitas.length) * 100)
}

/** Quantas reuniões seguidas, das mais recentes com chamada, a pessoa faltou. */
export function faltasSeguidas(grupo: string, membro: string, chamadas: Record<string, Chamada>, datas: string[]) {
  let faltas = 0
  for (const dia of datas) {
    const c = chamadas[chaveDaChamada(grupo, dia)]
    if (!c) continue
    if (c.presentes.includes(membro)) break
    faltas++
  }
  return faltas
}

/** As últimas `quantos` reuniões que já começaram, da mais recente para a mais antiga. */
export function encontrosPassados(grupo: Pick<PequenoGrupo, 'dia' | 'hora'>, quantos: number, agora = new Date()) {
  return encontros(grupo, quantos + 1, agora)
    .filter((dia) => jaAconteceu(grupo, dia, agora))
    .slice(0, quantos)
}

const SEMANAS = 6

/** Tudo o que as telas de grupos precisam saber de um grupo, calculado num lugar só. */
export function resumoDoGrupo(g: PequenoGrupo, membros: Membro[], chamadas: Record<string, Chamada>) {
  const pessoas = membros.filter((m) => m.grupo === g.nome).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  const datas = encontrosPassados(g, SEMANAS)
  const linhas = frequencia(g, pessoas.length, chamadas, datas)
  const sumidos = pessoas
    .map((p) => ({ pessoa: p, faltas: faltasSeguidas(g.id, p.id, chamadas, datas) }))
    .filter((s) => s.faltas >= 3)
  return {
    pessoas,
    datas,
    linhas,
    media: mediaDePresenca(linhas),
    pendente: datas[0] && !chamadas[chaveDaChamada(g.id, datas[0])] ? datas[0] : undefined,
    sumidos,
  }
}
