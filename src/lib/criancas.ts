import { chaveDoDia, somarDias } from './datas'

/*
  Ministério infantil: cadastro das crianças, salas por idade e a entrada e saída de cada culto.
  Cada família recebe um código na entrada. A criança só é entregue a quem mostra o mesmo código.
*/

export type Sala = { id: string; nome: string; de: number; ate: number; local: string }

export const SALAS: Sala[] = [
  { id: 'bercario', nome: 'Berçário', de: 0, ate: 1, local: 'Sala 1' },
  { id: 'maternal', nome: 'Maternal', de: 2, ate: 3, local: 'Sala 3' },
  { id: 'jardim', nome: 'Jardim', de: 4, ate: 6, local: 'Sala 4' },
  { id: 'primarios', nome: 'Primários', de: 7, ate: 9, local: 'Sala 5' },
  { id: 'juniores', nome: 'Juniores', de: 10, ate: 11, local: 'Sala 6' },
]

export type Crianca = {
  id: string
  nome: string
  /** AAAA-MM-DD */
  nascimento: string
  /** ids do cadastro de membros */
  responsaveis: string[]
  /** outras pessoas que podem buscar, escritas livremente: "Sônia (avó)" */
  autorizados: string[]
  alergias?: string
  observacoes?: string
}

export type Entrada = {
  crianca: string
  sala: string
  codigo: string
  /** ISO */
  entrada: string
  /** id de quem entregou a criança */
  quem: string
  saida?: string
  /** quando a equipe chamou o responsável */
  chamado?: string
}

/** entradas guardadas por dia (AAAA-MM-DD) e, dentro do dia, por criança */
export type Entradas = Record<string, Record<string, Entrada>>

export function idade(nascimento: string, hoje = new Date()) {
  const [a, m, d] = nascimento.split('-').map(Number)
  let anos = hoje.getFullYear() - a
  if (hoje.getMonth() + 1 < m || (hoje.getMonth() + 1 === m && hoje.getDate() < d)) anos--
  return anos
}

export function rotuloDeIdade(nascimento: string, hoje = new Date()) {
  const anos = idade(nascimento, hoje)
  if (anos >= 1) return anos === 1 ? '1 ano' : `${anos} anos`
  const [a, m] = nascimento.split('-').map(Number)
  const meses = (hoje.getFullYear() - a) * 12 + hoje.getMonth() + 1 - m
  return meses <= 1 ? '1 mês' : `${meses} meses`
}

export const salaPara = (nascimento: string, hoje = new Date()) => {
  const anos = idade(nascimento, hoje)
  return SALAS.find((s) => anos >= s.de && anos <= s.ate)
}

/** Letras que não se confundem ao escrever à mão na etiqueta (sem I, O e Q). */
const LETRAS = 'ABCDEFGHJKLMNPRSTUVWXZ'

export function novoCodigo(usados: string[], sorteio = Math.random) {
  for (let i = 0; i < 500; i++) {
    const codigo = LETRAS[Math.floor(sorteio() * LETRAS.length)] + String(10 + Math.floor(sorteio() * 90))
    if (!usados.includes(codigo)) return codigo
  }
  throw new Error('Sem códigos livres para hoje')
}

export const mesmoCodigo = (entrada: Entrada, digitado: string) => entrada.codigo === digitado.replace(/\s+/g, '').toUpperCase()

export const presentes = (dia: Record<string, Entrada> = {}) => Object.values(dia).filter((e) => !e.saida)

/** Idade em anos e meses a partir de hoje, para os dados da demonstração não envelhecerem. */
const nasceu = (anos: number, meses: number, hoje = new Date()) => chaveDoDia(somarDias(new Date(hoje.getFullYear() - anos, hoje.getMonth() - meses, hoje.getDate()), -3))

export const criancasIniciais: Crianca[] = [
  { id: 'c1', nome: 'Lia Nogueira', nascimento: nasceu(4, 5), responsaveis: ['3'], autorizados: ['Sônia Nogueira (avó)'] },
  { id: 'c2', nome: 'Theo Nogueira', nascimento: nasceu(7, 2), responsaveis: ['3'], autorizados: ['Sônia Nogueira (avó)'] },
  { id: 'c3', nome: 'Bento Teles', nascimento: nasceu(2, 4), responsaveis: ['5', '6'], autorizados: [], alergias: 'Leite e derivados', observacoes: 'Está se adaptando à sala. Se chorar mais de 10 minutos, chamar a mãe.' },
  { id: 'c4', nome: 'Alice Antunes', nascimento: nasceu(9, 1), responsaveis: ['8'], autorizados: [] },
  { id: 'c5', nome: 'Miguel Antunes', nascimento: nasceu(5, 8), responsaveis: ['8'], autorizados: [] },
  { id: 'c6', nome: 'Laura Calado', nascimento: nasceu(1, 2), responsaveis: ['13'], autorizados: ['Tia Glória'] },
  { id: 'c7', nome: 'Heitor Falcão', nascimento: nasceu(10, 6), responsaveis: ['19'], autorizados: [], alergias: 'Amendoim (grave). O remédio fica no bolso da frente da mochila.' },
  { id: 'c8', nome: 'Cecília Dutra', nascimento: nasceu(6, 0), responsaveis: ['20'], autorizados: ['Avô Jorge'] },
  { id: 'c9', nome: 'Gael Leal', nascimento: nasceu(3, 3), responsaveis: ['23'], autorizados: [] },
  { id: 'c10', nome: 'Maitê Quintela', nascimento: nasceu(8, 9), responsaveis: ['22'], autorizados: [] },
  { id: 'c11', nome: 'Pedro Menezes', nascimento: nasceu(11, 4), responsaveis: ['25'], autorizados: [] },
]

/** Um culto em andamento para a demonstração: algumas famílias já deixaram as crianças. */
export function entradasIniciais(agora = new Date()): Entradas {
  const ha = (min: number) => new Date(agora.getTime() - min * 60_000).toISOString()
  const e = (crianca: string, codigo: string, quem: string, min: number, extra: Partial<Entrada> = {}): [string, Entrada] => {
    const c = criancasIniciais.find((x) => x.id === crianca)!
    return [crianca, { crianca, codigo, quem, entrada: ha(min), sala: salaPara(c.nascimento, agora)?.id ?? 'juniores', ...extra }]
  }
  return {
    [chaveDoDia(agora)]: Object.fromEntries([
      e('c1', 'K38', '3', 24),
      e('c2', 'K38', '3', 24),
      e('c3', 'B21', '5', 21, { chamado: ha(3) }),
      e('c5', 'F64', '8', 18),
      e('c7', 'R15', '19', 15),
      e('c8', 'T52', '20', 12),
    ]),
  }
}
