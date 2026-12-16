import { ArrowRight, CalendarPlus, CheckCircle, Copy, PaperPlaneTilt, PencilSimple, Plus, Trash, Warning, XCircle } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useToque } from '../componentes/Toque'
import { Avatar, Campo, Dialogo, Etiqueta, Segmentado } from '../componentes/ui'
import type { Escala, Membro, Resposta } from '../data/igreja'
import { useEscalas, useMembros } from '../lib/dados'
import { chaveDoDia, formatar, relativo } from '../lib/datas'
import { choquesCom, FUNCOES_COMUNS, jaPassou, repetidosNa, resumoDaEscala } from '../lib/escalas'
import { useRascunho, useTemRascunho } from '../lib/rascunho'
import { AvisoDeRascunho, PaginaDeCadastro, Secao, TopoDeDetalhe } from './cadastro'

const rotulos: Record<Resposta, { texto: string; tom: 'ok' | 'alerta' | 'erro'; quadro: string }> = {
  confirmado: { texto: 'Confirmado', tom: 'ok', quadro: 'bg-ok' },
  pendente: { texto: 'Aguardando', tom: 'alerta', quadro: 'bg-alerta/70' },
  recusou: { texto: 'Não pode', tom: 'erro', quadro: 'bg-erro' },
}

