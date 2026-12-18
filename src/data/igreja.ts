import { comHora, proximoDiaDaSemana, somarDias } from '../lib/datas'

/*
  Dados de demonstração. A igreja, as pessoas, os valores e os eventos abaixo são fictícios
  e existem só para mostrar o sistema funcionando. As datas são calculadas a partir de hoje,
  para a demonstração nunca parecer parada no tempo.
*/

export const igreja = {
  nome: 'Igreja Alicerçados',
  nomeCurto: 'Alicerçados',
  lema: 'Uma casa firmada na Palavra',
  apresentacao: 'Uma igreja de bairro, de portas abertas. Venha como está, traga a família e fique para o café.',
  endereco: 'Rua das Acácias, 120',
  bairro: 'Jardim Primavera',
  email: 'contato@alicercados.exemplo',
  // dados da política de privacidade: a igreja preenche em Painel > Igreja
  cnpj: '',
  encarregado: '',
  // imagens trocáveis em Painel > Igreja; logotipo vazio usa o símbolo do sistema
  logo: '',
  fotoAbertura: 'recepcao',
  fotoAoVivo: 'pregacao',
  fotoVisita: 'criancas',
  fotoDevocional: 'devocional',
  cultos: [
    { dia: 'Domingo', hora: '10h', nome: 'Culto da família' },
    { dia: 'Domingo', hora: '18h30', nome: 'Culto de celebração' },
    { dia: 'Quarta', hora: '19h30', nome: 'Noite de oração' },
    { dia: 'Sábado', hora: '19h30', nome: 'Encontro de jovens' },
  ],
}

export type ChaveFoto =
  | 'culto'
  | 'pregacao'
  | 'louvor'
  | 'criancas'
  | 'jovens'
  | 'acao'
  | 'celula'
  | 'recepcao'
  | 'devocional'
  | 'batismo'

export const fotos: Record<ChaveFoto, { src: string; alt: string }> = {
  culto: { src: '/fotos/culto.jpg', alt: 'Congregação em pé durante o louvor, vista do fundo do templo' },
  pregacao: { src: '/fotos/pregacao.jpg', alt: 'Pastor pregando com a Bíblia aberta na mão' },
  louvor: { src: '/fotos/louvor.jpg', alt: 'Cantora e violonista no ensaio do ministério de louvor' },
  criancas: { src: '/fotos/criancas.jpg', alt: 'Crianças desenhando à mesa com a professora' },
  jovens: { src: '/fotos/jovens.jpg', alt: 'Jovens sentados em roda no gramado com um violão' },
  acao: { src: '/fotos/acao.jpg', alt: 'Voluntários montando cestas básicas' },
  celula: { src: '/fotos/celula.jpg', alt: 'Célula estudando a Bíblia numa sala de estar' },
  recepcao: { src: '/fotos/recepcao.jpg', alt: 'Equipe de recepção cumprimentando uma família na entrada' },
  devocional: { src: '/fotos/devocional.jpg', alt: 'Bíblia aberta sobre a mesa ao lado de uma xícara de café' },
  batismo: { src: '/fotos/batismo.jpg', alt: 'Batismo nas águas de um rio, com a família aplaudindo na margem' },
}

export type Ministerio = {
  id: string
  nome: string
  resumo: string
  lider: string
  encontro: string
  /** capa: chave da biblioteca de fotos ou referência de imagem enviada */
  foto: string
  descricao: string
  galeria: string[]
}

