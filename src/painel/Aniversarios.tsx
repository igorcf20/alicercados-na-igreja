import { CalendarioDeAniversarios } from '../componentes/CalendarioDeAniversarios'
import { useMembros } from '../lib/dados'
import { TopoDeDetalhe } from './cadastro'

export function Aniversarios() {
  const { membros } = useMembros()
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <TopoDeDetalhe voltar="/painel/membros" rotuloVoltar="Membros" />
      <header>
        <h1 className="text-3xl font-semibold md:text-4xl">Aniversários</h1>
        <p className="mt-1 max-w-2xl text-suave">Toque num dia marcado para ver quem faz aniversário e abrir a ficha da pessoa.</p>
      </header>
      <CalendarioDeAniversarios pessoas={membros} para={(id) => `/painel/membros/${id}`} />
    </div>
  )
}
