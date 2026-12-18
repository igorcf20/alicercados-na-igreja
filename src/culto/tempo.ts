import { useEffect, useState } from 'react'

/** minutos e segundos que faltam, sempre com dois dígitos nos segundos */
export function formatarContagem(segundos: number) {
  const s = Math.max(0, segundos)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** segundos que faltam até `ate`, atualizado quatro vezes por segundo para não pular números */
export function useFaltam(ate: number | undefined) {
  const [agora, setAgora] = useState(Date.now)
  useEffect(() => {
    if (!ate) return
    const relogio = setInterval(() => setAgora(Date.now()), 250)
    return () => clearInterval(relogio)
  }, [ate])
  return ate ? Math.max(0, Math.ceil((ate - agora) / 1000)) : 0
}
