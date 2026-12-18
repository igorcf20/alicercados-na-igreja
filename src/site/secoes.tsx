import {
  ArrowRight,
  ArrowUpRight,
  Baby,
  BellRinging,
  BellSimple,
  CalendarBlank,
  Clock,
  HandHeart,
  HandWaving,
  HouseLine,
  MapPin,
  MusicNotes,
  NavigationArrow,
  Play,
  UsersThree,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CreditoKodemi } from '../componentes/Credito'
import { Foto } from '../componentes/Foto'
import { Marca } from '../componentes/Marca'
import { PreencherFormulario, RespostaRecebida } from '../componentes/formulario'
import { Banners } from '../componentes/banner'
import { useArmazem } from '../lib/armazem'
import { useIgreja } from '../lib/cadastroIgreja'
import { ehPublico, useBanners, useEventos, useFormularios, useMinisterios } from '../lib/dados'
import { chaveDoDia, formatar, inicioDoDia, relativo, somarDias } from '../lib/datas'
import { reaisCurto } from '../lib/dinheiro'
import { situacaoDe } from '../lib/formularios'
import { contagem, estadoDaTransmissao, referenciaDoDia, useAgora, usePassagem } from '../lib/igreja'
import { emServidor } from '../lib/servidor'
import { playerDoYoutube } from '../lib/video'
import { linkDoMapaDe } from '../lib/visita'
import { comPincel, FotoComFita } from './arte'
import { PlanejarVisita } from './PlanejarVisita'

const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

export const container = 'mx-auto w-full max-w-[1440px] px-5 md:px-10 xl:px-16'
/** título de seção: grande, peso 800, entrelinha curta */
export const tituloDeSecao = 'text-[clamp(2.25rem,5vw,4.25rem)] leading-[1.02] font-extrabold tracking-[-0.03em]'

/* ------------------------------------------------------------------ */
/* 02 Cultos e agenda: marfim. Horários fixos e a semana da igreja.    */
/* ------------------------------------------------------------------ */

