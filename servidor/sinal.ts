/*
  O que o telão mostra, quando a central, o telão e o celular estão em aparelhos diferentes.
  O sinal vem do navegador, então é remontado campo a campo: só passa o que o telão sabe desenhar.
*/

type Bruto = Record<string, unknown>
const objeto = (v: unknown): v is Bruto => !!v && typeof v === 'object' && !Array.isArray(v)
const texto = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : undefined)

function slide(v: unknown) {
  if (!objeto(v) || !Array.isArray(v.linhas)) return null
  const linhas = v.linhas.filter((l): l is string => typeof l === 'string').slice(0, 12).map((l) => l.slice(0, 400))
  if (!linhas.length) return null
  return { linhas, ...(texto(v.rodape, 200) && { rodape: texto(v.rodape, 200) }), ...(v.serifa === true && { serifa: true }) }
}

function tela(v: unknown) {
  if (!objeto(v)) return null
  if (v.tipo === 'logo') return { tipo: 'logo' as const }
  if (v.tipo === 'contagem' && typeof v.ate === 'number' && Number.isFinite(v.ate)) return { tipo: 'contagem' as const, ate: v.ate, texto: texto(v.texto, 80) ?? '' }
  return null
}

function posicao(v: unknown) {
  if (!objeto(v) || typeof v.item !== 'string' || typeof v.indice !== 'number' || !Number.isInteger(v.indice) || v.indice < 0) return null
  return { item: v.item.slice(0, 80), indice: Math.min(v.indice, 999) }
}

export const SINAL_VAZIO = { slide: null, escuro: false, tela: null, seguinte: null, posicao: null, id: null }

export function limparSinal(v: unknown) {
  if (!objeto(v)) return null
  // `id` deixa quem enviou reconhecer o próprio sinal quando ele volta pelo servidor
  return { slide: slide(v.slide), escuro: v.escuro === true, tela: tela(v.tela), seguinte: slide(v.seguinte), posicao: posicao(v.posicao), id: texto(v.id, 40) ?? null }
}
