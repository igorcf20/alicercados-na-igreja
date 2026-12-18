import type { ReactNode } from 'react'
import { Foto } from '../componentes/Foto'

/*
  Elementos gráficos do site, um lugar só para todos: o traço de pincel amarelo sob os títulos,
  a fita adesiva sobre as fotos e a foto com o canto cortado na diagonal.
*/

/** Traço de pincel amarelo, desenhado sob a palavra quando o título chega à tela. */
export function Pincel({ className = '' }: { className?: string }) {
  return (
    <svg data-pincel viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true" className={`pointer-events-none absolute -bottom-[0.14em] left-0 h-[0.2em] w-full text-marca ${className}`}>
      <path d="M4 11C62 5 140 2 214 4c30 1 58 3 82 6l-3 6c-4 1-3 3 1 4l-2 3C222 18 150 17 84 18c-28 1-52 3-78 5l-1-6c4-1 4-3 0-4Z" fill="currentColor" />
    </svg>
  )
}

/** Trecho de um título com o pincel por baixo. O texto fica por cima do traço. */
export function Sublinhado({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block">
      <Pincel />
      <span className="relative">{children}</span>
    </span>
  )
}

/** Separa a última palavra de uma frase para receber o pincel. */
export function comPincel(frase: string) {
  const limpa = frase.trim().replace(/[.!]$/, '')
  const corte = limpa.lastIndexOf(' ')
  if (corte < 0) return <Sublinhado>{limpa}</Sublinhado>
  return (
    <>
      {limpa.slice(0, corte)} <Sublinhado>{limpa.slice(corte + 1)}</Sublinhado>
    </>
  )
}

type FotoComFitaProps = {
  chave: string | undefined
  alt?: string
  proporcao?: string
  className?: string
  classeImagem?: string
  prioridade?: boolean
  /** lado em que o canto é cortado na diagonal */
  corte?: 'esquerda' | 'direita' | 'nenhum'
  /** onde a fita prende a foto */
  fita?: 'topo' | 'canto' | 'nenhuma'
  /** a abertura do site anima a própria foto; ali a cortina de rolagem fica de fora */
  semCortina?: boolean
}

/** Foto documental com o canto em diagonal e uma fita amarela prendendo, como nas referências do site. */
export function FotoComFita({ chave, alt, proporcao, className = '', classeImagem = '', prioridade, corte = 'esquerda', fita = 'topo', semCortina }: FotoComFitaProps) {
  const recorte = corte === 'esquerda' ? 'corte-diagonal' : corte === 'direita' ? 'corte-diagonal-direita' : ''
  return (
    <div className={`relative ${className}`}>
      {fita !== 'nenhuma' && (
        <span data-fita aria-hidden="true" className={`fita ${fita === 'topo' ? '-top-3 left-1/2 -translate-x-1/2 -rotate-3' : '-top-2 right-6 rotate-6'}`} />
      )}
      {/* o corte fica na moldura de fora; a cortina que revela a foto corre por dentro dele */}
      <div className={`h-full overflow-hidden rounded-cartao ${recorte}`}>
        <div data-cortina={semCortina ? undefined : true} className="h-full overflow-hidden">
          <div className="h-full">
            <Foto chave={chave} alt={alt} proporcao={proporcao} prioridade={prioridade} className="h-full" classeImagem={classeImagem} />
          </div>
        </div>
      </div>
    </div>
  )
}
