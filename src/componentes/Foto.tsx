import { useState, type ReactNode } from 'react'
import { useImagem } from '../lib/imagens'

type Props = {
  /** chave da biblioteca de fotos ou referência de imagem enviada */
  chave: string | undefined
  /** descrição para fotos enviadas, que não trazem uma */
  alt?: string
  /** proporção fixa do quadro, ex.: "4/5". Uma proporção por contexto. */
  proporcao?: string
  className?: string
  classeImagem?: string
  prioridade?: boolean
}

export function Foto({ chave, alt, proporcao, className = '', classeImagem = '', prioridade }: Props) {
  const [pronta, setPronta] = useState(false)
  const foto = useImagem(chave)
  return (
    <div
      className={`relative overflow-hidden bg-superficie-2 ${className}`}
      style={proporcao ? { aspectRatio: proporcao } : undefined}
    >
      {foto.src && <img
        src={foto.src}
        alt={alt ?? foto.alt}
        loading={prioridade ? 'eager' : 'lazy'}
        fetchPriority={prioridade ? 'high' : undefined}
        decoding="async"
        onLoad={() => setPronta(true)}
        ref={(img) => {
          if (img?.complete && img.naturalWidth > 0) setPronta(true)
        }}
        className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${pronta ? 'opacity-100' : 'opacity-0'} ${classeImagem}`}
      />}
    </div>
  )
}

/** Moldura que o movimento do site abre como cortina quando a foto chega à tela. */
export function Cortina({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <div data-cortina className={`overflow-hidden ${className}`}>
      <div>{children}</div>
    </div>
  )
}
