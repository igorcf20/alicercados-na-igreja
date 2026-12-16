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
        // Abertura: a foto assenta e o título sobe linha a linha (hierarquia: primeiro a imagem, depois a frase).
        gsap
          .timeline({ defaults: { ease: 'saida' } })
          .from('[data-hero-foto]', { scale: 1.12, duration: 2.2 }, 0)
          .from('[data-hero-linha]', { yPercent: 112, duration: 1.1, stagger: 0.09 }, 0.15)
          .from('[data-hero-apoio]', { opacity: 0, y: 16, duration: 0.8, stagger: 0.08 }, 0.55)

        // Profundidade: a foto anda mais devagar que o texto enquanto o topo sai da tela.
        gsap.to('[data-hero-foto]', {
          yPercent: 14,
          ease: 'none',
          scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true },
        })
        gsap.to('[data-hero-conteudo]', {
          opacity: 0,
          y: -40,
          ease: 'none',
          scrollTrigger: { trigger: '[data-hero]', start: '35% top', end: '85% top', scrub: true },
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
            { opacity: 0.16 },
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

      // A barra de navegação ganha fundo assim que o topo em foto começa a sair.
      ScrollTrigger.create({
        start: 80,
        end: 'max',
        toggleClass: { targets: '[data-nav]', className: 'nav-solida' },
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
      <header
        data-nav
        className="group/nav fixed inset-x-0 top-0 z-40 text-neve transition-colors duration-300 [&.nav-solida]:text-tinta"
      >
        <div className="mx-auto mt-3 flex h-16 max-w-[1400px] items-center justify-between gap-6 rounded-full px-5 transition-[background-color,box-shadow,margin] duration-300 group-[.nav-solida]/nav:bg-superficie/85 group-[.nav-solida]/nav:shadow-cartao group-[.nav-solida]/nav:backdrop-blur-xl max-[1432px]:mx-4">
          <a href="#topo" onClick={irPara('topo')} aria-label={`${igreja.nome}, início`}>
            <Marca nome={igreja.nome} className="text-lg whitespace-nowrap" />
          </a>
          <nav aria-label="Seções" className="hidden items-center gap-1 lg:flex">
            {menu.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={irPara(item.id)}
                className="rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap opacity-85 transition-opacity hover:opacity-100"
              >
                {item.nome}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link
              to="/membro"
              className="hidden rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap opacity-85 transition-opacity hover:opacity-100 xl:block"
            >
              Área do membro
            </Link>
            <a
              href="#visite"
              onClick={irPara('visite')}
              className="botao hidden bg-neve text-noite group-[.nav-solida]/nav:bg-primaria group-[.nav-solida]/nav:text-sobre-primaria sm:inline-flex"
            >
              Planeje sua visita
            </a>
            <button
              type="button"
              className="grid size-11 place-items-center rounded-full lg:hidden"
              aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={menuAberto}
              onClick={() => setMenuAberto((v) => !v)}
            >
              {menuAberto ? <X size={24} /> : <List size={24} />}
            </button>
          </div>
        </div>
        {menuAberto && (
          <nav
            aria-label="Seções"
            className="mx-4 mt-2 grid gap-1 rounded-cartao bg-superficie p-3 text-tinta shadow-flutuante entra lg:hidden"
          >
            {menu.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={irPara(item.id)}
                className="flex min-h-12 items-center rounded-campo px-4 text-lg font-medium hover:bg-superficie-2"
              >
                {item.nome}
              </a>
            ))}
            <Link to="/membro" className="flex min-h-12 items-center rounded-campo px-4 text-lg font-medium hover:bg-superficie-2">
              Área do membro
            </Link>
            <a href="#visite" onClick={irPara('visite')} className="botao botao-cheio mt-2">
              Planeje sua visita
            </a>
          </nav>
        )}
      </header>

      <main>
        <section id="topo" data-hero className="relative flex min-h-[100dvh] items-end overflow-hidden bg-noite text-neve">
          <div data-hero-foto className="absolute inset-0 will-change-transform">
            <Foto chave="culto" prioridade className="size-full" />
          </div>
          {/* véu para o texto ler bem sobre qualquer parte da foto */}
          <div className="absolute inset-0 bg-linear-to-t from-noite via-noite/45 to-noite/25" />
          <div className="absolute inset-0 bg-linear-to-r from-noite/70 to-transparent" />

          <div data-hero-conteudo className="relative mx-auto w-full max-w-[1400px] px-6 pb-16 pt-32 md:px-10 md:pb-24">
            <p data-hero-apoio className="num mb-6 flex items-center gap-3 text-sm font-medium text-neve/85">
              <span className="h-px w-10 bg-acento-claro" aria-hidden="true" />
              Próximo culto: {formatar.diaSemana(proxima)}, {formatar.hora(proxima)}
            </p>
            <h1 className="max-w-4xl text-[clamp(2.75rem,7.4vw,6.5rem)] leading-[0.98] font-semibold tracking-[-0.035em]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span data-hero-linha className="block">
                  Uma casa firmada
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.12em]">
                <span data-hero-linha className="block">
                  na <em className="versiculo font-normal text-acento-claro">Palavra</em>.
                </span>
              </span>
            </h1>
            <p data-hero-apoio className="mt-6 max-w-xl text-lg leading-relaxed text-neve/85 md:text-xl">
              Uma igreja de bairro, de portas abertas. Venha como está, traga a família e fique para o café.
            </p>
            <div data-hero-apoio className="mt-8 flex flex-wrap gap-3">
              <a href="#visite" onClick={irPara('visite')} className="botao h-13 bg-neve px-7 text-base text-noite">
                Planeje sua visita
                <ArrowRight size={18} weight="bold" />
              </a>
              <a
                href="#ao-vivo"
                onClick={irPara('ao-vivo')}
                className="botao h-13 border border-neve/40 bg-noite/30 px-7 text-base text-neve backdrop-blur-sm hover:border-neve"
              >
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
        <Visite />
      </main>
      <Rodape />
    </div>
  )
}
