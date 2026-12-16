import { CheckCircle } from '@phosphor-icons/react'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

type Mensagem = { id: number; texto: string; desfazer?: () => void }
const Contexto = createContext<(texto: string, desfazer?: () => void) => void>(() => {})

/** Confirmação curta no rodapé da tela, com "Desfazer" quando a ação é reversível. */
export function ProvedorDeToque({ children }: { children: ReactNode }) {
  const [mensagem, setMensagem] = useState<Mensagem | null>(null)
  const [visivel, setVisivel] = useState(false)
  const relogio = useRef<ReturnType<typeof setTimeout>>(undefined)

  const avisar = useCallback((texto: string, desfazer?: () => void) => {
    clearTimeout(relogio.current)
    setMensagem({ id: Date.now(), texto, desfazer })
    // transição em vez de keyframes: se outro aviso chegar no meio, ele reaproveita a posição atual
    requestAnimationFrame(() => setVisivel(true))
    relogio.current = setTimeout(() => setVisivel(false), desfazer ? 5000 : 2800)
  }, [])

  useEffect(() => () => clearTimeout(relogio.current), [])

  return (
    <Contexto.Provider value={avisar}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4 transition-[opacity,transform] duration-200 ease-saida ${visivel ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`}
      >
        {mensagem && (
          <div className="pointer-events-auto flex items-center gap-3 rounded-campo bg-noite py-2 pr-2 pl-4 text-sm font-medium text-neve shadow-flutuante">
            <CheckCircle size={20} weight="fill" className="text-acento-claro" />
            <span className="py-1.5 pr-2">{mensagem.texto}</span>
            {mensagem.desfazer && (
              <button
                type="button"
                className="rounded-[6px] bg-white/10 px-3 py-1.5 font-semibold hover:bg-white/20"
                onClick={() => {
                  mensagem.desfazer?.()
                  setVisivel(false)
                }}
              >
                Desfazer
              </button>
            )}
          </div>
        )}
      </div>
    </Contexto.Provider>
  )
}

export const useToque = () => useContext(Contexto)
