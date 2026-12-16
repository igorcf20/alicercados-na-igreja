import { CalendarBlank, MapPin, UsersThree } from '@phosphor-icons/react'
import { Chamada } from '../componentes/chamada'
import { Avatar } from '../componentes/ui'
import { EU } from '../data/igreja'
import { useGrupos, useMembros } from '../lib/dados'
import { formatar, relativo } from '../lib/datas'
import { encontrosPassados, proximoEncontro } from '../lib/grupos'

export function MeuGrupo() {
  const { grupos } = useGrupos()
  const { membros, porId } = useMembros()
  const eu = porId(EU)
  const grupo = grupos.find((g) => g.nome === eu?.grupo)

  if (!grupo)
    return (
      <div className="grid gap-4">
        <h1 className="text-3xl font-semibold">Pequeno grupo</h1>
        <p className="rounded-campo bg-superficie-2 p-6 leading-relaxed text-suave">
          Você ainda não está em nenhum grupo. Os grupos se reúnem nas casas durante a semana, em quatro regiões da cidade. Fale com a secretaria para encontrar o mais perto de você.
        </p>
      </div>
    )

  const pessoas = membros.filter((m) => m.grupo === grupo.nome).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  const lider = porId(grupo.lider)
  const souLider = grupo.lider === EU
  const proximo = proximoEncontro(grupo)

  return (
    <div className="grid gap-8">
      <header>
        <p className="text-sm text-suave">Seu pequeno grupo</p>
        <h1 className="text-3xl font-semibold">{grupo.nome}</h1>
        {grupo.descricao && <p className="mt-2 leading-relaxed text-suave">{grupo.descricao}</p>}
      </header>

      <dl className="grid gap-4 rounded-cartao bg-tom p-5 text-tinta">
        <div className="flex items-start gap-3">
          <CalendarBlank size={22} className="mt-0.5 shrink-0 text-primaria" />
          <div>
            <dt className="text-sm text-suave">Próxima reunião</dt>
            <dd className="num font-semibold first-letter:uppercase">
              {formatar.dataLonga(proximo)}, às {formatar.hora(proximo)} ({relativo(proximo)})
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <MapPin size={22} className="mt-0.5 shrink-0 text-primaria" />
          <div>
            <dt className="text-sm text-suave">Onde</dt>
            <dd className="font-semibold">{grupo.local}</dd>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <UsersThree size={22} className="mt-0.5 shrink-0 text-primaria" />
          <div>
            <dt className="text-sm text-suave">Líder</dt>
            <dd className="font-semibold">{souLider ? 'Você' : lider?.nome}</dd>
          </div>
        </div>
      </dl>

      {souLider ? (
        <section aria-labelledby="t-chamada">
          <h2 id="t-chamada" className="text-lg font-semibold">
            Chamada
          </h2>
          <p className="mt-1 mb-4 text-sm text-suave">Marque quem veio. A liderança da igreja vê a frequência no painel.</p>
          <Chamada grupo={grupo} pessoas={pessoas} datas={encontrosPassados(grupo, 4)} />
        </section>
      ) : (
        <section aria-labelledby="t-pessoas">
          <h2 id="t-pessoas" className="text-lg font-semibold">
            Quem faz parte
          </h2>
          <ul className="mt-3 grid gap-1">
            {pessoas.map((p) => (
              <li key={p.id} className="flex min-h-12 items-center gap-3">
                <Avatar nome={p.nome} />
                <span className="font-medium">{p.nome}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
