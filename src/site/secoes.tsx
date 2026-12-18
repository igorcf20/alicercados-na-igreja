import { ArrowRight, ArrowUpRight, BellRinging, BellSimple, MapPin, Play } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Cortina, Foto } from '../componentes/Foto'
import { Marca } from '../componentes/Marca'
import { Banners } from '../componentes/banner'
import { ehPublico, useBanners, useEventos, useFormularios, useMinisterios } from '../lib/dados'
import { situacaoDe } from '../lib/formularios'
import { useArmazem } from '../lib/armazem'
import { useIgreja } from '../lib/cadastroIgreja'
import { formatar, relativo } from '../lib/datas'
import { reais, reaisCurto } from '../lib/dinheiro'
import { contagem, estadoDaTransmissao, mesFechado, referenciaDoDia, useAgora, usePassagem } from '../lib/igreja'
import { CreditoKodemi } from '../componentes/Credito'
import { PlanejarVisita } from './PlanejarVisita'
import { playerDoYoutube } from '../lib/video'

const container = 'mx-auto w-full max-w-[1400px] px-6 md:px-10'

export function Horarios() {
  const igreja = useIgreja()
  return (
    <section aria-label="Horários dos cultos" className={container}>
      <span data-fio aria-hidden className="block h-px origin-left bg-linha" />
      <ul className="grid grid-cols-2 gap-y-6 py-7 lg:grid-cols-4">
        {igreja.cultos.map((culto) => (
          <li key={`${culto.nome}-${culto.dia}-${culto.hora}`} data-revela className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <p className="num font-display text-4xl leading-none md:text-5xl">{culto.hora}</p>
            <p className="text-sm leading-snug text-suave">
              {culto.dia}
              <br />
              {culto.nome}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function VersiculoDoDia() {
  const carga = usePassagem(referenciaDoDia())
  return (
    <section data-versiculo className="border-y border-linha py-10 md:py-12" aria-labelledby="titulo-versiculo">
      <div className={`${container} grid gap-3 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-10`}>
        <h2 id="titulo-versiculo" className="text-sm font-semibold text-suave md:pt-1.5">
          Versículo do dia
        </h2>
        {carga.estado === 'carregando' && (
          <div className="grid max-w-3xl gap-2" aria-busy="true">
            <div className="esqueleto h-6 w-full" />
            <div className="esqueleto h-6 w-2/3" />
          </div>
        )}
        {carga.estado === 'erro' && <p className="text-suave">Não foi possível carregar o versículo agora.</p>}
        {carga.estado === 'pronto' && (
          <figure className="max-w-3xl">
            <blockquote className="versiculo text-lg leading-relaxed text-tinta md:text-xl">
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
            <figcaption className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
              <span className="font-semibold">{carga.dados.referencia}</span>
              <Link to="/membro/biblia" className="inline-flex min-h-11 items-center gap-1 font-medium text-primaria underline decoration-linha underline-offset-4">
                Ler o capítulo
                <ArrowUpRight size={14} weight="bold" />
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
  const [endereco] = useArmazem('transmissao-youtube', '')
  const player = playerDoYoutube(endereco)
  // o canal só tem o que tocar durante o culto; um vídeo colado pode ser visto a qualquer hora
  const podeTocar = estado.aoVivo || (!!player && !player.canal)

  const partes = [
    falta.dias > 0 && `${falta.dias} ${falta.dias === 1 ? 'dia' : 'dias'}`,
    `${falta.horas} h`,
    `${String(falta.minutos).padStart(2, '0')} min`,
    falta.dias === 0 && `${String(falta.segundos).padStart(2, '0')} s`,
  ].filter(Boolean)

  return (
    <section id="ao-vivo" className="py-24 md:py-32" aria-labelledby="titulo-ao-vivo">
      <div className={`${container} grid items-center gap-10 lg:grid-cols-[7fr_5fr] lg:gap-16`}>
        <div data-revela className="relative">
          {tocando && player ? (
            <iframe
              src={player.src}
              title="Transmissão da igreja"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              className="aspect-[16/10] w-full rounded-cartao bg-noite"
            />
          ) : (
            <Cortina className="rounded-cartao">
              <Foto chave="pregacao" proporcao="16/10" />
            </Cortina>
          )}
          {podeTocar && !tocando && (
            <button
              type="button"
              onClick={() => setTocando(true)}
              aria-label="Assistir à transmissão"
              className="absolute top-1/2 left-1/2 grid size-20 -translate-1/2 place-items-center rounded-full bg-acento-claro text-noite transition-transform duration-200 ease-saida hover:scale-105 active:scale-95 md:size-24"
            >
              <Play size={32} weight="fill" />
            </button>
          )}
          {tocando && !player && (
            <p className="absolute inset-x-4 bottom-4 rounded-campo bg-superficie p-4 text-sm leading-relaxed text-tinta md:inset-x-auto md:left-6 md:bottom-6 md:max-w-sm">
              Aqui entra o vídeo da transmissão. No painel, a igreja cola o endereço do YouTube e o player aparece neste
              lugar.
            </p>
          )}
        </div>

        <div data-revela>
          {estado.aoVivo && (
            <p className="etiqueta mb-4 bg-erro text-neve">
              <span className="size-1.5 rounded-full bg-neve [animation:pulso-vivo_1.6s_ease-in-out_infinite]" />
              Ao vivo agora
            </p>
          )}
          <h2 data-titulo id="titulo-ao-vivo" className="text-4xl leading-none font-semibold md:text-6xl">
            {estado.aoVivo ? 'O culto está no ar' : 'Assista de onde estiver'}
          </h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-suave">
            Os cultos de domingo são transmitidos ao vivo, com letras e versículos na tela.
          </p>

          {!estado.aoVivo && (
            <>
              <p className="mt-8 text-base text-suave">
                Próxima transmissão: <span className="first-letter:uppercase">{formatar.dataLonga(estado.inicio)}</span>
              </p>
              <p className="num mt-1 font-display text-4xl font-bold tracking-[-0.03em] md:text-5xl" aria-live="off">
                {partes.join(' ')}
              </p>
              <button
                type="button"
                onClick={() => setLembrete((v) => !v)}
                aria-pressed={lembrete}
                className={`botao mt-6 ${lembrete ? 'bg-acento-claro text-noite' : 'botao-contorno'}`}
              >
                {lembrete ? <BellRinging size={18} weight="fill" /> : <BellSimple size={18} />}
                {lembrete ? 'Lembrete ativado' : 'Avisar quando começar'}
              </button>
            </>
          )}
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
    <div className={`${container} py-16 md:py-24`}>
      <div data-revela>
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
        <h2 data-titulo id="titulo-agenda" className="text-4xl leading-none font-semibold md:text-6xl">
          Esta semana na igreja
        </h2>

        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <article data-revela>
            <Link to={`/igreja/eventos/${destaque.id}`} className="group block">
            <Cortina className="rounded-cartao">
              <Foto chave={destaque.foto} proporcao="4/3" classeImagem="transition-transform duration-700 ease-saida [@media(hover:hover)]:group-hover:scale-[1.03]" />
            </Cortina>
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
                      <ArrowRight size={22} weight="bold" className="text-suave transition-[transform,color] duration-200 ease-saida group-hover:translate-x-1 group-hover:text-primaria" />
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
    <section id="ministerios" aria-labelledby="titulo-ministerios" className="bg-tom">
      <div data-palco className="flex flex-col justify-center overflow-hidden py-20 lg:h-[100dvh] lg:py-0">
        <div className={`${container} mb-10 lg:mb-12`}>
          <h2 data-titulo id="titulo-ministerios" className="max-w-3xl text-4xl leading-none font-semibold md:text-6xl">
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
              <div className="overflow-hidden rounded-cartao">
                <div data-deriva>
                  <Foto chave={m.foto} proporcao="4/5" classeImagem="transition-transform duration-700 ease-saida [@media(hover:hover)]:group-hover:scale-[1.06]" />
                </div>
              </div>
              <h3 className="mt-4 text-2xl font-semibold group-hover:text-primaria">{m.nome}</h3>
              <p className="mt-1.5 leading-relaxed text-suave">{m.resumo}</p>
              <p className="mt-3 text-sm font-medium">
                {m.encontro} · {m.lider}
              </p>
              </Link>
            </article>
          ))}
        </div>
        <div aria-hidden className={`${container} mt-10 max-lg:hidden`}>
          <div className="h-0.5 bg-linha">
            <div data-progresso className="h-full origin-left bg-primaria" />
          </div>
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
          <h2 data-titulo id="titulo-contas" className="text-4xl leading-none font-semibold md:text-6xl">
            Cada real, à vista de todos
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-suave">
            Todo mês a tesouraria publica o que entrou e para onde foi. Estes são os números de {formatar.mesAno(mes.data)}.
          </p>
          <dl className="num mt-10 flex flex-wrap gap-x-12 gap-y-6">
            <div>
              <dt className="text-sm text-suave">Entradas</dt>
              <dd data-conta={mes.entradas} className="mt-1 text-3xl font-semibold md:text-4xl">{reais(mes.entradas)}</dd>
            </div>
            <div>
              <dt className="text-sm text-suave">Saídas</dt>
              <dd data-conta={mes.saidas} className="mt-1 text-3xl font-semibold md:text-4xl">{reais(mes.saidas)}</dd>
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
                className="mt-2 h-3 bg-primaria"
                style={{ width: `${Math.max(4, (c.fatia / mes.porCategoria[0].fatia) * 100)}%` }}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Visite() {
  const igreja = useIgreja()
  return (
    <section id="visite" className="pb-24 md:pb-36" aria-labelledby="titulo-visite">
      {/* o formulário leva a maior parte da tela; a foto e as dúvidas comuns acompanham ao lado */}
      <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-16`}>
        <div data-revela>
          <h2 data-titulo id="titulo-visite" className="text-4xl leading-none font-semibold md:text-6xl">
            Avise que vem
          </h2>
          <p className="mt-4 flex items-start gap-2 text-lg text-suave">
            <MapPin size={22} className="mt-0.5 shrink-0 text-primaria" />
            {igreja.endereco}, {igreja.bairro}
          </p>

          <PlanejarVisita />
        </div>

        <aside data-revela className="grid content-start gap-8 lg:sticky lg:top-24" aria-label="Dúvidas de quem vem pela primeira vez">
          <Cortina className="rounded-cartao max-lg:hidden">
            <Foto chave="criancas" proporcao="4/5" />
          </Cortina>
          <dl className="grid gap-5 border-l-2 border-acento-claro pl-5">
            {[
              ['Como é o culto?', 'Cerca de 1h30: música, oração e uma mensagem da Bíblia.'],
              ['E as crianças?', 'Salas por idade, de 2 a 11 anos, com equipe treinada.'],
              ['O que vestir?', 'Venha como se sente bem. Ninguém repara na roupa.'],
            ].map(([pergunta, resposta]) => (
              <div key={pergunta}>
                <dt className="font-semibold">{pergunta}</dt>
                <dd className="mt-1 text-base leading-relaxed text-suave">{resposta}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </section>
  )
}

export function Rodape() {
  const igreja = useIgreja()
  const { formularios } = useFormularios()
  return (
    <footer className="bg-primaria-forte text-neve">
      <div className={`${container} grid gap-12 py-16 md:grid-cols-[2fr_1fr_1fr] md:py-20`}>
        <div>
          <Marca nome={igreja.nome} className="text-xl" />
          <p className="mt-4 max-w-sm leading-relaxed text-neve/70">
            {igreja.lema.replace(/\.$/, '')}. {igreja.endereco}, {igreja.bairro}.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-neve/60">Cultos</h2>
          <ul className="num mt-4 grid gap-2 text-base">
            {igreja.cultos.map((c) => (
              <li key={`${c.nome}-${c.dia}-${c.hora}`}>
                {c.dia}, {c.hora}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-neve/60">Acesso</h2>
          <ul className="mt-4 grid gap-2 text-base">
            {formularios
              .filter((f) => f.onde === 'site' && situacaoDe(f) === 'aberto')
              .map((f) => (
                <li key={f.id}>
                  <Link to={`/igreja/formularios/${f.id}`} className="hover:underline">
                    {f.titulo}
                  </Link>
                </li>
              ))}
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
        <div className={`${container} flex flex-col gap-2 py-6 text-sm text-neve/60 sm:flex-row sm:items-center sm:justify-between`}>
          <p>Igreja fictícia, criada para demonstrar a plataforma Alicerçados na Igreja.</p>
          <CreditoKodemi sobreEscuro />
        </div>
      </div>
    </footer>
  )
}
