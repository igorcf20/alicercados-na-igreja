import { Cake, EnvelopeSimple, MapPin, PencilSimple, Phone, Trash } from '@phosphor-icons/react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Foto } from '../componentes/Foto'
import { useToque } from '../componentes/Toque'
import { Avatar, Etiqueta } from '../componentes/ui'
import { GRUPOS } from '../data/igreja'
import { gruposDe, podeVer, useEscalas, useEventos, useMembros } from '../lib/dados'
import { formatar } from '../lib/datas'
import { AvisoDeRascunho, TopoDeDetalhe } from './cadastro'
import { useTemRascunho } from '../lib/rascunho'

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const tomDaSituacao = { Membro: 'primaria', Congregado: 'neutro', Visitante: 'alerta' } as const
const tomDaResposta = { confirmado: 'ok', pendente: 'alerta', recusou: 'erro' } as const
const textoDaResposta = { confirmado: 'Confirmou', pendente: 'Ainda não respondeu', recusou: 'Não pode' } as const

export function MembroDetalhe() {
  const { id } = useParams()
  const { porId, remover, restaurar } = useMembros()
  const { escalas } = useEscalas()
  const { eventos } = useEventos()
  const rascunho = useTemRascunho(`membro:${id}`)
  const navegar = useNavigate()
  const avisar = useToque()
  const m = porId(id ?? '')
  if (!m) return <Navigate to="/painel/membros" replace />

  const grupos = gruposDe(m)
  const servicos = escalas.flatMap((e) => e.funcoes.filter((f) => f.membro === m.id).map((f) => ({ escala: e, funcao: f })))
  const restritos = eventos.filter((e) => e.restrito?.length && podeVer(e, grupos) && e.inicio >= new Date())
  const aniversario = /^\d\d-\d\d$/.test(m.aniversario) ? `${Number(m.aniversario.slice(3))} de ${MESES[Number(m.aniversario.slice(0, 2)) - 1]}` : null
  const contatos = [
    { Icone: Phone, valor: m.telefone, rotulo: 'Telefone' },
    { Icone: EnvelopeSimple, valor: m.email, rotulo: 'E-mail' },
    { Icone: MapPin, valor: m.endereco, rotulo: 'Endereço' },
    { Icone: Cake, valor: aniversario, rotulo: 'Aniversário' },
  ].filter((c) => c.valor)

  return (
    <div className="grid gap-8">
      <TopoDeDetalhe voltar="/painel/membros" rotuloVoltar="Membros">
        <button
          type="button"
          className="botao botao-quieto text-erro"
          onClick={() => {
            remover(m.id)
            avisar(`${m.nome.split(' ')[0]} saiu do cadastro`, () => restaurar(m))
            navegar('/painel/membros')
          }}
        >
          <Trash size={18} /> Remover
        </button>
        <Link to={`/painel/membros/${m.id}/editar`} className="botao botao-cheio">
          <PencilSimple size={18} /> Editar
        </Link>
      </TopoDeDetalhe>

      <AvisoDeRascunho em={rascunho} texto="Há alterações não salvas neste cadastro" para={`/painel/membros/${m.id}/editar`} />

      <header className="flex flex-wrap items-center gap-5">
        {m.foto ? <Foto chave={m.foto} alt={`Foto de ${m.nome}`} proporcao="1/1" className="size-24 rounded-full" /> : <Avatar nome={m.nome} tamanho={96} />}
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">{m.nome}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Etiqueta tom={tomDaSituacao[m.situacao]}>{m.situacao}</Etiqueta>
            {m.lider && <Etiqueta tom="ok">Liderança</Etiqueta>}
            {m.batizado && <Etiqueta>Batizado</Etiqueta>}
            <span className="num text-sm text-suave">Na igreja desde {m.desde}</span>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="grid content-start gap-6">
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

          <section className="cartao p-5 md:p-6">
            <h2 className="text-lg font-semibold">Acesso à agenda</h2>
            <p className="mt-1 text-sm text-suave">Além dos eventos públicos, esta pessoa vê o que é reservado aos grupos dela.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {grupos.length === 0 ? <span className="text-suave">Só eventos públicos.</span> : GRUPOS.filter((g) => grupos.includes(g.id)).map((g) => <Etiqueta key={g.id} tom="primaria">{g.nome}</Etiqueta>)}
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
            <section className="cartao p-5 md:p-6">
              <h2 className="text-lg font-semibold">Observações da secretaria</h2>
              <p className="mt-2 leading-relaxed whitespace-pre-line">{m.observacoes}</p>
            </section>
          )}
        </div>

        <div className="grid content-start gap-6">
          <section className="cartao p-5 md:p-6">
            <h2 className="text-lg font-semibold">Contato</h2>
            {contatos.length === 0 ? (
              <p className="mt-2 text-suave">Nenhum contato preenchido.</p>
            ) : (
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
            )}
          </section>
          <section className="cartao p-5 md:p-6">
            <h2 className="text-lg font-semibold">Pequeno grupo e ministérios</h2>
            <dl className="mt-3 grid gap-4">
              <div>
                <dt className="text-xs text-suave">Pequeno grupo</dt>
                <dd>{m.grupo}</dd>
              </div>
              <div>
                <dt className="text-xs text-suave">Serve em</dt>
                <dd className="mt-1 flex flex-wrap gap-2">{m.ministerios.length ? m.ministerios.map((x) => <Etiqueta key={x}>{x}</Etiqueta>) : 'Ainda não serve'}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  )
}
