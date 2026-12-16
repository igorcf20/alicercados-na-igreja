import { useEffect, useState } from 'react'
import { categoriasSaida, financas, versiculosDoDia } from '../data/igreja'
import { buscarPassagem, formatarReferencia, lerReferencia } from './biblia'
import { comHora, diaDoAno, proximoDiaDaSemana, somarDias } from './datas'

/** Janelas de transmissão: domingo, 10h e 18h30, com 1h45 de duração. */
const TRANSMISSOES = [
  { hora: 10, minuto: 0 },
  { hora: 18, minuto: 30 },
]
const DURACAO_MS = 105 * 60 * 1000

export function estadoDaTransmissao(agora = new Date()) {
  const domingo = proximoDiaDaSemana(0, agora)
  const candidatas = [domingo, somarDias(domingo, 7)].flatMap((dia) =>
    TRANSMISSOES.map((t) => comHora(dia, t.hora, t.minuto)),
  )
  const emAndamento = candidatas.find(
    (inicio) => agora >= inicio && agora.getTime() < inicio.getTime() + DURACAO_MS,
  )
  if (emAndamento) return { aoVivo: true as const, inicio: emAndamento }
  const proxima = candidatas.find((inicio) => inicio > agora)!
  return { aoVivo: false as const, inicio: proxima }
}

export function contagem(ate: Date, agora = new Date()) {
  const total = Math.max(0, Math.floor((ate.getTime() - agora.getTime()) / 1000))
  return {
    dias: Math.floor(total / 86400),
    horas: Math.floor((total % 86400) / 3600),
    minutos: Math.floor((total % 3600) / 60),
    segundos: total % 60,
  }
}

/** Relógio que só acorda uma vez por segundo, para a contagem regressiva. */
export function useAgora(intervaloMs = 1000) {
  const [agora, setAgora] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setAgora(new Date()), intervaloMs)
    return () => clearInterval(id)
  }, [intervaloMs])
  return agora
}

export type Carga<T> = { estado: 'carregando' } | { estado: 'erro' } | { estado: 'pronto'; dados: T }

export function usePassagem(referencia: string) {
  const [carga, setCarga] = useState<Carga<{ referencia: string; versiculos: { numero: number; texto: string }[] }>>({
    estado: 'carregando',
  })
  useEffect(() => {
    let vivo = true
    const passagem = lerReferencia(referencia)
    if (!passagem) {
      setCarga({ estado: 'erro' })
      return
    }
    setCarga({ estado: 'carregando' })
    buscarPassagem(passagem)
      .then((versiculos) => {
        if (vivo) setCarga({ estado: 'pronto', dados: { referencia: formatarReferencia(passagem), versiculos } })
      })
      .catch(() => vivo && setCarga({ estado: 'erro' }))
    return () => {
      vivo = false
    }
  }, [referencia])
  return carga
}

export function referenciaDoDia(d = new Date()) {
  return versiculosDoDia[diaDoAno(d) % versiculosDoDia.length]
}

export const soma = (valores: number[]) => valores.reduce((a, b) => a + b, 0)

/** Último mês fechado, usado na prestação de contas pública. */
export function mesFechado() {
  const mes = financas.find((m) => m.mesesAtras === 1)!
  const data = new Date()
  data.setDate(1)
  data.setMonth(data.getMonth() - 1)
  const totalSaidas = soma(mes.saidas)
  return {
    data,
    entradas: soma(mes.entradas),
    saidas: totalSaidas,
    porCategoria: categoriasSaida
      .map((nome, i) => ({ nome, valor: mes.saidas[i], fatia: mes.saidas[i] / totalSaidas }))
      .sort((a, b) => b.valor - a.valor),
  }
}
