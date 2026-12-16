import { HandHeart } from '@phosphor-icons/react'
import { EU } from '../data/igreja'
import { useEquipes, useEscalas } from '../lib/dados'
import { formatar } from '../lib/datas'
import { servicosNoDia } from '../lib/escalas'

/** Lembra quem está escalado, no card de qualquer dia: "Você serve nesse dia na equipe Mídia". */
export function AvisoDeServico({ dia, culto = false, className = '' }: { dia: Date; /** card de um culto: só o que é daquele horário */ culto?: boolean; className?: string }) {
  const { escalas } = useEscalas()
  const { porId } = useEquipes()
  const servicos = servicosNoDia(escalas, EU, dia).filter((s) => !culto || s.escala.inicio.getTime() === dia.getTime())
  if (servicos.length === 0) return null
  return (
    <span className={`grid gap-1 ${className}`}>
      {servicos.map(({ escala, divisoes }) => (
        <span key={escala.id} className="flex items-start gap-1.5 rounded-campo bg-tom px-3 py-2 text-sm text-primaria">
          <HandHeart size={18} weight="fill" className="mt-px shrink-0" />
          <span>
            <span className="font-semibold">Você serve nesse dia na equipe {porId(escala.equipe)?.nome ?? ''}</span>: {divisoes.join(' e ')}
            {!culto && ` (${escala.culto}, ${formatar.hora(escala.inicio)})`}
          </span>
        </span>
      ))}
    </span>
  )
}
