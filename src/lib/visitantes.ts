import { chaveDoDia, diasEntre, somarDias } from './datas'

/*
  Acompanhamento de quem visita a igreja, da primeira visita até se tornar membro.
  Cada etapa tem uma próxima ação; o painel avisa quem está parado há tempo demais
  e quem tem um contato marcado para hoje ou atrasado.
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

export const INTERESSES = ['Pequeno grupo', 'Batismo', 'Ministério infantil', 'Jovens', 'Estudo bíblico', 'Aconselhamento', 'Servir num ministério'] as const

export const ESTADOS_CIVIS = ['Solteiro(a)', 'Casado(a)', 'União estável', 'Divorciado(a)', 'Viúvo(a)'] as const

export const PARENTESCOS = ['Cônjuge', 'Filho(a)', 'Pai ou mãe', 'Irmão(ã)', 'Amigo(a)', 'Outro'] as const

export const TIPOS_DE_CONTATO = [
  { id: 'ligacao', nome: 'Ligação' },
  { id: 'mensagem', nome: 'Mensagem' },
  { id: 'visita', nome: 'Visita em casa' },
  { id: 'conversa', nome: 'Conversa na igreja' },
  { id: 'nota', nome: 'Anotação' },
] as const

export type TipoDeContato = (typeof TIPOS_DE_CONTATO)[number]['id']

export type Acompanhante = { nome: string; parentesco: string; idade?: string }

export type Nota = { em: string; texto: string; tipo?: TipoDeContato; autor?: string }

export type Visitante = {
  id: string
  nome: string
  telefone: string
  email?: string
  /** AAAA-MM-DD */
  nascimento?: string
  estadoCivil?: string
  bairro?: string
  /** AAAA-MM-DD */
  primeiraVisita: string
  comoConheceu: string
  /** quem convidou ou veio junto */
  convidadoPor?: string
  observacoes?: string
  pedidoDeOracao?: string
  acompanhantes?: Acompanhante[]
  interesses?: string[]
  melhorHorario?: string
  /** aceitou receber ligação e mensagem da igreja */
  aceitaContato?: boolean
  /** dias (AAAA-MM-DD) em que esteve no culto, contando a primeira visita */
  presencas?: string[]
  /** próximo contato combinado */
  proximoContato?: { dia: string; texto: string }
  etapa: EtapaId
  /** id de quem da igreja acompanha */
  responsavel?: string
  /** id no cadastro de membros, quando já existe */
  membro?: string
  historico: { em: string; etapa: EtapaId }[]
  notas: Nota[]
  /** acompanhamento encerrado sem chegar a membro */
  encerrado?: { em: string; motivo: string }
}

export const indiceDe = (etapa: EtapaId) => ETAPAS.findIndex((e) => e.id === etapa)
export const proximaEtapa = (etapa: EtapaId) => ETAPAS[indiceDe(etapa) + 1]?.id as EtapaId | undefined
export const nomeDaEtapa = (etapa: EtapaId) => ETAPAS[indiceDe(etapa)].nome
export const nomeDoContato = (tipo: TipoDeContato = 'nota') => TIPOS_DE_CONTATO.find((t) => t.id === tipo)!.nome

const dataDe = (iso: string) => new Date(iso.length === 10 ? `${iso}T12:00` : iso)

/** dias desde a última mudança de etapa */
export function diasParado(v: Visitante, hoje = new Date()) {
  const ultima = v.historico.at(-1)?.em ?? v.primeiraVisita
  return diasEntre(dataDe(ultima), hoje)
}

/** Todos os dias em que a pessoa veio, sem repetição e em ordem. */
export function presencasDe(v: Visitante) {
  return [...new Set([v.primeiraVisita, ...(v.presencas ?? [])])].sort()
}

/** Última vez que alguém da igreja falou com a pessoa ou mexeu no acompanhamento. */
export function ultimaAtividade(v: Visitante) {
  return [...v.historico.map((h) => h.em), ...v.notas.map((n) => n.em), `${presencasDe(v).at(-1)}T12:00:00.000Z`].sort().at(-1)!
}