export const ministeriosIniciais: Ministerio[] = [
  {
    id: 'louvor',
    nome: 'Louvor',
    resumo: 'Vozes e instrumentos que conduzem a igreja na adoração de cada culto.',
    lider: 'Bianca Teles',
    encontro: 'Ensaio às quintas, 20h',
    foto: 'louvor',
    descricao: 'O ministério de louvor reúne cantores, músicos e a equipe de som. Ensaiamos toda quinta e servimos em escala, para que ninguém fique sobrecarregado. Para entrar, converse com a liderança e participe de dois ensaios como ouvinte.',
    galeria: ['louvor', 'culto', 'jovens'],
  },
  {
    id: 'criancas',
    nome: 'Crianças',
    resumo: 'Salas por idade durante os cultos, com histórias bíblicas, música e arte.',
    lider: 'Débora Lins',
    encontro: 'Domingos, nos dois cultos',
    foto: 'criancas',
    descricao: 'Cada sala tem dois professores e uma auxiliar, todos com cadastro e treinamento de proteção à criança. As turmas são divididas por idade: 2 a 4, 5 a 7 e 8 a 11 anos. Os pais recebem um resumo da lição para continuar a conversa em casa.',
    galeria: ['criancas', 'recepcao'],
  },
  {
    id: 'jovens',
    nome: 'Jovens',
    resumo: 'Sábado à noite é deles: Palavra, conversa franca e amizade que fica.',
    lider: 'Lucas Antunes',
    encontro: 'Sábados, 19h30',
    foto: 'jovens',
    descricao: 'O encontro de sábado é aberto a quem tem de 15 a 29 anos. Uma vez por mês o grupo sai do salão: acampamento, mutirão ou uma tarde no parque. Os jovens também formam pequenos grupos durante a semana.',
    galeria: ['jovens', 'louvor', 'batismo'],
  },
  {
    id: 'acao',
    nome: 'Ação social',
    resumo: 'Cestas básicas, visitas e mutirões para as famílias do bairro.',
    lider: 'Otávio Reis',
    encontro: 'Mutirão no segundo sábado do mês',
    foto: 'acao',
    descricao: 'Atendemos famílias cadastradas do bairro com cestas básicas, visitas e encaminhamento para serviços públicos. As doações de alimentos são recebidas aos domingos, na entrada do templo. A prestação de contas do fundo social é publicada todo mês.',
    galeria: ['acao', 'recepcao'],
  },
  {
    id: 'celulas',
    nome: 'Pequenos grupos',
    resumo: 'A igreja nas casas durante a semana, para ninguém caminhar sozinho.',
    lider: 'Helena Prates',
    encontro: 'Terças e quintas, nas casas',
    foto: 'celula',
    descricao: 'São grupos de 8 a 12 pessoas que se reúnem nas casas para estudar a Bíblia, orar e cuidar uns dos outros. Há grupos em quatro regiões da cidade. Quem chega escolhe o mais próximo de casa e é recebido pelo anfitrião.',
    galeria: ['celula', 'devocional'],
  },
  {
    id: 'recepcao',
    nome: 'Recepção',
    resumo: 'O primeiro sorriso na porta e o cuidado com quem chega pela primeira vez.',
    lider: 'Samuel Rocha',
    encontro: 'Domingos, 30 min antes do culto',
    foto: 'recepcao',
    descricao: 'A equipe chega meia hora antes de cada culto para preparar a entrada, receber as famílias e acompanhar quem visita pela primeira vez até um lugar. Depois do culto, os visitantes são convidados para um café com a liderança.',
    galeria: ['recepcao', 'culto'],
  },
]

/** Grupos que podem ver um evento restrito. Evento sem restrição é público e aparece no site. */
export const GRUPOS = [
  { id: 'membros', nome: 'Membros', nota: 'Quem está no cadastro como membro' },
  { id: 'lideres', nome: 'Líderes', nota: 'Pastores e líderes de ministério' },
  { id: 'voluntarios', nome: 'Voluntários', nota: 'Quem serve em algum ministério' },
] as const
export type GrupoId = (typeof GRUPOS)[number]['id']

export type Evento = {
  id: string
  titulo: string
  descricao: string
  inicio: Date
  local: string
  ministerio: string
  /** capa: chave da biblioteca de fotos ou referência de imagem enviada */
  foto: string
  galeria?: string[]
  /** grupos que podem ver; vazio ou ausente = público */
  restrito?: GrupoId[]
  /** total de vagas; ausente = entrada livre, sem inscrição */
  vagas?: number
  inscritos?: number
  /** valor da inscrição em centavos; ausente = gratuito */
  valor?: number
}

const hoje = new Date()
const domingo = proximoDiaDaSemana(0, hoje)
const quarta = proximoDiaDaSemana(3, hoje)
const sabado = proximoDiaDaSemana(6, hoje)

