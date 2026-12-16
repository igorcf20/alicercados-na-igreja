import { ArrowLeft, Check } from '@phosphor-icons/react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { AvisoDeServico } from '../componentes/AvisoDeServico'
import { CorpoDoEvento } from '../componentes/evento'
import { useToque } from '../componentes/Toque'
import { EU } from '../data/igreja'
import { gruposDe, podeVer, useEventos, useMembros } from '../lib/dados'

export function EventoDoMembro() {
  const { id } = useParams()
  const { porId, inscricoes, alternarInscricao } = useEventos()
  const eu = useMembros().porId(EU)
  const avisar = useToque()
  const e = porId(id)
  // quem não faz parte do grupo do evento não fica sabendo que ele existe
  if (!e || !podeVer(e, gruposDe(eu))) return <Navigate to="/membro/inscricoes" replace />
  const inscrito = inscricoes.includes(e.id)
  const esgotado = !!e.vagas && e.vagas - (e.inscritos ?? 0) <= 0 && !inscrito

  return (
    <div>
      <Link to="/membro/inscricoes" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-suave hover:text-tinta">
        <ArrowLeft size={18} /> Eventos
      </Link>
      <AvisoDeServico dia={e.inicio} className="mb-4" />
      <CorpoDoEvento evento={e}>
        {e.vagas ? (
          <>
            <button
              type="button"
              disabled={esgotado}
              aria-pressed={inscrito}
              className={`botao ${inscrito ? 'botao-contorno' : 'botao-cheio'} disabled:opacity-50`}
              onClick={() => {
                alternarInscricao(e.id)
                avisar(inscrito ? 'Inscrição cancelada' : e.valor ? 'Vaga reservada. Pague na secretaria para confirmar' : 'Inscrição feita', () => alternarInscricao(e.id))
              }}
            >
              {inscrito ? (
                'Cancelar inscrição'
              ) : (
                <>
                  <Check size={18} weight="bold" /> {esgotado ? 'Esgotado' : e.valor ? 'Reservar vaga' : 'Inscrever-me'}
                </>
              )}
            </button>
            {inscrito && <p className="text-sm font-medium text-ok">Você está inscrito.</p>}
          </>
        ) : null}
      </CorpoDoEvento>
    </div>
  )
}
