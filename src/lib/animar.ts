import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(useGSAP, ScrollTrigger)

/** Curvas do sistema: saída forte para entradas, movimento para o que desliza na tela. */
export const CURVA_SAIDA = 'cubic-bezier(0.23, 1, 0.32, 1)'
gsap.registerEase('saida', (p) => 1 - Math.pow(1 - p, 4))

/** Condições usadas em gsap.matchMedia: animação completa só para quem não pediu menos movimento. */
export const MEDIA = {
  movimento: '(prefers-reduced-motion: no-preference)',
  reduzido: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
}

export { gsap, ScrollTrigger, useGSAP }