export const eventos: Evento[] = [
  {
    id: 'celebracao',
    titulo: 'Culto de celebração',
    descricao: 'Série "Firmados na rocha", com o Pr. Daniel Moura. Salas para crianças de 2 a 11 anos.',
    inicio: comHora(domingo, 18, 30),
    local: 'Templo',
    ministerio: 'Toda a igreja',
    foto: 'culto',
    galeria: ['culto', 'pregacao', 'louvor'],
  },
  {
    id: 'lideres',
    titulo: 'Reunião de líderes',
    descricao: 'Alinhamento do trimestre: calendário, orçamento de cada ministério e treinamento de novos líderes. Traga a agenda do seu ministério.',
    inicio: comHora(somarDias(quarta, 1), 20, 0),
    local: 'Sala 2',
    ministerio: 'Pastoral',
    foto: 'celula',
    restrito: ['lideres'],
  },
  {
    id: 'treinamento',
    titulo: 'Treinamento de voluntários',
    descricao: 'Manhã de formação para quem serve nas escalas: acolhimento, proteção à criança e uso do sistema de escalas.',
    inicio: comHora(somarDias(sabado, 7), 14, 30),
    local: 'Salão anexo',
    ministerio: 'Toda a igreja',
    foto: 'recepcao',
    restrito: ['voluntarios', 'lideres'],
    vagas: 50,
    inscritos: 31,
  },
  {
    id: 'oracao',
    titulo: 'Noite de oração',
    descricao: 'Uma hora para orar pelas famílias, pela cidade e pelos pedidos recebidos na semana.',
    inicio: comHora(quarta, 19, 30),
    local: 'Templo',
    ministerio: 'Intercessão',
    foto: 'devocional',
  },
  {
    id: 'jovens',
    titulo: 'Encontro de jovens',
    descricao: 'Louvor, mensagem e lanche compartilhado. Traga um amigo.',
    inicio: comHora(sabado, 19, 30),
    local: 'Salão anexo',
    ministerio: 'Jovens',
    foto: 'jovens',
  },
  {
    id: 'mutirao',
    titulo: 'Mutirão de cestas básicas',
    descricao: 'Montagem e entrega de 80 cestas para famílias cadastradas do bairro.',
    inicio: comHora(somarDias(sabado, 7), 8, 0),
    local: 'Salão anexo',
    ministerio: 'Ação social',
    foto: 'acao',
    galeria: ['acao', 'recepcao'],
    vagas: 40,
    inscritos: 27,
  },
  {
    id: 'batismo',
    titulo: 'Batismo nas águas',
    descricao: 'Celebração de batismo com almoço comunitário. Inscrição após a classe de novos membros.',
    inicio: comHora(somarDias(domingo, 14), 9, 0),
    local: 'Chácara Recanto das Águas',
    ministerio: 'Toda a igreja',
    foto: 'batismo',
    galeria: ['batismo', 'culto', 'recepcao', 'jovens'],
    vagas: 30,
    inscritos: 18,
  },
  {
    id: 'casais',
    titulo: 'Jantar de casais',
    descricao: 'Uma noite à mesa, com música ao vivo e uma palavra sobre o lar.',
    inicio: comHora(somarDias(sabado, 21), 20, 0),
    local: 'Salão anexo',
    ministerio: 'Casais',
    foto: 'celula',
    vagas: 60,
    inscritos: 44,
    valor: 9000,
  },
]

export type Situacao = 'Membro' | 'Congregado' | 'Visitante'

export type Membro = {
  id: string
  nome: string
  situacao: Situacao
  desde: number
  grupo: string
  ministerios: string[]
  telefone: string
  /** aniversário no formato MM-DD */
  aniversario: string
  email?: string
  endereco?: string
  /** foto do cadastro: referência de imagem enviada ou chave da biblioteca */
  foto?: string
  lider?: boolean
  batizado?: boolean
  observacoes?: string
}

/** Pastores e líderes de ministério da demonstração. */
const LIDERES = ['1', '2', '3', '5', '7', '8', '9', '10', '11']

const M = (
  id: string,
  nome: string,
  situacao: Situacao,
  desde: number,
  grupo: string,
  ministeriosDoMembro: string[],
  aniversario: string,
): Membro => ({
  id,
  nome,
  situacao,
  desde,
  grupo,
  ministerios: ministeriosDoMembro,
  // telefones de demonstração: prefixo 0000 não existe
  telefone: `(00) 90000-${String(1000 + Number(id) * 37).slice(-4)}`,
  aniversario,
  // endereços de e-mail no domínio reservado .exemplo: não existem
  email: `${nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '.')}@alicercados.exemplo`,
  batizado: situacao === 'Membro',
  lider: LIDERES.includes(id),
})

