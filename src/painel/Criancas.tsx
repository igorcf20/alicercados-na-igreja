import { Bell, BellSlash, Check, MagnifyingGlass, PencilSimple, Phone, Plus, SignOut, Trash, WarningCircle, X } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useToque } from '../componentes/Toque'
import { Avatar, Campo, Dialogo, Etiqueta } from '../componentes/ui'
import type { Membro } from '../data/igreja'
import { useCriancas, useMembros } from '../lib/dados'
import { mesmoCodigo, presentes, rotuloDeIdade, salaPara, SALAS, idade, type Crianca, type Entrada } from '../lib/criancas'
import { formatar } from '../lib/datas'
import { useRascunho, useTemRascunho } from '../lib/rascunho'
import { AvisoDeRascunho, PaginaDeCadastro, Secao, TopoDeDetalhe } from './cadastro'

const soDigitos = (s: string) => s.replace(/\D/g, '')
const semAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const hora = (iso: string) => formatar.hora(new Date(iso))

/** Crianças que entram juntas: mesmos responsáveis. */
function familias(criancas: Crianca[]) {
  const mapa = new Map<string, Crianca[]>()
  for (const c of criancas) {
    const chave = [...c.responsaveis].sort().join('+') || c.id
    mapa.set(chave, [...(mapa.get(chave) ?? []), c])
  }
  return [...mapa.values()]
}

