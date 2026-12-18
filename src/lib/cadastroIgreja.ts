import { igreja as PADRAO } from '../data/igreja'
import { useArmazem } from './armazem'
import type { Culto } from './visita'

/*
  Os dados da igreja que a secretaria preenche no painel. O que ainda não foi preenchido
  continua com o texto de exemplo de src/data/igreja.ts.
*/

export type DadosDaIgreja = {
  nome: string
  lema: string
  apresentacao: string
  endereco: string
  bairro: string
  email: string
  /** CNPJ da igreja, para a política de privacidade */
  cnpj: string
  /** quem responde pelos dados pessoais (encarregado da LGPD) */
  encarregado: string
  logo: string
  fotoAbertura: string
  fotoAoVivo: string
  fotoVisita: string
  fotoDevocional: string
  cultos: Culto[]
}

/** completa o que foi salvo com o exemplo; lista de cultos vazia volta à de exemplo para o site não quebrar */
export function completar(salvo: Partial<DadosDaIgreja> | null | undefined): DadosDaIgreja {
  const d = { ...PADRAO, ...salvo }
  return { ...d, cultos: Array.isArray(d.cultos) && d.cultos.length ? d.cultos : PADRAO.cultos }
}

/** a frase de abertura em linhas curtas, com as duas últimas palavras juntas e sem ponto final */
export function linhasDoLema(lema: string) {
  const palavras = lema.trim().replace(/\.$/, '').split(/\s+/)
  const linhas: string[] = []
  for (const p of palavras.slice(0, -2)) {
    const atual = linhas.at(-1)
    if (atual && `${atual} ${p}`.length <= 13) linhas[linhas.length - 1] = `${atual} ${p}`
    else linhas.push(p)
  }
  return [...linhas, palavras.slice(-2).join(' ')]
}

/** "18:30" do campo de horário em "18h30"; "10:00" em "10h" */
export function horaDoCampo(valor: string) {
  const [h, m] = valor.split(':')
  return `${Number(h)}h${m === '00' ? '' : m}`
}

/** "18h30" em "18:30", para o campo de horário */
export function horaParaCampo(hora: string) {
  const [h, m] = hora.split('h')
  return h ? `${h.padStart(2, '0')}:${(m || '').padStart(2, '0')}` : ''
}

export function useIgreja() {
  const [salvo, setSalvo] = useArmazem<Partial<DadosDaIgreja>>('igreja', {})
  return { ...completar(salvo), salvarIgreja: (dados: DadosDaIgreja) => setSalvo(dados) }
}
