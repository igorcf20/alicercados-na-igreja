/** O servidor marca a página que entrega; sem a marca, o site é a demonstração. */
export const emServidor = typeof document !== 'undefined' && !!document.querySelector('meta[name="alicercados-servidor"]')

/** Chamada à API que devolve o corpo ou lança a mensagem de erro do servidor. */
export async function chamar<T = unknown>(caminho: string, metodo = 'POST', corpo: unknown = {}): Promise<T> {
  const r = await fetch(caminho, metodo === 'GET' ? undefined : { method: metodo, headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) })
  const dados = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(dados.erro ?? 'Não foi possível falar com o servidor.')
  return dados as T
}
