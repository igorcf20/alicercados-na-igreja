import { useEffect, useState } from 'react'
import { formatarContagem, useFaltam } from './tempo'
import { useSinal } from './sinal'

function useRelogio() {
  const [agora, setAgora] = useState(() => new Date())
  useEffect(() => {
    const relogio = setInterval(() => setAgora(new Date()), 1000)
    return () => clearInterval(relogio)
  }, [])
  return agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

/**
 * Monitor de palco: para quem canta e prega. Mostra o que está no telão, o que vem a seguir e a hora.
 * Fica aberto numa tela virada para o palco, no mesmo computador da central.
 */
export default function Palco() {
  const sinal = useSinal()
  const hora = useRelogio()
  const contagem = sinal.tela?.tipo === 'contagem' ? sinal.tela.ate : undefined
  const faltam = useFaltam(contagem)
  useEffect(() => {
    document.title = 'Palco · Alicerçados'
  }, [])

  const agora = sinal.escuro
    ? 'Tela escura'
    : sinal.tela?.tipo === 'logo'
      ? 'Logo da igreja'
      : sinal.tela?.tipo === 'contagem'
        ? `Contagem: ${formatarContagem(faltam)}`
        : null

  return (
    <main className="grid h-dvh grid-rows-[auto_minmax(0,1fr)_auto] gap-[2vh] bg-noite p-[3vh] text-neve">
      <h1 className="sr-only">Tela de palco</h1>
      <header className="flex items-baseline justify-between">
        <p className="text-[2.4vh] font-semibold text-acento-claro">No telão</p>
        <p className="num text-[6vh] leading-none font-bold" aria-label={`São ${hora}`}>
          {hora}
        </p>
      </header>

      <section aria-label="Agora no telão" className="grid content-center">
        {agora ? (
          <p className="text-center text-[6vh] font-semibold text-neve/70">{agora}</p>
        ) : sinal.slide ? (
          <div className="grid gap-[1.2vh] text-[6.4vh] leading-[1.2] font-semibold tracking-tight">
            {sinal.slide.linhas.map((l, i) => (
              <p key={i} className="text-balance">
                {l}
              </p>
            ))}
          </div>
        ) : (
          <p className="text-center text-[4vh] text-neve/60">Nada no telão</p>
        )}
      </section>

      <section aria-label="A seguir" className="border-t border-neve/20 pt-[2vh]">
        <p className="text-[2.2vh] font-semibold text-acento-claro">A seguir</p>
        {sinal.seguinte && !agora ? (
          <div className="mt-[1vh] grid gap-[0.4vh] text-[3.6vh] leading-snug text-neve/80">
            {sinal.seguinte.linhas.map((l, i) => (
              <p key={i} className="truncate">
                {l}
              </p>
            ))}
          </div>
        ) : (
          <p className="mt-[1vh] text-[3vh] text-neve/50">Fim deste item</p>
        )}
      </section>
    </main>
  )
}
