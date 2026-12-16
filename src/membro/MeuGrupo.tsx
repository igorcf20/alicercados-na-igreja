import { ArrowLeft, CalendarBlank, CaretRight, CheckCircle, House, MagnifyingGlass, MapPin, NavigationArrow, UsersThree, WhatsappLogo } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Chamada } from '../componentes/chamada'
import { Foto } from '../componentes/Foto'
import { useToque } from '../componentes/Toque'
import { Avatar, Etiqueta } from '../componentes/ui'
import { EU } from '../data/igreja'
import { useGrupos, useMembros, usePedidosDeCelula } from '../lib/dados'
import { formatar, relativo } from '../lib/datas'
import { DIAS, encontrosPassados, linkDoMapa, proximoEncontro, quandoSeReune, type PequenoGrupo } from '../lib/grupos'

const digitos = (t: string) => t.replace(/\D/g, '')

/** Quando, onde e quem recebe, no mesmo bloco da página da célula e da minha célula. */
function Encontro({ grupo }: { grupo: PequenoGrupo }) {
  const proximo = proximoEncontro(grupo)
  return (
    <dl className="grid gap-4 rounded-cartao bg-tom p-5 text-tinta">
      <div className="flex items-start gap-3">
        <CalendarBlank size={22} className="mt-0.5 shrink-0 text-primaria" />
        <div>
          <dt className="text-sm text-suave">Próxima reunião</dt>
          <dd className="num font-semibold first-letter:uppercase">
            {formatar.dataLonga(proximo)}, às {formatar.hora(proximo)} ({relativo(proximo)})
          </dd>
        </div>
      </div>
      <div className="flex items-start gap-3">
        <MapPin size={22} className="mt-0.5 shrink-0 text-primaria" />
        <div className="min-w-0 flex-1">
          <dt className="text-sm text-suave">Onde</dt>
          <dd className="font-semibold">
            {grupo.local}
            {grupo.bairro && `, ${grupo.bairro}`}
          </dd>
          <a href={linkDoMapa(grupo)} target="_blank" rel="noreferrer" className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primaria">
            <NavigationArrow size={16} /> Abrir no mapa
          </a>
        </div>
      </div>
      {grupo.anfitriao && (
        <div className="flex items-start gap-3">
          <House size={22} className="mt-0.5 shrink-0 text-primaria" />
          <div>
            <dt className="text-sm text-suave">Quem recebe</dt>
            <dd className="font-semibold">{grupo.anfitriao}</dd>
          </div>
        </div>
      )}
    </dl>
  )
}

function Lider({ id, papel }: { id?: string; papel: string }) {
  const { porId } = useMembros()
  const pessoa = id ? porId(id) : undefined
  if (!pessoa) return null
  const eu = pessoa.id === EU
  return (
    <div className="flex items-center gap-3 rounded-campo border border-linha p-3">
      <Avatar nome={pessoa.nome} tamanho={44} />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-suave">{papel}</p>
        <p className="truncate font-semibold">{eu ? 'Você' : pessoa.nome}</p>
      </div>
      {!eu && (
        <a href={`https://wa.me/55${digitos(pessoa.telefone)}`} target="_blank" rel="noreferrer" aria-label={`Falar com ${pessoa.nome} no WhatsApp`} className="grid size-11 place-items-center rounded-campo text-primaria hover:bg-superficie-2">
          <WhatsappLogo size={22} />
        </a>
      )}
    </div>
  )
}

