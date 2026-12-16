import { ArrowRight, CalendarCheck, PencilSimple, Phone, Plus, WarningCircle } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useToque } from '../componentes/Toque'
import { Avatar, Campo, Dialogo, Etiqueta } from '../componentes/ui'
import { useAgendaDeVisitas, useGrupos, useMembros, useVisitantes } from '../lib/dados'
import { chaveDoDia, diasEntre, formatar } from '../lib/datas'
import { useRascunho, useTemRascunho } from '../lib/rascunho'
import { alerta, COMO_CONHECEU, ETAPAS, indiceDe, nomeDaEtapa, proximaEtapa, type EtapaId, type Visitante } from '../lib/visitantes'
import { AvisoDeRascunho, PaginaDeCadastro, Secao, TopoDeDetalhe } from './cadastro'

const quando = (iso: string) => new Date(iso.length === 10 ? `${iso}T12:00` : iso)
const haQuanto = (iso: string) => {
  const n = diasEntre(quando(iso), new Date())
  return n === 0 ? 'hoje' : n === 1 ? 'ontem' : `há ${n} dias`
}

/** Seis traços, um por etapa, preenchidos até onde a pessoa chegou. */
function Trilha({ etapa }: { etapa: EtapaId }) {
  const i = indiceDe(etapa)
  return (
    <span className="flex gap-1" role="img" aria-label={`Etapa ${i + 1} de ${ETAPAS.length}: ${nomeDaEtapa(etapa)}`}>
      {ETAPAS.map((e, n) => (
        <span key={e.id} className={`h-1.5 flex-1 rounded-full ${n <= i ? 'bg-primaria' : 'bg-superficie-2'}`} />
      ))}
    </span>
  )
}

