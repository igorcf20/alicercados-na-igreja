import { Cake, CaretLeft, CaretRight } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { aniversariantesDoMes, gradeDoMes, type Aniversariante } from '../lib/aniversarios'
import { Avatar } from './ui'

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

/** Calendário do mês com a lista ao lado. Tocar num dia mostra só quem faz aniversário nele. */
export function CalendarioDeAniversarios({ pessoas, para }: { pessoas: Aniversariante[]; /** página de cada pessoa, quando quem vê pode abrir */ para?: (id: string) => string }) {
  const [hoje] = useState(() => new Date())
  const [vista, setVista] = useState({ ano: hoje.getFullYear(), mes: hoje.getMonth() })
  const [dia, setDia] = useState<number | null>(null)
  const doMes = aniversariantesDoMes(pessoas, vista.mes)
  const lista = dia ? doMes.filter((p) => p.dia === dia) : doMes
  const ehHoje = (d: number) => d === hoje.getDate() && vista.mes === hoje.getMonth() && vista.ano === hoje.getFullYear()

  const mudarMes = (passo: number) => {
    const d = new Date(vista.ano, vista.mes + passo, 1)
    setVista({ ano: d.getFullYear(), mes: d.getMonth() })
    setDia(null)
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="cartao p-4 md:p-5">
        <div className="flex items-center justify-between gap-2">
          <button type="button" aria-label="Mês anterior" onClick={() => mudarMes(-1)} className="grid size-11 place-items-center rounded-campo hover:bg-superficie-2">
            <CaretLeft size={18} />
          </button>
          <p aria-live="polite" className="font-semibold first-letter:uppercase">
            {MESES[vista.mes]} de {vista.ano}
          </p>
          <button type="button" aria-label="Próximo mês" onClick={() => mudarMes(1)} className="grid size-11 place-items-center rounded-campo hover:bg-superficie-2">
            <CaretRight size={18} />
          </button>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1 text-center">
          {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((s, i) => (
            <span key={i} aria-hidden="true" className="py-1 text-xs font-semibold text-suave">
              {s}
            </span>
          ))}
          {gradeDoMes(vista.ano, vista.mes).map((d, i) => {
            if (!d) return <span key={`v${i}`} />
            const quantos = doMes.filter((p) => p.dia === d).length
            return quantos > 0 ? (
              <button
                key={d}
                type="button"
                aria-pressed={dia === d}
                aria-label={`${d} de ${MESES[vista.mes]}: ${quantos} ${quantos === 1 ? 'aniversário' : 'aniversários'}`}
                onClick={() => setDia(dia === d ? null : d)}
                className={`num grid aspect-square place-items-center rounded-campo font-semibold ${dia === d ? 'bg-primaria text-sobre-primaria' : 'bg-tom text-primaria hover:bg-acento-claro/50'} ${ehHoje(d) ? 'outline-2 outline-acento' : ''}`}
              >
                {d}
              </button>
            ) : (
              <span key={d} className={`num grid aspect-square place-items-center rounded-campo text-sm text-suave ${ehHoje(d) ? 'outline-2 outline-acento' : ''}`}>
                {d}
              </span>
            )
          })}
        </div>
      </div>

      <div className="cartao">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <h2 className="font-semibold">{dia ? `Dia ${dia} de ${MESES[vista.mes]}` : `Aniversariantes (${doMes.length})`}</h2>
          {dia && (
            <button type="button" onClick={() => setDia(null)} className="text-sm font-medium text-primaria underline decoration-linha underline-offset-4">
              Ver o mês todo
            </button>
          )}
        </div>
        {lista.length === 0 ? (
          <p className="border-t border-linha px-4 py-6 text-center text-suave">Ninguém faz aniversário em {MESES[vista.mes]}.</p>
        ) : (
          <ul>
            {lista.map((p) => {
              const linha = (
                <>
                  <span className="num w-7 text-center text-lg font-semibold text-primaria">{p.dia}</span>
                  <Avatar nome={p.nome} tamanho={32} />
                  <span className="min-w-0 flex-1 truncate font-medium">{p.nome}</span>
                  {ehHoje(p.dia) && (
                    <span className="flex items-center gap-1 text-sm font-semibold text-acento">
                      <Cake size={16} /> Hoje
                    </span>
                  )}
                </>
              )
              return (
                <li key={p.id} className="border-t border-linha">
                  {para ? (
                    <Link to={para(p.id)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-superficie-2">
                      {linha}
                    </Link>
                  ) : (
                    <div className="flex items-center gap-3 px-4 py-2.5">{linha}</div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
