import type { Musica } from '../data/igreja'

/*
  A letra é escrita como texto: cada parte separada por uma linha em branco.
  A primeira linha de uma parte pode dar o nome dela, entre colchetes ([Refrão]) ou
  com uma palavra conhecida e dois-pontos (Refrão:). Sem nome, a parte vira "Parte N".
*/

const NOMES = /^(verso|estrofe|refr[aã]o|coro|pr[eé]-?refr[aã]o|ponte|final|intro|introdu[cç][aã]o|tag|interl[uú]dio)\b[^:]{0,20}:$/i

export const MAX_LINHAS_POR_SLIDE = 4

export function textoParaPartes(texto: string): Musica['partes'] {
  const blocos = texto
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((b) => b.split('\n').map((l) => l.trim()).filter(Boolean))
    .filter((b) => b.length > 0)
  let semNome = 0
  return blocos
    .map((linhas) => {
      const primeira = linhas[0]
      const colchete = /^\[(.{1,40})\]$/.exec(primeira)
      if (colchete) return { nome: colchete[1].trim(), linhas: linhas.slice(1) }
      if (NOMES.test(primeira)) return { nome: primeira.slice(0, -1).trim(), linhas: linhas.slice(1) }
      return { nome: `Parte ${++semNome}`, linhas }
    })
    .filter((p) => p.linhas.length > 0)
}

export function partesParaTexto(partes: Musica['partes']) {
  return partes.map((p) => [`[${p.nome}]`, ...p.linhas].join('\n')).join('\n\n')
}

/** Partes longas viram vários slides, para a letra caber no telão com letra grande. */
export function slidesDaMusica(m: Musica, maximo = MAX_LINHAS_POR_SLIDE) {
  return m.partes.flatMap((p) => {
    const pedacos = Math.ceil(p.linhas.length / maximo)
    // divide por igual: 6 linhas viram 3 + 3, e não 4 + 2
    const tamanho = Math.ceil(p.linhas.length / pedacos)
    return Array.from({ length: pedacos }, (_, i) => ({
      rotulo: pedacos > 1 ? `${p.nome} (${i + 1} de ${pedacos})` : p.nome,
      slide: { linhas: p.linhas.slice(i * tamanho, (i + 1) * tamanho), rodape: m.titulo },
    }))
  })
}

/** busca sem acento e sem diferença de maiúsculas, no título e na letra */
export function buscarMusicas(lista: Musica[], termo: string) {
  const limpo = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
  const t = limpo(termo.trim())
  if (!t) return lista
  return lista.filter((m) => limpo(m.titulo).includes(t) || (m.autor && limpo(m.autor).includes(t)) || m.partes.some((p) => p.linhas.some((l) => limpo(l).includes(t))))
}
