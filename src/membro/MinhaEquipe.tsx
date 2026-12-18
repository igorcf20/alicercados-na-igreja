import { ArrowLeft, CalendarPlus, CaretRight, PaperPlaneTilt } from '@phosphor-icons/react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { AvisoDeServico } from '../componentes/AvisoDeServico'
import { QuadroDaEscala } from '../componentes/QuadroDaEscala'
import { useToque } from '../componentes/Toque'
import { Etiqueta } from '../componentes/ui'
import { EU } from '../data/igreja'
import { useIgreja } from '../lib/cadastroIgreja'
import { useEquipes, useEscalas } from '../lib/dados'
import { formatar, relativo } from '../lib/datas'
import { jaPassou, resumoDaEscala } from '../lib/escalas'
import { proximaData, type Culto } from '../lib/visita'

/** os próximos cultos da agenda da igreja, em ordem, cobrindo as próximas duas semanas */
function proximosCultos(horarios: Culto[], agora = new Date()) {
  const lista = horarios.flatMap((c) => {
    const primeira = proximaData(c, agora)
    return [0, 7].map((dias) => ({ culto: c.nome, inicio: new Date(primeira.getTime() + dias * 864e5) }))
  })
  return lista.sort((a, b) => a.inicio.getTime() - b.inicio.getTime())
}

/** Portal: o líder da equipe monta a escala da sua equipe, culto a culto. */
export function MinhaEquipe() {
  const igreja = useIgreja()
  const { lideradasPor } = useEquipes()
  const { escalas, salvar } = useEscalas()
  const navegar = useNavigate()
  const avisar = useToque()
  const minhas = lideradasPor(EU)
  if (minhas.length === 0) return <Navigate to="/membro" replace />

  const cultos = proximosCultos(igreja.cultos)

  return (
    <div className="grid gap-10">
      <header>
        <h1 className="text-3xl font-semibold">{minhas.length === 1 ? `Equipe ${minhas[0].nome}` : 'Suas equipes'}</h1>
        <p className="mt-1 text-suave">Você lidera {minhas.length === 1 ? 'esta equipe' : 'estas equipes'}. Monte a escala de cada culto e acompanhe quem confirmou.</p>
      </header>

      {minhas.map((q) => (
        <section key={q.id} aria-labelledby={`t-${q.id}`} className="grid gap-3">
          {minhas.length > 1 && (
            <h2 id={`t-${q.id}`} className="text-lg font-semibold">
              {q.nome}
            </h2>
          )}
          {minhas.length === 1 && (
            <h2 id={`t-${q.id}`} className="sr-only">
              Cultos
            </h2>
          )}
          <ul className="cartao">
            {cultos.map((c) => {
              const e = escalas.find((x) => x.equipe === q.id && x.inicio.getTime() === c.inicio.getTime())
              const r = e ? resumoDaEscala(e) : undefined
              return (
                <li key={`${c.culto}-${c.inicio.getTime()}`} className="not-last:border-b not-last:border-linha">
                  {e && r ? (
                    <Link to={`/membro/equipe/${e.id}`} className="flex items-center gap-4 px-4 py-4 hover:bg-superficie-2">
                      <Data inicio={c.inicio} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{c.culto}</span>
                        <span className="num block text-sm text-suave">
                          {r.total === 0 ? 'Ninguém escalado ainda' : `${r.confirmados} de ${r.total} confirmados`}
                        </span>
                      </span>
                      {r.recusas > 0 && <Etiqueta tom="erro">{r.recusas === 1 ? '1 recusa' : `${r.recusas} recusas`}</Etiqueta>}
                      <CaretRight size={18} className="shrink-0 text-suave" />
                    </Link>
                  ) : (
                    <div className="flex items-center gap-3 px-4 py-4">
                      <Data inicio={c.inicio} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{c.culto}</span>
                        <span className="block text-sm text-suave">Sem escala ainda</span>
                      </span>
                      <button
                        type="button"
                        className="botao botao-contorno min-h-10 shrink-0 px-3 text-sm"
                        onClick={() => {
                          const id = salvar({ equipe: q.id, culto: c.culto, inicio: c.inicio, funcoes: [] })
                          avisar(`Escala do ${c.culto} aberta`)
                          navegar(`/membro/equipe/${id}`)
                        }}
                      >
                        <CalendarPlus size={16} /> Montar
                      </button>
                    </div>
                  )}
                  <AvisoDeServico dia={c.inicio} culto className="-mt-1 px-4 pb-3" />
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

function Data({ inicio }: { inicio: Date }) {
  return (
    <span className="grid w-12 shrink-0 justify-items-center rounded-campo bg-tom py-1.5 text-primaria">
      <span className="num text-xl leading-none font-semibold">{formatar.dia(inicio)}</span>
      <span className="text-xs font-medium uppercase">{formatar.mesCurto(inicio)}</span>
    </span>
  )
}

export function EscalaDaEquipe() {
  const { id } = useParams()
  const { porId } = useEscalas()
  const { porId: equipePorId, lideradasPor } = useEquipes()
  const avisar = useToque()
  const e = porId(id)
  const equipe = equipePorId(e?.equipe)
  if (!e || !equipe || !lideradasPor(EU).some((q) => q.id === equipe.id)) return <Navigate to="/membro/equipe" replace />

  const r = resumoDaEscala(e)
  const pendentes = new Set(e.funcoes.filter((f) => f.resposta === 'pendente').map((f) => f.membro)).size
  const passou = jaPassou(e)

  return (
    <div className="grid gap-8">
      <Link to="/membro/equipe" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-suave hover:text-tinta">
        <ArrowLeft size={18} /> Equipe {equipe.nome}
      </Link>
      <header className="grid gap-4">
        <div>
          <h1 className="text-3xl font-semibold">{e.culto}</h1>
          <p className="num mt-1 text-suave">
            <span className="first-letter:uppercase">{formatar.dataLonga(e.inicio)}</span>, às {formatar.hora(e.inicio)} · {relativo(e.inicio)}
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-cartao border border-linha bg-linha">
          {[
            { rotulo: 'Escalados', valor: r.total },
            { rotulo: 'Confirmados', valor: r.confirmados },
            { rotulo: 'Não podem', valor: r.recusas },
          ].map((n) => (
            <div key={n.rotulo} className="bg-superficie p-4">
              <dt className="text-sm text-suave">{n.rotulo}</dt>
              <dd className="num mt-1 text-2xl font-semibold">{n.valor}</dd>
            </div>
          ))}
        </dl>
        {pendentes > 0 && !passou && (
          <button type="button" className="botao botao-contorno justify-self-start" onClick={() => avisar(`Lembrete enviado a ${pendentes} ${pendentes === 1 ? 'pessoa' : 'pessoas'}`)}>
            <PaperPlaneTilt size={18} /> Lembrar quem não respondeu
          </button>
        )}
      </header>

      <section aria-labelledby="t-quem" className="grid gap-3">
        <h2 id="t-quem" className="text-lg font-semibold">
          Quem serve em cada divisão
        </h2>
        <p className="-mt-1 text-sm text-suave">Ponha quantas pessoas precisar em cada divisão. Quem entra recebe o convite aqui no portal.</p>
        <QuadroDaEscala escala={e} equipe={equipe} travada={passou} />
      </section>
    </div>
  )
}
