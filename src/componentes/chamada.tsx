import { Check, CheckCircle, Minus, Plus } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import type { Membro } from '../data/igreja'
import { useGrupos } from '../lib/dados'
import { formatar } from '../lib/datas'
import { chaveDaChamada, type PequenoGrupo } from '../lib/grupos'
import { useToque } from './Toque'
import { Avatar } from './ui'

const dataDe = (dia: string) => new Date(`${dia}T12:00`)

/** Lista de presença de uma reunião. Pensada para o líder marcar no celular, na sala da casa. */
function Lista({ grupo, dia, pessoas }: { grupo: PequenoGrupo; dia: string; pessoas: Membro[] }) {
  const { chamadas, registrar } = useGrupos()
  const avisar = useToque()
  const gravada = chamadas[chaveDaChamada(grupo.id, dia)]
  const [presentes, setPresentes] = useState<string[]>(gravada?.presentes ?? [])
  const [visitantes, setVisitantes] = useState(gravada?.visitantes ?? 0)
  const [nota, setNota] = useState(gravada?.nota ?? '')
  const id = useId()
  const todos = pessoas.length > 0 && presentes.length === pessoas.length

  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault()
        registrar(grupo.id, dia, { presentes, visitantes, nota: nota.trim() })
        avisar(`Chamada de ${formatar.dataCurta(dataDe(dia))} gravada: ${presentes.length + visitantes} pessoas`)
      }}
    >
      <fieldset className="grid gap-2">
        <div className="mb-1 flex items-center justify-between gap-3">
          <legend className="font-semibold">
            Quem veio <span className="num font-normal text-suave">({presentes.length} de {pessoas.length})</span>
          </legend>
          <button type="button" className="min-h-11 text-sm font-semibold text-primaria hover:underline" onClick={() => setPresentes(todos ? [] : pessoas.map((p) => p.id))}>
            {todos ? 'Desmarcar todos' : 'Marcar todos'}
          </button>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {pessoas.map((p) => {
            const veio = presentes.includes(p.id)
            return (
              <li key={p.id}>
                <label className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-campo border px-3 transition-colors duration-150 ${veio ? 'border-primaria bg-tom' : 'border-linha bg-superficie hover:border-suave'}`}>
                  <input type="checkbox" className="sr-only" checked={veio} onChange={() => setPresentes((l) => (veio ? l.filter((x) => x !== p.id) : [...l, p.id]))} />
                  <Avatar nome={p.nome} />
                  <span className="min-w-0 flex-1 truncate font-medium">{p.nome}</span>
                  <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-[4px] border-2 transition-colors duration-150 ${veio ? 'border-primaria bg-primaria text-sobre-primaria' : 'border-linha'}`}>
                    {veio && <Check size={16} weight="bold" />}
                  </span>
                </label>
              </li>
            )
          })}
        </ul>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)]">
        <div className="grid gap-2">
          <span id={`${id}-vis`} className="font-semibold">
            Visitantes
          </span>
          <div role="group" aria-labelledby={`${id}-vis`} className="flex items-center gap-1">
            <button type="button" aria-label="Um visitante a menos" disabled={visitantes === 0} onClick={() => setVisitantes((v) => Math.max(0, v - 1))} className="grid size-12 place-items-center rounded-campo border border-linha bg-superficie disabled:opacity-40">
              <Minus size={18} weight="bold" />
            </button>
            <output className="num w-12 text-center text-2xl font-semibold" aria-live="polite">
              {visitantes}
            </output>
            <button type="button" aria-label="Um visitante a mais" onClick={() => setVisitantes((v) => v + 1)} className="grid size-12 place-items-center rounded-campo border border-linha bg-superficie">
              <Plus size={18} weight="bold" />
            </button>
          </div>
        </div>
        <div className="grid gap-2">
          <label htmlFor={`${id}-nota`} className="font-semibold">
            Observação <span className="font-normal text-suave">(opcional)</span>
          </label>
          <input id={`${id}-nota`} value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Ex.: estudamos Atos 4; a Sara está de resguardo" className="campo" />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="botao botao-cheio h-12 px-6">
          {gravada ? 'Atualizar chamada' : 'Salvar chamada'}
        </button>
        {gravada && (
          <p className="num flex items-center gap-1.5 text-sm text-ok">
            <CheckCircle size={18} weight="fill" /> Gravada em {formatar.dataCurta(new Date(gravada.em))}, {formatar.hora(new Date(gravada.em))}
          </p>
        )}
      </div>
    </form>
  )
}

/** Escolha da reunião e a lista de presença dela. */
export function Chamada({ grupo, pessoas, datas }: { grupo: PequenoGrupo; pessoas: Membro[]; datas: string[] }) {
  const { chamadas } = useGrupos()
  // começa pela reunião mais recente sem chamada; se todas tiverem, pela mais recente
  const [dia, setDia] = useState(() => datas.find((d) => !chamadas[chaveDaChamada(grupo.id, d)]) ?? datas[0])

  if (datas.length === 0) return <p className="text-suave">O grupo ainda não teve nenhuma reunião.</p>

  return (
    <div className="grid gap-6">
      <div role="group" aria-label="Reunião" className="sem-barra -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {datas.map((d) => {
          const feita = !!chamadas[chaveDaChamada(grupo.id, d)]
          const ativo = d === dia
          return (
            <button
              key={d}
              type="button"
              aria-pressed={ativo}
              onClick={() => setDia(d)}
              className={`num grid min-w-20 shrink-0 justify-items-center rounded-campo border px-3 py-2 transition-colors duration-150 ${ativo ? 'border-primaria bg-primaria text-sobre-primaria' : 'border-linha bg-superficie hover:border-suave'}`}
            >
              <span className="text-xs font-semibold">{formatar.diaSemanaCurto(dataDe(d))}</span>
              <span className="text-lg leading-tight font-semibold">{formatar.dataCurta(dataDe(d))}</span>
              <span className={`text-xs ${ativo ? 'opacity-85' : feita ? 'text-ok' : 'text-alerta'}`}>{feita ? 'feita' : 'pendente'}</span>
            </button>
          )
        })}
      </div>
      <Lista key={dia} grupo={grupo} dia={dia} pessoas={pessoas} />
    </div>
  )
}
