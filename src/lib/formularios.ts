import { somarDias } from './datas'

/*
  Formulários que a própria igreja monta no painel: pedido de visita, inscrição em curso,
  lista de voluntários. Cada um aparece no site público ou só no portal do membro.
*/

export type TipoDeCampo = 'texto' | 'paragrafo' | 'escolha' | 'varias' | 'data' | 'telefone' | 'email' | 'numero'

export const TIPOS: { valor: TipoDeCampo; rotulo: string }[] = [
  { valor: 'texto', rotulo: 'Resposta curta' },
  { valor: 'paragrafo', rotulo: 'Resposta longa' },
  { valor: 'escolha', rotulo: 'Uma opção da lista' },
  { valor: 'varias', rotulo: 'Várias opções da lista' },
  { valor: 'data', rotulo: 'Data' },
  { valor: 'telefone', rotulo: 'Telefone' },
  { valor: 'email', rotulo: 'E-mail' },
  { valor: 'numero', rotulo: 'Número' },
]

export const temOpcoes = (tipo: TipoDeCampo) => tipo === 'escolha' || tipo === 'varias'

export type CampoDoFormulario = {
  id: string
  rotulo: string
  tipo: TipoDeCampo
  obrigatorio: boolean
  opcoes?: string[]
  ajuda?: string
}

export type Formulario = {
  id: string
  titulo: string
  descricao: string
  capa?: string
  /** site: qualquer visitante responde; membros: só pelo portal, já identificado */
  onde: 'site' | 'membros'
  ativo: boolean
  /** último dia para responder, no formato AAAA-MM-DD */
  encerraEm?: string
  campos: CampoDoFormulario[]
}

export type Valor = string | string[]

export type RespostaDeFormulario = {
  id: string
  formulario: string
  /** data e hora em ISO */
  em: string
  /** membro que respondeu pelo portal */
  membro?: string
  valores: Record<string, Valor>
}

