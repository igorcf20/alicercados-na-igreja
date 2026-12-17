import { CaretRight, Checks, ClipboardText, HandsPraying, HandWaving, HouseLine, UserList } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { useToque } from '../componentes/Toque'
import { Etiqueta } from '../componentes/ui'
import { formatar, relativo } from '../lib/datas'
import { useNovidades } from '../lib/useNovidades'

const ICONES = { visita: HandWaving, oracao: HandsPraying, celula: HouseLine, formulario: ClipboardText, escala: UserList }

export function Novidades() {
  const { lista, novas, vistas, marcarVistas, voltar } = useNovidades()
  const avisar = useToque()
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">Novidades</h1>
          <p className="mt-1 text-suave">O que chegou pelo site e pelo portal e ainda pede uma resposta.</p>
        </div>
        <button
          type="button"
          disabled={novas === 0}
          className="botao botao-contorno disabled:opacity-50"
          onClick={() => {
            marcarVistas()
            avisar('Tudo marcado como visto', () => voltar(vistas))
          }}
        >
          <Checks size={18} /> Marcar tudo como visto
        </button>
      </header>

      {lista.length === 0 ? (
        <p className="rounded-cartao border border-dashed border-linha p-12 text-center text-suave">Nada esperando resposta.</p>
      ) : (
        <ul className="cartao">
          {lista.map((n) => {
            const Icone = ICONES[n.tipo]
            return (
              <li key={n.id} className="not-last:border-b not-last:border-linha">
                <Link to={n.para} className="flex items-center gap-4 p-4 hover:bg-superficie-2">
                  <span className={`grid size-11 shrink-0 place-items-center rounded-campo ${n.nova ? 'bg-tom text-primaria' : 'bg-superficie-2 text-suave'}`}>
                    <Icone size={22} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block ${n.nova ? 'font-semibold' : 'font-medium'}`}>{n.titulo}</span>
                    <span className="block truncate text-sm text-suave">{n.detalhe}</span>
                    {n.em && (
                      <span className="num block text-sm text-suave">
                        {formatar.dataCurta(new Date(n.em))} · {relativo(new Date(n.em))}
                      </span>
                    )}
                  </span>
                  {n.nova && <Etiqueta tom="alerta">nova</Etiqueta>}
                  <CaretRight size={16} className="shrink-0 text-suave" />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
