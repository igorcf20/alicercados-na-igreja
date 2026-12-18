import { ArrowLeft, ArrowRight, ArrowSquareOut, BookOpenText, CaretDown, CaretUp, MagnifyingGlass, MoonStars, MusicNotes, X } from '@phosphor-icons/react'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router-dom'
import { Marca } from '../componentes/Marca'
import { ProvedorDeToque, useToque } from '../componentes/Toque'
import { musicas } from '../data/igreja'
import { useArmazem } from '../lib/armazem'
import { buscarPassagem, formatarReferencia, lerReferencia } from '../lib/biblia'
import { Quadro } from './Quadro'
import { publicar, useSinal, type Slide } from './sinal'
import { CreditoKodemi } from '../componentes/Credito'

type Item = { id: string; tipo: 'musica'; musica: string } | { id: string; tipo: 'passagem'; referencia: string }

const ROTEIRO: Item[] = [
  { id: 'a', tipo: 'musica', musica: musicas[0].id },
  { id: 'b', tipo: 'musica', musica: musicas[1].id },
  { id: 'c', tipo: 'passagem', referencia: 'Mateus 7:24-25' },
  { id: 'd', tipo: 'musica', musica: musicas[2].id },
]

function nomeDoItem(item: Item) {
  return item.tipo === 'musica' ? (musicas.find((m) => m.id === item.musica)?.titulo ?? 'Música') : item.referencia
}

/** Slides de um item do roteiro. As passagens dependem do arquivo do livro, por isso o estado de carga. */
function useSlides(item: Item | undefined) {
  const [slides, setSlides] = useState<{ rotulo: string; slide: Slide }[] | null>(null)
  const [erro, setErro] = useState(false)
  useEffect(() => {
    let vivo = true
    setErro(false)
    if (!item) return setSlides([])
    if (item.tipo === 'musica') {
      const m = musicas.find((x) => x.id === item.musica)
      setSlides(m ? m.partes.map((p) => ({ rotulo: p.nome, slide: { linhas: p.linhas, rodape: m.titulo } })) : [])
      return
    }
    setSlides(null)
    const p = lerReferencia(item.referencia)
    if (!p) return setErro(true)
    buscarPassagem(p)
      .then((vs) => {
        if (!vivo) return
        setSlides(
          vs.map((v) => ({
            rotulo: `Versículo ${v.numero}`,
            slide: { linhas: [v.texto], rodape: `${formatarReferencia({ ...p, de: v.numero, ate: v.numero })} · Bíblia Livre`, serifa: true },
          })),
        )
      })
      .catch(() => vivo && setErro(true))
    return () => {
      vivo = false
    }
  }, [item])
  return { slides, erro }
}

export default function Central() {
  return (
    <ProvedorDeToque>
      <Mesa />
    </ProvedorDeToque>
  )
}