const dia = (deslocamento: number) => {
  const d = somarDias(new Date(), deslocamento)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const quando = (diasAtras: number, hora: number) => {
  const d = somarDias(new Date(), -diasAtras)
  d.setHours(hora, 12, 0, 0)
  return d.toISOString()
}

export const formulariosIniciais: Formulario[] = [
  {
    id: 'visita-pastoral',
    titulo: 'Pedir uma visita',
    descricao: 'Alguém da equipe pastoral pode ir até a sua casa ou ao hospital para conversar e orar com você e sua família.',
    capa: 'recepcao',
    onde: 'site',
    ativo: true,
    campos: [
      { id: 'nome', rotulo: 'Seu nome', tipo: 'texto', obrigatorio: true },
      { id: 'telefone', rotulo: 'Telefone com DDD', tipo: 'telefone', obrigatorio: true, ajuda: 'Ligamos antes para combinar o horário.' },
      { id: 'bairro', rotulo: 'Bairro', tipo: 'texto', obrigatorio: false },
      { id: 'motivo', rotulo: 'O que está acontecendo', tipo: 'escolha', obrigatorio: true, opcoes: ['Doença na família', 'Luto', 'Quero conversar com um pastor', 'Quero conhecer a igreja', 'Outro motivo'] },
      { id: 'dias', rotulo: 'Dias que funcionam para você', tipo: 'varias', obrigatorio: false, opcoes: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'] },
      { id: 'detalhes', rotulo: 'Quer contar mais alguma coisa?', tipo: 'paragrafo', obrigatorio: false },
    ],
  },
  {
    id: 'pedido-de-oracao',
    titulo: 'Pedido de oração',
    descricao: 'A equipe de intercessão ora por cada pedido durante a semana. Se quiser conversar com alguém, deixe um telefone.',
    capa: 'devocional',
    onde: 'site',
    ativo: true,
    campos: [
      { id: 'pedido', rotulo: 'Pelo que podemos orar?', tipo: 'paragrafo', obrigatorio: true },
      { id: 'nome', rotulo: 'Seu nome', tipo: 'texto', obrigatorio: false, ajuda: 'Pode deixar em branco.' },
      { id: 'telefone', rotulo: 'Telefone, se quiser que alguém ligue', tipo: 'telefone', obrigatorio: false },
    ],
  },
  {
    id: 'novos-membros',
    titulo: 'Classe de novos membros',
    descricao: 'Quatro encontros para conhecer a história da igreja, o que cremos e como servir. Quem concluir pode se batizar em janeiro.',
    capa: 'devocional',
    onde: 'membros',
    ativo: true,
    encerraEm: dia(12),
    campos: [
      { id: 'nascimento', rotulo: 'Data de nascimento', tipo: 'data', obrigatorio: true },
      { id: 'batizado', rotulo: 'Você já foi batizado nas águas?', tipo: 'escolha', obrigatorio: true, opcoes: ['Sim', 'Não', 'Fui batizado em outra igreja'] },
      { id: 'turma', rotulo: 'Turma', tipo: 'escolha', obrigatorio: true, opcoes: ['Sábado, 9h', 'Domingo, 8h30'] },
      { id: 'observacoes', rotulo: 'Alguma observação para os professores?', tipo: 'paragrafo', obrigatorio: false },
    ],
  },
  {
    id: 'voluntarios-natal',
    titulo: 'Voluntários para o Natal',
    descricao: 'O culto de Natal recebe muitas famílias visitantes. Diga onde pode ajudar e a coordenação monta as equipes.',
    capa: 'acao',
    onde: 'membros',
    ativo: true,
    encerraEm: dia(5),
    campos: [
      { id: 'areas', rotulo: 'Onde você quer servir', tipo: 'varias', obrigatorio: true, opcoes: ['Recepção', 'Estacionamento', 'Sala das crianças', 'Cozinha', 'Decoração', 'Louvor'] },
      { id: 'quando', rotulo: 'Disponibilidade', tipo: 'escolha', obrigatorio: true, opcoes: ['Só no dia 24', 'Só no dia 25', 'Nos dois dias'] },
      { id: 'pessoas', rotulo: 'Quantas pessoas da sua casa vêm servir', tipo: 'numero', obrigatorio: false, ajuda: 'Conte você também.' },
    ],
  },
]

export const respostasIniciais: RespostaDeFormulario[] = [
  { id: 'r1', formulario: 'visita-pastoral', em: quando(6, 21), valores: { nome: 'Marta Siqueira', telefone: '(00) 98812-4410', bairro: 'Setor Sul', motivo: 'Doença na família', dias: ['Terça', 'Quinta'], detalhes: 'Meu pai saiu do hospital e está em casa, gostaria de uma oração com a família.' } },
  { id: 'r2', formulario: 'visita-pastoral', em: quando(3, 10), valores: { nome: 'Joel Andrade', telefone: '(00) 99641-2087', bairro: 'Vila Nova', motivo: 'Quero conhecer a igreja', dias: ['Sábado'], detalhes: '' } },
  { id: 'r3', formulario: 'visita-pastoral', em: quando(1, 19), valores: { nome: 'Célia Prado', telefone: '(00) 98120-7731', bairro: 'Centro', motivo: 'Luto', dias: ['Segunda', 'Quarta', 'Sexta'], detalhes: 'Perdi minha irmã no mês passado.' } },
  { id: 'r4', formulario: 'novos-membros', em: quando(9, 20), membro: '21', valores: { nascimento: '1996-04-11', batizado: 'Não', turma: 'Domingo, 8h30', observacoes: '' } },
  { id: 'r5', formulario: 'novos-membros', em: quando(7, 13), membro: '24', valores: { nascimento: '2001-08-19', batizado: 'Fui batizado em outra igreja', turma: 'Sábado, 9h', observacoes: 'Vou trazer minha certidão de batismo.' } },
  { id: 'r6', formulario: 'novos-membros', em: quando(2, 18), membro: '17', valores: { nascimento: '1999-05-31', batizado: 'Não', turma: 'Domingo, 8h30', observacoes: '' } },
  { id: 'r7', formulario: 'voluntarios-natal', em: quando(4, 22), membro: '9', valores: { areas: ['Recepção', 'Estacionamento'], quando: 'Nos dois dias', pessoas: '2' } },
  { id: 'r8', formulario: 'voluntarios-natal', em: quando(4, 8), membro: '18', valores: { areas: ['Sala das crianças', 'Cozinha'], quando: 'Só no dia 24', pessoas: '1' } },
  { id: 'r9', formulario: 'voluntarios-natal', em: quando(3, 21), membro: '22', valores: { areas: ['Recepção', 'Decoração'], quando: 'Nos dois dias', pessoas: '3' } },
  { id: 'r10', formulario: 'voluntarios-natal', em: quando(2, 12), membro: '13', valores: { areas: ['Louvor'], quando: 'Só no dia 25', pessoas: '1' } },
  { id: 'r11', formulario: 'voluntarios-natal', em: quando(0, 9), membro: '14', valores: { areas: ['Recepção'], quando: 'Só no dia 24', pessoas: '1' } },
]

/** Situação do formulário hoje: aberto, pausado pela igreja ou com prazo vencido. */
export function situacaoDe(f: Formulario, hoje = new Date()): 'aberto' | 'pausado' | 'encerrado' {
  if (!f.ativo) return 'pausado'
  if (f.encerraEm) {
    const fim = new Date(`${f.encerraEm}T23:59:59`)
    if (fim < hoje) return 'encerrado'
  }
  return 'aberto'
}

const vazio = (v: Valor | undefined) => (Array.isArray(v) ? v.length === 0 : !v?.trim())

/** Confere as respostas e devolve uma mensagem por campo com problema. */
export function validarResposta(campos: CampoDoFormulario[], valores: Record<string, Valor>) {
  const erros: Record<string, string> = {}
  for (const c of campos) {
    const v = valores[c.id]
    if (vazio(v)) {
      if (c.obrigatorio) erros[c.id] = c.tipo === 'varias' ? 'Marque pelo menos uma opção.' : c.tipo === 'escolha' ? 'Escolha uma opção.' : 'Preencha este campo.'
      continue
    }
    const texto = Array.isArray(v) ? '' : (v ?? '').trim()
    if (c.tipo === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto)) erros[c.id] = 'Confira o e-mail: falta o @ ou o final do endereço.'
    if (c.tipo === 'telefone' && texto.replace(/\D/g, '').length < 10) erros[c.id] = 'Escreva o telefone com DDD, como (11) 98765-4321.'
    if (c.tipo === 'numero' && !/^\d+([.,]\d+)?$/.test(texto)) erros[c.id] = 'Use só números.'
    if (c.tipo === 'data' && Number.isNaN(new Date(`${texto}T12:00`).getTime())) erros[c.id] = 'Informe uma data válida.'
    if ((c.tipo === 'escolha' || c.tipo === 'varias') && c.opcoes) {
      const escolhidos = Array.isArray(v) ? v : [texto]
      if (escolhidos.some((e) => !c.opcoes!.includes(e))) erros[c.id] = 'Escolha entre as opções da lista.'
    }
  }
  return erros
}

/** Para as perguntas de escolha: quantas vezes cada opção foi marcada, na ordem da lista. */
export function contarOpcoes(campo: CampoDoFormulario, respostas: RespostaDeFormulario[]) {
  return (campo.opcoes ?? []).map((opcao) => ({
    opcao,
    vezes: respostas.filter((r) => {
      const v = r.valores[campo.id]
      return Array.isArray(v) ? v.includes(opcao) : v === opcao
    }).length,
  }))
}

export const mostrarValor = (campo: CampoDoFormulario, v: Valor | undefined) => {
  if (vazio(v)) return ''
  if (Array.isArray(v)) return v.join(', ')
  if (campo.tipo === 'data') {
    const [a, m, d] = v!.split('-')
    return `${d}/${m}/${a}`
  }
  return v!.trim()
}

/** Planilha separada por ponto e vírgula, que o Excel em português abre direto. */
export function paraPlanilha(f: Formulario, respostas: RespostaDeFormulario[], nomeDe: (id: string) => string | undefined) {
  const celula = (s: string) => (/[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s)
  const cabecalho = ['Recebida em', ...(f.onde === 'membros' ? ['Membro'] : []), ...f.campos.map((c) => c.rotulo)]
  const linhas = respostas.map((r) => {
    const em = new Date(r.em)
    const data = `${em.toLocaleDateString('pt-BR')} ${em.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
    return [data, ...(f.onde === 'membros' ? [(r.membro && nomeDe(r.membro)) || ''] : []), ...f.campos.map((c) => mostrarValor(c, r.valores[c.id]))]
  })
  return '﻿' + [cabecalho, ...linhas].map((l) => l.map(celula).join(';')).join('\r\n')
}

export function baixarArquivo(nome: string, conteudo: string, tipo = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }))
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Onde a pessoa responde: no site, sem login, ou no portal do membro. */
export const enderecoPublico = (f: Pick<Formulario, 'id' | 'onde'>) => (f.onde === 'site' ? `/igreja/formularios/${f.id}` : `/membro/formularios/${f.id}`)
