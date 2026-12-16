import { ArrowRight, CaretLeft, CaretRight } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Banner } from '../data/igreja'
import { Foto } from './Foto'

/** Um banner: foto de fundo com véu escuro à esquerda, onde fica o texto. */
export function FaixaDeBanner({ banner: b, previa, compacto }: { banner: Banner; previa?: boolean; compacto?: boolean }) {
  const botao = b.link && b.rotulo && (
    <span className="botao mt-5 bg-neve text-noite">
      {b.rotulo} <ArrowRight size={16} weight="bold" />
    </span>
  )
  const conteudo = (
    <div className={`relative isolate flex items-end overflow-hidden bg-noite text-neve ${compacto ? 'min-h-56 rounded-cartao' : 'min-h-72 md:min-h-96'}`}>
      <Foto chave={b.imagem} alt="" className="absolute! inset-0 -z-20 size-full" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-noite/90 via-noite/55 to-noite/10 max-md:bg-linear-to-t" />
      <div className={compacto ? 'p-5' : 'w-full p-6 md:p-12'}>
        <p className={`max-w-xl leading-[1.05] font-semibold text-balance ${compacto ? 'text-2xl' : 'text-3xl md:text-5xl'}`}>{b.titulo}</p>
        {b.texto && <p className={`mt-3 max-w-md leading-relaxed text-neve/85 ${compacto ? 'text-sm' : 'md:text-lg'}`}>{b.texto}</p>}
        {botao}
      </div>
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

/** Vários banners: um por vez, com setas e marcadores. Sem troca automática, para ninguém perder o que estava lendo. */
export function Banners({ banners, compacto }: { banners: Banner[]; compacto?: boolean }) {
  const [indice, setIndice] = useState(0)
  if (banners.length === 0) return null
  const atual = banners[Math.min(indice, banners.length - 1)]
  const passo = (d: number) => setIndice((i) => (Math.min(i, banners.length - 1) + d + banners.length) % banners.length)
  return (
    <section aria-roledescription="carrossel" aria-label="Destaques" className="relative">
      <div key={atual.id} className="entra" aria-live="polite">
        <FaixaDeBanner banner={atual} compacto={compacto} />
      </div>
      {banners.length > 1 && (
        <div className={`absolute right-4 flex items-center gap-2 ${compacto ? 'top-4' : 'bottom-6 md:right-12 md:bottom-12'}`}>
          <span className="num mr-1 text-sm font-medium text-neve">
            {Math.min(indice, banners.length - 1) + 1} de {banners.length}
          </span>
          <button type="button" onClick={() => passo(-1)} aria-label="Destaque anterior" className="grid size-11 place-items-center rounded-full bg-neve/15 text-neve backdrop-blur-sm hover:bg-neve/30">
            <CaretLeft size={18} weight="bold" />
          </button>
          <button type="button" onClick={() => passo(1)} aria-label="Próximo destaque" className="grid size-11 place-items-center rounded-full bg-neve/15 text-neve backdrop-blur-sm hover:bg-neve/30">
            <CaretRight size={18} weight="bold" />
          </button>
        </div>
      )}
    </section>
  )
}
