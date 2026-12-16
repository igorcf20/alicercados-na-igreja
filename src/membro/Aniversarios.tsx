import { ArrowLeft } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { CalendarioDeAniversarios } from '../componentes/CalendarioDeAniversarios'
import { useMembros } from '../lib/dados'

/** No portal aparecem só o nome, o dia e o mês, sem idade nem contato. */
export function AniversariosDoPortal() {
  const { membros } = useMembros()
  return (
    <div className="grid gap-4">
      <Link to="/membro/perfil" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-suave hover:text-tinta">
        <ArrowLeft size={18} /> Meu perfil
      </Link>
      <h1 className="text-3xl font-semibold">Aniversários</h1>
      <CalendarioDeAniversarios pessoas={membros.filter((m) => m.situacao !== 'Visitante')} />
    </div>
  )
}
