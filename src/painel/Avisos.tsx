import { PencilSimple, Plus, Trash, UsersThree } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useToque } from '../componentes/Toque'
import { Avatar, Campo, Dialogo, Segmentado } from '../componentes/ui'
import { GRUPOS, type Aviso, type GrupoId } from '../data/igreja'
import { descreverPublico, paraTodos, recebe, type Publico } from '../lib/avisos'
import { gruposDe, useAvisos, useGrupos, useMembros } from '../lib/dados'
import { useRascunho, useTemRascunho } from '../lib/rascunho'
import { CartaoDeAviso, IconeDeAviso } from '../membro/Avisos'
import { AvisoDeRascunho, PaginaDeCadastro, Secao } from './cadastro'

const TIPOS: { valor: Aviso['tipo']; rotulo: string }[] = [
  { valor: 'recado', rotulo: 'Recado' },
  { valor: 'evento', rotulo: 'Evento' },
  { valor: 'escala', rotulo: 'Escala' },
  { valor: 'oracao', rotulo: 'Oração' },
]

const quando = (dias: number) => (dias === 0 ? 'hoje' : dias === 1 ? 'ontem' : `há ${dias} dias`)

export function AvisosPainel() {
  const { todos, remover, restaurar } = useAvisos()
  const { membros } = useMembros()
  const avisar = useToque()
  const rascunho = useTemRascunho('aviso:novo')
  const [excluir, setExcluir] = useState<Aviso | null>(null)
  const alcance = (a: Aviso) => membros.filter((m) => recebe(m, a.publico, gruposDe)).length

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">Avisos</h1>
          <p className="mt-1 max-w-2xl text-suave">Recados que chegam ao portal de cada pessoa. Escolha a igreja toda ou só alguns grupos: líderes, voluntários, um pequeno grupo.</p>
        </div>
        <Link to="/painel/avisos/novo" className="botao botao-cheio">
          <Plus size={18} weight="bold" /> Novo aviso
        </Link>
      </header>

      <AvisoDeRascunho em={rascunho} texto="Você começou um aviso e não enviou" para="/painel/avisos/novo" />

      {todos.length === 0 ? (
        <p className="rounded-cartao border border-dashed border-linha p-8 text-center text-suave">Nenhum aviso enviado. Escreva o primeiro.</p>
      ) : (
        <ul className="cartao divide-y divide-linha">
          {todos.map((a) => {
            const n = alcance(a)
            return (
              <li key={a.id} className="flex flex-wrap items-start gap-x-4 gap-y-2 p-4 md:p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-tom text-primaria">
                  <IconeDeAviso tipo={a.tipo} size={20} />
                </span>
                <div className="min-w-0 flex-1 basis-60">
                  <p className="font-semibold">{a.titulo}</p>
                  <p className="line-clamp-2 text-sm leading-relaxed text-suave">{a.texto}</p>
                  <p className="num mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span className="flex items-center gap-1.5 font-medium text-primaria">
                      <UsersThree size={16} /> {descreverPublico(a.publico)}
                    </span>
                    <span className="text-suave">
                      {n} {n === 1 ? 'pessoa' : 'pessoas'} · {quando(a.diasAtras)}
                    </span>
                  </p>
                </div>
                <div className="flex gap-1">
                  <Link to={`/painel/avisos/${a.id}`} aria-label={`Editar “${a.titulo}”`} className="grid size-11 place-items-center rounded-campo text-suave hover:bg-superficie-2 hover:text-tinta">
                    <PencilSimple size={18} />
                  </Link>
                  <button type="button" aria-label={`Excluir “${a.titulo}”`} onClick={() => setExcluir(a)} className="grid size-11 place-items-center rounded-campo text-suave hover:bg-superficie-2 hover:text-erro">
                    <Trash size={18} />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Dialogo aberto={!!excluir} aoFechar={() => setExcluir(null)} titulo="Excluir este aviso?">
        <p className="leading-relaxed text-suave">“{excluir?.titulo}” sai do portal de quem recebeu.</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="botao botao-quieto" onClick={() => setExcluir(null)}>
            Manter
          </button>
          <button
            type="button"
            className="botao bg-erro text-neve hover:opacity-90"
            onClick={() => {
              const a = excluir!
              remover(a.id)
              setExcluir(null)
              avisar('Aviso excluído', () => restaurar(a))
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
  const { porId, salvar } = useAvisos()
  const { membros } = useMembros()
  const { grupos } = useGrupos()
  const existente = porId(idDoAviso)
  const rascunho = useRascunho<Ficha>(
    `aviso:${idDoAviso ?? 'novo'}`,
    existente
      ? { titulo: existente.titulo, texto: existente.texto, tipo: existente.tipo, publico: existente.publico ?? { acesso: [], pequenos: [] } }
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
    salvar({ id: idDoAviso, titulo: f.titulo.trim(), texto: f.texto.trim(), tipo: f.tipo, publico: f.publico, em: existente?.em, autor: 'Cláudia Moura' })
    rascunho.descartar()
    avisar(existente ? 'Aviso atualizado' : `Aviso enviado para ${recebem.length} ${recebem.length === 1 ? 'pessoa' : 'pessoas'}`)
    navegar('/painel/avisos')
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
      voltar="/painel/avisos"
      rotuloVoltar="Avisos"
      titulo={existente ? 'Editar aviso' : 'Novo aviso'}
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
          <legend className="mb-2 text-sm font-medium">Pequenos grupos</legend>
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
