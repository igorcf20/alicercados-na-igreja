import {
  ArrowRight,
  CalendarCheck,
  CalendarPlus,
  ChatCircleText,
  Check,
  Church,
  DownloadSimple,
  EnvelopeSimple,
  Flag,
  House,
  MagnifyingGlass,
  NotePencil,
  PencilSimple,
  Phone,
  Plus,
  Trash,
  WarningCircle,
  WhatsappLogo,
  X,
} from '@phosphor-icons/react'
import { useId, useState, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useToque } from '../componentes/Toque'
import { Avatar, Campo, Dialogo, Etiqueta, Segmentado } from '../componentes/ui'
import type { Membro } from '../data/igreja'
import { idade } from '../lib/criancas'
import { useAgendaDeVisitas, useGrupos, useMembros, useVisitantes } from '../lib/dados'
import { chaveDoDia, diasEntre, formatar } from '../lib/datas'
import { baixarArquivo } from '../lib/formularios'
import { useRascunho, useTemRascunho } from '../lib/rascunho'
import {
  alerta,
  COMO_CONHECEU,
  ESTADOS_CIVIS,
  ETAPAS,
  indiceDe,
  INTERESSES,
  nomeDaEtapa,
  nomeDoContato,
  PARENTESCOS,
  planilhaDeVisitantes,
  presencasDe,
  proximaEtapa,
  resumo,
  situacaoDoContato,
  TIPOS_DE_CONTATO,
  ultimaAtividade,
  type Acompanhante,
  type EtapaId,
  type TipoDeContato,
  type Visitante,
} from '../lib/visitantes'
import { AvisoDeRascunho, PaginaDeCadastro, Secao, TopoDeDetalhe } from './cadastro'

const quando = (iso: string) => new Date(iso.length === 10 ? `${iso}T12:00` : iso)
const haQuanto = (iso: string) => {
  const n = diasEntre(quando(iso), new Date())
  return n === 0 ? 'hoje' : n === 1 ? 'ontem' : `há ${n} dias`
}
const primeiroNome = (nome: string) => nome.split(' ')[0]

/** "Hoje", "Amanhã", "Atrasado 2 dias" ou o dia da semana com a data. */
function rotuloDoDia(dia: string) {
  const d = quando(dia)
  const n = diasEntre(new Date(), d)
  if (n < 0) return `Atrasado ${n === -1 ? '1 dia' : `${-n} dias`}`
  if (n === 0) return 'Hoje'
  if (n === 1) return 'Amanhã'
  return `${formatar.diaSemanaCurto(d)}, ${formatar.dataCurta(d)}`
}

/** Quem pode acompanhar visitantes: líderes, recepção e pequenos grupos. */
const daEquipe = (membros: Membro[], incluir?: string) =>
  membros.filter((m) => m.lider || m.ministerios.includes('Recepção') || m.ministerios.includes('Pequenos grupos') || m.id === incluir).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))

const icones: Record<TipoDeContato, typeof Phone> = { ligacao: Phone, mensagem: ChatCircleText, visita: House, conversa: Church, nota: NotePencil }

const somenteDigitos = (t: string) => t.replace(/\D/g, '')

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

function ProximoContato({ v }: { v: Visitante }) {
  const s = situacaoDoContato(v)
  if (!v.proximoContato || !s) return null
  return (
    <p className={`flex items-start gap-2 text-sm ${s.atrasado ? 'text-alerta' : s.hoje ? 'text-primaria' : 'text-suave'}`}>
      <CalendarCheck size={18} className="mt-0.5 shrink-0" />
      <span className="min-w-0">
        <span className="font-semibold">{rotuloDoDia(v.proximoContato.dia)}:</span> {v.proximoContato.texto}
      </span>
    </p>
  )
}

/** Cartão usado no quadro e na lista do celular. */
function CartaoDeVisitante({ v, responsavel }: { v: Visitante; responsavel?: Membro }) {
  const motivo = alerta(v)
  return (
    <article className="cartao grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 p-4">
      <div className="flex items-start gap-3">
        <Avatar nome={v.nome} tamanho={40} />
        <div className="min-w-0 flex-1">
          <Link to={`/painel/visitantes/${v.id}`} className="block truncate font-semibold hover:text-primaria hover:underline">
            {v.nome}
          </Link>
          <p className="num truncate text-sm text-suave">
            1ª visita {haQuanto(v.primeiraVisita)} · veio {presencasDe(v).length}×
          </p>
        </div>
      </div>
      {motivo && (
        <span>
          <Etiqueta tom="alerta">{motivo}</Etiqueta>
        </span>
      )}
      <ProximoContato v={v} />
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-linha pt-3">
        <span className="flex min-w-0 items-center gap-2 text-sm">
          {responsavel ? (
            <>
              <Avatar nome={responsavel.nome} tamanho={24} /> <span className="truncate">{primeiroNome(responsavel.nome)}</span>
            </>
          ) : (
            <span className="text-suave">Sem responsável</span>
          )}
        </span>
        <ProximoPasso v={v} compacto />
      </div>
    </article>
  )
}

