import { MapPin, PencilSimple, Plus, WarningCircle } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Chamada } from '../componentes/chamada'
import { useToque } from '../componentes/Toque'
import { Avatar, Campo, Etiqueta } from '../componentes/ui'
import { useGrupos, useMembros } from '../lib/dados'
import { formatar } from '../lib/datas'
import { chaveDaChamada, DIAS, resumoDoGrupo, type PequenoGrupo } from '../lib/grupos'
import { useRascunho, useTemRascunho } from '../lib/rascunho'
import { AvisoDeRascunho, PaginaDeCadastro, Secao, TopoDeDetalhe } from './cadastro'

const dataDe = (dia: string) => new Date(`${dia}T12:00`)

export function Grupos() {
  const { grupos, chamadas } = useGrupos()
  const { membros, porId } = useMembros()
  const rascunho = useTemRascunho('grupo:novo')
  const resumos = grupos.map((g) => ({ grupo: g, ...resumoDoGrupo(g, membros, chamadas) }))
  const sumidos = resumos.flatMap((r) => r.sumidos.map((s) => ({ ...s, grupo: r.grupo })))
  const semGrupo = membros.filter((m) => m.situacao !== 'Visitante' && !grupos.some((g) => g.nome === m.grupo))

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">Pequenos grupos</h1>
          <p className="mt-1 max-w-xl text-suave">Os líderes fazem a chamada pelo portal, na hora da reunião. Aqui a liderança vê a frequência e quem precisa de uma visita.</p>
        </div>
        <Link to="/painel/grupos/novo" className="botao botao-cheio">
          <Plus size={18} weight="bold" /> Novo grupo
        </Link>
      </header>

      <AvisoDeRascunho em={rascunho} texto="Você começou um grupo e não salvou" para="/painel/grupos/novo" />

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

      <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
        {resumos.map(({ grupo: g, pessoas, media, pendente }) => {
          const lider = porId(g.lider)
          return (
            <li key={g.id}>
              <Link to={`/painel/grupos/${g.id}`} className="cartao grid h-full gap-4 p-5 transition-colors duration-150 hover:bg-superficie-2 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                  <div className="min-w-0">
                    <h2 className="truncate text-xl font-semibold">{g.nome}</h2>
                    <p className="num text-suave">
                      {DIAS[g.dia]}, {g.hora.replace(':00', 'h').replace(':', 'h')}
                    </p>
                  </div>
                  {pendente ? <Etiqueta tom="alerta">Chamada de {formatar.dataCurta(dataDe(pendente))} pendente</Etiqueta> : <Etiqueta tom="ok">Chamada em dia</Etiqueta>}
                </div>
                <p className="flex items-start gap-2 text-sm text-suave">
                  <MapPin size={18} className="mt-0.5 shrink-0" /> {g.local}
                </p>
                <div className="mt-auto flex items-end justify-between gap-4 border-t border-linha pt-4">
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
              </Link>
            </li>
          )
        })}
      </ul>

      {semGrupo.length > 0 && (
        <p className="text-sm text-suave">
          {semGrupo.length === 1 ? 'Uma pessoa' : `${semGrupo.length} pessoas`} do cadastro ainda sem grupo: {semGrupo.map((m) => m.nome.split(' ')[0]).join(', ')}.
        </p>
      )}
    </div>
  )
}

