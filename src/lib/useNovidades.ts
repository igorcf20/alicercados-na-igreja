import { useArmazem } from './armazem'
import { useEscalas, useFormularios, useGrupos, useMembros, usePedidos, usePedidosDeCelula, useVisitasAvisadas } from './dados'
import { montarNovidades } from './novidades'

export function useNovidades() {
  const { visitas } = useVisitasAvisadas()
  const { pedidos } = usePedidos()
  const celulas = usePedidosDeCelula().pedidos
  const { respostas, porId: formulario } = useFormularios()
  const { escalas } = useEscalas()
  const membros = useMembros()
  const { grupos } = useGrupos()
  const [vistas, setVistas] = useArmazem<string[]>('novidades-vistas', [])
  const lista = montarNovidades({
    visitas,
    pedidos,
    celulas,
    respostas,
    escalas,
    nomeDoMembro: (id) => membros.porId(id)?.nome ?? 'Alguém',
    nomeDoGrupo: (id) => grupos.find((g) => g.id === id)?.nome ?? '',
    tituloDoFormulario: (id) => formulario(id)?.titulo ?? '',
  }).map((n) => ({ ...n, nova: !vistas.includes(n.id) }))
  return {
    lista,
    novas: lista.filter((n) => n.nova).length,
    vistas,
    marcarVistas: () => setVistas(lista.map((n) => n.id)),
    voltar: (antes: string[]) => setVistas(antes),
  }
}
