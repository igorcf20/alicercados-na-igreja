import { ArrowRight, Baby, Cake, CaretRight, ClipboardText, HandWaving, HandsPraying, HouseLine } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { Avatar, Etiqueta } from '../componentes/ui'
import { useToque } from '../componentes/Toque'
import { financas } from '../data/igreja'
import { useCriancas, useEscalas, useEventos, useFormularios, useGrupos, useMembros, usePedidos, useVisitantes, useVisitas } from '../lib/dados'
import { alerta } from '../lib/visitantes'
import { presentes } from '../lib/criancas'
import { diasEntre, formatar, relativo, saudacao } from '../lib/datas'
import { numero, reaisCurto } from '../lib/dinheiro'
import { soma } from '../lib/igreja'
import { GraficoMeses } from './GraficoMeses'
import { resumoDoGrupo } from '../lib/grupos'

/** Presença nos cultos de domingo das últimas oito semanas (dados de demonstração). */
const presenca = [188, 203, 197, 214, 209, 221, 206, 218]

function Faisca({ valores }: { valores: number[] }) {
  const min = Math.min(...valores)
  const max = Math.max(...valores)
  const pontos = valores
    .map((v, i) => `${(i / (valores.length - 1)) * 100},${28 - ((v - min) / (max - min || 1)) * 24}`)
    .join(' ')
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="h-8 w-24" aria-hidden="true">
      <polyline points={pontos} fill="none" stroke="var(--primaria)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Visao() {
  const { membros, porId } = useMembros()
  const { escalas } = useEscalas()
  const { eventos } = useEventos()
  const visitas = useVisitas()
  const avisar = useToque()
  const hoje = new Date()
  const { pedidos } = usePedidos()
  const { grupos, chamadas } = useGrupos()
  const { respostas } = useFormularios()
  const { visitantes } = useVisitantes()
  const { deHoje } = useCriancas()
  const resumos = grupos.map((g) => resumoDoGrupo(g, membros, chamadas))
  const cuidado = [
    {
      para: '/painel/visitantes',
      Icone: HandWaving,
      valor: visitantes.filter((v) => alerta(v)).length,
      texto: (n: number) => (n === 1 ? 'visitante precisando de contato ou de alguém para acompanhar' : 'visitantes precisando de contato ou de alguém para acompanhar'),
    },
    {
      para: '/painel/oracao',
      Icone: HandsPraying,
      valor: pedidos.filter((p) => p.situacao === 'novo').length,
      texto: (n: number) => (n === 1 ? 'pedido de oração sem ninguém acompanhando' : 'pedidos de oração sem ninguém acompanhando'),
    },
    {
      para: '/painel/grupos',
      Icone: HouseLine,
      valor: resumos.reduce((t, r) => t + r.sumidos.length, 0),
      texto: (n: number) => (n === 1 ? 'pessoa com 3 ou mais faltas seguidas na célula' : 'pessoas com 3 ou mais faltas seguidas na célula'),
    },
    {
      para: '/painel/grupos',
      Icone: HouseLine,
      valor: resumos.filter((r) => r.pendente).length,
      texto: (n: number) => (n === 1 ? 'célula com chamada pendente' : 'células com chamada pendente'),
    },
    {
      para: '/painel/formularios',
      Icone: ClipboardText,
      valor: respostas.filter((r) => diasEntre(new Date(r.em), hoje) <= 7).length,
      texto: (n: number) => (n === 1 ? 'resposta de formulário nesta semana' : 'respostas de formulário nesta semana'),
    },
    {
      para: '/painel/criancas',
      Icone: Baby,
      valor: presentes(deHoje).length,
      texto: (n: number) => (n === 1 ? 'criança nas salas do ministério infantil agora' : 'crianças nas salas do ministério infantil agora'),
    },
  ].filter((c) => c.valor > 0)

  const pendentes = escalas.flatMap((e) =>
    e.funcoes.filter((f) => f.resposta !== 'confirmado').map((f) => ({ ...f, culto: e.culto, inicio: e.inicio })),
  )
  const mesAtual = financas.find((m) => m.mesesAtras === 0)!
  const ativos = membros.filter((m) => m.situacao !== 'Visitante').length
  const semana = eventos.filter((e) => {
    const d = diasEntre(hoje, e.inicio)
    return d >= 0 && d <= 7
  })
  const aniversariantes = membros
    .map((m) => {
      const [mes, dia] = m.aniversario.split('-').map(Number)
      let data = new Date(hoje.getFullYear(), mes - 1, dia)
      if (diasEntre(hoje, data) < 0) data = new Date(hoje.getFullYear() + 1, mes - 1, dia)
      return { membro: m, data, em: diasEntre(hoje, data) }
    })
    .filter((a) => a.em <= 14)
    .sort((a, b) => a.em - b.em)

  const indicadores = [
    { rotulo: 'Membros e congregados', valor: numero(ativos), nota: `${membros.length - ativos} visitantes em acompanhamento` },
    { rotulo: 'Presença no último domingo', valor: numero(presenca.at(-1)!), nota: 'média de 8 semanas: ' + numero(Math.round(soma(presenca) / presenca.length)), extra: <Faisca valores={presenca} /> },
    { rotulo: 'Escalas a confirmar', valor: numero(pendentes.length), nota: pendentes.length ? 'respostas pendentes ou recusadas' : 'tudo confirmado' },
    { rotulo: 'Entradas do mês', valor: reaisCurto(soma(mesAtual.entradas)), nota: `saídas: ${reaisCurto(soma(mesAtual.saidas))}` },
  ]

  return (
    <div className="grid gap-12">
      <header>
        <p className="text-sm text-suave first-letter:uppercase">{formatar.dataLonga(hoje)}</p>
        <h1 className="mt-1 text-3xl font-semibold md:text-4xl">{saudacao()}, Cláudia</h1>
      </header>

      <dl className="grid grid-cols-2 gap-y-8 border-y border-linha py-8 lg:grid-cols-4">
        {indicadores.map((i, n) => (
          <div key={i.rotulo} className={`px-4 first:pl-0 ${n > 0 ? 'lg:border-l lg:border-linha' : ''} ${n % 2 === 1 ? 'max-lg:border-l max-lg:border-linha' : 'max-lg:pl-0'}`}>
            <dt className="text-sm text-suave">{i.rotulo}</dt>
            <dd className="mt-2 flex items-end justify-between gap-3">
              <span className="num text-3xl font-semibold tracking-tight md:text-4xl">{i.valor}</span>
              {i.extra}
            </dd>
            <dd className="num mt-1 text-xs text-suave">{i.nota}</dd>
          </div>
        ))}
      </dl>

      {cuidado.length > 0 && (
        <section aria-labelledby="t-cuidado">
          <h2 id="t-cuidado" className="text-xl font-semibold">
            Cuidado com as pessoas
          </h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {cuidado.map((c) => (
              <li key={c.texto(2)}>
                <Link to={c.para} className="cartao flex min-h-16 items-center gap-4 px-4 py-3 transition-colors duration-150 hover:bg-superficie-2">
                  <c.Icone size={24} className="shrink-0 text-primaria" />
                  <span className="min-w-0 flex-1">
                    <span className="num mr-1.5 text-2xl font-semibold">{c.valor}</span>
                    <span className="text-suave">{c.texto(c.valor)}</span>
                  </span>
                  <CaretRight size={18} className="shrink-0 text-suave" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-12 lg:grid-cols-[3fr_2fr]">
        <section aria-labelledby="t-semana">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="t-semana" className="text-xl font-semibold">
              Próximos 7 dias
            </h2>
            <Link to="/painel/agenda" className="flex items-center gap-1 text-sm font-medium text-primaria">
              Abrir agenda <ArrowRight size={14} weight="bold" />
            </Link>
          </div>
          {semana.length === 0 ? (
            <p className="mt-6 rounded-cartao border border-dashed border-linha p-8 text-center text-suave">
              Nenhum evento nos próximos dias. Crie um na agenda.
            </p>
          ) : (
            <ul className="mt-4 grid gap-2">
              {semana.map((e) => (
                <li key={e.id} className="cartao flex items-center gap-4 p-4">
                  <div className="num grid w-14 shrink-0 place-items-center rounded-campo bg-tom py-2 text-primaria">
                    <span className="text-xs font-semibold uppercase">{formatar.diaSemanaCurto(e.inicio)}</span>
                    <span className="text-xl leading-tight font-semibold">{formatar.dia(e.inicio)}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{e.titulo}</p>
                    <p className="num truncate text-sm text-suave">
                      {formatar.hora(e.inicio)} · {e.local} · {e.ministerio}
                    </p>
                  </div>
                  <span className="hidden text-sm text-suave sm:block">{relativo(e.inicio)}</span>
                </li>
              ))}
            </ul>
          )}

          <h2 className="mt-12 text-xl font-semibold">Entradas e saídas</h2>
          <GraficoMeses className="mt-6" />
        </section>

        <div className="grid content-start gap-10">
          <section aria-labelledby="t-atencao">
            <h2 id="t-atencao" className="text-xl font-semibold">
              Precisa de atenção
            </h2>
            {pendentes.length === 0 ? (
              <p className="mt-4 text-suave">Todas as escalas estão confirmadas.</p>
            ) : (
              <ul className="mt-4 grid gap-3">
                {pendentes.slice(0, 5).map((p, i) => {
                  const membro = porId(p.membro)
                  return (
                    <li key={i} className="flex items-center gap-3">
                      <Avatar nome={membro?.nome ?? '?'} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-base font-medium">{membro?.nome ?? 'Sem pessoa'}</p>
                        <p className="truncate text-sm text-suave">
                          {p.funcao} · {p.culto}
                        </p>
                      </div>
                      {p.resposta === 'recusou' ? (
                        <Link to="/painel/escalas" className="text-sm font-semibold text-erro">
                          Substituir
                        </Link>
                      ) : (
                        <button
                          type="button"
                          className="min-h-9 rounded-full px-3 text-sm font-semibold text-primaria hover:bg-tom"
                          onClick={() => avisar(`Lembrete enviado para ${membro?.nome.split(' ')[0]}`)}
                        >
                          Lembrar
                        </button>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
            {pendentes.length > 5 && (
              <Link to="/painel/escalas" className="mt-4 inline-block text-sm font-medium text-primaria">
                Ver as outras {pendentes.length - 5}
              </Link>
            )}
          </section>

          <section aria-labelledby="t-visitas">
            <h2 id="t-visitas" className="flex items-center gap-2 text-xl font-semibold">
              <HandWaving size={22} className="text-acento" /> Visitas avisadas
            </h2>
            {visitas.length === 0 ? (
              <p className="mt-3 text-base leading-relaxed text-suave">
                Ninguém avisou visita ainda. Os avisos feitos no{' '}
                <Link to="/igreja#visite" className="font-medium text-primaria underline decoration-linha underline-offset-4">
                  site público
                </Link>{' '}
                aparecem aqui.
              </p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {visitas.map((v, i) => (
                  <li key={i} className="flex items-baseline justify-between gap-3 text-base">
                    <span className="font-medium">{v.nome}</span>
                    <span className="num truncate text-sm text-suave">
                      {v.pessoas} {v.pessoas === 1 ? 'pessoa' : 'pessoas'} · {v.culto.split(' · ')[0]}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="t-niver">
            <h2 id="t-niver" className="flex items-center gap-2 text-xl font-semibold">
              <Cake size={22} className="text-acento" /> Aniversários
            </h2>
            {aniversariantes.length === 0 ? (
              <p className="mt-3 text-suave">Nenhum aniversário nas próximas duas semanas.</p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {aniversariantes.map((a) => (
                  <li key={a.membro.id} className="flex items-baseline justify-between gap-3 text-base">
                    <span className="font-medium">{a.membro.nome}</span>
                    <span className="num flex items-center gap-2 text-sm text-suave">
                      {formatar.dataCurta(a.data)}
                      {a.em === 0 && <Etiqueta tom="alerta">hoje</Etiqueta>}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