export function Visitantes() {
  const { visitantes, salvar } = useVisitantes()
  const { membros, porId } = useMembros()
  const [visitas, setVisitas] = useAgendaDeVisitas()
  const [vista, setVista] = useState<'quadro' | 'lista'>('quadro')
  const [etapa, setEtapa] = useState<EtapaId | 'todos'>('todos')
  const [busca, setBusca] = useState('')
  const [resp, setResp] = useState('todos')
  const [origem, setOrigem] = useState('todas')
  const rascunho = useTemRascunho('visitante:novo')
  const avisar = useToque()
  const id = useId()

  const ativos = visitantes.filter((v) => !v.encerrado)
  const emAcompanhamento = ativos.filter((v) => v.etapa !== 'membro')
  const atencao = emAcompanhamento.map((v) => ({ v, motivo: alerta(v) })).filter((x) => x.motivo)
  const agenda = emAcompanhamento
    .filter((v) => {
      const s = situacaoDoContato(v)
      return s && !s.atrasado && s.dias <= 7
    })
    .sort((a, b) => a.proximoContato!.dia.localeCompare(b.proximoContato!.dia))
  const numeros = resumo(visitantes)
  const encerrados = visitantes.filter((v) => v.encerrado)
  const equipe = daEquipe(membros).filter((m) => ativos.some((v) => v.responsavel === m.id))

  const termo = busca.trim().toLowerCase()
  const digitos = somenteDigitos(busca)
  const passa = (v: Visitante) =>
    (!termo || v.nome.toLowerCase().includes(termo) || (v.bairro ?? '').toLowerCase().includes(termo) || (digitos.length >= 3 && somenteDigitos(v.telefone).includes(digitos))) &&
    (resp === 'todos' || (resp === 'sem' ? !v.responsavel : v.responsavel === resp)) &&
    (origem === 'todas' || v.comoConheceu === origem)
  const filtrados = ativos.filter(passa).sort((a, b) => ultimaAtividade(b).localeCompare(ultimaAtividade(a)))
  const lista = etapa === 'todos' ? filtrados.filter((v) => v.etapa !== 'membro') : filtrados.filter((v) => v.etapa === etapa)
  const filtrando = termo || resp !== 'todos' || origem !== 'todas'

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">Visitantes</h1>
          <p className="mt-1 max-w-2xl text-suave">Cada pessoa que visita a igreja tem alguém que acompanha, da primeira visita até ser recebida como membro.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="botao botao-contorno" onClick={() => baixarArquivo('visitantes.csv', planilhaDeVisitantes(visitantes, (m) => porId(m)?.nome))}>
            <DownloadSimple size={18} /> Planilha
          </button>
          <Link to="/painel/visitantes/novo" className="botao botao-cheio">
            <Plus size={18} weight="bold" /> Registrar visitante
          </Link>
        </div>
      </header>

      <AvisoDeRascunho em={rascunho} texto="Você começou a registrar um visitante e não salvou" para="/painel/visitantes/novo" />

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-cartao border border-linha bg-linha lg:grid-cols-4">
        {[
          { rotulo: 'Visitaram nos últimos 30 dias', valor: String(numeros.novos30) },
          { rotulo: 'Desses, voltaram à igreja', valor: `${numeros.voltaram30} de ${numeros.novos30}` },
          { rotulo: `Viraram membros em ${new Date().getFullYear()}`, valor: String(numeros.membrosNoAno) },
          { rotulo: 'Contatos marcados para hoje', valor: String(numeros.contatosHoje) },
        ].map((n) => (
          <div key={n.rotulo} className="bg-superficie p-5">
            <dt className="text-sm text-suave">{n.rotulo}</dt>
            <dd className="num mt-1 text-3xl font-semibold">{n.valor}</dd>
          </div>
        ))}
      </dl>

      {(atencao.length > 0 || agenda.length > 0) && (
        <div className="grid gap-5 lg:grid-cols-2">
          {atencao.length > 0 && (
            <section aria-labelledby="t-atencao" className="rounded-cartao bg-alerta-fundo p-5 md:p-6">
              <h2 id="t-atencao" className="flex items-center gap-2 text-lg font-semibold text-alerta">
                <WarningCircle size={22} weight="fill" /> Precisam de alguém agora
              </h2>
              <ul className="mt-3 grid gap-2">
                {atencao.map(({ v, motivo }) => (
                  <li key={v.id}>
                    <Link to={`/painel/visitantes/${v.id}`} className="flex items-center gap-3 rounded-campo bg-superficie p-3 hover:bg-superficie-2">
                      <Avatar nome={v.nome} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{v.nome}</span>
                        <span className="num block text-sm text-suave">
                          {motivo} · {nomeDaEtapa(v.etapa)}
                        </span>
                      </span>
                      <ArrowRight size={18} className="shrink-0 text-suave" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {agenda.length > 0 && (
            <section aria-labelledby="t-agenda" className="cartao p-5 md:p-6">
              <h2 id="t-agenda" className="flex items-center gap-2 text-lg font-semibold">
                <CalendarCheck size={22} className="text-primaria" /> Contatos dos próximos dias
              </h2>
              <ul className="mt-3 divide-y divide-linha">
                {agenda.map((v) => {
                  const r = v.responsavel ? porId(v.responsavel) : undefined
                  return (
                    <li key={v.id}>
                      <Link to={`/painel/visitantes/${v.id}`} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-3 py-3 hover:text-primaria">
                        <span className={`num text-sm font-semibold ${situacaoDoContato(v)?.hoje ? 'text-primaria' : 'text-suave'}`}>{rotuloDoDia(v.proximoContato!.dia)}</span>
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">{v.nome}</span>
                          <span className="block truncate text-sm text-suave">
                            {v.proximoContato!.texto}
                            {r && ` · ${primeiroNome(r.nome)}`}
                          </span>
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}
        </div>
      )}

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
                    avisar(`${primeiroNome(vis.nome)} entrou no acompanhamento`)
                  }}
                >
                  Chegou ao culto
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="t-pessoas" className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="t-pessoas" className="text-xl font-semibold">
            Pessoas em acompanhamento
          </h2>
          <Segmentado
            rotulo="Como mostrar"
            valor={vista}
            aoMudar={setVista}
            opcoes={[
              { valor: 'quadro', rotulo: 'Quadro por etapa' },
              { valor: 'lista', rotulo: 'Lista' },
            ]}
          />
        </div>

        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto]">
          <div className="relative">
            <MagnifyingGlass size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-suave" />
            <label htmlFor={`${id}-busca`} className="sr-only">
              Buscar por nome, bairro ou telefone
            </label>
            <input id={`${id}-busca`} type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nome, bairro ou telefone" className="campo pl-11" />
          </div>
          <label className="sr-only" htmlFor={`${id}-resp`}>
            Quem acompanha
          </label>
          <select id={`${id}-resp`} value={resp} onChange={(e) => setResp(e.target.value)} className="campo md:w-56">
            <option value="todos">Qualquer responsável</option>
            <option value="sem">Sem responsável</option>
            {equipe.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nome}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor={`${id}-origem`}>
            Como conheceu
          </label>
          <select id={`${id}-origem`} value={origem} onChange={(e) => setOrigem(e.target.value)} className="campo md:w-56">
            <option value="todas">Qualquer origem</option>
            {COMO_CONHECEU.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        {vista === 'quadro' ? (
          <div className="sem-barra -mx-5 grid auto-cols-[minmax(18rem,1fr)] grid-flow-col gap-4 overflow-x-auto px-5 pb-2 md:-mx-10 md:px-10">
            {ETAPAS.map((e) => {
              const daEtapa = filtrados.filter((v) => v.etapa === e.id)
              return (
                <section key={e.id} aria-label={`${e.nome}: ${daEtapa.length}`} className="grid min-w-0 auto-rows-max grid-cols-[minmax(0,1fr)] gap-3 rounded-cartao bg-superficie-2 p-3">
                  <h3 className="flex items-center justify-between gap-2 px-1 pt-1 text-sm font-semibold">
                    {e.nome}
                    <span className="num rounded-[6px] bg-superficie px-2 py-0.5 text-xs text-suave">{daEtapa.length}</span>
                  </h3>
                  {daEtapa.length === 0 ? (
                    <p className="rounded-campo border border-dashed border-linha px-3 py-6 text-center text-sm text-suave">Ninguém aqui</p>
                  ) : (
                    daEtapa.map((v) => <CartaoDeVisitante key={v.id} v={v} responsavel={v.responsavel ? porId(v.responsavel) : undefined} />)
                  )}
                </section>
              )
            })}
          </div>
        ) : (
          <>
            <div role="group" aria-label="Filtrar por etapa" className="sem-barra -mx-5 flex gap-2 overflow-x-auto px-5 md:-mx-10 md:px-10 xl:mx-0 xl:grid xl:grid-cols-7 xl:px-0">
              {[{ id: 'todos' as const, nome: 'Em acompanhamento', total: filtrados.filter((v) => v.etapa !== 'membro').length }, ...ETAPAS.map((e) => ({ id: e.id, nome: e.nome, total: filtrados.filter((v) => v.etapa === e.id).length }))].map((e) => (
                <button
                  key={e.id}
                  type="button"
                  aria-pressed={etapa === e.id}
                  onClick={() => setEtapa(e.id)}
                  className={`min-w-36 shrink-0 rounded-campo border px-4 py-3 text-left transition-colors duration-150 xl:min-w-0 ${etapa === e.id ? 'border-primaria bg-tom' : 'border-linha bg-superficie hover:bg-superficie-2'}`}
                >
                  <span className="num block text-2xl font-semibold">{e.total}</span>
                  <span className="block text-sm leading-tight text-suave">{e.nome}</span>
                </button>
              ))}
            </div>

            {lista.length === 0 ? (
              <div className="rounded-cartao border border-dashed border-linha p-12 text-center">
                <p className="text-lg font-semibold">Ninguém encontrado</p>
                <p className="mt-1 text-suave">{filtrando ? 'Mude a busca ou os filtros para ver mais pessoas.' : 'Ninguém nesta etapa agora.'}</p>
              </div>
            ) : (
              <>
                <ul className="grid gap-3 md:hidden">
                  {lista.map((v) => (
                    <li key={v.id}>
                      <CartaoDeVisitante v={v} responsavel={v.responsavel ? porId(v.responsavel) : undefined} />
                    </li>
                  ))}
                </ul>
                <div className="cartao hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[880px] text-left">
                    <thead className="text-sm text-suave">
                      <tr className="border-b border-linha">
                        <th className="px-6 py-3 font-medium">Pessoa</th>
                        <th className="px-3 py-3 font-medium">Etapa</th>
                        <th className="px-3 py-3 font-medium">Acompanha</th>
                        <th className="px-3 py-3 font-medium">Próximo contato</th>
                        <th className="px-3 py-3 text-right font-medium">Última atividade</th>
                        <th className="py-3 pr-6 pl-3">
                          <span className="sr-only">Próximo passo</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {lista.map((v) => {
                        const r = v.responsavel ? porId(v.responsavel) : undefined
                        const motivo = alerta(v)
                        return (
                          <tr key={v.id} className="align-top not-last:border-b not-last:border-linha hover:bg-superficie-2/60">
                            <td className="px-6 py-4">
                              <div className="flex items-start gap-3">
                                <Avatar nome={v.nome} tamanho={36} />
                                <div className="min-w-0">
                                  <Link to={`/painel/visitantes/${v.id}`} className="font-semibold hover:text-primaria hover:underline">
                                    {v.nome}
                                  </Link>
                                  <p className="num text-sm text-suave">{v.telefone || 'sem telefone'}</p>
                                  {motivo && (
                                    <span className="mt-2 inline-block">
                                      <Etiqueta tom="alerta">{motivo}</Etiqueta>
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="w-48 px-3 py-4">
                              <p className="mb-2 text-sm font-medium">{nomeDaEtapa(v.etapa)}</p>
                              <Trilha etapa={v.etapa} />
                            </td>
                            <td className="px-3 py-4 text-sm">{r ? r.nome : <span className="text-suave">Ninguém</span>}</td>
                            <td className="max-w-56 px-3 py-4">{v.proximoContato ? <ProximoContato v={v} /> : <span className="text-sm text-suave">Nada marcado</span>}</td>
                            <td className="num px-3 py-4 text-right text-sm text-suave">{haQuanto(ultimaAtividade(v))}</td>
                            <td className="py-4 pr-6 pl-3 text-right">
                              <ProximoPasso v={v} compacto />
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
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
  const { avancar, voltar, anotar, acompanhar, ligarAoCadastro, presente, agendar } = useVisitantes()
  const { membros, porId, salvar: salvarMembro } = useMembros()
  const { grupos } = useGrupos()
  const avisar = useToque()
  const [aberto, setAberto] = useState(false)
  const [texto, setTexto] = useState('')
  const [tipo, setTipo] = useState<TipoDeContato>('ligacao')
  const [escolha, setEscolha] = useState('')
  const [erro, setErro] = useState('')
  const id = useId()
  const etapa = ETAPAS[indiceDe(v.etapa)]
  const proxima = proximaEtapa(v.etapa)
  if (!proxima || v.encerrado) return null

  const equipe = daEquipe(membros, v.responsavel)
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
      const novo = salvarMembro({ nome: v.nome, situacao: 'Visitante', desde: new Date().getFullYear(), grupo: '', ministerios: [], telefone: v.telefone, aniversario: v.nascimento ? v.nascimento.slice(5) : '', ...mudanca })
      ligarAoCadastro(v.id, novo)
    }
  }

  const simples = v.etapa === 'contato' || v.etapa === 'grupo'

  return (
    <>
      <button
        type="button"
        className={`botao ${compacto ? 'botao-contorno min-h-10 text-sm' : 'botao-cheio'}`}
        onClick={() => {
          if (v.etapa === 'contato') {
            avancar(v.id)
            presente(v.id, chaveDoDia(new Date()))
            feito(`${primeiroNome(v.nome)} voltou à igreja`)
          } else if (v.etapa === 'grupo') {
            avancar(v.id)
            feito(`${primeiroNome(v.nome)} inscrito na classe de novos membros`)
          } else {
            setEscolha(v.etapa === 'visitou' ? (v.responsavel ?? '') : '')
            setAberto(true)
          }
        }}
      >
        {etapa.acao} {simples && <ArrowRight size={16} weight="bold" />}
      </button>

      <Dialogo aberto={aberto} aoFechar={() => setAberto(false)} titulo={`${etapa.acao}: ${primeiroNome(v.nome)}`}>
        <form
          noValidate
          className="grid gap-4 text-left"
          onSubmit={(e) => {
            e.preventDefault()
            if (v.etapa === 'visitou') {
              if (!escolha) return setErro('Escolha quem fez o contato e vai acompanhar.')
              if (texto.trim().length < 5) return setErro('Conte em poucas palavras como foi o contato.')
              acompanhar(v.id, escolha)
              anotar(v.id, texto.trim(), tipo, escolha)
              if (v.proximoContato && situacaoDoContato(v)!.dias <= 0) agendar(v.id, undefined)
              avancar(v.id)
              feito('Contato registrado')
            } else if (v.etapa === 'voltou') {
              if (!escolha) return setErro('Escolha o pequeno grupo.')
              noCadastro({ grupo: escolha })
              avancar(v.id)
              feito(`${primeiroNome(v.nome)} agora está no grupo ${escolha}`, false)
            } else if (v.etapa === 'classe') {
              noCadastro({ situacao: 'Membro' })
              avancar(v.id)
              agendar(v.id, undefined)
              feito(`${primeiroNome(v.nome)} agora é membro da igreja`, false)
            }
          }}
        >
          {v.etapa === 'visitou' && (
            <>
              <Segmentado rotulo="Tipo de contato" valor={tipo} aoMudar={setTipo} opcoes={TIPOS_DE_CONTATO.filter((t) => t.id !== 'nota').map((t) => ({ valor: t.id, rotulo: t.nome }))} />
              <Campo rotulo="Quem fez o contato e vai acompanhar" id={`${id}-resp`}>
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

/** Bloco da coluna lateral da ficha. */
function Bloco({ titulo, children, acao }: { titulo: string; children: ReactNode; acao?: ReactNode }) {
  return (
    <section className="cartao p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">{titulo}</h2>
        {acao}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  )
}

function Dado({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3 py-2 text-sm">
      <dt className="text-suave">{rotulo}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  )
}

export function VisitanteDetalhe() {
  const { id } = useParams()
  const { porId, anotar, acompanhar, encerrar, retomar, voltar, removerNota, restaurarNota, presente, agendar, remover, restaurar, avancar } = useVisitantes()
  const { membros, porId: membro } = useMembros()
  const avisar = useToque()
  const navegar = useNavigate()
  const campo = useId()
  const v = porId(id)
  const [tipo, setTipo] = useState<TipoDeContato>('ligacao')
  const [nota, setNota] = useState('')
  const [autor, setAutor] = useState<string | undefined>()
  const [erroNota, setErroNota] = useState('')
  const [diaContato, setDiaContato] = useState(() => chaveDoDia(new Date(Date.now() + 2 * 864e5)))
  const [textoContato, setTextoContato] = useState('')
  const [remarcando, setRemarcando] = useState(false)
  const [diaPresenca, setDiaPresenca] = useState(() => chaveDoDia(new Date()))
  const [encerrando, setEncerrando] = useState(false)
  const [motivo, setMotivo] = useState('')
  const [excluindo, setExcluindo] = useState(false)
  const [voltarPara, setVoltarPara] = useState<EtapaId | null>(null)
  if (!v) return <Navigate to="/painel/visitantes" replace />

  const cadastro = v.membro ? membro(v.membro) : undefined
  const resp = v.responsavel ? membro(v.responsavel) : undefined
  const motivoDeAlerta = alerta(v)
  const equipe = daEquipe(membros, v.responsavel)
  const i = indiceDe(v.etapa)
  const presencas = presencasDe(v)
  const quemFala = autor ?? v.responsavel ?? ''
  const ativo = !v.encerrado && v.etapa !== 'membro'
  const telefone = somenteDigitos(v.telefone)

  type Item = { em: string; tipo: 'etapa' | 'presenca' | TipoDeContato; texto: string; autor?: string; nota?: (typeof v.notas)[number] }
  const linha: Item[] = [
    ...v.historico.map((h) => ({ em: h.em, tipo: 'etapa' as const, texto: nomeDaEtapa(h.etapa) })),
    ...v.notas.map((n) => ({ em: n.em, tipo: n.tipo ?? 'nota', texto: n.texto, autor: n.autor, nota: n })),
    ...presencas.map((d) => ({ em: `${d}T11:00:00.000Z`, tipo: 'presenca' as const, texto: d === v.primeiraVisita ? 'Primeira visita ao culto' : 'Esteve no culto' })),
  ].sort((a, b) => b.em.localeCompare(a.em))

  const registrar = () => {
    if (nota.trim().length < 3) return setErroNota('Escreva o que aconteceu.')
    setErroNota('')
    anotar(v.id, nota.trim(), tipo, quemFala || undefined)
    const contato = tipo !== 'nota'
    let msg = tipo === 'nota' ? 'Anotação guardada' : `${nomeDoContato(tipo)} registrada`
    if (contato && v.proximoContato && situacaoDoContato(v)!.dias <= 0) {
      agendar(v.id, undefined)
      msg += '; o contato marcado foi concluído'
    }
    if (contato && v.etapa === 'visitou') {
      if (!v.responsavel && quemFala) acompanhar(v.id, quemFala)
      avancar(v.id)
      msg = `${nomeDoContato(tipo)} registrada; ${primeiroNome(v.nome)} passou para Contato feito`
    }
    setNota('')
    avisar(msg)
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <TopoDeDetalhe voltar="/painel/visitantes" rotuloVoltar="Visitantes">
        <Link to={`/painel/visitantes/${v.id}/editar`} className="botao botao-contorno">
          <PencilSimple size={18} /> Editar ficha
        </Link>
      </TopoDeDetalhe>

      <header className="grid gap-6">
        <div className="flex flex-wrap items-center gap-5">
          <Avatar nome={v.nome} tamanho={72} />
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-semibold md:text-4xl">{v.nome}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-suave">
              <Etiqueta tom={v.encerrado ? 'neutro' : v.etapa === 'membro' ? 'ok' : 'primaria'}>{v.encerrado ? 'Acompanhamento encerrado' : nomeDaEtapa(v.etapa)}</Etiqueta>
              {motivoDeAlerta && <Etiqueta tom="alerta">{motivoDeAlerta}</Etiqueta>}
              <span className="num text-sm">
                1ª visita {haQuanto(v.primeiraVisita)} · veio {presencas.length === 1 ? '1 vez' : `${presencas.length} vezes`}
              </span>
            </p>
          </div>
          {!v.encerrado && <ProximoPasso v={v} />}
        </div>

        {v.encerrado && (
          <p className="flex flex-wrap items-center justify-between gap-3 rounded-cartao bg-superficie-2 p-4">
            <span>
              Acompanhamento encerrado em {formatar.dataCompleta(quando(v.encerrado.em))}: {v.encerrado.motivo}
            </span>
            <button
              type="button"
              className="botao botao-contorno min-h-10 text-sm"
              onClick={() => {
                retomar(v.id)
                avisar('Acompanhamento retomado')
              }}
            >
              Retomar
            </button>
          </p>
        )}

        <ol aria-label="Etapas do acompanhamento" className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-6">
          {ETAPAS.map((e, n) => {
            const chegou = [...v.historico].reverse().find((h) => h.etapa === e.id)
            const podeVoltar = n < i && !v.encerrado
            return (
              <li key={e.id} className="grid content-start gap-2" aria-current={n === i ? 'step' : undefined}>
                <span className={`h-1.5 rounded-full ${n <= i ? 'bg-primaria' : 'bg-superficie-2'}`} />
                {podeVoltar ? (
                  <button type="button" onClick={() => setVoltarPara(e.id)} className="text-left text-sm font-medium hover:text-primaria hover:underline" title="Voltar para esta etapa">
                    {e.nome}
                  </button>
                ) : (
                  <span className={`text-sm font-medium ${n === i ? 'text-primaria' : n > i ? 'text-suave' : ''}`}>{e.nome}</span>
                )}
                <span className="num text-xs text-suave">{n <= i && chegou ? formatar.dataCurta(quando(chegou.em)) : n === i + 1 && !v.encerrado ? 'Próximo passo' : ' '}</span>
              </li>
            )
          })}
        </ol>
      </header>

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid gap-8">
          {v.observacoes && <p className="max-w-3xl rounded-cartao bg-tom p-5 leading-relaxed">{v.observacoes}</p>}

          {ativo && (
            <section aria-labelledby="t-marcado" className="cartao p-5 md:p-6">
              <h2 id="t-marcado" className="flex items-center gap-2 text-lg font-semibold">
                <CalendarPlus size={22} className="text-primaria" /> Próximo contato
              </h2>
              {v.proximoContato && !remarcando ? (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className={`num font-semibold ${situacaoDoContato(v)?.atrasado ? 'text-alerta' : 'text-primaria'}`}>
                      {/^(Hoje|Amanhã|Atrasado)/.test(rotuloDoDia(v.proximoContato.dia)) ? `${rotuloDoDia(v.proximoContato.dia)} · ` : ''}
                      {formatar.dataLonga(quando(v.proximoContato.dia))}
                    </p>
                    <p className="mt-1">{v.proximoContato.texto}</p>
                    {resp && <p className="mt-1 text-sm text-suave">Com {resp.nome}</p>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="botao botao-contorno min-h-10 text-sm"
                      onClick={() => {
                        setDiaContato(v.proximoContato!.dia)
                        setTextoContato(v.proximoContato!.texto)
                        setRemarcando(true)
                      }}
                    >
                      Remarcar
                    </button>
                    <button
                      type="button"
                      className="botao botao-quieto min-h-10 text-sm"
                      onClick={() => {
                        const antes = v.proximoContato
                        agendar(v.id, undefined)
                        avisar('Contato desmarcado', () => agendar(v.id, antes))
                      }}
                    >
                      Desmarcar
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  className="mt-4 grid gap-3 sm:grid-cols-[11rem_minmax(0,1fr)_auto] sm:items-end"
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (!textoContato.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(diaContato)) return
                    agendar(v.id, { dia: diaContato, texto: textoContato.trim() })
                    setTextoContato('')
                    setRemarcando(false)
                    avisar(`Contato marcado: ${rotuloDoDia(diaContato).toLowerCase()}`)
                  }}
                >
                  <Campo rotulo="Quando" id={`${campo}-dia`}>
                    <input id={`${campo}-dia`} type="date" min={chaveDoDia(new Date())} value={diaContato} onChange={(e) => setDiaContato(e.target.value)} className="campo num" />
                  </Campo>
                  <Campo rotulo="O que fazer" id={`${campo}-oque`}>
                    <input id={`${campo}-oque`} value={textoContato} onChange={(e) => setTextoContato(e.target.value)} placeholder="Ligar para convidar para o grupo de quinta" className="campo" />
                  </Campo>
                  <div className="flex gap-2">
                    {remarcando && (
                      <button type="button" className="botao botao-quieto" onClick={() => setRemarcando(false)}>
                        Cancelar
                      </button>
                    )}
                    <button type="submit" className="botao botao-contorno" disabled={!textoContato.trim()}>
                      Marcar
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}

          <section aria-labelledby="t-hist" className="grid gap-6">
            <h2 id="t-hist" className="text-xl font-semibold">
              Histórico
            </h2>

            <form
              noValidate
              className="cartao grid gap-4 p-5 md:p-6"
              onSubmit={(e) => {
                e.preventDefault()
                registrar()
              }}
            >
              <Segmentado rotulo="Tipo de registro" valor={tipo} aoMudar={setTipo} opcoes={TIPOS_DE_CONTATO.map((t) => ({ valor: t.id, rotulo: t.nome }))} />
              <Campo rotulo={tipo === 'nota' ? 'Anotação' : 'Como foi'} id={`${campo}-nota`} erro={erroNota}>
                <textarea id={`${campo}-nota`} rows={3} value={nota} onChange={(e) => setNota(e.target.value)} placeholder="O que conversaram, como a pessoa está, o que ficou combinado" className="campo resize-y py-3 leading-relaxed" />
              </Campo>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <Campo rotulo="Quem registrou" id={`${campo}-autor`}>
                  <select id={`${campo}-autor`} value={quemFala} onChange={(e) => setAutor(e.target.value)} className="campo sm:w-64">
                    <option value="">Secretaria</option>
                    {equipe.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.nome}
                      </option>
                    ))}
                  </select>
                </Campo>
                <button type="submit" className="botao botao-cheio">
                  Registrar
                </button>
              </div>
            </form>

            <ol className="grid gap-6">
              {linha.map((l, n) => {
                const Icone = l.tipo === 'etapa' ? Flag : l.tipo === 'presenca' ? Church : icones[l.tipo]
                const quem = l.autor ? membro(l.autor) : undefined
                return (
                  <li key={`${l.em}-${n}`} className="relative grid grid-cols-[2rem_minmax(0,1fr)] gap-4">
                    {n < linha.length - 1 && <span aria-hidden="true" className="absolute top-8 -bottom-6 left-4 w-px -translate-x-1/2 bg-linha" />}
                    <span className={`relative grid size-8 place-items-center rounded-full ${l.tipo === 'etapa' ? 'bg-primaria text-neve' : l.tipo === 'presenca' ? 'bg-acento-claro text-noite' : 'bg-tom text-primaria'}`}>
                      <Icone size={16} weight={l.tipo === 'etapa' ? 'fill' : 'regular'} />
                    </span>
                    <div className="min-w-0 pt-1">
                      <p className="num flex flex-wrap items-center gap-x-2 text-sm text-suave">
                        <span className="font-medium text-tinta">{l.tipo === 'etapa' ? 'Etapa' : l.tipo === 'presenca' ? 'Presença' : nomeDoContato(l.tipo)}</span>
                        <span>{formatar.dataCompleta(quando(l.em))}</span>
                        {quem && <span>· {quem.nome}</span>}
                      </p>
                      <div className="mt-1 flex items-start justify-between gap-3">
                        <p className={l.tipo === 'etapa' ? 'font-semibold' : 'leading-relaxed'}>{l.texto}</p>
                        {l.nota && (
                          <button
                            type="button"
                            aria-label="Apagar este registro"
                            className="grid size-9 shrink-0 place-items-center rounded-campo text-suave hover:bg-superficie-2 hover:text-erro"
                            onClick={() => {
                              const n0 = l.nota!
                              removerNota(v.id, n0.em)
                              avisar('Registro apagado', () => restaurarNota(v.id, n0))
                            }}
                          >
                            <Trash size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
        </div>

        <aside className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-1">
          <Bloco titulo="Contato">
            <div className="grid gap-2">
              {v.telefone ? (
                <>
                  <a href={`tel:${telefone}`} className="botao botao-contorno justify-start">
                    <Phone size={18} /> <span className="num">{v.telefone}</span>
                  </a>
                  <a href={`https://wa.me/55${telefone}`} target="_blank" rel="noreferrer" className="botao botao-contorno justify-start">
                    <WhatsappLogo size={18} /> Mensagem no WhatsApp
                  </a>
                </>
              ) : (
                <p className="text-sm text-suave">Sem telefone na ficha.</p>
              )}
              {v.email && (
                <a href={`mailto:${v.email}`} className="botao botao-contorno justify-start">
                  <EnvelopeSimple size={18} /> <span className="truncate">{v.email}</span>
                </a>
              )}
            </div>
            <dl className="mt-3 divide-y divide-linha">
              {v.melhorHorario && <Dado rotulo="Melhor horário">{v.melhorHorario}</Dado>}
              <Dado rotulo="Autorização">{v.aceitaContato ? <span className="text-ok">Aceita ligação e mensagem</span> : <span className="text-alerta">Não autorizou contato</span>}</Dado>
            </dl>
          </Bloco>

          <Bloco titulo="Acompanhamento">
            <label htmlFor={`${campo}-resp`} className="text-sm text-suave">
              Quem acompanha
            </label>
            <select
              id={`${campo}-resp`}
              value={v.responsavel ?? ''}
              onChange={(e) => {
                acompanhar(v.id, e.target.value)
                avisar(`${primeiroNome(membro(e.target.value)?.nome ?? '')} acompanha ${primeiroNome(v.nome)}`)
              }}
              className="campo mt-2"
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
            <dl className="mt-3 divide-y divide-linha">
              <Dado rotulo="Cadastro">
                {cadastro ? (
                  <Link to={`/painel/membros/${cadastro.id}`} className="text-primaria hover:underline">
                    {cadastro.situacao}
                    {cadastro.grupo && `, grupo ${cadastro.grupo}`}
                  </Link>
                ) : (
                  <span className="font-normal text-suave">Entra quando for para um grupo</span>
                )}
              </Dado>
              <Dado rotulo="Como conheceu">
                {v.comoConheceu}
                {v.convidadoPor && <span className="block font-normal text-suave">por {v.convidadoPor}</span>}
              </Dado>
              <Dado rotulo="Primeira visita">
                <span className="num">{formatar.dataCompleta(quando(v.primeiraVisita))}</span>
              </Dado>
            </dl>
          </Bloco>

          <Bloco titulo={`Presenças no culto (${presencas.length})`}>
            <ul className="flex flex-wrap gap-2">
              {[...presencas].reverse().map((d) => (
                <li key={d} className="num flex items-center gap-1 rounded-[6px] bg-superficie-2 py-1 pr-1 pl-3 text-sm">
                  {formatar.dataCurta(quando(d))}
                  {d !== v.primeiraVisita ? (
                    <button
                      type="button"
                      aria-label={`Tirar a presença de ${formatar.dataCompleta(quando(d))}`}
                      className="grid size-7 place-items-center rounded-[6px] text-suave hover:bg-superficie hover:text-erro"
                      onClick={() => {
                        presente(v.id, d, false)
                        avisar('Presença tirada', () => presente(v.id, d))
                      }}
                    >
                      <X size={14} />
                    </button>
                  ) : (
                    <span className="pr-2 text-xs text-suave">1ª</span>
                  )}
                </li>
              ))}
            </ul>
            <form
              className="mt-4 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                if (!/^\d{4}-\d{2}-\d{2}$/.test(diaPresenca) || diaPresenca < v.primeiraVisita) return
                presente(v.id, diaPresenca)
                avisar(`Presença de ${formatar.dataCurta(quando(diaPresenca))} registrada`)
              }}
            >
              <label htmlFor={`${campo}-presenca`} className="sr-only">
                Dia em que esteve no culto
              </label>
              <input id={`${campo}-presenca`} type="date" min={v.primeiraVisita} max={chaveDoDia(new Date())} value={diaPresenca} onChange={(e) => setDiaPresenca(e.target.value)} className="campo num min-w-0 flex-1" />
              <button type="submit" className="botao botao-contorno">
                <Check size={16} weight="bold" /> Veio
              </button>
            </form>
          </Bloco>

          {(v.bairro || v.nascimento || v.estadoCivil || (v.acompanhantes?.length ?? 0) > 0) && (
            <Bloco titulo="Pessoa e família">
              <dl className="divide-y divide-linha">
                {v.nascimento && <Dado rotulo="Idade">{idade(v.nascimento)} anos</Dado>}
                {v.estadoCivil && <Dado rotulo="Estado civil">{v.estadoCivil}</Dado>}
                {v.bairro && <Dado rotulo="Bairro">{v.bairro}</Dado>}
              </dl>
              {(v.acompanhantes?.length ?? 0) > 0 && (
                <ul className="mt-3 grid gap-2">
                  {v.acompanhantes!.map((a) => (
                    <li key={a.nome} className="flex items-center gap-3 rounded-campo bg-superficie-2 p-3 text-sm">
                      <Avatar nome={a.nome} tamanho={32} />
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{a.nome}</span>
                        <span className="text-suave">
                          {a.parentesco}
                          {a.idade && `, ${a.idade}`}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Bloco>
          )}

          {((v.interesses?.length ?? 0) > 0 || v.pedidoDeOracao) && (
            <Bloco titulo="Interesses e oração">
              {(v.interesses?.length ?? 0) > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {v.interesses!.map((i) => (
                    <li key={i}>
                      <Etiqueta tom="primaria">{i}</Etiqueta>
                    </li>
                  ))}
                </ul>
              )}
              {v.pedidoDeOracao && <p className="mt-3 text-sm leading-relaxed">“{v.pedidoDeOracao}”</p>}
            </Bloco>
          )}

          <div className="grid gap-2 border-t border-linha pt-5">
            {ativo && (
              <button type="button" className="botao botao-quieto justify-start text-suave" onClick={() => setEncerrando(true)}>
                Encerrar acompanhamento
              </button>
            )}
            <button type="button" className="botao botao-quieto justify-start text-erro" onClick={() => setExcluindo(true)}>
              <Trash size={18} /> Excluir ficha
            </button>
          </div>
        </aside>
      </div>

      <Dialogo aberto={!!voltarPara} aoFechar={() => setVoltarPara(null)} titulo={`Voltar para ${voltarPara ? nomeDaEtapa(voltarPara) : ''}?`}>
        <div className="grid gap-4">
          <p className="leading-relaxed text-suave">Use quando a etapa foi marcada por engano. O histórico guarda a mudança; o cadastro da igreja não muda.</p>
          <div className="flex justify-end gap-2">
            <button type="button" className="botao botao-quieto" onClick={() => setVoltarPara(null)}>
              Cancelar
            </button>
            <button
              type="button"
              className="botao botao-cheio"
              onClick={() => {
                const antes = v.etapa
                voltar(v.id, voltarPara!)
                setVoltarPara(null)
                avisar(`${primeiroNome(v.nome)} voltou para ${nomeDaEtapa(voltarPara!)}`, () => voltar(v.id, antes))
              }}
            >
              Voltar etapa
            </button>
          </div>
        </div>
      </Dialogo>

      <Dialogo aberto={encerrando} aoFechar={() => setEncerrando(false)} titulo="Encerrar acompanhamento">
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!motivo.trim()) return
            encerrar(v.id, motivo.trim())
            agendar(v.id, undefined)
            setEncerrando(false)
            avisar('Acompanhamento encerrado', () => retomar(v.id))
          }}
        >
          <Campo rotulo="Motivo" id={`${campo}-motivo`}>
            <input id={`${campo}-motivo`} data-foco-inicial value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Mudou de cidade; já frequenta outra igreja" className="campo" />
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

      <Dialogo aberto={excluindo} aoFechar={() => setExcluindo(false)} titulo={`Excluir a ficha de ${primeiroNome(v.nome)}?`}>
        <div className="grid gap-4">
          <p className="leading-relaxed text-suave">Some a ficha, o histórico e as presenças. O cadastro da igreja, se existir, continua. Para quem só deixou de vir, prefira encerrar o acompanhamento.</p>
          <div className="flex justify-end gap-2">
            <button type="button" className="botao botao-quieto" onClick={() => setExcluindo(false)}>
              Cancelar
            </button>
            <button
              type="button"
              className="botao bg-erro text-neve hover:opacity-90"
              onClick={() => {
                const antes = remover(v.id)
                navegar('/painel/visitantes')
                avisar('Ficha excluída', antes ? () => restaurar(antes) : undefined)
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

type Ficha = Pick<
  Visitante,
  'nome' | 'telefone' | 'email' | 'nascimento' | 'estadoCivil' | 'bairro' | 'primeiraVisita' | 'comoConheceu' | 'convidadoPor' | 'observacoes' | 'pedidoDeOracao' | 'acompanhantes' | 'interesses' | 'melhorHorario' | 'aceitaContato'
>

const fichaDe = (v?: Visitante): Ficha => ({
  nome: v?.nome ?? '',
  telefone: v?.telefone ?? '',
  email: v?.email ?? '',
  nascimento: v?.nascimento ?? '',
  estadoCivil: v?.estadoCivil ?? '',
  bairro: v?.bairro ?? '',
  primeiraVisita: v?.primeiraVisita ?? chaveDoDia(new Date()),
  comoConheceu: v?.comoConheceu ?? 'Convite de alguém',
  convidadoPor: v?.convidadoPor ?? '',
  observacoes: v?.observacoes ?? '',
  pedidoDeOracao: v?.pedidoDeOracao ?? '',
  acompanhantes: v?.acompanhantes ?? [],
  interesses: v?.interesses ?? [],
  melhorHorario: v?.melhorHorario ?? '',
  aceitaContato: v?.aceitaContato ?? false,
})

export function VisitanteForm() {
  const { id: idDoVisitante } = useParams()
  const { porId, salvar } = useVisitantes()
  const existente = porId(idDoVisitante)
  const rascunho = useRascunho<Ficha>(`visitante:${idDoVisitante ?? 'novo'}`, fichaDe(existente))
  const [erros, setErros] = useState<Record<string, string>>({})
  const navegar = useNavigate()
  const avisar = useToque()
  const id = useId()
  const f = rascunho.valor
  const acompanhantes = f.acompanhantes ?? []
  const interesses = f.interesses ?? []

  if (idDoVisitante && !existente) return <Navigate to="/painel/visitantes" replace />

  const mudarAcompanhante = (n: number, a: Partial<Acompanhante>) => rascunho.mudar({ acompanhantes: acompanhantes.map((x, i) => (i === n ? { ...x, ...a } : x)) })
  const hoje = chaveDoDia(new Date())

  const enviar = () => {
    const achados: Record<string, string> = {}
    if (f.nome.trim().length < 3) achados.nome = 'Escreva o nome de quem visitou.'
    const digitos = somenteDigitos(f.telefone)
    if (digitos && (digitos.length < 10 || digitos.length > 11)) achados.telefone = 'Escreva o telefone com DDD, como (11) 98765-4321.'
    if (f.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) achados.email = 'Confira o e-mail, como nome@provedor.com.'
    if (f.nascimento && (!/^\d{4}-\d{2}-\d{2}$/.test(f.nascimento) || f.nascimento > hoje)) achados.nascimento = 'A data de nascimento precisa ser antes de hoje.'
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.primeiraVisita) || f.primeiraVisita > hoje) achados.primeiraVisita = 'Informe a data da primeira visita (hoje ou antes).'
    if (f.aceitaContato && !digitos && !f.email?.trim()) achados.aceitaContato = 'Para a equipe entrar em contato, preencha o telefone ou o e-mail.'
    setErros(achados)
    if (Object.keys(achados).length) return
    const opcional = (s?: string) => s?.trim() || undefined
    const salvo = salvar({
      ...existente,
      id: idDoVisitante,
      nome: f.nome.trim(),
      telefone: f.telefone.trim(),
      email: opcional(f.email),
      nascimento: opcional(f.nascimento),
      estadoCivil: opcional(f.estadoCivil),
      bairro: opcional(f.bairro),
      primeiraVisita: f.primeiraVisita,
      comoConheceu: f.comoConheceu,
      convidadoPor: opcional(f.convidadoPor),
      observacoes: opcional(f.observacoes),
      pedidoDeOracao: opcional(f.pedidoDeOracao),
      acompanhantes: acompanhantes.filter((a) => a.nome.trim()).map((a) => ({ ...a, nome: a.nome.trim(), idade: opcional(a.idade) })),
      interesses,
      melhorHorario: opcional(f.melhorHorario),
      aceitaContato: !!f.aceitaContato,
    })
    rascunho.descartar()
    avisar(existente ? 'Ficha atualizada' : 'Visitante registrado')
    navegar(`/painel/visitantes/${salvo}`)
  }

  return (
    <PaginaDeCadastro
      voltar={existente ? `/painel/visitantes/${existente.id}` : '/painel/visitantes'}
      rotuloVoltar={existente ? existente.nome : 'Visitantes'}
      titulo={existente ? 'Editar ficha do visitante' : 'Registrar visitante'}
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
          <input id={`${id}-nome`} value={f.nome} onChange={(e) => rascunho.mudar({ nome: e.target.value })} className="campo" aria-invalid={!!erros.nome} autoComplete="off" />
        </Campo>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo rotulo="Telefone com DDD (opcional)" id={`${id}-tel`} erro={erros.telefone}>
            <input id={`${id}-tel`} type="tel" value={f.telefone} onChange={(e) => rascunho.mudar({ telefone: e.target.value })} className="campo num" aria-invalid={!!erros.telefone} />
          </Campo>
          <Campo rotulo="E-mail (opcional)" id={`${id}-email`} erro={erros.email}>
            <input id={`${id}-email`} type="email" value={f.email ?? ''} onChange={(e) => rascunho.mudar({ email: e.target.value })} className="campo" aria-invalid={!!erros.email} />
          </Campo>
          <Campo rotulo="Data de nascimento (opcional)" id={`${id}-nasc`} erro={erros.nascimento}>
            <input id={`${id}-nasc`} type="date" max={hoje} value={f.nascimento ?? ''} onChange={(e) => rascunho.mudar({ nascimento: e.target.value })} className="campo num" aria-invalid={!!erros.nascimento} />
          </Campo>
          <Campo rotulo="Estado civil (opcional)" id={`${id}-civil`}>
            <select id={`${id}-civil`} value={f.estadoCivil ?? ''} onChange={(e) => rascunho.mudar({ estadoCivil: e.target.value })} className="campo">
              <option value="">Não informado</option>
              {ESTADOS_CIVIS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Campo>
        </div>
        <Campo rotulo="Bairro (opcional)" id={`${id}-bairro`}>
          <input id={`${id}-bairro`} value={f.bairro ?? ''} onChange={(e) => rascunho.mudar({ bairro: e.target.value })} className="campo" />
        </Campo>
      </Secao>

      <Secao titulo="Quem veio junto" nota="Cônjuge, filhos ou amigos que vieram na mesma visita.">
        {acompanhantes.length > 0 && (
          <ul className="grid gap-3">
            {acompanhantes.map((a, n) => (
              <li key={n} className="grid gap-3 rounded-campo bg-superficie-2 p-3 sm:grid-cols-[minmax(0,1fr)_11rem_8rem_auto] sm:items-end">
                <Campo rotulo="Nome" id={`${id}-ac-${n}`}>
                  <input id={`${id}-ac-${n}`} value={a.nome} onChange={(e) => mudarAcompanhante(n, { nome: e.target.value })} className="campo" />
                </Campo>
                <Campo rotulo="Parentesco" id={`${id}-ap-${n}`}>
                  <select id={`${id}-ap-${n}`} value={a.parentesco} onChange={(e) => mudarAcompanhante(n, { parentesco: e.target.value })} className="campo">
                    {PARENTESCOS.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </Campo>
                <Campo rotulo="Idade" id={`${id}-ai-${n}`}>
                  <input id={`${id}-ai-${n}`} value={a.idade ?? ''} onChange={(e) => mudarAcompanhante(n, { idade: e.target.value })} placeholder="6 anos" className="campo" />
                </Campo>
                <button
                  type="button"
                  aria-label={`Tirar ${a.nome || 'esta pessoa'}`}
                  className="grid size-12 place-items-center rounded-campo text-suave hover:bg-superficie hover:text-erro"
                  onClick={() => rascunho.mudar({ acompanhantes: acompanhantes.filter((_, i) => i !== n) })}
                >
                  <Trash size={18} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div>
          <button type="button" className="botao botao-contorno" onClick={() => rascunho.mudar({ acompanhantes: [...acompanhantes, { nome: '', parentesco: 'Cônjuge' }] })}>
            <Plus size={18} /> Adicionar pessoa
          </button>
        </div>
      </Secao>

      <Secao titulo="A visita">
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo rotulo="Data da primeira visita" id={`${id}-data`} erro={erros.primeiraVisita}>
            <input id={`${id}-data`} type="date" max={hoje} value={f.primeiraVisita} onChange={(e) => rascunho.mudar({ primeiraVisita: e.target.value })} className="campo num" aria-invalid={!!erros.primeiraVisita} />
          </Campo>
          <Campo rotulo="Como conheceu a igreja" id={`${id}-como`}>
            <select id={`${id}-como`} value={f.comoConheceu} onChange={(e) => rascunho.mudar({ comoConheceu: e.target.value })} className="campo">
              {COMO_CONHECEU.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Campo>
        </div>
        <Campo rotulo="Quem convidou (opcional)" id={`${id}-conv`}>
          <input id={`${id}-conv`} value={f.convidadoPor ?? ''} onChange={(e) => rascunho.mudar({ convidadoPor: e.target.value })} className="campo" />
        </Campo>
        <Campo rotulo="O que a equipe precisa saber" id={`${id}-obs`}>
          <textarea id={`${id}-obs`} rows={3} value={f.observacoes ?? ''} onChange={(e) => rascunho.mudar({ observacoes: e.target.value })} className="campo resize-y py-3 leading-relaxed" />
        </Campo>
      </Secao>

      <Secao titulo="Interesses" nota="Ajuda a equipe a indicar o próximo passo certo.">
        <div className="grid gap-2 sm:grid-cols-2">
          {INTERESSES.map((i) => {
            const marcado = interesses.includes(i)
            return (
              <label key={i} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-campo border px-4 transition-colors duration-150 ${marcado ? 'border-primaria bg-tom' : 'border-linha hover:bg-superficie-2'}`}>
                <input type="checkbox" checked={marcado} onChange={() => rascunho.mudar({ interesses: marcado ? interesses.filter((x) => x !== i) : [...interesses, i] })} className="size-5 accent-primaria" />
                {i}
              </label>
            )
          })}
        </div>
        <Campo rotulo="Pedido de oração (opcional)" id={`${id}-oracao`}>
          <textarea id={`${id}-oracao`} rows={2} value={f.pedidoDeOracao ?? ''} onChange={(e) => rascunho.mudar({ pedidoDeOracao: e.target.value })} className="campo resize-y py-3 leading-relaxed" />
        </Campo>
      </Secao>

      <Secao titulo="Contato" nota="A igreja só liga ou manda mensagem para quem autorizou.">
        <Campo rotulo="Melhor horário para falar (opcional)" id={`${id}-hora`}>
          <input id={`${id}-hora`} value={f.melhorHorario ?? ''} onChange={(e) => rascunho.mudar({ melhorHorario: e.target.value })} placeholder="Depois das 18h" className="campo" />
        </Campo>
        <div className="grid gap-2">
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" checked={!!f.aceitaContato} onChange={(e) => rascunho.mudar({ aceitaContato: e.target.checked })} className="mt-0.5 size-5 accent-primaria" aria-invalid={!!erros.aceitaContato} />
            <span>A pessoa autorizou a igreja a ligar e mandar mensagem.</span>
          </label>
          {erros.aceitaContato && (
            <p className="text-sm font-medium text-erro" role="alert">
              {erros.aceitaContato}
            </p>
          )}
        </div>
      </Secao>
    </PaginaDeCadastro>
  )
}
