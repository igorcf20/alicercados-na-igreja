import { useSyncExternalStore } from 'react'
import { PESSOAIS, VAZIO, type Usuario } from '../../servidor/regras'
import { limparImagens } from './imagens'
import { emServidor } from './servidor'

/**
 * A única porta de leitura e escrita de dados.
 * Na demonstração, cada coleção fica no localStorage do navegador.
 * Com o servidor, as coleções da igreja vêm da API e o que não for delas continua no aparelho.
 */
const PREFIXO = 'alicercados:'
const ouvintes = new Map<string, Set<() => void>>()
const memoria = new Map<string, unknown>()

type Guardado = { valor: unknown; versao: number }
const remoto = new Map<string, Guardado>()
const pendentes = new Map<string, ((v: unknown) => unknown)[]>()
const enviando = new Set<string>()
const iniciais = new Map<string, unknown>()

export let usuario: Usuario | null = null

const doServidor = (chave: string) => emServidor && (chave in VAZIO || (!!usuario && PESSOAIS.includes(chave)))

/** valor de uma chave que o servidor não mandou: nunca os dados de exemplo */
function semNada(chave: string) {
  if (chave in VAZIO) return structuredClone(VAZIO[chave])
  const inicial = iniciais.get(chave)
  return Array.isArray(inicial) ? [] : inicial
}

function ler<T>(chave: string, inicial: T): T {
  if (memoria.has(chave)) return memoria.get(chave) as T
  let valor = inicial
  if (doServidor(chave)) {
    iniciais.set(chave, inicial)
    valor = (remoto.get(chave)?.valor ?? semNada(chave)) as T
  } else {
    try {
      const bruto = localStorage.getItem(PREFIXO + chave)
      if (bruto) valor = JSON.parse(bruto) as T
    } catch {
      // armazenamento indisponível ou corrompido: segue com os dados iniciais
    }
  }
  memoria.set(chave, valor)
  return valor
}

const avisarTelas = (chave: string) => ouvintes.get(chave)?.forEach((avisar) => avisar())

export function gravar<T>(chave: string, valor: T) {
  memoria.set(chave, valor)
  try {
    localStorage.setItem(PREFIXO + chave, JSON.stringify(valor))
  } catch {
    // sem espaço ou em modo privado: os dados valem só até fechar a aba
  }
  avisarTelas(chave)
}

export const falhou = (mensagem: string) => window.dispatchEvent(new CustomEvent('alicercados:erro', { detail: mensagem }))

/** Manda as mudanças de uma chave, uma de cada vez; se outra pessoa gravou antes, refaz por cima do novo. */
async function enviar(chave: string) {
  if (enviando.has(chave)) return
  enviando.add(chave)
  const fila = pendentes.get(chave)!
  let tentativas = 0
  while (fila.length) {
    const base = remoto.get(chave) ?? { valor: undefined, versao: 0 }
    const lote = fila.length
    const valor = fila.slice(0, lote).reduce((v, f) => f(v), base.valor ?? semNada(chave))
    try {
      const r = await fetch(`/api/dados/${chave}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ versao: base.versao, valor }) })
      const corpo = await r.json().catch(() => ({}))
      if (r.ok) {
        remoto.set(chave, corpo)
        fila.splice(0, lote)
        tentativas = 0
      } else if (r.status === 409 && ++tentativas < 4) {
        remoto.set(chave, corpo)
      } else {
        fila.length = 0
        falhou(corpo.erro ?? 'Não foi possível salvar. Tente de novo.')
      }
    } catch {
      fila.length = 0
      falhou('Sem conexão com o servidor. A última mudança não foi salva.')
    }
  }
  enviando.delete(chave)
  memoria.set(chave, remoto.get(chave)?.valor ?? semNada(chave))
  avisarTelas(chave)
}

/** Busca no servidor quem está logado e o que essa pessoa pode ver. */
export async function sincronizar() {
  const r = await fetch('/api/inicio')
  if (!r.ok) throw new Error('O servidor não respondeu.')
  const { usuario: conta, dados } = (await r.json()) as { usuario: Usuario | null; dados: Record<string, Guardado> }
  const mudouDeConta = usuario && conta?.id !== usuario.id
  usuario = conta
  if (mudouDeConta) return window.location.reload()
  for (const [chave, novo] of Object.entries(dados)) {
    if (enviando.has(chave)) continue
    const antes = remoto.get(chave)
    remoto.set(chave, novo)
    if (antes && antes.versao === novo.versao && JSON.stringify(antes.valor) === JSON.stringify(novo.valor)) continue
    // lista pessoal ainda sem nada: a primeira leitura decide o vazio certo
    if (novo.valor === undefined) memoria.delete(chave)
    else memoria.set(chave, novo.valor)
    avisarTelas(chave)
  }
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
    const mudar = (atual: T) => (typeof proximo === 'function' ? (proximo as (a: T) => T)(atual) : proximo)
    const novo = mudar(ler(chave, inicial))
    if (!doServidor(chave)) return gravar(chave, novo)
    memoria.set(chave, novo)
    avisarTelas(chave)
    if (!pendentes.has(chave)) pendentes.set(chave, [])
    pendentes.get(chave)!.push(mudar as (v: unknown) => unknown)
    void enviar(chave)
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
