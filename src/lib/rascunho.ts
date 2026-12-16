import { useArmazem } from './armazem'

type Guardado<T> = { valor: T; em: number }

/**
 * Formulário que não perde o que foi digitado: cada mudança é gravada neste navegador
 * e volta sozinha se a pessoa sair da página antes de salvar.
 */
export function useRascunho<T>(chave: string, inicial: T) {
  const [guardado, setGuardado] = useArmazem<Guardado<T> | null>(`rascunho:${chave}`, null)
  return {
    valor: guardado?.valor ?? inicial,
    mudar: (parte: Partial<T>) => setGuardado((atual) => ({ valor: { ...(atual?.valor ?? inicial), ...parte }, em: Date.now() })),
    guardadoEm: guardado ? new Date(guardado.em) : null,
    descartar: () => setGuardado(null),
  }
}

/** Só para avisar, nas listas, que existe um rascunho esperando. */
export function useTemRascunho(chave: string) {
  const [guardado] = useArmazem<Guardado<unknown> | null>(`rascunho:${chave}`, null)
  return guardado ? new Date(guardado.em) : null
}