export const membrosIniciais: Membro[] = [
  M('1', 'Daniel Moura', 'Membro', 2009, 'Centro', ['Pastoral'], '03-14'),
  M('2', 'Cláudia Moura', 'Membro', 2009, 'Centro', ['Pastoral', 'Casais'], '07-02'),
  M('3', 'Rafael Nogueira', 'Membro', 2018, 'Jardim Primavera', ['Louvor', 'Mídia'], '11-21'),
  M('4', 'Marina Azevedo', 'Membro', 2016, 'Jardim Primavera', ['Crianças'], '05-09'),
  M('5', 'Bianca Teles', 'Membro', 2014, 'Vila Nova', ['Louvor'], '01-30'),
  M('6', 'Tiago Barros', 'Membro', 2020, 'Vila Nova', ['Louvor'], '09-12'),
  M('7', 'Helena Prates', 'Membro', 2011, 'Centro', ['Pequenos grupos', 'Intercessão'], '12-04'),
  M('8', 'Lucas Antunes', 'Membro', 2017, 'Setor Sul', ['Jovens'], '06-18'),
  M('9', 'Samuel Rocha', 'Membro', 2013, 'Setor Sul', ['Recepção'], '02-25'),
  M('10', 'Débora Lins', 'Membro', 2015, 'Jardim Primavera', ['Crianças'], '08-07'),
  M('11', 'Otávio Reis', 'Membro', 2010, 'Centro', ['Ação social'], '04-16'),
  M('12', 'Priscila Farias', 'Membro', 2019, 'Vila Nova', ['Mídia'], '10-03'),
  M('13', 'Mateus Calado', 'Membro', 2021, 'Setor Sul', ['Louvor', 'Jovens'], '12-19'),
  M('14', 'Lívia Sampaio', 'Membro', 2022, 'Jardim Primavera', ['Recepção'], '03-28'),
  M('15', 'Jonas Pacheco', 'Membro', 2012, 'Centro', ['Som'], '07-22'),
  M('16', 'Ester Viana', 'Membro', 2018, 'Vila Nova', ['Intercessão'], '12-27'),
  M('17', 'Caio Brandão', 'Congregado', 2024, 'Setor Sul', ['Jovens'], '05-31'),
  M('18', 'Noemi Castro', 'Membro', 2016, 'Jardim Primavera', ['Crianças', 'Ação social'], '09-05'),
  M('19', 'André Falcão', 'Membro', 2014, 'Centro', ['Som', 'Mídia'], '11-08'),
  M('20', 'Raquel Dutra', 'Membro', 2020, 'Vila Nova', ['Louvor'], '01-11'),
  M('21', 'Felipe Maia', 'Congregado', 2025, 'Setor Sul', [], '06-02'),
  M('22', 'Sara Quintela', 'Membro', 2019, 'Jardim Primavera', ['Recepção', 'Casais'], '10-26'),
  M('23', 'Gustavo Leal', 'Membro', 2017, 'Centro', ['Ação social'], '02-13'),
  M('24', 'Talita Borges', 'Congregado', 2025, 'Vila Nova', [], '08-19'),
  M('25', 'Paulo Menezes', 'Membro', 2008, 'Centro', ['Pequenos grupos'], '04-29'),
  M('26', 'Rute Carvalho', 'Membro', 2008, 'Centro', ['Intercessão'], '12-22'),
  M('27', 'Davi Nóbrega', 'Visitante', 2026, 'Setor Sul', [], '07-15'),
  M('28', 'Isabela Fontes', 'Visitante', 2026, 'Jardim Primavera', [], '03-06'),
]

export type Banner = {
  id: string
  titulo: string
  texto: string
  imagem: string
  rotulo?: string
  /** caminho interno (ex.: /igreja/eventos/batismo) ou endereço completo */
  link?: string
  ativo: boolean
}

export const bannersIniciais: Banner[] = [
  {
    id: 'batismo',
    titulo: 'Batismo nas águas',
    texto: 'As inscrições estão abertas para quem concluiu a classe de novos membros.',
    imagem: 'batismo',
    rotulo: 'Ver o evento',
    link: '/igreja/eventos/batismo',
    ativo: true,
  },
  {
    id: 'cestas',
    titulo: 'Campanha de cestas básicas',
    texto: 'Traga 1 kg de alimento não perecível aos domingos. A meta do mês é montar 80 cestas.',
    imagem: 'acao',
    rotulo: 'Conhecer a ação social',
    link: '/igreja/ministerios/acao',
    ativo: true,
  },
  {
    id: 'grupos',
    titulo: 'Encontre uma célula',
    texto: 'Há grupos nas casas em quatro regiões da cidade, às terças e quintas.',
    imagem: 'celula',
    rotulo: 'Ver os grupos',
    link: '/igreja/ministerios/celulas',
    ativo: false,
  },
]

/** Quem está "logado" no portal do membro da demonstração. */
export let EU = '3'
/** com o servidor, passa a ser o cadastro ligado à conta que entrou */
export const definirEU = (id: string) => {
  EU = id
}

/** Equipe de voluntários: cada uma tem líder, divisões (o que se faz no culto) e quem serve nela. */
export type Equipe = {
  id: string
  nome: string
  lider: string
  colider?: string
  /** divisões da equipe, ex.: na mídia, câmera principal, transmissão, vídeos e reels */
  divisoes: string[]
  /** quem pode ser escalado nesta equipe */
  membros: string[]
}

export const equipesIniciais: Equipe[] = [
  { id: 'louvor', nome: 'Louvor', lider: '5', colider: '20', divisoes: ['Direção do louvor', 'Voz principal', 'Back vocal', 'Violão', 'Guitarra', 'Baixo', 'Teclado', 'Bateria'], membros: ['5', '20', '6', '13', '3'] },
  { id: 'midia', nome: 'Mídia', lider: '3', colider: '12', divisoes: ['Câmera principal', 'Câmera 2', 'Transmissão', 'Projeção', 'Vídeos', 'Reels', 'Fotografia'], membros: ['3', '12', '19', '17', '24', '21'] },
  { id: 'som', nome: 'Som e luz', lider: '15', divisoes: ['Mesa de som', 'Monitores', 'Iluminação'], membros: ['15', '19', '8'] },
  { id: 'recepcao', nome: 'Recepção', lider: '9', colider: '22', divisoes: ['Porta de entrada', 'Acolhimento de visitantes', 'Limpeza', 'Decoração', 'Café', 'Estacionamento'], membros: ['9', '14', '22', '23', '16', '26'] },
  { id: 'criancas', nome: 'Crianças', lider: '10', divisoes: ['Berçário', 'Maternal', 'Jardim', 'Primários', 'Juniores'], membros: ['10', '4', '18'] },
  { id: 'direcao', nome: 'Direção e Palavra', lider: '1', divisoes: ['Direção do culto', 'Pregação', 'Intercessão'], membros: ['1', '2', '7', '16', '26'] },
]