function Mesa() {
  const [roteiro, setRoteiro] = useArmazem<Item[]>('culto-roteiro', ROTEIRO)
  const [aberto, setAberto] = useState<string | undefined>(roteiro[0]?.id)
  const [noAr, setNoAr] = useState<{ item: string; indice: number } | null>(null)
  const [busca, setBusca] = useState('')
  const [naoAchou, setNaoAchou] = useState(false)
  const sinal = useSinal()
  const [local, setLocal] = useState(sinal)
  const avisar = useToque()
  const id = useId()

  const item = roteiro.find((i) => i.id === aberto)
  const { slides, erro } = useSlides(item)

  const enviar = useCallback((proximo: typeof local) => {
    setLocal(proximo)
    publicar(proximo)
  }, [])

  const mostrar = useCallback(
    (indice: number) => {
      if (!slides?.[indice] || !item) return
      setNoAr({ item: item.id, indice })
      enviar({ slide: slides[indice].slide, escuro: false })
    },
    [slides, item, enviar],
  )

  const indiceAtual = noAr && noAr.item === aberto ? noAr.indice : -1
  const lista = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const suave = window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    lista.current?.children[indiceAtual]?.scrollIntoView({ block: 'nearest', behavior: suave ? 'smooth' : 'auto' })
  }, [indiceAtual])
  const passo = useCallback((d: number) => mostrar(Math.max(0, Math.min((slides?.length ?? 1) - 1, indiceAtual + d))), [mostrar, slides, indiceAtual])
  const alternarEscuro = useCallback(() => enviar({ ...local, escuro: !local.escuro }), [enviar, local])

  // atalhos de quem opera de pé, olhando o palco: setas e barra de espaço passam, B escurece
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLButtonElement) return
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault()
        passo(1)
      } else if (e.key === 'ArrowLeft') passo(-1)
      else if (e.key.toLowerCase() === 'b') alternarEscuro()
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [passo, alternarEscuro])

  const adicionarPassagem = (e: React.FormEvent) => {
    e.preventDefault()
    const p = lerReferencia(busca)
    if (!p) return setNaoAchou(true)
    const novo: Item = { id: crypto.randomUUID(), tipo: 'passagem', referencia: formatarReferencia(p) }
    setRoteiro([...roteiro, novo])
    setAberto(novo.id)
    setBusca('')
  }
  const adicionarMusica = (musica: string) => {
    const novo: Item = { id: crypto.randomUUID(), tipo: 'musica', musica }
    setRoteiro([...roteiro, novo])
    setAberto(novo.id)
  }
  const remover = (alvo: Item) => {
    const antes = roteiro
    setRoteiro(roteiro.filter((i) => i.id !== alvo.id))
    if (aberto === alvo.id) setAberto(roteiro.find((i) => i.id !== alvo.id)?.id)
    avisar(`"${nomeDoItem(alvo)}" saiu do roteiro`, () => setRoteiro(antes))
  }
  const mover = (indice: number, d: number) => {
    const copia = [...roteiro]
    const [x] = copia.splice(indice, 1)
    copia.splice(indice + d, 0, x)
    const aplicar = () => flushSync(() => setRoteiro(copia))
    if (document.startViewTransition && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) document.startViewTransition(aplicar)
    else aplicar()
  }

  const foraDoRoteiro = musicas.filter((m) => !roteiro.some((i) => i.tipo === 'musica' && i.musica === m.id))

  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr_auto] bg-fundo">
      <header className="flex items-center justify-between gap-4 border-b border-linha px-4 py-3 md:px-6">
        <div className="flex items-center gap-4">
          <Link to="/" aria-label="Voltar à apresentação">
            <Marca comNome={false} />
          </Link>
          <h1 className="text-lg font-semibold">Central de culto</h1>
        </div>
        <a href="/culto/tela" target="telao" rel="noreferrer" className="botao botao-contorno">
          <ArrowSquareOut size={18} /> Abrir telão
        </a>
      </header>

      <div className="grid gap-6 p-4 md:p-6 lg:grid-cols-[280px_minmax(0,1fr)_minmax(320px,400px)]">
        <aside aria-label="Roteiro do culto" className="lg:order-1">
          <h2 className="text-sm font-semibold text-suave">Roteiro de domingo</h2>
          {roteiro.length === 0 && <p className="mt-4 leading-relaxed text-suave">O roteiro está vazio. Adicione uma música ou uma passagem abaixo.</p>}
          <ol className="mt-3 grid gap-1">
            {roteiro.map((i, n) => {
              const Icone = i.tipo === 'musica' ? MusicNotes : BookOpenText
              const ativo = i.id === aberto
              return (
                <li key={i.id} style={{ viewTransitionName: `roteiro-${i.id.replace(/[^a-z0-9-]/gi, '')}` }} className={`group flex items-center rounded-campo transition-colors duration-200 ${ativo ? 'bg-tom' : 'hover:bg-superficie-2'}`}>
                  <button type="button" onClick={() => setAberto(i.id)} aria-current={ativo ? 'true' : undefined} className="flex min-h-12 min-w-0 flex-1 items-center gap-3 px-3 text-left">
                    <Icone size={20} className={ativo ? 'text-primaria' : 'text-suave'} />
                    <span className={`truncate ${ativo ? 'font-semibold' : ''}`}>{nomeDoItem(i)}</span>
                    {noAr?.item === i.id && !local.escuro && <span className="ml-auto size-2 shrink-0 rounded-full bg-erro [animation:pulso-vivo_1.6s_ease-in-out_infinite]" aria-label="No telão agora" />}
                  </button>
                  <div className="flex pr-1 opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
                    <button type="button" disabled={n === 0} onClick={() => mover(n, -1)} aria-label={`Subir ${nomeDoItem(i)}`} className="grid size-8 place-items-center rounded-campo text-suave hover:text-tinta disabled:opacity-30">
                      <CaretUp size={16} />
                    </button>
                    <button type="button" disabled={n === roteiro.length - 1} onClick={() => mover(n, 1)} aria-label={`Descer ${nomeDoItem(i)}`} className="grid size-8 place-items-center rounded-campo text-suave hover:text-tinta disabled:opacity-30">
                      <CaretDown size={16} />
                    </button>
                    <button type="button" onClick={() => remover(i)} aria-label={`Tirar ${nomeDoItem(i)} do roteiro`} className="grid size-8 place-items-center rounded-campo text-suave hover:text-erro">
                      <X size={16} />
                    </button>
                  </div>
                </li>
              )
            })}
          </ol>

          <form onSubmit={adicionarPassagem} className="mt-6 grid gap-2">
            <label htmlFor={`${id}-ref`} className="text-sm font-medium">
              Adicionar passagem
            </label>
            <div className="relative">
              <MagnifyingGlass size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-suave" />
              <input
                id={`${id}-ref`}
                value={busca}
                onChange={(e) => {
                  setBusca(e.target.value)
                  setNaoAchou(false)
                }}
                placeholder="Salmos 23:1-4"
                className="campo pl-10"
                aria-invalid={naoAchou}
                aria-describedby={naoAchou ? `${id}-erro` : undefined}
              />
            </div>
            {naoAchou && (
              <p id={`${id}-erro`} role="alert" className="text-sm text-erro">
                Não encontrei essa passagem.
              </p>
            )}
          </form>

          {foraDoRoteiro.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-medium">Adicionar música</p>
              <ul className="mt-2 grid gap-1">
                {foraDoRoteiro.map((m) => (
                  <li key={m.id}>
                    <button type="button" onClick={() => adicionarMusica(m.id)} className="flex min-h-11 w-full items-center gap-3 rounded-campo px-3 text-left text-suave hover:bg-superficie-2 hover:text-tinta">
                      <MusicNotes size={18} /> {m.titulo}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>

        <section aria-label="Telão" className="lg:order-3">
          <div className="lg:sticky lg:top-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-suave">No telão</h2>
              <span className={`etiqueta ${local.escuro || !local.slide ? '' : 'bg-erro-fundo text-erro'}`}>{local.escuro ? 'Tela escura' : local.slide ? 'Ao vivo' : 'Nada no ar'}</span>
            </div>
            <Quadro sinal={local} animar className="mt-3 aspect-video rounded-cartao shadow-flutuante" />
            <div className="mt-3 h-1 overflow-hidden bg-linha" role="progressbar" aria-label="Posição no item" aria-valuemin={0} aria-valuemax={slides?.length ?? 0} aria-valuenow={indiceAtual + 1}>
              <div className="h-full origin-left bg-primaria transition-transform duration-300 ease-saida" style={{ transform: `scaleX(${slides?.length ? (indiceAtual + 1) / slides.length : 0})` }} />
            </div>
            <div className="mt-4 grid grid-cols-[1fr_1fr_auto] gap-2">
              <button type="button" onClick={() => passo(-1)} disabled={indiceAtual <= 0} className="botao botao-contorno disabled:opacity-40">
                <ArrowLeft size={18} weight="bold" /> Anterior
              </button>
              <button type="button" onClick={() => passo(1)} disabled={!slides || indiceAtual >= slides.length - 1} className="botao botao-cheio disabled:opacity-40">
                Próximo <ArrowRight size={18} weight="bold" />
              </button>
              <button type="button" onClick={alternarEscuro} aria-pressed={local.escuro} aria-label="Escurecer o telão" className={`botao ${local.escuro ? 'bg-tinta text-fundo' : 'botao-contorno'}`}>
                <MoonStars size={18} />
              </button>
            </div>
            {slides?.[indiceAtual + 1] && (
              <div className="mt-5 grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-4 max-lg:hidden">
                <Quadro key={indiceAtual} sinal={{ slide: slides[indiceAtual + 1].slide, escuro: false }} className="entra aspect-video rounded-campo" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-suave">A seguir</p>
                  <p className="truncate font-medium">{slides[indiceAtual + 1].rotulo}</p>
                  <p className="num text-sm text-suave">{indiceAtual + 2} de {slides.length}</p>
                </div>
              </div>
            )}
            <p className="mt-4 hidden text-sm leading-relaxed text-suave lg:block">
              Atalhos: <kbd className="font-sans font-semibold text-tinta">seta direita</kbd> ou <kbd className="font-sans font-semibold text-tinta">espaço</kbd> avança,{' '}
              <kbd className="font-sans font-semibold text-tinta">seta esquerda</kbd> volta, <kbd className="font-sans font-semibold text-tinta">B</kbd> escurece.
            </p>
          </div>
        </section>

        <section aria-label="Slides" className="lg:order-2">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="truncate text-2xl font-semibold">{item ? nomeDoItem(item) : 'Escolha um item do roteiro'}</h2>
            {item?.tipo === 'musica' && <span className="num shrink-0 text-sm text-suave">Tom {musicas.find((m) => m.id === item.musica)?.tom}</span>}
          </div>
          {erro && <p className="mt-6 text-suave">Não foi possível carregar esta passagem. Confira a conexão e escolha o item de novo.</p>}
          {!slides && !erro && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2" aria-busy="true">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="esqueleto aspect-video rounded-cartao" />
              ))}
            </div>
          )}
          <ol ref={lista} key={aberto} className="mt-4 grid gap-3 sm:grid-cols-2">
            {slides?.map((s, i) => {
              const ativo = i === indiceAtual
              return (
                <li key={i} className="entra scroll-m-6" style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}>
                  <button
                    type="button"
                    onClick={() => mostrar(i)}
                    aria-pressed={ativo}
                    className={`block w-full rounded-cartao text-left outline-offset-4 transition-[box-shadow,transform] duration-200 ease-saida active:scale-[0.98] ${ativo ? 'ring-3 ring-erro' : 'ring-1 ring-linha hover:ring-primaria'}`}
                  >
                    <Quadro sinal={{ slide: s.slide, escuro: false }} className="pointer-events-none aspect-video rounded-cartao" />
                  </button>
                  <p className={`mt-2 px-1 text-sm ${ativo ? 'font-semibold text-erro' : 'text-suave'}`}>{ativo ? `${s.rotulo}, no telão` : s.rotulo}</p>
                </li>
              )
            })}
          </ol>
        </section>
      </div>
      <footer className="flex justify-end border-t border-linha px-4 md:px-6">
        <CreditoKodemi />
      </footer>
    </div>
  )
}
