import { useArmazem } from './armazem'

type Guardado<T> = { valor: T; em: number }

const PREFIXO_DO_RASCUNHO = 'alicercados:rascunho:'
/** um rascunho esquecido some depois disso: ele pode guardar dados de membros, visitantes e crianças */
export const VALIDADE_DO_RASCUNHO = 7 * 86_400_000

/**
 * Apaga deste navegador os rascunhos mais velhos que `idadeMaxima` (0 apaga todos).
 * Roda ao abrir o sistema e ao sair da conta. Devolve quantos apagou.
 */
export function limparRascunhos(idadeMaxima = VALIDADE_DO_RASCUNHO, agora = Date.now(), armazenamento: Storage = localStorage) {
  let apagados = 0
  try {
    for (const chave of Object.keys(armazenamento)) {
      if (!chave.startsWith(PREFIXO_DO_RASCUNHO)) continue
      let em = 0
      try {
        em = Number((JSON.parse(armazenamento.getItem(chave) ?? 'null') as Guardado<unknown> | null)?.em) || 0
      } catch {
        // ilegível: vai embora junto
      }
      if (idadeMaxima === 0 || agora - em > idadeMaxima) {
        armazenamento.removeItem(chave)
        apagados++
      }
    }
  } catch {
    // armazenamento indisponível: nada a limpar
  }
  return apagados
}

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
