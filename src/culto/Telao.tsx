import { useEffect } from 'react'
import { Quadro } from './Quadro'
import { useSinal } from './sinal'

/** Saída do projetor: só o quadro, em tela cheia. Abra numa segunda tela e aperte F11. */
export default function Telao() {
  const sinal = useSinal()
  useEffect(() => {
    document.title = 'Telão · Alicerçados'
  }, [])
  return (
    <main className="grid h-dvh place-items-center bg-noite">
      <h1 className="sr-only">Telão do culto</h1>
      <Quadro sinal={sinal} className="aspect-video w-[min(100vw,177.78dvh)]" />
    </main>
  )
}
