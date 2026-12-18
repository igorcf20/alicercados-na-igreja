import { useState } from 'react'
import type { Sinal, Slide } from './sinal'

const chaveDe = (s: Slide | null) => (s ? `${s.linhas.join('|')}|${s.rodape ?? ''}` : 'vazio')

function Camada({ slide, className, animar }: { slide: Slide; className: string; animar?: boolean }) {
  return (
    <div className={`absolute inset-0 flex flex-col items-center justify-center px-[7cqw] text-center ${className}`}>
      <div className={slide.serifa ? 'versiculo text-[4.2cqw] leading-[1.35]' : 'text-[5cqw] leading-[1.25] font-semibold tracking-tight'}>
        {slide.linhas.map((l, i) => (
          <p key={i} className={`text-balance ${animar ? 'quadro-linha' : ''}`} style={animar ? { animationDelay: `${180 + i * 110}ms` } : undefined}>
            {l}
          </p>
        ))}
      </div>
      {slide.rodape && <p className={`absolute bottom-[5cqw] text-[1.9cqw] font-medium text-acento-claro ${animar ? 'quadro-linha' : ''}`} style={animar ? { animationDelay: '520ms' } : undefined}>{slide.rodape}</p>}
    </div>
  )
}

/**
 * O quadro projetado. Usa unidades do próprio contêiner (cqw), então a prévia da central
 * e o telão em tela cheia mostram exatamente a mesma composição.
 * Com `animar`, o slide que sai se desfaz para cima enquanto as linhas do novo sobem, sem piscar.
 */
export function Quadro({ sinal, animar, className = '' }: { sinal: Sinal; animar?: boolean; className?: string }) {
  const { slide, escuro } = sinal
  // guarda o slide anterior durante a troca (ajuste de estado na própria renderização)
  const [troca, setTroca] = useState<{ atual: Slide | null; anterior: Slide | null }>({ atual: slide, anterior: null })
  if (chaveDe(troca.atual) !== chaveDe(slide)) setTroca({ atual: slide, anterior: troca.atual })

  return (
    <div className={`@container relative overflow-hidden bg-noite text-neve ${className}`}>
      <div className={`absolute inset-0 transition-opacity duration-500 ease-saida ${slide && !escuro ? 'opacity-100' : 'opacity-0'}`}>
        {animar && troca.anterior && <Camada key={`sai-${chaveDe(troca.anterior)}`} slide={troca.anterior} className="quadro-sai" />}
        {slide && <Camada key={chaveDe(slide)} slide={slide} className="" animar={animar} />}
      </div>
    </div>
  )
}
