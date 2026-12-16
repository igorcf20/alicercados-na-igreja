import { X } from '@phosphor-icons/react'
import { useEffect, useRef, type ReactNode } from 'react'

const tons = {
  neutro: 'bg-superficie-2 text-suave',
  ok: 'bg-ok-fundo text-ok',
  alerta: 'bg-alerta-fundo text-alerta',
  erro: 'bg-erro-fundo text-erro',
  primaria: 'bg-tom text-primaria',
} as const

export function Etiqueta({ tom = 'neutro', children }: { tom?: keyof typeof tons; children: ReactNode }) {
  return <span className={`etiqueta ${tons[tom]}`}>{children}</span>
}

export function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/)
  return ((partes[0]?.[0] ?? '') + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase()
}

export function Avatar({ nome, tamanho = 36 }: { nome: string; tamanho?: number }) {
  return (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-full bg-tom font-semibold text-primaria"
      style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.36 }}
    >
      {iniciais(nome)}
    </span>
  )
}

type OpcaoSegmento<T extends string> = { valor: T; rotulo: string }

export function Segmentado<T extends string>({
  opcoes,
  valor,
  aoMudar,
  rotulo,
}: {
  opcoes: OpcaoSegmento<T>[]
  valor: T
  aoMudar: (v: T) => void
  rotulo: string
}) {
  return (
    <div role="group" aria-label={rotulo} className="sem-barra inline-flex max-w-full gap-1 overflow-x-auto rounded-campo bg-superficie-2 p-1">
      {opcoes.map((o) => (
        <button
          key={o.valor}
          type="button"
          aria-pressed={valor === o.valor}
          onClick={() => aoMudar(o.valor)}
          className={`min-h-9 rounded-[6px] px-4 text-sm font-medium whitespace-nowrap transition-colors duration-150 ${valor === o.valor ? 'bg-superficie text-tinta shadow-cartao' : 'text-suave hover:text-tinta'}`}
        >
          {o.rotulo}
        </button>
      ))}
    </div>
  )
}

/** Diálogo nativo: foco preso, Esc fecha e o fundo escurece sem biblioteca. */
export function Dialogo({
  aberto,
  aoFechar,
  titulo,
  children,
}: {
  aberto: boolean
  aoFechar: () => void
  titulo: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (aberto && !d.open) {
      d.showModal()
      // o showModal leva o foco ao primeiro botão (fechar); quem pediu um campo inicial recebe o foco
      d.querySelector<HTMLElement>('[data-foco-inicial]')?.focus()
    }
    if (!aberto && d.open) d.close()
  }, [aberto])
  return (
    <dialog
      ref={ref}
      onClose={aoFechar}
      onClick={(e) => e.target === ref.current && aoFechar()}
      className="m-auto w-[min(520px,calc(100vw-2rem))] rounded-cartao border border-linha bg-superficie p-0 text-tinta shadow-flutuante backdrop:bg-noite/50 open:entra"
    >
      <div className="flex items-center justify-between gap-4 border-b border-linha px-6 py-4">
        <h2 className="text-lg font-semibold">{titulo}</h2>
        <button type="button" onClick={aoFechar} aria-label="Fechar" className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-superficie-2">
          <X size={20} />
        </button>
      </div>
      <div className="p-6">{children}</div>
    </dialog>
  )
}

export function Campo({ rotulo, erro, children, id }: { rotulo: string; erro?: string; children: ReactNode; id: string }) {
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {rotulo}
      </label>
      {children}
      {erro && <p className="text-sm text-erro">{erro}</p>}
    </div>
  )
}
