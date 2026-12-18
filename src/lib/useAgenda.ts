import { EU } from '../data/igreja'
import { montarAgenda, type Compromisso } from './agenda'
import { useArmazem } from './armazem'
import { useIgreja } from './cadastroIgreja'
import { gruposDe, podeVer, useEquipes, useEscalas, useEventos, useGrupos, useMembros } from './dados'
import { somarDias } from './datas'
import { proximoEncontro } from './grupos'

/** A agenda de quem está no portal, os compromissos anotados e a preferência de lembrete. */
export function useAgenda() {
  const igreja = useIgreja()
  const eu = useMembros().porId(EU)
  const { escalas } = useEscalas()
  const { equipes } = useEquipes()
  const { eventos, inscricoes } = useEventos()
  const { grupos } = useGrupos()
  const [compromissos, setCompromissos] = useArmazem<Compromisso[]>('compromissos', [])
  const [antes, setAntes] = useArmazem<number>('lembrete-antes', 1440)
  const meus = gruposDe(eu)
  const celula = grupos.find((g) => g.nome === eu?.grupo)
  const primeiro = celula ? proximoEncontro(celula) : undefined
  const itens = montarAgenda({
    membro: EU,
    escalas,
    equipes,
    eventos: eventos.filter((e) => inscricoes.includes(e.id) || (!!e.restrito?.length && podeVer(e, meus))),
    encontros: celula && primeiro ? [0, 7, 14, 21].map((d) => ({ nome: celula.nome, inicio: somarDias(primeiro, d), local: [celula.local, celula.bairro].filter(Boolean).join(', ') })) : [],
    compromissos,
    igreja: `${igreja.endereco}, ${igreja.bairro}`,
  })
  return {
    itens,
    antes,
    setAntes,
    anotar: (c: Omit<Compromisso, 'id'>) => setCompromissos((l) => [...l, { ...c, id: `p-${Date.now()}` }]),
    apagar: (id: string) => setCompromissos((l) => l.filter((c) => c.id !== id)),
    restaurar: (id: string, titulo: string, inicio: Date, local: string) => setCompromissos((l) => [...l, { id, titulo, inicio: inicio.toISOString(), local }]),
  }
}