export type Resposta = 'confirmado' | 'pendente' | 'recusou'

/** Escala de uma equipe num culto. Cada linha é uma pessoa numa divisão; a mesma divisão pode ter várias pessoas. */
export type Escala = {
  id: string
  equipe: string
  culto: string
  inicio: Date
  funcoes: { funcao: string; membro: string; resposta: Resposta }[]
}

type Linha = [funcao: string, membro: string, resposta?: Resposta]
const escala = (id: string, equipe: string, culto: string, inicio: Date, linhas: Linha[]): Escala => ({
  id: `${id}-${equipe}`,
  equipe,
  culto,
  inicio,
  funcoes: linhas.map(([funcao, membro, resposta = 'confirmado']) => ({ funcao, membro, resposta })),
})

const manha = comHora(domingo, 10, 0)
const noite = comHora(domingo, 18, 30)
const oracao = comHora(quarta, 19, 30)

export const escalasIniciais: Escala[] = [
  escala('dom-manha', 'direcao', 'Culto da família', manha, [['Direção do culto', '2'], ['Pregação', '1'], ['Intercessão', '7']]),
  escala('dom-manha', 'louvor', 'Culto da família', manha, [['Direção do louvor', '5'], ['Back vocal', '20'], ['Back vocal', '6', 'pendente'], ['Violão', '3', 'pendente'], ['Bateria', '13']]),
  escala('dom-manha', 'midia', 'Culto da família', manha, [['Câmera principal', '19'], ['Transmissão', '12'], ['Projeção', '17', 'pendente'], ['Reels', '24'], ['Reels', '21', 'pendente']]),
  escala('dom-manha', 'som', 'Culto da família', manha, [['Mesa de som', '15'], ['Iluminação', '8', 'pendente']]),
  escala('dom-manha', 'recepcao', 'Culto da família', manha, [['Porta de entrada', '9'], ['Porta de entrada', '14'], ['Acolhimento de visitantes', '22'], ['Limpeza', '23', 'recusou'], ['Decoração', '16'], ['Café', '26', 'pendente']]),
  escala('dom-manha', 'criancas', 'Culto da família', manha, [['Berçário', '18'], ['Maternal', '4'], ['Jardim', '10']]),
  escala('dom-noite', 'direcao', 'Culto de celebração', noite, [['Direção do culto', '1'], ['Pregação', '2']]),
  escala('dom-noite', 'louvor', 'Culto de celebração', noite, [['Direção do louvor', '20'], ['Violão', '6'], ['Teclado', '5', 'pendente'], ['Bateria', '13', 'recusou']]),
  escala('dom-noite', 'midia', 'Culto de celebração', noite, [['Câmera principal', '3', 'pendente'], ['Câmera 2', '17'], ['Transmissão', '19'], ['Vídeos', '12', 'pendente'], ['Reels', '24']]),
  escala('dom-noite', 'som', 'Culto de celebração', noite, [['Mesa de som', '15']]),
  escala('dom-noite', 'recepcao', 'Culto de celebração', noite, [['Porta de entrada', '14'], ['Porta de entrada', '22', 'pendente'], ['Limpeza', '23'], ['Decoração', '16']]),
  escala('dom-noite', 'criancas', 'Culto de celebração', noite, [['Berçário', '18', 'pendente'], ['Maternal', '4']]),
  escala('qua', 'direcao', 'Noite de oração', oracao, [['Direção do culto', '7'], ['Intercessão', '16'], ['Intercessão', '26']]),
  escala('qua', 'louvor', 'Noite de oração', oracao, [['Violão', '6']]),
  escala('qua', 'som', 'Noite de oração', oracao, [['Mesa de som', '15', 'pendente']]),
  escala('qua', 'recepcao', 'Noite de oração', oracao, [['Porta de entrada', '22']]),
  escala('qua', 'midia', 'Noite de oração', oracao, [['Transmissão', '12'], ['Projeção', '3']]),
]

/* Finanças: valores em centavos. Seis meses fechados, do mais antigo para o mais recente. */
export const categoriasEntrada = ['Dízimos', 'Ofertas', 'Missões', 'Eventos'] as const
export const categoriasSaida = [
  'Aluguel e condomínio',
  'Equipe e encargos',
  'Missões e ação social',
  'Água, luz e internet',
  'Manutenção e compras',
] as const

