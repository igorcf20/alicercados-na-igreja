import { CaretRight, Checks, Copy, PaperPlaneTilt, PencilSimple, Plus, Trash, UsersThree } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useToque } from '../componentes/Toque'
import { Avatar, Campo, Dialogo, Etiqueta, Segmentado } from '../componentes/ui'
import { GRUPOS, type Aviso, type GrupoId } from '../data/igreja'
import { descreverPublico, diasDesde, paraTodos, recebe, type Publico } from '../lib/avisos'
import { formatar } from '../lib/datas'
import { gruposDe, useAvisos, useGrupos, useMembros } from '../lib/dados'
import { useRascunho, useTemRascunho } from '../lib/rascunho'
import { CartaoDeAviso, IconeDeAviso } from '../membro/Avisos'
import { AvisoDeRascunho, PaginaDeCadastro, Secao, TopoDeDetalhe } from './cadastro'

const TIPOS: { valor: Aviso['tipo']; rotulo: string }[] = [
  { valor: 'recado', rotulo: 'Recado' },
  { valor: 'evento', rotulo: 'Evento' },
  { valor: 'escala', rotulo: 'Escala' },
  { valor: 'oracao', rotulo: 'Oração' },
]

const quando = (dias: number) => (dias === 0 ? 'hoje' : dias === 1 ? 'ontem' : `há ${dias} dias`)

