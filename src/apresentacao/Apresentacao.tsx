import { ArrowRight, ArrowUpRight, Check, GithubLogo } from '@phosphor-icons/react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Foto } from '../componentes/Foto'
import { Marca } from '../componentes/Marca'
import { gsap, MEDIA, ScrollTrigger, useGSAP } from '../lib/animar'

const KODEMI = 'https://www.kodemi.pt/'
const REPOSITORIO = 'https://github.com/igorcf20/alicercados-na-igreja'
const container = 'mx-auto w-full max-w-[1400px] px-6 md:px-10'

/** Captura real de uma tela do sistema, com a moldura mínima de uma janela. */
function Tela({ arquivo, alt, className = '', prioridade }: { arquivo: string; alt: string; className?: string; prioridade?: boolean }) {
  return (
    <img
      src={`/prints/${arquivo}`}
      alt={alt}
      width={1440}
      height={900}
      loading={prioridade ? 'eager' : 'lazy'}
      decoding="async"
      className={`block aspect-[16/10] h-auto w-full rounded-campo object-cover object-top border border-linha shadow-flutuante ${className}`}
    />
  )
}

export default function Apresentacao() {
  const raiz = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MEDIA.movimento, () => {
        // Abertura: o texto chega primeiro, a tela do sistema assenta em seguida (a frase explica, a imagem prova).
        gsap
          .timeline({ defaults: { ease: 'saida' } })
          .from('[data-abre]', { opacity: 0, y: 20, duration: 0.8, stagger: 0.08 })
          .from('[data-abre-tela]', { opacity: 0, y: 48, duration: 1.1 }, 0.2)

        // Cada módulo entra quando chega à tela.
        gsap.set('[data-revela]', { opacity: 0, y: 28 })
        ScrollTrigger.batch('[data-revela]', {
          start: 'top 88%',
          once: true,
          onEnter: (grupo) => gsap.to(grupo, { opacity: 1, y: 0, duration: 0.8, ease: 'saida', stagger: 0.08, overwrite: true }),
        })
      })
      return () => mm.revert()
    },
    { scope: raiz },
  )

  return (
    <div ref={raiz} className="overflow-x-clip bg-fundo">
      <header className={`${container} flex h-18 items-center justify-between gap-4`}>
        <Marca nome="Alicerçados na Igreja" className="text-lg whitespace-nowrap text-primaria" />
        <nav aria-label="Principal" className="flex items-center gap-1">
          <a href="#modulos" className="hidden rounded-full px-4 py-2 text-sm font-medium text-suave hover:text-tinta md:block">
            Módulos
          </a>
          <a href="#codigo-aberto" className="hidden rounded-full px-4 py-2 text-sm font-medium text-suave hover:text-tinta md:block">
            Código aberto
          </a>
          <a href={KODEMI} target="_blank" rel="noreferrer" className="botao botao-contorno ml-2">
            Falar com a KodeMI
          </a>
        </nav>
      </header>

      <main>
        <section className={`${container} grid items-center gap-12 pt-10 pb-20 md:pt-16 lg:grid-cols-[5fr_7fr] lg:gap-16 lg:pb-28`}>
          <div>
            <h1 data-abre className="text-[clamp(2.75rem,5.6vw,5rem)] leading-[0.96] font-bold tracking-[-0.04em] text-balance">
              O sistema da sua igreja, do site ao telão.
            </h1>
            <p data-abre className="mt-6 max-w-lg text-lg leading-relaxed text-suave md:text-xl">
              Site, gestão, portal do membro e projeção do culto num só lugar. Código aberto, pronto para adaptar à sua igreja.
            </p>
            <div data-abre className="mt-8 flex flex-wrap gap-3">
              <Link to="/igreja" className="botao botao-cheio h-13 px-7 text-base">
                Ver a demonstração <ArrowRight size={18} weight="bold" />
              </Link>
              <a href={REPOSITORIO} target="_blank" rel="noreferrer" className="botao botao-contorno h-13 px-7 text-base">
                <GithubLogo size={20} /> Ver o código
              </a>
            </div>
          </div>
          <div data-abre-tela className="lg:-mr-[12vw]">
            <Tela arquivo="site.jpg" alt="Site público da igreja de demonstração: foto do culto em tela cheia, com o título e o botão Planeje sua visita" prioridade />
          </div>
        </section>

        <section id="modulos" className={`${container} scroll-mt-8 pb-24 md:pb-36`} aria-labelledby="titulo-modulos">
          <h2 id="titulo-modulos" data-revela className="max-w-3xl text-4xl leading-none font-semibold md:text-6xl">
            Quatro frentes, um cadastro só
          </h2>
          <p data-revela className="mt-4 max-w-2xl text-lg leading-relaxed text-suave">
            O evento criado no painel aparece no site, abre inscrição no portal e entra na escala. Ninguém digita a mesma coisa duas vezes.
          </p>

          <div className="mt-12 grid gap-5 lg:grid-cols-12">
            <article data-revela className="overflow-hidden rounded-cartao bg-superficie-2 lg:col-span-7">
              <div className="p-6 md:p-10">
                <h3 className="text-2xl font-semibold md:text-3xl">Site público</h3>
                <p className="mt-2 max-w-md leading-relaxed text-suave">Horários, transmissão ao vivo, agenda, ministérios, banners e prestação de contas. Cada evento e cada ministério tem página própria, com galeria.</p>
                <Link to="/igreja" className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-primaria">
                  Abrir o site <ArrowUpRight size={16} weight="bold" />
                </Link>
              </div>
              <div className="pl-6 md:pl-10">
                <Tela arquivo="evento.jpg" alt="Página de um evento no site: foto de capa, data, local, vagas e galeria" className="rounded-none rounded-tl-campo border-r-0 border-b-0" />
              </div>
            </article>

            <article data-revela className="flex flex-col overflow-hidden rounded-cartao bg-acento-claro text-noite lg:col-span-5">
              <div className="p-6 md:p-10">
                <h3 className="text-2xl font-semibold md:text-3xl">Portal do membro</h3>
                <p className="mt-2 max-w-md leading-relaxed text-noite/80">Feito para o celular: escala da semana, Bíblia, devocionais, inscrições, avisos do seu grupo, pedidos de oração e as células, com pedido para participar e a chamada do líder.</p>
                <Link to="/membro" className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-noite underline underline-offset-4">
                  Abrir o portal <ArrowUpRight size={16} weight="bold" />
                </Link>
              </div>
              <div className="mt-auto flex justify-center gap-4 px-6 md:px-10">
                <img src="/prints/membro.jpg" alt="Início do portal no celular: saudação, banner e escala da semana" width={390} height={844} loading="lazy" decoding="async" className="aspect-[390/700] h-auto w-[46%] max-w-56 object-cover object-top rounded-t-cartao border border-b-0 border-noite/15" />
                <img src="/prints/biblia.jpg" alt="Leitor da Bíblia no celular, com um versículo destacado" width={390} height={844} loading="lazy" decoding="async" className="mt-10 aspect-[390/700] h-auto w-[46%] max-w-56 object-cover object-top rounded-t-cartao border border-b-0 border-noite/15" />
              </div>
            </article>

            <article data-revela className="flex flex-col overflow-hidden rounded-cartao border border-linha bg-superficie lg:col-span-5">
              <div className="p-6 md:p-10">
                <h3 className="text-2xl font-semibold md:text-3xl">Central de culto</h3>
                <p className="mt-2 max-w-md leading-relaxed text-suave">Letras e versículos no telão, com roteiro, prévia e atalhos de teclado. O operador controla numa tela e o projetor mostra a outra.</p>
                <Link to="/culto" className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-primaria">
                  Abrir a central <ArrowUpRight size={16} weight="bold" />
                </Link>
              </div>
              <div className="mt-auto pl-6 md:pl-10">
                <Tela arquivo="culto.jpg" alt="Central de culto: roteiro à esquerda, slides da música no centro e o telão ao vivo à direita" className="max-w-none rounded-none rounded-tl-campo border-r-0 border-b-0 lg:w-[150%]" />
              </div>
            </article>

            <article data-revela className="overflow-hidden rounded-cartao bg-tom lg:col-span-7">
              <div className="p-6 md:p-10">
                <h3 className="text-2xl font-semibold md:text-3xl">Painel de gestão</h3>
                <p className="mt-2 max-w-md leading-relaxed text-suave">Membros, visitantes, células, entrada segura das crianças, oração, formulários, avisos por grupo, escalas e finanças. Os cadastros guardam rascunho sozinhos.</p>
                <Link to="/painel" className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-primaria">
                  Abrir o painel <ArrowUpRight size={16} weight="bold" />
                </Link>
              </div>
              <div className="pl-6 md:pl-10">
                <Tela arquivo="painel.jpg" alt="Visão geral do painel: indicadores, próximos sete dias e pendências" className="rounded-none rounded-tl-campo border-r-0 border-b-0" />
              </div>
            </article>

          </div>
        </section>

        <section id="codigo-aberto" className="scroll-mt-8 bg-superficie-2" aria-labelledby="titulo-aberto">
          <div className={`${container} py-24 md:py-32`}>
            <h2 id="titulo-aberto" data-revela className="max-w-3xl text-4xl leading-none font-semibold md:text-6xl">
              Aberto para qualquer igreja usar
            </h2>
            <dl className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-3">
              <div data-revela>
                <dt className="text-xl font-semibold">Licença livre</dt>
                <dd className="mt-2 leading-relaxed text-suave">AGPL-3.0: use, estude e modifique. Quem melhora o sistema devolve a melhoria para as outras igrejas.</dd>
              </div>
              <div data-revela>
                <dt className="text-xl font-semibold">Bíblia inclusa</dt>
                <dd className="mt-2 leading-relaxed text-suave">Os 66 livros da Bíblia Livre acompanham o código, sem depender de serviço externo nem de licença paga.</dd>
              </div>
              <div data-revela>
                <dt className="text-xl font-semibold">Demonstração honesta</dt>
                <dd className="mt-2 leading-relaxed text-suave">A igreja e as pessoas desta demonstração são fictícias. Tudo o que você altera fica só no seu navegador.</dd>
              </div>
            </dl>
            <a data-revela href={REPOSITORIO} target="_blank" rel="noreferrer" className="botao botao-contorno mt-12">
              <GithubLogo size={20} /> Ver o código
            </a>
          </div>
        </section>

        <section className={`${container} grid items-center gap-10 py-24 md:py-36 lg:grid-cols-2 lg:gap-20`} aria-labelledby="titulo-kodemi">
          <div data-revela>
            <Foto chave="recepcao" proporcao="3/2" className="rounded-cartao" />
          </div>
          <div data-revela>
            <h2 id="titulo-kodemi" className="text-4xl leading-[1.05] font-semibold text-balance md:text-5xl">
              Quer o sistema com a cara da sua igreja?
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-suave">
              A KodeMI instala e entrega o sistema pronto para a sua equipe usar no domingo.
            </p>
            <ul className="mt-6 grid max-w-lg gap-3">
              {[
                'As cores, as fotos e os textos da sua igreja',
                'Banco de dados com login e permissões para secretaria, pastores, líderes e membros',
                'Publicação no domínio da igreja',
                'Ajustes e módulos sob medida para o jeito da sua igreja trabalhar',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check size={20} weight="bold" className="mt-0.5 shrink-0 text-primaria" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
            <a href={KODEMI} target="_blank" rel="noreferrer" className="botao botao-cheio mt-8 h-13 px-7 text-base">
              Falar com a KodeMI <ArrowUpRight size={18} weight="bold" />
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-linha">
        <div className={`${container} flex flex-col gap-2 py-8 text-sm text-suave sm:flex-row sm:justify-between`}>
          <p>Alicerçados na Igreja. Texto bíblico: Bíblia Livre, CC BY 3.0 BR.</p>
          <p>
            Feito pela{' '}
            <a href={KODEMI} target="_blank" rel="noreferrer" className="font-medium text-tinta hover:underline">
              KodeMI
            </a>
          </p>
        </div>
      </footer>
    </div>
  )
}