export type MesFinanceiro = {
  /** quantos meses atrás (0 = mês atual, ainda aberto) */
  mesesAtras: number
  entradas: number[]
  saidas: number[]
}

export const financas: MesFinanceiro[] = [
  { mesesAtras: 5, entradas: [3184000, 742500, 412000, 96000], saidas: [980000, 1642000, 618000, 214300, 386200] },
  { mesesAtras: 4, entradas: [3297500, 801000, 388000, 0], saidas: [980000, 1642000, 590000, 231700, 412900] },
  { mesesAtras: 3, entradas: [3241000, 768400, 455000, 318000], saidas: [980000, 1642000, 702000, 226100, 598400] },
  { mesesAtras: 2, entradas: [3412500, 836900, 431500, 0], saidas: [980000, 1688000, 655000, 219800, 341700] },
  { mesesAtras: 1, entradas: [3368000, 812300, 472000, 144000], saidas: [980000, 1688000, 731500, 238400, 465300] },
  { mesesAtras: 0, entradas: [1906500, 451200, 248000, 396000], saidas: [980000, 844000, 312000, 118600, 204900] },
]

export type Lancamento = {
  id: string
  diasAtras: number
  descricao: string
  categoria: string
  valor: number
}

export const lancamentos: Lancamento[] = [
  { id: 'l1', diasAtras: 0, descricao: 'Ofertas do culto de celebração', categoria: 'Ofertas', valor: 184300 },
  { id: 'l2', diasAtras: 0, descricao: 'Dízimos recebidos por Pix', categoria: 'Dízimos', valor: 612000 },
  { id: 'l3', diasAtras: 1, descricao: 'Compra de alimentos para as cestas', categoria: 'Missões e ação social', valor: -212000 },
  { id: 'l4', diasAtras: 2, descricao: 'Inscrições do jantar de casais', categoria: 'Eventos', valor: 396000 },
  { id: 'l5', diasAtras: 3, descricao: 'Conta de energia', categoria: 'Água, luz e internet', valor: -78600 },
  { id: 'l6', diasAtras: 4, descricao: 'Oferta para missionários no sertão', categoria: 'Missões', valor: 248000 },
  { id: 'l7', diasAtras: 5, descricao: 'Troca de cabos e pedestais do som', categoria: 'Manutenção e compras', valor: -64900 },
  { id: 'l8', diasAtras: 6, descricao: 'Aluguel do templo', categoria: 'Aluguel e condomínio', valor: -980000 },
]

export type Devocional = {
  id: string
  titulo: string
  referencia: string
  autor: string
  minutos: number
  texto: string[]
  pergunta: string
}

export const devocionais: Devocional[] = [
  {
    id: 'rocha',
    titulo: 'A casa que fica de pé',
    referencia: 'Mateus 7:24-25',
    autor: 'Pr. Daniel Moura',
    minutos: 3,
    texto: [
      'Jesus não promete que a chuva deixa de cair sobre quem o ouve. As duas casas da parábola enfrentam a mesma tempestade. O que muda é o que existe debaixo delas.',
      'Alicerce é a parte da obra que ninguém elogia. Dá trabalho, leva tempo e fica escondido. Ouvir a Palavra e praticá-la tem o mesmo jeito: são escolhas pequenas, repetidas, longe dos olhos dos outros.',
      'Quando o vento chegar, não vai dar tempo de cavar. Hoje é dia de obra. Escolha uma palavra de Jesus que você já conhece e ainda não pratica, e comece por ela.',
    ],
    pergunta: 'Qual ensino de Jesus você já ouviu muitas vezes e ainda não colocou em prática?',
  },
  {
    id: 'pastor',
    titulo: 'Nada me faltará',
    referencia: 'Salmos 23:1-3',
    autor: 'Helena Prates',
    minutos: 2,
    texto: [
      'Davi não diz que tem tudo. Diz que, tendo o Senhor como pastor, o que falta deixa de mandar nele.',
      'Pastos verdes e águas tranquilas não são fuga da vida real: são o lugar onde a alma é restaurada para voltar ao caminho. Descansar em Deus também é obediência.',
      'Antes de abrir as mensagens de hoje, fique dois minutos em silêncio e entregue ao Pastor a preocupação que acordou com você.',
    ],
    pergunta: 'O que tem ocupado o lugar de pastor nas suas decisões desta semana?',
  },
  {
    id: 'ansiedade',
    titulo: 'A paz que monta guarda',
    referencia: 'Filipenses 4:6-7',
    autor: 'Pra. Cláudia Moura',
    minutos: 3,
    texto: [
      'Paulo escreve da prisão e fala de paz. Ele não manda fingir que está tudo bem: manda transformar cada preocupação em pedido, com gratidão.',
      'A promessa não é a mudança imediata da situação, e sim uma guarda. A paz de Deus fica de sentinela na porta do coração e dos pensamentos.',
      'Escreva a preocupação de hoje em uma frase. Depois, escreva ao lado um motivo de gratidão. Ore as duas linhas.',
    ],
    pergunta: 'Que preocupação você pode transformar em oração agora?',
  },
  {
    id: 'luz',
    titulo: 'Lâmpada para o próximo passo',
    referencia: 'Salmos 119:105',
    autor: 'Lucas Antunes',
    minutos: 2,
    texto: [
      'Uma lâmpada de azeite ilumina pouco: o suficiente para o próximo passo. A Palavra quase nunca mostra o mapa inteiro, mas sempre mostra onde pisar agora.',
      'Quem espera enxergar a estrada toda para começar a andar fica parado. Fé é dar o passo que já está iluminado.',
    ],
    pergunta: 'Qual é o próximo passo que você já sabe que precisa dar?',
  },
]

