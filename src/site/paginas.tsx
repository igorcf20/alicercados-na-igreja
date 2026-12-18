import { ArrowLeft, ArrowRight, Clock, User } from '@phosphor-icons/react'
import { useState, type ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { CorpoDoEvento } from '../componentes/evento'
import { PreencherFormulario, RespostaRecebida } from '../componentes/formulario'
import { Foto } from '../componentes/Foto'
import { Galeria } from '../componentes/imagens'
import { Marca } from '../componentes/Marca'
import { useIgreja } from '../lib/cadastroIgreja'
import { ehPublico, useEventos, useFormularios, useMinisterios } from '../lib/dados'
import { situacaoDe } from '../lib/formularios'
import { formatar } from '../lib/datas'
import { Rodape } from './secoes'

const container = 'mx-auto w-full max-w-[1440px] px-5 md:px-10 xl:px-16'

/** Moldura das páginas internas do site: barra simples, conteúdo e o mesmo rodapé. */
export function PaginaDoSite({ voltar, rotuloVoltar, children }: { voltar: string; rotuloVoltar: string; children: ReactNode }) {
  const igreja = useIgreja()
  return (
    <div className="bg-fundo">
      <header className="carvao sticky top-0 z-40">
        <div className={`${container} flex h-16 items-center justify-between gap-4`}>
          <Link to="/igreja" aria-label={`${igreja.nome}, início`}>
            <Marca nome={igreja.nome} logo={igreja.logo} empilhado className="text-base whitespace-nowrap" />
          </Link>
          <Link to="/igreja#visite" className="botao botao-cheio max-sm:hidden">
            Planeje sua visita
          </Link>
        </div>
      </header>
      <main className={`${container} entra pt-6 pb-24 md:pb-32`}>
        <Link to={voltar} className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-suave hover:text-tinta">
          <ArrowLeft size={18} /> {rotuloVoltar}
        </Link>
        {children}
      </main>
      <Rodape />
    </div>
  )
}

export function EventoPublico() {
  const { id } = useParams()
  const { porId, eventos } = useEventos()
  const e = porId(id)
  // evento reservado a um grupo não existe para o visitante: mesma resposta de um endereço errado
  if (!e || !ehPublico(e)) return <Navigate to="/igreja#agenda" replace />
  const outros = eventos.filter((x) => ehPublico(x) && x.id !== e.id && x.inicio > new Date()).slice(0, 3)
  return (
    <PaginaDoSite voltar="/igreja#agenda" rotuloVoltar="Agenda da igreja">
      <CorpoDoEvento evento={e}>
        {e.vagas ? (
          <Link to={`/membro/eventos/${e.id}`} className="botao botao-cheio">
            Fazer inscrição <ArrowRight size={16} weight="bold" />
          </Link>
        ) : (
          <Link to="/igreja#visite" className="botao botao-cheio">
            Planeje sua visita
          </Link>
        )}
        {e.vagas && <p className="text-sm text-suave">A inscrição é feita na área do membro.</p>}
      </CorpoDoEvento>

      {outros.length > 0 && (
        <section className="mt-20 md:mt-28">
          <h2 className="text-2xl font-semibold md:text-3xl">Também na agenda</h2>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {outros.map((o) => (
              <li key={o.id}>
                <Link to={`/igreja/eventos/${o.id}`} className="group block">
                  <Foto chave={o.foto} proporcao="16/9" className="rounded-cartao" classeImagem="transition-transform duration-700 ease-saida [@media(hover:hover)]:group-hover:scale-[1.03]" />
                  <p className="num mt-4 text-sm text-suave">
                    <span className="first-letter:uppercase">{formatar.diaSemanaCurto(o.inicio)}</span>, {formatar.dataCurta(o.inicio)} · {formatar.hora(o.inicio)}
                  </p>
                  <h3 className="mt-1 text-xl font-semibold group-hover:text-primaria">{o.titulo}</h3>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </PaginaDoSite>
  )
}

export function MinisterioPublico() {
  const { id } = useParams()
  const { porId, ministerios } = useMinisterios()
  const { eventos } = useEventos()
  const m = porId(id)
  if (!m) return <Navigate to="/igreja#ministerios" replace />
  const proximos = eventos.filter((e) => ehPublico(e) && e.ministerio === m.nome && e.inicio > new Date()).slice(0, 3)
  const outros = ministerios.filter((x) => x.id !== m.id)

  return (
    <PaginaDoSite voltar="/igreja#ministerios" rotuloVoltar="Ministérios">
      <div className="relative isolate flex min-h-[52dvh] items-end overflow-hidden rounded-cartao bg-noite text-neve">
        <Foto chave={m.foto} alt="" prioridade className="absolute! inset-0 -z-20 size-full" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-noite/90 via-noite/35 to-transparent" />
        <div className="p-6 md:p-12">
          <h1 className="text-5xl leading-none font-extrabold tracking-[-0.03em] md:text-7xl">{m.nome}</h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-neve/85 md:text-xl">{m.resumo}</p>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16">
        <div className="min-w-0">
          <p className="max-w-[65ch] text-lg leading-[1.75] whitespace-pre-line">{m.descricao}</p>
          {m.galeria.length > 0 && (
            <section className="mt-12">
              <h2 className="text-2xl font-semibold">Fotos</h2>
              <div className="mt-4">
                <Galeria fotos={m.galeria} titulo={m.nome} />
              </div>
            </section>
          )}
        </div>
        <aside className="grid h-fit gap-6 lg:sticky lg:top-24">
          <div className="cartao p-6">
            <dl className="grid gap-5">
              <div className="flex gap-3">
                <User size={22} className="mt-0.5 shrink-0 text-primaria" />
                <div>
                  <dt className="text-sm text-suave">Liderança</dt>
                  <dd className="font-semibold">{m.lider}</dd>
                </div>
              </div>
              <div className="flex gap-3">
                <Clock size={22} className="mt-0.5 shrink-0 text-primaria" />
                <div>
                  <dt className="text-sm text-suave">Encontros</dt>
                  <dd className="font-semibold">{m.encontro}</dd>
                </div>
              </div>
            </dl>
            <Link to="/igreja#visite" className="botao botao-cheio mt-6 w-full">
              Planeje sua visita
            </Link>
          </div>
          {proximos.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-suave">Próximos eventos</h2>
              <ul className="mt-2">
                {proximos.map((e) => (
                  <li key={e.id} className="border-b border-linha last:border-b-0">
                    <Link to={`/igreja/eventos/${e.id}`} className="flex items-baseline justify-between gap-3 py-3 hover:text-primaria">
                      <span className="font-medium">{e.titulo}</span>
                      <span className="num shrink-0 text-sm text-suave">{formatar.dataCurta(e.inicio)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      <nav aria-label="Outros ministérios" className="mt-20 md:mt-28">
        <h2 className="text-2xl font-semibold md:text-3xl">Outros ministérios</h2>
        <ul className="sem-barra -mx-6 mt-6 flex gap-4 overflow-x-auto px-6 md:-mx-10 md:px-10">
          {outros.map((o) => (
            <li key={o.id} className="w-56 shrink-0">
              <Link to={`/igreja/ministerios/${o.id}`} className="group block">
                <Foto chave={o.foto} proporcao="4/5" className="rounded-cartao" classeImagem="transition-transform duration-700 ease-saida [@media(hover:hover)]:group-hover:scale-[1.03]" />
                <p className="mt-3 text-lg font-semibold group-hover:text-primaria">{o.nome}</p>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </PaginaDoSite>
  )
}

/** Formulário aberto ao público: pedido de visita, inscrição de visitante e outros. */
export function FormularioPublico() {
  const igreja = useIgreja()
  const { id } = useParams()
  const { porId, responder } = useFormularios()
  const [enviado, setEnviado] = useState(false)
  const f = porId(id)
  if (!f) return <Navigate to="/igreja" replace />
  // formulário do portal: quem chega pelo endereço do site é levado para lá
  if (f.onde === 'membros') return <Navigate to={`/membro/formularios/${f.id}`} replace />
  const situacao = situacaoDe(f)

  return (
    <PaginaDoSite voltar="/igreja" rotuloVoltar="Voltar ao site">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Foto chave={f.capa ?? 'recepcao'} proporcao="4/3" prioridade className="rounded-cartao" />
          <h1 className="mt-8 text-4xl leading-none font-extrabold tracking-[-0.03em] md:text-5xl">{f.titulo}</h1>
          {f.descricao && <p className="mt-4 max-w-lg text-lg leading-relaxed text-suave">{f.descricao}</p>}
          {f.encerraEm && situacao === 'aberto' && (
            <p className="num mt-4 flex items-center gap-2 text-suave">
              <Clock size={18} /> Respostas até {formatar.dataLonga(new Date(`${f.encerraEm}T12:00`))}
            </p>
          )}
        </div>
        <div className="max-w-2xl">
          {situacao !== 'aberto' ? (
            <div className="rounded-cartao bg-superficie-2 p-6 md:p-8">
              <h2 className="text-2xl font-semibold">Este formulário não está recebendo respostas</h2>
              <p className="mt-2 leading-relaxed text-suave">
                {situacao === 'encerrado' ? 'O prazo terminou.' : 'A igreja pausou as respostas por enquanto.'} Se precisar falar com alguém, escreva para {igreja.email}.
              </p>
            </div>
          ) : enviado ? (
            <RespostaRecebida titulo="Recebemos sua resposta">
              <p className="leading-relaxed">A equipe da igreja vai ler com atenção e, se for preciso, entra em contato pelo telefone que você deixou.</p>
              <Link to="/igreja" className="botao botao-contorno justify-self-start bg-superficie">
                Voltar ao site
              </Link>
            </RespostaRecebida>
          ) : (
            <PreencherFormulario
              formulario={f}
              aoEnviar={(valores) => {
                responder({ formulario: f.id, valores })
                setEnviado(true)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              rodape={<p className="text-sm text-suave">Seus dados ficam só com a equipe da igreja. <Link to="/igreja/privacidade" className="elo">Como cuidamos deles</Link></p>}
            />
          )}
        </div>
      </div>
    </PaginaDoSite>
  )
}
