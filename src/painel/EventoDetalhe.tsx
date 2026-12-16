import { ArrowSquareOut, PencilSimple, Trash } from '@phosphor-icons/react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { CorpoDoEvento } from '../componentes/evento'
import { useToque } from '../componentes/Toque'
import { Avatar } from '../componentes/ui'
import { ehPublico, gruposDe, podeVer, useEventos, useMembros } from '../lib/dados'
import { useTemRascunho } from '../lib/rascunho'
import { AvisoDeRascunho, TopoDeDetalhe } from './cadastro'

export function EventoDetalhe() {
  const { id } = useParams()
  const { porId, remover, restaurar } = useEventos()
  const { membros } = useMembros()
  const rascunho = useTemRascunho(`evento:${id}`)
  const navegar = useNavigate()
  const avisar = useToque()
  const e = porId(id)
  if (!e) return <Navigate to="/painel/agenda" replace />

  const alcance = membros.filter((m) => podeVer(e, gruposDe(m)))
  // lista de exemplo: na demonstração, os inscritos são os primeiros nomes do cadastro que podem ver o evento
  const inscritos = e.vagas ? alcance.filter((m) => m.situacao !== 'Visitante').slice(0, Math.min(e.inscritos ?? 0, 8)) : []

  return (
    <div className="grid gap-8">
      <TopoDeDetalhe voltar="/painel/agenda" rotuloVoltar="Agenda">
        <button
          type="button"
          className="botao botao-quieto text-erro"
          onClick={() => {
            remover(e.id)
            avisar(`"${e.titulo}" saiu da agenda`, () => restaurar(e.id))
            navegar('/painel/agenda')
          }}
        >
          <Trash size={18} /> Excluir
        </button>
        <Link to={`/painel/agenda/${e.id}/editar`} className="botao botao-cheio">
          <PencilSimple size={18} /> Editar
        </Link>
      </TopoDeDetalhe>

      <AvisoDeRascunho em={rascunho} texto="Há alterações não salvas neste evento" para={`/painel/agenda/${e.id}/editar`} />

      <CorpoDoEvento evento={e}>
        {ehPublico(e) ? (
          <Link to={`/igreja/eventos/${e.id}`} className="botao botao-contorno">
            Ver no site <ArrowSquareOut size={16} />
          </Link>
        ) : (
          <p className="num text-sm leading-relaxed text-suave">
            Fora do site público. Aparece no portal de {alcance.length} {alcance.length === 1 ? 'pessoa' : 'pessoas'} do cadastro.
          </p>
        )}
      </CorpoDoEvento>

      {e.vagas && (
        <section className="cartao p-5 md:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold">Inscritos</h2>
            <p className="num text-sm text-suave">
              {e.inscritos ?? 0} de {e.vagas} vagas
            </p>
          </div>
          {inscritos.length === 0 ? (
            <p className="mt-3 text-suave">Ninguém se inscreveu ainda. As inscrições aparecem aqui conforme chegam pelo portal.</p>
          ) : (
            <>
              <ul className="mt-4 grid gap-x-6 sm:grid-cols-2">
                {inscritos.map((m) => (
                  <li key={m.id} className="flex items-center gap-3 py-2">
                    <Avatar nome={m.nome} tamanho={32} />
                    <Link to={`/painel/membros/${m.id}`} className="font-medium hover:text-primaria hover:underline">
                      {m.nome}
                    </Link>
                  </li>
                ))}
              </ul>
              {(e.inscritos ?? 0) > inscritos.length && <p className="num mt-3 text-sm text-suave">e mais {(e.inscritos ?? 0) - inscritos.length} pessoas.</p>}
            </>
          )}
        </section>
      )}
    </div>
  )
}
