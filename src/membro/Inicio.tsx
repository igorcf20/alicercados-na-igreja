import { useIgreja } from '../lib/cadastroIgreja'
import { ArrowRight, CaretRight, Check, CheckCircle, ClipboardText, HandsPraying, HouseLine, LockSimple, UserPlus, UsersThree, X } from '@phosphor-icons/react'
import { useEffect, useId, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Foto } from '../componentes/Foto'
import { useToque } from '../componentes/Toque'
import { Avatar, Etiqueta } from '../componentes/ui'
import { devocionais, EU } from '../data/igreja'
import { Banners } from '../componentes/banner'
import { rotuloDeAcesso } from '../componentes/evento'
import { gruposDe, podeVer, useBanners, useCriancas, useEquipes, useEscalas, useEventos, useFormularios, useGrupos, useMembros, usePedidos } from '../lib/dados'
import { jaPassou, resumoDaEscala } from '../lib/escalas'
import { SALAS } from '../lib/criancas'
import { situacaoDe } from '../lib/formularios'
import { chaveDaChamada, encontrosPassados, proximoEncontro } from '../lib/grupos'
import { diaDoAno, formatar, relativo, saudacao } from '../lib/datas'
import { referenciaDoDia, usePassagem } from '../lib/igreja'

/** "hoje", "amanhã" ou "no domingo, 20/12" */
function quandoServe(d: Date) {
  const hoje = new Date()
  if (d.toDateString() === hoje.toDateString()) return 'hoje'
  if (d.toDateString() === new Date(hoje.getTime() + 864e5).toDateString()) return 'amanhã'
  const dia = formatar.diaSemana(d)
  return `${/^(sábado|domingo)/i.test(dia) ? 'no' : 'na'} ${dia.toLowerCase()}, ${formatar.dataCurta(d)},`
}

