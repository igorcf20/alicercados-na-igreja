import { useSyncExternalStore } from 'react'
import { limparImagens } from './imagens'

/**
 * Armazém mínimo da demonstração: guarda cada coleção no localStorage do navegador.
 * É a única porta de leitura e escrita de dados, para que a troca por um servidor
 * (Supabase, por exemplo) aconteça só neste arquivo.
 */
const PREFIXO = 'alicercados:'
const ouvintes = new Map<string, Set<() => void>>()
const memoria = new Map<string, unknown>()

function ler<T>(chave: string, inicial: T): T {
  if (memoria.has(chave)) return memoria.get(chave) as T
  let valor = inicial
  try {
    const bruto = localStorage.getItem(PREFIXO + chave)
    if (bruto) valor = JSON.parse(bruto) as T
  } catch {
    // armazenamento indisponível ou corrompido: segue com os dados iniciais
  }
  memoria.set(chave, valor)
  return valor
}

export function gravar<T>(chave: string, valor: T) {
  memoria.set(chave, valor)
  try {
    localStorage.setItem(PREFIXO + chave, JSON.stringify(valor))
  } catch {
    // sem espaço ou em modo privado: os dados valem só até fechar a aba
  }
  ouvintes.get(chave)?.forEach((avisar) => avisar())
}

function assinar(chave: string, avisar: () => void) {
  if (!ouvintes.has(chave)) ouvintes.set(chave, new Set())
  ouvintes.get(chave)!.add(avisar)
  const aoMudarEmOutraAba = (e: StorageEvent) => {
    if (e.key === PREFIXO + chave) {
      memoria.delete(chave)
      avisar()
    }
  }
  window.addEventListener('storage', aoMudarEmOutraAba)
  return () => {
    ouvintes.get(chave)?.delete(avisar)
    window.removeEventListener('storage', aoMudarEmOutraAba)
  }
}

export function useArmazem<T>(chave: string, inicial: T) {
  const valor = useSyncExternalStore(
    (avisar) => assinar(chave, avisar),
    () => ler(chave, inicial),
  )
  const definir = (proximo: T | ((atual: T) => T)) => {
    const atual = ler(chave, inicial)
    gravar(chave, typeof proximo === 'function' ? (proximo as (a: T) => T)(atual) : proximo)
  }
  return [valor, definir] as const
}

/** Apaga tudo o que a demonstração gravou neste navegador. */
export function limparDemonstracao() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIXO))
      .forEach((k) => localStorage.removeItem(k))
  } catch {
    // nada a limpar
  }
  limparImagens()
  memoria.clear()
  ouvintes.forEach((grupo) => grupo.forEach((avisar) => avisar()))
}
