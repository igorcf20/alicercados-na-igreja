import { BellRinging, CaretRight } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { proximoLembrete } from '../lib/agenda'
import { formatar } from '../lib/datas'
import { useAgenda } from '../lib/useAgenda'

/** Faixa no topo do portal com o que a pessoa tem hoje ou amanhã. */
export function LembreteDoDia() {
  const { pathname } = useLocation()
  const { itens } = useAgenda()
  const [hoje] = useState(() => new Date().toDateString())
  // no início a escala já está no topo; lá a faixa lembra só o resto (célula, evento, compromisso)
  const item = proximoLembrete(pathname === '/membro' ? itens.filter((i) => i.tipo !== 'escala') : itens)
  if (!item || pathname.startsWith('/membro/perfil')) return null
  return (
    <Link to="/membro/perfil" className="mb-5 flex items-center gap-3 rounded-campo bg-acento-claro px-4 py-3 text-sm text-noite">
      <BellRinging size={20} weight="fill" className="shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="font-semibold">
          {item.inicio.toDateString() === hoje ? 'Hoje' : 'Amanhã'}, {formatar.hora(item.inicio)}
        </span>
        : {item.titulo}
      </span>
      <CaretRight size={16} className="shrink-0" />
    </Link>
  )
}
