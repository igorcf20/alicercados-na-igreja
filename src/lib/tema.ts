import { useEffect } from 'react'
import { useArmazem } from './armazem'

export type Tema = 'claro' | 'escuro'

export function useTema() {
  const [tema, definir] = useArmazem<Tema>('tema', 'claro')
  useEffect(() => {
    document.documentElement.dataset.tema = tema
  }, [tema])
  return [tema, () => definir(tema === 'claro' ? 'escuro' : 'claro')] as const
}
