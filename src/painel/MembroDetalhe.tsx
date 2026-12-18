import { Baby, Cake, CalendarBlank, EnvelopeSimple, HandsPraying, MapPin, PencilSimple, Phone, Trash, WhatsappLogo } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Foto } from '../componentes/Foto'
import { useToque } from '../componentes/Toque'
import { Avatar, Dialogo, Etiqueta } from '../componentes/ui'
import { GRUPOS } from '../data/igreja'
import { idade } from '../lib/criancas'
import { gruposDe, podeVer, useCriancas, useEscalas, useEventos, useGrupos, useMembros, usePedidos } from '../lib/dados'
import { formatar } from '../lib/datas'
import { chaveDaChamada, quandoSeReune, resumoDoGrupo } from '../lib/grupos'
import { useTemRascunho } from '../lib/rascunho'
import { AvisoDeRascunho, TopoDeDetalhe } from './cadastro'

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const tomDaSituacao = { Membro: 'primaria', Congregado: 'neutro', Visitante: 'alerta' } as const
const tomDaResposta = { confirmado: 'ok', pendente: 'alerta', recusou: 'erro' } as const
const textoDaResposta = { confirmado: 'Confirmou', pendente: 'Ainda não respondeu', recusou: 'Não pode' } as const
const textoDoPedido: Record<string, string> = { novo: 'Novo', acompanhando: 'Em acompanhamento', respondido: 'Respondido' }
const digitos = (t: string) => t.replace(/\D/g, '')
const dataDe = (dia: string) => new Date(`${dia}T12:00`)

