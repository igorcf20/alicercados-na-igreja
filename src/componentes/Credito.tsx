/*
  Crédito da KodeMI. A licença (PolyForm Noncommercial) pede que o aviso de autoria
  acompanhe o sistema: ele aparece no site, no painel, no portal e na central de culto.
  `sobreEscuro` usa a versão clara do logo, para fundos escuros fixos (rodapé do site, central).
*/

export const KODEMI = 'https://www.kodemi.pt/'

export function LogoKodemi({ sobreEscuro = false, className = 'h-6' }: { sobreEscuro?: boolean; className?: string }) {
  // versão compacta (sem a frase de baixo), legível em tamanho pequeno
  const claro = <img src="/marca/kodemi-compacto-claro.png" alt="KodeMI" width={283} height={61} className={`w-auto ${className}`} />
  if (sobreEscuro) return claro
  return (
    <>
      <img src="/marca/kodemi-compacto.png" alt="KodeMI" width={283} height={61} className={`w-auto dark:hidden ${className}`} />
      <img src="/marca/kodemi-compacto-claro.png" alt="KodeMI" width={283} height={61} className={`hidden w-auto dark:block ${className}`} />
    </>
  )
}

/** Linha "Sistema feito pela KodeMI" com o logo, que leva ao site da empresa. */
export function CreditoKodemi({ sobreEscuro = false, className = '' }: { sobreEscuro?: boolean; className?: string }) {
  return (
    <a
      href={KODEMI}
      target="_blank"
      rel="noreferrer"
      aria-label="Sistema feito pela KodeMI. Abre o site da KodeMI"
      className={`group inline-flex min-h-11 items-center gap-2.5 text-xs ${sobreEscuro ? 'text-neve/70 hover:text-neve' : 'text-suave hover:text-tinta'} ${className}`}
    >
      <span>Sistema feito pela</span>
      <LogoKodemi sobreEscuro={sobreEscuro} className="h-5 transition-opacity group-hover:opacity-80" />
    </a>
  )
}