export function Inicio() {
  const { fotoDevocional } = useIgreja()
  const eu = useMembros().porId(EU)
  const { escalas, ajustar } = useEscalas()
  const { eventos, inscricoes } = useEventos()
  const { pedidos, alternarOracao, enviar } = usePedidos()
  const avisar = useToque()
  const versiculo = usePassagem(referenciaDoDia())
  const [pedido, setPedido] = useState('')
  const [reservado, setReservado] = useState(false)
  const id = useId()
  const { hash } = useLocation()
  // quem chega por um aviso cai direto na parte que ele menciona
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  const { lideradasPor, porId: equipePorId } = useEquipes()
  const lidero = lideradasPor(EU)
  const daMinhaEquipe = escalas.filter((e) => lidero.some((q) => q.id === e.equipe) && !jaPassou(e))
  const faltamNaEquipe = daMinhaEquipe.reduce((s, e) => s + resumoDaEscala(e).recusas + resumoDaEscala(e).pendentes, 0)
  const minhas = escalas.flatMap((e) =>
    e.funcoes.map((f, indice) => ({ ...f, indice, escala: e })).filter((f) => f.membro === EU),
  )
  const devocional = devocionais[diaDoAno() % devocionais.length]
  const proximoInscrito = eventos.find((e) => inscricoes.includes(e.id))
  const { ativos } = useBanners()
  const meusGrupos = gruposDe(eu)
  const { grupos, chamadas } = useGrupos()
  const meuGrupo = grupos.find((g) => g.nome === eu?.grupo)
  const ultimoEncontro = meuGrupo ? encontrosPassados(meuGrupo, 1)[0] : undefined
  const chamadaPendente = meuGrupo?.lider === EU && ultimoEncontro && !chamadas[chaveDaChamada(meuGrupo.id, ultimoEncontro)]
  const { formularios, respostas } = useFormularios()
  const formulariosAbertos = formularios.filter((f) => situacaoDe(f) === 'aberto' && !respostas.some((r) => r.formulario === f.id && r.membro === EU))
  const { criancas, deHoje } = useCriancas()
  const meusFilhos = criancas.filter((c) => c.responsaveis.includes(EU) && deHoje[c.id] && !deHoje[c.id].saida)
  const chamandoPor = meusFilhos.find((c) => deHoje[c.id].chamado)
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
        <Link to="/membro/perfil" aria-label="Meu perfil e agenda" className="grid justify-items-center gap-1 rounded-campo lg:hidden">
          <Avatar nome={eu?.nome ?? 'Membro'} tamanho={44} />
          <span className="text-xs font-medium text-primaria">Perfil</span>
        </Link>
      </header>

      <Banners banners={ativos} compacto />

      {minhas.length > 0 && (
        <section aria-labelledby="t-escala">
          <h2 id="t-escala" className="scroll-mt-6 text-lg font-semibold">
            Sua escala
          </h2>
          <ul className="mt-3 grid gap-3">
            {minhas.filter((f) => !jaPassou(f.escala)).map((f) => (
              <li key={`${f.escala.id}-${f.indice}`} className="cartao p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold first-letter:uppercase">
                      {f.resposta === 'recusou' ? 'Você não vai servir' : 'Você serve'} {quandoServe(f.escala.inicio)} na equipe {equipePorId(f.escala.equipe)?.nome ?? ''}
                    </p>
                    <p className="text-sm font-medium text-primaria">{f.funcao}</p>
                    <p className="num text-sm text-suave">
                      {f.escala.culto}, {formatar.hora(f.escala.inicio)} · {relativo(f.escala.inicio)}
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

      {meusFilhos.length > 0 && (
        <section aria-labelledby="t-filhos" className={`rounded-cartao p-5 ${chamandoPor ? 'bg-acento-claro text-noite' : 'bg-tom'}`}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="t-filhos" className="font-semibold">
                {chamandoPor ? `A equipe do ${SALAS.find((s) => s.id === deHoje[chamandoPor.id].sala)?.nome} está chamando você` : meusFilhos.length === 1 ? `${meusFilhos[0].nome.split(' ')[0]} está na sala` : 'Suas crianças estão nas salas'}
              </h2>
              <ul className="mt-1 text-sm">
                {meusFilhos.map((c) => {
                  const sala = SALAS.find((s) => s.id === deHoje[c.id].sala)
                  return (
                    <li key={c.id}>
                      {c.nome.split(' ')[0]}: {sala?.nome}, {sala?.local}
                    </li>
                  )
                })}
              </ul>
            </div>
            <p className="shrink-0 text-right">
              <span className="block text-xs">Código</span>
              <span className="num font-display text-3xl leading-none font-semibold">{deHoje[meusFilhos[0].id].codigo}</span>
            </p>
          </div>
          <p className="mt-3 text-sm">{chamandoPor ? 'Vá até a sala com a sua etiqueta.' : 'Para buscar, mostre a etiqueta com este código na porta da sala.'}</p>
        </section>
      )}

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

      {lidero.length > 0 && (
        <Link to="/membro/equipe" className="group flex items-center gap-4 rounded-cartao border border-linha bg-superficie p-5 transition-colors hover:border-primaria/40">
          <span className="grid size-11 shrink-0 place-items-center rounded-campo bg-tom text-primaria">
            <UsersThree size={22} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Escalas da equipe {lidero.map((q) => q.nome).join(' e ')}</span>
            <span className="num block text-sm text-suave">
              {daMinhaEquipe.length === 0 ? 'Nenhuma escala montada ainda' : faltamNaEquipe === 0 ? 'Todo mundo confirmou' : `${faltamNaEquipe} ${faltamNaEquipe === 1 ? 'resposta pendente ou recusa' : 'respostas pendentes ou recusas'}`}
            </span>
          </span>
          <CaretRight size={18} className="shrink-0 text-suave transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}

      {!meuGrupo && (
        <Link to="/membro/celulas" className="cartao flex items-center gap-4 p-5 transition-colors duration-150 hover:bg-superficie-2">
          <span className="grid size-12 shrink-0 place-items-center rounded-campo bg-tom text-primaria">
            <HouseLine size={24} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm text-suave">Você ainda não está numa célula</span>
            <span className="block font-semibold">Encontre uma perto de casa</span>
          </span>
          <CaretRight size={20} />
        </Link>
      )}

      {meuGrupo && (
        <Link to="/membro/grupo" className={`flex items-center gap-4 rounded-cartao p-5 transition-colors duration-150 ${chamadaPendente ? 'bg-acento-claro text-noite hover:brightness-95' : 'cartao hover:bg-superficie-2'}`}>
          <span className={`grid size-12 shrink-0 place-items-center rounded-campo ${chamadaPendente ? 'bg-noite/10' : 'bg-tom text-primaria'}`}>
            <HouseLine size={24} />
          </span>
          <span className="min-w-0 flex-1">
            <span className={`block text-sm ${chamadaPendente ? '' : 'text-suave'}`}>Célula {meuGrupo.nome}</span>
            <span className="num block font-semibold first-letter:uppercase">
              {chamadaPendente ? `Falta a chamada de ${formatar.dataCurta(new Date(`${ultimoEncontro}T12:00`))}` : `${formatar.diaSemana(proximoEncontro(meuGrupo))}, às ${formatar.hora(proximoEncontro(meuGrupo))}`}
            </span>
          </span>
          <CaretRight size={20} />
        </Link>
      )}

      {formulariosAbertos.length > 0 && (
        <section aria-labelledby="t-formularios">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="t-formularios" className="text-lg font-semibold">
              Inscrições abertas
            </h2>
            <Link to="/membro/formularios" className="text-sm font-medium text-primaria hover:underline">
              Ver todas
            </Link>
          </div>
          <ul className="mt-3 grid gap-2">
            {formulariosAbertos.slice(0, 3).map((f) => (
              <li key={f.id}>
                <Link to={`/membro/formularios/${f.id}`} className="flex min-h-14 items-center gap-3 rounded-campo border border-linha bg-superficie px-4 hover:bg-superficie-2">
                  <ClipboardText size={22} className="shrink-0 text-primaria" />
                  <span className="min-w-0 flex-1 truncate font-medium">{f.titulo}</span>
                  {f.encerraEm && <span className="num shrink-0 text-sm text-suave">até {formatar.dataCurta(new Date(`${f.encerraEm}T12:00`))}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="t-versiculo" className="border-l-2 border-acento-claro py-1 pl-4">
        <h2 id="t-versiculo" className="text-xs font-semibold text-suave">
          Versículo do dia
        </h2>
        {versiculo.estado === 'carregando' && (
          <div className="mt-2 grid gap-2" aria-busy="true">
            <div className="esqueleto h-4 w-full" />
            <div className="esqueleto h-4 w-3/4" />
          </div>
        )}
        {versiculo.estado === 'erro' && <p className="mt-1 text-sm text-suave">Não foi possível carregar o versículo agora.</p>}
        {versiculo.estado === 'pronto' && (
          <p className="versiculo mt-1 text-base leading-relaxed">
            {versiculo.dados.versiculos.map((v) => v.texto).join(' ')} <span className="text-sm font-semibold whitespace-nowrap text-suave">{versiculo.dados.referencia}</span>
          </p>
        )}
      </section>

      <Link to={`/membro/devocionais/${devocional.id}`} className="group grid grid-cols-[112px_1fr] items-center gap-4 sm:grid-cols-[160px_1fr] sm:gap-6">
        <Foto chave={fotoDevocional} proporcao="1/1" className="rounded-cartao" />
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

      <Link to="/membro/convidar" className="group flex items-center gap-4 rounded-cartao bg-tom p-5 transition-colors hover:bg-acento-claro/40">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-superficie text-primaria">
          <UserPlus size={22} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">Convide alguém para domingo</span>
          <span className="block text-sm text-suave">Seu link e QR com endereço, horários e salas das crianças.</span>
        </span>
        <CaretRight size={18} className="shrink-0 text-suave transition-transform group-hover:translate-x-0.5" />
      </Link>

      <section aria-labelledby="t-oracao">
        <h2 id="t-oracao" className="scroll-mt-6 text-lg font-semibold">
          Pedidos de oração
        </h2>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (pedido.trim().length < 5) return
            enviar(eu?.nome ?? 'Membro', pedido.trim(), reservado ? 'pastoral' : 'igreja', EU)
            setPedido('')
            setReservado(false)
            avisar(reservado ? 'Pedido enviado só à equipe pastoral' : 'Pedido compartilhado com a igreja')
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
        <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" checked={reservado} onChange={(e) => setReservado(e.target.checked)} className="size-5 accent-(--primaria)" />
          <span>
            <span className="font-medium">Só a equipe pastoral pode ver</span>
            <span className="block text-suave">Para assuntos que você prefere não expor a todos.</span>
          </span>
        </label>
        <ul className="mt-4 grid gap-1">
          {pedidos
            .filter((p) => p.privacidade === 'igreja' || p.membro === EU)
            .map((p) => (
              <li key={p.id} className="flex items-start gap-3 border-b border-linha py-4 last:border-b-0">
                <Avatar nome={p.nome} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-suave">
                    <span className="font-semibold text-tinta">{p.nome}</span> · {p.diasAtras === 0 ? 'hoje' : p.diasAtras === 1 ? 'ontem' : `há ${p.diasAtras} dias`}
                  </p>
                  <p className="mt-0.5 leading-relaxed">{p.pedido}</p>
                  {p.privacidade === 'pastoral' && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-suave">
                      <LockSimple size={14} /> Só você e a equipe pastoral veem
                    </p>
                  )}
                  {p.situacao === 'respondido' && (
                    <p className="mt-2 rounded-campo bg-ok-fundo px-3 py-2 text-sm leading-relaxed text-ok">
                      <span className="flex items-center gap-1.5 font-semibold">
                        <CheckCircle size={16} weight="fill" /> Oração respondida
                      </span>
                      {p.testemunho && <span className="mt-0.5 block text-tinta">{p.testemunho}</span>}
                    </p>
                  )}
                </div>
                {p.privacidade === 'igreja' && <button
                  type="button"
                  aria-pressed={p.euOro}
                  onClick={() => alternarOracao(p.id)}
                  className={`num flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-semibold transition-[background-color,color,transform] duration-150 active:scale-95 ${p.euOro ? 'bg-primaria text-sobre-primaria' : 'bg-superficie-2 text-suave hover:text-tinta'}`}
                >
                  <HandsPraying size={18} weight={p.euOro ? 'fill' : 'regular'} />
                  {p.orando}
                  <span className="sr-only">{p.euOro ? ' pessoas orando, incluindo você' : ' pessoas orando. Orar também'}</span>
                </button>}
              </li>
            ))}
        </ul>
      </section>
    </div>
  )
}
