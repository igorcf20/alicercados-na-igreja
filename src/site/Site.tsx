import { ArrowRight, List, MapPin, Play, X } from '@phosphor-icons/react'
import Lenis from 'lenis'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Marca } from '../componentes/Marca'
import { linhasDoLema, useIgreja } from '../lib/cadastroIgreja'
import { gsap, MEDIA, ScrollTrigger, useGSAP } from '../lib/animar'
import { estadoDaTransmissao, useAgora } from '../lib/igreja'
import { FotoComFita, Pincel } from './arte'
import { CelulasPublicas } from './CelulasPublicas'
import { marcarSecao, movimentoDoSite } from './movimento'
import { Contribuir } from './Ofertar'
import { AoVivo, CultosEAgenda, Ministerios, Oracao, Rodape, Visite } from './secoes'

// ordem e nomes do guia visual; os ids das seções continuam os mesmos dos links antigos
const menu = [
  { id: 'agenda', nome: 'Cultos e agenda' },
  { id: 'ministerios', nome: 'Ministérios' },
  { id: 'celulas', nome: 'Células' },
  { id: 'ao-vivo', nome: 'Transmissões' },
  { id: 'ofertar', nome: 'Contribuir' },
]

export default function Site() {
  const igreja = useIgreja()
  const linhas = linhasDoLema(igreja.lema || 'Bem-vindo')
  const raiz = useRef<HTMLDivElement>(null)
  const cabecalho = useRef<HTMLElement>(null)
  const botaoMenu = useRef<HTMLButtonElement>(null)
  const painelMenu = useRef<HTMLElement>(null)
  const lenis = useRef<Lenis | null>(null)
  const [menuAberto, setMenuAberto] = useState(false)
  const aoVivo = estadoDaTransmissao(useAgora(30_000)).aoVivo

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
    const espera = setTimeout(() => document.getElementById(id)?.scrollIntoView(), 350)
    return () => clearTimeout(espera)
  }, [])

  // Menu do celular: o foco entra no primeiro link, Esc fecha e o foco volta ao botão.
  useEffect(() => {
    if (!menuAberto) return
    painelMenu.current?.querySelector<HTMLElement>('a')?.focus()
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setMenuAberto(false)
      botaoMenu.current?.focus()
    }
    document.addEventListener('keydown', tecla)
    return () => document.removeEventListener('keydown', tecla)
  }, [menuAberto])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // o cabeçalho encolhe depois dos primeiros passos de rolagem
      ScrollTrigger.create({ start: 80, end: 'max', toggleClass: { targets: cabecalho.current!, className: 'compacto' } })

      mm.add(MEDIA.movimento, () => {
        // Abertura: a frase sobe linha a linha, o pincel risca a última palavra, a foto assenta e a fita cai por cima.
        gsap
          .timeline({ defaults: { ease: 'saida' } })
          .from('[data-hero-foto]', { xPercent: 8, opacity: 0, duration: 1.2 }, 0)
          .from('[data-hero-foto] img', { scale: 1.14, duration: 1.8 }, 0)
          .from('[data-hero-linha]', { yPercent: 112, duration: 1, stagger: 0.09 }, 0.1)
          .fromTo('[data-hero] [data-pincel]', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.8, ease: 'power2.out' }, 0.75)
          .from('[data-hero-apoio]', { opacity: 0, y: 16, duration: 0.8, stagger: 0.08 }, 0.6)
          .from('[data-hero] [data-fita]', { opacity: 0, y: -18, rotate: -12, duration: 0.6 }, 1)

        // Ao rolar, a foto se aproxima um pouco enquanto a abertura sai da tela.
        gsap.to('[data-hero-foto] img', {
          scale: 1.06,
          yPercent: 3,
          ease: 'none',
          scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true },
        })

        // Blocos entram quando chegam à tela, em pequenos grupos.
        gsap.set('[data-revela]', { opacity: 0, y: 28 })
        ScrollTrigger.batch('[data-revela]', {
          start: 'top 88%',
          once: true,
          onEnter: (grupo) => gsap.to(grupo, { opacity: 1, y: 0, duration: 0.65, ease: 'saida', stagger: 0.07, overwrite: true }),
        })

        // Versículo do dia: as palavras acendem no ritmo da rolagem, como quem lê em voz alta.
        const palavras = gsap.utils.toArray<HTMLElement>('[data-palavra]')
        if (palavras.length) {
          gsap.fromTo(
            palavras,
            { opacity: 0.35 },
            { opacity: 1, ease: 'none', stagger: 0.5, scrollTrigger: { trigger: '[data-versiculo]', start: 'top 78%', end: 'bottom 55%', scrub: 0.4 } },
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

        return movimentoDoSite()
      })

      marcarSecao(menu.map((m) => m.id))
      ScrollTrigger.refresh()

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
    <div ref={raiz} className="grao overflow-x-clip bg-fundo">
      <a href="#conteudo" className="botao botao-cheio sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50">
        Pular para o conteúdo
      </a>
      <header ref={cabecalho} className="cabecalho-site carvao sticky top-0 z-40">
        <span data-leitura aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-marca" />
        <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-6 px-5 md:px-10 xl:px-16">
          <a href="#topo" onClick={irPara('topo')} aria-label={`${igreja.nome}, início`} className="shrink-0">
            <Marca nome={igreja.nome} logo={igreja.logo} empilhado className="text-lg whitespace-nowrap" />
          </a>
          <nav aria-label="Seções" className="hidden items-center gap-7 lg:flex xl:gap-9">
            {menu.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={irPara(item.id)}
                data-menu={item.id}
                className="elo inline-flex items-center gap-2 py-2 text-[15px] font-semibold whitespace-nowrap"
              >
                {item.nome}
                {item.id === 'ao-vivo' && aoVivo && (
                  <span className="size-2 rounded-full bg-vivo [animation:pulso-vivo_1.6s_ease-in-out_infinite]">
                    <span className="sr-only">, ao vivo agora</span>
                  </span>
                )}
              </a>
            ))}
            <Link to="/membro" className="elo py-2 text-[15px] font-semibold whitespace-nowrap text-suave hover:text-tinta max-xl:hidden">
              Área do membro
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <a href="#visite" onClick={irPara('visite')} className="botao botao-cheio hidden sm:inline-flex">
              Planeje sua visita
            </a>
            <button
              ref={botaoMenu}
              type="button"
              className="grid size-12 place-items-center rounded-campo border-[1.5px] border-borda-campo lg:hidden"
              aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={menuAberto}
              aria-controls="menu-celular"
              onClick={() => setMenuAberto((v) => !v)}
            >
              {menuAberto ? <X size={24} /> : <List size={24} />}
            </button>
          </div>
        </div>
        {menuAberto && (
          <nav ref={painelMenu} id="menu-celular" aria-label="Seções" className="grid gap-1 border-t border-linha px-5 pt-3 pb-6 entra lg:hidden">
            {menu.map((item, i) => (
              <a
                key={item.id}
                style={{ animationDelay: `${i * 40}ms` }}
                href={`#${item.id}`}
                onClick={irPara(item.id)}
                className="entra flex min-h-14 items-center justify-between rounded-campo px-2 text-2xl font-bold hover:bg-superficie"
              >
                {item.nome}
                <ArrowRight size={20} className="text-marca" />
              </a>
            ))}
            <Link to="/membro" className="flex min-h-14 items-center rounded-campo px-2 text-lg font-semibold text-suave hover:bg-superficie">
              Área do membro
            </Link>
            <a href="#visite" onClick={irPara('visite')} className="botao botao-cheio mt-3 h-13 text-lg sm:hidden">
              Planeje sua visita <ArrowRight size={18} weight="bold" />
            </a>
          </nav>
        )}
      </header>

      <main id="conteudo">
        {/* 01 Abertura: carvão, a frase de pertencimento à esquerda e a foto cortada na diagonal à direita */}
        <section id="topo" data-hero className="carvao relative isolate overflow-hidden lg:min-h-[calc(100dvh-5rem)]">
          <div className="mx-auto grid w-full max-w-[1440px] px-5 pt-10 pb-14 md:px-10 lg:min-h-[calc(100dvh-5rem)] lg:grid-cols-12 lg:items-center lg:py-16 xl:px-16">
            <div className="relative z-10 lg:col-span-7 xl:col-span-6">
              <h1 className="text-[clamp(2.75rem,8.4vw,7rem)] leading-[0.98] font-extrabold tracking-[-0.035em] text-balance">
                {linhas.map((linha, i) => {
                  const ultima = i === linhas.length - 1
                  return (
                    <span key={linha} className={`block ${ultima ? 'pb-[0.18em]' : 'overflow-hidden pb-[0.04em]'}`}>
                      <span data-hero-linha className="block">
                        {ultima ? (
                          <>
                            {linha.split(' ').slice(0, -1).join(' ')}
                            {linha.includes(' ') && ' '}
                            <span className="relative inline-block">
                              <Pincel />
                              <span className="relative">{linha.split(' ').at(-1)?.replace(/[.!]$/, '')}.</span>
                            </span>
                          </>
                        ) : (
                          linha
                        )}
                      </span>
                    </span>
                  )
                })}
              </h1>
              <div data-hero-apoio className="mt-10 flex flex-wrap items-center gap-3">
                <a href="#visite" onClick={irPara('visite')} className="botao botao-cheio h-14 px-7 text-[17px]">
                  Planeje sua visita <ArrowRight size={20} weight="bold" />
                </a>
                <a href="#ao-vivo" onClick={irPara('ao-vivo')} className="botao botao-contorno h-14 px-6 text-[17px]">
                  <Play size={18} weight="fill" /> {aoVivo ? 'Assistir ao vivo' : 'Transmissões'}
                  {aoVivo && <span className="size-2 rounded-full bg-vivo [animation:pulso-vivo_1.6s_ease-in-out_infinite]" aria-hidden="true" />}
                </a>
              </div>
              <p data-hero-apoio className="mt-8 flex items-start gap-2 text-lg text-suave">
                <MapPin size={22} weight="fill" className="mt-0.5 shrink-0 text-marca" />
                {igreja.endereco}, {igreja.bairro}
              </p>
            </div>
          </div>
          {/* no computador a foto sangra até a borda direita; no celular fica abaixo do texto */}
          <div data-hero-foto className="px-5 pb-12 md:px-10 lg:absolute lg:inset-y-10 lg:right-0 lg:w-[44%] lg:p-0 xl:w-[46%]">
            <FotoComFita
              chave={igreja.fotoAbertura}
              prioridade
              semCortina
              className="aspect-[4/3] lg:aspect-auto lg:h-full lg:[&>div]:rounded-r-none"
              classeImagem={igreja.fotoAbertura === 'recepcao' ? 'object-[62%_30%]' : ''}
            />
          </div>
        </section>

        <CultosEAgenda />
        <AoVivo />
        <Ministerios />
        <CelulasPublicas />
        <Visite />
        <Oracao />
        <Contribuir />
      </main>
      <Rodape />
    </div>
  )
}
