import { Cake, DownloadSimple, MagnifyingGlass, Plus, Trash, WhatsappLogo } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { Foto } from '../componentes/Foto'
import { Avatar, Etiqueta, Segmentado } from '../componentes/ui'
import { useToque } from '../componentes/Toque'
import type { Situacao } from '../data/igreja'
import { semAcento } from '../lib/biblia'
import { useGrupos, useMembros } from '../lib/dados'
import { baixarArquivo } from '../lib/formularios'
import { useTemRascunho } from '../lib/rascunho'
import { AvisoDeRascunho } from './cadastro'

type Filtro = 'Todos' | Situacao
const tomDaSituacao = { Membro: 'primaria', Congregado: 'neutro', Visitante: 'alerta' } as const
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const celulaCsv = (t: string) => (/[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t)

export function Membros() {
  const { membros, remover, restaurar } = useMembros()
  const rascunho = useTemRascunho('membro:novo')
  const avisar = useToque()
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState<Filtro>('Todos')
  const [celula, setCelula] = useState('todas')
  const { grupos } = useGrupos()
  const id = useId()
  const mes = new Date().getMonth() + 1
  const hojeDia = new Date().getDate()
  const aniversariantes = membros
    .filter((m) => Number(m.aniversario.slice(0, 2)) === mes)
    .sort((a, b) => a.aniversario.localeCompare(b.aniversario))

  const termo = semAcento(busca.trim())
  const visiveis = membros
    .filter((m) => filtro === 'Todos' || m.situacao === filtro)
    .filter((m) => celula === 'todas' || (celula === 'sem' ? !grupos.some((g) => g.nome === m.grupo) : m.grupo === celula))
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
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="botao botao-contorno"
            onClick={() => {
              const linhas = [
                ['Nome', 'Situação', 'Célula', 'Ministérios', 'Telefone', 'E-mail', 'Aniversário', 'Desde', 'Batizado'],
                ...visiveis.map((m) => [m.nome, m.situacao, m.grupo, m.ministerios.join(', '), m.telefone, m.email ?? '', m.aniversario.split('-').reverse().join('/'), String(m.desde), m.batizado ? 'sim' : 'não']),
              ]
              baixarArquivo('membros.csv', '\ufeff' + linhas.map((l) => l.map(celulaCsv).join(';')).join('\n'))
              avisar(`Planilha com ${visiveis.length} pessoas baixada`)
            }}
          >
            <DownloadSimple size={18} /> Planilha
          </button>
          <Link to="/painel/membros/novo" className="botao botao-cheio">
            <Plus size={18} weight="bold" /> Nova pessoa
          </Link>
        </div>
      </header>

      <AvisoDeRascunho em={rascunho} texto="Você começou um cadastro e não salvou" para="/painel/membros/novo" />

      <Link to="/painel/membros/aniversarios" className="botao botao-contorno -mb-2 justify-self-start">
        <Cake size={18} /> Calendário de aniversários
      </Link>

      {aniversariantes.length > 0 && (
        <section aria-labelledby="t-aniversarios" className="rounded-cartao bg-tom p-5 md:p-6">
          <h2 id="t-aniversarios" className="flex items-center gap-2 text-lg font-semibold">
            <Cake size={22} className="text-primaria" /> Aniversários de {MESES[mes - 1]}
          </h2>
          <ul className="sem-barra mt-3 flex gap-2 overflow-x-auto pb-1">
            {aniversariantes.map((m) => {
              const dia = Number(m.aniversario.slice(3))
              return (
                <li key={m.id} className="flex shrink-0 items-center gap-3 rounded-campo bg-superficie p-3 pr-2">
                  <Avatar nome={m.nome} tamanho={36} />
                  <Link to={`/painel/membros/${m.id}`} className="min-w-0 hover:underline">
                    <span className="block font-semibold">{m.nome}</span>
                    <span className={`num block text-sm ${dia === hojeDia ? 'font-semibold text-primaria' : 'text-suave'}`}>{dia === hojeDia ? 'Hoje' : `Dia ${dia}`}{dia < hojeDia ? ' · já passou' : ''}</span>
                  </Link>
                  <a href={`https://wa.me/55${m.telefone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" aria-label={`Dar parabéns a ${m.nome} no WhatsApp`} className="grid size-10 place-items-center rounded-campo text-primaria hover:bg-superficie-2">
                    <WhatsappLogo size={20} />
                  </a>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full min-w-0 sm:w-auto sm:min-w-64 sm:flex-1">
          <MagnifyingGlass size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-suave" />
          <label htmlFor={`${id}-busca`} className="sr-only">
            Buscar por nome, célula ou ministério
          </label>
          <input
            id={`${id}-busca`}
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, célula ou ministério"
            className="campo pl-11"
          />
        </div>
        <label htmlFor={`${id}-celula`} className="sr-only">
          Filtrar por célula
        </label>
        <select id={`${id}-celula`} value={celula} onChange={(e) => setCelula(e.target.value)} className="campo w-full sm:w-auto sm:min-w-44">
          <option value="todas">Todas as células</option>
          <option value="sem">Sem célula</option>
          {grupos.map((g) => (
            <option key={g.id} value={g.nome}>
              {g.nome}
            </option>
          ))}
        </select>
        <div className="sem-barra max-w-full overflow-x-auto">
        <Segmentado
          rotulo="Filtrar por situação"
          valor={filtro}
          aoMudar={setFiltro}
          opcoes={(['Todos', 'Membro', 'Congregado', 'Visitante'] as const).map((v) => ({ valor: v, rotulo: v === 'Todos' ? 'Todos' : `${v}s` }))}
        />
        </div>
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
              setCelula('todas')
            }}
          >
            Limpar busca
          </button>
        </div>
      ) : (
        <>
        <p className="num -mt-4 text-sm text-suave">{visiveis.length === membros.length ? `${membros.length} pessoas` : `${visiveis.length} de ${membros.length} pessoas`}</p>
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-2 md:hidden">
          {visiveis.map((m) => (
            <li key={m.id}>
              <Link to={`/painel/membros/${m.id}`} className="cartao flex items-center gap-3 p-4 hover:bg-superficie-2">
                {m.foto ? <Foto chave={m.foto} alt="" proporcao="1/1" className="size-10 rounded-full" /> : <Avatar nome={m.nome} tamanho={40} />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{m.nome}</span>
                  <span className="block truncate text-sm text-suave">{[m.grupo, m.ministerios.join(', ')].filter(Boolean).join(' · ') || 'Sem célula'}</span>
                </span>
                <Etiqueta tom={tomDaSituacao[m.situacao]}>{m.situacao}</Etiqueta>
              </Link>
            </li>
          ))}
        </ul>
        <div className="cartao relative hidden overflow-x-auto md:block">
          <table className="w-full min-w-[720px] text-left text-base">
            <thead className="text-sm text-suave">
              <tr className="border-b border-linha">
                <th className="px-6 py-3 font-medium">Nome</th>
                <th className="px-3 py-3 font-medium">Situação</th>
                <th className="px-3 py-3 font-medium">Célula</th>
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
                  <td className="px-3 py-2.5 text-suave">{m.grupo || 'Sem célula'}</td>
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
        </>
      )}

    </div>
  )
}
