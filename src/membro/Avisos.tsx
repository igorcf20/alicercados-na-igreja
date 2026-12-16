import { CalendarCheck, HandsPraying, Megaphone, UserList } from '@phosphor-icons/react'
import { useAvisos } from '../lib/dados'

const icones = { escala: UserList, evento: CalendarCheck, recado: Megaphone, oracao: HandsPraying }

export function Avisos() {
  const { avisos, naoLidos, marcarLido, marcarTodos } = useAvisos()
  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Avisos</h1>
          <p className="num mt-1 text-suave">{naoLidos === 0 ? 'Tudo lido.' : `${naoLidos} ${naoLidos === 1 ? 'novo' : 'novos'}`}</p>
        </div>
        {naoLidos > 0 && (
          <button type="button" onClick={marcarTodos} className="botao botao-quieto text-primaria">
            Marcar todos como lidos
          </button>
        )}
      </div>
      <ul className="mt-6 grid gap-2">
        {avisos.map((a) => {
          const Icone = icones[a.tipo]
          return (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => marcarLido(a.id)}
                className={`flex w-full items-start gap-4 rounded-cartao border p-5 text-left transition-colors duration-200 ${a.lido ? 'border-transparent' : 'border-linha bg-superficie'}`}
              >
                <span className={`grid size-11 shrink-0 place-items-center rounded-full ${a.lido ? 'bg-superficie-2 text-suave' : 'bg-tom text-primaria'}`}>
                  <Icone size={22} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className={`text-lg ${a.lido ? 'font-medium text-suave' : 'font-semibold'}`}>{a.titulo}</span>
                    <span className="num shrink-0 text-xs text-suave">{a.diasAtras === 0 ? 'hoje' : a.diasAtras === 1 ? 'ontem' : `há ${a.diasAtras} dias`}</span>
                  </span>
                  <span className={`mt-1 block leading-relaxed ${a.lido ? 'text-suave' : ''}`}>{a.texto}</span>
                  {!a.lido && <span className="sr-only">Não lido. Tocar para marcar como lido.</span>}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
