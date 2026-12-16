type Props = { className?: string; comNome?: boolean; nome?: string }

/** Símbolo: um "A" assentado sobre uma base, a ideia de alicerce. */
export function Marca({ className = '', comNome = true, nome = 'Alicerçados' }: Props) {
  return (
    <span className={`inline-flex items-center gap-2.5 font-semibold tracking-tight ${className}`}>
      <svg viewBox="0 0 32 32" className="size-7 shrink-0" aria-hidden="true">
        <path d="M16 4 5 25h5l6-12 6 12h5L16 4Z" fill="currentColor" />
        <rect x="7" y="27" width="18" height="2.5" rx="1.25" className="fill-acento-claro" />
      </svg>
      {comNome && <span>{nome}</span>}
    </span>
  )
}
