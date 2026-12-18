import { ArrowLeft, ArrowRight, BookOpenText, Eraser, MoonStars, MusicNotes, SunHorizon, WifiSlash } from '@phosphor-icons/react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Marca } from '../componentes/Marca'
import { useIgreja } from '../lib/cadastroIgreja'
import { emServidor } from '../lib/servidor'
import { useOperacao } from './operacao'
import { Quadro } from './Quadro'

/**
 * Controle pelo celular: quem opera fica de pé, longe do computador, e passa os slides daqui.
 * Os botões grandes ficam embaixo, onde o polegar alcança.
 */
export default function Controle() {
  const { logo } = useIgreja()
  const op = useOperacao()
  const { roteiro, aberto, setAberto, slides, erro, local, conectado, indiceAtual, slideNoAr, estado, nomeDoItem, mostrar, passo, alternarEscuro, mostrarLogo, limpar } = op
  const lista = useRef<HTMLOListElement>(null)
  const atual = indiceAtual >= 0 ? slides?.[indiceAtual] : undefined

  useEffect(() => {
    document.title = 'Controle · Alicerçados'
  }, [])
  useEffect(() => {
    const suave = window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    lista.current?.children[indiceAtual]?.scrollIntoView({ block: 'nearest', behavior: suave ? 'smooth' : 'auto' })
  }, [indiceAtual])

  return (
    <div className="grid min-h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto] bg-fundo">
      <header className="sticky top-0 z-10 border-b border-linha bg-fundo/95 backdrop-blur">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <Marca comNome={false} logo={logo} />
            <h1 className="truncate font-semibold">Controle do telão</h1>
          </div>
          <span className={`etiqueta shrink-0 ${slideNoAr || local.tela ? 'bg-erro-fundo text-erro' : ''}`}>{estado}</span>
        </div>
        {!conectado && (
          <p role="status" className="flex items-center gap-2 bg-erro-fundo px-4 py-2 text-sm font-medium text-erro">
            <WifiSlash size={18} /> Sem conexão com o servidor. Tentando de novo.
          </p>
        )}
        <nav aria-label="Roteiro" className="overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
          <ul className="flex gap-2">
            {roteiro.map((i) => {
              const Icone = i.tipo === 'musica' ? MusicNotes : BookOpenText
              const ativo = i.id === aberto
              return (
                <li key={i.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setAberto(i.id)}
                    aria-pressed={ativo}
                    className={`flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm transition-colors duration-150 ${ativo ? 'border-tinta bg-tinta font-semibold text-fundo' : 'border-linha text-suave'}`}
                  >
                    <Icone size={16} />
                    <span className="max-w-[12rem] truncate">{nomeDoItem(i)}</span>
                    {op.noAr?.item === i.id && slideNoAr && <span className="size-2 rounded-full bg-erro" aria-label="no telão" />}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
      </header>

      <main className="px-4 pt-4 pb-6">
        <Quadro sinal={local} animar className="aspect-video rounded-cartao shadow-flutuante ring-1 ring-linha" />
        <p className="mt-2 text-sm text-suave" aria-live="polite">
          {atual && slideNoAr ? `${atual.rotulo}, ${indiceAtual + 1} de ${slides?.length}` : 'Toque num slide para pôr no telão.'}
        </p>

        {erro && <p className="mt-6 text-suave">Não foi possível carregar esta passagem. Confira a conexão.</p>}
        {!slides && !erro && (
          <div className="mt-4 grid gap-2" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="esqueleto h-20 rounded-cartao" />
            ))}
          </div>
        )}
        <ol ref={lista} className="mt-4 grid gap-2">
          {slides?.map((s, i) => {
            const ativo = i === indiceAtual && slideNoAr
            return (
              <li key={i} className="scroll-m-40">
                <button
                  type="button"
                  onClick={() => mostrar(i)}
                  aria-pressed={ativo}
                  className={`grid w-full grid-cols-[2rem_minmax(0,1fr)] gap-3 rounded-cartao p-4 text-left transition-[box-shadow,transform] duration-150 ease-saida active:scale-[0.98] ${ativo ? 'bg-superficie ring-3 ring-erro' : 'bg-superficie ring-1 ring-linha'}`}
                >
                  <span className={`num text-sm font-semibold ${ativo ? 'text-erro' : 'text-suave'}`}>{i + 1}</span>
                  <span className="min-w-0">
                    <span className={`block text-sm ${ativo ? 'font-semibold text-erro' : 'text-suave'}`}>{s.rotulo}</span>
                    <span className="mt-1 line-clamp-2 leading-snug">{s.slide.linhas.join(' / ')}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        {!emServidor && (
          <p className="mt-6 text-sm leading-relaxed text-suave">
            Na demonstração, o controle funciona com o telão aberto neste mesmo navegador. Instalada no servidor da igreja, a central é controlada de qualquer celular com acesso.
          </p>
        )}
        <p className="mt-4 text-sm">
          <Link to="/culto" className="elo">
            Abrir a central completa
          </Link>
        </p>
      </main>

      <footer className="sticky bottom-0 z-10 border-t border-linha bg-fundo/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
        <div className="grid grid-cols-3 gap-2">
          <button type="button" onClick={mostrarLogo} aria-pressed={local.tela?.tipo === 'logo'} className={`botao min-h-14 flex-col gap-1 text-sm ${local.tela?.tipo === 'logo' ? 'bg-tinta text-fundo' : 'botao-contorno'}`}>
            <SunHorizon size={18} /> Logo
          </button>
          <button type="button" onClick={alternarEscuro} aria-pressed={local.escuro} className={`botao min-h-14 flex-col gap-1 text-sm ${local.escuro ? 'bg-tinta text-fundo' : 'botao-contorno'}`}>
            <MoonStars size={18} /> Escurecer
          </button>
          <button type="button" onClick={limpar} className="botao botao-contorno min-h-14 flex-col gap-1 text-sm">
            <Eraser size={18} /> Limpar
          </button>
        </div>
        <div className="mt-2 grid grid-cols-[1fr_2fr] gap-2">
          <button type="button" onClick={() => passo(-1)} disabled={indiceAtual <= 0} className="botao botao-contorno min-h-16 disabled:opacity-40">
            <ArrowLeft size={22} weight="bold" /> Voltar
          </button>
          <button type="button" onClick={() => passo(1)} disabled={!slides?.length || indiceAtual >= slides.length - 1} className="botao botao-cheio min-h-16 text-lg disabled:opacity-40">
            {indiceAtual < 0 ? 'Começar' : 'Próximo'} <ArrowRight size={22} weight="bold" />
          </button>
        </div>
      </footer>
    </div>
  )
}
