import { ArrowRight, CalendarPlus, Copy, PaperPlaneTilt, PencilSimple, Plus, Trash, UsersThree, Warning, X } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { QuadroDaEscala } from '../componentes/QuadroDaEscala'
import { useToque } from '../componentes/Toque'
import { Avatar, Campo, Dialogo, Etiqueta, Segmentado } from '../componentes/ui'
import type { Escala, Resposta } from '../data/igreja'
import { useIgreja } from '../lib/cadastroIgreja'
import { useEquipes, useEscalas, useMembros } from '../lib/dados'
import { chaveDoDia, formatar, relativo } from '../lib/datas'
import { agruparPorCulto, jaPassou, repetidosNa, resumoDaEscala, rotulosDeResposta } from '../lib/escalas'
import { useRascunho, useTemRascunho } from '../lib/rascunho'
import { AvisoDeRascunho, PaginaDeCadastro, Secao, TopoDeDetalhe } from './cadastro'

const pessoas = (n: number) => `${n} ${n === 1 ? 'pessoa' : 'pessoas'}`
const horaDe = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
const TODAS = 'todas'

/** Uma linha de quadradinhos: cada pessoa escalada com a cor da resposta. */
function Respostas({ escala }: { escala: Escala }) {
  return (
    <ul className="flex flex-wrap gap-1" aria-label="Respostas de quem foi escalado">
      {escala.funcoes.map((f, i) => (
        <li key={`${f.funcao}-${i}`} title={`${f.funcao}: ${rotulosDeResposta[f.resposta].texto}`} className={`size-4 rounded-[4px] ${rotulosDeResposta[f.resposta].quadro}`}>
          <span className="sr-only">
            {f.funcao}: {rotulosDeResposta[f.resposta].texto}
          </span>
        </li>
      ))}
    </ul>
  )
}

