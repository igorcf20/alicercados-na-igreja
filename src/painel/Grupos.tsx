import { CalendarBlank, Check, House, MagnifyingGlass, MapPin, NavigationArrow, PencilSimple, Phone, Plus, Trash, UserPlus, UsersThree, WarningCircle, WhatsappLogo, X } from '@phosphor-icons/react'
import { lazy, Suspense, useId, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Chamada } from '../componentes/chamada'
import { Foto } from '../componentes/Foto'
import { CampoDeImagem } from '../componentes/imagens'
import { useToque } from '../componentes/Toque'
import { Avatar, Campo, Dialogo, Etiqueta } from '../componentes/ui'
import type { Membro } from '../data/igreja'
import { useGrupos, useMembros, usePedidosDeCelula } from '../lib/dados'
import { formatar } from '../lib/datas'
import { chaveDaChamada, DIAS, gruposIniciais, linkDoMapa, PUBLICOS, quandoSeReune, resumoDoGrupo, type PedidoDeCelula, type PequenoGrupo } from '../lib/grupos'
import { useRascunho, useTemRascunho } from '../lib/rascunho'
import { AvisoDeRascunho, PaginaDeCadastro, Secao, TopoDeDetalhe } from './cadastro'

const Mapa = lazy(() => import('../componentes/MapaDeCelulas'))

const dataDe = (dia: string) => new Date(`${dia}T12:00`)
const primeiroNome = (nome: string) => nome.split(' ')[0]
const digitos = (t: string) => t.replace(/\D/g, '')

/** Linha de um pedido para entrar na célula, com aceitar e recusar. */
function Pedido({ pedido, grupo, mostrarGrupo }: { pedido: PedidoDeCelula; grupo: PequenoGrupo; mostrarGrupo?: boolean }) {
  const { porId, mudarGrupo } = useMembros()
  const { retirar, devolver } = usePedidosDeCelula()
  const avisar = useToque()
  const pessoa = porId(pedido.membro)
  if (!pessoa) return null
  return (
    <li className="grid gap-3 rounded-campo bg-superficie p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="flex min-w-0 items-start gap-3">
        <Avatar nome={pessoa.nome} />
        <div className="min-w-0">
          <Link to={`/painel/membros/${pessoa.id}`} className="font-semibold hover:underline">
            {pessoa.nome}
          </Link>
          <p className="num text-sm text-suave">
            {mostrarGrupo ? `quer entrar na ${grupo.nome} · ` : ''}
            {pessoa.grupo ? `hoje na ${pessoa.grupo}` : 'ainda sem célula'} · pediu {formatar.dataCurta(new Date(pedido.em))}
          </p>
          {pedido.mensagem && <p className="mt-1 text-sm leading-relaxed">“{pedido.mensagem}”</p>}
        </div>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          className="botao botao-quieto min-h-10 text-sm"
          onClick={() => {
            retirar(pedido.id)
            avisar('Pedido recusado', () => devolver(pedido))
          }}
        >
          <X size={16} /> Recusar
        </button>
        <button
          type="button"
          className="botao botao-cheio min-h-10 text-sm"
          onClick={() => {
            const antes = pessoa.grupo
            mudarGrupo(pessoa.id, grupo.nome)
            retirar(pedido.id)
            avisar(`${primeiroNome(pessoa.nome)} agora está na ${grupo.nome}`, () => {
              mudarGrupo(pessoa.id, antes)
              devolver(pedido)
            })
          }}
        >
          <Check size={16} weight="bold" /> Aceitar
        </button>
      </div>
    </li>
  )
}