const pessoas = (n: number) => `${n} ${n === 1 ? 'pessoa' : 'pessoas'}`
const horaDe = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`

/** Pessoas para escolher numa função: primeiro quem já serve em ministérios. */
function OpcoesDePessoas({ membros }: { membros: Membro[] }) {
  const ordem = [...membros].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  const servem = ordem.filter((m) => m.ministerios.length > 0)
  const outras = ordem.filter((m) => m.ministerios.length === 0)
  return (
    <>
      <optgroup label="Servem em ministérios">
        {servem.map((m) => (
          <option key={m.id} value={m.id}>
            {m.nome}
          </option>
        ))}
      </optgroup>
      {outras.length > 0 && (
        <optgroup label="Outras pessoas">
          {outras.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nome}
            </option>
          ))}
        </optgroup>
      )}
    </>
  )
}

/** Uma linha de quadradinhos: cada função com a cor da resposta. */
function Respostas({ escala }: { escala: Escala }) {
  return (
    <ul className="flex flex-wrap gap-1" aria-label="Respostas por função">
      {escala.funcoes.map((f, i) => (
        <li key={`${f.funcao}-${i}`} title={`${f.funcao}: ${rotulos[f.resposta].texto}`} className={`size-5 rounded-[6px] ${rotulos[f.resposta].quadro}`}>
          <span className="sr-only">
            {f.funcao}: {rotulos[f.resposta].texto}
          </span>
        </li>
      ))}
    </ul>
  )
}

export function Escalas() {
  const { escalas } = useEscalas()
  const { porId } = useMembros()
  const rascunho = useTemRascunho('escala:nova')
  const [vista, setVista] = useState<'proximas' | 'passadas'>('proximas')
  const proximas = escalas.filter((e) => !jaPassou(e))
  const passadas = escalas.filter((e) => jaPassou(e)).reverse()
  const lista = vista === 'proximas' ? proximas : passadas
  const total = proximas.reduce((s, e) => s + e.funcoes.length, 0)
  const confirmados = proximas.reduce((s, e) => s + resumoDaEscala(e).confirmados, 0)
  const pendentes = proximas.reduce((s, e) => s + resumoDaEscala(e).pendentes, 0)
  const recusas = proximas.flatMap((e) => e.funcoes.map((f, i) => ({ e, f, i })).filter(({ f }) => f.resposta === 'recusou'))

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">Escalas</h1>
          <p className="mt-1 max-w-2xl text-suave">Quem serve em cada culto. Cada pessoa confirma pelo portal do membro, e a resposta aparece aqui na hora.</p>
        </div>
        <Link to="/painel/escalas/nova" className="botao botao-cheio">
          <Plus size={18} weight="bold" /> Nova escala
        </Link>
      </header>

      <AvisoDeRascunho em={rascunho} texto="Você começou uma escala e não salvou" para="/painel/escalas/nova" />

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-cartao border border-linha bg-linha lg:grid-cols-4">
        {[
          { rotulo: 'Próximos cultos', valor: String(proximas.length) },
          { rotulo: 'Confirmados', valor: `${confirmados} de ${total}` },
          { rotulo: 'Aguardando resposta', valor: String(pendentes) },
          { rotulo: 'Precisam de substituto', valor: String(recusas.length) },
        ].map((n) => (
          <div key={n.rotulo} className="bg-superficie p-5">
            <dt className="text-sm text-suave">{n.rotulo}</dt>
            <dd className="num mt-1 text-2xl font-semibold">{n.valor}</dd>
          </div>
        ))}
      </dl>

      {recusas.length > 0 && (
        <section aria-labelledby="t-substituto" className="rounded-cartao bg-erro-fundo p-5 md:p-6">
          <h2 id="t-substituto" className="flex items-center gap-2 text-lg font-semibold text-erro">
            <Warning size={22} /> Precisam de substituto
          </h2>
          <ul className="mt-3 grid gap-2">
            {recusas.map(({ e, f, i }) => (
              <li key={`${e.id}-${i}`}>
                <Link to={`/painel/escalas/${e.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-campo bg-superficie px-4 py-3 hover:bg-superficie-2">
                  <span className="min-w-0">
                    <span className="block font-medium">
                      {f.funcao} · {e.culto}
                    </span>
                    <span className="num block text-sm text-suave">
                      {porId(f.membro)?.nome ?? 'Pessoa removida'} não pode · <span className="first-letter:uppercase">{formatar.diaSemana(e.inicio)}</span>, {formatar.hora(e.inicio)}
                    </span>
                  </span>
                  <span className="flex items-center gap-1 text-sm font-semibold text-primaria">
                    Trocar <ArrowRight size={16} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="sem-barra max-w-full overflow-x-auto">
        <Segmentado
          rotulo="Quais escalas"
          opcoes={[
            { valor: 'proximas', rotulo: `Próximas (${proximas.length})` },
            { valor: 'passadas', rotulo: `Já passaram (${passadas.length})` },
          ]}
          valor={vista}
          aoMudar={setVista}
        />
      </div>

      <p className="-mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-suave" aria-hidden="true">
        {Object.values(rotulos).map((r) => (
          <span key={r.texto} className="flex items-center gap-1.5">
            <span className={`size-4 rounded-[6px] ${r.quadro}`} /> {r.texto}
          </span>
        ))}
      </p>

      {lista.length === 0 ? (
        <div className="rounded-cartao border border-dashed border-linha p-8 text-center">
          <p className="text-suave">{vista === 'proximas' ? 'Nenhum culto com escala montada.' : 'Nenhuma escala de cultos passados.'}</p>
          {vista === 'proximas' && (
            <Link to="/painel/escalas/nova" className="botao botao-contorno mt-4">
              <CalendarPlus size={18} /> Montar a primeira
            </Link>
          )}
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {lista.map((e) => {
            const r = resumoDaEscala(e)
            const repetidos = repetidosNa(e).length
            return (
              <li key={e.id}>
                <Link to={`/painel/escalas/${e.id}`} className="cartao flex h-full gap-4 p-5 transition-colors hover:border-primaria/40 md:p-6">
                  <span className="grid h-fit w-14 shrink-0 justify-items-center rounded-campo bg-tom py-2 text-primaria">
                    <span className="num text-2xl leading-none font-semibold">{formatar.dia(e.inicio)}</span>
                    <span className="text-xs font-medium uppercase">{formatar.mesCurto(e.inicio)}</span>
                  </span>
                  <span className="grid min-w-0 flex-1 gap-3">
                    <span>
                      <span className="block text-lg font-semibold">{e.culto}</span>
                      <span className="num block text-sm text-suave">
                        <span className="first-letter:uppercase">{formatar.diaSemana(e.inicio)}</span>, {formatar.hora(e.inicio)} · {relativo(e.inicio)}
                      </span>
                    </span>
                    <Respostas escala={e} />
                    <span className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="num text-suave">
                        <span className="font-semibold text-tinta">{r.confirmados}</span> de {r.total} confirmados
                      </span>
                      {r.recusas > 0 && <Etiqueta tom="erro">{r.recusas === 1 ? '1 recusa' : `${r.recusas} recusas`}</Etiqueta>}
                      {repetidos > 0 && <Etiqueta tom="alerta">Pessoa em duas funções</Etiqueta>}
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export function EscalaDetalhe() {
  const { id } = useParams()
  const { escalas, porId: escalaPorId, ajustar, acrescentarFuncao, tirarFuncao, devolverFuncao, remover, restaurar } = useEscalas()
  const { membros, porId } = useMembros()
  const avisar = useToque()
  const navegar = useNavigate()
  const campo = useId()
  const [novaFuncao, setNovaFuncao] = useState('')
  const [novaPessoa, setNovaPessoa] = useState('')
  const [erroNova, setErroNova] = useState('')
  const [excluir, setExcluir] = useState(false)
  const e = escalaPorId(id)
  if (!e) return <Navigate to="/painel/escalas" replace />

  const r = resumoDaEscala(e)
  const repetidos = repetidosNa(e)
  const passou = jaPassou(e)
  const pendentes = e.funcoes.filter((f) => f.resposta === 'pendente')
  const primeiro = (membro: string) => porId(membro)?.nome.split(' ')[0] ?? 'a pessoa'

  const acrescentar = () => {
    if (novaFuncao.trim().length < 2) return setErroNova('Escreva o nome da função.')
    if (!novaPessoa) return setErroNova('Escolha quem vai servir.')
    acrescentarFuncao(e.id, novaFuncao.trim(), novaPessoa)
    avisar(`${novaFuncao.trim()}: convite enviado para ${primeiro(novaPessoa)}`)
    setNovaFuncao('')
    setNovaPessoa('')
    setErroNova('')
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <TopoDeDetalhe voltar="/painel/escalas" rotuloVoltar="Escalas">
        <Link to={`/painel/escalas/nova?de=${e.id}`} className="botao botao-quieto">
          <Copy size={18} /> Duplicar
        </Link>
        <Link to={`/painel/escalas/${e.id}/editar`} className="botao botao-contorno">
          <PencilSimple size={18} /> Editar
        </Link>
      </TopoDeDetalhe>

      <header className="grid gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold md:text-4xl">{e.culto}</h1>
            <p className="num mt-2 text-lg text-suave">
              <span className="first-letter:uppercase">{formatar.dataLonga(e.inicio)}</span>, às {formatar.hora(e.inicio)} · {relativo(e.inicio)}
            </p>
          </div>
          <button
            type="button"
            disabled={pendentes.length === 0 || passou}
            className="botao botao-contorno disabled:opacity-50"
            onClick={() => avisar(`Lembrete enviado a ${pessoas(new Set(pendentes.map((f) => f.membro)).size)}`)}
          >
            <PaperPlaneTilt size={18} /> Lembrar quem não respondeu
          </button>
        </div>

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-cartao border border-linha bg-linha lg:grid-cols-4">
          {[
            { rotulo: 'Funções', valor: String(r.total) },
            { rotulo: 'Confirmados', valor: String(r.confirmados) },
            { rotulo: 'Aguardando', valor: String(r.pendentes) },
            { rotulo: 'Não podem', valor: String(r.recusas) },
          ].map((n) => (
            <div key={n.rotulo} className="bg-superficie p-5">
              <dt className="text-sm text-suave">{n.rotulo}</dt>
              <dd className="num mt-1 text-2xl font-semibold">{n.valor}</dd>
            </div>
          ))}
        </dl>

        {passou && <p className="rounded-campo bg-superficie-2 px-4 py-3 text-sm text-suave">Este culto já passou. A escala fica guardada para consulta e para duplicar.</p>}
        {repetidos.map((x) => (
          <p key={x.membro} role="status" className="flex items-start gap-2 rounded-campo bg-alerta-fundo px-4 py-3 text-sm text-alerta">
            <Warning size={18} className="mt-0.5 shrink-0" />
            {porId(x.membro)?.nome ?? 'Uma pessoa'} está em {x.funcoes.join(' e ')} neste culto.
          </p>
        ))}
      </header>

      <section aria-labelledby="t-funcoes" className="grid gap-4">
        <h2 id="t-funcoes" className="text-xl font-semibold">
          Quem serve
        </h2>
        {e.funcoes.length === 0 ? (
          <p className="rounded-cartao border border-dashed border-linha p-8 text-center text-suave">Nenhuma função nesta escala. Acrescente a primeira logo abaixo.</p>
        ) : (
          <ul className="cartao">
            {e.funcoes.map((f, i) => {
              const choques = choquesCom(e, escalas, f.membro)
              const rot = rotulos[f.resposta]
              return (
                <li key={`${f.funcao}-${i}`} className="grid gap-x-4 gap-y-3 px-5 py-4 not-last:border-b not-last:border-linha md:grid-cols-[11rem_minmax(0,1fr)_15rem] md:items-center md:px-6">
                  <p className="font-medium text-suave">{f.funcao}</p>
                  <div className="grid min-w-0 gap-1">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar nome={porId(f.membro)?.nome ?? '?'} tamanho={34} />
                      <label className="sr-only" htmlFor={`${campo}-${i}`}>
                        Pessoa em {f.funcao}
                      </label>
                      <select
                        id={`${campo}-${i}`}
                        value={f.membro}
                        onChange={(ev) => {
                          const anterior = f
                          ajustar(e.id, i, { membro: ev.target.value, resposta: 'pendente' })
                          avisar(`${f.funcao}: convite enviado para ${primeiro(ev.target.value)}`, () => ajustar(e.id, i, { membro: anterior.membro, resposta: anterior.resposta }))
                        }}
                        className="min-h-11 max-w-80 min-w-0 flex-1 truncate rounded-campo bg-transparent pr-2 text-base font-semibold hover:bg-superficie-2"
                      >
                        {!porId(f.membro) && <option value={f.membro}>Pessoa removida</option>}
                        <OpcoesDePessoas membros={membros} />
                      </select>
                    </div>
                    {choques.length > 0 && (
                      <p className="flex items-center gap-1.5 text-sm text-alerta">
                        <Warning size={16} className="shrink-0" /> Também está escalada em {choques.map((c) => c.culto).join(', ')}, no mesmo horário.
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 md:flex-nowrap md:justify-end">
                    <Etiqueta tom={rot.tom}>{rot.texto}</Etiqueta>
                    {f.resposta !== 'confirmado' && (
                      <button
                        type="button"
                        aria-label={`Marcar ${f.funcao} como confirmado`}
                        title="Confirmou por outro meio"
                        onClick={() => {
                          const antes = f.resposta
                          ajustar(e.id, i, { resposta: 'confirmado' })
                          avisar(`${primeiro(f.membro)} confirmado em ${f.funcao}`, () => ajustar(e.id, i, { resposta: antes }))
                        }}
                        className="grid size-11 place-items-center rounded-campo text-suave hover:bg-ok-fundo hover:text-ok"
                      >
                        <CheckCircle size={20} />
                      </button>
                    )}
                    {f.resposta !== 'recusou' && (
                      <button
                        type="button"
                        aria-label={`Marcar que ${primeiro(f.membro)} não pode em ${f.funcao}`}
                        title="Avisou que não pode"
                        onClick={() => {
                          const antes = f.resposta
                          ajustar(e.id, i, { resposta: 'recusou' })
                          avisar(`${f.funcao} precisa de substituto`, () => ajustar(e.id, i, { resposta: antes }))
                        }}
                        className="grid size-11 place-items-center rounded-campo text-suave hover:bg-erro-fundo hover:text-erro"
                      >
                        <XCircle size={20} />
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Tirar a função ${f.funcao}`}
                      onClick={() => {
                        tirarFuncao(e.id, i)
                        avisar(`${f.funcao} saiu da escala`, () => devolverFuncao(e.id, i, f))
                      }}
                      className="grid size-11 place-items-center rounded-campo text-suave hover:bg-superficie-2 hover:text-erro"
                    >
                      <Trash size={18} />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        <div className="cartao grid gap-4 p-5 md:p-6">
          <h3 className="font-semibold">Acrescentar uma função</h3>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end">
            <Campo rotulo="Função" id={`${campo}-nova`}>
              <input id={`${campo}-nova`} list={`${campo}-funcoes`} value={novaFuncao} onChange={(ev) => setNovaFuncao(ev.target.value)} className="campo" placeholder="Ex.: Transmissão" />
            </Campo>
            <datalist id={`${campo}-funcoes`}>
              {FUNCOES_COMUNS.map((x) => (
                <option key={x} value={x} />
              ))}
            </datalist>
            <Campo rotulo="Pessoa" id={`${campo}-pessoa`}>
              <select id={`${campo}-pessoa`} value={novaPessoa} onChange={(ev) => setNovaPessoa(ev.target.value)} className="campo">
                <option value="">Escolha</option>
                <OpcoesDePessoas membros={membros} />
              </select>
            </Campo>
            <button type="button" className="botao botao-cheio" onClick={acrescentar}>
              <Plus size={18} weight="bold" /> Acrescentar
            </button>
          </div>
          {erroNova && <p className="text-sm text-erro">{erroNova}</p>}
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 border-t border-linha pt-6">
        <p className="text-sm text-suave">Excluir tira a escala do painel e do portal de quem estava nela.</p>
        <button type="button" className="botao botao-quieto text-erro" onClick={() => setExcluir(true)}>
          <Trash size={18} /> Excluir escala
        </button>
      </section>

      <Dialogo aberto={excluir} aoFechar={() => setExcluir(false)} titulo="Excluir esta escala?">
        <p className="leading-relaxed text-suave">
          A escala do {e.culto} de {formatar.dataCurta(e.inicio)} sai do painel, e {pessoas(new Set(e.funcoes.map((f) => f.membro)).size)} deixam de ver o convite no portal.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="botao botao-quieto" onClick={() => setExcluir(false)}>
            Manter
          </button>
          <button
            type="button"
            className="botao bg-erro text-neve hover:opacity-90"
            onClick={() => {
              remover(e.id)
              avisar('Escala excluída', () => restaurar(e))
              navegar('/painel/escalas')
            }}
          >
            Excluir
          </button>
        </div>
      </Dialogo>
    </div>
  )
}

type Linha = { funcao: string; membro: string }
type Ficha = { culto: string; data: string; hora: string; funcoes: Linha[] }

export function EscalaForm() {
  const { id: idDaEscala } = useParams()
  const [busca] = useSearchParams()
  const { escalas, porId, salvar } = useEscalas()
  const { membros } = useMembros()
  const avisar = useToque()
  const navegar = useNavigate()
  const id = useId()
  const existente = porId(idDaEscala)
  const origem = existente ? undefined : porId(busca.get('de') ?? undefined)
  const base = existente ?? origem
  const dataBase = existente ? existente.inicio : origem ? new Date(origem.inicio.getTime() + 7 * 864e5) : null
  const rascunho = useRascunho<Ficha>(
    existente ? `escala:${existente.id}` : origem ? `escala:nova:${origem.id}` : 'escala:nova',
    {
      culto: base?.culto ?? '',
      data: dataBase ? chaveDoDia(dataBase) : '',
      hora: dataBase ? horaDe(dataBase) : '10:00',
      funcoes: base ? base.funcoes.map((f) => ({ funcao: f.funcao, membro: f.membro })) : [{ funcao: 'Direção do culto', membro: '' }],
    },
  )
  const [erros, setErros] = useState<Record<string, string>>({})
  const [copiar, setCopiar] = useState('')
  const f = rascunho.valor

  if (idDaEscala && !existente) return <Navigate to="/painel/escalas" replace />

  const mudarLinha = (i: number, parte: Partial<Linha>) => rascunho.mudar({ funcoes: f.funcoes.map((l, j) => (j === i ? { ...l, ...parte } : l)) })
  const cultos = [...new Set(escalas.map((e) => e.culto))]
  const repetidas = f.funcoes.filter((l, i) => l.membro && f.funcoes.findIndex((x) => x.membro === l.membro) !== i).length

  const enviar = () => {
    const achados: Record<string, string> = {}
    if (f.culto.trim().length < 3) achados.culto = 'Escreva o nome do culto.'
    if (!f.data) achados.data = 'Escolha a data.'
    if (f.funcoes.length === 0) achados.funcoes = 'Acrescente pelo menos uma função.'
    else if (f.funcoes.some((l) => !l.funcao.trim() || !l.membro)) achados.funcoes = 'Cada função precisa de nome e de alguém para servir.'
    setErros(achados)
    if (Object.keys(achados).length) return
    const funcoes = f.funcoes.map((l) => {
      // quem já tinha respondido mantém a resposta se continuou na mesma função
      const antes = existente?.funcoes.find((x) => x.funcao === l.funcao.trim() && x.membro === l.membro)
      return { funcao: l.funcao.trim(), membro: l.membro, resposta: antes?.resposta ?? ('pendente' as Resposta) }
    })
    const novoId = salvar({ id: existente?.id, culto: f.culto.trim(), inicio: new Date(`${f.data}T${f.hora || '10:00'}`), funcoes })
    rascunho.descartar()
    const convidados = new Set(funcoes.filter((x) => x.resposta === 'pendente').map((x) => x.membro)).size
    avisar(existente ? 'Escala atualizada' : `Escala criada. Convite enviado a ${pessoas(convidados)}`)
    navegar(`/painel/escalas/${novoId}`)
  }

  return (
    <PaginaDeCadastro
      voltar={existente ? `/painel/escalas/${existente.id}` : '/painel/escalas'}
      rotuloVoltar={existente ? existente.culto : 'Escalas'}
      titulo={existente ? 'Editar escala' : origem ? 'Duplicar escala' : 'Nova escala'}
      guardadoEm={rascunho.guardadoEm}
      aoDescartar={() => {
        rascunho.descartar()
        setErros({})
      }}
      aoSalvar={enviar}
      rotuloSalvar={existente ? 'Salvar alterações' : 'Criar e enviar convites'}
      erros={Object.values(erros)}
    >
      <Secao titulo="O culto">
        <Campo rotulo="Nome do culto" id={`${id}-culto`} erro={erros.culto}>
          <input id={`${id}-culto`} list={`${id}-cultos`} value={f.culto} maxLength={60} onChange={(e) => rascunho.mudar({ culto: e.target.value })} className="campo" aria-invalid={!!erros.culto} placeholder="Ex.: Culto da família" />
        </Campo>
        <datalist id={`${id}-cultos`}>
          {cultos.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo rotulo="Data" id={`${id}-data`} erro={erros.data}>
            <input id={`${id}-data`} type="date" value={f.data} onChange={(e) => rascunho.mudar({ data: e.target.value })} className="campo num" aria-invalid={!!erros.data} />
          </Campo>
          <Campo rotulo="Horário" id={`${id}-hora`}>
            <input id={`${id}-hora`} type="time" value={f.hora} onChange={(e) => rascunho.mudar({ hora: e.target.value })} className="campo num" />
          </Campo>
        </div>
      </Secao>

      <Secao titulo="Funções e quem serve" nota="Cada pessoa recebe o convite no portal e responde por lá. Quem continuar na mesma função mantém a resposta que já deu.">
        {!existente && escalas.length > 0 && (
          <div className="flex flex-wrap items-end gap-3 rounded-campo bg-superficie-2 p-4">
            <div className="grid min-w-0 flex-1 basis-56 grid-cols-[minmax(0,1fr)] gap-2">
              <label htmlFor={`${id}-copiar`} className="text-sm font-medium">
                Começar a partir de outra escala
              </label>
              <select id={`${id}-copiar`} value={copiar} onChange={(e) => setCopiar(e.target.value)} className="campo">
                <option value="">Escolha um culto</option>
                {escalas.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.culto}, {formatar.dataCurta(e.inicio)}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className="botao botao-contorno"
              disabled={!copiar}
              onClick={() => {
                const de = porId(copiar)
                if (!de) return
                rascunho.mudar({ funcoes: de.funcoes.map((x) => ({ funcao: x.funcao, membro: x.membro })), culto: f.culto || de.culto })
                avisar(`${de.funcoes.length} funções copiadas`)
              }}
            >
              <Copy size={18} /> Copiar funções
            </button>
          </div>
        )}

        <datalist id={`${id}-funcoes`}>
          {FUNCOES_COMUNS.map((x) => (
            <option key={x} value={x} />
          ))}
        </datalist>
        <ol className="grid grid-cols-[minmax(0,1fr)] gap-3">
          {f.funcoes.map((l, i) => (
            <li key={i} className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-campo border border-linha p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-center">
              <label className="sr-only" htmlFor={`${id}-f-${i}`}>
                Função {i + 1}
              </label>
              <input id={`${id}-f-${i}`} list={`${id}-funcoes`} value={l.funcao} onChange={(e) => mudarLinha(i, { funcao: e.target.value })} className="campo" placeholder="Função" />
              <label className="sr-only" htmlFor={`${id}-p-${i}`}>
                Quem serve em {l.funcao || `função ${i + 1}`}
              </label>
              <select id={`${id}-p-${i}`} value={l.membro} onChange={(e) => mudarLinha(i, { membro: e.target.value })} className="campo">
                <option value="">Quem serve</option>
                <OpcoesDePessoas membros={membros} />
              </select>
              <button
                type="button"
                aria-label={`Tirar ${l.funcao || `função ${i + 1}`}`}
                onClick={() => rascunho.mudar({ funcoes: f.funcoes.filter((_, j) => j !== i) })}
                className="grid size-11 place-items-center justify-self-end rounded-campo text-suave hover:bg-superficie-2 hover:text-erro"
              >
                <Trash size={18} />
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="botao botao-contorno justify-self-start" onClick={() => rascunho.mudar({ funcoes: [...f.funcoes, { funcao: '', membro: '' }] })}>
          <Plus size={18} weight="bold" /> Acrescentar função
        </button>
        {repetidas > 0 && (
          <p className="flex items-center gap-2 text-sm text-alerta">
            <Warning size={18} /> Há pessoa escalada em mais de uma função. Pode salvar assim, se for de propósito.
          </p>
        )}
        {erros.funcoes && <p className="text-sm text-erro">{erros.funcoes}</p>}
      </Secao>
    </PaginaDeCadastro>
  )
}
