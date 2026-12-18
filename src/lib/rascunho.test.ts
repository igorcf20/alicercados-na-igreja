import { describe, expect, it } from 'vitest'
import { limparRascunhos, VALIDADE_DO_RASCUNHO } from './rascunho'

/** armazenamento em memória com a mesma interface do localStorage */
function armazenamento(inicial: Record<string, string>): Storage {
  const dados = new Map(Object.entries(inicial))
  const alvo = {
    getItem: (k: string) => dados.get(k) ?? null,
    removeItem: (k: string) => void dados.delete(k),
    setItem: (k: string, v: string) => void dados.set(k, v),
    clear: () => dados.clear(),
    key: (i: number) => [...dados.keys()][i] ?? null,
    get length() {
      return dados.size
    },
  }
  return new Proxy(alvo, { ownKeys: () => [...dados.keys()], getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) }) as unknown as Storage
}

const agora = 1_900_000_000_000
const rascunho = (diasAtras: number) => JSON.stringify({ valor: { nome: 'Fulana' }, em: agora - diasAtras * 86_400_000 })

describe('limparRascunhos', () => {
  it('apaga só rascunhos velhos e não toca no resto', () => {
    const a = armazenamento({
      'alicercados:rascunho:membro:novo': rascunho(1),
      'alicercados:rascunho:crianca:x': rascunho(8),
      'alicercados:rascunho:quebrado': '{',
      'alicercados:tema': '"escuro"',
    })
    expect(limparRascunhos(VALIDADE_DO_RASCUNHO, agora, a)).toBe(2)
    expect(a.getItem('alicercados:rascunho:membro:novo')).not.toBeNull()
    expect(a.getItem('alicercados:rascunho:crianca:x')).toBeNull()
    expect(a.getItem('alicercados:tema')).toBe('"escuro"')
  })
  it('com idade 0 apaga todos os rascunhos', () => {
    const a = armazenamento({ 'alicercados:rascunho:a': rascunho(0), 'alicercados:visitas': '[]' })
    expect(limparRascunhos(0, agora, a)).toBe(1)
    expect(a.getItem('alicercados:visitas')).toBe('[]')
  })
})
