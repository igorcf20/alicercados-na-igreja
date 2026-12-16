import { ArrowSquareOut, CopySimple, DownloadSimple, MagnifyingGlass, PauseCircle, PencilSimple, PlayCircle, Plus, Trash } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Foto } from '../componentes/Foto'
import { useToque } from '../componentes/Toque'
import { Dialogo, Etiqueta } from '../componentes/ui'
import { semAcento } from '../lib/biblia'
import { useFormularios, useMembros } from '../lib/dados'
import { formatar, relativo } from '../lib/datas'
import { baixarArquivo, enderecoPublico, contarOpcoes, mostrarValor, paraPlanilha, situacaoDe, temOpcoes, type Formulario } from '../lib/formularios'
import { useTemRascunho } from '../lib/rascunho'
import { AvisoDeRascunho, TopoDeDetalhe } from './cadastro'

const SITUACAO = {
  aberto: { texto: 'Recebendo respostas', tom: 'ok' },
  pausado: { texto: 'Pausado', tom: 'neutro' },
  encerrado: { texto: 'Prazo encerrado', tom: 'alerta' },
} as const

const onde = (f: Formulario) => (f.onde === 'site' ? 'Site público' : 'Portal do membro')

export function Formularios() {
  const { formularios, respostasDe } = useFormularios()
  const rascunho = useTemRascunho('formulario:novo')

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">Formulários</h1>
          <p className="mt-1 max-w-xl text-suave">Pedidos de visita, inscrições em cursos, listas de voluntários. Monte as perguntas, publique no site ou no portal e acompanhe as respostas aqui.</p>
        </div>
        <Link to="/painel/formularios/novo" className="botao botao-cheio">
          <Plus size={18} weight="bold" /> Novo formulário
        </Link>
      </header>

      <AvisoDeRascunho em={rascunho} texto="Você começou um formulário e não salvou" para="/painel/formularios/novo" />

      {formularios.length === 0 ? (
        <div className="cartao grid justify-items-start gap-3 p-8">
          <h2 className="text-xl font-semibold">Nenhum formulário ainda</h2>
          <p className="max-w-md text-suave">Comece por um pedido de visita: nome, telefone e o motivo já resolvem a maior parte dos casos.</p>
          <Link to="/painel/formularios/novo" className="botao botao-contorno">
            Criar o primeiro
          </Link>
        </div>
      ) : (
        <ul className="cartao divide-y divide-linha overflow-hidden">
          {formularios.map((f) => {
            const respostas = respostasDe(f.id)
            const s = SITUACAO[situacaoDe(f)]
            return (
              <li key={f.id}>
                <Link to={`/painel/formularios/${f.id}`} className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-4 p-4 transition-colors duration-150 hover:bg-superficie-2 md:grid-cols-[96px_minmax(0,1fr)_auto] md:px-6">
                  <Foto chave={f.capa ?? 'recepcao'} proporcao="4/3" className="rounded-campo" />
                  <div className="min-w-0">
                    <p className="truncate text-lg font-semibold">{f.titulo}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <Etiqueta tom={s.tom}>{s.texto}</Etiqueta>
                      <span className="text-sm text-suave">{onde(f)}</span>
                      {f.encerraEm && situacaoDe(f) === 'aberto' && (
                        <span className="num text-sm text-suave">até {formatar.dataCurta(new Date(`${f.encerraEm}T12:00`))}</span>
                      )}
                    </div>
                  </div>
                  <p className="num col-span-2 text-sm text-suave md:col-span-1 md:text-right">
                    <span className="text-2xl font-semibold text-tinta">{respostas.length}</span> {respostas.length === 1 ? 'resposta' : 'respostas'}
                    {respostas[0] && <span className="md:block"> · última {relativo(new Date(respostas[0].em))}</span>}
                  </p>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export function FormularioDetalhe() {
  const { id } = useParams()
  const { porId, respostasDe, alternar, remover } = useFormularios()
  const { porId: membro } = useMembros()
  const avisar = useToque()
  const navegar = useNavigate()
  const [busca, setBusca] = useState('')
  const [excluindo, setExcluindo] = useState(false)
  const idBusca = useId()
  const f = porId(id)
  if (!f) return <Navigate to="/painel/formularios" replace />

  const todas = respostasDe(f.id)
  const situacao = situacaoDe(f)
  const s = SITUACAO[situacao]
  const nome = (r: (typeof todas)[number]) => (r.membro ? membro(r.membro)?.nome : undefined) ?? (typeof r.valores.nome === 'string' ? r.valores.nome : 'Sem nome')
  const termo = semAcento(busca.trim())
  const visiveis = todas.filter((r) => !termo || semAcento(`${nome(r)} ${Object.values(r.valores).flat().join(' ')}`).includes(termo))
  const deEscolha = f.campos.filter((c) => temOpcoes(c.tipo))
  const endereco = enderecoPublico(f)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <TopoDeDetalhe voltar="/painel/formularios" rotuloVoltar="Formulários">
        <button
          type="button"
          className="botao botao-quieto"
          onClick={() => {
            alternar(f.id)
            avisar(f.ativo ? 'Formulário pausado' : 'Formulário reaberto', () => alternar(f.id))
          }}
        >
          {f.ativo ? <PauseCircle size={18} /> : <PlayCircle size={18} />}
          {f.ativo ? 'Pausar' : 'Reabrir'}
        </button>
        <Link to={`/painel/formularios/${f.id}/editar`} className="botao botao-contorno">
          <PencilSimple size={18} /> Editar
        </Link>
      </TopoDeDetalhe>

      <header className="grid gap-6 md:grid-cols-[minmax(0,1fr)_280px] md:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Etiqueta tom={s.tom}>{s.texto}</Etiqueta>
            <span className="text-sm text-suave">{onde(f)}</span>
          </div>
          <h1 className="mt-3 text-3xl font-semibold md:text-4xl">{f.titulo}</h1>
          {f.descricao && <p className="mt-2 max-w-2xl leading-relaxed text-suave">{f.descricao}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to={endereco} className="botao botao-contorno">
              <ArrowSquareOut size={18} /> Abrir como respondente
            </Link>
            <button
              type="button"
              className="botao botao-quieto"
              onClick={() => {
                navigator.clipboard?.writeText(`${location.origin}${endereco}`).then(
                  () => avisar('Endereço copiado'),
                  () => avisar(`Copie: ${location.origin}${endereco}`),
                )
              }}
            >
              <CopySimple size={18} /> Copiar endereço
            </button>
          </div>
        </div>
        <Foto chave={f.capa ?? 'recepcao'} proporcao="4/3" className="rounded-cartao max-md:hidden" />
      </header>

      <section aria-labelledby="t-numeros" className="grid gap-6 border-y border-linha py-6 sm:grid-cols-3">
        <h2 id="t-numeros" className="sr-only">
          Números
        </h2>
        <div>
          <p className="text-sm text-suave">Respostas</p>
          <p className="num text-4xl font-semibold">{todas.length}</p>
        </div>
        <div>
          <p className="text-sm text-suave">Última resposta</p>
          <p className="num text-2xl font-semibold">{todas[0] ? relativo(new Date(todas[0].em)) : 'nenhuma ainda'}</p>
        </div>
        <div>
          <p className="text-sm text-suave">Prazo</p>
          <p className="num text-2xl font-semibold">{f.encerraEm ? formatar.dataCompleta(new Date(`${f.encerraEm}T12:00`)) : 'sem prazo'}</p>
        </div>
      </section>

      {deEscolha.length > 0 && todas.length > 0 && (
        <section aria-labelledby="t-resumo">
          <h2 id="t-resumo" className="text-xl font-semibold">
            Resumo
          </h2>
          <div className="mt-4 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {deEscolha.map((c) => {
              const contagem = contarOpcoes(c, todas)
              const maior = Math.max(1, ...contagem.map((o) => o.vezes))
              return (
                <div key={c.id}>
                  <h3 className="font-medium">{c.rotulo}</h3>
                  <ul className="mt-3 grid gap-2.5">
                    {contagem.map((o) => (
                      <li key={o.opcao} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
                        <span className="truncate text-sm">{o.opcao}</span>
                        <span className="num text-sm font-semibold">{o.vezes}</span>
                        <span className="col-span-2 h-2 bg-primaria" style={{ width: `${Math.max(2, (o.vezes / maior) * 100)}%`, opacity: o.vezes ? 1 : 0.2 }} />
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </section>
      )}

      <section aria-labelledby="t-respostas" className="grid grid-cols-[minmax(0,1fr)] gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="t-respostas" className="text-xl font-semibold">
            Respostas
          </h2>
          <button
            type="button"
            disabled={todas.length === 0}
            className="botao botao-contorno disabled:opacity-50"
            onClick={() => {
              baixarArquivo(`${f.id}-respostas.csv`, paraPlanilha(f, [...todas].reverse(), (m) => membro(m)?.nome))
              avisar('Planilha baixada')
            }}
          >
            <DownloadSimple size={18} /> Baixar planilha
          </button>
        </div>
        {todas.length > 3 && (
          <div className="relative">
            <MagnifyingGlass size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-suave" />
            <label htmlFor={idBusca} className="sr-only">
              Buscar nas respostas
            </label>
            <input id={idBusca} type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar nas respostas" className="campo pl-11" />
          </div>
        )}
        {todas.length === 0 ? (
          <p className="rounded-campo bg-superficie-2 p-6 text-suave">
            Ainda não chegou nenhuma resposta. Compartilhe o endereço do formulário {f.onde === 'site' ? 'nas redes e no grupo da igreja' : 'nos avisos do portal'}.
          </p>
        ) : visiveis.length === 0 ? (
          <p className="rounded-campo bg-superficie-2 p-6 text-suave">Nenhuma resposta tem “{busca}”.</p>
        ) : (
          <ul className="cartao divide-y divide-linha overflow-hidden">
            {visiveis.map((r) => (
              <li key={r.id}>
                <details className="group">
                  <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 hover:bg-superficie-2 md:px-6 [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{nome(r)}</span>
                      <span className="num block text-sm text-suave">
                        {formatar.dataCurta(new Date(r.em))}, {formatar.hora(new Date(r.em))}
                      </span>
                    </span>
                    <span className="text-sm font-medium text-primaria group-open:hidden">Ver respostas</span>
                    <span className="hidden text-sm font-medium text-primaria group-open:inline">Fechar</span>
                  </summary>
                  <dl className="grid gap-4 border-t border-linha bg-superficie-2/50 px-5 py-5 md:grid-cols-2 md:px-6">
                    {f.campos.map((c) => (
                      <div key={c.id} className={c.tipo === 'paragrafo' ? 'md:col-span-2' : ''}>
                        <dt className="text-sm text-suave">{c.rotulo}</dt>
                        <dd className="mt-0.5 leading-relaxed">{mostrarValor(c, r.valores[c.id]) || <span className="text-suave">sem resposta</span>}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="border-t border-linha pt-6">
        <button type="button" className="botao botao-quieto text-erro" onClick={() => setExcluindo(true)}>
          <Trash size={18} /> Excluir formulário
        </button>
      </div>

      <Dialogo aberto={excluindo} aoFechar={() => setExcluindo(false)} titulo="Excluir este formulário?">
        <p className="leading-relaxed">
          “{f.titulo}” e {todas.length === 1 ? 'a resposta recebida' : `as ${todas.length} respostas recebidas`} saem do sistema. Se quiser guardar as respostas, baixe a planilha antes.
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button type="button" className="botao botao-quieto" onClick={() => setExcluindo(false)}>
            Manter
          </button>
          <button
            type="button"
            className="botao bg-erro text-neve hover:opacity-90"
            onClick={() => {
              remover(f.id)
              avisar('Formulário excluído')
              navegar('/painel/formularios')
            }}
          >
            Excluir
          </button>
        </div>
      </Dialogo>
    </div>
  )
}
