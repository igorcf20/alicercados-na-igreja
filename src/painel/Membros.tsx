import { MagnifyingGlass, Plus, Trash } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { Foto } from '../componentes/Foto'
import { Avatar, Etiqueta, Segmentado } from '../componentes/ui'
import { useToque } from '../componentes/Toque'
import type { Situacao } from '../data/igreja'
import { semAcento } from '../lib/biblia'
import { useMembros } from '../lib/dados'
import { useTemRascunho } from '../lib/rascunho'
import { AvisoDeRascunho } from './cadastro'

type Filtro = 'Todos' | Situacao
const tomDaSituacao = { Membro: 'primaria', Congregado: 'neutro', Visitante: 'alerta' } as const

export function Membros() {
  const { membros, remover, restaurar } = useMembros()
  const rascunho = useTemRascunho('membro:novo')
  const avisar = useToque()
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState<Filtro>('Todos')
  const id = useId()

  const termo = semAcento(busca.trim())
  const visiveis = membros
    .filter((m) => filtro === 'Todos' || m.situacao === filtro)
    .filter((m) => !termo || semAcento(`${m.nome} ${m.grupo} ${m.ministerios.join(' ')}`).includes(termo))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  const conta = (s: Situacao) => membros.filter((m) => m.situacao === s).length

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">Membros</h1>
          <p className="num mt-1 text-suave">
            {conta('Membro')} membros, {conta('Congregado')} congregados e {conta('Visitante')} visitantes em acompanhamento.
          </p>
        </div>
        <Link to="/painel/membros/novo" className="botao botao-cheio">
          <Plus size={18} weight="bold" /> Nova pessoa
        </Link>
      </header>

      <AvisoDeRascunho em={rascunho} texto="Você começou um cadastro e não salvou" para="/painel/membros/novo" />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-64 flex-1">
          <MagnifyingGlass size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-suave" />
          <label htmlFor={`${id}-busca`} className="sr-only">
            Buscar por nome, grupo ou ministério
          </label>
          <input
            id={`${id}-busca`}
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, grupo ou ministério"
            className="campo pl-11"
          />
        </div>
        <Segmentado
          rotulo="Filtrar por situação"
          valor={filtro}
          aoMudar={setFiltro}
          opcoes={(['Todos', 'Membro', 'Congregado', 'Visitante'] as const).map((v) => ({ valor: v, rotulo: v === 'Todos' ? 'Todos' : `${v}s` }))}
        />
      </div>

      {visiveis.length === 0 ? (
        <div className="rounded-cartao border border-dashed border-linha p-12 text-center">
          <p className="text-lg font-semibold">Ninguém encontrado</p>
          <p className="mt-1 text-suave">Confira a grafia ou limpe a busca para ver todo o cadastro.</p>
          <button
            type="button"
            className="botao botao-contorno mt-5"
            onClick={() => {
              setBusca('')
              setFiltro('Todos')
            }}
          >
            Limpar busca
          </button>
        </div>
      ) : (
        <div className="cartao relative overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-base">
            <thead className="text-sm text-suave">
              <tr className="border-b border-linha">
                <th className="px-6 py-3 font-medium">Nome</th>
                <th className="px-3 py-3 font-medium">Situação</th>
                <th className="px-3 py-3 font-medium">Pequeno grupo</th>
                <th className="px-3 py-3 font-medium">Serve em</th>
                <th className="px-3 py-3 text-right font-medium">Desde</th>
                <th className="py-3 pr-4 pl-3">
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visiveis.map((m) => (
                <tr key={m.id} className="group not-last:border-b not-last:border-linha hover:bg-superficie-2/60">
                  <td className="px-6 py-2.5">
                    <div className="flex items-center gap-3">
                      {m.foto ? <Foto chave={m.foto} alt="" proporcao="1/1" className="size-8 rounded-full" /> : <Avatar nome={m.nome} tamanho={32} />}
                      <div>
                        <Link to={`/painel/membros/${m.id}`} className="font-medium hover:text-primaria hover:underline">
                          {m.nome}
                        </Link>
                        <p className="num text-xs text-suave">{m.telefone}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <Etiqueta tom={tomDaSituacao[m.situacao]}>{m.situacao}</Etiqueta>
                  </td>
                  <td className="px-3 py-2.5 text-suave">{m.grupo}</td>
                  <td className="px-3 py-2.5 text-suave">{m.ministerios.join(', ') || 'Ainda não serve'}</td>
                  <td className="num px-3 py-2.5 text-right text-suave">{m.desde}</td>
                  <td className="py-2.5 pr-4 pl-3 text-right">
                    <button
                      type="button"
                      aria-label={`Remover ${m.nome}`}
                      className="grid size-11 place-items-center rounded-full text-suave opacity-0 transition-opacity group-hover:opacity-100 hover:bg-erro-fundo hover:text-erro focus-visible:opacity-100"
                      onClick={() => {
                        remover(m.id)
                        avisar(`${m.nome.split(' ')[0]} saiu do cadastro`, () => restaurar(m))
                      }}
                    >
                      <Trash size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  )
}