export function AvisosPainel() {
  const { todos, leitores } = useAvisos()
  const { membros } = useMembros()
  const rascunho = useTemRascunho('aviso:novo')
  const [tipo, setTipo] = useState<Aviso['tipo'] | 'todos'>('todos')
  const [busca, setBusca] = useState('')
  const termo = busca.trim().toLocaleLowerCase('pt-BR')
  const lista = todos.filter((a) => (tipo === 'todos' || a.tipo === tipo) && (!termo || `${a.titulo} ${a.texto}`.toLocaleLowerCase('pt-BR').includes(termo)))
  const numeros = (a: Aviso) => {
    const recebem = membros.filter((m) => recebe(m, a.publico, gruposDe))
    const leram = leitores(a).filter((id) => recebem.some((m) => m.id === id)).length
    return { recebem: recebem.length, leram }
  }
  const semana = todos.filter((a) => a.diasAtras < 7).length
  const somas = todos.map(numeros).reduce((t, n) => ({ recebem: t.recebem + n.recebem, leram: t.leram + n.leram }), { recebem: 0, leram: 0 })
  const leitura = somas.recebem ? `${Math.round((somas.leram / somas.recebem) * 100)}%` : '–'

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">Avisos</h1>
          <p className="mt-1 max-w-2xl text-suave">Recados que chegam ao portal de cada pessoa. Escolha a igreja toda ou só alguns grupos: líderes, voluntários, uma célula.</p>
        </div>
        <Link to="/painel/avisos/novo" className="botao botao-cheio">
          <Plus size={18} weight="bold" /> Novo aviso
        </Link>
      </header>

      <AvisoDeRascunho em={rascunho} texto="Você começou um aviso e não enviou" para="/painel/avisos/novo" />

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-cartao border border-linha bg-linha lg:grid-cols-4">
        {[
          { rotulo: 'Avisos enviados', valor: String(todos.length) },
          { rotulo: 'Nos últimos 7 dias', valor: String(semana) },
          { rotulo: 'Para a igreja toda', valor: String(todos.filter((a) => paraTodos(a.publico)).length) },
          { rotulo: 'Leitura média', valor: leitura },
        ].map((n) => (
          <div key={n.rotulo} className="bg-superficie p-5">
            <dt className="text-sm text-suave">{n.rotulo}</dt>
            <dd className="num mt-1 text-2xl font-semibold">{n.valor}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap items-center gap-3">
        <div className="sem-barra max-w-full overflow-x-auto">
          <Segmentado rotulo="Tipo de aviso" opcoes={[{ valor: 'todos' as const, rotulo: 'Todos' }, ...TIPOS]} valor={tipo} aoMudar={setTipo} />
        </div>
        <label className="sr-only" htmlFor="busca-avisos">
          Buscar avisos
        </label>
        <input id="busca-avisos" type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar no título ou no texto" className="campo w-full sm:ml-auto sm:w-72" />
      </div>

      {todos.length === 0 ? (
        <p className="rounded-cartao border border-dashed border-linha p-8 text-center text-suave">Nenhum aviso enviado. Escreva o primeiro.</p>
      ) : lista.length === 0 ? (
        <p className="rounded-cartao border border-dashed border-linha p-8 text-center text-suave">Nenhum aviso com esse filtro.</p>
      ) : (
        <ul className="cartao divide-y divide-linha">
          {lista.map((a) => {
            const n = numeros(a)
            return (
              <li key={a.id}>
                <Link to={`/painel/avisos/${a.id}`} className="flex flex-wrap items-start gap-x-4 gap-y-2 p-4 transition-colors hover:bg-superficie-2 md:p-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-tom text-primaria">
                    <IconeDeAviso tipo={a.tipo} size={20} />
                  </span>
                  <span className="min-w-0 flex-1 basis-60">
                    <span className="block font-semibold">{a.titulo}</span>
                    <span className="line-clamp-2 text-sm leading-relaxed text-suave">{a.texto}</span>
                    <span className="num mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <span className="flex items-center gap-1.5 font-medium text-primaria">
                        <UsersThree size={16} /> {descreverPublico(a.publico)}
                      </span>
                      <span className="text-suave">
                        {n.leram} de {n.recebem} leram · {quando(a.diasAtras)}
                      </span>
                    </span>
                  </span>
                  <CaretRight size={18} className="mt-2.5 shrink-0 text-suave" aria-hidden="true" />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export function AvisoDetalhe() {
  const { id } = useParams()
  const { porId, remover, restaurar, leitores } = useAvisos()
  const { membros } = useMembros()
  const avisar = useToque()
  const navegar = useNavigate()
  const [excluir, setExcluir] = useState(false)
  const [vista, setVista] = useState<'todos' | 'leram' | 'faltam'>('todos')
  const a = porId(id)
  if (!a) return <Navigate to="/painel/avisos" replace />

  const dias = diasDesde(a)
  const recebem = membros.filter((m) => recebe(m, a.publico, gruposDe)).sort((x, y) => x.nome.localeCompare(y.nome, 'pt-BR'))
  const leram = new Set(leitores(a))
  const quantosLeram = recebem.filter((m) => leram.has(m.id)).length
  const faltam = recebem.length - quantosLeram
  const pessoas = recebem.filter((m) => (vista === 'leram' ? leram.has(m.id) : vista === 'faltam' ? !leram.has(m.id) : true))
  const tipo = TIPOS.find((t) => t.valor === a.tipo)?.rotulo

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <TopoDeDetalhe voltar="/painel/avisos" rotuloVoltar="Avisos">
        <Link to={`/painel/avisos/novo?de=${a.id}`} className="botao botao-quieto">
          <Copy size={18} /> Duplicar
        </Link>
        <Link to={`/painel/avisos/${a.id}/editar`} className="botao botao-contorno">
          <PencilSimple size={18} /> Editar
        </Link>
      </TopoDeDetalhe>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <article className="grid h-fit gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <Etiqueta tom="primaria">{tipo}</Etiqueta>
            <Etiqueta>{descreverPublico(a.publico)}</Etiqueta>
          </div>
          <h1 className="text-3xl font-semibold md:text-4xl">{a.titulo}</h1>
          <p className="max-w-2xl text-lg leading-relaxed whitespace-pre-line">{a.texto}</p>
          <p className="num text-sm text-suave">
            {a.autor ? `Escrito por ${a.autor}, ` : 'Enviado '}
            {a.em ? `em ${formatar.dataCompleta(new Date(a.em))}, às ${formatar.hora(new Date(a.em))}` : quando(dias)}
          </p>

          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-cartao border border-linha bg-linha">
            {[
              { rotulo: 'Já leram', valor: `${quantosLeram} de ${recebem.length}` },
              { rotulo: 'Ainda não', valor: String(faltam) },
            ].map((n) => (
              <div key={n.rotulo} className="bg-superficie p-4 md:p-5">
                <dt className="text-sm text-suave">{n.rotulo}</dt>
                <dd className="num mt-1 text-2xl font-semibold">{n.valor}</dd>
              </div>
            ))}
          </dl>

          <section aria-labelledby="t-quem" className="grid gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="t-quem" className="text-xl font-semibold">
                Quem recebe
              </h2>
              <button type="button" disabled={faltam === 0} className="botao botao-contorno disabled:opacity-50" onClick={() => avisar(`Lembrete enviado a ${faltam} ${faltam === 1 ? 'pessoa' : 'pessoas'}`)}>
                <PaperPlaneTilt size={18} /> Lembrar quem não leu
              </button>
            </div>
            <div className="sem-barra max-w-full overflow-x-auto">
              <Segmentado
                rotulo="Mostrar"
                opcoes={[
                  { valor: 'todos' as const, rotulo: `Todos (${recebem.length})` },
                  { valor: 'leram' as const, rotulo: `Leram (${quantosLeram})` },
                  { valor: 'faltam' as const, rotulo: `Ainda não (${faltam})` },
                ]}
                valor={vista}
                aoMudar={setVista}
              />
            </div>
            {pessoas.length === 0 ? (
              <p className="rounded-cartao border border-dashed border-linha p-6 text-center text-suave">{vista === 'faltam' ? 'Todo mundo já leu.' : 'Ninguém aqui ainda.'}</p>
            ) : (
              <ul className="cartao grid divide-y divide-linha">
                {pessoas.map((m) => (
                  <li key={m.id}>
                    <Link to={`/painel/membros/${m.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-superficie-2 md:px-5">
                      <Avatar nome={m.nome} tamanho={34} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{m.nome}</span>
                        <span className="block truncate text-sm text-suave">{m.grupo ? `Célula ${m.grupo}` : 'Sem célula'}</span>
                      </span>
                      {leram.has(m.id) ? (
                        <span className="flex items-center gap-1 text-sm font-medium text-ok">
                          <Checks size={18} /> Leu
                        </span>
                      ) : (
                        <span className="text-sm text-suave">Ainda não</span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </article>

        <aside className="grid h-fit gap-4">
          <section className="cartao p-5">
            <h2 className="font-semibold">Como aparece no portal</h2>
            <div className="mt-4">
              <CartaoDeAviso aviso={{ ...a, diasAtras: dias }} lido={false} />
            </div>
          </section>
          <section className="cartao p-5">
            <h2 className="font-semibold">Excluir</h2>
            <p className="mt-1 text-sm text-suave">O aviso sai do portal de quem recebeu.</p>
            <button type="button" className="botao botao-quieto mt-3 text-erro" onClick={() => setExcluir(true)}>
              <Trash size={18} /> Excluir aviso
            </button>
          </section>
        </aside>
      </div>

      <Dialogo aberto={excluir} aoFechar={() => setExcluir(false)} titulo="Excluir este aviso?">
        <p className="leading-relaxed text-suave">“{a.titulo}” sai do portal de {recebem.length} {recebem.length === 1 ? 'pessoa' : 'pessoas'}.</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="botao botao-quieto" onClick={() => setExcluir(false)}>
            Manter
          </button>
          <button
            type="button"
            className="botao bg-erro text-neve hover:opacity-90"
            onClick={() => {
              remover(a.id)
              avisar('Aviso excluído', () => restaurar(a))
              navegar('/painel/avisos')
            }}
          >
            Excluir
          </button>
        </div>
      </Dialogo>
    </div>
  )
}

type Ficha = { titulo: string; texto: string; tipo: Aviso['tipo']; publico: Publico }

export function AvisoForm() {
  const { id: idDoAviso } = useParams()
  const [busca] = useSearchParams()
  const { porId, salvar } = useAvisos()
  const { membros } = useMembros()
  const { grupos } = useGrupos()
  const existente = porId(idDoAviso)
  const origem = existente ? undefined : porId(busca.get('de') ?? undefined)
  const base = existente ?? origem
  const rascunho = useRascunho<Ficha>(
    existente ? `aviso:${existente.id}` : origem ? `aviso:novo:${origem.id}` : 'aviso:novo',
    base
      ? { titulo: base.titulo, texto: base.texto, tipo: base.tipo, publico: base.publico ?? { acesso: [], pequenos: [] } }
      : { titulo: '', texto: '', tipo: 'recado', publico: { acesso: [], pequenos: [] } },
  )
  const [erros, setErros] = useState<Record<string, string>>({})
  const navegar = useNavigate()
  const avisar = useToque()
  const id = useId()
  const f = rascunho.valor

  if (idDoAviso && !existente) return <Navigate to="/painel/avisos" replace />

  const todos = paraTodos(f.publico)
  const recebem = membros.filter((m) => recebe(m, f.publico, gruposDe))
  const alternar = <K extends keyof Publico>(campo: K, valor: Publico[K][number]) => {
    const lista = f.publico[campo] as string[]
    rascunho.mudar({ publico: { ...f.publico, [campo]: lista.includes(valor) ? lista.filter((x) => x !== valor) : [...lista, valor] } })
  }

  const enviar = () => {
    const achados: Record<string, string> = {}
    if (f.titulo.trim().length < 4) achados.titulo = 'Escreva um título curto que diga do que se trata.'
    if (f.texto.trim().length < 10) achados.texto = 'Escreva o recado.'
    if (recebem.length === 0) achados.publico = 'Ninguém do cadastro está nos grupos escolhidos.'
    setErros(achados)
    if (Object.keys(achados).length) return
    const salvo = salvar({ id: existente?.id, titulo: f.titulo.trim(), texto: f.texto.trim(), tipo: f.tipo, publico: f.publico, em: existente?.em, autor: 'Cláudia Moura' })
    rascunho.descartar()
    avisar(existente ? 'Aviso atualizado' : `Aviso enviado para ${recebem.length} ${recebem.length === 1 ? 'pessoa' : 'pessoas'}`)
    navegar(`/painel/avisos/${salvo}`)
  }

  const caixa = (marcado: boolean, rotulo: string, nota: string, aoMudar: () => void) => (
    <label key={rotulo} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-campo border border-linha px-3 py-2 has-checked:border-primaria has-checked:bg-tom">
      <input type="checkbox" checked={marcado} onChange={aoMudar} className="size-5 accent-primaria" />
      <span className="min-w-0">
        <span className="block font-medium">{rotulo}</span>
        <span className="block text-sm text-suave">{nota}</span>
      </span>
    </label>
  )

  return (
    <PaginaDeCadastro
      voltar={existente ? `/painel/avisos/${existente.id}` : '/painel/avisos'}
      rotuloVoltar={existente ? existente.titulo : 'Avisos'}
      titulo={existente ? 'Editar aviso' : origem ? 'Duplicar aviso' : 'Novo aviso'}
      guardadoEm={rascunho.guardadoEm}
      aoDescartar={() => {
        rascunho.descartar()
        setErros({})
      }}
      aoSalvar={enviar}
      rotuloSalvar={existente ? 'Salvar alterações' : 'Enviar aviso'}
      erros={Object.values(erros)}
    >
      <Secao titulo="O recado">
        <div className="grid gap-2">
          <span className="text-sm font-medium">Tipo</span>
          <Segmentado rotulo="Tipo de aviso" opcoes={TIPOS} valor={f.tipo} aoMudar={(tipo) => rascunho.mudar({ tipo })} />
        </div>
        <Campo rotulo="Título" id={`${id}-titulo`} erro={erros.titulo}>
          <input id={`${id}-titulo`} value={f.titulo} maxLength={70} onChange={(e) => rascunho.mudar({ titulo: e.target.value })} className="campo" aria-invalid={!!erros.titulo} />
        </Campo>
        <Campo rotulo="Texto" id={`${id}-texto`} erro={erros.texto}>
          <textarea id={`${id}-texto`} rows={4} value={f.texto} onChange={(e) => rascunho.mudar({ texto: e.target.value })} className="campo resize-y py-3 leading-relaxed" aria-invalid={!!erros.texto} />
        </Campo>
      </Secao>

      <Secao titulo="Quem recebe" nota="Sem nada marcado, o aviso vai para toda a igreja. Marcando grupos, basta a pessoa estar em um deles.">
        <fieldset className="grid gap-2">
          <legend className="mb-2 text-sm font-medium">Grupos de acesso</legend>
          <div className="grid gap-2 sm:grid-cols-3">{GRUPOS.map((g) => caixa(f.publico.acesso.includes(g.id), g.nome, g.nota, () => alternar('acesso', g.id as GrupoId)))}</div>
        </fieldset>
        <fieldset className="grid gap-2">
          <legend className="mb-2 text-sm font-medium">Células</legend>
          <div className="grid gap-2 sm:grid-cols-2">{grupos.map((g) => caixa(f.publico.pequenos.includes(g.nome), g.nome, g.local.split(',')[0], () => alternar('pequenos', g.nome)))}</div>
        </fieldset>
        <div className="flex flex-wrap items-center gap-3 rounded-campo bg-superficie-2 px-4 py-3" aria-live="polite">
          <span className="flex -space-x-2">
            {recebem.slice(0, 6).map((m) => (
              <span key={m.id} className="rounded-full ring-2 ring-superficie-2">
                <Avatar nome={m.nome} tamanho={30} />
              </span>
            ))}
          </span>
          <span className="num font-medium first-letter:uppercase">
            {todos ? 'Toda a igreja: ' : `${descreverPublico(f.publico)}: `}
            {recebem.length} {recebem.length === 1 ? 'pessoa' : 'pessoas'}
          </span>
        </div>
        {erros.publico && <p className="text-sm text-erro">{erros.publico}</p>}
      </Secao>

      <Secao titulo="Como aparece no portal">
        <CartaoDeAviso aviso={{ id: 'previa', titulo: f.titulo, texto: f.texto, tipo: f.tipo, diasAtras: 0 }} lido={false} />
      </Secao>
    </PaginaDeCadastro>
  )
}
