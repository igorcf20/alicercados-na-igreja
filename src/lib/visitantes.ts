import { chaveDoDia, diasEntre, somarDias } from './datas'

/*
  Acompanhamento de quem visita a igreja, da primeira visita até se tornar membro.
  Cada etapa tem uma próxima ação; o painel avisa quem está parado há tempo demais.
*/

export const ETAPAS = [
  { id: 'visitou', nome: 'Primeira visita', acao: 'Registrar contato' },
  { id: 'contato', nome: 'Contato feito', acao: 'Voltou à igreja' },
  { id: 'voltou', nome: 'Voltou', acao: 'Pôr num grupo' },
  { id: 'grupo', nome: 'Num pequeno grupo', acao: 'Inscrever na classe' },
  { id: 'classe', nome: 'Classe de novos membros', acao: 'Receber como membro' },
  { id: 'membro', nome: 'Membro', acao: '' },
] as const

export type EtapaId = (typeof ETAPAS)[number]['id']

export const COMO_CONHECEU = ['Convite de alguém', 'Redes sociais', 'Passou em frente', 'Pesquisa na internet', 'Site da igreja', 'Evento da igreja', 'Outro'] as const

export type Visitante = {
  id: string
  nome: string
  telefone: string
  /** AAAA-MM-DD */
  primeiraVisita: string
  comoConheceu: string
  /** quem convidou ou veio junto */
  convidadoPor?: string
  observacoes?: string
  etapa: EtapaId
  /** id de quem da igreja acompanha */
  responsavel?: string
  /** id no cadastro de membros, quando já existe */
  membro?: string
  historico: { em: string; etapa: EtapaId }[]
  notas: { em: string; texto: string }[]
  /** acompanhamento encerrado sem chegar a membro */
  encerrado?: { em: string; motivo: string }
}

export const indiceDe = (etapa: EtapaId) => ETAPAS.findIndex((e) => e.id === etapa)
export const proximaEtapa = (etapa: EtapaId) => ETAPAS[indiceDe(etapa) + 1]?.id as EtapaId | undefined
export const nomeDaEtapa = (etapa: EtapaId) => ETAPAS[indiceDe(etapa)].nome

/** dias desde a última mudança de etapa */
export function diasParado(v: Visitante, hoje = new Date()) {
  const ultima = v.historico.at(-1)?.em ?? v.primeiraVisita
  return diasEntre(new Date(ultima.length === 10 ? `${ultima}T12:00` : ultima), hoje)
}

/** Motivo para a liderança olhar este visitante agora, ou null. */
export function alerta(v: Visitante, hoje = new Date()): string | null {
  if (v.encerrado || v.etapa === 'membro') return null
  const dias = diasParado(v, hoje)
  if (v.etapa === 'visitou' && dias >= 3) return `Sem contato há ${dias} dias`
  if (v.etapa === 'contato' && dias >= 14) return `Não voltou em ${dias} dias`
  if (!v.responsavel) return 'Sem ninguém acompanhando'
  return null
}

const dia = (n: number, hoje: Date) => chaveDoDia(somarDias(hoje, -n))
const em = (n: number, hoje: Date) => `${dia(n, hoje)}T12:00:00.000Z`

export function visitantesIniciais(hoje = new Date()): Visitante[] {
  const v = (
    id: string,
    nome: string,
    telefone: string,
    visitaHa: number,
    comoConheceu: string,
    passos: [EtapaId, number][],
    extra: Partial<Visitante> = {},
  ): Visitante => ({
    id,
    nome,
    telefone,
    primeiraVisita: dia(visitaHa, hoje),
    comoConheceu,
    etapa: passos.at(-1)![0],
    historico: passos.map(([etapa, ha]) => ({ etapa, em: em(ha, hoje) })),
    notas: [],
    ...extra,
  })
  return [
    v('v1', 'Renata Lopes', '(00) 90000-4417', 4, 'Redes sociais', [['visitou', 4]], { observacoes: 'Veio sozinha ao culto de domingo à noite. Mora no Setor Sul.' }),
    v('v2', 'Wesley Prado', '(00) 90000-5290', 1, 'Convite de alguém', [['visitou', 1]], { convidadoPor: 'Lucas Antunes', responsavel: '8' }),
    v('v3', 'Joana e Elias Batista', '(00) 90000-3381', 9, 'Passou em frente', [['visitou', 9], ['contato', 7]], {
      responsavel: '9',
      observacoes: 'Casal com dois filhos pequenos. Procuram uma igreja perto de casa, na Vila Nova.',
      notas: [{ em: em(7, hoje), texto: 'Liguei na terça. Gostaram da sala das crianças e pensam em voltar no domingo.' }],
    }),
    v('v4', 'Rodrigo Sales', '(00) 90000-6624', 20, 'Pesquisa na internet', [['visitou', 20], ['contato', 17]], {
      responsavel: '7',
      notas: [{ em: em(17, hoje), texto: 'Mandei mensagem; respondeu que estava viajando a trabalho.' }],
    }),
    v('v5', 'Davi Nóbrega', '(00) 90000-1999', 30, 'Evento da igreja', [['visitou', 30], ['contato', 28], ['voltou', 21]], {
      responsavel: '8',
      membro: '27',
      convidadoPor: 'Caio Brandão',
      notas: [{ em: em(21, hoje), texto: 'Veio ao encontro de jovens com o Caio. Quer conhecer um grupo perto do trabalho.' }],
    }),
    v('v6', 'Isabela Fontes', '(00) 90000-2036', 45, 'Convite de alguém', [['visitou', 45], ['contato', 43], ['voltou', 38], ['grupo', 30]], {
      responsavel: '3',
      membro: '28',
      convidadoPor: 'Marina Azevedo',
    }),
    v('v7', 'Kátia Moreira', '(00) 90000-7752', 80, 'Convite de alguém', [['visitou', 80], ['contato', 78], ['voltou', 72], ['grupo', 60], ['classe', 12]], {
      responsavel: '2',
      convidadoPor: 'Helena Prates',
    }),
    v('v8', 'Bruno Tavares', '(00) 90000-8813', 35, 'Passou em frente', [['visitou', 35], ['contato', 33]], {
      encerrado: { em: em(10, hoje), motivo: 'Mudou de cidade.' },
      responsavel: '9',
    }),
  ]
}
