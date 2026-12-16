import { ArrowUpRight, Broom, Compass, Moon, Sun, X } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { limparDemonstracao } from '../lib/armazem'
import { useTema } from '../lib/tema'

const areas = [
  { para: '/', nome: 'Apresentação', nota: 'O que é a plataforma' },
  { para: '/igreja', nome: 'Site da igreja', nota: 'O que o visitante vê' },
  { para: '/painel', nome: 'Painel de gestão', nota: 'Secretaria e liderança' },
  { para: '/membro', nome: 'Portal do membro', nota: 'Feito para o celular' },
  { para: '/culto', nome: 'Central de culto', nota: 'Letras e versículos no telão' },
]

/**
 * Atalho flutuante da demonstração: troca de área, de tema e apaga os dados locais.
 * Some com ?limpo na URL (usado para tirar capturas de tela) e no telão do culto.
 */
export function MenuDemo() {
  const [aberto, setAberto] = useState(false)
  const [tema, alternarTema] = useTema()
  const local = useLocation()
  const caixa = useRef<HTMLDivElement>(null)

  useEffect(() => setAberto(false), [local.pathname])

  useEffect(() => {
    if (!aberto) return
    const fechar = (e: KeyboardEvent | PointerEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !caixa.current?.contains(e.target as Node)) {
        setAberto(false)
      }
    }
    document.addEventListener('keydown', fechar)
    document.addEventListener('pointerdown', fechar)
    return () => {
      document.removeEventListener('keydown', fechar)
      document.removeEventListener('pointerdown', fechar)
    }
  }, [aberto])

  if (local.search.includes('limpo') || local.pathname === '/culto/tela') return null
  const noPortal = local.pathname.startsWith('/membro')

  return (
    <div
      ref={caixa}
      className={`fixed right-4 z-50 flex flex-col items-end print:hidden ${noPortal ? 'bottom-24 lg:bottom-4' : 'bottom-4'}`}
    >
      {aberto && (
        <div
          role="dialog"
          aria-label="Áreas da demonstração"
          className="mb-2 w-72 origin-bottom-right rounded-cartao border border-white/10 bg-noite p-2 text-neve shadow-flutuante entra"
        >
          <p className="px-3 pt-2 pb-1 text-xs text-neve/60">
            Demonstração com dados fictícios, guardados só neste navegador.
          </p>
          <nav className="grid">
            {areas.map((a) => {
              const ativo = a.para === '/' ? local.pathname === '/' : local.pathname.startsWith(a.para)
              return (
                <Link
                  key={a.para}
                  to={a.para}
                  aria-current={ativo ? 'page' : undefined}
                  className={`flex items-baseline justify-between gap-3 rounded-campo px-3 py-2.5 transition-colors ${ativo ? 'bg-white/10' : 'hover:bg-white/5'}`}
                >
                  <span className="text-sm font-semibold">{a.nome}</span>
                  <span className="text-xs text-neve/55">{a.nota}</span>
                </Link>
              )
            })}
          </nav>
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-white/10 pt-2">
            <button
              type="button"
              onClick={alternarTema}
              className="flex min-h-11 items-center justify-center gap-2 rounded-campo text-sm font-medium hover:bg-white/5"
            >
              {tema === 'claro' ? <Moon size={18} /> : <Sun size={18} />}
              Tema {tema === 'claro' ? 'escuro' : 'claro'}
            </button>
            <button
              type="button"
              onClick={() => {
                limparDemonstracao()
                setAberto(false)
              }}
              className="flex min-h-11 items-center justify-center gap-2 rounded-campo text-sm font-medium hover:bg-white/5"
            >
              <Broom size={18} />
              Limpar dados
            </button>
          </div>
          <a
            href="https://www.kodemi.pt/"
            target="_blank"
            rel="noreferrer"
            className="mt-2 flex min-h-11 items-center justify-between rounded-campo bg-acento-claro px-3 text-sm font-semibold text-noite"
          >
            Quero na minha igreja
            <ArrowUpRight size={18} weight="bold" />
          </a>
        </div>
      )}
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        className="flex min-h-11 items-center gap-2 rounded-full border border-white/10 bg-noite pr-4 pl-3 text-sm font-semibold text-neve shadow-flutuante transition-transform duration-150 active:scale-[0.97]"
      >
        {aberto ? <X size={18} /> : <Compass size={18} />}
        Demonstração
      </button>
    </div>
  )
}
