import { ArrowRight, ArrowUpRight, BellRinging, BellSimple, Check, MapPin, Play } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { Foto } from '../componentes/Foto'
import { Marca } from '../componentes/Marca'
import { Banners } from '../componentes/banner'
import { igreja } from '../data/igreja'
import { ehPublico, useBanners, useEventos, useMinisterios } from '../lib/dados'
import { useArmazem } from '../lib/armazem'
import { formatar, relativo } from '../lib/datas'
import { reais, reaisCurto } from '../lib/dinheiro'
import { contagem, estadoDaTransmissao, mesFechado, referenciaDoDia, useAgora, usePassagem } from '../lib/igreja'

const container = 'mx-auto w-full max-w-[1400px] px-6 md:px-10'

export function Horarios() {
  return (
    <section aria-label="Horários dos cultos" className="border-b border-linha">
      <div className={`${container} grid grid-cols-2 lg:grid-cols-4`}>
        {igreja.cultos.map((culto, i) => (
          <div
            key={culto.nome}
            data-revela
            className={`py-8 md:py-10 ${i % 2 === 1 ? 'pl-6 lg:pl-8' : 'lg:pl-8'} ${i === 0 ? 'lg:pl-0' : ''} ${i > 0 ? 'lg:border-l lg:border-linha' : ''} ${i % 2 === 1 ? 'max-lg:border-l max-lg:border-linha' : ''} ${i > 1 ? 'max-lg:border-t max-lg:border-linha' : ''}`}
          >
            <p className="text-sm text-suave">{culto.dia}</p>
            <p className="num mt-1 text-4xl font-semibold tracking-tight md:text-5xl">{culto.hora}</p>
            <p className="mt-2 text-base font-medium">{culto.nome}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export function VersiculoDoDia() {
  const carga = usePassagem(referenciaDoDia())
  return (
    <section data-versiculo className="py-24 md:py-36" aria-labelledby="titulo-versiculo">
      <div className={`${container} max-w-5xl`}>
        <h2 id="titulo-versiculo" className="text-sm font-semibold text-acento">
          Versículo do dia
        </h2>
        {carga.estado === 'carregando' && (
          <div className="mt-8 grid gap-4" aria-busy="true">
            <div className="esqueleto h-10 w-full" />
            <div className="esqueleto h-10 w-11/12" />
            <div className="esqueleto h-10 w-2/3" />
          </div>
        )}
        {carga.estado === 'erro' && (
          <p className="mt-8 text-lg text-suave">
            Não foi possível carregar o versículo agora. Recarregue a página para tentar de novo.
          </p>
        )}
        {carga.estado === 'pronto' && (
          <figure className="mt-8">
            <blockquote className="versiculo text-[clamp(1.75rem,4.2vw,3.5rem)] leading-[1.18] tracking-[-0.01em]">
              {carga.dados.versiculos
                .map((v) => v.texto)
                .join(' ')
                .split(' ')
                .map((palavra, i) => (
                  <span key={i} data-palavra>
                    {palavra}{' '}
                  </span>
                ))}
            </blockquote>
            <figcaption className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <span className="text-lg font-semibold">{carga.dados.referencia}</span>
              <Link
                to="/membro/biblia"
                className="inline-flex items-center gap-1.5 text-base font-medium text-primaria underline decoration-linha underline-offset-4 hover:decoration-primaria"
              >
                Ler o capítulo inteiro
                <ArrowUpRight size={16} weight="bold" />
              </Link>
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  )
}

export function AoVivo() {
  const agora = useAgora()
  const estado = estadoDaTransmissao(agora)
  const falta = contagem(estado.inicio, agora)
  const [lembrete, setLembrete] = useArmazem('lembrete-transmissao', false)
  const [tocando, setTocando] = useState(false)

  return (
    <section id="ao-vivo" className="pb-24 md:pb-36" aria-labelledby="titulo-ao-vivo">
      <div className={container}>
        <div data-revela className="relative overflow-hidden rounded-cartao bg-noite text-neve">
          <Foto chave="pregacao" proporcao="16/9" className="max-md:aspect-[4/5]!" />
          <div className="absolute inset-0 bg-linear-to-t from-noite via-noite/30 to-transparent" />

          <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5 md:p-8">
            {estado.aoVivo ? (
              <span className="etiqueta bg-erro text-neve">
                <span className="size-1.5 rounded-full bg-neve [animation:pulso-vivo_1.6s_ease-in-out_infinite]" />
                Ao vivo agora
              </span>
            ) : (
              <span className="etiqueta bg-noite/60 text-neve backdrop-blur-sm">Próxima transmissão</span>
            )}
          </div>

          {estado.aoVivo && !tocando && (
            <button
              type="button"
              onClick={() => setTocando(true)}
              aria-label="Assistir à transmissão"
              className="absolute top-1/2 left-1/2 grid size-20 -translate-1/2 place-items-center rounded-full bg-neve text-noite transition-transform duration-200 hover:scale-105 active:scale-95 md:size-24"
            >
              <Play size={32} weight="fill" />
            </button>
          )}
          {tocando && (
            <p className="absolute top-1/2 left-1/2 w-72 -translate-1/2 rounded-cartao bg-noite/80 p-5 text-center text-sm leading-relaxed backdrop-blur-sm">
              Aqui entra o vídeo da transmissão. No painel, a igreja cola o endereço do YouTube e o player aparece neste
              lugar.
            </p>
          )}

          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-6 p-5 md:flex-row md:items-end md:justify-between md:p-10">
            <div className="max-w-xl">
              <h2 id="titulo-ao-vivo" className="text-3xl leading-[1.05] font-semibold md:text-5xl">
                {estado.aoVivo ? 'O culto está no ar' : 'Assista de onde estiver'}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-neve/80 md:text-lg">
                Os cultos de domingo são transmitidos ao vivo, com letras e versículos na tela.
              </p>
            </div>

            {!estado.aoVivo && (
              <div className="flex shrink-0 flex-col gap-4 sm:flex-row sm:items-center md:flex-col md:items-end">
                <dl className="num flex gap-5" aria-label={`Começa ${formatar.dataLonga(estado.inicio)}`}>
                  {(
                    [
                      [falta.dias, 'dias'],
                      [falta.horas, 'horas'],
                      [falta.minutos, 'min'],
                      [falta.segundos, 'seg'],
                    ] as const
                  ).map(([valor, rotulo]) => (
                    <div key={rotulo} className="min-w-12">
                      <dd className="text-3xl font-semibold md:text-4xl">{String(valor).padStart(2, '0')}</dd>
                      <dt className="text-xs text-neve/65">{rotulo}</dt>
                    </div>
                  ))}
                </dl>
                <button
                  type="button"
                  onClick={() => setLembrete((v) => !v)}
                  aria-pressed={lembrete}
                  className={`botao ${lembrete ? 'bg-acento-claro text-noite' : 'border border-neve/40 text-neve hover:border-neve'}`}
                >
                  {lembrete ? <BellRinging size={18} weight="fill" /> : <BellSimple size={18} />}
                  {lembrete ? 'Lembrete ativado' : 'Avisar quando começar'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/** Faixa de banners cadastrados no painel. Some quando não há nenhum no ar. */
export function Destaques() {
  const { ativos } = useBanners()
  if (ativos.length === 0) return null
  return (
    <div className={`${container} pb-24 md:pb-36`}>
      <div data-revela className="overflow-hidden rounded-cartao">
        <Banners banners={ativos} />
      </div>
    </div>
  )
}

export function Agenda() {
  // o site só mostra o que é público; eventos reservados a grupos ficam no portal
  const agora = Date.now()
  const [destaque, ...demais] = useEventos()
    .eventos.filter((e) => ehPublico(e) && e.inicio.getTime() > agora - 3 * 3600_000)
    .slice(0, 7)
  if (!destaque) return null
  return (
    <section id="agenda" className="pb-24 md:pb-36" aria-labelledby="titulo-agenda">
      <div className={container}>
        <h2 id="titulo-agenda" data-revela className="text-4xl leading-none font-semibold md:text-6xl">
          Esta semana na igreja
        </h2>

        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <article data-revela>
            <Link to={`/igreja/eventos/${destaque.id}`} className="group block">
            <Foto chave={destaque.foto} proporcao="4/3" className="rounded-cartao" classeImagem="transition-transform duration-700 ease-saida [@media(hover:hover)]:group-hover:scale-[1.03]" />
            <p className="num mt-5 text-sm text-suave">
              {formatar.dataLonga(destaque.inicio)}, {formatar.hora(destaque.inicio)} · {relativo(destaque.inicio)}
            </p>
            <h3 className="mt-1 text-2xl font-semibold md:text-3xl">{destaque.titulo}</h3>
            <p className="mt-2 line-clamp-3 max-w-md leading-relaxed text-suave">{destaque.descricao}</p>
            </Link>
          </article>

          <div>
            <ul className="border-t border-linha">
              {demais.map((evento) => {
                const restam = evento.vagas ? evento.vagas - (evento.inscritos ?? 0) : null
                return (
                  <li key={evento.id} data-revela className="border-b border-linha">
                    <Link
                      to={`/igreja/eventos/${evento.id}`}
                      className="group grid grid-cols-[64px_1fr_auto] items-center gap-4 py-5 md:grid-cols-[88px_1fr_auto] md:gap-6 md:py-6"
                    >
                      <div className="num">
                        <p className="text-3xl leading-none font-semibold md:text-4xl">{formatar.dia(evento.inicio)}</p>
                        <p className="mt-1 text-sm text-suave">{formatar.mesCurto(evento.inicio)}</p>
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-lg font-semibold md:text-xl">{evento.titulo}</h3>
                        <p className="num mt-0.5 truncate text-sm text-suave">
                          {formatar.diaSemanaCurto(evento.inicio)}, {formatar.hora(evento.inicio)} · {evento.local}
                          {restam !== null && ` · ${restam} vagas`}
                          {evento.valor ? ` · ${reaisCurto(evento.valor)}` : ''}
                        </p>
                      </div>
                      <span className="grid size-11 place-items-center rounded-full border border-linha transition-[transform,background-color,color,border-color] duration-200 ease-saida group-hover:translate-x-1 group-hover:border-primaria group-hover:bg-primaria group-hover:text-sobre-primaria">
                        <ArrowRight size={18} weight="bold" />
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
            <p data-revela className="mt-6 text-base text-suave">
              As inscrições são feitas na{' '}
              <Link to="/membro/inscricoes" className="font-medium text-primaria underline decoration-linha underline-offset-4">
                área do membro
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Ministerios() {
  const { ministerios } = useMinisterios()
  return (
    <section id="ministerios" aria-labelledby="titulo-ministerios" className="bg-superficie-2">
      <div data-palco className="flex flex-col justify-center overflow-hidden py-20 lg:h-[100dvh] lg:py-0">
        <div className={`${container} mb-10 lg:mb-12`}>
          <h2 id="titulo-ministerios" className="max-w-3xl text-4xl leading-none font-semibold md:text-6xl">
            Tem lugar para você servir
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-suave">
            Seis frentes de trabalho mantêm a igreja viva durante a semana. Conheça cada uma.
          </p>
        </div>
        <div
          data-trilho
          className="sem-barra flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-2 will-change-transform md:px-10 lg:w-max lg:snap-none lg:overflow-visible lg:pr-[10vw] lg:pl-[max(2.5rem,calc((100vw-1400px)/2+2.5rem))]"
        >
          {ministerios.map((m) => (
            <article key={m.id} className="w-[72vw] shrink-0 snap-start sm:w-[42vw] lg:w-[min(22vw,340px)]">
              <Link to={`/igreja/ministerios/${m.id}`} className="group block">
              <Foto chave={m.foto} proporcao="4/5" className="rounded-cartao" classeImagem="transition-transform duration-700 ease-saida [@media(hover:hover)]:group-hover:scale-[1.03]" />
              <h3 className="mt-4 text-2xl font-semibold group-hover:text-primaria">{m.nome}</h3>
              <p className="mt-1.5 leading-relaxed text-suave">{m.resumo}</p>
              <p className="mt-3 text-sm font-medium">
                {m.encontro} · {m.lider}
              </p>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Contas() {
  const mes = mesFechado()
  // a tesouraria decide no painel se a prestação de contas aparece no site
  const [publico] = useArmazem('contas-publicas', true)
  if (!publico) return null
  return (
    <section id="contas" className="py-24 md:py-36" aria-labelledby="titulo-contas">
      <div className={`${container} grid gap-12 lg:grid-cols-2 lg:gap-24`}>
        <div data-revela>
          <h2 id="titulo-contas" className="text-4xl leading-none font-semibold md:text-6xl">
            Cada real, à vista de todos
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-suave">
            Todo mês a tesouraria publica o que entrou e para onde foi. Estes são os números de {formatar.mesAno(mes.data)}.
          </p>
          <dl className="num mt-10 flex flex-wrap gap-x-12 gap-y-6">
            <div>
              <dt className="text-sm text-suave">Entradas</dt>
              <dd className="mt-1 text-3xl font-semibold md:text-4xl">{reais(mes.entradas)}</dd>
            </div>
            <div>
              <dt className="text-sm text-suave">Saídas</dt>
              <dd className="mt-1 text-3xl font-semibold md:text-4xl">{reais(mes.saidas)}</dd>
            </div>
          </dl>
        </div>

        <ul data-barras className="grid content-center gap-6" aria-label="Saídas por categoria">
          {mes.porCategoria.map((c) => (
            <li key={c.nome}>
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-medium">{c.nome}</span>
                <span className="num text-sm text-suave">
                  {reais(c.valor)} · {Math.round(c.fatia * 100)}%
                </span>
              </div>
              <div
                data-barra
                className="mt-2 h-2.5 rounded-full bg-primaria"
                style={{ width: `${Math.max(4, (c.fatia / mes.porCategoria[0].fatia) * 100)}%` }}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

type Visita = { nome: string; culto: string; pessoas: number }

export function Visite() {
  const [visitas, setVisitas] = useArmazem<Visita[]>('visitas', [])
  const [enviada, setEnviada] = useState<Visita | null>(null)
  const [erro, setErro] = useState('')
  const id = useId()
  const opcoes = igreja.cultos.map((c) => `${c.dia}, ${c.hora} · ${c.nome}`)

  const enviar = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const dados = new FormData(e.currentTarget)
    const nome = String(dados.get('nome') ?? '').trim()
    if (nome.length < 2) {
      setErro('Escreva o seu nome para a recepção saber quem esperar.')
      return
    }
    const visita = { nome, culto: String(dados.get('culto')), pessoas: Number(dados.get('pessoas')) || 1 }
    setVisitas([...visitas, visita])
    setEnviada(visita)
    setErro('')
  }

  return (
    <section id="visite" className="pb-24 md:pb-36" aria-labelledby="titulo-visite">
      <div className={`${container} grid gap-10 lg:grid-cols-[7fr_5fr] lg:gap-16`}>
        <div data-revela>
          <Foto chave="recepcao" proporcao="3/2" className="rounded-cartao" />
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {[
              ['Como é o culto?', 'Cerca de 1h30: música, oração e uma mensagem da Bíblia.'],
              ['E as crianças?', 'Salas por idade, de 2 a 11 anos, com equipe treinada.'],
              ['O que vestir?', 'Venha como se sente bem. Ninguém repara na roupa.'],
            ].map(([pergunta, resposta]) => (
              <div key={pergunta}>
                <h3 className="font-semibold">{pergunta}</h3>
                <p className="mt-1 text-base leading-relaxed text-suave">{resposta}</p>
              </div>
            ))}
          </div>
        </div>

        <div data-revela className="lg:pt-4">
          <h2 id="titulo-visite" className="text-4xl leading-none font-semibold md:text-6xl">
            Avise que vem
          </h2>
          <p className="mt-4 flex items-start gap-2 text-lg text-suave">
            <MapPin size={22} className="mt-0.5 shrink-0 text-primaria" />
            {igreja.endereco}, {igreja.bairro}
          </p>

          {enviada ? (
            <div className="cartao mt-8 p-6 entra" role="status">
              <span className="grid size-11 place-items-center rounded-full bg-ok-fundo text-ok">
                <Check size={22} weight="bold" />
              </span>
              <h3 className="mt-4 text-2xl font-semibold">Combinado, {enviada.nome.split(' ')[0]}.</h3>
              <p className="mt-2 leading-relaxed text-suave">
                A recepção espera {enviada.pessoas === 1 ? 'você' : `vocês ${enviada.pessoas}`} no culto de{' '}
                {enviada.culto.split(' · ')[0].toLowerCase()}. Chegue 15 minutos antes para o café.
              </p>
              <button type="button" onClick={() => setEnviada(null)} className="botao botao-contorno mt-6">
                Avisar outra visita
              </button>
            </div>
          ) : (
            <form onSubmit={enviar} noValidate className="mt-8 grid gap-5">
              <div className="grid gap-2">
                <label htmlFor={`${id}-nome`} className="text-sm font-medium">
                  Seu nome
                </label>
                <input
                  id={`${id}-nome`}
                  name="nome"
                  autoComplete="name"
                  className="campo"
                  aria-invalid={!!erro}
                  aria-describedby={erro ? `${id}-erro` : undefined}
                />
                {erro && (
                  <p id={`${id}-erro`} className="text-sm text-erro">
                    {erro}
                  </p>
                )}
              </div>
              <div className="grid gap-5 sm:grid-cols-[1fr_120px]">
                <div className="grid gap-2">
                  <label htmlFor={`${id}-culto`} className="text-sm font-medium">
                    Qual culto
                  </label>
                  <select id={`${id}-culto`} name="culto" className="campo">
                    {opcoes.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </div>
                <div className="grid gap-2">
                  <label htmlFor={`${id}-pessoas`} className="text-sm font-medium">
                    Pessoas
                  </label>
                  <input
                    id={`${id}-pessoas`}
                    name="pessoas"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={20}
                    defaultValue={2}
                    className="campo num"
                  />
                </div>
              </div>
              <button type="submit" className="botao botao-cheio h-13 text-base">
                Planeje sua visita
                <ArrowRight size={18} weight="bold" />
              </button>
              <p className="text-sm text-suave">
                Na demonstração, o aviso fica guardado só neste navegador e aparece no painel de gestão.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

export function Rodape() {
  return (
    <footer className="bg-noite text-neve">
      <div className={`${container} grid gap-12 py-16 md:grid-cols-[2fr_1fr_1fr] md:py-20`}>
        <div>
          <Marca nome={igreja.nome} className="text-xl" />
          <p className="mt-4 max-w-sm leading-relaxed text-neve/70">
            {igreja.lema}. {igreja.endereco}, {igreja.bairro}.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-neve/60">Cultos</h2>
          <ul className="num mt-4 grid gap-2 text-base">
            {igreja.cultos.map((c) => (
              <li key={c.nome}>
                {c.dia}, {c.hora}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-neve/60">Acesso</h2>
          <ul className="mt-4 grid gap-2 text-base">
            <li>
              <Link to="/membro" className="hover:underline">
                Área do membro
              </Link>
            </li>
            <li>
              <Link to="/painel" className="hover:underline">
                Painel de gestão
              </Link>
            </li>
            <li>
              <Link to="/culto" className="hover:underline">
                Central de culto
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className={`${container} flex flex-col gap-2 py-6 text-sm text-neve/60 sm:flex-row sm:justify-between`}>
          <p>Igreja fictícia, criada para demonstrar a plataforma Alicerçados na Igreja.</p>
          <p>
            Código aberto, feito pela{' '}
            <a href="https://www.kodemi.pt/" target="_blank" rel="noreferrer" className="font-medium text-neve hover:underline">
              KodeMI
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
