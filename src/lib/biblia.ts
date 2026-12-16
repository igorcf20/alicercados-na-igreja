import { livros, type Livro } from '../data/livros'

/** Texto bíblico: Bíblia Livre (BLIVRE), licença CC BY 3.0 BR. Um JSON por livro em /biblia. */
export type Passagem = {
  livro: Livro
  capitulo: number
  /** primeiro e último versículo (1 = primeiro); ausentes = capítulo inteiro */
  de?: number
  ate?: number
}

const cache = new Map<string, Promise<string[][]>>()

export function carregarLivro(codigo: string): Promise<string[][]> {
  if (!cache.has(codigo)) {
    const pedido = fetch(`/biblia/${codigo}.json`).then((r) => {
      if (!r.ok) throw new Error(`Não foi possível carregar o livro (${r.status})`)
      return r.json() as Promise<string[][]>
    })
    pedido.catch(() => cache.delete(codigo))
    cache.set(codigo, pedido)
  }
  return cache.get(codigo)!
}

export function semAcento(s: string) {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}

const compacto = (s: string) => semAcento(s).replace(/[\s.]/g, '')

/**
 * Entende referências como "João 3:16", "jo 3 16-18", "1 Co 13", "Salmos 23.1-3" ou "sl23".
 * Devolve null quando o livro não existe ou o capítulo está fora do intervalo.
 */
export function lerReferencia(texto: string): Passagem | null {
  const m = texto.trim().match(/^(\d?\s*[^\d:.,-]+?)\.?\s*(\d+)(?:\s*[:.,\s]\s*(\d+)(?:\s*-\s*(\d+))?)?$/)
  if (!m) return null
  const [, nomeBruto, capBruto, deBruto, ateBruto] = m
  const alvo = compacto(nomeBruto)
  if (!alvo) return null
  // "Jó" e "Jo" só se distinguem pelo acento: primeiro respeita o que foi escrito;
  // sem acento, a abreviação ganha ("jo" é João, como nas Bíblias impressas).
  const exato = nomeBruto.toLowerCase().replace(/[\s.]/g, '')
  const igual = (s: string) => s.toLowerCase().replace(/[\s.]/g, '') === exato
  const livro =
    livros.find((l) => igual(l.nome) || igual(l.abrev)) ??
    livros.find((l) => compacto(l.abrev) === alvo) ??
    livros.find((l) => compacto(l.nome) === alvo) ??
    livros.find((l) => compacto(l.nome).startsWith(alvo))
  if (!livro) return null
  const capitulo = Number(capBruto)
  if (capitulo < 1 || capitulo > livro.capitulos) return null
  const de = deBruto ? Number(deBruto) : undefined
  const ate = ateBruto ? Number(ateBruto) : de
  if (de !== undefined && (de < 1 || (ate !== undefined && ate < de))) return null
  return { livro, capitulo, de, ate }
}

export function formatarReferencia(p: Passagem) {
  const base = `${p.livro.nome} ${p.capitulo}`
  if (p.de === undefined) return base
  return p.ate && p.ate !== p.de ? `${base}:${p.de}-${p.ate}` : `${base}:${p.de}`
}

/** Versículos da passagem, já com o número de cada um. Versículos fora do capítulo são ignorados. */
export async function buscarPassagem(p: Passagem) {
  const capitulos = await carregarLivro(p.livro.codigo)
  const todos = capitulos[p.capitulo - 1] ?? []
  const de = p.de ?? 1
  const ate = Math.min(p.ate ?? (p.de ? p.de : todos.length), todos.length)
  const versiculos: { numero: number; texto: string }[] = []
  for (let n = de; n <= ate; n++) {
    if (todos[n - 1]) versiculos.push({ numero: n, texto: todos[n - 1] })
  }
  return versiculos
}
