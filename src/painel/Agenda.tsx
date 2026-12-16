import { CaretLeft, CaretRight, Plus } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SeloDeAcesso } from '../componentes/evento'
import { Foto } from '../componentes/Foto'
import { Segmentado } from '../componentes/ui'
import { GRUPOS, type GrupoId } from '../data/igreja'
import { useTemRascunho } from '../lib/rascunho'
import { AvisoDeRascunho } from './cadastro'
import { ehPublico, useEventos } from '../lib/dados'
import { chaveDoDia, formatar, inicioDoDia, somarDias } from '../lib/datas'

const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

export function Agenda() {
  const { eventos: todos } = useEventos()
  const rascunho = useTemRascunho('evento:novo')
  const [ver, setVer] = useState<'tudo' | 'publico' | GrupoId>('tudo')
  const eventos = todos.filter((e) => ver === 'tudo' || (ver === 'publico' ? ehPublico(e) : e.restrito?.includes(ver)))
  const hoje = inicioDoDia()
  const [mes, setMes] = useState(() => new Date(hoje.getFullYear(), hoje.getMonth(), 1))
  const [dia, setDia] = useState(hoje)

  const porDia = new Map<string, typeof eventos>()
  for (const e of eventos) {
    const chave = chaveDoDia(e.inicio)
    porDia.set(chave, [...(porDia.get(chave) ?? []), e])
  }

  // grade de 6 semanas começando no domingo anterior ao dia 1
  const inicioDaGrade = somarDias(mes, -mes.getDay())
  const dias = Array.from({ length: 42 }, (_, i) => somarDias(inicioDaGrade, i))
  const doDia = porDia.get(chaveDoDia(dia)) ?? []
  const mudarMes = (delta: number) => setMes(new Date(mes.getFullYear(), mes.getMonth() + delta, 1))

  return (
    <div className="grid gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">Agenda</h1>
          <p className="mt-1 text-suave">Cultos, encontros e eventos da igreja num só calendário.</p>
        </div>
        <Link to="/painel/agenda/novo" className="botao botao-cheio">
          <Plus size={18} weight="bold" /> Novo evento
        </Link>
      </header>

      <AvisoDeRascunho em={rascunho} texto="Você começou um evento e não salvou" para="/painel/agenda/novo" />

      <Segmentado
        rotulo="Mostrar eventos de"
        valor={ver}
        aoMudar={setVer}
        opcoes={[{ valor: 'tudo', rotulo: 'Tudo' }, { valor: 'publico', rotulo: 'Público' }, ...GRUPOS.map((g) => ({ valor: g.id, rotulo: `Só ${g.nome.toLowerCase()}` }))]}
      />

      <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
        <section className="cartao p-4 md:p-6" aria-label="Calendário">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold first-letter:uppercase">{formatar.mesAno(mes)}</h2>
            <div className="flex gap-1">
              <button type="button" aria-label="Mês anterior" onClick={() => mudarMes(-1)} className="grid size-11 place-items-center rounded-full hover:bg-superficie-2">
                <CaretLeft size={18} weight="bold" />
              </button>
              <button type="button" aria-label="Próximo mês" onClick={() => mudarMes(1)} className="grid size-11 place-items-center rounded-full hover:bg-superficie-2">
                <CaretRight size={18} weight="bold" />
              </button>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-7 text-center text-xs font-medium text-suave">
            {SEMANA.map((d) => (
              <span key={d} className="py-2">
                {d}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {dias.map((d) => {
              const chave = chaveDoDia(d)
              const quantos = porDia.get(chave)?.length ?? 0
              const foraDoMes = d.getMonth() !== mes.getMonth()
              const selecionado = chave === chaveDoDia(dia)
              const ehHoje = chave === chaveDoDia(hoje)
              return (
                <button
                  key={chave}
                  type="button"
                  onClick={() => setDia(d)}
                  aria-pressed={selecionado}
                  aria-label={`${formatar.dataLonga(d)}${quantos ? `, ${quantos} ${quantos === 1 ? 'evento' : 'eventos'}` : ''}`}
                  className={`num relative grid aspect-square place-items-center rounded-campo text-base transition-colors duration-150 ${selecionado ? 'bg-primaria font-semibold text-sobre-primaria' : ehHoje ? 'bg-tom font-semibold text-primaria' : 'hover:bg-superficie-2'} ${foraDoMes && !selecionado ? 'text-suave/50' : ''}`}
                >
                  {d.getDate()}
                  {quantos > 0 && (
                    <span className={`absolute bottom-1.5 flex gap-0.5 md:bottom-2.5`}>
                      {Array.from({ length: Math.min(quantos, 3) }, (_, i) => (
                        <span key={i} className={`size-1 rounded-full ${selecionado ? 'bg-sobre-primaria' : 'bg-acento'}`} />
                      ))}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </section>

        <section aria-live="polite">
          <h2 className="text-lg font-semibold first-letter:uppercase">{formatar.dataLonga(dia)}</h2>
          {doDia.length === 0 ? (
            <div className="mt-4 rounded-cartao border border-dashed border-linha p-8 text-center">
              <p className="text-suave">Dia livre na agenda.</p>
              <Link to={`/painel/agenda/novo?dia=${chaveDoDia(dia)}`} className="botao botao-contorno mt-4">
                Criar evento neste dia
              </Link>
            </div>
          ) : (
            <ul className="mt-4 grid gap-3">
              {doDia.map((e) => (
                <li key={e.id}>
                  <Link to={`/painel/agenda/${e.id}`} className="cartao group flex gap-4 p-3 transition-colors duration-150 hover:border-primaria">
                    <Foto chave={e.foto} alt="" proporcao="1/1" className="size-20 shrink-0 rounded-campo" />
                    <div className="min-w-0 py-1">
                      <p className="num text-sm font-semibold text-primaria">{formatar.hora(e.inicio)}</p>
                      <p className="truncate text-lg font-semibold">{e.titulo}</p>
                      <p className="truncate text-sm text-suave">
                        {e.local} · {e.ministerio}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <SeloDeAcesso evento={e} />
                        {e.vagas && (
                          <span className="num text-sm text-suave">
                            {e.inscritos} de {e.vagas} vagas
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

    </div>
  )
}
