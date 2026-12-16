import { CheckCircle, Trash, Warning, XCircle } from '@phosphor-icons/react'
import { useId } from 'react'
import type { Equipe, Escala } from '../data/igreja'
import { useEquipes, useEscalas, useMembros } from '../lib/dados'
import { choquesCom, porDivisao, rotulosDeResposta } from '../lib/escalas'
import { useToque } from './Toque'
import { Avatar, Etiqueta } from './ui'

/**
 * A escala de uma equipe num culto, divisão por divisão. Cada divisão aceita várias pessoas.
 * O mesmo quadro serve à secretaria no painel e ao líder da equipe no portal.
 */
export function QuadroDaEscala({ escala, equipe, travada = false }: { escala: Escala; equipe?: Equipe; travada?: boolean }) {
  const { escalas, ajustar, acrescentarFuncao, tirarFuncao, devolverFuncao } = useEscalas()
  const { membros, porId } = useMembros()
  const { porId: equipePorId } = useEquipes()
  const avisar = useToque()
  const campo = useId()
  const primeiro = (membro: string) => porId(membro)?.nome.split(' ')[0] ?? 'a pessoa'
  const ordem = [...membros].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  const daEquipe = ordem.filter((m) => equipe?.membros.includes(m.id))
  const outras = ordem.filter((m) => !equipe?.membros.includes(m.id) && m.situacao !== 'Visitante')

  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
      {porDivisao(escala, equipe).map(({ divisao, pessoas }, d) => {
        const jaEstao = new Set(pessoas.map((p) => p.membro))
        return (
          <li key={divisao} className="cartao grid content-start gap-3 p-4 md:p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-semibold">{divisao}</h3>
              {pessoas.length === 0 ? <span className="text-sm text-suave">Ninguém ainda</span> : <span className="num text-sm text-suave">{pessoas.length === 1 ? '1 pessoa' : `${pessoas.length} pessoas`}</span>}
            </div>

            {pessoas.length > 0 && (
              <ul className="grid gap-1">
                {pessoas.map((p) => {
                  const nome = porId(p.membro)?.nome ?? 'Pessoa removida'
                  const rot = rotulosDeResposta[p.resposta]
                  const choques = choquesCom(escala, escalas, p.membro)
                  return (
                    <li key={`${p.membro}-${p.indice}`} className="grid gap-1 rounded-campo py-1">
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar nome={nome} tamanho={32} />
                        <span className="min-w-0 flex-1 truncate font-medium">{nome}</span>
                        <Etiqueta tom={rot.tom}>{rot.texto}</Etiqueta>
                      </div>
                      {choques.length > 0 && (
                        <p className="flex items-start gap-1.5 pl-11 text-sm text-alerta">
                          <Warning size={16} className="mt-0.5 shrink-0" />
                          Também está na escala de {choques.map((c) => equipePorId(c.equipe)?.nome ?? c.culto).join(', ')} neste horário.
                        </p>
                      )}
                      {!travada && (
                        <div className="flex flex-wrap gap-1 pl-9">
                          {p.resposta !== 'confirmado' && (
                            <button
                              type="button"
                              title="Confirmou por outro meio"
                              aria-label={`Marcar ${primeiro(p.membro)} como confirmado em ${divisao}`}
                              onClick={() => {
                                const antes = p.resposta
                                ajustar(escala.id, p.indice, { resposta: 'confirmado' })
                                avisar(`${primeiro(p.membro)} confirmado em ${divisao}`, () => ajustar(escala.id, p.indice, { resposta: antes }))
                              }}
                              className="grid size-11 place-items-center rounded-campo text-suave hover:bg-ok-fundo hover:text-ok"
                            >
                              <CheckCircle size={20} />
                            </button>
                          )}
                          {p.resposta !== 'recusou' && (
                            <button
                              type="button"
                              title="Avisou que não pode"
                              aria-label={`Marcar que ${primeiro(p.membro)} não pode em ${divisao}`}
                              onClick={() => {
                                const antes = p.resposta
                                ajustar(escala.id, p.indice, { resposta: 'recusou' })
                                avisar(`${divisao} precisa de substituto`, () => ajustar(escala.id, p.indice, { resposta: antes }))
                              }}
                              className="grid size-11 place-items-center rounded-campo text-suave hover:bg-erro-fundo hover:text-erro"
                            >
                              <XCircle size={20} />
                            </button>
                          )}
                          <button
                            type="button"
                            aria-label={`Tirar ${primeiro(p.membro)} de ${divisao}`}
                            onClick={() => {
                              const linha = escala.funcoes[p.indice]
                              tirarFuncao(escala.id, p.indice)
                              avisar(`${primeiro(p.membro)} saiu de ${divisao}`, () => devolverFuncao(escala.id, p.indice, linha))
                            }}
                            className="grid size-11 place-items-center rounded-campo text-suave hover:bg-superficie-2 hover:text-erro"
                          >
                            <Trash size={18} />
                          </button>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}

            {!travada && (
              <div className="grid gap-1">
                <label htmlFor={`${campo}-${d}`} className="sr-only">
                  Pôr mais uma pessoa em {divisao}
                </label>
                <select
                  id={`${campo}-${d}`}
                  value=""
                  onChange={(ev) => {
                    const membro = ev.target.value
                    if (!membro) return
                    acrescentarFuncao(escala.id, divisao, membro)
                    avisar(`${divisao}: convite enviado para ${primeiro(membro)}`)
                  }}
                  className="campo"
                >
                  <option value="">{pessoas.length ? '+ Mais uma pessoa' : '+ Escolher quem serve'}</option>
                  {daEquipe.length > 0 && (
                    <optgroup label={`Equipe ${equipe?.nome ?? ''}`.trim()}>
                      {daEquipe.map((m) => (
                        <option key={m.id} value={m.id} disabled={jaEstao.has(m.id)}>
                          {m.nome}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label="Outras pessoas da igreja">
                    {outras.map((m) => (
                      <option key={m.id} value={m.id} disabled={jaEstao.has(m.id)}>
                        {m.nome}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