export function Grupos() {
  const { grupos, chamadas } = useGrupos()
  const { membros, porId } = useMembros()
  const { pedidos } = usePedidosDeCelula()
  const [busca, setBusca] = useState('')
  const [dia, setDia] = useState('todos')
  const rascunho = useTemRascunho('grupo:novo')
  const id = useId()
  const resumos = grupos.map((g) => ({ grupo: g, ...resumoDoGrupo(g, membros, chamadas) }))
  const sumidos = resumos.flatMap((r) => r.sumidos.map((s) => ({ ...s, grupo: r.grupo })))
  const semGrupo = membros.filter((m) => m.situacao !== 'Visitante' && !grupos.some((g) => g.nome === m.grupo))
  const naCelula = resumos.reduce((t, r) => t + r.pessoas.length, 0)
  const medias = resumos.map((r) => r.media).filter((m): m is number => m !== null)
  const pedidosValidos = pedidos.filter((p) => grupos.some((g) => g.id === p.grupo))

  const termo = busca.trim().toLowerCase()
  const visiveis = resumos.filter(
    ({ grupo: g }) =>
      (!termo || [g.nome, g.bairro, g.local, porId(g.lider)?.nome, g.publico].some((t) => t?.toLowerCase().includes(termo))) && (dia === 'todos' || String(g.dia) === dia),
  )

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">Células</h1>
          <p className="mt-1 max-w-xl text-suave">Onde e quando cada célula se reúne, quem lidera e quem participa. Os líderes fazem a chamada pelo portal, na hora da reunião.</p>
        </div>
        <Link to="/painel/grupos/novo" className="botao botao-cheio">
          <Plus size={18} weight="bold" /> Nova célula
        </Link>
      </header>

      <AvisoDeRascunho em={rascunho} texto="Você começou uma célula e não salvou" para="/painel/grupos/novo" />

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-cartao border border-linha bg-linha lg:grid-cols-4">
        {[
          { rotulo: 'Células', valor: String(grupos.length) },
          { rotulo: 'Pessoas em células', valor: String(naCelula) },
          { rotulo: 'Presença média', valor: medias.length ? `${Math.round(medias.reduce((a, b) => a + b, 0) / medias.length)}%` : 'sem dados' },
          { rotulo: 'Pedidos para participar', valor: String(pedidosValidos.length) },
        ].map((n) => (
          <div key={n.rotulo} className="bg-superficie p-5">
            <dt className="text-sm text-suave">{n.rotulo}</dt>
            <dd className="num mt-1 text-3xl font-semibold">{n.valor}</dd>
          </div>
        ))}
      </dl>

      {pedidosValidos.length > 0 && (
        <section aria-labelledby="t-pedidos" className="rounded-cartao bg-tom p-5 md:p-6">
          <h2 id="t-pedidos" className="flex items-center gap-2 text-lg font-semibold">
            <UserPlus size={22} className="text-primaria" /> Querem participar
          </h2>
          <ul className="mt-3 grid gap-2">
            {pedidosValidos.map((p) => (
              <Pedido key={p.id} pedido={p} grupo={grupos.find((g) => g.id === p.grupo)!} mostrarGrupo />
            ))}
          </ul>
        </section>
      )}

      {sumidos.length > 0 && (
        <section aria-labelledby="t-sumidos" className="rounded-cartao bg-alerta-fundo p-5 md:p-6">
          <h2 id="t-sumidos" className="flex items-center gap-2 text-lg font-semibold text-alerta">
            <WarningCircle size={22} weight="fill" /> Faltaram a três reuniões seguidas ou mais
          </h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {sumidos.map(({ pessoa, faltas, grupo }) => (
              <li key={pessoa.id}>
                <Link to={`/painel/membros/${pessoa.id}`} className="flex items-center gap-3 rounded-campo bg-superficie p-3 hover:bg-superficie-2">
                  <Avatar nome={pessoa.nome} />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{pessoa.nome}</span>
                    <span className="num block text-sm text-suave">
                      {grupo.nome} · {faltas} faltas seguidas · {pessoa.telefone}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
        <div className="relative">
          <MagnifyingGlass size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-suave" />
          <label htmlFor={`${id}-busca`} className="sr-only">
            Buscar por nome, bairro, líder ou público
          </label>
          <input id={`${id}-busca`} type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nome, bairro, líder ou público" className="campo pl-11" />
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

      {visiveis.length === 0 ? (
        <div className="rounded-cartao border border-dashed border-linha p-12 text-center">
          <p className="text-lg font-semibold">Nenhuma célula encontrada</p>
          <p className="mt-1 text-suave">Mude a busca ou o dia para ver as outras.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2">
          {visiveis.map(({ grupo: g, pessoas, media, pendente }) => {
            const lider = porId(g.lider)
            const pedem = pedidosValidos.filter((p) => p.grupo === g.id).length
            return (
              <li key={g.id}>
                <Link to={`/painel/grupos/${g.id}`} className="cartao group grid h-full overflow-hidden transition-colors duration-150 hover:bg-superficie-2">
                  <Foto chave={g.foto ?? 'celula'} alt="" proporcao="16/7" classeImagem="transition-transform duration-500 group-hover:scale-[1.02]" />
                  <div className="grid gap-4 p-5 md:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                      <div className="min-w-0">
                        <h2 className="truncate text-xl font-semibold">{g.nome}</h2>
                        <p className="num text-suave">{quandoSeReune(g)}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {g.publico && <Etiqueta tom="primaria">{g.publico}</Etiqueta>}
                        {g.aberta === false && <Etiqueta>Sem vagas agora</Etiqueta>}
                        {pedem > 0 && <Etiqueta tom="ok">{pedem === 1 ? '1 pedido' : `${pedem} pedidos`}</Etiqueta>}
                      </div>
                    </div>
                    <p className="flex items-start gap-2 text-sm text-suave">
                      <MapPin size={18} className="mt-0.5 shrink-0" />
                      <span>
                        {g.local}
                        {g.bairro && `, ${g.bairro}`}
                      </span>
                    </p>
                    <div className="mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-linha pt-4">
                      <div className="flex items-center gap-2">
                        {lider && <Avatar nome={lider.nome} tamanho={32} />}
                        <span className="text-sm">
                          <span className="block text-suave">Líder</span>
                          <span className="font-medium">{lider?.nome ?? 'sem líder'}</span>
                        </span>
                      </div>
                      <p className="num text-right text-sm text-suave">
                        <span className="block text-2xl font-semibold text-tinta">{media === null ? 'sem dados' : `${media}%`}</span>
                        de presença · {pessoas.length} pessoas
                      </p>
                    </div>
                    {pendente && <Etiqueta tom="alerta">Chamada de {formatar.dataCurta(dataDe(pendente))} pendente</Etiqueta>}
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      {semGrupo.length > 0 && (
        <p className="text-sm text-suave">
          {semGrupo.length === 1 ? 'Uma pessoa' : `${semGrupo.length} pessoas`} do cadastro ainda sem célula: {semGrupo.map((m) => primeiroNome(m.nome)).join(', ')}.
        </p>
      )}
    </div>
  )
}

/** Cartão de quem lidera, com ligar e WhatsApp. */
function Lideranca({ pessoa, papel }: { pessoa?: Membro; papel: string }) {
  if (!pessoa) return null
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-campo bg-superficie-2 p-4">
      <Avatar nome={pessoa.nome} tamanho={44} />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-suave">{papel}</p>
        <Link to={`/painel/membros/${pessoa.id}`} className="font-semibold hover:underline">
          {pessoa.nome}
        </Link>
      </div>
      <div className="flex gap-1">
        <a href={`tel:${digitos(pessoa.telefone)}`} aria-label={`Ligar para ${pessoa.nome}`} className="grid size-11 place-items-center rounded-campo text-primaria hover:bg-superficie">
          <Phone size={20} />
        </a>
        <a href={`https://wa.me/55${digitos(pessoa.telefone)}`} target="_blank" rel="noreferrer" aria-label={`WhatsApp de ${pessoa.nome}`} className="grid size-11 place-items-center rounded-campo text-primaria hover:bg-superficie">
          <WhatsappLogo size={20} />
        </a>
      </div>
    </div>
  )
}

export function GrupoDetalhe() {
  const { id } = useParams()
  const { porId, chamadas, remover, restaurar } = useGrupos()
  const { membros, porId: membro, mudarGrupo } = useMembros()
  const { doGrupo } = usePedidosDeCelula()
  const avisar = useToque()
  const navegar = useNavigate()
  const campo = useId()
  const [novo, setNovo] = useState('')
  const [excluindo, setExcluindo] = useState(false)
  const g = porId(id)
  if (!g) return <Navigate to="/painel/grupos" replace />

  const { pessoas, datas, linhas, media, sumidos } = resumoDoGrupo(g, membros, chamadas)
  const lider = membro(g.lider)
  const colider = g.colider ? membro(g.colider) : undefined
  const presencaDe = (pid: string) => datas.filter((d) => chamadas[chaveDaChamada(g.id, d)]?.presentes.includes(pid)).length
  const feitas = linhas.filter((l) => l.feita).length
  const pedidos = doGrupo(g.id)
  const foraDaCelula = membros.filter((m) => m.grupo !== g.nome).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <TopoDeDetalhe voltar="/painel/grupos" rotuloVoltar="Células">
        <Link to={`/painel/grupos/${g.id}/editar`} className="botao botao-contorno">
          <PencilSimple size={18} /> Editar
        </Link>
      </TopoDeDetalhe>

      <header className="grid gap-6">
        <Foto chave={g.foto ?? 'celula'} alt={`Reunião da célula ${g.nome}`} proporcao="3/1" className="rounded-cartao" prioridade />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold md:text-4xl">{g.nome}</h1>
            <div className="mt-2 flex flex-wrap gap-2">
              {g.publico && <Etiqueta tom="primaria">{g.publico}</Etiqueta>}
              <Etiqueta tom={g.aberta === false ? 'neutro' : 'ok'}>{g.aberta === false ? 'Sem vagas agora' : 'Recebe gente nova'}</Etiqueta>
            </div>
          </div>
          <a href={linkDoMapa(g)} target="_blank" rel="noreferrer" className="botao botao-contorno">
            <NavigationArrow size={18} /> Abrir no mapa
          </a>
        </div>
        {g.descricao && <p className="max-w-3xl text-lg leading-relaxed">{g.descricao}</p>}

        <dl className="grid gap-px overflow-hidden rounded-cartao border border-linha bg-linha sm:grid-cols-2 lg:grid-cols-4">
          {[
            { Icone: CalendarBlank, rotulo: 'Quando', valor: `${DIAS[g.dia]}, às ${g.hora}` },
            { Icone: MapPin, rotulo: 'Onde', valor: [g.local, g.bairro].filter(Boolean).join(', ') },
            { Icone: House, rotulo: 'Quem recebe', valor: g.anfitriao ?? 'Não informado' },
            { Icone: UsersThree, rotulo: 'Presença média', valor: media === null ? 'sem dados' : `${media}% em ${feitas} reuniões` },
          ].map(({ Icone, rotulo, valor }) => (
            <div key={rotulo} className="flex gap-3 bg-superficie p-5">
              <Icone size={22} className="mt-0.5 shrink-0 text-primaria" />
              <div className="min-w-0">
                <dt className="text-sm text-suave">{rotulo}</dt>
                <dd className="num font-semibold">{valor}</dd>
              </div>
            </div>
          ))}
        </dl>

        <div className="grid gap-3 md:grid-cols-2">
          <Lideranca pessoa={lider} papel="Líder" />
          <Lideranca pessoa={colider} papel="Colíder" />
        </div>
      </header>

      {pedidos.length > 0 && (
        <section aria-labelledby="t-pedidos" className="rounded-cartao bg-tom p-5 md:p-6">
          <h2 id="t-pedidos" className="flex items-center gap-2 text-lg font-semibold">
            <UserPlus size={22} className="text-primaria" /> Querem participar
          </h2>
          <ul className="mt-3 grid gap-2">
            {pedidos.map((p) => (
              <Pedido key={p.id} pedido={p} grupo={g} />
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="t-chamada">
        <h2 id="t-chamada" className="mb-4 text-xl font-semibold">
          Chamada
        </h2>
        <Chamada grupo={g} pessoas={pessoas} datas={datas} />
      </section>

      <div className="grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="t-pessoas">
          <h2 id="t-pessoas" className="text-xl font-semibold">
            Quem participa ({pessoas.length})
          </h2>
          <ul className="mt-4 divide-y divide-linha">
            {pessoas.map((p) => {
              const sumido = sumidos.find((s) => s.pessoa.id === p.id)
              return (
                <li key={p.id} className="flex min-h-14 items-center gap-3 py-2">
                  <Avatar nome={p.nome} />
                  <span className="min-w-0 flex-1">
                    <Link to={`/painel/membros/${p.id}`} className="block truncate font-medium hover:underline">
                      {p.nome}
                    </Link>
                    <span className={`num block text-sm ${sumido ? 'text-alerta' : 'text-suave'}`}>{sumido ? `Faltou às últimas ${sumido.faltas} reuniões` : `${presencaDe(p.id)} de ${feitas} reuniões · ${p.situacao}`}</span>
                  </span>
                  {p.id !== g.lider && (
                    <button
                      type="button"
                      aria-label={`Tirar ${p.nome} da célula`}
                      className="grid size-10 place-items-center rounded-campo text-suave hover:bg-superficie-2 hover:text-erro"
                      onClick={() => {
                        mudarGrupo(p.id, '')
                        avisar(`${primeiroNome(p.nome)} saiu da ${g.nome}`, () => mudarGrupo(p.id, g.nome))
                      }}
                    >
                      <X size={18} />
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              const pessoa = membro(novo)
              if (!pessoa) return
              const antes = pessoa.grupo
              mudarGrupo(pessoa.id, g.nome)
              setNovo('')
              avisar(antes ? `${primeiroNome(pessoa.nome)} saiu da ${antes} e entrou na ${g.nome}` : `${primeiroNome(pessoa.nome)} entrou na ${g.nome}`, () => mudarGrupo(pessoa.id, antes))
            }}
          >
            <label htmlFor={`${campo}-novo`} className="sr-only">
              Pôr alguém nesta célula
            </label>
            <select id={`${campo}-novo`} value={novo} onChange={(e) => setNovo(e.target.value)} className="campo min-w-0 flex-1">
              <option value="">Pôr alguém nesta célula</option>
              {foraDaCelula.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                  {m.grupo ? ` (hoje na ${m.grupo})` : ''}
                </option>
              ))}
            </select>
            <button type="submit" className="botao botao-contorno" disabled={!novo}>
              <Plus size={16} weight="bold" /> Pôr
            </button>
          </form>
        </section>

        <section aria-labelledby="t-freq">
          <h2 id="t-freq" className="text-xl font-semibold">
            Últimas reuniões
          </h2>
          <ul className="mt-4 grid gap-3">
            {[...linhas].reverse().map((l) => (
              <li key={l.dia} className="grid grid-cols-[88px_minmax(0,1fr)_auto] items-center gap-3">
                <span className="num text-sm text-suave">
                  {formatar.diaSemanaCurto(dataDe(l.dia))}, {formatar.dataCurta(dataDe(l.dia))}
                </span>
                {l.feita ? (
                  <span className="h-3 rounded-[2px] bg-primaria" style={{ width: `${l.total ? Math.max(4, (l.presentes / l.total) * 100) : 0}%` }} />
                ) : (
                  <span className="text-sm text-alerta">sem chamada</span>
                )}
                <span className="num text-sm">{l.feita ? `${l.presentes} de ${l.total}${l.visitantes ? ` + ${l.visitantes} visit.` : ''}` : ''}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="border-t border-linha pt-6">
        <button type="button" className="botao botao-quieto text-erro" onClick={() => setExcluindo(true)}>
          <Trash size={18} /> Excluir célula
        </button>
      </div>

      <Dialogo aberto={excluindo} aoFechar={() => setExcluindo(false)} titulo={`Excluir a célula ${g.nome}?`}>
        <div className="grid gap-4">
          <p className="leading-relaxed text-suave">
            {pessoas.length > 0
              ? `${pessoas.length === 1 ? 'Uma pessoa ficará' : `${pessoas.length} pessoas ficarão`} sem célula. O histórico de chamadas continua guardado.`
              : 'Ninguém participa desta célula agora. O histórico de chamadas continua guardado.'}
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" className="botao botao-quieto" onClick={() => setExcluindo(false)}>
              Cancelar
            </button>
            <button
              type="button"
              className="botao bg-erro text-neve hover:opacity-90"
              onClick={() => {
                const quem = pessoas.map((p) => p.id)
                quem.forEach((pid) => mudarGrupo(pid, ''))
                remover(g.id)
                navegar('/painel/grupos')
                avisar(`Célula ${g.nome} excluída`, () => {
                  restaurar(g)
                  quem.forEach((pid) => mudarGrupo(pid, g.nome))
                })
              }}
            >
              Excluir
            </button>
          </div>
        </div>
      </Dialogo>
    </div>
  )
}

type Ficha = Omit<PequenoGrupo, 'id'>

const vazia: Ficha = { nome: '', lider: '', dia: 2, hora: '20:00', local: '', descricao: '', bairro: '', publico: 'Todas as idades', anfitriao: '', colider: '', foto: undefined, aberta: true }

export function GrupoForm() {
  const { id: idDoGrupo } = useParams()
  const { porId, salvar, grupos } = useGrupos()
  const { membros, renomearGrupo } = useMembros()
  const existente = porId(idDoGrupo)
  const rascunho = useRascunho<Ficha>(`grupo:${idDoGrupo ?? 'novo'}`, existente ? { ...vazia, ...existente, ponto: existente.ponto ?? gruposIniciais.find((g) => g.id === existente.id)?.ponto } : vazia)
  const [erros, setErros] = useState<Record<string, string>>({})
  const navegar = useNavigate()
  const avisar = useToque()
  const id = useId()
  const f = rascunho.valor

  if (idDoGrupo && !existente) return <Navigate to="/painel/grupos" replace />

  const lideres = membros.filter((m) => m.lider || m.id === f.lider).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  const todos = [...membros].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))

  const enviar = () => {
    const achados: Record<string, string> = {}
    const nome = f.nome.trim()
    if (nome.length < 2) achados.nome = 'Dê um nome à célula.'
    else if (grupos.some((g) => g.id !== idDoGrupo && g.nome.toLowerCase() === nome.toLowerCase())) achados.nome = 'Já existe uma célula com esse nome.'
    if (!f.lider) achados.lider = 'Escolha quem lidera a célula.'
    if (f.colider && f.colider === f.lider) achados.colider = 'O colíder precisa ser outra pessoa.'
    if (f.local.trim().length < 3) achados.local = 'Informe o endereço da reunião.'
    setErros(achados)
    if (Object.keys(achados).length) return
    // as pessoas guardam a célula pelo nome: se ele mudou, o cadastro delas acompanha
    if (existente && existente.nome !== nome) renomearGrupo(existente.nome, nome)
    const opcional = (s?: string) => s?.trim() || undefined
    const salvo = salvar({
      ...f,
      nome,
      local: f.local.trim(),
      descricao: f.descricao.trim(),
      bairro: opcional(f.bairro),
      anfitriao: opcional(f.anfitriao),
      colider: opcional(f.colider),
      id: idDoGrupo,
    })
    rascunho.descartar()
    avisar(existente ? 'Célula atualizada' : 'Célula criada')
    navegar(`/painel/grupos/${salvo}`)
  }

  return (
    <PaginaDeCadastro
      voltar={existente ? `/painel/grupos/${existente.id}` : '/painel/grupos'}
      rotuloVoltar={existente ? existente.nome : 'Células'}
      titulo={existente ? 'Editar célula' : 'Nova célula'}
      guardadoEm={rascunho.guardadoEm}
      aoDescartar={() => {
        rascunho.descartar()
        setErros({})
      }}
      aoSalvar={enviar}
      rotuloSalvar={existente ? 'Salvar alterações' : 'Criar célula'}
      erros={Object.values(erros)}
    >
      <Secao titulo="A célula">
        <Campo rotulo="Nome" id={`${id}-nome`} erro={erros.nome}>
          <input id={`${id}-nome`} value={f.nome} onChange={(e) => rascunho.mudar({ nome: e.target.value })} className="campo" aria-invalid={!!erros.nome} />
        </Campo>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo rotulo="Para quem é" id={`${id}-publico`}>
            <select id={`${id}-publico`} value={f.publico ?? ''} onChange={(e) => rascunho.mudar({ publico: e.target.value })} className="campo">
              {PUBLICOS.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </Campo>
          <div className="grid content-end">
            <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-campo border border-linha px-4">
              <input type="checkbox" checked={f.aberta !== false} onChange={(e) => rascunho.mudar({ aberta: e.target.checked })} className="size-5 accent-primaria" />
              Recebe gente nova agora
            </label>
          </div>
        </div>
        <Campo rotulo="Sobre a célula" id={`${id}-descricao`}>
          <textarea id={`${id}-descricao`} rows={3} value={f.descricao} onChange={(e) => rascunho.mudar({ descricao: e.target.value })} className="campo resize-y py-3 leading-relaxed" />
        </Campo>
        <CampoDeImagem rotulo="Foto de capa" ajuda="Aparece na lista de células do painel e do portal." valor={f.foto} aoMudar={(foto) => rascunho.mudar({ foto })} proporcao="16/7" opcional />
        <div className="grid gap-2">
          <p className="text-sm font-medium">
            Ponto no mapa <span className="font-normal text-suave">(opcional)</span>
          </p>
          <p className="text-sm text-suave">Clique no bairro onde a célula se reúne. Marque um ponto perto, não a porta da casa: ele aparece no site para quem procura a célula mais perto.</p>
          <div className="h-72">
            <Suspense fallback={<div className="esqueleto h-full rounded-cartao" aria-hidden="true" />}>
              <Mapa
                rotulo="Mapa para marcar o ponto da célula"
                marcadores={f.ponto ? [{ id: 'esta', nome: f.nome || 'Esta célula', ponto: f.ponto }] : []}
                selecionada="esta"
                aoMarcar={(ponto) => rascunho.mudar({ ponto })}
              />
            </Suspense>
          </div>
          {f.ponto && (
            <button type="button" onClick={() => rascunho.mudar({ ponto: undefined })} className="justify-self-start text-sm font-medium text-primaria underline decoration-linha underline-offset-4">
              Tirar o ponto do mapa
            </button>
          )}
        </div>
      </Secao>
      <Secao titulo="Liderança">
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo rotulo="Líder" id={`${id}-lider`} erro={erros.lider}>
            <select id={`${id}-lider`} value={f.lider} onChange={(e) => rascunho.mudar({ lider: e.target.value })} className="campo" aria-invalid={!!erros.lider}>
              <option value="">Escolha uma pessoa</option>
              {lideres.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                </option>
              ))}
            </select>
          </Campo>
          <Campo rotulo="Colíder (opcional)" id={`${id}-colider`} erro={erros.colider}>
            <select id={`${id}-colider`} value={f.colider ?? ''} onChange={(e) => rascunho.mudar({ colider: e.target.value })} className="campo" aria-invalid={!!erros.colider}>
              <option value="">Ninguém</option>
              {todos.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                </option>
              ))}
            </select>
          </Campo>
        </div>
      </Secao>
      <Secao titulo="Quando e onde">
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo rotulo="Dia da semana" id={`${id}-dia`}>
            <select id={`${id}-dia`} value={f.dia} onChange={(e) => rascunho.mudar({ dia: Number(e.target.value) })} className="campo">
              {DIAS.map((d, i) => (
                <option key={d} value={i}>
                  {d}
                </option>
              ))}
            </select>
          </Campo>
          <Campo rotulo="Hora" id={`${id}-hora`}>
            <input id={`${id}-hora`} type="time" value={f.hora} onChange={(e) => rascunho.mudar({ hora: e.target.value })} className="campo num" />
          </Campo>
        </div>
        <Campo rotulo="Endereço da reunião" id={`${id}-local`} erro={erros.local}>
          <input id={`${id}-local`} value={f.local} onChange={(e) => rascunho.mudar({ local: e.target.value })} placeholder="Rua, número e complemento" className="campo" aria-invalid={!!erros.local} />
        </Campo>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo rotulo="Bairro" id={`${id}-bairro`}>
            <input id={`${id}-bairro`} value={f.bairro ?? ''} onChange={(e) => rascunho.mudar({ bairro: e.target.value })} className="campo" />
          </Campo>
          <Campo rotulo="Quem recebe (casa ou local)" id={`${id}-anfitriao`}>
            <input id={`${id}-anfitriao`} value={f.anfitriao ?? ''} onChange={(e) => rascunho.mudar({ anfitriao: e.target.value })} placeholder="Família Prates" className="campo" />
          </Campo>
        </div>
      </Secao>
    </PaginaDeCadastro>
  )
}