/** Um versículo por dia: a lista gira conforme o dia do ano. */
export const versiculosDoDia = [
  'Salmos 46:1',
  'Josué 1:9',
  'Provérbios 3:5-6',
  'Isaías 41:10',
  'Mateus 11:28',
  'Romanos 8:28',
  'Filipenses 4:13',
  'Salmos 121:1-2',
  'João 14:27',
  'Lamentações 3:22-23',
  'Mateus 6:33',
  '2 Coríntios 5:17',
  'Salmos 37:5',
  'Hebreus 11:1',
  'Isaías 40:31',
  'João 8:32',
  'Salmos 34:8',
  'Romanos 12:2',
  'Tiago 1:5',
  '1 Pedro 5:7',
  'Salmos 27:1',
  'Efésios 2:8',
  'Miqueias 6:8',
  'João 15:5',
  'Salmos 91:1-2',
  'Gálatas 5:22-23',
  '1 João 4:19',
  'Provérbios 16:3',
  'Salmos 119:105',
  'Mateus 5:16',
  'Jeremias 29:11',
]

export type Aviso = {
  id: string
  titulo: string
  texto: string
  diasAtras: number
  tipo: 'escala' | 'evento' | 'recado' | 'oracao'
  /** ISO; avisos escritos no painel guardam a data e contam os dias a partir dela */
  em?: string
  /** para quem vai; ausente = toda a igreja */
  publico?: { acesso: GrupoId[]; pequenos: string[] }
  /** quem escreveu, no painel */
  autor?: string
  /** ids de quem já abriu o aviso no portal */
  lidoPor?: string[]
}

export const avisosIniciais: Aviso[] = [
  {
    id: 'a1',
    titulo: 'Você está na escala de domingo',
    texto: 'Violão no culto da família, às 10h. Confirme a sua presença.',
    diasAtras: 0,
    tipo: 'escala',
  },
  {
    id: 'a2',
    titulo: 'Inscrições abertas para o batismo',
    texto: 'Restam poucas vagas. A classe de preparação acontece no domingo, após o culto da manhã.',
    diasAtras: 1,
    tipo: 'evento',
    lidoPor: ['1', '2', '4', '5', '7', '9', '11', '14', '15', '20'],
  },
  {
    id: 'a3',
    titulo: 'Recado da secretaria',
    texto: 'O estacionamento da Rua das Acácias fica reservado para idosos e gestantes aos domingos.',
    diasAtras: 2,
    tipo: 'recado',
    lidoPor: ['1', '2', '5', '6', '9', '10', '12', '14', '18', '19', '22'],
  },
  {
    id: 'a4',
    titulo: 'Pedido de oração da sua célula',
    texto: 'Noemi pediu oração pelo pai, que começa a fisioterapia na segunda-feira.',
    diasAtras: 3,
    tipo: 'oracao',
    publico: { acesso: [], pequenos: ['Jardim Primavera'] },
    lidoPor: ['4', '8'],
  },
  {
    id: 'a5',
    titulo: 'Reunião de líderes na quinta',
    texto: 'Traga a agenda do seu ministério para o primeiro trimestre. Vamos fechar o calendário e o orçamento.',
    diasAtras: 4,
    tipo: 'evento',
    publico: { acesso: ['lideres'], pequenos: [] },
    lidoPor: ['1', '2', '7'],
  },
  {
    id: 'a6',
    titulo: 'Escala do Natal está aberta',
    texto: 'Quem serve nos ministérios pode escolher os horários dos cultos de 24 e 25 de dezembro até domingo.',
    diasAtras: 6,
    tipo: 'escala',
    publico: { acesso: ['voluntarios'], pequenos: [] },
    lidoPor: ['5', '6', '13', '15', '20'],
  },
  {
    id: 'a7',
    titulo: 'Grupo Vila Nova muda de casa',
    texto: 'A partir desta quinta, a reunião será na casa da Bianca, Rua dos Ipês, 88.',
    diasAtras: 5,
    tipo: 'recado',
    publico: { acesso: [], pequenos: ['Vila Nova'] },
  },
]

