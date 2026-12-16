import { financas } from '../data/igreja'
import { formatar } from '../lib/datas'
import { reaisCurto } from '../lib/dinheiro'
import { soma } from '../lib/igreja'

/** Barras de entradas e saídas dos últimos seis meses. O valor aparece ao passar o mouse ou focar. */
export function GraficoMeses({ className = '', destaque }: { className?: string; destaque?: number }) {
  const meses = financas.map((m) => {
    const data = new Date()
    data.setDate(1)
    data.setMonth(data.getMonth() - m.mesesAtras)
    return { ...m, data, entradas: soma(m.entradas), saidas: soma(m.saidas) }
  })
  const teto = Math.max(...meses.flatMap((m) => [m.entradas, m.saidas]))

  return (
    <figure className={className}>
      <div className="flex h-44 items-end gap-3 border-b border-linha md:gap-6">
        {meses.map((m) => (
          <div
            key={m.mesesAtras}
            tabIndex={0}
            className={`group relative flex h-full flex-1 items-end justify-center gap-1.5 rounded-t-campo outline-offset-4 ${destaque !== undefined && destaque !== m.mesesAtras ? 'opacity-45' : ''}`}
            aria-label={`${formatar.mesAno(m.data)}: entradas ${reaisCurto(m.entradas)}, saídas ${reaisCurto(m.saidas)}${m.mesesAtras === 0 ? ' (mês em andamento)' : ''}`}
          >
            <div className="w-1/3 max-w-8 rounded-t-campo bg-primaria" style={{ height: `${(m.entradas / teto) * 100}%` }} />
            <div className="w-1/3 max-w-8 rounded-t-campo bg-acento-claro" style={{ height: `${(m.saidas / teto) * 100}%` }} />
            <div className="num pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 rounded-campo bg-noite px-3 py-2 text-xs whitespace-nowrap text-neve shadow-flutuante group-hover:block group-focus-visible:block">
              <p>Entradas {reaisCurto(m.entradas)}</p>
              <p>Saídas {reaisCurto(m.saidas)}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-3 md:gap-6">
        {meses.map((m) => (
          <span key={m.mesesAtras} className="flex-1 text-center text-xs text-suave">
            {formatar.mesCurto(m.data)}
          </span>
        ))}
      </div>
      <figcaption className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-suave">
        <span className="flex items-center gap-2">
          <span className="size-2.5 bg-primaria" /> Entradas
        </span>
        <span className="flex items-center gap-2">
          <span className="size-2.5 bg-acento-claro" /> Saídas
        </span>
        <span>O mês atual ainda está em andamento.</span>
      </figcaption>
    </figure>
  )
}
