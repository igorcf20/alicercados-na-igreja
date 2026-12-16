import { CalendarPlus, PencilSimple, Plus, Trash, X } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useToque } from '../componentes/Toque'
import { Avatar, Campo, Dialogo, Etiqueta } from '../componentes/ui'
import type { Equipe } from '../data/igreja'
import { useEquipes, useEscalas, useMembros } from '../lib/dados'
import { formatar, relativo } from '../lib/datas'
import { jaPassou, resumoDaEscala } from '../lib/escalas'
import { useRascunho, useTemRascunho } from '../lib/rascunho'
import { AvisoDeRascunho, PaginaDeCadastro, Secao, TopoDeDetalhe } from './cadastro'

export function Equipes() {
  const { equipes } = useEquipes()
  const { escalas } = useEscalas()
  const { porId } = useMembros()
  const rascunho = useTemRascunho('equipe:nova')

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <TopoDeDetalhe voltar="/painel/escalas" rotuloVoltar="Escalas">
        <Link to="/painel/escalas/equipes/nova" className="botao botao-cheio">
          <Plus size={18} weight="bold" /> Nova equipe
        </Link>
      </TopoDeDetalhe>
      <header>
        <h1 className="text-3xl font-semibold md:text-4xl">Equipes</h1>
        <p className="mt-1 max-w-2xl text-suave">Cada equipe tem um líder, as suas divisões e quem serve nela. O líder monta a escala da equipe pelo portal do membro.</p>
      </header>

      <AvisoDeRascunho em={rascunho} texto="Você começou uma equipe e não salvou" para="/painel/escalas/equipes/nova" />

      {equipes.length === 0 ? (
        <div className="rounded-cartao border border-dashed border-linha p-8 text-center text-suave">Nenhuma equipe cadastrada.</div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {equipes.map((q) => {
            const proximas = escalas.filter((e) => e.equipe === q.id && !jaPassou(e))
            const recusas = proximas.reduce((s, e) => s + resumoDaEscala(e).recusas, 0)
            const lider = porId(q.lider)
            return (
              <li key={q.id}>
                <Link to={`/painel/escalas/equipes/${q.id}`} className="cartao grid h-full gap-4 p-5 transition-colors hover:border-primaria/40 md:p-6">
                  <span className="flex items-start justify-between gap-3">
                    <span>
                      <span className="block text-xl font-semibold">{q.nome}</span>
                      <span className="num block text-sm text-suave">
                        {q.membros.length} pessoas · {q.divisoes.length} divisões
                      </span>
                    </span>
                    {recusas > 0 && <Etiqueta tom="erro">{recusas === 1 ? '1 recusa' : `${recusas} recusas`}</Etiqueta>}
                  </span>
                  <span className="flex items-center gap-3">
                    <Avatar nome={lider?.nome ?? '?'} tamanho={34} />
                    <span className="text-sm">
                      <span className="block text-suave">Líder</span>
                      <span className="block font-medium">{lider?.nome ?? 'Sem líder'}</span>
                    </span>
                  </span>
                  <span className="line-clamp-2 text-sm text-suave">{q.divisoes.join(', ')}</span>
                  <span className="text-sm font-medium text-primaria">{proximas.length === 0 ? 'Sem escala nos próximos cultos' : proximas.length === 1 ? '1 escala por vir' : `${proximas.length} escalas por vir`}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export function EquipeDetalhe() {
  const { id } = useParams()
  const { porId: equipePorId, remover, restaurar } = useEquipes()
  const { escalas } = useEscalas()
  const { porId } = useMembros()
  const avisar = useToque()
  const navegar = useNavigate()
  const [excluir, setExcluir] = useState(false)
  const q = equipePorId(id)
  if (!q) return <Navigate to="/painel/escalas/equipes" replace />

  const daEquipe = escalas.filter((e) => e.equipe === q.id)
  const proximas = daEquipe.filter((e) => !jaPassou(e))
  const vezes = (membro: string) => daEquipe.reduce((s, e) => s + e.funcoes.filter((f) => f.membro === membro).length, 0)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <TopoDeDetalhe voltar="/painel/escalas/equipes" rotuloVoltar="Equipes">
        <Link to={`/painel/escalas/nova?equipe=${q.id}`} className="botao botao-quieto">
          <CalendarPlus size={18} /> Nova escala
        </Link>
        <Link to={`/painel/escalas/equipes/${q.id}/editar`} className="botao botao-contorno">
          <PencilSimple size={18} /> Editar
        </Link>
      </TopoDeDetalhe>

      <header className="grid gap-4">
        <h1 className="text-3xl font-semibold md:text-4xl">Equipe {q.nome}</h1>
        <div className="flex flex-wrap gap-6">
          {[
            { papel: 'Líder', membro: q.lider },
            { papel: 'Colíder', membro: q.colider },
          ]
            .filter((x) => x.membro)
            .map((x) => (
              <Link key={x.papel} to={`/painel/membros/${x.membro}`} className="flex items-center gap-3 rounded-campo pr-3 hover:bg-superficie-2">
                <Avatar nome={porId(x.membro!)?.nome ?? '?'} tamanho={40} />
                <span>
                  <span className="block text-sm text-suave">{x.papel}</span>
                  <span className="block font-semibold">{porId(x.membro!)?.nome ?? 'Pessoa removida'}</span>
                </span>
              </Link>
            ))}
        </div>
      </header>

      <section aria-labelledby="t-div" className="grid gap-3">
        <h2 id="t-div" className="text-xl font-semibold">
          Divisões
        </h2>
        <ul className="flex flex-wrap gap-2">
          {q.divisoes.map((d) => (
            <li key={d} className="rounded-[6px] bg-tom px-3 py-1.5 text-sm font-medium text-primaria">
              {d}
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="t-quem" className="grid content-start gap-3">
          <h2 id="t-quem" className="text-xl font-semibold">
            Quem serve ({q.membros.length})
          </h2>
          <ul className="cartao">
            {q.membros.map((m) => (
              <li key={m} className="not-last:border-b not-last:border-linha">
                <Link to={`/painel/membros/${m}`} className="flex items-center gap-3 px-4 py-3 hover:bg-superficie-2">
                  <Avatar nome={porId(m)?.nome ?? '?'} tamanho={32} />
                  <span className="min-w-0 flex-1 truncate font-medium">{porId(m)?.nome ?? 'Pessoa removida'}</span>
                  <span className="num text-sm text-suave">{vezes(m) === 0 ? 'ainda não escalado' : `${vezes(m)}x na escala`}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="t-prox" className="grid content-start gap-3">
          <h2 id="t-prox" className="text-xl font-semibold">
            Próximas escalas
          </h2>
          {proximas.length === 0 ? (
            <p className="rounded-cartao border border-dashed border-linha p-6 text-center text-suave">Nenhuma escala montada.</p>
          ) : (
            <ul className="cartao">
              {proximas.map((e) => {
                const r = resumoDaEscala(e)
                return (
                  <li key={e.id} className="not-last:border-b not-last:border-linha">
                    <Link to={`/painel/escalas/${e.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-superficie-2">
                      <span className="min-w-0">
                        <span className="block font-medium">{e.culto}</span>
                        <span className="num block text-sm text-suave">
                          <span className="first-letter:uppercase">{formatar.diaSemana(e.inicio)}</span>, {formatar.hora(e.inicio)} · {relativo(e.inicio)}
                        </span>
                      </span>
                      <span className="num shrink-0 text-sm text-suave">
                        {r.confirmados} de {r.total}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-4 border-t border-linha pt-6">
        <p className="text-sm text-suave">Excluir a equipe não apaga as escalas que ela já tem.</p>
        <button type="button" className="botao botao-quieto text-erro" onClick={() => setExcluir(true)}>
          <Trash size={18} /> Excluir equipe
        </button>
      </section>

      <Dialogo aberto={excluir} aoFechar={() => setExcluir(false)} titulo={`Excluir a equipe ${q.nome}?`}>
        <p className="leading-relaxed text-suave">A equipe sai da lista e o líder deixa de montar a escala dela pelo portal. As escalas já montadas continuam no painel.</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="botao botao-quieto" onClick={() => setExcluir(false)}>
            Manter
          </button>
          <button
            type="button"
            className="botao bg-erro text-neve hover:opacity-90"
            onClick={() => {
              remover(q.id)
              avisar('Equipe excluída', () => restaurar(q))
              navegar('/painel/escalas/equipes')
            }}
          >
            Excluir
          </button>
        </div>
      </Dialogo>
    </div>
  )
}

type Ficha = Omit<Equipe, 'id'>
const vazia: Ficha = { nome: '', lider: '', colider: '', divisoes: [], membros: [] }

export function EquipeForm() {
  const { id: idDaEquipe } = useParams()
  const { porId, salvar, equipes } = useEquipes()
  const { membros } = useMembros()
  const avisar = useToque()
  const navegar = useNavigate()
  const id = useId()
  const existente = porId(idDaEquipe)
  const rascunho = useRascunho<Ficha>(`equipe:${idDaEquipe ?? 'nova'}`, existente ? { ...vazia, ...existente } : vazia)
  const [erros, setErros] = useState<Record<string, string>>({})
  const [divisao, setDivisao] = useState('')
  const [busca, setBusca] = useState('')
  const f = rascunho.valor

  if (idDaEquipe && !existente) return <Navigate to="/painel/escalas/equipes" replace />

  const ordem = [...membros].filter((m) => m.situacao !== 'Visitante').sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  const filtrados = ordem.filter((m) => m.nome.toLowerCase().includes(busca.trim().toLowerCase()))
  const acrescentarDivisao = () => {
    const nome = divisao.trim()
    if (nome.length < 2 || f.divisoes.some((d) => d.toLowerCase() === nome.toLowerCase())) return
    rascunho.mudar({ divisoes: [...f.divisoes, nome] })
    setDivisao('')
  }
  const alternar = (membro: string) => rascunho.mudar({ membros: f.membros.includes(membro) ? f.membros.filter((m) => m !== membro) : [...f.membros, membro] })

  const enviar = () => {
    const achados: Record<string, string> = {}
    const nome = f.nome.trim()
    if (nome.length < 2) achados.nome = 'Dê um nome à equipe.'
    else if (equipes.some((q) => q.id !== idDaEquipe && q.nome.toLowerCase() === nome.toLowerCase())) achados.nome = 'Já existe uma equipe com esse nome.'
    if (!f.lider) achados.lider = 'Escolha quem lidera a equipe.'
    if (f.colider && f.colider === f.lider) achados.colider = 'O colíder precisa ser outra pessoa.'
    if (f.divisoes.length === 0) achados.divisoes = 'Acrescente pelo menos uma divisão.'
    setErros(achados)
    if (Object.keys(achados).length) return
    // líder e colíder sempre fazem parte da equipe
    const quem = [...new Set([f.lider, ...(f.colider ? [f.colider] : []), ...f.membros])]
    const salvo = salvar({ ...f, nome, colider: f.colider || undefined, membros: quem, id: idDaEquipe })
    rascunho.descartar()
    avisar(existente ? 'Equipe atualizada' : 'Equipe criada')
    navegar(`/painel/escalas/equipes/${salvo}`)
  }

  return (
    <PaginaDeCadastro
      voltar={existente ? `/painel/escalas/equipes/${existente.id}` : '/painel/escalas/equipes'}
      rotuloVoltar={existente ? existente.nome : 'Equipes'}
      titulo={existente ? 'Editar equipe' : 'Nova equipe'}
      guardadoEm={rascunho.guardadoEm}
      aoDescartar={() => {
        rascunho.descartar()
        setErros({})
      }}
      aoSalvar={enviar}
      rotuloSalvar={existente ? 'Salvar alterações' : 'Criar equipe'}
      erros={Object.values(erros)}
    >
      <Secao titulo="A equipe">
        <Campo rotulo="Nome" id={`${id}-nome`} erro={erros.nome}>
          <input id={`${id}-nome`} value={f.nome} maxLength={40} onChange={(e) => rascunho.mudar({ nome: e.target.value })} className="campo" aria-invalid={!!erros.nome} placeholder="Ex.: Mídia" />
        </Campo>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo rotulo="Líder" id={`${id}-lider`} erro={erros.lider}>
            <select id={`${id}-lider`} value={f.lider} onChange={(e) => rascunho.mudar({ lider: e.target.value })} className="campo" aria-invalid={!!erros.lider}>
              <option value="">Escolha</option>
              {ordem.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                </option>
              ))}
            </select>
          </Campo>
          <Campo rotulo="Colíder (opcional)" id={`${id}-colider`} erro={erros.colider}>
            <select id={`${id}-colider`} value={f.colider ?? ''} onChange={(e) => rascunho.mudar({ colider: e.target.value })} className="campo" aria-invalid={!!erros.colider}>
              <option value="">Sem colíder</option>
              {ordem.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                </option>
              ))}
            </select>
          </Campo>
        </div>
        <p className="text-sm text-suave">Líder e colíder montam a escala da equipe pelo portal do membro.</p>
      </Secao>

      <Secao titulo="Divisões" nota="O que a equipe faz em cada culto. Na escala, cada divisão pode ter várias pessoas.">
        {f.divisoes.length > 0 && (
          <ol className="flex flex-wrap gap-2">
            {f.divisoes.map((d) => (
              <li key={d} className="flex items-center gap-1 rounded-[6px] bg-tom py-1 pr-1 pl-3 text-sm font-medium text-primaria">
                {d}
                <button type="button" aria-label={`Tirar a divisão ${d}`} onClick={() => rascunho.mudar({ divisoes: f.divisoes.filter((x) => x !== d) })} className="grid size-8 place-items-center rounded-[6px] hover:bg-superficie">
                  <X size={14} weight="bold" />
                </button>
              </li>
            ))}
          </ol>
        )}
        <div className="flex flex-wrap items-end gap-3">
          <div className="grid min-w-0 flex-1 basis-56 gap-2">
            <label htmlFor={`${id}-div`} className="text-sm font-medium">
              Nova divisão
            </label>
            <input
              id={`${id}-div`}
              value={divisao}
              onChange={(e) => setDivisao(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  acrescentarDivisao()
                }
              }}
              className="campo"
              placeholder="Ex.: Câmera principal"
            />
          </div>
          <button type="button" className="botao botao-contorno" onClick={acrescentarDivisao}>
            <Plus size={18} weight="bold" /> Acrescentar
          </button>
        </div>
        {erros.divisoes && <p className="text-sm text-erro">{erros.divisoes}</p>}
      </Secao>

      <Secao titulo={`Quem serve (${f.membros.length})`} nota="Essas pessoas aparecem primeiro na hora de montar a escala. Outras pessoas da igreja também podem ser escaladas.">
        <label htmlFor={`${id}-busca`} className="sr-only">
          Procurar pessoa
        </label>
        <input id={`${id}-busca`} type="search" value={busca} onChange={(e) => setBusca(e.target.value)} className="campo" placeholder="Procurar pelo nome" />
        <ul className="grid gap-1 sm:grid-cols-2">
          {filtrados.map((m) => (
            <li key={m.id}>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-campo px-2 hover:bg-superficie-2">
                <input type="checkbox" checked={f.membros.includes(m.id)} onChange={() => alternar(m.id)} className="size-5 accent-primaria" />
                <span className="min-w-0 truncate">{m.nome}</span>
                {m.ministerios.length > 0 && <span className="ml-auto truncate text-xs text-suave">{m.ministerios.join(', ')}</span>}
              </label>
            </li>
          ))}
        </ul>
      </Secao>
    </PaginaDeCadastro>
  )
}
