import { CalendarBlank, LockSimple, MapPin, UsersThree } from '@phosphor-icons/react'
import { GRUPOS, type Evento } from '../data/igreja'
import { formatar, relativo } from '../lib/datas'
import { reaisCurto } from '../lib/dinheiro'
import { Foto } from './Foto'
import { Galeria } from './imagens'
import { Etiqueta } from './ui'

export const nomesDosGrupos = (e: Evento) => GRUPOS.filter((g) => e.restrito?.includes(g.id)).map((g) => g.nome)

/** "Só líderes", "Só voluntários e líderes". Vazio para evento público. */
export function rotuloDeAcesso(e: Evento) {
  const nomes = nomesDosGrupos(e).map((n) => n.toLowerCase())
  if (!nomes.length) return ''
  return `Só ${nomes.length > 1 ? `${nomes.slice(0, -1).join(', ')} e ${nomes.at(-1)}` : nomes[0]}`
}

export function SeloDeAcesso({ evento }: { evento: Evento }) {
  const rotulo = rotuloDeAcesso(evento)
  if (!rotulo) return null
  return (
    <Etiqueta tom="alerta">
      <LockSimple size={12} weight="bold" /> {rotulo}
    </Etiqueta>
  )
}

/**
 * Corpo da página de um evento: capa, quando e onde, descrição, vagas e galeria.
 * O site, o portal e o painel usam o mesmo corpo e mudam só as ações (children).
 */
export function CorpoDoEvento({ evento: e, children }: { evento: Evento; children?: React.ReactNode }) {
  const restam = e.vagas ? e.vagas - (e.inscritos ?? 0) : null
  return (
    <article>
      <Foto chave={e.foto} alt={`Foto de capa: ${e.titulo}`} proporcao="21/9" prioridade className="rounded-cartao max-md:aspect-[4/3]!" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Etiqueta tom="primaria">{e.ministerio}</Etiqueta>
            <SeloDeAcesso evento={e} />
          </div>
          <h1 className="mt-3 text-4xl leading-[1.05] font-extrabold tracking-[-0.03em] text-balance md:text-5xl">{e.titulo}</h1>
          {e.descricao && <p className="mt-5 max-w-[65ch] text-lg leading-relaxed whitespace-pre-line">{e.descricao}</p>}
          {!!e.galeria?.length && (
            <section className="mt-10">
              <h2 className="text-xl font-semibold">Fotos</h2>
              <div className="mt-4">
                <Galeria fotos={e.galeria} titulo={e.titulo} />
              </div>
            </section>
          )}
        </div>

        <aside className="cartao h-fit p-6 lg:sticky lg:top-24">
          <dl className="grid gap-5">
            <div className="flex gap-3">
              <CalendarBlank size={22} className="mt-0.5 shrink-0 text-primaria" />
              <div>
                <dt className="sr-only">Quando</dt>
                <dd className="font-semibold first-letter:uppercase">{formatar.dataLonga(e.inicio)}</dd>
                <dd className="num text-sm text-suave">
                  {formatar.hora(e.inicio)} · {relativo(e.inicio)}
                </dd>
              </div>
            </div>
            <div className="flex gap-3">
              <MapPin size={22} className="mt-0.5 shrink-0 text-primaria" />
              <div>
                <dt className="sr-only">Onde</dt>
                <dd className="font-semibold">{e.local}</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <UsersThree size={22} className="mt-0.5 shrink-0 text-primaria" />
              <div>
                <dt className="sr-only">Vagas</dt>
                {restam === null ? (
                  <dd className="font-semibold">Entrada livre, sem inscrição</dd>
                ) : (
                  <>
                    <dd className="num font-semibold">{restam > 0 ? `${restam} de ${e.vagas} vagas livres` : 'Vagas esgotadas'}</dd>
                    <dd className="num text-sm text-suave">{e.valor ? `Inscrição: ${reaisCurto(e.valor)}` : 'Inscrição gratuita'}</dd>
                  </>
                )}
              </div>
            </div>
          </dl>
          {children && <div className="mt-6 grid gap-2">{children}</div>}
        </aside>
      </div>
    </article>
  )
}