function Horarios() {
  const igreja = useIgreja()
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
      {/* foto com o quadro escuro do título cortado na diagonal por cima */}
      <div className="relative lg:col-span-5">
        <FotoComFita chave="culto" corte="direita" className="aspect-[4/3] lg:aspect-[4/5]" />
        <div data-revela className="carvao relative mx-3 -mt-20 rounded-cartao px-7 pt-10 pb-8 [clip-path:polygon(0_0,100%_6%,100%_100%,0_100%)] lg:absolute lg:-right-10 lg:bottom-10 lg:left-10 lg:m-0 lg:pt-12">
          <h2 data-titulo id="titulo-agenda" className={tituloDeSecao}>
            {comPincel('Horários dos cultos')}
          </h2>
          <p className="mt-4 max-w-sm text-lg text-suave">Toda semana, portas abertas. Chegue uns minutos antes para o café.</p>
        </div>
      </div>

      <ul className="grid content-center gap-3 lg:col-span-7" aria-label="Cultos da semana">
        {igreja.cultos.map((culto) => (
          <li
            key={`${culto.nome}-${culto.dia}-${culto.hora}`}
            data-revela
            className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-1 rounded-cartao bg-areia px-5 py-5 sm:grid-cols-[11rem_9rem_minmax(0,1fr)] sm:px-7 sm:py-6"
          >
            <p className="flex items-center gap-3 text-lg font-bold">
              <CalendarBlank size={24} className="shrink-0 text-suave" />
              {culto.dia}
            </p>
            <p className="num justify-self-end px-4 py-1 text-2xl font-extrabold tracking-tight text-sobre-marca pincel-fundo sm:justify-self-start sm:text-3xl">{culto.hora}</p>
            <p className="col-span-2 text-lg text-suave sm:col-span-1">{culto.nome}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Semana() {
  const { eventos } = useEventos()
  const hoje = inicioDoDia(new Date())
  const dias = Array.from({ length: 7 }, (_, i) => somarDias(hoje, i))
  const fim = somarDias(hoje, 7)
  const publicos = eventos.filter((e) => ehPublico(e) && e.inicio.getTime() > Date.now() - 3 * 3600_000)
  const daSemana = (d: Date) => publicos.filter((e) => chaveDoDia(e.inicio) === chaveDoDia(d))
  const depois = publicos.filter((e) => e.inicio >= fim).slice(0, 4)
  if (publicos.length === 0) return null

  return (
    <div className="mt-24 md:mt-32">
      <h3 data-titulo className="text-[clamp(1.75rem,3.4vw,2.75rem)] leading-tight font-extrabold tracking-[-0.025em]">
        Os próximos sete dias
      </h3>

      {/* computador: dias lado a lado, o domingo em destaque, dia sem nada fica em branco */}
      <ol className="mt-8 grid gap-3 lg:grid-cols-7 lg:gap-2">
        {dias.map((d) => {
          const doDia = daSemana(d)
          const domingo = d.getDay() === 0
          return (
            <li
              key={chaveDoDia(d)}
              data-revela
              className={`rounded-cartao p-4 lg:min-h-52 ${domingo ? 'bg-marca-claro' : 'lg:border lg:border-linha'} ${doDia.length === 0 ? 'max-lg:hidden' : ''}`}
            >
              <p className="flex items-baseline gap-2">
                <span className="text-sm font-bold uppercase">{formatar.diaSemanaCurto(d)}</span>
                <span className="num text-2xl font-extrabold">{formatar.dia(d)}</span>
              </p>
              <ul className="mt-3 grid gap-3">
                {doDia.map((e) => (
                  <li key={e.id}>
                    <Link to={`/igreja/eventos/${e.id}`} className="group block rounded-campo">
                      <span className="num block text-sm font-semibold text-suave">{formatar.hora(e.inicio)}</span>
                      <span className="block leading-snug font-bold group-hover:underline group-hover:decoration-marca group-hover:decoration-2 group-hover:underline-offset-4">{e.titulo}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          )
        })}
      </ol>

      {depois.length > 0 && (
        <div className="mt-14">
          <h3 className="text-xl font-bold">Mais adiante</h3>
          <ul className="mt-5 grid gap-x-10 gap-y-6 md:grid-cols-2">
            {depois.map((e) => {
              const restam = e.vagas ? e.vagas - (e.inscritos ?? 0) : null
              return (
                <li key={e.id} data-revela>
                  <Link to={`/igreja/eventos/${e.id}`} className="group grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-5 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
                    <div className="overflow-hidden rounded-cartao">
                      <Foto chave={e.foto} alt="" proporcao="1/1" classeImagem="transition-transform duration-500 ease-saida [@media(hover:hover)]:group-hover:scale-[1.05]" />
                    </div>
                    <div className="min-w-0">
                      <p className="num text-sm font-semibold text-suave">
                        {maiuscula(formatar.dataLonga(e.inicio))}, {formatar.hora(e.inicio)}
                      </p>
                      <p className="mt-1 text-xl leading-snug font-bold">{e.titulo}</p>
                      <p className="mt-1 text-sm text-suave">
                        {relativo(e.inicio)}
                        {restam !== null && `, ${restam} vagas`}
                        {e.valor ? `, ${reaisCurto(e.valor)}` : ''}
                      </p>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <p className="mt-10 text-base text-suave">
        As inscrições são feitas na{' '}
        <Link to="/membro/inscricoes" className="font-semibold text-tinta underline decoration-marca decoration-2 underline-offset-4">
          área do membro
        </Link>
        .
      </p>
    </div>
  )
}

/** Faixa de banners cadastrados no painel. Some quando não há nenhum no ar. */
function Destaques() {
  const { ativos } = useBanners()
  if (ativos.length === 0) return null
  return (
    <div data-revela className="mt-24 md:mt-32">
      <Banners banners={ativos} />
    </div>
  )
}

export function CultosEAgenda() {
  return (
    <section id="agenda" aria-labelledby="titulo-agenda" className="py-20 md:py-32">
      <div className={container}>
        <Horarios />
        <Semana />
        <Destaques />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 03 Transmissões: carvão, o player no centro.                        */
/* ------------------------------------------------------------------ */

export function AoVivo() {
  const igreja = useIgreja()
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
    <section id="ao-vivo" className="carvao relative isolate overflow-hidden py-20 md:py-32" aria-labelledby="titulo-ao-vivo">
      <div className={container}>
        <div data-revela className="max-w-3xl">
          <h2 data-titulo id="titulo-ao-vivo" className={tituloDeSecao}>
            {comPincel(estado.aoVivo ? 'O culto está no ar' : 'Assista de onde estiver')}
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-suave">Os cultos de domingo são transmitidos ao vivo, com letras e versículos na tela.</p>
        </div>

        <div className="relative mx-auto mt-12 max-w-[1120px] md:mt-16">
          {/* papel rasgado amarelo por trás do player */}
          <span aria-hidden="true" className="papel-rasgado absolute -top-6 -left-4 h-2/5 w-1/3 -rotate-3 bg-marca md:-top-8 md:-left-10" />
          <span aria-hidden="true" className="papel-rasgado absolute -right-4 -bottom-6 h-1/3 w-1/4 rotate-2 bg-marca md:-right-10 md:-bottom-8" />

          <div data-revela className="relative overflow-hidden rounded-[20px] bg-noite shadow-[0_30px_60px_-30px_rgb(0_0_0/0.7)]">
            {tocando && player ? (
              <iframe
                src={player.src}
                title="Transmissão da igreja"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
                className="aspect-video w-full"
              />
            ) : (
              <>
                <Foto chave={igreja.fotoAoVivo} alt="" proporcao="16/9" />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-noite/80 via-noite/10 to-noite/30" />
                <div className="absolute top-4 left-4 md:top-6 md:left-6">
                  {estado.aoVivo ? (
                    <p className="etiqueta h-8 bg-vivo px-3 text-sm text-neve">
                      <span className="size-2 rounded-full bg-neve [animation:pulso-vivo_1.6s_ease-in-out_infinite]" />
                      Ao vivo
                    </p>
                  ) : (
                    <p className="etiqueta h-8 bg-noite/80 px-3 text-sm text-neve">
                      <Clock size={16} /> Próxima transmissão
                    </p>
                  )}
                </div>
                {podeTocar && (
                  <button
                    type="button"
                    onClick={() => setTocando(true)}
                    aria-label="Assistir à transmissão"
                    className="absolute top-1/2 left-1/2 grid size-20 -translate-1/2 place-items-center rounded-full bg-marca text-sobre-marca transition-transform duration-200 ease-saida hover:scale-105 active:scale-95 md:size-28"
                  >
                    <Play size={36} weight="fill" className="translate-x-0.5" />
                  </button>
                )}
              </>
            )}
            {tocando && !player && (
              <p className="absolute inset-x-4 bottom-4 rounded-campo bg-neve p-4 text-sm leading-relaxed text-noite md:inset-x-auto md:bottom-6 md:left-6 md:max-w-sm">
                Aqui entra o vídeo da transmissão. No painel, a igreja cola o endereço do YouTube e o player aparece neste lugar.
              </p>
            )}
          </div>
        </div>

        {!estado.aoVivo && (
          <div data-revela className="mx-auto mt-12 flex max-w-[1120px] flex-wrap items-end justify-between gap-6 md:mt-16">
            <div>
              <p className="text-base text-suave">Próxima transmissão: {formatar.dataLonga(estado.inicio)}</p>
              <p className="num mt-1 text-[clamp(2rem,4.4vw,3.5rem)] leading-none font-extrabold tracking-[-0.03em]" aria-live="off">
                {partes.join(' ')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLembrete((v) => !v)}
              aria-pressed={lembrete}
              className={`botao h-13 ${lembrete ? 'botao-cheio' : 'botao-contorno'}`}
            >
              {lembrete ? <BellRinging size={20} weight="fill" /> : <BellSimple size={20} />}
              {lembrete ? 'Lembrete ativado' : 'Avisar quando começar'}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 04 Ministérios: marfim, mosaico de fotos inclinadas.                */
/* ------------------------------------------------------------------ */

const ICONES: [RegExp, typeof UsersThree][] = [
  [/louvor|m[uú]sica|adora/i, MusicNotes],
  [/crian|infantil|kids/i, Baby],
  [/a[cç][aã]o|social|miss/i, HandHeart],
  [/grupo|c[eé]lula|casa/i, HouseLine],
  [/recep|acolh/i, HandWaving],
]
const iconeDe = (nome: string) => ICONES.find(([re]) => re.test(nome))?.[1] ?? UsersThree

export function Ministerios() {
  const { ministerios } = useMinisterios()
  const colunas = ministerios.length % 4 === 0 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
  return (
    <section id="ministerios" aria-labelledby="titulo-ministerios" className="relative isolate overflow-hidden py-20 md:py-32">
      {/* mancha amarela no canto, como na referência */}
      <span aria-hidden="true" className="absolute -right-24 -bottom-28 -z-10 size-80 rounded-[46%_54%_38%_62%/55%_42%_58%_45%] bg-marca md:size-[28rem]" />
      <div className={container}>
        <div data-revela className="max-w-3xl">
          <h2 data-titulo id="titulo-ministerios" className={tituloDeSecao}>
            {comPincel('Onde você pode servir')}
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-suave">Cada ministério tem gente cuidando de alguma parte da igreja durante a semana. Conheça e chegue junto.</p>
        </div>

        <ul className={`mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 md:mt-20 ${colunas}`}>
          {ministerios.map((m, i) => {
            const Icone = iconeDe(`${m.id} ${m.nome}`)
            return (
              <li key={m.id} data-revela className={i % 2 === 1 ? 'lg:mt-14' : ''}>
                <Link to={`/igreja/ministerios/${m.id}`} className="group block">
                  <div className="relative">
                    <div className="paralelogramo aspect-[4/5]">
                      <Foto chave={m.foto} alt="" className="h-full" classeImagem="transition-transform duration-700 ease-saida [@media(hover:hover)]:group-hover:scale-[1.05]" />
                    </div>
                    <span className="absolute -bottom-5 left-6 grid size-12 place-items-center rounded-campo bg-neve text-noite shadow-[0_8px_20px_-10px_rgb(36_34_31/0.5)]">
                      <Icone size={24} weight="bold" />
                    </span>
                  </div>
                  <h3 className="mt-9 flex items-center gap-2 text-2xl font-extrabold tracking-tight">
                    {m.nome}
                    <ArrowRight size={20} weight="bold" className="text-suave transition-transform duration-200 ease-saida group-hover:translate-x-1 group-hover:text-tinta" />
                  </h3>
                  <p className="mt-2 leading-relaxed text-suave">{m.resumo}</p>
                  <p className="mt-3 text-sm font-semibold">
                    {m.encontro}. {m.lider}
                  </p>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 06 Primeira visita: marfim.                                         */
/* ------------------------------------------------------------------ */

const PASSOS = [
  { titulo: 'Escolha um culto', icone: CalendarBlank },
  { titulo: 'Veja como chegar', icone: NavigationArrow },
  { titulo: 'Venha e se sinta em casa', icone: HouseLine },
]

export function Visite() {
  const igreja = useIgreja()
  const endereco = `${igreja.endereco}, ${igreja.bairro}`
  return (
    <section id="visite" className="py-20 md:py-32" aria-labelledby="titulo-visite">
      <div className={container}>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div data-revela className="lg:col-span-5">
            <h2 data-titulo id="titulo-visite" className={tituloDeSecao}>
              {comPincel('Vem nos conhecer')}
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-suave">Planeje a sua primeira visita. A recepção fica sabendo e guarda um lugar para você.</p>
            <div className="carvao mt-8 grid gap-4 rounded-cartao p-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
              <span className="grid size-12 place-items-center rounded-campo bg-marca text-sobre-marca">
                <MapPin size={24} weight="fill" />
              </span>
              <div>
                <p className="text-lg font-bold">{igreja.endereco}</p>
                <p className="text-suave">{igreja.bairro}</p>
              </div>
              <a href={linkDoMapaDe(endereco)} target="_blank" rel="noreferrer" className="botao botao-contorno sm:col-span-2 sm:justify-self-start">
                Abrir no mapa <ArrowUpRight size={18} weight="bold" />
              </a>
            </div>
          </div>
          <FotoComFita chave={igreja.fotoVisita} proporcao="16/11" corte="esquerda" fita="canto" className="lg:col-span-7" />
        </div>

        {/* os três passos, numa faixa de areia */}
        <div data-revela className="mt-16 rounded-cartao bg-areia p-6 md:mt-20 md:p-8">
          <h3 className="text-xl font-extrabold">Planeje sua visita em 3 passos</h3>
          <ol className="mt-6 grid gap-6 md:grid-cols-3 md:gap-4">
            {PASSOS.map((p, i) => (
              <li key={p.titulo} className="flex items-center gap-4">
                <span className="grid size-14 shrink-0 place-items-center rounded-full bg-neve text-noite">
                  <p.icone size={26} weight="bold" />
                </span>
                <span className="text-lg font-bold">
                  <span className="num mr-1 text-suave">{i + 1}</span> {p.titulo}
                </span>
                {i < PASSOS.length - 1 && <ArrowRight size={20} weight="bold" className="ml-auto text-suave max-md:hidden" />}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div data-revela className="lg:col-span-7">
            <PlanejarVisita />
          </div>
          <aside data-revela className="lg:col-span-5" aria-label="Dúvidas de quem vem pela primeira vez">
            <dl className="grid gap-6 border-l-4 border-marca pl-6">
              {[
                ['Como é o culto?', 'Cerca de 1h30: música, oração e uma mensagem da Bíblia.'],
                ['E as crianças?', 'Salas por idade, de 2 a 11 anos, com equipe treinada.'],
                ['O que vestir?', 'Venha como se sente bem. Ninguém repara na roupa.'],
              ].map(([pergunta, resposta]) => (
                <div key={pergunta}>
                  <dt className="text-lg font-bold">{pergunta}</dt>
                  <dd className="mt-1 leading-relaxed text-suave">{resposta}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 07 Oração: carvão, íntimo.                                          */
/* ------------------------------------------------------------------ */

function VersiculoDoDia() {
  const carga = usePassagem(referenciaDoDia())
  return (
    <section data-versiculo aria-labelledby="titulo-versiculo" className="mt-12 border-l-4 border-marca pl-6">
      <h3 id="titulo-versiculo" className="text-sm font-bold text-suave">
        Versículo do dia
      </h3>
      {carga.estado === 'carregando' && (
        <div className="mt-3 grid gap-2" aria-busy="true">
          <div className="esqueleto h-5 w-full" />
          <div className="esqueleto h-5 w-2/3" />
        </div>
      )}
      {carga.estado === 'erro' && <p className="mt-2 text-suave">Não foi possível carregar o versículo agora.</p>}
      {carga.estado === 'pronto' && (
        <figure className="mt-2">
          <blockquote className="versiculo text-lg leading-relaxed md:text-xl">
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
            <span className="font-bold">{carga.dados.referencia}</span>
            <Link to="/membro/biblia" className="inline-flex min-h-11 items-center gap-1 font-semibold underline decoration-marca decoration-2 underline-offset-4">
              Ler o capítulo <ArrowUpRight size={14} weight="bold" />
            </Link>
          </figcaption>
        </figure>
      )}
    </section>
  )
}

export function Oracao() {
  const { formularios, responder } = useFormularios()
  const [enviado, setEnviado] = useState(false)
  // o pedido de oração do site é um formulário público que a igreja cria no painel
  const pedido = formularios.find((f) => f.onde === 'site' && situacaoDe(f) === 'aberto' && /ora[cç][aã]o/i.test(f.titulo))

  return (
    <section id="oracao" aria-labelledby="titulo-oracao" className="carvao carvao-fundo py-20 md:py-32">
      <div className={`${container} grid gap-12 lg:grid-cols-12 lg:gap-16`}>
        <div data-revela className="lg:col-span-5">
          <h2 data-titulo id="titulo-oracao" className={tituloDeSecao}>
            {comPincel('Podemos orar por você?')}
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-suave">
            Escreva o seu pedido. Ele chega à equipe da igreja e não é publicado no site. O nome é opcional.
          </p>
          <VersiculoDoDia />
        </div>

        <div data-revela className="lg:col-span-7">
          {pedido ? (
            enviado ? (
              <RespostaRecebida titulo="Recebemos o seu pedido">
                <p className="leading-relaxed">A equipe vai orar por você nesta semana.</p>
                <button type="button" onClick={() => setEnviado(false)} className="botao botao-contorno justify-self-start">
                  Enviar outro pedido
                </button>
              </RespostaRecebida>
            ) : (
              <div className="rounded-cartao bg-superficie p-6 md:p-8">
                <PreencherFormulario
                  formulario={pedido}
                  aoEnviar={(valores) => {
                    responder({ formulario: pedido.id, valores })
                    setEnviado(true)
                  }}
                  rodape={<p className="text-sm text-suave">Seus dados ficam só com a equipe da igreja. <Link to="/igreja/privacidade" className="elo">Como cuidamos deles</Link></p>}
                />
              </div>
            )
          ) : (
            <div className="rounded-cartao bg-superficie p-6 md:p-8">
              <p className="text-lg leading-relaxed">Quem já participa da igreja pode pedir oração pela área do membro. A equipe acompanha cada pedido.</p>
              <Link to="/membro" className="botao botao-cheio mt-6">
                Entrar na área do membro <ArrowRight size={18} weight="bold" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 09 Rodapé: carvão profundo, texto marfim, detalhes amarelos.        */
/* ------------------------------------------------------------------ */

const NAVEGACAO = [
  ['agenda', 'Cultos e agenda'],
  ['ao-vivo', 'Transmissões'],
  ['ministerios', 'Ministérios'],
  ['celulas', 'Células'],
  ['visite', 'Primeira visita'],
  ['oracao', 'Pedido de oração'],
  ['ofertar', 'Contribuir'],
  ['contas', 'Prestação de contas'],
]

export function Rodape() {
  const igreja = useIgreja()
  const { formularios } = useFormularios()
  const titulo = 'text-sm font-bold text-marca'
  const elo = 'inline-flex min-h-10 items-center hover:underline hover:decoration-marca hover:decoration-2 hover:underline-offset-4'
  return (
    <footer className="carvao carvao-fundo">
      <div className={`${container} grid gap-12 py-16 md:grid-cols-2 md:py-24 lg:grid-cols-[2fr_1fr_1fr_1fr]`}>
        <div>
          <Marca nome={igreja.nome} logo={igreja.logo} empilhado className="text-xl" />
          <p className="mt-5 max-w-sm leading-relaxed text-suave">{igreja.apresentacao}</p>
          <p className="mt-5 flex items-start gap-2">
            <MapPin size={20} weight="fill" className="mt-0.5 shrink-0 text-marca" />
            {igreja.endereco}, {igreja.bairro}
          </p>
          {igreja.email && (
            <a href={`mailto:${igreja.email}`} className={`${elo} mt-1`}>
              {igreja.email}
            </a>
          )}
        </div>
        <div>
          <h2 className={titulo}>Cultos</h2>
          <ul className="num mt-4 grid gap-2">
            {igreja.cultos.map((c) => (
              <li key={`${c.nome}-${c.dia}-${c.hora}`}>
                <span className="font-semibold">
                  {c.dia}, {c.hora}
                </span>
                <span className="block text-sm text-suave">{c.nome}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className={titulo}>No site</h2>
          <ul className="mt-3 grid">
            {NAVEGACAO.map(([id, nome]) => (
              <li key={id}>
                <Link to={`/igreja#${id}`} className={elo}>
                  {nome}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className={titulo}>Acesso</h2>
          <ul className="mt-3 grid">
            {formularios
              .filter((f) => f.onde === 'site' && situacaoDe(f) === 'aberto' && !/ora[cç][aã]o/i.test(f.titulo))
              .map((f) => (
                <li key={f.id}>
                  <Link to={`/igreja/formularios/${f.id}`} className={elo}>
                    {f.titulo}
                  </Link>
                </li>
              ))}
            <li>
              <Link to="/membro" className={elo}>
                Área do membro
              </Link>
            </li>
            <li>
              <Link to="/painel" className={elo}>
                Painel de gestão
              </Link>
            </li>
            <li>
              <Link to="/culto" className={elo}>
                Central de culto
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-linha">
        <div className={`${container} flex flex-col gap-2 py-6 text-sm text-suave sm:flex-row sm:items-center sm:justify-between`}>
          <p className="flex flex-wrap gap-x-4 gap-y-1">
            {!emServidor && <span>Igreja fictícia, criada para demonstrar a plataforma Alicerçados na Igreja.</span>}
            <Link to="/igreja/privacidade" className={elo}>
              Privacidade e seus dados
            </Link>
          </p>
          <CreditoKodemi sobreEscuro />
        </div>
      </div>
    </footer>
  )
}