export function Visitantes() {
  const { visitantes, salvar } = useVisitantes()
  const { porId } = useMembros()
  const [visitas, setVisitas] = useAgendaDeVisitas()
  const [filtro, setFiltro] = useState<EtapaId | 'todos'>('todos')
  const rascunho = useTemRascunho('visitante:novo')
  const avisar = useToque()

  const ativos = visitantes.filter((v) => !v.encerrado)
  const emAcompanhamento = ativos.filter((v) => v.etapa !== 'membro')
  const atencao = emAcompanhamento.map((v) => ({ v, motivo: alerta(v) })).filter((x) => x.motivo)
  const lista = (filtro === 'todos' ? emAcompanhamento : ativos.filter((v) => v.etapa === filtro)).sort((a, b) => b.historico.at(-1)!.em.localeCompare(a.historico.at(-1)!.em))
  const encerrados = visitantes.filter((v) => v.encerrado)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">Visitantes</h1>
          <p className="mt-1 max-w-2xl text-suave">Cada pessoa que visita a igreja tem alguém que acompanha, da primeira visita até ser recebida como membro.</p>
        </div>
        <Link to="/painel/visitantes/novo" className="botao botao-cheio">
          <Plus size={18} weight="bold" /> Registrar visitante
        </Link>
      </header>

      <AvisoDeRascunho em={rascunho} texto="Você começou a registrar um visitante e não salvou" para="/painel/visitantes/novo" />

      {visitas.length > 0 && (
        <section aria-labelledby="t-vem" className="cartao p-5 md:p-6">
          <h2 id="t-vem" className="flex items-center gap-2 text-lg font-semibold">
            <CalendarCheck size={22} className="text-primaria" /> Avisaram pelo site que vêm
          </h2>
          <ul className="mt-3 divide-y divide-linha">
            {visitas.map((vis, i) => (
              <li key={`${vis.nome}-${i}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span>
                  <span className="block font-medium">{vis.nome}</span>
                  <span className="num text-sm text-suave">
                    {vis.culto} · {vis.pessoas === 1 ? '1 pessoa' : `${vis.pessoas} pessoas`}
                  </span>
                </span>
                <button
                  type="button"
                  className="botao botao-contorno min-h-10 text-sm"
                  onClick={() => {
                    salvar({ nome: vis.nome, telefone: '', primeiraVisita: chaveDoDia(new Date()), comoConheceu: 'Site da igreja', observacoes: `Avisou pelo site que viria ao culto de ${vis.culto.split(' · ')[0].toLowerCase()}.` })
                    setVisitas((l) => l.filter((_, n) => n !== i))
                    avisar(`${vis.nome.split(' ')[0]} entrou no acompanhamento`)
                  }}
                >
                  Chegou ao culto
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {atencao.length > 0 && (
        <section aria-labelledby="t-atencao" className="rounded-cartao bg-alerta-fundo p-5 md:p-6">
          <h2 id="t-atencao" className="flex items-center gap-2 text-lg font-semibold text-alerta">
            <WarningCircle size={22} weight="fill" /> Precisam de alguém agora
          </h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {atencao.map(({ v, motivo }) => (
              <li key={v.id}>
                <Link to={`/painel/visitantes/${v.id}`} className="flex items-center gap-3 rounded-campo bg-superficie p-3 hover:bg-superficie-2">
                  <Avatar nome={v.nome} />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{v.nome}</span>
                    <span className="num block text-sm text-suave">
                      {motivo} · {nomeDaEtapa(v.etapa)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="t-etapas">
        <h2 id="t-etapas" className="sr-only">
          Etapas
        </h2>
        <div role="group" aria-label="Filtrar por etapa" className="sem-barra -mx-5 flex gap-2 overflow-x-auto px-5 md:-mx-10 md:px-10 xl:mx-0 xl:grid xl:grid-cols-7 xl:px-0">
          {[{ id: 'todos' as const, nome: 'Em acompanhamento', total: emAcompanhamento.length }, ...ETAPAS.map((e) => ({ id: e.id, nome: e.nome, total: ativos.filter((v) => v.etapa === e.id).length }))].map((e) => (
            <button
              key={e.id}
              type="button"
              aria-pressed={filtro === e.id}
              onClick={() => setFiltro(e.id)}
              className={`min-w-36 shrink-0 rounded-campo border px-4 py-3 text-left transition-colors duration-150 xl:min-w-0 ${filtro === e.id ? 'border-primaria bg-tom' : 'border-linha bg-superficie hover:bg-superficie-2'}`}
            >
              <span className="num block text-2xl font-semibold">{e.total}</span>
              <span className="block text-sm leading-tight text-suave">{e.nome}</span>
            </button>
          ))}
        </div>

        {lista.length === 0 ? (
          <p className="mt-6 rounded-cartao border border-dashed border-linha p-8 text-center text-suave">Ninguém nesta etapa agora.</p>
        ) : (
          <ul className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
            {lista.map((v) => {
              const resp = v.responsavel ? porId(v.responsavel) : undefined
              const motivo = alerta(v)
              const nota = v.notas.at(-1)
              return (
                <li key={v.id} className="cartao grid gap-4 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                    <div className="min-w-0">
                      <Link to={`/painel/visitantes/${v.id}`} className="block truncate text-lg font-semibold hover:underline">
                        {v.nome}
                      </Link>
                      <p className="num text-sm text-suave">
                        1ª visita {haQuanto(v.primeiraVisita)} · {v.comoConheceu}
                      </p>
                    </div>
                    {motivo ? <Etiqueta tom="alerta">{motivo}</Etiqueta> : <Etiqueta tom="primaria">{nomeDaEtapa(v.etapa)}</Etiqueta>}
                  </div>
                  <Trilha etapa={v.etapa} />
                  {nota && <p className="line-clamp-2 text-sm leading-relaxed text-suave">“{nota.texto}”</p>}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-linha pt-4">
                    <span className="flex items-center gap-2 text-sm">
                      {resp ? (
                        <>
                          <Avatar nome={resp.nome} tamanho={28} /> {resp.nome}
                        </>
                      ) : (
                        <span className="text-suave">Sem responsável</span>
                      )}
                    </span>
                    <ProximoPasso v={v} compacto />
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {encerrados.length > 0 && (
        <details className="group">
          <summary className="cursor-pointer text-sm font-medium text-suave hover:text-tinta">Acompanhamentos encerrados ({encerrados.length})</summary>
          <ul className="mt-3 grid gap-2">
            {encerrados.map((v) => (
              <li key={v.id}>
                <Link to={`/painel/visitantes/${v.id}`} className="flex flex-wrap items-center justify-between gap-2 rounded-campo bg-superficie-2 px-4 py-3 text-sm hover:bg-tom">
                  <span className="font-medium">{v.nome}</span>
                  <span className="text-suave">{v.encerrado!.motivo}</span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}

/** O botão da próxima etapa. Algumas etapas pedem um dado antes de avançar. */
function ProximoPasso({ v, compacto }: { v: Visitante; compacto?: boolean }) {
  const { avancar, voltar, anotar, acompanhar, ligarAoCadastro } = useVisitantes()
  const { membros, porId, salvar: salvarMembro } = useMembros()
  const { grupos } = useGrupos()
  const avisar = useToque()
  const [aberto, setAberto] = useState(false)
  const [texto, setTexto] = useState('')
  const [escolha, setEscolha] = useState('')
  const [erro, setErro] = useState('')
  const id = useId()
  const etapa = ETAPAS[indiceDe(v.etapa)]
  const proxima = proximaEtapa(v.etapa)
  if (!proxima || v.encerrado) return null

  const equipe = membros.filter((m) => m.lider || m.ministerios.includes('Recepção') || m.ministerios.includes('Pequenos grupos')).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  const anterior = v.etapa
  /** desfazer só volta a etapa; quando o cadastro da pessoa mudou junto, não oferecemos */
  const feito = (msg: string, desfazivel = true) => {
    setAberto(false)
    setTexto('')
    setErro('')
    avisar(msg, desfazivel ? () => voltar(v.id, anterior) : undefined)
  }

  /** garante que a pessoa está no cadastro da igreja e aplica a mudança */
  const noCadastro = (mudanca: { grupo?: string; situacao?: 'Visitante' | 'Membro' }) => {
    const atual = v.membro ? porId(v.membro) : undefined
    if (atual) salvarMembro({ ...atual, ...mudanca })
    else {
      const novo = salvarMembro({ nome: v.nome, situacao: 'Visitante', desde: new Date().getFullYear(), grupo: '', ministerios: [], telefone: v.telefone, aniversario: '', ...mudanca })
      ligarAoCadastro(v.id, novo)
    }
  }

  const simples = v.etapa === 'contato' || v.etapa === 'grupo'
  const rotulo = etapa.acao

  return (
    <>
      <button
        type="button"
        className={`botao ${compacto ? 'botao-contorno min-h-10 text-sm' : 'botao-cheio'}`}
        onClick={() => {
          if (v.etapa === 'contato') {
            avancar(v.id)
            feito(`${v.nome.split(' ')[0]} voltou à igreja`)
          } else if (v.etapa === 'grupo') {
            avancar(v.id)
            feito(`${v.nome.split(' ')[0]} inscrito na classe de novos membros`)
          } else {
            setEscolha(v.etapa === 'visitou' ? (v.responsavel ?? '') : '')
            setAberto(true)
          }
        }}
      >
        {rotulo} {simples && <ArrowRight size={16} weight="bold" />}
      </button>

      <Dialogo aberto={aberto} aoFechar={() => setAberto(false)} titulo={`${rotulo}: ${v.nome.split(' ')[0]}`}>
        <form
          noValidate
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (v.etapa === 'visitou') {
              if (!escolha) return setErro('Escolha quem vai acompanhar.')
              if (texto.trim().length < 5) return setErro('Conte em poucas palavras como foi o contato.')
              acompanhar(v.id, escolha)
              anotar(v.id, texto.trim())
              avancar(v.id)
              feito('Contato registrado')
            } else if (v.etapa === 'voltou') {
              if (!escolha) return setErro('Escolha o pequeno grupo.')
              noCadastro({ grupo: escolha })
              avancar(v.id)
              feito(`${v.nome.split(' ')[0]} agora está no grupo ${escolha}`, false)
            } else if (v.etapa === 'classe') {
              noCadastro({ situacao: 'Membro' })
              avancar(v.id)
              feito(`${v.nome.split(' ')[0]} agora é membro da igreja`, false)
            }
          }}
        >
          {v.etapa === 'visitou' && (
            <>
              <Campo rotulo="Quem vai acompanhar" id={`${id}-resp`}>
                <select id={`${id}-resp`} data-foco-inicial value={escolha} onChange={(e) => setEscolha(e.target.value)} className="campo">
                  <option value="">Escolha uma pessoa</option>
                  {equipe.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nome}
                    </option>
                  ))}
                </select>
              </Campo>
              <Campo rotulo="Como foi o contato" id={`${id}-texto`}>
                <textarea id={`${id}-texto`} rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Liguei na segunda; gostou do culto e quer conhecer um grupo." className="campo resize-y py-3 leading-relaxed" />
              </Campo>
            </>
          )}
          {v.etapa === 'voltou' && (
            <Campo rotulo="Pequeno grupo" id={`${id}-grupo`}>
              <select id={`${id}-grupo`} data-foco-inicial value={escolha} onChange={(e) => setEscolha(e.target.value)} className="campo">
                <option value="">Escolha um grupo</option>
                {grupos.map((g) => (
                  <option key={g.id} value={g.nome}>
                    {g.nome} · {g.local.split(',')[0]}
                  </option>
                ))}
              </select>
              <p className="text-sm text-suave">A pessoa entra no cadastro da igreja e aparece na chamada do grupo.</p>
            </Campo>
          )}
          {v.etapa === 'classe' && <p className="leading-relaxed text-suave">{v.nome} concluiu a classe de novos membros. O cadastro passa a ser de membro e o acompanhamento termina.</p>}
          {erro && (
            <p role="alert" className="text-sm font-medium text-erro">
              {erro}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" className="botao botao-quieto" onClick={() => setAberto(false)}>
              Cancelar
            </button>
            <button type="submit" className="botao botao-cheio">
              Confirmar
            </button>
          </div>
        </form>
      </Dialogo>
    </>
  )
}

export function VisitanteDetalhe() {
  const { id } = useParams()
  const { porId, anotar, acompanhar, encerrar, retomar } = useVisitantes()
  const { membros, porId: membro } = useMembros()
  const avisar = useToque()
  const [nota, setNota] = useState('')
  const [encerrando, setEncerrando] = useState(false)
  const [motivo, setMotivo] = useState('')
  const campo = useId()
  const v = porId(id)
  if (!v) return <Navigate to="/painel/visitantes" replace />

  const cadastro = v.membro ? membro(v.membro) : undefined
  const motivoDeAlerta = alerta(v)
  const linha = [...v.historico.map((h) => ({ em: h.em, tipo: 'etapa' as const, texto: nomeDaEtapa(h.etapa) })), ...v.notas.map((n) => ({ em: n.em, tipo: 'nota' as const, texto: n.texto }))].sort((a, b) => b.em.localeCompare(a.em))
  const equipe = membros.filter((m) => m.lider || m.ministerios.includes('Recepção') || m.ministerios.includes('Pequenos grupos') || m.id === v.responsavel).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <TopoDeDetalhe voltar="/painel/visitantes" rotuloVoltar="Visitantes">
        <Link to={`/painel/visitantes/${v.id}/editar`} className="botao botao-contorno">
          <PencilSimple size={18} /> Editar
        </Link>
      </TopoDeDetalhe>

      <header className="grid gap-6">
        <div className="flex flex-wrap items-center gap-5">
          <Avatar nome={v.nome} tamanho={72} />
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-semibold md:text-4xl">{v.nome}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-lg text-suave">
              {v.telefone ? (
                <a href={`tel:${v.telefone.replace(/\D/g, '')}`} className="num flex items-center gap-1.5 text-primaria">
                  <Phone size={18} /> {v.telefone}
                </a>
              ) : (
                <span>sem telefone</span>
              )}
              <span>{nomeDaEtapa(v.etapa)}</span>
            </p>
          </div>
          {!v.encerrado && <ProximoPasso v={v} />}
        </div>
        {v.encerrado ? (
          <p className="flex flex-wrap items-center justify-between gap-3 rounded-cartao bg-superficie-2 p-4">
            <span>
              Acompanhamento encerrado em {formatar.dataCompleta(quando(v.encerrado.em))}: {v.encerrado.motivo}
            </span>
            <button type="button" className="botao botao-contorno min-h-10 text-sm" onClick={() => retomar(v.id)}>
              Retomar
            </button>
          </p>
        ) : (
          motivoDeAlerta && <Etiqueta tom="alerta">{motivoDeAlerta}</Etiqueta>
        )}
        <Trilha etapa={v.etapa} />
        <dl className="grid gap-6 border-y border-linha py-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-sm text-suave">Primeira visita</dt>
            <dd className="num font-semibold">
              {formatar.dataCompleta(quando(v.primeiraVisita))}, {haQuanto(v.primeiraVisita)}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-suave">Como conheceu</dt>
            <dd className="font-semibold">
              {v.comoConheceu}
              {v.convidadoPor && <span className="block font-normal text-suave">por {v.convidadoPor}</span>}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-suave">
              <label htmlFor={`${campo}-resp`}>Quem acompanha</label>
            </dt>
            <dd>
              <select
                id={`${campo}-resp`}
                value={v.responsavel ?? ''}
                onChange={(e) => {
                  acompanhar(v.id, e.target.value)
                  avisar(`${membro(e.target.value)?.nome.split(' ')[0]} acompanha ${v.nome.split(' ')[0]}`)
                }}
                className="campo mt-1 min-h-10"
              >
                <option value="" disabled>
                  Ninguém ainda
                </option>
                {equipe.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome}
                  </option>
                ))}
              </select>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-suave">Cadastro da igreja</dt>
            <dd className="font-semibold">
              {cadastro ? (
                <Link to={`/painel/membros/${cadastro.id}`} className="text-primaria hover:underline">
                  {cadastro.situacao}
                  {cadastro.grupo && `, grupo ${cadastro.grupo}`}
                </Link>
              ) : (
                <span className="font-normal text-suave">Entra quando for para um grupo</span>
              )}
            </dd>
          </div>
        </dl>
        {v.observacoes && <p className="max-w-3xl leading-relaxed">{v.observacoes}</p>}
      </header>

      <section aria-labelledby="t-hist" className="max-w-3xl">
        <h2 id="t-hist" className="text-xl font-semibold">
          Histórico
        </h2>
        <form
          className="mt-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (!nota.trim()) return
            anotar(v.id, nota.trim())
            setNota('')
            avisar('Anotação guardada')
          }}
        >
          <label htmlFor={`${campo}-nota`} className="sr-only">
            Nova anotação
          </label>
          <input id={`${campo}-nota`} value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Ligação, visita, mensagem, conversa depois do culto" className="campo flex-1" />
          <button type="submit" className="botao botao-contorno">
            Anotar
          </button>
        </form>
        <ol className="mt-6 grid gap-0 border-l border-linha pl-6">
          {linha.map((l, i) => (
            <li key={`${l.em}-${i}`} className="relative pb-6 last:pb-0">
              <span className={`absolute top-1.5 -left-6 size-3 -translate-x-1/2 rounded-full ring-4 ring-fundo ${l.tipo === 'etapa' ? 'bg-primaria' : 'bg-suave'}`} aria-hidden="true" />
              <p className="num text-sm text-suave">{formatar.dataCompleta(quando(l.em))}</p>
              <p className={l.tipo === 'etapa' ? 'font-semibold' : 'leading-relaxed'}>{l.tipo === 'etapa' ? `Etapa: ${l.texto}` : l.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      {!v.encerrado && v.etapa !== 'membro' && (
        <div className="border-t border-linha pt-6">
          <button type="button" className="botao botao-quieto text-suave" onClick={() => setEncerrando(true)}>
            Encerrar acompanhamento
          </button>
        </div>
      )}

      <Dialogo aberto={encerrando} aoFechar={() => setEncerrando(false)} titulo="Encerrar acompanhamento">
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!motivo.trim()) return
            encerrar(v.id, motivo.trim())
            setEncerrando(false)
            avisar('Acompanhamento encerrado', () => retomar(v.id))
          }}
        >
          <Campo rotulo="Motivo" id={`${campo}-motivo`}>
            <input id={`${campo}-motivo`} value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Mudou de cidade; já frequenta outra igreja" className="campo" />
          </Campo>
          <div className="flex justify-end gap-2">
            <button type="button" className="botao botao-quieto" onClick={() => setEncerrando(false)}>
              Cancelar
            </button>
            <button type="submit" className="botao botao-cheio" disabled={!motivo.trim()}>
              Encerrar
            </button>
          </div>
        </form>
      </Dialogo>
    </div>
  )
}

type Ficha = Omit<Visitante, 'id' | 'etapa' | 'historico' | 'notas'>

export function VisitanteForm() {
  const { id: idDoVisitante } = useParams()
  const { porId, salvar } = useVisitantes()
  const existente = porId(idDoVisitante)
  const rascunho = useRascunho<Ficha>(
    `visitante:${idDoVisitante ?? 'novo'}`,
    existente ?? { nome: '', telefone: '', primeiraVisita: chaveDoDia(new Date()), comoConheceu: 'Convite de alguém', convidadoPor: '', observacoes: '' },
  )
  const [erros, setErros] = useState<Record<string, string>>({})
  const navegar = useNavigate()
  const avisar = useToque()
  const id = useId()
  const f = rascunho.valor

  if (idDoVisitante && !existente) return <Navigate to="/painel/visitantes" replace />

  const enviar = () => {
    const achados: Record<string, string> = {}
    if (f.nome.trim().length < 3) achados.nome = 'Escreva o nome de quem visitou.'
    const digitos = f.telefone.replace(/\D/g, '')
    if (digitos && (digitos.length < 10 || digitos.length > 11)) achados.telefone = 'Escreva o telefone com DDD, como (11) 98765-4321.'
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.primeiraVisita) || new Date(`${f.primeiraVisita}T12:00`) > new Date()) achados.primeiraVisita = 'Informe a data da primeira visita (hoje ou antes).'
    setErros(achados)
    if (Object.keys(achados).length) return
    const salvo = salvar({ ...existente, ...f, id: idDoVisitante, nome: f.nome.trim(), telefone: f.telefone.trim(), convidadoPor: f.convidadoPor?.trim() || undefined, observacoes: f.observacoes?.trim() || undefined })
    rascunho.descartar()
    avisar(existente ? 'Dados atualizados' : 'Visitante registrado')
    navegar(`/painel/visitantes/${salvo}`)
  }

  return (
    <PaginaDeCadastro
      voltar={existente ? `/painel/visitantes/${existente.id}` : '/painel/visitantes'}
      rotuloVoltar={existente ? existente.nome : 'Visitantes'}
      titulo={existente ? 'Editar visitante' : 'Registrar visitante'}
      guardadoEm={rascunho.guardadoEm}
      aoDescartar={() => {
        rascunho.descartar()
        setErros({})
      }}
      aoSalvar={enviar}
      rotuloSalvar={existente ? 'Salvar alterações' : 'Registrar'}
      erros={Object.values(erros)}
    >
      <Secao titulo="Quem visitou">
        <Campo rotulo="Nome" id={`${id}-nome`} erro={erros.nome}>
          <input id={`${id}-nome`} value={f.nome} onChange={(e) => rascunho.mudar({ nome: e.target.value })} className="campo" aria-invalid={!!erros.nome} />
        </Campo>
        <Campo rotulo="Telefone com DDD (opcional)" id={`${id}-tel`} erro={erros.telefone}>
          <input id={`${id}-tel`} type="tel" value={f.telefone} onChange={(e) => rascunho.mudar({ telefone: e.target.value })} className="campo num" aria-invalid={!!erros.telefone} />
        </Campo>
      </Secao>
      <Secao titulo="A visita">
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo rotulo="Data da primeira visita" id={`${id}-data`} erro={erros.primeiraVisita}>
            <input id={`${id}-data`} type="date" value={f.primeiraVisita} onChange={(e) => rascunho.mudar({ primeiraVisita: e.target.value })} className="campo num" aria-invalid={!!erros.primeiraVisita} />
          </Campo>
          <Campo rotulo="Como conheceu a igreja" id={`${id}-como`}>
            <select id={`${id}-como`} value={f.comoConheceu} onChange={(e) => rascunho.mudar({ comoConheceu: e.target.value })} className="campo">
              {COMO_CONHECEU.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Campo>
        </div>
        <Campo rotulo="Quem convidou ou veio junto (opcional)" id={`${id}-conv`}>
          <input id={`${id}-conv`} value={f.convidadoPor ?? ''} onChange={(e) => rascunho.mudar({ convidadoPor: e.target.value })} className="campo" />
        </Campo>
        <Campo rotulo="O que a equipe precisa saber" id={`${id}-obs`}>
          <textarea id={`${id}-obs`} rows={3} value={f.observacoes ?? ''} onChange={(e) => rascunho.mudar({ observacoes: e.target.value })} className="campo resize-y py-3 leading-relaxed" />
        </Campo>
      </Secao>
    </PaginaDeCadastro>
  )
}
