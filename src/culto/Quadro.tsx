import type { Sinal } from './sinal'

/**
 * O quadro projetado. Usa unidades do próprio contêiner (cqw), então a prévia da central
 * e o telão em tela cheia mostram exatamente a mesma composição.
 */
export function Quadro({ sinal, className = '' }: { sinal: Sinal; className?: string }) {
  const { slide, escuro } = sinal
  const visivel = slide && !escuro
  return (
    <div className={`@container relative overflow-hidden bg-noite text-neve ${className}`}>
      <div
        key={slide ? slide.linhas.join('|') : 'vazio'}
        className={`absolute inset-0 flex flex-col items-center justify-center px-[7cqw] text-center transition-opacity duration-300 ease-saida ${visivel ? 'opacity-100' : 'opacity-0'} ${visivel ? 'entra' : ''}`}
      >
        {slide && (
          <>
            <div className={slide.serifa ? 'versiculo text-[4.2cqw] leading-[1.35]' : 'text-[5cqw] leading-[1.25] font-semibold tracking-tight'}>
              {slide.linhas.map((l, i) => (
                <p key={i} className="text-balance">
                  {l}
                </p>
              ))}
            </div>
            {slide.rodape && <p className="absolute bottom-[5cqw] text-[1.9cqw] font-medium text-acento-claro">{slide.rodape}</p>}
          </>
        )}
      </div>
    </div>
  )
}