/** Situação do contato marcado: atrasado, hoje ou adiante. */
export function situacaoDoContato(v: Visitante, hoje = new Date()) {
  if (!v.proximoContato) return null
  const dias = diasEntre(hoje, dataDe(v.proximoContato.dia))
  return { dias, atrasado: dias < 0, hoje: dias === 0 }
}

/** Motivo para a liderança olhar este visitante agora, ou null. */
export function alerta(v: Visitante, hoje = new Date()): string | null {
  if (v.encerrado || v.etapa === 'membro') return null
  const marcado = situacaoDoContato(v, hoje)
  if (marcado?.atrasado) return `Contato atrasado há ${-marcado.dias} ${marcado.dias === -1 ? 'dia' : 'dias'}`
  const dias = diasParado(v, hoje)
  if (v.etapa === 'visitou' && dias >= 3) return `Sem contato há ${dias} dias`
  if (v.etapa === 'contato' && dias >= 14) return `Não voltou em ${dias} dias`
  if (!v.responsavel) return 'Sem ninguém acompanhando'
  return null
}

/** Números do topo da lista. */
export function resumo(lista: Visitante[], hoje = new Date()) {
  const inicioDoAno = `${hoje.getFullYear()}-01-01`
  const ultimos30 = lista.filter((v) => diasEntre(dataDe(v.primeiraVisita), hoje) <= 30)
  return {
    novos30: ultimos30.length,
    voltaram30: ultimos30.filter((v) => presencasDe(v).length > 1 || indiceDe(v.etapa) >= indiceDe('voltou')).length,
    membrosNoAno: lista.filter((v) => v.historico.some((h) => h.etapa === 'membro' && h.em.slice(0, 10) >= inicioDoAno)).length,
    contatosHoje: lista.filter((v) => !v.encerrado && situacaoDoContato(v, hoje)?.hoje).length,
  }
}

