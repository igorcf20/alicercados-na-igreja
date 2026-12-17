import { useEffect, useState } from 'react'

/** Avisa quando o servidor recusa ou não recebe uma mudança. */
export function ErroDeGravacao() {
  const [mensagem, setMensagem] = useState('')
  useEffect(() => {
    const ouvir = (e: Event) => setMensagem((e as CustomEvent<string>).detail)
    window.addEventListener('alicercados:erro', ouvir)
    return () => window.removeEventListener('alicercados:erro', ouvir)
  }, [])
  if (!mensagem) return null
  return (
    <div role="alert" className="cartao fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md items-center gap-3 bg-erro-fundo p-4 text-erro">
      <p className="flex-1 font-medium">{mensagem}</p>
      <button type="button" className="botao botao-quieto" onClick={() => setMensagem('')}>Fechar</button>
    </div>
  )
}
