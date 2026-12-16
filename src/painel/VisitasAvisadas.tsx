import { ArrowRight, Baby, HandWaving, Translate, Trophy } from '@phosphor-icons/react'
import { Link, useNavigate } from 'react-router-dom'
import { useToque } from '../componentes/Toque'
import { useMembros, useVisitantes, useVisitasAvisadas } from '../lib/dados'
import { chaveDoDia, relativo } from '../lib/datas'
import { convitesPorMembro, visitasPorVir, type Visita } from '../lib/visita'

/*
  Quem avisou pelo site que vem. A recepção confere na porta e, com um toque em "Chegou",
  abre a ficha de visitante já preenchida (nome, telefone, crianças, quem convidou).
  Embaixo, quem da igreja mais tem trazido gente: para agradecer e incentivar.
*/

const dataDe = (dia?: string) => (dia ? new Date(`${dia}T12:00:00`) : undefined)

export function VisitasAvisadas() {
  const { visitas, chegou, remover, restaurar } = useVisitasAvisadas()
  const { salvar, visitantes } = useVisitantes()
  const { porId, membros } = useMembros()
  const avisar = useToque()
  const ir = useNavigate()
  const porVir = visitasPorVir(visitas)

  // convites vindos do link (id do membro) e fichas que citam o nome de quem convidou
  const pelosLinks = convitesPorMembro(visitas)
  const pelasFichas = convitesPorMembro(visitantes.map((v) => ({ convidadoPor: membros.find((m) => m.nome === v.convidadoPor)?.id })))
  const ranking = [...new Set([...pelosLinks, ...pelasFichas].map((r) => r.membro))]
    .map((membro) => ({ membro, total: [...pelosLinks, ...pelasFichas].filter((r) => r.membro === membro).reduce((t, r) => t + r.total, 0) }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 3)

  const receber = (v: Visita & { id: string }) => {
    const id = salvar({
      nome: v.nome,
      telefone: v.telefone ?? '',
      primeiraVisita: chaveDoDia(new Date()),
      comoConheceu: v.comoConheceu ?? 'Site da igreja',
      convidadoPor: v.convidadoPor ? porId(v.convidadoPor)?.nome : undefined,
      acompanhantes: (v.criancas ?? []).map((anos) => ({ nome: 'Criança', parentesco: 'Filho(a)', idade: String(anos) })),
      aceitaContato: !!v.telefone,
      observacoes: `Avisou a visita pelo site para ${v.culto.split(' · ')[1] ?? v.culto}, com ${v.pessoas} ${v.pessoas === 1 ? 'pessoa' : 'pessoas'}.${v.idioma ? ` Não fala português: idioma ${v.idioma}.` : ''}`,
    })
    chegou(v.id, id)
    avisar(`${v.nome.split(' ')[0]} chegou. Ficha de visitante aberta.`)
    ir(`/painel/visitantes/${id}`)
  }

  return (
    <section aria-labelledby="t-visitas">
      <h2 id="t-visitas" className="flex items-center gap-2 text-xl font-semibold">
        <HandWaving size={22} className="text-acento" /> Visitas avisadas
      </h2>
      {porVir.length === 0 ? (
        <p className="mt-3 text-base leading-relaxed text-suave">
          Ninguém avisou visita para os próximos cultos. Quem planeja a visita no{' '}
          <Link to="/igreja#visite" className="font-medium text-primaria underline decoration-linha underline-offset-4">
            site público
          </Link>{' '}
          aparece aqui.
        </p>
      ) : (
        <ul className="mt-3 grid gap-3">
          {porVir.map((v) => {
            const quem = v.convidadoPor ? porId(v.convidadoPor) : undefined
            const dia = dataDe(v.dia)
            return (
              <li key={v.id} className="grid gap-2 rounded-campo border border-linha p-3">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-medium">{v.nome}</span>
                  <span className="num shrink-0 text-sm text-suave">{dia ? relativo(dia) : v.culto.split(' · ')[0]}</span>
                </div>
                <p className="text-sm text-suave">
                  {v.pessoas} {v.pessoas === 1 ? 'pessoa' : 'pessoas'}, {v.culto.split(' · ')[1] ?? v.culto}
                  {quem && `. Convite de ${quem.nome.split(' ')[0]}`}
                </p>
                {v.idioma && (
                  <p className="flex items-center gap-1.5 text-sm font-medium text-alerta">
                    <Translate size={16} className="shrink-0" /> Não fala português: {v.idioma}
                  </p>
                )}
                {(v.criancas?.length ?? 0) > 0 && (
                  <p className="flex items-center gap-1.5 text-sm text-suave">
                    <Baby size={16} className="shrink-0" /> Crianças de {v.criancas!.join(', ')} {v.criancas!.length === 1 && v.criancas![0] === 1 ? 'ano' : 'anos'}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => receber(v)} className="botao botao-cheio min-h-10 px-3 text-sm">
                    Chegou <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      remover(v.id)
                      avisar(`Aviso de ${v.nome.split(' ')[0]} tirado da lista`, () => restaurar(v))
                    }}
                    className="botao botao-quieto min-h-10 px-3 text-sm"
                  >
                    Não veio
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {ranking.length > 0 && (
        <div className="mt-6">
          <h3 className="flex items-center gap-2 font-semibold">
            <Trophy size={18} className="text-acento" /> Quem mais tem convidado
          </h3>
          <ol className="mt-2 grid gap-1">
            {ranking.map(({ membro, total }) => (
              <li key={membro} className="flex items-baseline justify-between gap-3 text-base">
                <Link to={`/painel/membros/${membro}`} className="font-medium hover:text-primaria">
                  {porId(membro)?.nome ?? 'Membro'}
                </Link>
                <span className="num text-sm text-suave">
                  {total} {total === 1 ? 'pessoa' : 'pessoas'}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  )
}
