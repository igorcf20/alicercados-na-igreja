import { Check, MapPin, UsersThree } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Foto } from '../componentes/Foto'
import { useGrupos, useMembros, useVisitantes } from '../lib/dados'
import { chaveDoDia } from '../lib/datas'
import { DIAS, quandoSeReune, type PequenoGrupo } from '../lib/grupos'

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
    <button type="button" aria-pressed={ativo} onClick={aoClicar} className={`min-h-11 rounded-campo border px-4 text-sm font-medium transition-colors duration-150 ${ativo ? 'border-primaria bg-primaria text-neve' : 'border-linha hover:bg-superficie-2'}`}>
      {children}
    </button>
  )
}

export function CelulasPublicas() {
  const { grupos } = useGrupos()
  const { porId } = useMembros()
  const [publico, setPublico] = useState(TODOS)
  const [dia, setDia] = useState<number | null>(null)
  const [pedindo, setPedindo] = useState<string | null>(null)

  const publicos = [TODOS, ...new Set(grupos.map((g) => g.publico).filter((p): p is string => !!p))]
  const dias = [...new Set(grupos.map((g) => g.dia))].sort()
  const lista = grupos.filter((g) => (publico === TODOS || g.publico === publico) && (dia === null || g.dia === dia))

  return (
    <section id="celulas" aria-labelledby="titulo-celulas" className="py-24 md:py-36">
      <div className="mx-auto w-full max-w-[1400px] px-6 md:px-10">
        <div data-revela className="max-w-3xl">
          <h2 id="titulo-celulas" className="text-4xl leading-none font-semibold md:text-6xl">
            Uma célula perto de casa
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-suave">Grupos pequenos que se reúnem nas casas durante a semana. Escolha um e peça para conhecer: a liderança manda o endereço.</p>
        </div>

        <div data-revela className="mt-10 grid gap-3">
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

        {lista.length === 0 ? (
          <div className="mt-8 rounded-cartao bg-superficie-2 p-8">
            <p className="font-semibold">Nenhuma célula com esses filtros.</p>
            <button type="button" onClick={() => (setPublico(TODOS), setDia(null))} className="mt-3 font-medium text-primaria underline decoration-linha underline-offset-4">
              Ver todas
            </button>
          </div>
        ) : (
          <ul className="mt-8 grid gap-6 md:grid-cols-2">
            {lista.map((g) => {
              const lider = porId(g.lider)
              const fechada = g.aberta === false
              return (
                <li key={g.id} className="cartao grid content-start overflow-hidden entra">
                  <Foto chave={g.foto ?? 'celula'} alt={`Reunião da célula ${g.nome}`} proporcao="16/9" />
                  <div className="grid gap-3 p-5">
                    <div>
                      <h3 className="text-xl font-semibold">{g.nome}</h3>
                      <p className="num mt-1 text-suave">{quandoSeReune(g)}</p>
                    </div>
                    <p className="leading-relaxed text-suave">{g.descricao}</p>
                    <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                      <span className="flex items-center gap-1.5">
                        <MapPin size={16} className="text-primaria" /> {g.bairro ?? 'Endereço com a liderança'}
                      </span>
                      {g.publico && (
                        <span className="flex items-center gap-1.5">
                          <UsersThree size={16} className="text-primaria" /> {g.publico}
                        </span>
                      )}
                    </p>
                    {lider && <p className="text-sm text-suave">Liderada por {lider.nome}</p>}
                    {fechada ? (
                      <p className="rounded-campo bg-alerta-fundo px-3 py-2 text-sm text-alerta">Está cheia no momento. Veja outra perto de você.</p>
                    ) : pedindo === g.id ? (
                      <PedirParaConhecer grupo={g} aoTerminar={() => setPedindo(null)} />
                    ) : (
                      <button type="button" onClick={() => setPedindo(g.id)} className="botao botao-contorno justify-self-start">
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
    </section>
  )
}
