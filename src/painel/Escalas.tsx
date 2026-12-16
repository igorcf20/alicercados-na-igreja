import { PaperPlaneTilt } from '@phosphor-icons/react'
import { Avatar, Etiqueta } from '../componentes/ui'
import { useToque } from '../componentes/Toque'
import type { Resposta } from '../data/igreja'
import { useEscalas, useMembros } from '../lib/dados'
import { formatar, relativo } from '../lib/datas'

const rotulos: Record<Resposta, { texto: string; tom: 'ok' | 'alerta' | 'erro' }> = {
  confirmado: { texto: 'Confirmado', tom: 'ok' },
  pendente: { texto: 'Aguardando', tom: 'alerta' },
  recusou: { texto: 'Não pode', tom: 'erro' },
}

export function Escalas() {
  const { escalas, ajustar } = useEscalas()
  const { membros, porId } = useMembros()
  const avisar = useToque()
  const servem = membros.filter((m) => m.ministerios.length > 0)

  return (
    <div className="grid gap-8">
      <header>
        <h1 className="text-3xl font-semibold md:text-4xl">Escalas</h1>
        <p className="mt-1 max-w-xl text-suave">
          Quem serve em cada culto. Cada pessoa confirma pelo portal do membro, e a resposta aparece aqui.
        </p>
      </header>

      {escalas.map((escala) => {
        const pendentes = escala.funcoes.filter((f) => f.resposta === 'pendente')
        const confirmados = escala.funcoes.filter((f) => f.resposta === 'confirmado').length
        return (
          <section key={escala.id} className="cartao overflow-hidden" aria-labelledby={`escala-${escala.id}`}>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-linha p-5 md:px-6">
              <div>
                <h2 id={`escala-${escala.id}`} className="text-xl font-semibold">
                  {escala.culto}
                </h2>
                <p className="num text-sm text-suave">
                  <span className="first-letter:uppercase">{formatar.dataLonga(escala.inicio)}</span>, {formatar.hora(escala.inicio)} · {relativo(escala.inicio)}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <p className="num text-sm text-suave">
                  <span className="font-semibold text-tinta">{confirmados}</span> de {escala.funcoes.length} confirmados
                </p>
                <button
                  type="button"
                  disabled={pendentes.length === 0}
                  className="botao botao-contorno disabled:opacity-50"
                  onClick={() => avisar(`Lembrete enviado a ${pendentes.length} ${pendentes.length === 1 ? 'pessoa' : 'pessoas'}`)}
                >
                  <PaperPlaneTilt size={18} /> Lembrar pendentes
                </button>
              </div>
            </div>
            <ul>
              {escala.funcoes.map((f, i) => {
                const membro = porId(f.membro)
                const r = rotulos[f.resposta]
                return (
                  <li key={f.funcao} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-5 py-3 not-last:border-b not-last:border-linha md:grid-cols-[200px_1fr_auto] md:px-6">
                    <p className="text-sm font-medium text-suave max-md:col-span-2">{f.funcao}</p>
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar nome={membro?.nome ?? '?'} tamanho={32} />
                      <label className="sr-only" htmlFor={`${escala.id}-${i}`}>
                        Pessoa em {f.funcao}
                      </label>
                      <select
                        id={`${escala.id}-${i}`}
                        value={f.membro}
                        onChange={(e) => {
                          const anterior = f
                          ajustar(escala.id, i, { membro: e.target.value, resposta: 'pendente' })
                          avisar(`${f.funcao}: convite enviado para ${porId(e.target.value)?.nome.split(' ')[0]}`, () =>
                            ajustar(escala.id, i, { membro: anterior.membro, resposta: anterior.resposta }),
                          )
                        }}
                        className="min-h-11 min-w-0 flex-1 truncate rounded-campo bg-transparent pr-2 text-base font-medium hover:bg-superficie-2"
                      >
                        {servem.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.nome}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Etiqueta tom={r.tom}>{r.texto}</Etiqueta>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
