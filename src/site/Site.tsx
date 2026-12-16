import { ArrowRight, List, X } from '@phosphor-icons/react'
import Lenis from 'lenis'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Foto } from '../componentes/Foto'
import { Marca } from '../componentes/Marca'
import { igreja } from '../data/igreja'
import { gsap, MEDIA, ScrollTrigger, useGSAP } from '../lib/animar'
import { formatar } from '../lib/datas'
import { estadoDaTransmissao } from '../lib/igreja'
import { CelulasPublicas } from './CelulasPublicas'
import { Agenda, AoVivo, Contas, Destaques, Horarios, Ministerios, Rodape, VersiculoDoDia, Visite } from './secoes'

const menu = [
  { id: 'ao-vivo', nome: 'Ao vivo' },
  { id: 'agenda', nome: 'Agenda' },
  { id: 'ministerios', nome: 'Ministérios' },
  { id: 'contas', nome: 'Prestação de contas' },
]

export default function Site() {
  const raiz = useRef<HTMLDivElement>(null)
  const lenis = useRef<Lenis | null>(null)
  const [menuAberto, setMenuAberto] = useState(false)
  const proxima = estadoDaTransmissao().inicio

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
        // Abertura: a frase sobe linha a linha e as fotos se descobrem de baixo para cima (primeiro a mensagem, depois as pessoas).
        gsap
          .timeline({ defaults: { ease: 'saida' } })
          .from('[data-hero-linha]', { yPercent: 112, duration: 1, stagger: 0.09 }, 0.05)
          .from('[data-hero-apoio]', { opacity: 0, y: 16, duration: 0.8, stagger: 0.08 }, 0.4)
          .from('[data-hero-foto]', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.2, stagger: 0.15 }, 0.2)
          .from('[data-hero-selo]', { opacity: 0, scale: 0.92, duration: 0.6 }, 0.9)

        // Profundidade: a foto menor sobe um pouco mais depressa que a grande enquanto o topo sai da tela.
        gsap.to('[data-hero-menor]', {
          yPercent: -18,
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
        <section id="topo" data-hero className="mx-auto grid w-full max-w-[1400px] items-center gap-10 px-6 pt-10 pb-16 md:px-10 lg:min-h-[calc(100dvh-4.5rem)] lg:grid-cols-[11fr_9fr] lg:gap-16 lg:py-12">
          <div>
            <h1 className="text-[clamp(3rem,7vw,6.5rem)] leading-[0.94] font-bold tracking-[-0.04em]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span data-hero-linha className="block">
                  Uma casa
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.08em]">
                <span data-hero-linha className="block">
                  firmada na
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.14em]">
                <span data-hero-linha className="block text-primaria">
                  Palavra.
                </span>
              </span>
            </h1>
            <p data-hero-apoio className="mt-6 max-w-lg text-lg leading-relaxed text-suave md:text-xl">
              Uma igreja de bairro, de portas abertas. Venha como está, traga a família e fique para o café.
            </p>
            <div data-hero-apoio className="mt-8 flex flex-wrap gap-3">
              <a href="#visite" onClick={irPara('visite')} className="botao botao-cheio h-14 px-7 text-lg">
                Planeje sua visita
                <ArrowRight size={20} weight="bold" />
              </a>
              <a href="#ao-vivo" onClick={irPara('ao-vivo')} className="botao botao-contorno h-14 px-7 text-lg">
                Assistir ao vivo
              </a>
            </div>
          </div>

          {/* fotos de dia, inteiras: quem chega vê gente, não um palco */}
          <div className="relative pb-[14%] pl-[10%]">
            <div data-hero-foto>
              <Foto chave="recepcao" prioridade proporcao="4/5" className="rounded-cartao" />
            </div>
            <div data-hero-menor className="absolute bottom-0 left-0 w-[46%]">
              <div data-hero-foto className="rounded-cartao bg-fundo p-2">
                <Foto chave="criancas" prioridade proporcao="1/1" className="rounded-campo" />
              </div>
            </div>
            <p data-hero-selo className="num absolute top-6 right-0 rounded-l-campo bg-acento-claro px-5 py-4 text-noite md:top-10">
              <span className="block text-sm font-semibold">Próximo culto</span>
              <span className="block text-2xl leading-tight font-bold first-letter:uppercase md:text-3xl">
                {formatar.diaSemana(proxima)}, {formatar.hora(proxima)}
              </span>
            </p>
          </div>
        </section>

        <Horarios />
        <Destaques />
        <VersiculoDoDia />
        <AoVivo />
        <Agenda />
        <Ministerios />
        <Contas />
        <CelulasPublicas />
        <Visite />
      </main>
      <Rodape />
    </div>
  )
}
