import { useEffect, useState } from 'react'
import { emServidor } from '../lib/servidor'

/**
 * O que o telão mostra. Quem opera publica; telão, palco e controle escutam.
 * Na demonstração vale entre abas do mesmo navegador. Com o servidor, vale entre aparelhos:
 * o celular troca o slide e o telão, em outro computador, acompanha na hora.
 */
export type Slide = { linhas: string[]; rodape?: string; serifa?: boolean }
/** telas que não são letra: o logo entre um momento e outro, e a contagem antes do culto */
export type Tela = { tipo: 'logo' } | { tipo: 'contagem'; ate: number; texto: string }
/**
 * `seguinte` serve à tela de palco, que mostra aos músicos o que vem depois.
 * `posicao` diz qual item do roteiro e qual slide estão no ar, para outro aparelho continuar dali.
 */
export type Sinal = { slide: Slide | null; escuro: boolean; tela?: Tela | null; seguinte?: Slide | null; posicao?: { item: string; indice: number } | null; id?: string | null }

const CANAL = 'alicercados-culto'
const CHAVE = 'alicercados:culto-sinal'
const VAZIO: Sinal = { slide: null, escuro: false }

function ler(): Sinal {
  try {
    return (JSON.parse(localStorage.getItem(CHAVE) ?? '') as Sinal) ?? VAZIO
  } catch {
    return VAZIO
  }
}

/** ids do que esta página enviou: quando voltam pelo servidor, não são novidade */
const enviados: string[] = []

export function publicar(semId: Sinal) {
  const sinal = { ...semId, id: crypto.randomUUID() }
  enviados.push(sinal.id)
  if (enviados.length > 30) enviados.shift()
  // o localStorage serve o telão aberto depois; o canal avisa o que já está aberto neste computador
  try {
    localStorage.setItem(CHAVE, JSON.stringify(sinal))
  } catch {
    // sem armazenamento: o canal ainda avisa
  }
  const canal = new BroadcastChannel(CANAL)
  canal.postMessage(sinal)
  canal.close()
  if (emServidor) {
    void fetch('/api/culto/sinal', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(sinal) }).catch(() => {
      // sem rede: o próximo envio leva o estado inteiro de novo
    })
  }
}

/** sinal ao vivo e, com servidor, se a conexão está de pé (na demonstração, sempre) */
export function useCanal() {
  const [sinal, setSinal] = useState<Sinal>(ler)
  const [conectado, setConectado] = useState(!emServidor)
  useEffect(() => {
    const canal = new BroadcastChannel(CANAL)
    canal.onmessage = (e: MessageEvent<Sinal>) => setSinal(e.data)
    if (!emServidor) return () => canal.close()
    // o navegador reconecta sozinho se a rede cair; o servidor manda o estado atual a cada conexão
    const fonte = new EventSource('/api/culto/sinal')
    fonte.onopen = () => setConectado(true)
    fonte.onerror = () => setConectado(false)
    fonte.onmessage = (e: MessageEvent<string>) => {
      try {
        const novo = JSON.parse(e.data) as Sinal
        setConectado(true)
        if (!novo.id || !enviados.includes(novo.id)) setSinal(novo)
      } catch {
        // mensagem ilegível: espera a próxima
      }
    }
    return () => {
      canal.close()
      fonte.close()
    }
  }, [])
  return { sinal, conectado }
}

export function useSinal() {
  return useCanal().sinal
}
