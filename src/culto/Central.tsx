import { useIgreja } from '../lib/cadastroIgreja'
import {
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  BookOpenText,
  CaretDown,
  CaretUp,
  ChatText,
  Eraser,
  MagnifyingGlass,
  MoonStars,
  MusicNotes,
  PencilSimple,
  Plus,
  DeviceMobile,
  Presentation,
  WifiSlash,
  SunHorizon,
  Timer,
  X,
} from '@phosphor-icons/react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router-dom'
import QRCode from 'qrcode'
import { Marca } from '../componentes/Marca'
import { Dialogo } from '../componentes/ui'
import { emServidor } from '../lib/servidor'
import { ProvedorDeToque, useToque } from '../componentes/Toque'
import type { Musica } from '../data/igreja'
import { formatarReferencia, lerReferencia } from '../lib/biblia'
import { buscarMusicas, partesParaTexto, slidesDaMusica, textoParaPartes } from '../lib/letras'
import { useRascunho } from '../lib/rascunho'
import { Quadro } from './Quadro'
import { useOperacao, type Item } from './operacao'
import { CreditoKodemi } from '../componentes/Credito'

export default function Central() {
  return (
    <ProvedorDeToque>
      <Mesa />
    </ProvedorDeToque>
  )
}

function Mesa() {
  const { logo } = useIgreja()
  const op = useOperacao()
  const { roteiro, setRoteiro, biblioteca, setBiblioteca, aberto, setAberto, item, slides, erro, noAr, local, indiceAtual, slideNoAr, estado, nomeDoItem, mostrar, passo, alternarEscuro, mostrarLogo, limpar } = op
  // undefined: vendo os slides; null: música nova; id: editando aquela música
  const [editando, setEditando] = useState<string | null | undefined>(undefined)
  const [busca, setBusca] = useState('')
  const [naoAchou, setNaoAchou] = useState(false)
  const [buscaMusica, setBuscaMusica] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [minutos, setMinutos] = useState(5)
  const [celular, setCelular] = useState<string | null>(null)
  const avisar = useToque()
  const id = useId()
  const musicaAberta = item?.tipo === 'musica' ? biblioteca.find((m) => m.id === item.musica) : undefined

  const lista = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const suave = window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    lista.current?.children[indiceAtual]?.scrollIntoView({ block: 'nearest', behavior: suave ? 'smooth' : 'auto' })
  }, [indiceAtual])

  // atalhos de quem opera de pé, olhando o palco
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const alvo = e.target
      if (alvo instanceof HTMLInputElement || alvo instanceof HTMLTextAreaElement || alvo instanceof HTMLSelectElement || alvo instanceof HTMLButtonElement) return
      // com uma janela aberta, Esc fecha a janela e não limpa o telão
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault()
        passo(1)
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') passo(-1)
      else if (e.key.toLowerCase() === 'b') alternarEscuro()
      else if (e.key.toLowerCase() === 'l') mostrarLogo()
      else if (e.key === 'Escape') limpar()
      else if (/^[1-9]$/.test(e.key)) mostrar(Number(e.key) - 1)
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [passo, alternarEscuro, mostrarLogo, limpar, mostrar])

  const adicionarPassagem = (e: React.FormEvent) => {
    e.preventDefault()
    const p = lerReferencia(busca)
    if (!p) return setNaoAchou(true)
    const novo: Item = { id: crypto.randomUUID(), tipo: 'passagem', referencia: formatarReferencia(p) }
    setRoteiro([...roteiro, novo])
    setAberto(novo.id)
    setEditando(undefined)
    setBusca('')
  }
  const adicionarMusica = (musica: string) => {
    const novo: Item = { id: crypto.randomUUID(), tipo: 'musica', musica }
    setRoteiro([...roteiro, novo])
    setAberto(novo.id)
    setEditando(undefined)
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

  const salvarMusica = (m: Musica) => {
    const existe = biblioteca.some((x) => x.id === m.id)
    setBiblioteca(existe ? biblioteca.map((x) => (x.id === m.id ? m : x)) : [...biblioteca, m])
    setEditando(undefined)
    if (!existe) adicionarMusica(m.id)
    avisar(existe ? `"${m.titulo}" foi atualizada` : `"${m.titulo}" entrou na biblioteca e no roteiro`)
  }
  const apagarMusica = (m: Musica) => {
    const antes = { biblioteca, roteiro }
    setBiblioteca(biblioteca.filter((x) => x.id !== m.id))
    setRoteiro(roteiro.filter((i) => !(i.tipo === 'musica' && i.musica === m.id)))
    setEditando(undefined)
    avisar(`"${m.titulo}" saiu da biblioteca`, () => {
      setBiblioteca(antes.biblioteca)
      setRoteiro(antes.roteiro)
    })
  }

  const mostrarMensagem = (e: React.FormEvent) => {
    e.preventDefault()
    const texto = mensagem.trim()
    if (!texto) return
    op.mostrarMensagem(texto)
    setMensagem('')
  }
  const iniciarContagem = (e: React.FormEvent) => {
    e.preventDefault()
    op.iniciarContagem(minutos)
  }

  const encontradas = buscarMusicas(biblioteca, buscaMusica)

  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr_auto] bg-fundo">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-linha px-4 py-3 md:px-6">
        <div className="flex items-center gap-4">
          <Link to="/" aria-label="Voltar à apresentação">
            <Marca comNome={false} logo={logo} />
          </Link>
          <h1 className="text-lg font-semibold">Central de culto</h1>
          {!op.conectado && (
            <span role="status" className="etiqueta bg-erro-fundo text-erro">
              <WifiSlash size={14} /> Sem conexão
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              const endereco = `${window.location.origin}/culto/controle`
              void QRCode.toDataURL(endereco, { margin: 1, width: 480, color: { dark: '#24221f', light: '#fcfaf5' } }).then(setCelular)
            }}
            className="botao botao-contorno"
          >
            <DeviceMobile size={18} /> Controlar pelo celular
          </button>
          <a href="/culto/palco" target="palco" rel="noreferrer" className="botao botao-contorno">
            <Presentation size={18} /> Tela de palco
          </a>
          <a href="/culto/tela" target="telao" rel="noreferrer" className="botao botao-contorno">
            <ArrowSquareOut size={18} /> Abrir telão
          </a>
        </div>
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
                  <button
                    type="button"
                    onClick={() => {
                      setAberto(i.id)
                      setEditando(undefined)
                    }}
                    aria-current={ativo ? 'true' : undefined}
                    className="flex min-h-12 min-w-0 flex-1 items-center gap-3 px-3 text-left"
                  >
                    <Icone size={20} className={ativo ? 'text-primaria' : 'text-suave'} />
                    <span className={`truncate ${ativo ? 'font-semibold' : ''}`}>{nomeDoItem(i)}</span>
                    {noAr?.item === i.id && slideNoAr && <span className="ml-auto size-2 shrink-0 rounded-full bg-erro [animation:pulso-vivo_1.6s_ease-in-out_infinite]" aria-label="No telão agora" />}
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
              <BookOpenText size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-suave" />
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

          <div className="mt-6 grid gap-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={`${id}-musica`} className="text-sm font-medium">
                Biblioteca de músicas
              </label>
              <button type="button" onClick={() => setEditando(null)} className="inline-flex min-h-9 items-center gap-1 rounded-campo px-2 text-sm font-semibold text-primaria hover:bg-superficie-2">
                <Plus size={16} weight="bold" /> Nova
              </button>
            </div>
            <div className="relative">
              <MagnifyingGlass size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-suave" />
              <input id={`${id}-musica`} type="search" value={buscaMusica} onChange={(e) => setBuscaMusica(e.target.value)} placeholder="Título ou trecho da letra" className="campo pl-10" />
            </div>
            {biblioteca.length === 0 ? (
              <p className="text-sm leading-relaxed text-suave">A biblioteca está vazia. Cadastre a primeira música em Nova.</p>
            ) : encontradas.length === 0 ? (
              <p className="text-sm text-suave">Nenhuma música com esse trecho.</p>
            ) : (
              <ul className="grid max-h-72 gap-1 overflow-y-auto">
                {encontradas.map((m) => (
                  <li key={m.id}>
                    <button type="button" onClick={() => adicionarMusica(m.id)} className="flex min-h-11 w-full items-center gap-3 rounded-campo px-3 text-left text-suave hover:bg-superficie-2 hover:text-tinta" aria-label={`Pôr ${m.titulo} no roteiro`}>
                      <MusicNotes size={18} className="shrink-0" />
                      <span className="min-w-0 flex-1 truncate">{m.titulo}</span>
                      <Plus size={16} className="shrink-0" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        <section aria-label="Telão" className="lg:order-3">
          <div className="lg:sticky lg:top-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-suave">No telão</h2>
              <span className={`etiqueta ${slideNoAr || local.tela ? 'bg-erro-fundo text-erro' : ''}`}>{estado}</span>
            </div>
            <Quadro sinal={local} animar className="mt-3 aspect-video rounded-cartao shadow-flutuante ring-1 ring-linha" />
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
                <Quadro key={indiceAtual} sinal={{ slide: slides[indiceAtual + 1].slide, escuro: false }} className="entra aspect-video rounded-campo ring-1 ring-linha" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-suave">A seguir</p>
                  <p className="truncate font-medium">{slides[indiceAtual + 1].rotulo}</p>
                  <p className="num text-sm text-suave">{indiceAtual + 2} de {slides.length}</p>
                </div>
              </div>
            )}

            <div className="mt-6 border-t border-linha pt-5">
              <h3 className="text-sm font-semibold text-suave">Telas rápidas</h3>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={mostrarLogo} aria-pressed={local.tela?.tipo === 'logo'} className={`botao ${local.tela?.tipo === 'logo' ? 'bg-tinta text-fundo' : 'botao-contorno'}`}>
                  <SunHorizon size={18} /> Logo
                </button>
                <button type="button" onClick={limpar} className="botao botao-contorno">
                  <Eraser size={18} /> Limpar
                </button>
              </div>
              <form onSubmit={iniciarContagem} className="mt-3 grid gap-2">
                <label htmlFor={`${id}-min`} className="text-sm font-medium">
                  Contagem até o início
                </label>
                <div className="grid grid-cols-[6.5rem_1fr] gap-2">
                  <div className="relative">
                    <input id={`${id}-min`} type="number" inputMode="numeric" min={1} max={120} value={minutos} onChange={(e) => setMinutos(Number(e.target.value))} className="campo num pr-12" />
                    <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-suave">min</span>
                  </div>
                  <button type="submit" className="botao botao-contorno">
                    <Timer size={18} /> Mostrar contagem
                  </button>
                </div>
              </form>
              <form onSubmit={mostrarMensagem} className="mt-3 grid gap-2">
                <label htmlFor={`${id}-msg`} className="text-sm font-medium">
                  Mensagem rápida
                </label>
                <div className="grid grid-cols-[1fr_auto] gap-2">
                  <input id={`${id}-msg`} value={mensagem} maxLength={120} onChange={(e) => setMensagem(e.target.value)} placeholder="Ex.: Pais da sala 2, favor buscar as crianças" className="campo" />
                  <button type="submit" disabled={!mensagem.trim()} className="botao botao-contorno disabled:opacity-40" aria-label="Mostrar a mensagem no telão">
                    <ChatText size={18} />
                  </button>
                </div>
              </form>
            </div>

            <p className="mt-5 hidden text-sm leading-relaxed text-suave lg:block">
              Atalhos: <kbd className="font-sans font-semibold text-tinta">seta direita</kbd> ou <kbd className="font-sans font-semibold text-tinta">espaço</kbd> avança, <kbd className="font-sans font-semibold text-tinta">seta esquerda</kbd> volta,{' '}
              <kbd className="font-sans font-semibold text-tinta">1</kbd> a <kbd className="font-sans font-semibold text-tinta">9</kbd> vão direto ao slide, <kbd className="font-sans font-semibold text-tinta">L</kbd> mostra o logo, <kbd className="font-sans font-semibold text-tinta">B</kbd> escurece e{' '}
              <kbd className="font-sans font-semibold text-tinta">Esc</kbd> limpa.
            </p>
          </div>
        </section>

        <section aria-label={editando !== undefined ? 'Editar música' : 'Slides'} className="lg:order-2">
          {editando !== undefined ? (
            <EditorDeMusica
              key={editando ?? 'nova'}
              musica={editando ? biblioteca.find((m) => m.id === editando) : undefined}
              aoSalvar={salvarMusica}
              aoCancelar={() => setEditando(undefined)}
              aoApagar={apagarMusica}
            />
          ) : (
            <>
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="truncate text-2xl font-semibold">{item ? nomeDoItem(item) : 'Escolha um item do roteiro'}</h2>
                {musicaAberta && (
                  <div className="flex shrink-0 items-center gap-3">
                    {musicaAberta.tom && <span className="num text-sm text-suave">Tom {musicaAberta.tom}</span>}
                    <button type="button" onClick={() => setEditando(musicaAberta.id)} className="inline-flex min-h-9 items-center gap-1 rounded-campo px-2 text-sm font-semibold text-primaria hover:bg-superficie-2">
                      <PencilSimple size={16} /> Editar letra
                    </button>
                  </div>
                )}
              </div>
              {item?.tipo === 'musica' && !musicaAberta && <p className="mt-6 text-suave">Esta música saiu da biblioteca. Tire o item do roteiro ou cadastre a música de novo.</p>}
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
                  const ativo = i === indiceAtual && slideNoAr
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
                      <p className={`mt-2 flex gap-2 px-1 text-sm ${ativo ? 'font-semibold text-erro' : 'text-suave'}`}>
                        {i < 9 && <span className="num" aria-hidden="true">{i + 1}</span>}
                        <span>{ativo ? `${s.rotulo}, no telão` : s.rotulo}</span>
                      </p>
                    </li>
                  )
                })}
              </ol>
            </>
          )}
        </section>
      </div>
      <Dialogo aberto={!!celular} aoFechar={() => setCelular(null)} titulo="Controlar pelo celular">
        {celular && <img src={celular} alt="Código para abrir o controle no celular" className="mx-auto size-56 rounded-campo" />}
        <p className="mt-4 text-center leading-relaxed">
          Aponte a câmera do celular para o código, ou abra <span className="font-semibold break-all">{window.location.host}/culto/controle</span>.
        </p>
        <p className="mt-3 text-center text-sm leading-relaxed text-suave">
          {emServidor
            ? 'Entre com uma conta da equipe. O celular, esta central, o telão e a tela de palco ficam ligados: o que um troca, os outros acompanham.'
            : 'Na demonstração, o controle funciona só neste navegador. Instalada no servidor da igreja, funciona em qualquer celular com acesso.'}
        </p>
      </Dialogo>
      <footer className="flex justify-end border-t border-linha px-4 md:px-6">
        <CreditoKodemi />
      </footer>
    </div>
  )
}

