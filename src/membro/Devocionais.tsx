import { useIgreja } from '../lib/cadastroIgreja'
import { ArrowLeft, Check, CheckCircle } from '@phosphor-icons/react'
import { Link, useParams } from 'react-router-dom'
import { Foto } from '../componentes/Foto'
import { devocionais } from '../data/igreja'
import { useArmazem } from '../lib/armazem'
import { usePassagem } from '../lib/igreja'

function Leitura({ id }: { id: string }) {
  const d = devocionais.find((x) => x.id === id)!
  const passagem = usePassagem(d.referencia)
  const [lidos, setLidos] = useArmazem<string[]>('devocionais-lidos', [])
  const [notas, setNotas] = useArmazem<Record<string, string>>('devocionais-notas', {})
  const lido = lidos.includes(d.id)

  return (
    <article>
      <Link to="/membro/devocionais" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-suave hover:text-tinta">
        <ArrowLeft size={18} /> Todos os devocionais
      </Link>
      <p className="mt-4 text-sm text-suave">
        {d.autor} · {d.minutos} min de leitura
      </p>
      <h1 className="mt-1 text-4xl leading-[1.05] font-semibold">{d.titulo}</h1>

      <blockquote className="versiculo mt-8 border-l-2 border-acento-claro pl-5 text-xl leading-relaxed">
        {passagem.estado === 'carregando' && <span className="esqueleto block h-16" aria-busy="true" />}
        {passagem.estado === 'erro' && <span className="font-sans text-base text-suave">Leia {d.referencia} na sua Bíblia.</span>}
        {passagem.estado === 'pronto' && passagem.dados.versiculos.map((v) => v.texto).join(' ')}
        <footer className="mt-3 font-sans text-sm font-semibold">{d.referencia}</footer>
      </blockquote>

      <div className="mt-8 grid gap-5 text-lg leading-[1.75]">
        {d.texto.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      <section className="mt-10 rounded-cartao bg-superficie-2 p-6">
        <h2 className="text-sm font-semibold text-acento">Para pensar</h2>
        <label htmlFor="nota" className="mt-2 block text-lg leading-snug font-semibold">
          {d.pergunta}
        </label>
        <textarea
          id="nota"
          rows={4}
          value={notas[d.id] ?? ''}
          onChange={(e) => setNotas({ ...notas, [d.id]: e.target.value })}
          placeholder="Sua anotação fica guardada só neste aparelho."
          className="campo mt-4 resize-y py-3 leading-relaxed"
        />
      </section>

      <button
        type="button"
        aria-pressed={lido}
        onClick={() => setLidos(lido ? lidos.filter((x) => x !== d.id) : [...lidos, d.id])}
        className={`botao mt-6 h-13 w-full text-base ${lido ? 'bg-ok-fundo text-ok' : 'botao-cheio'}`}
      >
        {lido ? <CheckCircle size={20} weight="fill" /> : <Check size={20} weight="bold" />}
        {lido ? 'Leitura concluída' : 'Marcar como lido'}
      </button>
    </article>
  )
}

export function Devocionais() {
  const { fotoDevocional } = useIgreja()
  const { id } = useParams()
  const [lidos] = useArmazem<string[]>('devocionais-lidos', [])
  if (id && devocionais.some((d) => d.id === id)) return <Leitura id={id} />
  const [primeiro, ...resto] = devocionais

  return (
    <div>
      <h1 className="text-3xl font-semibold">Devocionais</h1>
      <p className="num mt-1 text-suave">
        {lidos.length} de {devocionais.length} lidos
      </p>

      <Link to={`/membro/devocionais/${primeiro.id}`} className="group mt-6 block">
        <Foto chave={fotoDevocional} proporcao="3/2" className="rounded-cartao" />
        <p className="mt-4 text-sm text-suave">
          {primeiro.referencia} · {primeiro.minutos} min
        </p>
        <h2 className="mt-1 text-2xl font-semibold group-hover:text-primaria">{primeiro.titulo}</h2>
        <p className="mt-2 line-clamp-2 leading-relaxed text-suave">{primeiro.texto[0]}</p>
      </Link>

      <ul className="mt-8 border-t border-linha">
        {resto.map((d) => (
          <li key={d.id} className="border-b border-linha">
            <Link to={`/membro/devocionais/${d.id}`} className="flex min-h-20 items-center justify-between gap-4 py-4">
              <div>
                <h2 className="text-lg font-semibold">{d.titulo}</h2>
                <p className="text-sm text-suave">
                  {d.referencia} · {d.autor} · {d.minutos} min
                </p>
              </div>
              {lidos.includes(d.id) && <CheckCircle size={24} weight="fill" className="shrink-0 text-ok" aria-label="Lido" />}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
