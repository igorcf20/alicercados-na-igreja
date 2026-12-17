import { ArrowRight, List, X } from '@phosphor-icons/react'
import Lenis from 'lenis'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Foto } from '../componentes/Foto'
import { Marca } from '../componentes/Marca'
import { igreja } from '../data/igreja'
import { gsap, MEDIA, ScrollTrigger, useGSAP } from '../lib/animar'
import { CelulasPublicas } from './CelulasPublicas'
import { Agenda, AoVivo, Contas, Destaques, Horarios, Ministerios, Rodape, VersiculoDoDia, Visite } from './secoes'

const menu = [
  { id: 'ao-vivo', nome: 'Ao vivo' },
  { id: 'agenda', nome: 'Agenda' },
  { id: 'ministerios', nome: 'Ministérios' },
  { id: 'contas', nome: 'Prestação de contas' },
  { id: 'ofertar', nome: 'Ofertar' },
]

import { Ofertar } from './Ofertar'

export default function Site() {
  const raiz = useRef<HTMLDivElement>(null)
  const lenis = useRef<Lenis | null>(null)
  const [menuAberto, setMenuAberto] = useState(false)

  // Rolagem suave só para quem não pediu menos movimento; o ScrollTrigger segue o mesmo relógio.
  useEffect(() => {
    if (!window.matchMedia(MEDIA.movimento).matches) return
    const instancia = new Lenis({ duration: 1.1, anchors: { offset: -72 } })
    lenis.current = instancia
    instancia.on('scroll', ScrollTrigger.update)
    const bater = (tempo: number) => instancia.raf(tempo * 1000)
    gsap.ticker.add(bater)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(bater)
      instancia.destroy()
      lenis.current = null
    }
  }, [])

  // Quem chega por um link com âncora (vindo da página de um evento, por exemplo) cai na seção certa.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id) return
    // espera o ScrollTrigger medir a seção fixada dos ministérios, que muda a altura da página
    const espera = setTimeout(() => document.getElementById(id)?.scrollIntoView(), 350)
    return () => clearTimeout(espera)
  }, [])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(MEDIA.movimento, () => {
        // Abertura: a frase sobe linha a linha, o sublinhado amarelo se desenha e a foto assenta devagar.
        gsap
          .timeline({ defaults: { ease: 'saida' } })
          .from('[data-hero-foto]', { scale: 1.08, duration: 1.6 }, 0)
          .from('[data-hero-linha]', { yPercent: 112, duration: 1, stagger: 0.09 }, 0.1)
          .from('[data-hero-traco]', { scaleX: 0, duration: 0.7 }, 0.75)
          .from('[data-hero-apoio]', { opacity: 0, y: 16, duration: 0.8, stagger: 0.08 }, 0.5)

        // Ao rolar, a foto se aproxima um pouco enquanto a abertura sai da tela.
        gsap.to('[data-hero-foto] img', {
          scale: 1.06,
          yPercent: 4,
          ease: 'none',
          scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true },
        })

        // Blocos entram quando chegam à tela, em pequenos grupos.
        gsap.set('[data-revela]', { opacity: 0, y: 28 })
        ScrollTrigger.batch('[data-revela]', {
          start: 'top 88%',
          once: true,
          onEnter: (grupo) =>
            gsap.to(grupo, { opacity: 1, y: 0, duration: 0.8, ease: 'saida', stagger: 0.07, overwrite: true }),
        })

        // O traço amarelo dos títulos se desenha quando o título chega à tela (a transição fica no CSS).
        ScrollTrigger.batch('.traco', {
          start: 'top 85%',
          once: true,
          onEnter: (titulos) => titulos.forEach((t) => t.classList.add('desenhado')),
        })

        // Versículo do dia: as palavras acendem no ritmo da rolagem, como quem lê em voz alta.
        const palavras = gsap.utils.toArray<HTMLElement>('[data-palavra]')
        if (palavras.length) {
          gsap.fromTo(
            palavras,
            { opacity: 0.35 },
            {
              opacity: 1,
              ease: 'none',
              stagger: 0.5,
              scrollTrigger: { trigger: '[data-versiculo]', start: 'top 78%', end: 'bottom 55%', scrub: 0.4 },
            },
          )
        }

        // Prestação de contas: as barras crescem a partir do zero quando aparecem.
        gsap.from('[data-barra]', {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 1,
          ease: 'saida',
          stagger: 0.08,
          scrollTrigger: { trigger: '[data-barras]', start: 'top 80%', once: true },
        })
      })

      // Ministérios: no computador a rolagem vertical vira um passeio horizontal pelas fotos.
      mm.add(MEDIA.desktop, () => {
        const trilho = document.querySelector<HTMLElement>('[data-trilho]')
        const palco = document.querySelector<HTMLElement>('[data-palco]')
        if (!trilho || !palco) return
        const distancia = () => Math.max(0, trilho.scrollWidth - palco.clientWidth)
        gsap.to(trilho, {
          x: () => -distancia(),
          ease: 'none',
          scrollTrigger: {
            trigger: palco,
            start: 'top top',
            end: () => `+=${distancia()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        })
      })

      return () => mm.revert()
    },
    { scope: raiz },
  )

  const irPara = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    setMenuAberto(false)
    const alvo = document.getElementById(id)
    if (!alvo) return
    if (lenis.current) lenis.current.scrollTo(alvo, { offset: -72 })
    else alvo.scrollIntoView()
    history.replaceState(null, '', `#${id}`)
  }

  return (
    <div ref={raiz} className="overflow-x-clip bg-fundo">
      <header className="sticky top-0 z-40 border-b border-linha bg-fundo">
        <div className="mx-auto flex h-18 max-w-[1400px] items-center justify-between gap-6 px-6 md:px-10">
          <a href="#topo" onClick={irPara('topo')} aria-label={`${igreja.nome}, início`}>
            <Marca nome={igreja.nome} className="text-lg whitespace-nowrap text-primaria" />
          </a>
          <nav aria-label="Seções" className="hidden items-center gap-8 lg:flex">
            {menu.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={irPara(item.id)}
                className="py-2 text-base font-medium whitespace-nowrap underline-offset-8 hover:underline"
              >
                {item.nome}
              </a>
            ))}
            <Link to="/membro" className="py-2 text-base font-medium whitespace-nowrap underline-offset-8 hover:underline max-xl:hidden">
              Área do membro
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <a href="#visite" onClick={irPara('visite')} className="botao botao-cheio hidden sm:inline-flex">
              Planeje sua visita
            </a>
            <button
              type="button"
              className="grid size-11 place-items-center rounded-campo lg:hidden"
              aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={menuAberto}
              onClick={() => setMenuAberto((v) => !v)}
            >
              {menuAberto ? <X size={24} /> : <List size={24} />}
            </button>
          </div>
        </div>
        {menuAberto && (
          <nav aria-label="Seções" className="grid gap-1 border-t border-linha bg-fundo px-4 py-3 entra lg:hidden">
            {menu.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={irPara(item.id)}
                className="flex min-h-12 items-center rounded-campo px-2 text-lg font-medium hover:bg-superficie-2"
              >
                {item.nome}
              </a>
            ))}
            <Link to="/membro" className="flex min-h-12 items-center rounded-campo px-2 text-lg font-medium hover:bg-superficie-2">
              Área do membro
            </Link>
            <a href="#visite" onClick={irPara('visite')} className="botao botao-cheio mt-2 sm:hidden">
              Planeje sua visita
            </a>
          </nav>
        )}
      </header>

      <main>
        {/* Abertura: a foto da recepção ocupa a tela inteira e a frase fica embaixo, longe dos rostos */}
        <section id="topo" data-hero className="relative isolate flex min-h-[calc(100svh-4.5rem)] items-end overflow-hidden lg:min-h-[calc(100dvh-4.5rem)]">
          <div data-hero-foto className="absolute inset-0 -z-10">
            <Foto chave="recepcao" prioridade className="size-full" classeImagem="object-[60%_28%]" />
          </div>
          {/* só escurece a parte de baixo, onde está o texto; o resto da foto fica com a luz do dia */}
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-noite/90 via-noite/55 via-40% to-transparent to-75%" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 hidden bg-linear-to-r from-noite/60 via-noite/25 via-40% to-transparent to-65% lg:block" />
          <div className="mx-auto w-full max-w-[1400px] px-6 pt-40 pb-12 text-neve md:px-10 md:pb-16">
            <h1 className="max-w-4xl text-[clamp(2.75rem,6.4vw,6rem)] leading-[0.96] font-bold tracking-[-0.04em]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span data-hero-linha className="block">
                  Uma casa firmada
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.2em]">
                <span data-hero-linha className="block">
                  na{' '}
                  <span className="relative inline-block">
                    Palavra.
                    <span data-hero-traco aria-hidden="true" className="absolute right-[0.3em] -bottom-[0.06em] left-0 h-[0.09em] origin-left -rotate-1 rounded-[2px] bg-acento-claro" />
                  </span>
                </span>
              </span>
            </h1>
            <p data-hero-apoio className="mt-5 max-w-xl text-lg leading-relaxed text-neve/90 md:text-xl">
              Uma igreja de bairro, de portas abertas. Venha como está, traga a família e fique para o café.
            </p>
            <div data-hero-apoio className="mt-8 flex flex-wrap gap-3">
              <a href="#visite" onClick={irPara('visite')} className="botao h-14 bg-acento-claro px-7 text-lg text-noite hover:brightness-95">
                Planeje sua visita
                <ArrowRight size={20} weight="bold" />
              </a>
              <a href="#ao-vivo" onClick={irPara('ao-vivo')} className="botao h-14 border border-neve/70 px-7 text-lg text-neve hover:bg-neve/10">
                Assistir ao vivo
              </a>
            </div>
          </div>
        </section>

        <Horarios />
        <Destaques />
        <VersiculoDoDia />
        <AoVivo />
        <Agenda />
        <Ministerios />
        <Contas />
        <Ofertar />
        <CelulasPublicas />
        <Visite />
      </main>
      <Rodape />
    </div>
  )
}