export function Criancas() {
  const { criancas, deHoje, porId } = useCriancas()
  const { porId: membro } = useMembros()
  const na = presentes(deHoje)
  const sairam = Object.values(deHoje).filter((e) => e.saida)
  const comAlergia = na.filter((e) => porId(e.crianca)?.alergias)
  const chamados = na.filter((e) => e.chamado)
  const [saida, setSaida] = useState<Entrada | null>(null)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">Ministério infantil</h1>
          <p className="mt-1 max-w-2xl text-suave">
            Entrada e saída das crianças hoje, {formatar.dataLonga(new Date())}. Cada família recebe um código na entrada; a criança só sai com quem mostra o mesmo código.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/painel/criancas/cadastro" className="botao botao-contorno">
            Cadastro das crianças
          </Link>
          <Link to="/painel/criancas/nova" className="botao botao-cheio">
            <Plus size={18} weight="bold" /> Nova criança
          </Link>
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-y-6 border-y border-linha py-6 lg:grid-cols-4">
        {[
          ['Na igreja agora', na.length],
          ['Já saíram', sairam.length],
          ['Com alergia nas salas', comAlergia.length],
          ['Responsáveis chamados', chamados.length],
        ].map(([rotulo, valor], i) => (
          <div key={rotulo} className={`px-4 first:pl-0 ${i > 0 ? 'lg:border-l lg:border-linha' : ''} ${i % 2 ? 'max-lg:border-l max-lg:border-linha' : 'max-lg:pl-0'}`}>
            <dt className="text-sm text-suave">{rotulo}</dt>
            <dd className="num mt-1 text-3xl font-semibold">{valor}</dd>
          </div>
        ))}
      </dl>

      <Recepcao criancas={criancas} deHoje={deHoje} />

      <section aria-labelledby="t-salas">
        <h2 id="t-salas" className="text-xl font-semibold">
          Nas salas
        </h2>
        {na.length === 0 ? (
          <p className="mt-4 rounded-cartao border border-dashed border-linha p-8 text-center text-suave">Nenhuma criança nas salas agora. As entradas feitas acima aparecem aqui.</p>
        ) : (
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
            {SALAS.map((s) => {
              const daSala = na.filter((e) => e.sala === s.id)
              if (daSala.length === 0) return null
              return (
                <section key={s.id} aria-label={`Sala ${s.nome}`} className="cartao p-5">
                  <h3 className="flex items-baseline justify-between gap-3">
                    <span className="text-lg font-semibold">{s.nome}</span>
                    <span className="num text-sm text-suave">
                      {s.local} · {s.de === 0 ? 'até 1 ano' : `${s.de} a ${s.ate} anos`} · {daSala.length} {daSala.length === 1 ? 'criança' : 'crianças'}
                    </span>
                  </h3>
                  <ul className="mt-3 divide-y divide-linha">
                    {daSala.map((e) => (
                      <LinhaDaSala key={e.crianca} entrada={e} aoSair={() => setSaida(e)} />
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        )}
      </section>

      {sairam.length > 0 && (
        <section aria-labelledby="t-sairam">
          <h2 id="t-sairam" className="text-xl font-semibold">
            Já saíram
          </h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {sairam.map((e) => {
              const c = porId(e.crianca)
              return (
                <li key={e.crianca} className="flex items-center justify-between gap-3 rounded-campo bg-superficie-2 px-4 py-3 text-sm">
                  <span className="truncate font-medium">{c?.nome}</span>
                  <span className="num shrink-0 text-suave">
                    {hora(e.entrada)} às {hora(e.saida!)}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {saida && <DialogoDeSaida entrada={saida} membro={membro} aoFechar={() => setSaida(null)} />}
    </div>
  )
}

function Recepcao({ criancas, deHoje }: { criancas: Crianca[]; deHoje: Record<string, Entrada> }) {
  const { entrar } = useCriancas()
  const { membros, porId } = useMembros()
  const [busca, setBusca] = useState('')
  const [marcadas, setMarcadas] = useState<string[]>([])
  const [feita, setFeita] = useState<{ codigo: string; criancas: Crianca[]; quem: Membro } | null>(null)
  const id = useId()

  const termo = semAcento(busca.trim())
  const digitos = soDigitos(busca)
  const achadas = termo.length < 2
    ? []
    : familias(criancas).filter((f) =>
        f.some(
          (c) =>
            semAcento(c.nome).includes(termo) ||
            c.responsaveis.some((r) => {
              const m = porId(r)
              return m && (semAcento(m.nome).includes(termo) || (digitos.length >= 4 && soDigitos(m.telefone).endsWith(digitos)))
            }),
        ),
      )

  const confirmar = (familia: Crianca[]) => {
    const ids = familia.filter((c) => marcadas.includes(c.id)).map((c) => c.id)
    if (ids.length === 0) return
    const quem = porId(familia[0].responsaveis[0]) ?? membros[0]
    const codigo = entrar(ids, quem.id)
    setFeita({ codigo, criancas: familia.filter((c) => ids.includes(c.id)), quem })
    setMarcadas([])
  }

  return (
    <section aria-labelledby="t-entrada" className="rounded-cartao bg-tom p-5 md:p-6">
      <h2 id="t-entrada" className="text-xl font-semibold">
        Entrada
      </h2>
      {feita ? (
        <div role="status" className="entra mt-4 grid gap-5 rounded-cartao bg-superficie p-5 md:grid-cols-[auto_1fr] md:items-center md:gap-8 md:p-6">
          <div className="text-center">
            <p className="text-sm text-suave">Código da família</p>
            <p className="num font-display text-6xl leading-none font-semibold tracking-tight text-primaria md:text-7xl">{feita.codigo}</p>
          </div>
          <div>
            <p className="text-lg font-semibold">Escreva {feita.codigo} na etiqueta de cada criança e na de {feita.quem.nome.split(' ')[0]}.</p>
            <ul className="mt-2 grid gap-1 text-suave">
              {feita.criancas.map((c) => {
                const s = salaPara(c.nascimento)
                return (
                  <li key={c.id}>
                    {c.nome} vai para o {s?.nome ?? 'culto'}, {s?.local}.
                    {c.alergias && <strong className="ml-1 text-erro">Alergia: {c.alergias}</strong>}
                  </li>
                )
              })}
            </ul>
            <button
              type="button"
              className="botao botao-cheio mt-4"
              onClick={() => {
                setFeita(null)
                setBusca('')
              }}
            >
              Próxima família
            </button>
          </div>
        </div>
      ) : (
        <>
          <label htmlFor={`${id}-busca`} className="mt-1 block text-suave">
            Nome da criança, do responsável ou os últimos 4 números do telefone
          </label>
          <div className="relative mt-3">
            <MagnifyingGlass size={20} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-suave" />
            <input
              id={`${id}-busca`}
              type="search"
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value)
                setMarcadas([])
              }}
              className="campo h-13 pl-12 text-lg"
              autoComplete="off"
            />
          </div>
          {termo.length >= 2 && achadas.length === 0 && (
            <p className="mt-4 text-suave">
              Ninguém encontrado. Se a família é nova, <Link to="/painel/criancas/nova" className="font-medium text-primaria underline">cadastre a criança</Link> primeiro.
            </p>
          )}
          {achadas.length > 0 && (
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {achadas.map((f) => {
                const resp = f[0].responsaveis.map((r) => porId(r)).filter(Boolean) as Membro[]
                const livres = f.filter((c) => !deHoje[c.id] || deHoje[c.id].saida)
                const escolhidas = f.filter((c) => marcadas.includes(c.id)).length
                return (
                  <li key={f[0].id} className="rounded-cartao bg-superficie p-4">
                    <p className="font-semibold">{resp.map((m) => m.nome).join(' e ') || 'Sem responsável'}</p>
                    <p className="num text-sm text-suave">{resp[0]?.telefone}</p>
                    <ul className="mt-3 grid gap-2">
                      {f.map((c) => {
                        const dentro = deHoje[c.id] && !deHoje[c.id].saida
                        const s = salaPara(c.nascimento)
                        return (
                          <li key={c.id}>
                            <label className={`flex min-h-12 items-center gap-3 rounded-campo border px-3 ${dentro ? 'border-transparent bg-superficie-2 text-suave' : 'cursor-pointer border-linha has-checked:border-primaria has-checked:bg-tom'}`}>
                              <input
                                type="checkbox"
                                disabled={!!dentro}
                                checked={marcadas.includes(c.id)}
                                onChange={(e) => setMarcadas((l) => (e.target.checked ? [...l, c.id] : l.filter((x) => x !== c.id)))}
                                className="size-5 accent-primaria"
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate font-medium">{c.nome}</span>
                                <span className="num block text-sm text-suave">
                                  {rotuloDeIdade(c.nascimento)} · {dentro ? `já entrou, código ${deHoje[c.id].codigo}` : (s?.nome ?? 'acima da idade das salas')}
                                </span>
                              </span>
                              {c.alergias && <Etiqueta tom="erro">Alergia</Etiqueta>}
                            </label>
                          </li>
                        )
                      })}
                    </ul>
                    {livres.length > 0 && (
                      <button type="button" disabled={escolhidas === 0} onClick={() => confirmar(f)} className="botao botao-cheio mt-3 w-full disabled:opacity-50">
                        {escolhidas === 0 ? 'Marque quem vai entrar' : `Fazer entrada de ${escolhidas === 1 ? '1 criança' : `${escolhidas} crianças`}`}
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}
    </section>
  )
}

function LinhaDaSala({ entrada: e, aoSair }: { entrada: Entrada; aoSair: () => void }) {
  const { porId, chamar } = useCriancas()
  const avisar = useToque()
  const c = porId(e.crianca)
  if (!c) return null
  return (
    <li className="grid gap-2 py-3">
      <div className="flex items-start gap-3">
        <Avatar nome={c.nome} />
        <div className="min-w-0 flex-1">
          <Link to={`/painel/criancas/${c.id}`} className="block truncate font-semibold hover:underline">
            {c.nome}
          </Link>
          <p className="num text-sm text-suave">
            {rotuloDeIdade(c.nascimento)} · entrou às {hora(e.entrada)}
          </p>
        </div>
        <span className="num rounded-[4px] bg-superficie-2 px-2 py-1 text-sm font-semibold tracking-wide" aria-label={`Código ${e.codigo}`}>
          {e.codigo}
        </span>
      </div>
      {c.alergias && (
        <p className="flex items-start gap-2 rounded-campo bg-erro-fundo px-3 py-2 text-sm text-erro">
          <WarningCircle size={18} weight="fill" className="mt-0.5 shrink-0" /> Alergia: {c.alergias}
        </p>
      )}
      {e.chamado && <p className="text-sm font-medium text-alerta">Responsável chamado às {hora(e.chamado)}. O código aparece no telão.</p>}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="botao botao-contorno min-h-10 px-3 text-sm"
          onClick={() => {
            chamar(e.crianca, !e.chamado)
            avisar(e.chamado ? 'Chamada cancelada' : `Código ${e.codigo} no telão`)
          }}
        >
          {e.chamado ? <BellSlash size={16} /> : <Bell size={16} />} {e.chamado ? 'Cancelar chamada' : 'Chamar responsável'}
        </button>
        <button type="button" className="botao botao-contorno min-h-10 px-3 text-sm" onClick={aoSair}>
          <SignOut size={16} /> Saída
        </button>
      </div>
    </li>
  )
}

function DialogoDeSaida({ entrada, membro, aoFechar }: { entrada: Entrada; membro: (id: string) => Membro | undefined; aoFechar: () => void }) {
  const { porId, sair, desfazerSaida } = useCriancas()
  const avisar = useToque()
  const [codigo, setCodigo] = useState('')
  const [erro, setErro] = useState('')
  const id = useId()
  const c = porId(entrada.crianca)!
  const podem = [...c.responsaveis.map((r) => membro(r)?.nome).filter(Boolean), ...c.autorizados]

  return (
    <Dialogo aberto aoFechar={aoFechar} titulo={`Saída de ${c.nome.split(' ')[0]}`}>
      <form
        noValidate
        onSubmit={(ev) => {
          ev.preventDefault()
          if (!mesmoCodigo(entrada, codigo)) {
            setErro('O código não confere. Não entregue a criança e chame a coordenação do ministério.')
            return
          }
          sair(entrada.crianca)
          aoFechar()
          avisar(`${c.nome.split(' ')[0]} saiu às ${formatar.hora(new Date())}`, () => desfazerSaida(entrada.crianca))
        }}
        className="grid gap-4"
      >
        <div>
          <p className="text-sm text-suave">Podem buscar</p>
          <p className="font-medium">{podem.join(', ') || 'ninguém cadastrado'}</p>
        </div>
        <div className="grid gap-2">
          <label htmlFor={`${id}-codigo`} className="text-sm font-medium">
            Código na etiqueta de quem veio buscar
          </label>
          <input
            id={`${id}-codigo`}
            value={codigo}
            onChange={(e) => {
              setCodigo(e.target.value)
              setErro('')
            }}
            data-foco-inicial
            autoComplete="off"
            maxLength={4}
            className="campo num h-14 text-center text-2xl font-semibold tracking-widest uppercase"
            aria-invalid={!!erro}
            aria-describedby={erro ? `${id}-erro` : undefined}
          />
          {erro && (
            <p id={`${id}-erro`} role="alert" className="flex items-start gap-2 text-sm font-medium text-erro">
              <X size={18} weight="bold" className="mt-0.5 shrink-0" /> {erro}
            </p>
          )}
        </div>
        <button type="submit" className="botao botao-cheio">
          <Check size={18} weight="bold" /> Entregar
        </button>
      </form>
    </Dialogo>
  )
}

export function CadastroDeCriancas() {
  const { criancas, deHoje } = useCriancas()
  const { porId } = useMembros()
  const [busca, setBusca] = useState('')
  const rascunho = useTemRascunho('crianca:nova')
  const termo = semAcento(busca.trim())
  const lista = criancas
    .filter((c) => !termo || semAcento(c.nome).includes(termo) || c.responsaveis.some((r) => semAcento(porId(r)?.nome ?? '').includes(termo)))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <TopoDeDetalhe voltar="/painel/criancas" rotuloVoltar="Ministério infantil">
        <Link to="/painel/criancas/nova" className="botao botao-cheio">
          <Plus size={18} weight="bold" /> Nova criança
        </Link>
      </TopoDeDetalhe>
      <header>
        <h1 className="text-3xl font-semibold md:text-4xl">Cadastro das crianças</h1>
        <p className="num mt-1 text-suave">
          {criancas.length} crianças, {criancas.filter((c) => c.alergias).length} com alergia registrada.
        </p>
      </header>
      <AvisoDeRascunho em={rascunho} texto="Você começou o cadastro de uma criança e não salvou" para="/painel/criancas/nova" />
      <div className="relative">
        <MagnifyingGlass size={20} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-suave" />
        <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar criança ou responsável" placeholder="Buscar criança ou responsável" className="campo pl-12" />
      </div>
      {lista.length === 0 ? (
        <p className="rounded-cartao border border-dashed border-linha p-8 text-center text-suave">Nenhuma criança com esse nome.</p>
      ) : (
        <ul className="cartao divide-y divide-linha">
          {lista.map((c) => {
            const s = salaPara(c.nascimento)
            const dentro = deHoje[c.id] && !deHoje[c.id].saida
            return (
              <li key={c.id}>
                <Link to={`/painel/criancas/${c.id}`} className="flex min-h-16 flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-superficie-2 md:px-5">
                  <Avatar nome={c.nome} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{c.nome}</span>
                    <span className="block truncate text-sm text-suave">{c.responsaveis.map((r) => porId(r)?.nome).filter(Boolean).join(' e ')}</span>
                  </span>
                  <span className="num text-sm text-suave">
                    {rotuloDeIdade(c.nascimento)} · {s?.nome ?? 'acima das salas'}
                  </span>
                  <span className="flex gap-2">
                    {c.alergias && <Etiqueta tom="erro">Alergia</Etiqueta>}
                    {dentro && <Etiqueta tom="ok">Na sala</Etiqueta>}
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

export function CriancaDetalhe() {
  const { id } = useParams()
  const { porId, entradas, remover, salvar } = useCriancas()
  const { porId: membro } = useMembros()
  const [excluir, setExcluir] = useState(false)
  const navegar = useNavigate()
  const avisar = useToque()
  const c = porId(id)
  if (!c) return <Navigate to="/painel/criancas/cadastro" replace />
  const s = salaPara(c.nascimento)
  const [a, m, d] = c.nascimento.split('-')
  const historico = Object.entries(entradas)
    .filter(([, dia]) => dia[c.id])
    .map(([data, dia]) => ({ data, ...dia[c.id] }))
    .sort((x, y) => y.data.localeCompare(x.data))

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <TopoDeDetalhe voltar="/painel/criancas/cadastro" rotuloVoltar="Cadastro das crianças">
        <button type="button" onClick={() => setExcluir(true)} className="botao botao-quieto text-erro">
          <Trash size={18} /> Excluir
        </button>
        <Link to={`/painel/criancas/${c.id}/editar`} className="botao botao-contorno">
          <PencilSimple size={18} /> Editar
        </Link>
      </TopoDeDetalhe>

      <header className="flex items-center gap-5">
        <Avatar nome={c.nome} tamanho={72} />
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">{c.nome}</h1>
          <p className="num mt-1 text-lg text-suave">
            {rotuloDeIdade(c.nascimento)}, nasceu em {d}/{m}/{a} · {s ? `${s.nome}, ${s.local}` : 'acima da idade das salas'}
          </p>
        </div>
      </header>

      {c.alergias && (
        <p className="flex items-start gap-3 rounded-cartao bg-erro-fundo p-5 text-erro">
          <WarningCircle size={24} weight="fill" className="shrink-0" />
          <span>
            <strong className="block">Alergia</strong> {c.alergias}
          </span>
        </p>
      )}

      <div className="grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="t-resp">
          <h2 id="t-resp" className="text-xl font-semibold">
            Quem pode buscar
          </h2>
          <ul className="mt-4 divide-y divide-linha">
            {c.responsaveis.map((r) => {
              const p = membro(r)
              if (!p) return null
              return (
                <li key={r} className="flex min-h-14 items-center gap-3 py-2">
                  <Avatar nome={p.nome} />
                  <span className="min-w-0 flex-1">
                    <Link to={`/painel/membros/${p.id}`} className="block truncate font-medium hover:underline">
                      {p.nome}
                    </Link>
                    <span className="text-sm text-suave">Responsável</span>
                  </span>
                  <a href={`tel:${soDigitos(p.telefone)}`} className="num flex items-center gap-1.5 text-sm text-primaria">
                    <Phone size={16} /> {p.telefone}
                  </a>
                </li>
              )
            })}
            {c.autorizados.map((n) => (
              <li key={n} className="flex min-h-14 items-center gap-3 py-2">
                <Avatar nome={n} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{n}</span>
                  <span className="text-sm text-suave">Autorizado pelos responsáveis</span>
                </span>
              </li>
            ))}
          </ul>
          {c.observacoes && (
            <>
              <h3 className="mt-6 font-semibold">Para a equipe da sala</h3>
              <p className="mt-1 leading-relaxed text-suave">{c.observacoes}</p>
            </>
          )}
        </section>

        <section aria-labelledby="t-hist">
          <h2 id="t-hist" className="text-xl font-semibold">
            Presença
          </h2>
          {historico.length === 0 ? (
            <p className="mt-4 text-suave">Ainda não veio desde que o cadastro foi feito.</p>
          ) : (
            <ul className="mt-4 grid gap-2">
              {historico.map((h) => (
                <li key={h.data} className="num flex items-center justify-between gap-3 rounded-campo bg-superficie-2 px-4 py-3 text-sm">
                  <span className="font-medium">{formatar.dataCompleta(new Date(`${h.data}T12:00`))}</span>
                  <span className="text-suave">
                    {SALAS.find((x) => x.id === h.sala)?.nome} · {hora(h.entrada)}
                    {h.saida ? ` às ${hora(h.saida)}` : ', ainda na sala'} · {h.codigo}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <Dialogo aberto={excluir} aoFechar={() => setExcluir(false)} titulo="Excluir este cadastro?">
        <p className="leading-relaxed text-suave">O cadastro de {c.nome} sai da lista. As presenças já registradas continuam no histórico dos dias.</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="botao botao-quieto" onClick={() => setExcluir(false)}>
            Cancelar
          </button>
          <button
            type="button"
            className="botao bg-erro text-neve hover:opacity-90"
            onClick={() => {
              remover(c.id)
              avisar('Cadastro excluído', () => salvar(c))
              navegar('/painel/criancas/cadastro')
            }}
          >
            Excluir
          </button>
        </div>
      </Dialogo>
    </div>
  )
}

type Ficha = Omit<Crianca, 'id' | 'autorizados'> & { autorizados: string }

export function CriancaForm() {
  const { id: idDaCrianca } = useParams()
  const { porId, salvar } = useCriancas()
  const { membros, porId: membro } = useMembros()
  const existente = porId(idDaCrianca)
  const rascunho = useRascunho<Ficha>(
    `crianca:${idDaCrianca ?? 'nova'}`,
    existente ? { ...existente, autorizados: existente.autorizados.join('\n') } : { nome: '', nascimento: '', responsaveis: [], autorizados: '', alergias: '', observacoes: '' },
  )
  const [erros, setErros] = useState<Record<string, string>>({})
  const navegar = useNavigate()
  const avisar = useToque()
  const id = useId()
  const f = rascunho.valor

  if (idDaCrianca && !existente) return <Navigate to="/painel/criancas/cadastro" replace />

  const valida = /^\d{4}-\d{2}-\d{2}$/.test(f.nascimento) && new Date(`${f.nascimento}T12:00`) <= new Date()
  const sala = valida ? salaPara(f.nascimento) : undefined
  const candidatos = membros.filter((m) => m.situacao !== 'Visitante' || f.responsaveis.includes(m.id)).filter((m) => !f.responsaveis.includes(m.id)).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))

  const enviar = () => {
    const achados: Record<string, string> = {}
    if (f.nome.trim().split(/\s+/).length < 2) achados.nome = 'Escreva nome e sobrenome da criança.'
    if (!valida) achados.nascimento = 'Informe a data de nascimento.'
    else if (idade(f.nascimento) > 11) achados.nascimento = 'As salas vão até 11 anos. A partir dos 12, a criança participa do culto com a família ou dos adolescentes.'
    if (f.responsaveis.length === 0) achados.responsaveis = 'Escolha pelo menos um responsável do cadastro da igreja.'
    setErros(achados)
    if (Object.keys(achados).length) return
    const salvo = salvar({
      ...f,
      id: idDaCrianca,
      nome: f.nome.trim(),
      alergias: f.alergias?.trim() || undefined,
      observacoes: f.observacoes?.trim() || undefined,
      autorizados: f.autorizados.split('\n').map((l) => l.trim()).filter(Boolean),
    })
    rascunho.descartar()
    avisar(existente ? 'Cadastro atualizado' : 'Criança cadastrada')
    navegar(`/painel/criancas/${salvo}`)
  }

  return (
    <PaginaDeCadastro
      voltar={existente ? `/painel/criancas/${existente.id}` : '/painel/criancas/cadastro'}
      rotuloVoltar={existente ? existente.nome : 'Cadastro das crianças'}
      titulo={existente ? 'Editar cadastro' : 'Nova criança'}
      guardadoEm={rascunho.guardadoEm}
      aoDescartar={() => {
        rascunho.descartar()
        setErros({})
      }}
      aoSalvar={enviar}
      rotuloSalvar={existente ? 'Salvar alterações' : 'Cadastrar'}
      erros={Object.values(erros)}
    >
      <Secao titulo="A criança">
        <Campo rotulo="Nome completo" id={`${id}-nome`} erro={erros.nome}>
          <input id={`${id}-nome`} value={f.nome} onChange={(e) => rascunho.mudar({ nome: e.target.value })} className="campo" aria-invalid={!!erros.nome} />
        </Campo>
        <Campo rotulo="Data de nascimento" id={`${id}-nasc`} erro={erros.nascimento}>
          <input id={`${id}-nasc`} type="date" value={f.nascimento} onChange={(e) => rascunho.mudar({ nascimento: e.target.value })} className="campo num" aria-invalid={!!erros.nascimento} />
        </Campo>
        {valida && (
          <p className="num rounded-campo bg-superficie-2 px-4 py-3 text-sm">
            {rotuloDeIdade(f.nascimento)}. {sala ? `Fica no ${sala.nome}, ${sala.local}.` : 'Acima da idade das salas.'}
          </p>
        )}
      </Secao>

      <Secao titulo="Quem pode buscar" nota="Só os responsáveis e os autorizados podem retirar a criança, sempre com o código do dia.">
        <div className="grid gap-2">
          <p className="text-sm font-medium">Responsáveis</p>
          {f.responsaveis.length > 0 && (
            <ul className="grid gap-2">
              {f.responsaveis.map((r) => {
                const p = membro(r)
                return (
                  <li key={r} className="flex items-center gap-3 rounded-campo border border-linha px-3 py-2">
                    <Avatar nome={p?.nome ?? '?'} tamanho={32} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{p?.nome}</span>
                      <span className="num block text-sm text-suave">{p?.telefone}</span>
                    </span>
                    <button type="button" aria-label={`Tirar ${p?.nome}`} onClick={() => rascunho.mudar({ responsaveis: f.responsaveis.filter((x) => x !== r) })} className="grid size-11 place-items-center rounded-campo text-suave hover:bg-superficie-2 hover:text-erro">
                      <X size={18} />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          <label htmlFor={`${id}-resp`} className="sr-only">
            Acrescentar responsável
          </label>
          <select
            id={`${id}-resp`}
            value=""
            onChange={(e) => e.target.value && rascunho.mudar({ responsaveis: [...f.responsaveis, e.target.value] })}
            className="campo"
            aria-invalid={!!erros.responsaveis}
          >
            <option value="">{f.responsaveis.length ? 'Acrescentar outro responsável' : 'Escolha no cadastro da igreja'}</option>
            {candidatos.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nome}
              </option>
            ))}
          </select>
          {erros.responsaveis && <p className="text-sm text-erro">{erros.responsaveis}</p>}
        </div>
        <Campo rotulo="Outras pessoas autorizadas (uma por linha)" id={`${id}-aut`}>
          <textarea id={`${id}-aut`} rows={3} value={f.autorizados} onChange={(e) => rascunho.mudar({ autorizados: e.target.value })} placeholder="Sônia Nogueira (avó)" className="campo resize-y py-3 leading-relaxed" />
        </Campo>
      </Secao>

      <Secao titulo="Saúde e cuidados">
        <Campo rotulo="Alergias (deixe em branco se não tiver)" id={`${id}-alergia`}>
          <input id={`${id}-alergia`} value={f.alergias ?? ''} onChange={(e) => rascunho.mudar({ alergias: e.target.value })} className="campo" />
        </Campo>
        <Campo rotulo="Recado para a equipe da sala" id={`${id}-obs`}>
          <textarea id={`${id}-obs`} rows={3} value={f.observacoes ?? ''} onChange={(e) => rascunho.mudar({ observacoes: e.target.value })} className="campo resize-y py-3 leading-relaxed" />
        </Campo>
      </Secao>
    </PaginaDeCadastro>
  )
}
