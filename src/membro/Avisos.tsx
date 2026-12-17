import { CalendarCheck, HandsPraying, Megaphone, UserList } from '@phosphor-icons/react'
import { useNavigate } from 'react-router-dom'
import type { Aviso } from '../data/igreja'
import { useAvisos } from '../lib/dados'

const icones = { escala: UserList, evento: CalendarCheck, recado: Megaphone, oracao: HandsPraying }

export function IconeDeAviso({ tipo, size }: { tipo: Aviso['tipo']; size: number }) {
  const Icone = icones[tipo]
  return <Icone size={size} />
}

/** Para onde o toque leva, pelo tipo; o recado é só leitura. */
const destinos: Partial<Record<Aviso['tipo'], { para: string; rotulo: string }>> = {
  escala: { para: '/membro#t-escala', rotulo: 'Ver minha escala' },
  evento: { para: '/membro/inscricoes', rotulo: 'Ver eventos' },
  oracao: { para: '/membro#t-oracao', rotulo: 'Ver pedidos de oração' },
}

const quando = (dias: number) => (dias === 0 ? 'hoje' : dias === 1 ? 'ontem' : `há ${dias} dias`)

/** O aviso como aparece no portal; o painel usa o mesmo para a prévia. */
export function CartaoDeAviso({ aviso: a, lido, aoTocar, acao }: { aviso: Aviso; lido: boolean; aoTocar?: () => void; acao?: string }) {
  const Elemento = aoTocar ? 'button' : 'div'
  return (
    <Elemento
      {...(aoTocar ? { type: 'button' as const, onClick: aoTocar } : {})}
      className={`flex w-full items-start gap-4 rounded-cartao border p-5 text-left transition-colors duration-200 ${lido ? 'border-transparent' : 'border-linha bg-superficie'}`}
    >
      <span className={`grid size-11 shrink-0 place-items-center rounded-full ${lido ? 'bg-superficie-2 text-suave' : 'bg-tom text-primaria'}`}>
        <IconeDeAviso tipo={a.tipo} size={22} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-3">
          <span className={`text-lg ${lido ? 'font-medium text-suave' : 'font-semibold'}`}>{a.titulo || 'Título do aviso'}</span>
          <span className="num shrink-0 text-xs text-suave">{quando(a.diasAtras)}</span>
        </span>
        <span className={`mt-1 block leading-relaxed whitespace-pre-line ${lido ? 'text-suave' : ''}`}>{a.texto || 'O texto aparece aqui.'}</span>
        {acao && <span className="mt-2 block text-sm font-semibold text-primaria">{acao}</span>}
        {!lido && aoTocar && <span className="sr-only">Não lido.</span>}
      </span>
    </Elemento>
  )
}

export function Avisos() {
  const { avisos, naoLidos, marcarLido, marcarTodos } = useAvisos()
  const ir = useNavigate()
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
      {avisos.length === 0 ? (
        <p className="mt-6 rounded-cartao border border-dashed border-linha p-8 text-center text-suave">Nenhum aviso para você por enquanto.</p>
      ) : (
        <ul className="mt-6 grid gap-2">
          {avisos.map((a) => (
            <li key={a.id}>
              <CartaoDeAviso
                aviso={a}
                lido={a.lido}
                acao={destinos[a.tipo]?.rotulo}
                aoTocar={() => {
                  marcarLido(a.id)
                  const destino = destinos[a.tipo]
                  if (destino) ir(destino.para)
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
