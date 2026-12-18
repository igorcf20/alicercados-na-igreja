import { Check, Crosshair, ListBullets, MapPin, MapTrifold, UsersThree } from '@phosphor-icons/react'
import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react'
import { Foto } from '../componentes/Foto'
import { useGrupos, useMembros, useVisitantes } from '../lib/dados'
import { chaveDoDia } from '../lib/datas'
import { comPincel, FotoComFita } from './arte'
import { container, tituloDeSecao } from './secoes'
import { DIAS, gruposIniciais, maisPerto, quandoSeReune, rotuloDeDistancia, type PequenoGrupo, type Ponto } from '../lib/grupos'

const Mapa = lazy(() => import('../componentes/MapaDeCelulas'))

/*
  Células no site: quem ainda não é da igreja acha um grupo perto de casa e pede para conhecer.
  O endereço da casa não aparece aqui (é a casa de alguém); só o bairro. O pedido vira uma
  ficha de visitante com interesse em célula, e o painel avisa quem acompanha.
*/

const TODOS = 'Todos'

function PedirParaConhecer({ grupo, aoTerminar }: { grupo: PequenoGrupo; aoTerminar: () => void }) {
  const { salvar } = useVisitantes()
  const { porId } = useMembros()
  const id = useId()
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [erro, setErro] = useState('')
  const [feito, setFeito] = useState(false)
  const lider = porId(grupo.lider)

  if (feito)
    return (
      <p role="status" className="flex items-start gap-2 rounded-campo bg-ok-fundo px-3 py-3 text-ok entra">
        <Check size={18} weight="bold" className="mt-0.5 shrink-0" />
        <span>
          Pronto, {nome.split(' ')[0]}. {lider ? `${lider.nome.split(' ')[0]}, que lidera a célula,` : 'A liderança'} vai mandar mensagem com o endereço.
        </span>
      </p>
    )

  return (
    <form
      noValidate
      className="grid gap-3 entra"
      onSubmit={(e) => {
        e.preventDefault()
        if (nome.trim().length < 2) return setErro('Escreva o seu nome.')
        if (telefone.replace(/\D/g, '').length < 8) return setErro('Deixe um WhatsApp para a liderança mandar o endereço.')
        salvar({
          nome: nome.trim(),
          telefone: telefone.trim(),
          primeiraVisita: chaveDoDia(new Date()),
          comoConheceu: 'Site da igreja',
          interesses: ['Célula'],
          aceitaContato: true,
          bairro: grupo.bairro,
          responsavel: grupo.lider,
          observacoes: `Pediu pelo site para conhecer a célula ${grupo.nome} (${quandoSeReune(grupo)}).`,
        })
        setFeito(true)
      }}
    >
      <div className="grid gap-2">
        <label htmlFor={`${id}-n`} className="text-sm font-medium">
          Seu nome
        </label>
        <input id={`${id}-n`} autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} className="campo" />
      </div>
      <div className="grid gap-2">
        <label htmlFor={`${id}-t`} className="text-sm font-medium">
          WhatsApp
        </label>
        <input id={`${id}-t`} type="tel" inputMode="tel" autoComplete="tel" value={telefone} onChange={(e) => setTelefone(e.target.value)} className="campo num" aria-describedby={erro ? `${id}-e` : undefined} aria-invalid={!!erro} />
      </div>
      {erro && (
        <p id={`${id}-e`} className="text-sm text-erro">
          {erro}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="botao botao-cheio">
          Enviar
        </button>
        <button type="button" onClick={aoTerminar} className="botao botao-quieto">
          Cancelar
        </button>
      </div>
    </form>
  )
}

function Filtro({ ativo, aoClicar, children }: { ativo: boolean; aoClicar: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={ativo} onClick={aoClicar} className={`min-h-11 rounded-campo border px-4 text-sm font-medium transition-colors duration-150 ${ativo ? 'border-primaria bg-primaria text-sobre-primaria' : 'border-borda-campo hover:bg-superficie'}`}>
      {children}
    </button>
  )
}

function useEmTela<T extends Element>() {
  const ref = useRef<T>(null)
  const [visto, setVisto] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || visto) return
    const obs = new IntersectionObserver(([e]) => e.isIntersecting && setVisto(true), { rootMargin: '600px 0px' })
    obs.observe(el)
    return () => obs.disconnect()
  }, [visto])
  return [ref, visto] as const
}

type Origem = { ponto: Ponto; como: 'local' | 'bairro'; bairro?: string }