export function MeuGrupo() {
  const { grupos } = useGrupos()
  const { membros, porId } = useMembros()
  const eu = porId(EU)
  const grupo = grupos.find((g) => g.nome === eu?.grupo)

  if (!grupo) return <Navigate to="/membro/celulas" replace />

  const pessoas = membros.filter((m) => m.grupo === grupo.nome).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  const souLider = grupo.lider === EU

  return (
    <div className="grid gap-8">
      <header className="grid gap-4">
        <Foto chave={grupo.foto ?? 'celula'} alt={`Reunião da célula ${grupo.nome}`} proporcao="16/9" className="rounded-cartao" prioridade />
        <div>
          <p className="text-sm text-suave">Sua célula</p>
          <h1 className="text-3xl font-semibold">{grupo.nome}</h1>
          {grupo.descricao && <p className="mt-2 leading-relaxed text-suave">{grupo.descricao}</p>}
        </div>
      </header>

      <Encontro grupo={grupo} />

      <div className="grid gap-2 sm:grid-cols-2">
        <Lider id={grupo.lider} papel="Líder" />
        <Lider id={grupo.colider} papel="Colíder" />
      </div>

      {souLider ? (
        <section aria-labelledby="t-chamada">
          <h2 id="t-chamada" className="text-lg font-semibold">
            Chamada
          </h2>
          <p className="mt-1 mb-4 text-sm text-suave">Marque quem veio. A liderança da igreja vê a frequência no painel.</p>
          <Chamada grupo={grupo} pessoas={pessoas} datas={encontrosPassados(grupo, 4)} />
        </section>
      ) : (
        <section aria-labelledby="t-pessoas">
          <h2 id="t-pessoas" className="text-lg font-semibold">
            Quem faz parte ({pessoas.length})
          </h2>
          <ul className="mt-3 grid gap-1">
            {pessoas.map((p) => (
              <li key={p.id} className="flex min-h-12 items-center gap-3">
                <Avatar nome={p.nome} />
                <span className="font-medium">{p.id === EU ? `${p.nome} (você)` : p.nome}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Link to="/membro/celulas" className="cartao flex items-center gap-4 p-5 transition-colors duration-150 hover:bg-superficie-2">
        <UsersThree size={26} className="shrink-0 text-primaria" />
        <span className="flex-1">
          <span className="block font-semibold">Todas as células</span>
          <span className="block text-sm text-suave">Para convidar alguém, veja onde e quando cada uma se reúne.</span>
        </span>
        <CaretRight size={20} className="text-suave" />
      </Link>
    </div>
  )
}

export function Celulas() {
  const { grupos } = useGrupos()
  const { membros, porId } = useMembros()
  const eu = porId(EU)
  const [busca, setBusca] = useState('')
  const [dia, setDia] = useState('todos')
  const id = useId()
  const termo = busca.trim().toLowerCase()
  const lista = grupos
    .filter((g) => (!termo || [g.nome, g.bairro, g.local, g.publico].some((t) => t?.toLowerCase().includes(termo))) && (dia === 'todos' || String(g.dia) === dia))
    .sort((a, b) => Number(b.nome === eu?.grupo) - Number(a.nome === eu?.grupo) || a.dia - b.dia || a.nome.localeCompare(b.nome, 'pt-BR'))

  return (
    <div className="grid gap-6">
      <header>
        <h1 className="text-3xl font-semibold">Células</h1>
        <p className="mt-1 leading-relaxed text-suave">Grupos que se reúnem nas casas durante a semana para estudar a Bíblia, orar e comer juntos. Escolha a mais perto de você.</p>
      </header>

      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_11rem]">
        <div className="relative">
          <MagnifyingGlass size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-suave" />
          <label htmlFor={`${id}-busca`} className="sr-only">
            Buscar por bairro ou nome
          </label>
          <input id={`${id}-busca`} type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por bairro ou nome" className="campo pl-11" />
        </div>
        <label htmlFor={`${id}-dia`} className="sr-only">
          Dia da reunião
        </label>
        <select id={`${id}-dia`} value={dia} onChange={(e) => setDia(e.target.value)} className="campo">
          <option value="todos">Qualquer dia</option>
          {DIAS.map((d, i) => (
            <option key={d} value={i}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {lista.length === 0 ? (
        <p className="rounded-campo bg-superficie-2 p-6 text-center text-suave">Nenhuma célula com esse filtro. Tente outro bairro ou dia.</p>
      ) : (
        <ul className="grid gap-4">
          {lista.map((g) => {
            const lider = porId(g.lider)
            const minha = g.nome === eu?.grupo
            const pessoas = membros.filter((m) => m.grupo === g.nome).length
            return (
              <li key={g.id}>
                <Link to={minha ? '/membro/grupo' : `/membro/celulas/${g.id}`} className="cartao group grid overflow-hidden transition-colors duration-150 hover:bg-superficie-2 sm:grid-cols-[11rem_minmax(0,1fr)]">
                  <Foto chave={g.foto ?? 'celula'} alt="" className="aspect-video sm:aspect-auto sm:h-full sm:min-h-28" classeImagem="transition-transform duration-500 group-hover:scale-[1.03]" />
                  <div className="grid gap-2 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold">{g.nome}</h2>
                      {minha ? <Etiqueta tom="primaria">Sua célula</Etiqueta> : g.aberta === false ? <Etiqueta>Sem vagas agora</Etiqueta> : null}
                    </div>
                    <p className="num text-sm">
                      {quandoSeReune(g)} · {g.bairro ?? g.local}
                    </p>
                    <p className="text-sm text-suave">
                      {g.publico ? `${g.publico} · ` : ''}
                      {pessoas} pessoas · líder {lider?.nome.split(' ')[0]}
                    </p>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export function CelulaDoMembro() {
  const { id } = useParams()
  const { porId: celula } = useGrupos()
  const { membros, porId } = useMembros()
  const { meu, pedir, retirar } = usePedidosDeCelula()
  const avisar = useToque()
  const campo = useId()
  const [mensagem, setMensagem] = useState('')
  const g = celula(id)
  const eu = porId(EU)
  if (!g) return <Navigate to="/membro/celulas" replace />
  if (g.nome === eu?.grupo) return <Navigate to="/membro/grupo" replace />

  const pedido = meu(g.id, EU)
  const pessoas = membros.filter((m) => m.grupo === g.nome).length

  return (
    <div className="grid gap-8">
      <Link to="/membro/celulas" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-suave hover:text-tinta">
        <ArrowLeft size={16} /> Células
      </Link>
      <header className="grid gap-4">
        <Foto chave={g.foto ?? 'celula'} alt={`Reunião da célula ${g.nome}`} proporcao="16/9" className="rounded-cartao" prioridade />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-semibold">{g.nome}</h1>
            {g.publico && <Etiqueta tom="primaria">{g.publico}</Etiqueta>}
          </div>
          <p className="num mt-1 text-suave">
            {DIAS[g.dia]}s, às {g.hora} · {pessoas} pessoas
          </p>
          {g.descricao && <p className="mt-3 leading-relaxed">{g.descricao}</p>}
        </div>
      </header>

      <Encontro grupo={g} />

      <div className="grid gap-2 sm:grid-cols-2">
        <Lider id={g.lider} papel="Líder" />
        <Lider id={g.colider} papel="Colíder" />
      </div>

      <section aria-labelledby="t-participar" className="rounded-cartao border border-linha p-5">
        <h2 id="t-participar" className="text-lg font-semibold">
          Quero participar
        </h2>
        {pedido ? (
          <div className="mt-3 grid gap-3">
            <p className="flex items-start gap-2 text-ok">
              <CheckCircle size={22} weight="fill" className="mt-0.5 shrink-0" />
              <span>Pedido enviado em {formatar.dataCurta(new Date(pedido.em))}. O líder vai falar com você antes da próxima reunião.</span>
            </p>
            <button
              type="button"
              className="botao botao-quieto justify-self-start"
              onClick={() => {
                retirar(pedido.id)
                avisar('Pedido cancelado')
              }}
            >
              Cancelar pedido
            </button>
          </div>
        ) : g.aberta === false ? (
          <p className="mt-2 leading-relaxed text-suave">Esta célula está cheia agora. Fale com o líder pelo WhatsApp para entrar na lista da próxima turma.</p>
        ) : (
          <form
            className="mt-3 grid gap-3"
            onSubmit={(e) => {
              e.preventDefault()
              pedir(g.id, EU, mensagem.trim() || undefined)
              setMensagem('')
              avisar(`Pedido enviado ao líder da ${g.nome}`)
            }}
          >
            <p className="text-sm leading-relaxed text-suave">
              {eu?.grupo ? `Hoje você está na ${eu.grupo}. Se o pedido for aceito, você passa para esta célula.` : 'O líder recebe seu pedido no painel e combina com você a primeira visita.'}
            </p>
            <label htmlFor={`${campo}-msg`} className="text-sm font-medium">
              Recado para o líder (opcional)
            </label>
            <textarea id={`${campo}-msg`} rows={3} value={mensagem} onChange={(e) => setMensagem(e.target.value)} placeholder="Ex.: mudei para perto e prefiro terça à noite" className="campo resize-y py-3 leading-relaxed" />
            <button type="submit" className="botao botao-cheio justify-self-start">
              Pedir para participar
            </button>
          </form>
        )}
      </section>
    </div>
  )
}