/** Cadastro de uma música da biblioteca. O que é digitado fica como rascunho até salvar. */
function EditorDeMusica({ musica, aoSalvar, aoCancelar, aoApagar }: { musica?: Musica; aoSalvar: (m: Musica) => void; aoCancelar: () => void; aoApagar: (m: Musica) => void }) {
  const id = useId()
  const titulo = useRef<HTMLInputElement>(null)
  // no celular o editor fica abaixo do telão: leva a pessoa até ele
  useEffect(() => titulo.current?.focus(), [])
  const rascunho = useRascunho(`musica:${musica?.id ?? 'nova'}`, {
    titulo: musica?.titulo ?? '',
    tom: musica?.tom ?? '',
    autor: musica?.autor ?? '',
    letra: musica ? partesParaTexto(musica.partes) : '',
  })
  const f = rascunho.valor
  const [erros, setErros] = useState<{ titulo?: string; letra?: string }>({})
  const partes = useMemo(() => textoParaPartes(f.letra), [f.letra])
  const nSlides = useMemo(() => slidesDaMusica({ id: '', titulo: '', tom: '', partes }).length, [partes])

  const salvar = (e: React.FormEvent) => {
    e.preventDefault()
    const novos = { titulo: f.titulo.trim() ? undefined : 'Dê um nome à música.', letra: partes.length ? undefined : 'Escreva a letra. Separe as partes com uma linha em branco.' }
    setErros(novos)
    if (novos.titulo || novos.letra) return
    rascunho.descartar()
    aoSalvar({ id: musica?.id ?? crypto.randomUUID(), titulo: f.titulo.trim(), tom: f.tom.trim(), ...(f.autor.trim() && { autor: f.autor.trim() }), partes })
  }
  const cancelar = () => {
    rascunho.descartar()
    aoCancelar()
  }

  return (
    <form onSubmit={salvar} noValidate className="entra grid gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-2xl font-semibold">{musica ? `Editar ${musica.titulo}` : 'Nova música'}</h2>
        {rascunho.guardadoEm && <p className="text-sm text-suave">Rascunho guardado</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_6rem]">
        <div className="grid gap-2">
          <label htmlFor={`${id}-titulo`} className="text-sm font-medium">
            Título
          </label>
          <input ref={titulo} id={`${id}-titulo`} value={f.titulo} onChange={(e) => rascunho.mudar({ titulo: e.target.value })} className="campo" aria-invalid={!!erros.titulo} aria-describedby={erros.titulo ? `${id}-et` : undefined} />
          {erros.titulo && (
            <p id={`${id}-et`} className="text-sm text-erro">
              {erros.titulo}
            </p>
          )}
        </div>
        <div className="grid gap-2">
          <label htmlFor={`${id}-tom`} className="text-sm font-medium">
            Tom
          </label>
          <input id={`${id}-tom`} value={f.tom} maxLength={4} onChange={(e) => rascunho.mudar({ tom: e.target.value })} placeholder="D" className="campo" />
        </div>
      </div>
      <div className="grid gap-2">
        <label htmlFor={`${id}-autor`} className="text-sm font-medium">
          Autor <span className="font-normal text-suave">(opcional)</span>
        </label>
        <input id={`${id}-autor`} value={f.autor} onChange={(e) => rascunho.mudar({ autor: e.target.value })} className="campo" />
      </div>
      <div className="grid gap-2">
        <label htmlFor={`${id}-letra`} className="text-sm font-medium">
          Letra
        </label>
        <p id={`${id}-ajuda`} className="text-sm leading-relaxed text-suave">
          Separe as partes com uma linha em branco. Para dar nome a uma parte, comece com o nome entre colchetes, como [Refrão]. Partes com mais de 4 linhas viram mais de um slide.
        </p>
        <textarea
          id={`${id}-letra`}
          rows={16}
          value={f.letra}
          onChange={(e) => rascunho.mudar({ letra: e.target.value })}
          placeholder={'[Verso 1]\nPrimeira linha\nSegunda linha\n\n[Refrão]\nLinha do refrão'}
          className="campo resize-y py-3 leading-relaxed"
          aria-invalid={!!erros.letra}
          aria-describedby={`${id}-ajuda${erros.letra ? ` ${id}-el` : ''}`}
        />
        {erros.letra && (
          <p id={`${id}-el`} className="text-sm text-erro">
            {erros.letra}
          </p>
        )}
        {partes.length > 0 && (
          <p className="text-sm text-suave" aria-live="polite">
            <span className="num">{partes.length}</span> {partes.length === 1 ? 'parte' : 'partes'} ({partes.map((p) => p.nome).join(', ')}), <span className="num">{nSlides}</span> {nSlides === 1 ? 'slide' : 'slides'} no telão.
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" className="botao botao-cheio">
          Salvar música
        </button>
        <button type="button" onClick={cancelar} className="botao botao-contorno">
          Cancelar
        </button>
        {musica && (
          <button type="button" onClick={() => aoApagar(musica)} className="botao botao-quieto ml-auto text-erro">
            Apagar da biblioteca
          </button>
        )}
      </div>
    </form>
  )
}
