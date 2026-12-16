import { CaretLeft, CaretRight, MagnifyingGlass, TextAa } from '@phosphor-icons/react'
import { useEffect, useId, useRef, useState } from 'react'
import { livros } from '../data/livros'
import { useArmazem } from '../lib/armazem'
import { carregarLivro, lerReferencia } from '../lib/biblia'

type Posicao = { livro: string; capitulo: number }
const TAMANHOS = [17, 19, 21, 24]

export function Biblia() {
  const [posicao, setPosicao] = useArmazem<Posicao>('biblia-posicao', { livro: 'joh', capitulo: 1 })
  const [tamanho, setTamanho] = useArmazem('biblia-tamanho', 1)
  const [marcados, setMarcados] = useArmazem<string[]>('biblia-marcados', [])
  const [versiculos, setVersiculos] = useState<string[] | null>(null)
  const [erro, setErro] = useState(false)
  const [busca, setBusca] = useState('')
  const [naoAchou, setNaoAchou] = useState(false)
  const [escolhendo, setEscolhendo] = useState(false)
  const [foco, setFoco] = useState<number | null>(null)
  const topo = useRef<HTMLDivElement>(null)
  const id = useId()

  const livro = livros.find((l) => l.codigo === posicao.livro) ?? livros[0]
  const indice = livros.indexOf(livro)

  useEffect(() => {
    let vivo = true
    setVersiculos(null)
    setErro(false)
    carregarLivro(livro.codigo)
      .then((caps) => vivo && setVersiculos(caps[posicao.capitulo - 1] ?? []))
      .catch(() => vivo && setErro(true))
    return () => {
      vivo = false
    }
  }, [livro.codigo, posicao.capitulo])

  // ao chegar por uma busca com versículo, leva a leitura até ele
  useEffect(() => {
    if (foco && versiculos) document.getElementById(`v-${foco}`)?.scrollIntoView({ block: 'center' })
  }, [foco, versiculos])

  const ir = (p: Posicao, versiculo: number | null = null) => {
    setPosicao(p)
    setFoco(versiculo)
    setEscolhendo(false)
    if (!versiculo) topo.current?.scrollIntoView()
  }
  const anterior = posicao.capitulo > 1 ? { livro: livro.codigo, capitulo: posicao.capitulo - 1 } : indice > 0 ? { livro: livros[indice - 1].codigo, capitulo: livros[indice - 1].capitulos } : null
  const proximo = posicao.capitulo < livro.capitulos ? { livro: livro.codigo, capitulo: posicao.capitulo + 1 } : indice < livros.length - 1 ? { livro: livros[indice + 1].codigo, capitulo: 1 } : null

  const buscar = (e: React.FormEvent) => {
    e.preventDefault()
    const p = lerReferencia(busca)
    if (!p) return setNaoAchou(true)
    setNaoAchou(false)
    setBusca('')
    ir({ livro: p.livro.codigo, capitulo: p.capitulo }, p.de ?? null)
  }

  const chave = (n: number) => `${livro.codigo}.${posicao.capitulo}.${n}`

  return (
    <div ref={topo} className="scroll-mt-6">
      <h1 className="sr-only">Bíblia</h1>
      <form onSubmit={buscar} className="relative">
        <MagnifyingGlass size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-suave" />
        <label htmlFor={`${id}-busca`} className="sr-only">
          Ir para uma passagem
        </label>
        <input
          id={`${id}-busca`}
          value={busca}
          onChange={(e) => {
            setBusca(e.target.value)
            setNaoAchou(false)
          }}
          placeholder="Ir para: João 3:16, Sl 23, 1 Co 13"
          className="campo pl-11"
          aria-invalid={naoAchou}
          aria-describedby={naoAchou ? `${id}-erro` : undefined}
          enterKeyHint="go"
        />
        {naoAchou && (
          <p id={`${id}-erro`} role="alert" className="mt-2 text-sm text-erro">
            Não encontrei essa passagem. Tente no formato "Livro capítulo:versículo".
          </p>
        )}
      </form>

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setEscolhendo((v) => !v)}
          aria-expanded={escolhendo}
          className="botao botao-contorno h-12 px-5 text-lg"
        >
          {livro.nome} <span className="num">{posicao.capitulo}</span>
        </button>
        <button
          type="button"
          onClick={() => setTamanho((tamanho + 1) % TAMANHOS.length)}
          aria-label={`Tamanho do texto: ${TAMANHOS[tamanho]} pixels. Tocar para mudar`}
          className="grid size-12 place-items-center rounded-full border border-linha bg-superficie"
        >
          <TextAa size={22} />
        </button>
      </div>

      {escolhendo && (
        <div className="cartao mt-3 grid gap-5 p-5 entra">
          <div className="grid gap-2">
            <label htmlFor={`${id}-livro`} className="text-sm font-medium">
              Livro
            </label>
            <select
              id={`${id}-livro`}
              value={livro.codigo}
              onChange={(e) => setPosicao({ livro: e.target.value, capitulo: 1 })}
              className="campo"
            >
              <optgroup label="Antigo Testamento">
                {livros.filter((l) => l.testamento === 'AT').map((l) => (
                  <option key={l.codigo} value={l.codigo}>
                    {l.nome}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Novo Testamento">
                {livros.filter((l) => l.testamento === 'NT').map((l) => (
                  <option key={l.codigo} value={l.codigo}>
                    {l.nome}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
          <div>
            <p className="text-sm font-medium">Capítulo</p>
            <div className="num mt-2 grid max-h-56 grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-1 overflow-y-auto">
              {Array.from({ length: livro.capitulos }, (_, i) => i + 1).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => ir({ livro: livro.codigo, capitulo: c })}
                  aria-current={c === posicao.capitulo ? 'true' : undefined}
                  className={`grid h-11 place-items-center rounded-campo text-base ${c === posicao.capitulo ? 'bg-primaria font-semibold text-sobre-primaria' : 'hover:bg-superficie-2'}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <article className="versiculo mt-8" style={{ fontSize: TAMANHOS[tamanho], lineHeight: 1.75 }} aria-busy={!versiculos && !erro}>
        {erro && (
          <div className="font-sans text-base">
            <p className="text-suave">Não foi possível carregar este capítulo. Verifique a conexão.</p>
            <button type="button" className="botao botao-contorno mt-4" onClick={() => setPosicao({ ...posicao })}>
              Tentar de novo
            </button>
          </div>
        )}
        {!versiculos && !erro && (
          <div className="grid gap-4">
            {[100, 92, 97, 80, 95, 88, 60].map((w, i) => (
              <div key={i} className="esqueleto h-5" style={{ width: `${w}%` }} />
            ))}
          </div>
        )}
        {versiculos?.map((texto, i) => {
          const n = i + 1
          const marcado = marcados.includes(chave(n))
          return (
            <span
              key={n}
              id={`v-${n}`}
              role="button"
              tabIndex={0}
              aria-pressed={marcado}
              onClick={() => setMarcados(marcado ? marcados.filter((m) => m !== chave(n)) : [...marcados, chave(n)])}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  e.currentTarget.click()
                }
              }}
              className={`cursor-pointer box-decoration-clone px-0.5 transition-colors duration-150 ${marcado ? 'bg-alerta-fundo' : foco === n ? 'bg-tom' : ''}`}
            >
              <sup className="num mr-1 font-sans text-[0.6em] font-semibold text-acento">{n}</sup>
              {texto}{' '}
            </span>
          )
        })}
      </article>

      {versiculos && (
        <>
          <nav aria-label="Capítulos" className="mt-10 flex justify-between gap-3">
            <button type="button" disabled={!anterior} onClick={() => anterior && ir(anterior)} className="botao botao-contorno disabled:opacity-40">
              <CaretLeft size={18} weight="bold" /> Anterior
            </button>
            <button type="button" disabled={!proximo} onClick={() => proximo && ir(proximo)} className="botao botao-contorno disabled:opacity-40">
              Próximo <CaretRight size={18} weight="bold" />
            </button>
          </nav>
          <p className="mt-8 text-center text-xs leading-relaxed text-suave">
            Toque num versículo para destacar. Texto: Bíblia Livre (BLIVRE), licença CC BY 3.0 BR.
          </p>
        </>
      )}
    </div>
  )
}