export function Escalas() {
  const { escalas } = useEscalas()
  const { equipes, porId: equipePorId } = useEquipes()
  const { porId } = useMembros()
  const rascunho = useTemRascunho('escala:nova')
  const [vista, setVista] = useState<'proximas' | 'passadas'>('proximas')
  const [equipe, setEquipe] = useState(TODAS)
  const daEquipe = escalas.filter((e) => equipe === TODAS || e.equipe === equipe)
  const proximas = daEquipe.filter((e) => !jaPassou(e))
  const passadas = daEquipe.filter((e) => jaPassou(e)).reverse()
  const cultos = agruparPorCulto(vista === 'proximas' ? proximas : passadas)
  const total = proximas.reduce((s, e) => s + e.funcoes.length, 0)
  const confirmados = proximas.reduce((s, e) => s + resumoDaEscala(e).confirmados, 0)
  const pendentes = proximas.reduce((s, e) => s + resumoDaEscala(e).pendentes, 0)
  const recusas = proximas.flatMap((e) => e.funcoes.map((f, i) => ({ e, f, i })).filter(({ f }) => f.resposta === 'recusou'))

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">Escalas</h1>
          <p className="mt-1 max-w-2xl text-suave">Cada equipe tem a sua escala em cada culto, com quantas pessoas precisar em cada divisão. O líder da equipe também monta a dele pelo portal do membro.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/painel/escalas/equipes" className="botao botao-contorno">
            <UsersThree size={18} /> Equipes
          </Link>
          <Link to="/painel/escalas/nova" className="botao botao-cheio">
            <Plus size={18} weight="bold" /> Nova escala
          </Link>
        </div>
      </header>

      <AvisoDeRascunho em={rascunho} texto="Você começou uma escala e não salvou" para="/painel/escalas/nova" />

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-cartao border border-linha bg-linha lg:grid-cols-4">
        {[
          { rotulo: 'Escalas por vir', valor: String(proximas.length) },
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
                      {equipePorId(e.equipe)?.nome}: {f.funcao}
                    </span>
                    <span className="num block text-sm text-suave">
                      {porId(f.membro)?.nome ?? 'Pessoa removida'} não pode · {e.culto}, <span className="first-letter:uppercase">{formatar.diaSemana(e.inicio)}</span> às {formatar.hora(e.inicio)}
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

      <div className="grid gap-3">
        <div className="sem-barra -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filtrar por equipe">
          {[{ id: TODAS, nome: 'Todas as equipes' }, ...equipes].map((q) => (
            <button
              key={q.id}
              type="button"
              aria-pressed={equipe === q.id}
              onClick={() => setEquipe(q.id)}
              className={`botao shrink-0 whitespace-nowrap ${equipe === q.id ? 'botao-cheio' : 'botao-contorno'}`}
            >
              {q.nome}
            </button>
          ))}
        </div>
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
      </div>

      <p className="-mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-suave" aria-hidden="true">
        {Object.values(rotulosDeResposta).map((r) => (
          <span key={r.texto} className="flex items-center gap-1.5">
            <span className={`size-4 rounded-[4px] ${r.quadro}`} /> {r.texto}
          </span>
        ))}
      </p>

      {cultos.length === 0 ? (
        <div className="rounded-cartao border border-dashed border-linha p-8 text-center">
          <p className="text-suave">{vista === 'proximas' ? 'Nenhuma escala montada para os próximos cultos.' : 'Nenhuma escala de cultos passados.'}</p>
          {vista === 'proximas' && (
            <Link to={`/painel/escalas/nova${equipe !== TODAS ? `?equipe=${equipe}` : ''}`} className="botao botao-contorno mt-4">
              <CalendarPlus size={18} /> Montar uma escala
            </Link>
          )}
        </div>
      ) : (
        <ul className="grid gap-5">
          {cultos.map((c) => {
            const faltam = equipe === TODAS ? equipes.filter((q) => !c.escalas.some((e) => e.equipe === q.id)) : []
            const prefixo = `culto=${encodeURIComponent(c.culto)}&data=${chaveDoDia(c.inicio)}&hora=${horaDe(c.inicio)}`
            return (
              <li key={`${c.culto}-${c.inicio.getTime()}`} className="cartao overflow-hidden">
                <div className="flex flex-wrap items-center gap-4 border-b border-linha px-5 py-4 md:px-6">
                  <span className="grid w-14 shrink-0 justify-items-center rounded-campo bg-tom py-2 text-primaria">
                    <span className="num text-2xl leading-none font-semibold">{formatar.dia(c.inicio)}</span>
                    <span className="text-xs font-medium uppercase">{formatar.mesCurto(c.inicio)}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-semibold">{c.culto}</span>
                    <span className="num block text-sm text-suave">
                      <span className="first-letter:uppercase">{formatar.diaSemana(c.inicio)}</span>, {formatar.hora(c.inicio)} · {relativo(c.inicio)}
                    </span>
                  </span>
                </div>
                <ul>
                  {c.escalas.map((e) => {
                    const r = resumoDaEscala(e)
                    const eq = equipePorId(e.equipe)
                    return (
                      <li key={e.id} className="not-last:border-b not-last:border-linha">
                        <Link to={`/painel/escalas/${e.id}`} className="grid gap-2 px-5 py-3 hover:bg-superficie-2 sm:grid-cols-[12rem_minmax(0,1fr)_auto] sm:items-center md:px-6">
                          <span className="min-w-0">
                            <span className="block font-semibold">{eq?.nome ?? 'Equipe removida'}</span>
                            {eq && <span className="block truncate text-sm text-suave">Líder: {porId(eq.lider)?.nome ?? 'sem líder'}</span>}
                          </span>
                          <Respostas escala={e} />
                          <span className="flex flex-wrap items-center gap-2 text-sm">
                            <span className="num text-suave">
                              <span className="font-semibold text-tinta">{r.confirmados}</span> de {r.total}
                            </span>
                            {r.recusas > 0 && <Etiqueta tom="erro">{r.recusas === 1 ? '1 recusa' : `${r.recusas} recusas`}</Etiqueta>}
                            {repetidosNa(e).length > 0 && <Etiqueta tom="alerta">Pessoa repetida</Etiqueta>}
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
                {vista === 'proximas' && faltam.length > 0 && (
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-linha bg-superficie-2 px-5 py-3 text-sm md:px-6">
                    <span className="text-suave">Sem escala neste culto:</span>
                    {faltam.map((q) => (
                      <Link key={q.id} to={`/painel/escalas/nova?equipe=${q.id}&${prefixo}`} className="inline-flex min-h-8 items-center gap-1 font-medium text-primaria">
                        <Plus size={14} weight="bold" /> {q.nome}
                      </Link>
                    ))}
                  </p>
                )}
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
  const { porId: escalaPorId, remover, restaurar } = useEscalas()
  const { porId: equipePorId } = useEquipes()
  const { porId } = useMembros()
  const avisar = useToque()
  const navegar = useNavigate()
  const [excluir, setExcluir] = useState(false)
  const e = escalaPorId(id)
  if (!e) return <Navigate to="/painel/escalas" replace />

  const equipe = equipePorId(e.equipe)
  const r = resumoDaEscala(e)
  const repetidos = repetidosNa(e)
  const passou = jaPassou(e)
  const pendentes = e.funcoes.filter((f) => f.resposta === 'pendente')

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
            <p className="text-lg font-semibold text-primaria">
              {equipe ? (
                <Link to={`/painel/escalas/equipes/${equipe.id}`} className="hover:underline">
                  Equipe {equipe.nome}
                </Link>
              ) : (
                'Equipe removida'
              )}
            </p>
            <h1 className="mt-1 text-3xl font-semibold md:text-4xl">{e.culto}</h1>
            <p className="num mt-2 text-lg text-suave">
              <span className="first-letter:uppercase">{formatar.dataLonga(e.inicio)}</span>, às {formatar.hora(e.inicio)} · {relativo(e.inicio)}
            </p>
            {equipe && (
              <p className="mt-3 flex items-center gap-2 text-sm text-suave">
                <Avatar nome={porId(equipe.lider)?.nome ?? '?'} tamanho={28} />
                Líder: <span className="font-medium text-tinta">{porId(equipe.lider)?.nome ?? 'sem líder'}</span>
                {equipe.colider && <span>· colíder {porId(equipe.colider)?.nome}</span>}
              </p>
            )}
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
            { rotulo: 'Pessoas escaladas', valor: String(r.total) },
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
            {porId(x.membro)?.nome ?? 'Uma pessoa'} está em {x.funcoes.join(' e ')} nesta escala.
          </p>
        ))}
      </header>

      <section aria-labelledby="t-divisoes" className="grid gap-4">
        <div>
          <h2 id="t-divisoes" className="text-xl font-semibold">
            Quem serve em cada divisão
          </h2>
          <p className="mt-1 text-sm text-suave">Cada divisão aceita quantas pessoas precisar. Quem entra recebe o convite no portal.</p>
        </div>
        <QuadroDaEscala escala={e} equipe={equipe} travada={passou} />
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 border-t border-linha pt-6">
        <p className="text-sm text-suave">Excluir tira a escala do painel e do portal de quem estava nela.</p>
        <button type="button" className="botao botao-quieto text-erro" onClick={() => setExcluir(true)}>
          <Trash size={18} /> Excluir escala
        </button>
      </section>

      <Dialogo aberto={excluir} aoFechar={() => setExcluir(false)} titulo="Excluir esta escala?">
        <p className="leading-relaxed text-suave">
          A escala da equipe {equipe?.nome ?? ''} no {e.culto} de {formatar.dataCurta(e.inicio)} sai do painel, e {pessoas(new Set(e.funcoes.map((f) => f.membro)).size)} deixam de ver o convite no portal.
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
type Ficha = { equipe: string; culto: string; data: string; hora: string; funcoes: Linha[] }

export function EscalaForm() {
  const igreja = useIgreja()
  const { id: idDaEscala } = useParams()
  const [busca] = useSearchParams()
  const { escalas, porId, salvar } = useEscalas()
  const { equipes, porId: equipePorId } = useEquipes()
  const { membros, porId: membroPorId } = useMembros()
  const avisar = useToque()
  const navegar = useNavigate()
  const id = useId()
  const existente = porId(idDaEscala)
  const origem = existente ? undefined : porId(busca.get('de') ?? undefined)
  const base = existente ?? origem
  const dataBase = existente ? existente.inicio : origem ? new Date(origem.inicio.getTime() + 7 * 864e5) : null
  const rascunho = useRascunho<Ficha>(existente ? `escala:${existente.id}` : origem ? `escala:nova:${origem.id}` : 'escala:nova', {
    equipe: base?.equipe ?? busca.get('equipe') ?? '',
    culto: base?.culto ?? busca.get('culto') ?? '',
    data: dataBase ? chaveDoDia(dataBase) : (busca.get('data') ?? ''),
    hora: dataBase ? horaDe(dataBase) : (busca.get('hora') ?? '10:00'),
    funcoes: base ? base.funcoes.map((f) => ({ funcao: f.funcao, membro: f.membro })) : [],
  })
  const [erros, setErros] = useState<Record<string, string>>({})
  const [novaDivisao, setNovaDivisao] = useState('')
  const f = rascunho.valor

  if (idDaEscala && !existente) return <Navigate to="/painel/escalas" replace />

  const equipe = equipePorId(f.equipe)
  const ordem = [...membros].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  const daEquipe = ordem.filter((m) => equipe?.membros.includes(m.id))
  const outras = ordem.filter((m) => !equipe?.membros.includes(m.id) && m.situacao !== 'Visitante')
  const divisoes = [...(equipe?.divisoes ?? [])]
  for (const l of f.funcoes) if (!divisoes.includes(l.funcao)) divisoes.push(l.funcao)
  const anteriores = escalas.filter((e) => e.equipe === f.equipe && e.id !== existente?.id).reverse()
  const nomesDeCulto = [...new Set([...igreja.cultos.map((c) => c.nome), ...escalas.map((e) => e.culto)])]

  const enviar = () => {
    const achados: Record<string, string> = {}
    if (!equipe) achados.equipe = 'Escolha a equipe.'
    if (f.culto.trim().length < 3) achados.culto = 'Escreva o nome do culto.'
    if (!f.data) achados.data = 'Escolha a data.'
    if (equipe && f.data && !existente) {
      const inicio = new Date(`${f.data}T${f.hora || '10:00'}`).getTime()
      if (escalas.some((e) => e.equipe === equipe.id && e.inicio.getTime() === inicio)) achados.data = `A equipe ${equipe.nome} já tem escala neste dia e horário.`
    }
    if (f.funcoes.length === 0) achados.funcoes = 'Ponha pelo menos uma pessoa em alguma divisão.'
    setErros(achados)
    if (Object.keys(achados).length) return
    const funcoes = f.funcoes.map((l) => {
      // quem já tinha respondido mantém a resposta se continuou na mesma divisão
      const antes = existente?.funcoes.find((x) => x.funcao === l.funcao && x.membro === l.membro)
      return { funcao: l.funcao, membro: l.membro, resposta: antes?.resposta ?? ('pendente' as Resposta) }
    })
    const novoId = salvar({ id: existente?.id, equipe: f.equipe, culto: f.culto.trim(), inicio: new Date(`${f.data}T${f.hora || '10:00'}`), funcoes })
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
      <Secao titulo="Equipe e culto">
        <Campo rotulo="Equipe" id={`${id}-equipe`} erro={erros.equipe}>
          <select id={`${id}-equipe`} value={f.equipe} onChange={(e) => rascunho.mudar({ equipe: e.target.value })} className="campo" aria-invalid={!!erros.equipe} disabled={!!existente}>
            <option value="">Escolha a equipe</option>
            {equipes.map((q) => (
              <option key={q.id} value={q.id}>
                {q.nome}
              </option>
            ))}
          </select>
        </Campo>
        <Campo rotulo="Culto" id={`${id}-culto`} erro={erros.culto}>
          <input id={`${id}-culto`} list={`${id}-cultos`} value={f.culto} maxLength={60} onChange={(e) => rascunho.mudar({ culto: e.target.value })} className="campo" aria-invalid={!!erros.culto} placeholder="Ex.: Culto da família" />
        </Campo>
        <datalist id={`${id}-cultos`}>
          {nomesDeCulto.map((c) => (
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

      <Secao titulo="Quem serve em cada divisão" nota="Ponha quantas pessoas precisar em cada divisão. Cada uma recebe o convite no portal e responde por lá.">
        {!equipe ? (
          <p className="rounded-campo bg-superficie-2 px-4 py-3 text-suave">Escolha a equipe para ver as divisões dela.</p>
        ) : (
          <>
            {anteriores.length > 0 && !existente && (
              <div className="flex flex-wrap items-center gap-3 rounded-campo bg-superficie-2 p-4">
                <span className="text-sm">Repetir quem serviu na última escala da equipe ({anteriores[0].culto}, {formatar.dataCurta(anteriores[0].inicio)})?</span>
                <button
                  type="button"
                  className="botao botao-contorno"
                  onClick={() => {
                    rascunho.mudar({ funcoes: anteriores[0].funcoes.map((x) => ({ funcao: x.funcao, membro: x.membro })) })
                    avisar(`${pessoas(anteriores[0].funcoes.length)} copiadas`)
                  }}
                >
                  <Copy size={18} /> Copiar
                </button>
              </div>
            )}
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
              {divisoes.map((divisao, d) => {
                const nela = f.funcoes.map((l, i) => ({ ...l, i })).filter((l) => l.funcao === divisao)
                return (
                  <li key={divisao} className="grid content-start gap-2 rounded-campo border border-linha p-3">
                    <p className="font-medium">{divisao}</p>
                    {nela.length > 0 && (
                      <ul className="flex flex-wrap gap-2">
                        {nela.map((l) => (
                          <li key={`${l.membro}-${l.i}`} className="flex items-center gap-1 rounded-[4px] bg-tom py-1 pr-1 pl-3 text-sm font-medium text-primaria">
                            {membroPorId(l.membro)?.nome ?? 'Pessoa removida'}
                            <button
                              type="button"
                              aria-label={`Tirar ${membroPorId(l.membro)?.nome ?? 'pessoa'} de ${divisao}`}
                              onClick={() => rascunho.mudar({ funcoes: f.funcoes.filter((_, j) => j !== l.i) })}
                              className="grid size-8 place-items-center rounded-[4px] hover:bg-superficie"
                            >
                              <X size={14} weight="bold" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <label htmlFor={`${id}-d-${d}`} className="sr-only">
                      Pôr alguém em {divisao}
                    </label>
                    <select
                      id={`${id}-d-${d}`}
                      value=""
                      onChange={(e) => e.target.value && rascunho.mudar({ funcoes: [...f.funcoes, { funcao: divisao, membro: e.target.value }] })}
                      className="campo"
                    >
                      <option value="">{nela.length ? '+ Mais uma pessoa' : '+ Escolher quem serve'}</option>
                      {daEquipe.length > 0 && (
                        <optgroup label={`Equipe ${equipe.nome}`}>
                          {daEquipe.map((m) => (
                            <option key={m.id} value={m.id} disabled={nela.some((l) => l.membro === m.id)}>
                              {m.nome}
                            </option>
                          ))}
                        </optgroup>
                      )}
                      <optgroup label="Outras pessoas da igreja">
                        {outras.map((m) => (
                          <option key={m.id} value={m.id} disabled={nela.some((l) => l.membro === m.id)}>
                            {m.nome}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </li>
                )
              })}
            </ul>
            <div className="flex flex-wrap items-end gap-3">
              <div className="grid min-w-0 flex-1 basis-56 gap-2">
                <label htmlFor={`${id}-nova`} className="text-sm font-medium">
                  Divisão só para este culto
                </label>
                <input id={`${id}-nova`} value={novaDivisao} onChange={(e) => setNovaDivisao(e.target.value)} className="campo" placeholder="Ex.: Batismo, Santa ceia" />
              </div>
              <button
                type="button"
                className="botao botao-contorno"
                disabled={novaDivisao.trim().length < 2 || divisoes.includes(novaDivisao.trim())}
                onClick={() => {
                  const membro = equipe.lider
                  rascunho.mudar({ funcoes: [...f.funcoes, { funcao: novaDivisao.trim(), membro }] })
                  avisar(`${novaDivisao.trim()} entrou com ${membroPorId(membro)?.nome.split(' ')[0] ?? 'o líder'}; troque se precisar`)
                  setNovaDivisao('')
                }}
              >
                <Plus size={18} weight="bold" /> Acrescentar divisão
              </button>
            </div>
          </>
        )}
        {erros.funcoes && <p className="text-sm text-erro">{erros.funcoes}</p>}
      </Secao>
    </PaginaDeCadastro>
  )
}
