import { useImagem } from '../lib/imagens'

type Props = {
  className?: string
  comNome?: boolean
  nome?: string
  logo?: string
  /** nome em duas linhas: a primeira palavra em cima, menor */
  empilhado?: boolean
}

/** Raios de um sol nascendo: o semicírculo assenta na base e sete raios se abrem acima dele. */
function Sol() {
  const raios = [180, 150, 120, 90, 60, 30, 0].map((g) => {
    const r = (g * Math.PI) / 180
    return { x1: 16 + Math.cos(r) * 10.5, y1: 23 - Math.sin(r) * 10.5, x2: 16 + Math.cos(r) * 15, y2: 23 - Math.sin(r) * 15 }
  })
  return (
    <svg viewBox="0 0 32 32" className="size-9 shrink-0 text-marca" aria-hidden="true">
      <path d="M8.5 23a7.5 7.5 0 0 1 15 0Z" fill="currentColor" />
      {raios.map((l, i) => (
        <line key={i} {...l} stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      ))}
      <rect x="4" y="25.5" width="24" height="2.6" rx="1.3" fill="currentColor" />
    </svg>
  )
}

export function Marca({ className = '', comNome = true, nome = 'Alicerçados', logo, empilhado }: Props) {
  const { src } = useImagem(logo || undefined)
  const espaco = nome.indexOf(' ')
  const partir = empilhado && espaco > 0
  return (
    <span className={`inline-flex items-center gap-2.5 font-bold tracking-tight ${className}`}>
      {src ? <img src={src} alt={comNome ? '' : nome} className="h-9 w-auto max-w-32 shrink-0 object-contain" /> : <Sol />}
      {comNome &&
        (partir ? (
          <span className="grid leading-[1.05]">
            <span className="text-[0.72em] font-semibold">{nome.slice(0, espaco)}</span>
            <span>{nome.slice(espaco + 1)}</span>
          </span>
        ) : (
          <span>{nome}</span>
        ))}
    </span>
  )
}