/** Planilha separada por ponto e vírgula, que o Excel em português abre direto. */
export function planilhaDeVisitantes(lista: Visitante[], nomeDe: (id: string) => string | undefined) {
  const celula = (s: string) => (/[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s)
  const br = (dia?: string) => (dia ? dia.split('-').reverse().join('/') : '')
  const cabecalho = ['Nome', 'Telefone', 'E-mail', 'Bairro', 'Primeira visita', 'Vezes que veio', 'Como conheceu', 'Convidado por', 'Etapa', 'Quem acompanha', 'Próximo contato', 'Interesses', 'Aceita contato', 'Situação']
  const linhas = lista.map((v) => [
    v.nome,
    v.telefone,
    v.email ?? '',
    v.bairro ?? '',
    br(v.primeiraVisita),
    String(presencasDe(v).length),
    v.comoConheceu,
    v.convidadoPor ?? '',
    nomeDaEtapa(v.etapa),
    (v.responsavel && nomeDe(v.responsavel)) || '',
    v.proximoContato ? `${br(v.proximoContato.dia)} ${v.proximoContato.texto}` : '',
    (v.interesses ?? []).join(', '),
    v.aceitaContato ? 'Sim' : 'Não',
    v.encerrado ? `Encerrado: ${v.encerrado.motivo}` : 'Em acompanhamento',
  ])
  return '﻿' + [cabecalho, ...linhas].map((l) => l.map(celula).join(';')).join('\r\n')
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
    aceitaContato: true,
    ...extra,
  })
  return [
    v('v1', 'Renata Lopes', '(00) 90000-4417', 4, 'Redes sociais', [['visitou', 4]], {
      observacoes: 'Veio sozinha ao culto de domingo à noite. Mora no Setor Sul.',
      bairro: 'Setor Sul',
      estadoCivil: 'Solteiro(a)',
      interesses: ['Pequeno grupo', 'Jovens'],
      melhorHorario: 'Depois das 18h',
    }),
    v('v2', 'Wesley Prado', '(00) 90000-5290', 1, 'Convite de alguém', [['visitou', 1]], {
      convidadoPor: 'Lucas Antunes',
      responsavel: '8',
      bairro: 'Centro',
      email: 'wesley.prado@exemplo.com',
      interesses: ['Estudo bíblico'],
      proximoContato: { dia: dia(-1, hoje), texto: 'Ligar para convidar para o culto de domingo' },
    }),
    v('v3', 'Joana e Elias Batista', '(00) 90000-3381', 9, 'Passou em frente', [['visitou', 9], ['contato', 7]], {
      responsavel: '9',
      bairro: 'Vila Nova',
      estadoCivil: 'Casado(a)',
      observacoes: 'Casal com dois filhos pequenos. Procuram uma igreja perto de casa, na Vila Nova.',
      acompanhantes: [
        { nome: 'Elias Batista', parentesco: 'Cônjuge' },
        { nome: 'Sofia Batista', parentesco: 'Filho(a)', idade: '6 anos' },
        { nome: 'Davi Batista', parentesco: 'Filho(a)', idade: '3 anos' },
      ],
      interesses: ['Ministério infantil', 'Pequeno grupo'],
      melhorHorario: 'Sábado de manhã',
      proximoContato: { dia: dia(0, hoje), texto: 'Mandar o endereço do grupo da Vila Nova' },
      notas: [{ em: em(7, hoje), texto: 'Liguei na terça. Gostaram da sala das crianças e pensam em voltar no domingo.', tipo: 'ligacao', autor: '9' }],
    }),
    v('v4', 'Rodrigo Sales', '(00) 90000-6624', 20, 'Pesquisa na internet', [['visitou', 20], ['contato', 17]], {
      responsavel: '7',
      bairro: 'Jardim Primavera',
      proximoContato: { dia: dia(2, hoje), texto: 'Perguntar se já voltou de viagem' },
      notas: [{ em: em(17, hoje), texto: 'Mandei mensagem; respondeu que estava viajando a trabalho.', tipo: 'mensagem', autor: '7' }],
    }),
    v('v5', 'Davi Nóbrega', '(00) 90000-1999', 30, 'Evento da igreja', [['visitou', 30], ['contato', 28], ['voltou', 21]], {
      responsavel: '8',
      membro: '27',
      convidadoPor: 'Caio Brandão',
      bairro: 'Centro',
      interesses: ['Jovens', 'Pequeno grupo', 'Servir num ministério'],
      presencas: [dia(21, hoje), dia(14, hoje), dia(7, hoje)],
      notas: [
        { em: em(28, hoje), texto: 'Conversamos depois do culto. Trabalha perto da igreja e gosta de música.', tipo: 'conversa', autor: '8' },
        { em: em(21, hoje), texto: 'Veio ao encontro de jovens com o Caio. Quer conhecer um grupo perto do trabalho.', tipo: 'conversa', autor: '8' },
      ],
    }),
    v('v6', 'Isabela Fontes', '(00) 90000-2036', 45, 'Convite de alguém', [['visitou', 45], ['contato', 43], ['voltou', 38], ['grupo', 30]], {
      responsavel: '3',
      membro: '28',
      convidadoPor: 'Marina Azevedo',
      bairro: 'Jardim Primavera',
      interesses: ['Batismo'],
      presencas: [dia(38, hoje), dia(31, hoje), dia(24, hoje), dia(17, hoje), dia(10, hoje), dia(3, hoje)],
      notas: [{ em: em(43, hoje), texto: 'Visitei com a Marina. Pediu oração pela mãe, que está internada.', tipo: 'visita', autor: '3' }],
      pedidoDeOracao: 'Pela saúde da mãe.',
    }),
    v('v7', 'Kátia Moreira', '(00) 90000-7752', 80, 'Convite de alguém', [['visitou', 80], ['contato', 78], ['voltou', 72], ['grupo', 60], ['classe', 12]], {
      responsavel: '2',
      convidadoPor: 'Helena Prates',
      estadoCivil: 'Viúvo(a)',
      interesses: ['Batismo', 'Servir num ministério'],
      presencas: [dia(72, hoje), dia(65, hoje), dia(58, hoje), dia(44, hoje), dia(30, hoje), dia(16, hoje), dia(9, hoje), dia(2, hoje)],
    }),
    v('v8', 'Bruno Tavares', '(00) 90000-8813', 35, 'Passou em frente', [['visitou', 35], ['contato', 33]], {
      encerrado: { em: em(10, hoje), motivo: 'Mudou de cidade.' },
      responsavel: '9',
      notas: [{ em: em(33, hoje), texto: 'Contou que vai se mudar para o interior no mês que vem.', tipo: 'ligacao', autor: '9' }],
    }),
  ]
}
