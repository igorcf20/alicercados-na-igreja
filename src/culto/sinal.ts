import { useEffect, useState } from 'react'

/** O que o telão mostra. A central publica, o telão escuta. Vale entre abas do mesmo navegador. */
export type Slide = { linhas: string[]; rodape?: string; serifa?: boolean }
export type Sinal = { slide: Slide | null; escuro: boolean }

const CANAL = 'alicercados-culto'
const CHAVE = 'alicercados:culto-sinal'
const VAZIO: Sinal = { slide: null, escuro: false }

function ler(): Sinal {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) ?? '') as Sinal
  } catch {
    return VAZIO
  }
}

export function publicar(sinal: Sinal) {
  // o localStorage serve o telão aberto depois; o canal avisa o que já está aberto
  localStorage.setItem(CHAVE, JSON.stringify(sinal))
  const canal = new BroadcastChannel(CANAL)
  canal.postMessage(sinal)
  canal.close()
}

export function useSinal() {
  const [sinal, setSinal] = useState<Sinal>(ler)
  useEffect(() => {
    const canal = new BroadcastChannel(CANAL)
    canal.onmessage = (e: MessageEvent<Sinal>) => setSinal(e.data)
    return () => canal.close()
  }, [])
  return sinal
}
