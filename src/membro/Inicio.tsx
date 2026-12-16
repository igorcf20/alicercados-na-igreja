import { ArrowRight, Check, HandsPraying, X } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { Foto } from '../componentes/Foto'
import { useToque } from '../componentes/Toque'
import { Avatar, Etiqueta } from '../componentes/ui'
import { devocionais, EU } from '../data/igreja'
import { Banners } from '../componentes/banner'
import { rotuloDeAcesso } from '../componentes/evento'
import { gruposDe, podeVer, useBanners, useEscalas, useEventos, useMembros, usePedidos } from '../lib/dados'
import { diaDoAno, formatar, relativo, saudacao } from '../lib/datas'
import { referenciaDoDia, usePassagem } from '../lib/igreja'

export function Inicio() {
  const eu = useMembros().porId(EU)
  const { escalas, ajustar } = useEscalas()
  const { eventos, inscricoes } = useEventos()
  const { pedidos, alternarOracao, enviar } = usePedidos()
  const avisar = useToque()
  const versiculo = usePassagem(referenciaDoDia())
  const [pedido, setPedido] = useState('')
  const id = useId()

  const minhas = escalas.flatMap((e) =>
    e.funcoes.map((f, indice) => ({ ...f, indice, escala: e })).filter((f) => f.membro === EU),
  )
  const devocional = devocionais[diaDoAno() % devocionais.length]
  const proximoInscrito = eventos.find((e) => inscricoes.includes(e.id))
  const { ativos } = useBanners()
  const meusGrupos = gruposDe(eu)
  const reservados = eventos.filter((e) => e.restrito?.length && podeVer(e, meusGrupos) && e.inicio > new Date())

  return (
    <div className="grid gap-10">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-suave first-letter:uppercase">{formatar.dataLonga(new Date())}</p>
          <h1 className="text-3xl font-semibold">
            {saudacao()}, {eu?.nome.split(' ')[0]}
          </h1>
        </div>
        <span className="lg:hidden">
          <Avatar nome={eu?.nome ?? 'Membro'} tamanho={44} />
        </span>
      </header>

      <Banners banners={ativos} compacto />

      {reservados.length > 0 && (
        <section aria-labelledby="titulo-reservados">
          <h2 id="titulo-reservados" className="text-lg font-semibold">
            Reservado para você
          </h2>
          <ul className="mt-2">
            {reservados.map((e) => (
              <li key={e.id} className="border-b border-linha last:border-b-0">
                <Link to={`/membro/eventos/${e.id}`} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 hover:text-primaria">
                  <span>
                    <span className="font-medium">{e.titulo}</span>
                    <span className="block text-sm text-suave">{rotuloDeAcesso(e)}</span>
                  </span>
                  <span className="num shrink-0 text-sm text-suave">
                    <span className="first-letter:uppercase">{formatar.diaSemanaCurto(e.inicio)}</span>, {formatar.dataCurta(e.inicio)} · {formatar.hora(e.inicio)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {minhas.length > 0 && (
        <section aria-labelledby="t-escala">
          <h2 id="t-escala" className="text-lg font-semibold">
            Você está na escala
          </h2>
          <ul className="mt-3 grid gap-3">
            {minhas.map((f) => (
              <li key={`${f.escala.id}-${f.indice}`} className="cartao p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold">{f.funcao}</p>
                    <p className="num text-sm text-suave">
                      {f.escala.culto} · {formatar.diaSemanaCurto(f.escala.inicio)}, {formatar.hora(f.escala.inicio)} · {relativo(f.escala.inicio)}
                    </p>
                  </div>
                  {f.resposta === 'confirmado' && <Etiqueta tom="ok">Confirmado</Etiqueta>}
                  {f.resposta === 'recusou' && <Etiqueta tom="erro">Você avisou que não pode</Etiqueta>}
                </div>
                {f.resposta === 'pendente' ? (
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      className="botao botao-cheio"
                      onClick={() => {
                        ajustar(f.escala.id, f.indice, { resposta: 'confirmado' })
                        avisar('Presença confirmada', () => ajustar(f.escala.id, f.indice, { resposta: 'pendente' }))
                      }}
                    >
                      <Check size={18} weight="bold" /> Confirmar
                    </button>
                    <button
                      type="button"
                      className="botao botao-contorno"
                      onClick={() => {
                        ajustar(f.escala.id, f.indice, { resposta: 'recusou' })
                        avisar('A liderança foi avisada', () => ajustar(f.escala.id, f.indice, { resposta: 'pendente' }))
                      }}
                    >
                      <X size={18} weight="bold" /> Não posso
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="mt-3 text-sm font-medium text-primaria underline decoration-linha underline-offset-4"
                    onClick={() => ajustar(f.escala.id, f.indice, { resposta: 'pendente' })}
                  >
                    Mudar resposta
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="t-versiculo" className="rounded-cartao bg-noite-2 p-6 text-neve md:p-8">
        <h2 id="t-versiculo" className="text-sm font-semibold text-acento-claro">
          Versículo do dia
        </h2>
        {versiculo.estado === 'carregando' && (
          <div className="mt-4 grid gap-3" aria-busy="true">
            <div className="h-6 w-full rounded-campo bg-white/10" />
            <div className="h-6 w-4/5 rounded-campo bg-white/10" />
          </div>
        )}
        {versiculo.estado === 'erro' && <p className="mt-4 text-neve/70">Não foi possível carregar o versículo agora.</p>}
        {versiculo.estado === 'pronto' && (
          <>
            <p className="versiculo mt-3 text-2xl leading-snug md:text-3xl">
              {versiculo.dados.versiculos.map((v) => v.texto).join(' ')}
            </p>
            <p className="mt-4 text-sm font-semibold">{versiculo.dados.referencia}</p>
          </>
        )}
      </section>

      <Link to={`/membro/devocionais/${devocional.id}`} className="group grid grid-cols-[112px_1fr] items-center gap-4 sm:grid-cols-[160px_1fr] sm:gap-6">
        <Foto chave="devocional" proporcao="1/1" className="rounded-cartao" />
        <div>
          <p className="text-sm text-suave">Devocional de hoje · {devocional.minutos} min</p>
          <h2 className="mt-1 text-xl font-semibold sm:text-2xl">{devocional.titulo}</h2>
          <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-primaria">
            Ler agora
            <ArrowRight size={16} weight="bold" className="transition-transform duration-200 ease-saida group-hover:translate-x-1" />
          </p>
        </div>
      </Link>

      {proximoInscrito && (
        <section aria-labelledby="t-inscrito" className="cartao flex items-center gap-4 p-5">
          <div className="num grid w-14 shrink-0 place-items-center rounded-campo bg-tom py-2 text-primaria">
            <span className="text-xs font-semibold uppercase">{formatar.mesCurto(proximoInscrito.inicio)}</span>
            <span className="text-xl leading-tight font-semibold">{formatar.dia(proximoInscrito.inicio)}</span>
          </div>
          <div className="min-w-0">
            <h2 id="t-inscrito" className="text-sm text-suave">
              Você está inscrito
            </h2>
            <p className="truncate font-semibold">{proximoInscrito.titulo}</p>
          </div>
        </section>
      )}

      <section aria-labelledby="t-oracao">
        <h2 id="t-oracao" className="text-lg font-semibold">
          Pedidos de oração
        </h2>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (pedido.trim().length < 5) return
            enviar(eu?.nome ?? 'Membro', pedido.trim())
            setPedido('')
            avisar('Pedido compartilhado com a igreja')
          }}
        >
          <label htmlFor={`${id}-pedido`} className="sr-only">
            Escreva o seu pedido de oração
          </label>
          <input
            id={`${id}-pedido`}
            value={pedido}
            onChange={(e) => setPedido(e.target.value)}
            placeholder="Escreva o seu pedido"
            className="campo"
          />
          <button type="submit" className="botao botao-cheio shrink-0" disabled={pedido.trim().length < 5}>
            Enviar
          </button>
        </form>
        <ul className="mt-4 grid gap-1">
          {pedidos.map((p) => (
            <li key={p.id} className="flex items-start gap-3 border-b border-linha py-4 last:border-b-0">
              <Avatar nome={p.nome} />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-suave">
                  <span className="font-semibold text-tinta">{p.nome}</span> · {p.diasAtras === 0 ? 'hoje' : `há ${p.diasAtras} dias`}
                </p>
                <p className="mt-0.5 leading-relaxed">{p.pedido}</p>
              </div>
              <button
                type="button"
                aria-pressed={p.euOro}
                onClick={() => alternarOracao(p.id)}
                className={`num flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-semibold transition-[background-color,color,transform] duration-150 active:scale-95 ${p.euOro ? 'bg-primaria text-sobre-primaria' : 'bg-superficie-2 text-suave hover:text-tinta'}`}
              >
                <HandsPraying size={18} weight={p.euOro ? 'fill' : 'regular'} />
                {p.orando}
                <span className="sr-only">{p.euOro ? ' pessoas orando, incluindo você' : ' pessoas orando. Orar também'}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
