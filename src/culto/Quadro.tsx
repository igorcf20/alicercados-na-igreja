import { useState } from 'react'
import { Marca } from '../componentes/Marca'
import { useIgreja } from '../lib/cadastroIgreja'
import type { Sinal, Slide } from './sinal'
import { formatarContagem, useFaltam } from './tempo'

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

function TelaLogo() {
  const { nome, logo } = useIgreja()
  return (
    <div className="quadro-sobe absolute inset-0 grid place-items-center">
      <Marca nome={nome} logo={logo} empilhado className="text-[4.6cqw] [&_img]:h-[9cqw] [&_img]:max-w-[40cqw] [&_svg]:size-[9cqw] gap-[2cqw]" />
    </div>
  )
}

function TelaContagem({ ate, texto }: { ate: number; texto: string }) {
  const faltam = useFaltam(ate)
  return (
    <div className="quadro-sobe absolute inset-0 flex flex-col items-center justify-center gap-[2cqw] text-center">
      {faltam > 0 ? (
        <>
          <p className="text-[2.6cqw] font-medium text-acento-claro">{texto || 'O culto começa em'}</p>
          <p className="num text-[15cqw] leading-none font-bold tracking-tight" role="timer">
            {formatarContagem(faltam)}
          </p>
        </>
      ) : (
        <p className="text-[6cqw] font-semibold tracking-tight">Seja bem-vindo</p>
      )}
    </div>
  )
}

/**
 * O quadro projetado. Usa unidades do próprio contêiner (cqw), então a prévia da central
 * e o telão em tela cheia mostram exatamente a mesma composição.
 * Com `animar`, o slide que sai se desfaz para cima enquanto as linhas do novo sobem, sem piscar.
 */
export function Quadro({ sinal, animar, className = '' }: { sinal: Sinal; animar?: boolean; className?: string }) {
  const { slide, escuro, tela } = sinal
  // guarda o slide anterior durante a troca (ajuste de estado na própria renderização)
  const [troca, setTroca] = useState<{ atual: Slide | null; anterior: Slide | null }>({ atual: slide, anterior: null })
  if (chaveDe(troca.atual) !== chaveDe(slide)) setTroca({ atual: slide, anterior: troca.atual })
  const mostraSlide = !!slide && !escuro && !tela

  return (
    <div className={`@container relative overflow-hidden bg-noite text-neve ${className}`}>
      <div className={`absolute inset-0 transition-opacity duration-500 ease-saida ${mostraSlide ? 'opacity-100' : 'opacity-0'}`}>
        {animar && troca.anterior && <Camada key={`sai-${chaveDe(troca.anterior)}`} slide={troca.anterior} className="quadro-sai" />}
        {slide && <Camada key={chaveDe(slide)} slide={slide} className="" animar={animar} />}
      </div>
      {!escuro && tela?.tipo === 'logo' && <TelaLogo />}
      {!escuro && tela?.tipo === 'contagem' && <TelaContagem key={tela.ate} ate={tela.ate} texto={tela.texto} />}
    </div>
  )
}
