import { ArrowCounterClockwise, CheckCircle, HandsPraying, LockSimple, NotePencil } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { useToque } from '../componentes/Toque'
import { Avatar, Dialogo, Etiqueta, Segmentado } from '../componentes/ui'
import type { SituacaoDoPedido } from '../data/igreja'
import { useMembros, usePedidos } from '../lib/dados'
import { formatar } from '../lib/datas'

type Filtro = SituacaoDoPedido | 'todos'
type Pedido = ReturnType<typeof usePedidos>['pedidos'][number]

const SITUACAO = {
  novo: { texto: 'Novo', tom: 'alerta' },
  acompanhando: { texto: 'Em acompanhamento', tom: 'primaria' },
  respondido: { texto: 'Oração respondida', tom: 'ok' },
} as const

const quando = (dias: number) => (dias === 0 ? 'hoje' : dias === 1 ? 'ontem' : `há ${dias} dias`)

/** Equipe que acompanha pedidos: quem serve na pastoral ou na intercessão. */
function useEquipe() {
  const { membros } = useMembros()
  return membros.filter((m) => m.ministerios.some((x) => x === 'Pastoral' || x === 'Intercessão'))
}

function CartaoDePedido({ pedido: p, aoResponder }: { pedido: Pedido; aoResponder: () => void }) {
  const { porId } = useMembros()
  const { acompanhar, reabrir, anotar } = usePedidos()
  const equipe = useEquipe()
  const avisar = useToque()
  const [nota, setNota] = useState('')
  const [responsavel, setResponsavel] = useState(p.responsavel ?? equipe[0]?.id ?? '')
  const id = useId()
  const s = SITUACAO[p.situacao]
  const quem = p.membro ? porId(p.membro) : undefined

  return (
    <article className="cartao grid gap-5 p-5 md:p-6" aria-labelledby={`${id}-nome`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar nome={p.nome} tamanho={44} />
          <div className="min-w-0">
            <h2 id={`${id}-nome`} className="truncate text-lg font-semibold">
              {quem ? (
                <Link to={`/painel/membros/${quem.id}`} className="hover:underline">
                  {p.nome}
                </Link>
              ) : (
                p.nome
              )}
            </h2>
            <p className="num text-sm text-suave">
              Pediu {quando(p.diasAtras)}
              {p.privacidade === 'igreja' && ` · ${p.orando} ${p.orando === 1 ? 'pessoa orando' : 'pessoas orando'}`}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {p.privacidade === 'pastoral' && (
            <Etiqueta tom="erro">
              <LockSimple size={14} weight="bold" /> Só equipe pastoral
            </Etiqueta>
          )}
          <Etiqueta tom={s.tom}>{s.texto}</Etiqueta>
        </div>
      </div>

      <p className="text-lg leading-relaxed">{p.pedido}</p>

      {p.situacao === 'respondido' && p.testemunho && (
        <blockquote className="border-l-4 border-ok pl-4 leading-relaxed">
          <p className="text-sm font-semibold text-ok">O que aconteceu</p>
          <p className="mt-1">{p.testemunho}</p>
        </blockquote>
      )}

      {(p.notas?.length ?? 0) > 0 && (
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-suave">
            <NotePencil size={16} /> Anotações da equipe
          </h3>
          <ul className="mt-2 grid gap-2">
            {p.notas!.map((n, i) => (
              <li key={i} className="rounded-campo bg-superficie-2 px-4 py-3 leading-relaxed">
                {n.em && <span className="num mr-2 text-sm text-suave">{formatar.dataCurta(new Date(n.em))}</span>}
                {n.texto}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-4 border-t border-linha pt-5">
        {p.situacao === 'novo' ? (
          <div className="flex flex-wrap items-end gap-3">
            <div className="grid min-w-56 flex-1 gap-2">
              <label htmlFor={`${id}-resp`} className="text-sm font-medium">
                Quem vai acompanhar
              </label>
              <select id={`${id}-resp`} value={responsavel} onChange={(e) => setResponsavel(e.target.value)} className="campo">
                {equipe.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className="botao botao-cheio"
              onClick={() => {
                acompanhar(p.id, responsavel)
                avisar(`${porId(responsavel)?.nome.split(' ')[0]} vai acompanhar este pedido`)
              }}
            >
              <HandsPraying size={18} /> Acompanhar
            </button>
          </div>
        ) : (
          <p className="text-sm text-suave">
            Acompanhado por <span className="font-semibold text-tinta">{p.responsavel ? porId(p.responsavel)?.nome : 'ninguém ainda'}</span>
          </p>
        )}

        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (nota.trim().length < 3) return
            anotar(p.id, nota.trim())
            setNota('')
            avisar('Anotação guardada')
          }}
        >
          <label htmlFor={`${id}-nota`} className="sr-only">
            Anotação interna sobre o pedido de {p.nome}
          </label>
          <input id={`${id}-nota`} value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Anotação interna, como uma ligação ou visita feita" className="campo min-w-0 flex-1" />
          <button type="submit" className="botao botao-contorno" disabled={nota.trim().length < 3}>
            Anotar
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {p.situacao === 'respondido' ? (
            <button
              type="button"
              className="botao botao-quieto"
              onClick={() => {
                reabrir(p.id)
                avisar('Pedido de volta ao acompanhamento')
              }}
            >
              <ArrowCounterClockwise size={18} /> Reabrir
            </button>
          ) : (
            <button type="button" className="botao botao-quieto text-ok" onClick={aoResponder}>
              <CheckCircle size={18} /> Marcar como respondida
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export function Oracao() {
  const { pedidos, responder } = usePedidos()
  const avisar = useToque()
  const [filtro, setFiltro] = useState<Filtro>('novo')
  const [respondendo, setRespondendo] = useState<Pedido | null>(null)
  const [testemunho, setTestemunho] = useState('')
  const idTestemunho = useId()

  const conta = (s: SituacaoDoPedido) => pedidos.filter((p) => p.situacao === s).length
  const visiveis = pedidos.filter((p) => filtro === 'todos' || p.situacao === filtro)
  const privados = pedidos.filter((p) => p.privacidade === 'pastoral' && p.situacao !== 'respondido').length

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <header>
        <h1 className="text-3xl font-semibold md:text-4xl">Pedidos de oração</h1>
        <p className="mt-1 max-w-2xl text-suave">
          Os pedidos chegam pelo portal do membro. Os públicos aparecem para a igreja orar junto; os marcados como reservados só a equipe pastoral vê. As anotações daqui nunca saem do painel.
        </p>
      </header>

      <div className="grid gap-6 border-y border-linha py-6 sm:grid-cols-3">
        <div>
          <p className="text-sm text-suave">Esperando alguém assumir</p>
          <p className="num text-4xl font-semibold">{conta('novo')}</p>
        </div>
        <div>
          <p className="text-sm text-suave">Em acompanhamento</p>
          <p className="num text-4xl font-semibold">{conta('acompanhando')}</p>
        </div>
        <div>
          <p className="text-sm text-suave">Reservados abertos</p>
          <p className="num text-4xl font-semibold">{privados}</p>
        </div>
      </div>

      <Segmentado<Filtro>
        rotulo="Mostrar pedidos"
        valor={filtro}
        aoMudar={setFiltro}
        opcoes={[
          { valor: 'novo', rotulo: `Novos (${conta('novo')})` },
          { valor: 'acompanhando', rotulo: `Acompanhando (${conta('acompanhando')})` },
          { valor: 'respondido', rotulo: `Respondidos (${conta('respondido')})` },
          { valor: 'todos', rotulo: 'Todos' },
        ]}
      />

      {visiveis.length === 0 ? (
        <p className="rounded-campo bg-superficie-2 p-6 text-suave">{filtro === 'novo' ? 'Todos os pedidos novos já têm alguém acompanhando.' : 'Nenhum pedido aqui.'}</p>
      ) : (
        <div className="grid gap-4">
          {visiveis.map((p) => (
            <CartaoDePedido
              key={p.id}
              pedido={p}
              aoResponder={() => {
                setTestemunho('')
                setRespondendo(p)
              }}
            />
          ))}
        </div>
      )}

      <Dialogo aberto={!!respondendo} aoFechar={() => setRespondendo(null)} titulo="Oração respondida">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!respondendo) return
            responder(respondendo.id, testemunho)
            avisar('Pedido marcado como respondido')
            setRespondendo(null)
          }}
          className="grid gap-4"
        >
          <div className="grid gap-2">
            <label htmlFor={idTestemunho} className="font-medium">
              O que aconteceu? <span className="font-normal text-suave">(opcional)</span>
            </label>
            <textarea id={idTestemunho} rows={4} value={testemunho} onChange={(e) => setTestemunho(e.target.value)} className="campo resize-y py-3 leading-relaxed" />
            <p className="text-sm text-suave">
              {respondendo?.privacidade === 'igreja' ? 'Aparece no portal junto ao pedido, para a igreja agradecer também.' : 'Este pedido é reservado: o texto fica só no painel.'}
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="botao botao-quieto" onClick={() => setRespondendo(null)}>
              Cancelar
            </button>
            <button type="submit" className="botao botao-cheio">
              Marcar como respondida
            </button>
          </div>
        </form>
      </Dialogo>
    </div>
  )
}