export function CelulasPublicas() {
  const { grupos: salvos } = useGrupos()
  const { porId } = useMembros()
  const [publico, setPublico] = useState(TODOS)
  const [dia, setDia] = useState<number | null>(null)
  const [pedindo, setPedindo] = useState<string | null>(null)
  const [selecionada, setSelecionada] = useState<string | undefined>()
  const [origem, setOrigem] = useState<Origem | null>(null)
  const [buscando, setBuscando] = useState(false)
  const [aviso, setAviso] = useState('')
  // no celular a lista vem primeiro; o mapa abre por um botão
  const [verMapa, setVerMapa] = useState(false)
  const [refMapa, mapaVisivel] = useEmTela<HTMLDivElement>()
  const id = useId()

  // células antigas, guardadas antes de existir o ponto no mapa, recebem o ponto da demonstração
  const grupos = salvos.map((g) => ({ ...g, ponto: g.ponto ?? gruposIniciais.find((x) => x.id === g.id)?.ponto }))
  const publicos = [TODOS, ...new Set(grupos.map((g) => g.publico).filter((p): p is string => !!p))]
  const dias = [...new Set(grupos.map((g) => g.dia))].sort()
  const bairros = [...new Set(grupos.filter((g) => g.bairro && g.ponto).map((g) => g.bairro!))].sort()
  const filtradas = grupos.filter((g) => (publico === TODOS || g.publico === publico) && (dia === null || g.dia === dia))
  const distancias = origem ? new Map(maisPerto(filtradas, origem.ponto).map((d) => [d.grupo.id, d.km])) : undefined
  const lista = distancias ? [...filtradas].sort((a, b) => (distancias.get(a.id) ?? Infinity) - (distancias.get(b.id) ?? Infinity)) : filtradas
  const maisProxima = distancias ? lista.find((g) => g.aberta !== false && distancias.has(g.id)) : undefined
  const longe = maisProxima && distancias!.get(maisProxima.id)! > 50
  const distancia = (km: number) => (origem?.como === 'bairro' && km < 0.3 ? 'no seu bairro' : rotuloDeDistancia(km))

  const usarLocalizacao = () => {
    if (!navigator.geolocation) return setAviso('Este navegador não informa a localização. Escolha o seu bairro ao lado.')
    setBuscando(true)
    setAviso('')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setBuscando(false)
        setOrigem({ ponto: [pos.coords.latitude, pos.coords.longitude], como: 'local' })
        setSelecionada(undefined)
      },
      () => {
        setBuscando(false)
        setAviso('Não deu para saber onde você está. Escolha o seu bairro ao lado.')
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    )
  }

  const escolherBairro = (bairro: string) => {
    setAviso('')
    if (!bairro) return setOrigem(null)
    const g = grupos.find((x) => x.bairro === bairro && x.ponto)
    if (g?.ponto) setOrigem({ ponto: g.ponto, como: 'bairro', bairro })
    setSelecionada(undefined)
  }

  useEffect(() => {
    if (maisProxima && !longe) setSelecionada(maisProxima.id)
  }, [maisProxima?.id, longe])

  return (
    <section id="celulas" aria-labelledby="titulo-celulas" className="bg-areia py-20 md:py-32">
      <div className={container}>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-6">
            <div data-revela>
              <h2 data-titulo id="titulo-celulas" className={tituloDeSecao}>
                {comPincel('Células nos bairros')}
              </h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-suave">Grupos pequenos que se reúnem nas casas durante a semana. Veja qual fica mais perto de você e peça para conhecer.</p>
            </div>
            <FotoComFita chave="celula" proporcao="16/10" corte="esquerda" className="mt-10 max-lg:hidden" />
          </div>

          {/* quadro escuro levemente inclinado com a busca, como na referência */}
          <div data-revela className="carvao grid gap-5 rounded-cartao p-6 sm:p-8 lg:col-span-6 lg:-rotate-[1.5deg]">
            <h3 className="text-2xl font-extrabold">Ache a célula mais perto de você</h3>
            <button type="button" onClick={usarLocalizacao} disabled={buscando} className="botao botao-cheio h-13 justify-self-start disabled:opacity-70">
              <Crosshair size={20} weight="bold" /> {buscando ? 'Procurando você...' : 'Usar minha localização'}
            </button>
            <div className="grid gap-2">
              <label htmlFor={`${id}-bairro`} className="text-sm font-semibold">
                Ou escolha o seu bairro
              </label>
              <div className="relative">
                <MapPin size={20} weight="fill" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-marca" />
                <select id={`${id}-bairro`} value={origem?.como === 'bairro' ? origem.bairro : ''} onChange={(e) => escolherBairro(e.target.value)} className="campo h-13 pl-12">
                  <option value="">Todos os bairros</option>
                  {bairros.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-suave" aria-live="polite">
              {aviso ||
                (longe
                  ? `A célula mais perto fica ${rotuloDeDistancia(distancias!.get(maisProxima!.id)!)} de você. Esta é a igreja de demonstração; numa igreja de verdade aparecem as células da sua cidade.`
                  : maisProxima
                    ? `A mais perto de ${origem?.como === 'bairro' ? origem.bairro : 'você'} é ${maisProxima.nome}, ${distancia(distancias!.get(maisProxima.id)!)}.`
                    : 'A sua localização só é usada aqui na página, para ordenar as células. Ela não é enviada nem guardada.')}
            </p>
          </div>
        </div>

        <div data-revela className="mt-16 flex flex-wrap gap-x-6 gap-y-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Para quem">
            {publicos.map((p) => (
              <Filtro key={p} ativo={publico === p} aoClicar={() => setPublico(p)}>
                {p}
              </Filtro>
            ))}
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Dia da semana">
            <Filtro ativo={dia === null} aoClicar={() => setDia(null)}>
              Qualquer dia
            </Filtro>
            {dias.map((d) => (
              <Filtro key={d} ativo={dia === d} aoClicar={() => setDia(d)}>
                {DIAS[d]}
              </Filtro>
            ))}
          </div>
        </div>

        <div role="group" aria-label="Como ver as células" className="mt-6 inline-flex rounded-campo border-[1.5px] border-borda-campo p-1 lg:hidden">
          {[
            { mapa: false, rotulo: 'Lista', Icone: ListBullets },
            { mapa: true, rotulo: 'Mapa', Icone: MapTrifold },
          ].map(({ mapa, rotulo, Icone }) => (
            <button key={rotulo} type="button" aria-pressed={verMapa === mapa} onClick={() => setVerMapa(mapa)} className={`flex min-h-11 items-center gap-2 rounded-[9px] px-4 font-semibold ${verMapa === mapa ? 'bg-primaria text-sobre-primaria' : ''}`}>
              <Icone size={18} /> {rotulo}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start">
          <div ref={refMapa} className={`${verMapa ? '' : 'max-lg:hidden'} h-80 md:h-[26rem] lg:sticky lg:top-24 lg:order-2 lg:h-[calc(100dvh-8rem)] lg:max-h-[40rem]`}>
            {mapaVisivel ? (
              <Suspense fallback={<div className="esqueleto h-full rounded-cartao" aria-hidden="true" />}>
                <Mapa
                  marcadores={lista.filter((g) => g.ponto).map((g) => ({ id: g.id, nome: g.nome, ponto: g.ponto!, fechada: g.aberta === false }))}
                  voce={origem?.como === 'local' ? origem.ponto : undefined}
                  selecionada={selecionada}
                  aoEscolher={(gid) => {
                    setSelecionada(gid)
                    document.getElementById(`celula-${gid}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
                  }}
                />
              </Suspense>
            ) : (
              <div className="esqueleto h-full rounded-cartao" aria-hidden="true" />
            )}
          </div>

          {lista.length === 0 ? (
            <div className={`${verMapa ? 'max-lg:hidden' : ''} rounded-cartao bg-superficie p-8`}>
              <p className="font-semibold">Nenhuma célula com esses filtros.</p>
              <button type="button" onClick={() => (setPublico(TODOS), setDia(null))} className="mt-3 font-medium text-primaria underline decoration-linha underline-offset-4">
                Ver todas
              </button>
            </div>
          ) : (
            <ul className={`${verMapa ? 'max-lg:hidden' : ''} grid gap-4`}>
              {lista.map((g) => {
                const lider = porId(g.lider)
                const fechada = g.aberta === false
                const km = distancias?.get(g.id)
                const ativa = selecionada === g.id
                return (
                  <li
                    key={g.id}
                    id={`celula-${g.id}`}
                    className={`cartao grid grid-cols-[6rem_minmax(0,1fr)] gap-4 p-3 transition-colors duration-200 sm:grid-cols-[9rem_minmax(0,1fr)] sm:p-4 ${ativa ? 'border-primaria ring-1 ring-primaria' : ''}`}
                  >
                    <button type="button" onClick={() => setSelecionada(g.id)} aria-label={`Ver ${g.nome} no mapa`} className="self-start">
                      <Foto chave={g.foto ?? 'celula'} alt="" proporcao="1/1" className="rounded-campo" />
                    </button>
                    <div className="grid min-w-0 content-start gap-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <h3 className="text-lg font-semibold">
                          <button type="button" onClick={() => setSelecionada(g.id)} className="text-left hover:text-primaria">
                            {g.nome}
                          </button>
                        </h3>
                        {km !== undefined && <span className={`num text-sm font-semibold ${g.id === maisProxima?.id && !longe ? 'text-primaria' : 'text-suave'}`}>{distancia(km)}</span>}
                      </div>
                      <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-suave">
                        <span className="num">{quandoSeReune(g)}</span>
                        <span className="flex items-center gap-1">
                          <MapPin size={15} className="text-primaria" /> {g.bairro ?? 'Endereço com a liderança'}
                        </span>
                        {g.publico && (
                          <span className="flex items-center gap-1">
                            <UsersThree size={15} className="text-primaria" /> {g.publico}
                          </span>
                        )}
                      </p>
                      <p className="text-sm leading-relaxed text-suave">{g.descricao}</p>
                      {lider && <p className="text-sm">Liderada por {lider.nome}</p>}
                      {fechada ? (
                        <p className="rounded-campo bg-alerta-fundo px-3 py-2 text-sm text-alerta">Está cheia no momento. Veja outra perto de você.</p>
                      ) : pedindo === g.id ? (
                        <PedirParaConhecer grupo={g} aoTerminar={() => setPedindo(null)} />
                      ) : (
                        <button type="button" onClick={() => (setPedindo(g.id), setSelecionada(g.id))} className="botao botao-contorno justify-self-start">
                          Quero conhecer
                        </button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
