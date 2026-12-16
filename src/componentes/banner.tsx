import { ArrowRight, CaretLeft, CaretRight } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Banner } from '../data/igreja'
import { Foto } from './Foto'

/** Um banner: bloco de cor com o texto de um lado e a foto inteira, sem véu, do outro. */
export function FaixaDeBanner({ banner: b, previa, compacto }: { banner: Banner; previa?: boolean; compacto?: boolean }) {
  const botao = b.link && b.rotulo && (
    <span className="botao botao-cheio mt-5">
      {b.rotulo} <ArrowRight size={16} weight="bold" />
    </span>
  )
  const conteudo = (
    <div className={`grid overflow-hidden rounded-cartao bg-tom text-tinta ${compacto ? '' : 'md:grid-cols-2'}`}>
      <div className={`flex flex-col items-start justify-center ${compacto ? 'order-2 p-5' : 'max-md:order-2 p-6 md:p-12 lg:p-16'}`}>
        <p className={`max-w-xl font-display leading-[1.02] font-semibold tracking-[-0.025em] text-balance ${compacto ? 'text-2xl' : 'text-3xl md:text-5xl'}`}>{b.titulo}</p>
        {b.texto && <p className={`mt-3 max-w-md leading-relaxed text-suave ${compacto ? 'text-sm' : 'md:text-lg'}`}>{b.texto}</p>}
        {botao}
      </div>
      <Foto chave={b.imagem} alt="" proporcao={compacto ? '16/9' : undefined} className={compacto ? '' : 'aspect-[16/10] md:aspect-auto md:min-h-96'} />
    </div>
  )
  if (previa || !b.link) return conteudo
  return b.link.startsWith('/') ? (
    <Link to={b.link} className="block">
      {conteudo}
    </Link>
  ) : (
    <a href={b.link} target="_blank" rel="noreferrer" className="block">
      {conteudo}
    </a>
  )
}

/** Vários banners: um por vez, com setas e contador. Sem troca automática, para ninguém perder o que estava lendo. */
export function Banners({ banners, compacto }: { banners: Banner[]; compacto?: boolean }) {
  const [indice, setIndice] = useState(0)
  if (banners.length === 0) return null
  const atual = banners[Math.min(indice, banners.length - 1)]
  const passo = (d: number) => setIndice((i) => (Math.min(i, banners.length - 1) + d + banners.length) % banners.length)
  const seta = 'grid size-11 place-items-center rounded-campo bg-superficie text-tinta transition-colors hover:bg-acento-claro hover:text-noite'
  return (
    <section aria-roledescription="carrossel" aria-label="Destaques" className="relative">
      <div key={atual.id} className="entra" aria-live="polite">
        <FaixaDeBanner banner={atual} compacto={compacto} />
      </div>
      {banners.length > 1 && (
        <div className={`absolute flex items-center gap-1 ${compacto ? 'top-3 right-3' : 'top-4 right-4 md:top-auto md:right-6 md:bottom-6'}`}>
          <span className="num grid h-11 place-items-center rounded-campo bg-superficie px-3 text-sm font-semibold text-tinta">
            {Math.min(indice, banners.length - 1) + 1} de {banners.length}
          </span>
          <button type="button" onClick={() => passo(-1)} aria-label="Destaque anterior" className={seta}>
            <CaretLeft size={18} weight="bold" />
          </button>
          <button type="button" onClick={() => passo(1)} aria-label="Próximo destaque" className={seta}>
            <CaretRight size={18} weight="bold" />
          </button>
        </div>
      )}
    </section>
  )
}