export type Musica = {
  id: string
  titulo: string
  tom: string
  /** quem compôs, se a igreja quiser registrar */
  autor?: string
  /** letras originais, escritas para a demonstração */
  partes: { nome: string; linhas: string[] }[]
}

export const musicas: Musica[] = [
  {
    id: 'rocha',
    titulo: 'Firmado na Rocha',
    tom: 'D',
    partes: [
      { nome: 'Verso 1', linhas: ['Quando o vento vem e a noite cai', 'Minha casa não se abala', 'Sobre a tua voz eu construí', 'E a tua Palavra me guarda'] },
      { nome: 'Refrão', linhas: ['Firmado na Rocha eu vou ficar', 'Tua fidelidade é meu lugar', 'Passe a chuva, passe o mar', 'Em ti, Senhor, vou permanecer'] },
      { nome: 'Verso 2', linhas: ['Cada passo dado em tua luz', 'É um tijolo na morada', 'Não confio em areia que seduz', 'Minha vida está firmada'] },
      { nome: 'Ponte', linhas: ['Tu és o mesmo ontem e hoje', 'Tu és o mesmo para sempre'] },
    ],
  },
  {
    id: 'manha',
    titulo: 'Novas a Cada Manhã',
    tom: 'G',
    partes: [
      { nome: 'Verso 1', linhas: ['Antes do sol tocar o chão', 'Tua bondade já me alcançou', 'Não há noite longa demais', 'Que resista ao teu amor'] },
      { nome: 'Refrão', linhas: ['Novas a cada manhã', 'São as tuas misericórdias', 'Grande é a tua fidelidade', 'Minha alma em ti descansa'] },
      { nome: 'Verso 2', linhas: ['O que ontem eu não venci', 'Hoje entrego em tuas mãos', 'Tu renovas o meu viver', 'E me chamas de filho teu'] },
    ],
  },
  {
    id: 'casa',
    titulo: 'Casa de Oração',
    tom: 'E',
    partes: [
      { nome: 'Verso 1', linhas: ['Entramos juntos pela porta', 'Trazendo o que temos nas mãos', 'Uns cansados, outros em festa', 'E a mesma sede no coração'] },
      { nome: 'Refrão', linhas: ['Faz desta casa, casa de oração', 'Enche este lugar com tua presença', 'Um só povo, uma só voz', 'Para a glória do teu nome'] },
      { nome: 'Ponte', linhas: ['Vem, Senhor, estamos aqui', 'Vem, Senhor, fala outra vez'] },
    ],
  },
]

export type Privacidade = 'igreja' | 'pastoral'
export type SituacaoDoPedido = 'novo' | 'acompanhando' | 'respondido'

export type PedidoOracao = {
  id: string
  nome: string
  pedido: string
  /** usado nos pedidos de demonstração; os novos guardam a data em `em` */
  diasAtras: number
  em?: string
  orando: number
  /** igreja: todos veem no portal; pastoral: só a equipe pastoral, no painel */
  privacidade?: Privacidade
  situacao?: SituacaoDoPedido
  /** id do membro da equipe que acompanha */
  responsavel?: string
  /** anotações internas da equipe; nunca aparecem no portal */
  notas?: { em: string; texto: string }[]
  testemunho?: string
  /** quem pediu, quando foi pelo portal */
  membro?: string
}

export const pedidosIniciais: PedidoOracao[] = [
  { id: 'p1', nome: 'Helena Prates', membro: '7', pedido: 'Pela cirurgia da minha mãe na quinta-feira.', diasAtras: 3, orando: 14, situacao: 'acompanhando', responsavel: '1', notas: [{ em: '', texto: 'Liguei na segunda. Cirurgia confirmada para quinta, 7h, no Hospital Regional. Vou visitar na sexta.' }] },
  { id: 'p2', nome: 'Felipe Maia', membro: '21', pedido: 'Por uma porta de emprego nesta semana de entrevistas.', diasAtras: 1, orando: 9, situacao: 'novo' },
  { id: 'p3', nome: 'Noemi Castro', membro: '18', pedido: 'Pelas famílias que vão receber as cestas no mutirão.', diasAtras: 0, orando: 6, situacao: 'novo' },
  { id: 'p4', nome: 'Talita Borges', membro: '24', pedido: 'Meu casamento está passando por um momento difícil. Preciso conversar com alguém.', diasAtras: 2, orando: 0, privacidade: 'pastoral', situacao: 'novo' },
  { id: 'p5', nome: 'Gustavo Leal', membro: '23', pedido: 'Pelo resultado do exame do meu filho.', diasAtras: 12, orando: 21, situacao: 'respondido', responsavel: '2', testemunho: 'O exame veio normal. Obrigado a todos que oraram.' },
]