export function MembroDetalhe() {
  const { id } = useParams()
  const { membros, porId, remover, restaurar } = useMembros()
  const { escalas } = useEscalas()
  const { eventos } = useEventos()
  const { grupos, chamadas } = useGrupos()
  const { pedidos } = usePedidos()
  const { criancas } = useCriancas()
  const rascunho = useTemRascunho(`membro:${id}`)
  const navegar = useNavigate()
  const avisar = useToque()
  const [removendo, setRemovendo] = useState(false)
  const m = porId(id ?? '')
  if (!m) return <Navigate to="/painel/membros" replace />

  const acessos = gruposDe(m)
  const servicos = escalas.flatMap((e) => e.funcoes.filter((f) => f.membro === m.id).map((f) => ({ escala: e, funcao: f })))
  const restritos = eventos.filter((e) => e.restrito?.length && podeVer(e, acessos) && e.inicio >= new Date())
  const aniversario = /^\d\d-\d\d$/.test(m.aniversario) ? `${Number(m.aniversario.slice(3))} de ${MESES[Number(m.aniversario.slice(0, 2)) - 1]}` : null
  const celula = grupos.find((g) => g.nome === m.grupo)
  const lidera = grupos.filter((g) => g.lider === m.id || g.colider === m.id)
  const reunioes = celula ? [...resumoDoGrupo(celula, membros, chamadas).datas].reverse().map((d) => ({ dia: d, chamada: chamadas[chaveDaChamada(celula.id, d)] })) : []
  const feitas = reunioes.filter((r) => r.chamada)
  const veio = feitas.filter((r) => r.chamada?.presentes.includes(m.id)).length
  const lider = celula ? porId(celula.lider) : undefined
  const meusPedidos = pedidos.filter((p) => p.membro === m.id)
  const filhos = criancas.filter((c) => c.responsaveis.includes(m.id))
  const tel = digitos(m.telefone)
  const contatos = [
    { Icone: Phone, valor: m.telefone, rotulo: 'Telefone' },
    { Icone: EnvelopeSimple, valor: m.email, rotulo: 'E-mail' },
    { Icone: MapPin, valor: m.endereco, rotulo: 'Endereço' },
    { Icone: Cake, valor: aniversario, rotulo: 'Aniversário' },
  ].filter((c) => c.valor)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <TopoDeDetalhe voltar="/painel/membros" rotuloVoltar="Membros">
        <Link to={`/painel/membros/${m.id}/editar`} className="botao botao-cheio">
          <PencilSimple size={18} /> Editar
        </Link>
      </TopoDeDetalhe>

      <AvisoDeRascunho em={rascunho} texto="Há alterações não salvas neste cadastro" para={`/painel/membros/${m.id}/editar`} />

      <header className="flex flex-wrap items-center gap-5">
        {m.foto ? <Foto chave={m.foto} alt={`Foto de ${m.nome}`} proporcao="1/1" className="size-24 rounded-full" /> : <Avatar nome={m.nome} tamanho={96} />}
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-semibold md:text-4xl">{m.nome}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Etiqueta tom={tomDaSituacao[m.situacao]}>{m.situacao}</Etiqueta>
            {m.lider && <Etiqueta tom="ok">Liderança</Etiqueta>}
            {m.batizado && <Etiqueta>Batizado</Etiqueta>}
            <span className="num text-sm text-suave">Na igreja desde {m.desde}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`tel:${tel}`} className="botao botao-contorno">
            <Phone size={18} /> Ligar
          </a>
          <a href={`https://wa.me/55${tel}`} target="_blank" rel="noreferrer" className="botao botao-contorno">
            <WhatsappLogo size={18} /> WhatsApp
          </a>
          {m.email && (
            <a href={`mailto:${m.email}`} className="botao botao-contorno" aria-label={`E-mail para ${m.nome}`}>
              <EnvelopeSimple size={18} />
            </a>
          )}
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid content-start gap-6">
          <section className="cartao overflow-hidden">
            {celula ? (
              <div className="grid sm:grid-cols-[12rem_minmax(0,1fr)]">
                <Foto chave={celula.foto ?? 'celula'} alt="" className="aspect-video sm:aspect-auto sm:h-full" />
                <div className="grid gap-4 p-5 md:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm text-suave">Célula</p>
                      <Link to={`/painel/grupos/${celula.id}`} className="text-xl font-semibold hover:underline">
                        {celula.nome}
                      </Link>
                      <p className="num text-sm text-suave">
                        {quandoSeReune(celula)} · {celula.bairro ?? celula.local}
                      </p>
                    </div>
                    {celula.lider === m.id ? <Etiqueta tom="ok">Lidera esta célula</Etiqueta> : lider && <span className="text-sm text-suave">Líder: {lider.nome}</span>}
                  </div>
                  <div>
                    <p className="num text-sm">
                      <span className="text-2xl font-semibold">{feitas.length ? `${veio} de ${feitas.length}` : 'Sem chamadas'}</span>
                      {feitas.length > 0 && <span className="text-suave"> reuniões com chamada nas últimas semanas</span>}
                    </p>
                    <ol className="mt-3 flex flex-wrap gap-2" aria-label="Presença nas últimas reuniões">
                      {reunioes.map((r) => {
                        const presente = r.chamada?.presentes.includes(m.id)
                        const rotulo = `${formatar.dataCurta(dataDe(r.dia))}: ${!r.chamada ? 'sem chamada' : presente ? 'veio' : 'faltou'}`
                        return <li key={r.dia} title={rotulo} aria-label={rotulo} className={`size-6 rounded-[4px] ${!r.chamada ? 'border border-dashed border-linha' : presente ? 'bg-primaria' : 'bg-erro-fundo ring-1 ring-erro/40 ring-inset'}`} />
                      })}
                    </ol>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-5 md:p-6">
                <h2 className="text-lg font-semibold">Célula</h2>
                <p className="mt-1 text-suave">Ainda não participa de nenhuma célula.</p>
                <Link to="/painel/grupos" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-primaria">
                  Ver as células
                </Link>
              </div>
            )}
          </section>

          <section className="cartao p-5 md:p-6">
            <h2 className="text-lg font-semibold">Escalas</h2>
            {servicos.length === 0 ? (
              <p className="mt-2 text-suave">{m.ministerios.length ? 'Não está em nenhuma escala das próximas semanas.' : 'Ainda não serve em um ministério.'}</p>
            ) : (
              <ul className="mt-3">
                {servicos.map(({ escala, funcao }, i) => (
                  <li key={i} className="flex flex-wrap items-center justify-between gap-2 border-b border-linha py-3 last:border-b-0">
                    <div>
                      <p className="font-medium">{funcao.funcao}</p>
                      <p className="num text-sm text-suave">
                        {escala.culto} · <span className="first-letter:uppercase">{formatar.dataLonga(escala.inicio)}</span>
                      </p>
                    </div>
                    <Etiqueta tom={tomDaResposta[funcao.resposta]}>{textoDaResposta[funcao.resposta]}</Etiqueta>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/painel/escalas" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-primaria">
              Abrir as escalas
            </Link>
          </section>

          {meusPedidos.length > 0 && (
            <section className="cartao p-5 md:p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <HandsPraying size={20} className="text-primaria" /> Pedidos de oração
              </h2>
              <ul className="mt-3">
                {meusPedidos.map((p) => (
                  <li key={p.id} className="grid gap-1 border-b border-linha py-3 last:border-b-0">
                    <p className="leading-relaxed">{p.privacidade === 'pastoral' ? 'Pedido reservado ao pastor.' : p.pedido}</p>
                    <p className="num text-sm text-suave">
                      {textoDoPedido[p.situacao] ?? p.situacao} · {p.diasAtras === 0 ? 'hoje' : p.diasAtras === 1 ? 'ontem' : `há ${p.diasAtras} dias`}
                    </p>
                  </li>
                ))}
              </ul>
              <Link to="/painel/oracao" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-primaria">
                Abrir os pedidos
              </Link>
            </section>
          )}

          <section className="cartao p-5 md:p-6">
            <h2 className="text-lg font-semibold">Acesso à agenda</h2>
            <p className="mt-1 text-sm text-suave">Além dos eventos públicos, esta pessoa vê o que é reservado aos grupos dela.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {acessos.length === 0 ? <span className="text-suave">Só eventos públicos.</span> : GRUPOS.filter((g) => acessos.includes(g.id)).map((g) => <Etiqueta key={g.id} tom="primaria">{g.nome}</Etiqueta>)}
            </div>
            {restritos.length > 0 && (
              <ul className="mt-4">
                {restritos.map((e) => (
                  <li key={e.id} className="border-t border-linha py-3">
                    <Link to={`/painel/agenda/${e.id}`} className="flex flex-wrap items-baseline justify-between gap-2 hover:text-primaria">
                      <span className="font-medium">{e.titulo}</span>
                      <span className="num text-sm text-suave">
                        {formatar.dataCurta(e.inicio)}, {formatar.hora(e.inicio)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {m.observacoes && (
            <section className="rounded-cartao bg-tom p-5 md:p-6">
              <h2 className="text-lg font-semibold">Observações da secretaria</h2>
              <p className="mt-2 leading-relaxed whitespace-pre-line">{m.observacoes}</p>
            </section>
          )}
        </div>

        <aside className="grid content-start gap-6 md:grid-cols-2 xl:grid-cols-1">
          <section className="cartao p-5 md:p-6">
            <h2 className="text-lg font-semibold">Contato</h2>
            <dl className="mt-3 grid gap-4">
              {contatos.map(({ Icone, valor, rotulo }) => (
                <div key={rotulo} className="flex items-start gap-3">
                  <Icone size={20} className="mt-0.5 shrink-0 text-suave" />
                  <div className="min-w-0">
                    <dt className="text-xs text-suave">{rotulo}</dt>
                    <dd className="num break-words">{valor}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </section>

          <section className="cartao p-5 md:p-6">
            <h2 className="text-lg font-semibold">Ministérios</h2>
            <div className="mt-3 flex flex-wrap gap-2">{m.ministerios.length ? m.ministerios.map((x) => <Etiqueta key={x}>{x}</Etiqueta>) : <span className="text-suave">Ainda não serve</span>}</div>
            {lidera.length > 0 && (
              <ul className="mt-4 grid gap-1 text-sm">
                {lidera.map((g) => (
                  <li key={g.id}>
                    {g.lider === m.id ? 'Lidera' : 'Colidera'} a célula{' '}
                    <Link to={`/painel/grupos/${g.id}`} className="font-semibold text-primaria hover:underline">
                      {g.nome}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {filhos.length > 0 && (
            <section className="cartao p-5 md:p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Baby size={20} className="text-primaria" /> Crianças
              </h2>
              <ul className="mt-3 grid gap-2">
                {filhos.map((c) => (
                  <li key={c.id}>
                    <Link to={`/painel/criancas/${c.id}`} className="flex items-center gap-3 rounded-campo p-2 hover:bg-superficie-2">
                      <Avatar nome={c.nome} tamanho={36} />
                      <span>
                        <span className="block font-medium">{c.nome}</span>
                        <span className="num block text-sm text-suave">
                          {idade(c.nascimento)} anos{c.alergias ? ' · tem alergia' : ''}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="cartao p-5 md:p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <CalendarBlank size={20} className="text-primaria" /> Cadastro
            </h2>
            <dl className="mt-3 grid gap-3 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-suave">Situação</dt>
                <dd>{m.situacao}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-suave">Batismo</dt>
                <dd>{m.batizado ? 'Batizado' : 'Ainda não'}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-suave">Na igreja desde</dt>
                <dd className="num">{m.desde}</dd>
              </div>
            </dl>
            <button type="button" className="botao botao-quieto mt-4 text-erro" onClick={() => setRemovendo(true)}>
              <Trash size={18} /> Remover do cadastro
            </button>
          </section>
        </aside>
      </div>

      <Dialogo aberto={removendo} aoFechar={() => setRemovendo(false)} titulo={`Remover ${m.nome} do cadastro?`}>
        <div className="grid gap-4">
          <p className="leading-relaxed text-suave">A pessoa sai das listas, da célula e das escalas futuras. Logo depois você ainda pode desfazer.</p>
          <div className="flex justify-end gap-2">
            <button type="button" className="botao botao-quieto" onClick={() => setRemovendo(false)}>
              Cancelar
            </button>
            <button
              type="button"
              className="botao bg-erro text-neve hover:opacity-90"
              onClick={() => {
                remover(m.id)
                avisar(`${m.nome.split(' ')[0]} saiu do cadastro`, () => restaurar(m))
                navegar('/painel/membros')
              }}
            >
              Remover
            </button>
          </div>
        </div>
      </Dialogo>
    </div>
  )
}
