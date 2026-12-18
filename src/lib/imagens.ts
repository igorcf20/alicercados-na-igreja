import { useEffect, useState } from 'react'
import { fotos, type ChaveFoto } from '../data/igreja'
import { emServidor } from './servidor'

/*
  Imagens enviadas na demonstração ficam no IndexedDB do navegador, já reduzidas.
  Uma referência de imagem é uma chave da biblioteca ("culto") ou "idb:<id>" para um envio.
  Com um servidor, só este arquivo muda: guardar passa a enviar e a referência vira um endereço.
*/
const BANCO = 'alicercados'
const LOJA = 'imagens'
const LADO_MAXIMO = 1600
const enderecos = new Map<string, string>()

function abrir(): Promise<IDBDatabase> {
  return new Promise((ok, falha) => {
    const pedido = indexedDB.open(BANCO, 1)
    pedido.onupgradeneeded = () => pedido.result.createObjectStore(LOJA)
    pedido.onsuccess = () => ok(pedido.result)
    pedido.onerror = () => falha(pedido.error)
  })
}

function operar<T>(modo: IDBTransactionMode, acao: (loja: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return abrir().then(
    (banco) =>
      new Promise<T>((ok, falha) => {
        const pedido = acao(banco.transaction(LOJA, modo).objectStore(LOJA))
        pedido.onsuccess = () => ok(pedido.result)
        pedido.onerror = () => falha(pedido.error)
      }),
  )
}

export const TIPOS_ACEITOS = ['image/jpeg', 'image/png', 'image/webp']

/** Reduz a foto para caber em 1600 px, grava e devolve a referência. Recusa o que não for imagem. */
export async function guardarImagem(arquivo: File, transparente = false, privada = false): Promise<string> {
  if (!TIPOS_ACEITOS.includes(arquivo.type)) throw new Error('Envie uma foto em JPG, PNG ou WebP.')
  if (arquivo.size > 20 * 1024 * 1024) throw new Error('A foto passa de 20 MB. Escolha uma menor.')
  const bitmap = await createImageBitmap(arquivo).catch(() => {
    throw new Error('Não foi possível ler essa foto.')
  })
  const escala = Math.min(1, (transparente ? 512 : LADO_MAXIMO) / Math.max(bitmap.width, bitmap.height))
  const tela = document.createElement('canvas')
  tela.width = Math.round(bitmap.width * escala)
  tela.height = Math.round(bitmap.height * escala)
  const desenho = tela.getContext('2d')!
  // JPG não tem transparência: sem um fundo branco ela sairia preta
  if (!transparente) {
    desenho.fillStyle = '#fff'
    desenho.fillRect(0, 0, tela.width, tela.height)
  }
  desenho.drawImage(bitmap, 0, 0, tela.width, tela.height)
  bitmap.close()
  const tipo = transparente ? 'image/png' : 'image/jpeg'
  const reduzida = await new Promise<Blob | null>((ok) => tela.toBlob(ok, tipo, 0.82))
  if (!reduzida) throw new Error('Não foi possível preparar essa foto.')
  if (emServidor) {
    const r = await fetch(privada ? '/api/imagens?privada=1' : '/api/imagens', { method: 'POST', headers: { 'content-type': tipo }, body: reduzida })
    const dados = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error(dados.erro ?? 'Não foi possível enviar a foto.')
    return `srv:${dados.id}`
  }
  const id = crypto.randomUUID()
  await operar('readwrite', (loja) => loja.put(reduzida, id))
  enderecos.set(`idb:${id}`, URL.createObjectURL(reduzida))
  return `idb:${id}`
}

export function limparImagens() {
  enderecos.forEach((endereco) => URL.revokeObjectURL(endereco))
  enderecos.clear()
  try {
    indexedDB.deleteDatabase(BANCO)
  } catch {
    // nada a limpar
  }
}

export const ehDaBiblioteca = (ref: string): ref is ChaveFoto => ref in fotos

/** Endereço e descrição de uma referência de imagem. `src` fica vazio enquanto um envio é lido. */
export function useImagem(ref: string | undefined) {
  const [, redesenhar] = useState(0)
  const enviada = !!ref && ref.startsWith('idb:')
  useEffect(() => {
    if (!enviada || enderecos.has(ref!)) return
    let vivo = true
    operar<Blob | undefined>('readonly', (loja) => loja.get(ref!.slice(4)))
      .then((blob) => {
        enderecos.set(ref!, blob ? URL.createObjectURL(blob) : '')
        if (vivo) redesenhar((n) => n + 1)
      })
      .catch(() => {
        enderecos.set(ref!, '')
        if (vivo) redesenhar((n) => n + 1)
      })
    return () => {
      vivo = false
    }
  }, [ref, enviada])
  if (!ref) return { src: '', alt: '', faltando: true }
  if (ehDaBiblioteca(ref)) return { ...fotos[ref], faltando: false }
  if (ref.startsWith('srv:')) return { src: `/api/imagens/${ref.slice(4)}`, alt: '', faltando: false }
  const src = enderecos.get(ref)
  return { src: src ?? '', alt: '', faltando: src === '' }
}