export function GrupoDetalhe() {
  const { id } = useParams()
  const { porId, chamadas } = useGrupos()
  const { membros, porId: membro } = useMembros()
  const g = porId(id)
  if (!g) return <Navigate to="/painel/grupos" replace />

  const { pessoas, datas, linhas, media, sumidos } = resumoDoGrupo(g, membros, chamadas)
  const lider = membro(g.lider)
  const presencaDe = (pid: string) => datas.filter((d) => chamadas[chaveDaChamada(g.id, d)]?.presentes.includes(pid)).length
  const feitas = linhas.filter((l) => l.feita).length

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <TopoDeDetalhe voltar="/painel/grupos" rotuloVoltar="Pequenos grupos">
        <Link to={`/painel/grupos/${g.id}/editar`} className="botao botao-contorno">
          <PencilSimple size={18} /> Editar
        </Link>
      </TopoDeDetalhe>

      <header>
        <h1 className="text-3xl font-semibold md:text-4xl">{g.nome}</h1>
        <p className="num mt-1 text-lg text-suave">
          {DIAS[g.dia]}, às {g.hora} · {g.local}
        </p>
        {g.descricao && <p className="mt-3 max-w-2xl leading-relaxed">{g.descricao}</p>}
        <div className="mt-6 grid gap-6 border-y border-linha py-6 sm:grid-cols-3">
          <div>
            <p className="text-sm text-suave">Líder</p>
            <p className="text-xl font-semibold">{lider ? <Link to={`/painel/membros/${lider.id}`} className="hover:underline">{lider.nome}</Link> : 'sem líder'}</p>
          </div>
          <div>
            <p className="text-sm text-suave">Presença média</p>
            <p className="num text-xl font-semibold">{media === null ? 'sem dados' : `${media}% em ${feitas} reuniões`}</p>
          </div>
          <div>
            <p className="text-sm text-suave">Pessoas no grupo</p>
            <p className="num text-xl font-semibold">{pessoas.length}</p>
          </div>
        </div>
      </header>

      <section aria-labelledby="t-chamada">
        <h2 id="t-chamada" className="mb-4 text-xl font-semibold">
          Chamada
        </h2>
        <Chamada grupo={g} pessoas={pessoas} datas={datas} />
      </section>

      <div className="grid gap-10 lg:grid-cols-2">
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
                  <span className="h-3 bg-primaria" style={{ width: `${l.total ? Math.max(4, (l.presentes / l.total) * 100) : 0}%` }} />
                ) : (
                  <span className="text-sm text-alerta">sem chamada</span>
                )}
                <span className="num text-sm">{l.feita ? `${l.presentes} de ${l.total}${l.visitantes ? ` + ${l.visitantes} visit.` : ''}` : ''}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="t-pessoas">
          <h2 id="t-pessoas" className="text-xl font-semibold">
            Pessoas
          </h2>
          <ul className="mt-4 divide-y divide-linha">
            {pessoas.map((p) => {
              const sumido = sumidos.find((s) => s.pessoa.id === p.id)
              return (
                <li key={p.id}>
                  <Link to={`/painel/membros/${p.id}`} className="flex min-h-14 items-center gap-3 py-2 hover:bg-superficie-2">
                    <Avatar nome={p.nome} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{p.nome}</span>
                      {sumido && <span className="block text-sm text-alerta">Faltou às últimas {sumido.faltas} reuniões</span>}
                    </span>
                    <span className="num text-sm text-suave">
                      {presencaDe(p.id)} de {feitas}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
          <p className="mt-3 text-sm text-suave">Para pôr ou tirar alguém do grupo, edite o cadastro da pessoa em Membros.</p>
        </section>
      </div>
    </div>
  )
}

type Ficha = Omit<PequenoGrupo, 'id'>

export function GrupoForm() {
  const { id: idDoGrupo } = useParams()
  const { porId, salvar, grupos } = useGrupos()
  const { membros, renomearGrupo } = useMembros()
  const existente = porId(idDoGrupo)
  const rascunho = useRascunho<Ficha>(`grupo:${idDoGrupo ?? 'novo'}`, existente ?? { nome: '', lider: '', dia: 2, hora: '20:00', local: '', descricao: '' })
  const [erros, setErros] = useState<Record<string, string>>({})
  const navegar = useNavigate()
  const avisar = useToque()
  const id = useId()
  const f = rascunho.valor

  if (idDoGrupo && !existente) return <Navigate to="/painel/grupos" replace />

  const lideres = membros.filter((m) => m.lider || m.id === f.lider).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))

  const enviar = () => {
    const achados: Record<string, string> = {}
    const nome = f.nome.trim()
    if (nome.length < 2) achados.nome = 'Dê um nome ao grupo.'
    else if (grupos.some((g) => g.id !== idDoGrupo && g.nome.toLowerCase() === nome.toLowerCase())) achados.nome = 'Já existe um grupo com esse nome.'
    if (!f.lider) achados.lider = 'Escolha quem lidera o grupo.'
    if (f.local.trim().length < 3) achados.local = 'Informe onde o grupo se reúne.'
    setErros(achados)
    if (Object.keys(achados).length) return
    // as pessoas guardam o grupo pelo nome: se ele mudou, o cadastro delas acompanha
    if (existente && existente.nome !== nome) renomearGrupo(existente.nome, nome)
    const salvo = salvar({ ...f, nome, local: f.local.trim(), descricao: f.descricao.trim(), id: idDoGrupo })
    rascunho.descartar()
    avisar(existente ? 'Grupo atualizado' : 'Grupo criado')
    navegar(`/painel/grupos/${salvo}`)
  }

  return (
    <PaginaDeCadastro
      voltar={existente ? `/painel/grupos/${existente.id}` : '/painel/grupos'}
      rotuloVoltar={existente ? existente.nome : 'Pequenos grupos'}
      titulo={existente ? 'Editar grupo' : 'Novo grupo'}
      guardadoEm={rascunho.guardadoEm}
      aoDescartar={() => {
        rascunho.descartar()
        setErros({})
      }}
      aoSalvar={enviar}
      rotuloSalvar={existente ? 'Salvar alterações' : 'Criar grupo'}
      erros={Object.values(erros)}
    >
      <Secao titulo="O grupo">
        <Campo rotulo="Nome" id={`${id}-nome`} erro={erros.nome}>
          <input id={`${id}-nome`} value={f.nome} onChange={(e) => rascunho.mudar({ nome: e.target.value })} className="campo" aria-invalid={!!erros.nome} />
        </Campo>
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
        <Campo rotulo="Sobre o grupo" id={`${id}-descricao`}>
          <textarea id={`${id}-descricao`} rows={3} value={f.descricao} onChange={(e) => rascunho.mudar({ descricao: e.target.value })} className="campo resize-y py-3 leading-relaxed" />
        </Campo>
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
          <input id={`${id}-local`} value={f.local} onChange={(e) => rascunho.mudar({ local: e.target.value })} className="campo" aria-invalid={!!erros.local} />
        </Campo>
      </Secao>
    </PaginaDeCadastro>
  )
}
