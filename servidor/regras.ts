/*
  Quem pode ver e mudar o quê. O que não está liberado aqui fica negado.
  Funções puras, sem banco nem rede, para os testes cobrirem cada caso.

  Pastor e secretaria gerenciam tudo; os pedidos de oração "só equipe pastoral"
  são vistos apenas pelo pastor. Membros e visitantes recebem cópias filtradas e,
  ao gravar, só as mudanças permitidas são aplicadas sobre o que está guardado.
*/

export type Papel = 'pastor' | 'secretaria' | 'membro'
export type Usuario = { id: number; nome: string; email: string; papel: Papel; membro: string | null }
export type Quem = Usuario | null
/** lê o que está guardado numa chave compartilhada */
export type Ler = (chave: string) => unknown

// eslint-disable-next-line
type Item = Record<string, any>

export const gestao = (u: Quem) => u?.papel === 'pastor' || u?.papel === 'secretaria'

/** chaves compartilhadas pela igreja e o valor de quando ainda não há nada */
export const VAZIO: Record<string, unknown> = {
  igreja: {},
  membros: [],
  'pedidos-celula': [],
  'escalas-por-equipe': [],
  equipes: [],
  'eventos-editados': {},
  'eventos-removidos': [],
  banners: [],
  ministerios: {},
  pedidos: [],
  formularios: [],
  respostas: [],
  grupos: [],
  chamadas: {},
  avisos: [],
  criancas: [],
  'entradas-infantil': {},
  visitantes: [],
  visitas: [],
  'contas-publicas': false,
  'oferta-pix': { ativa: false, chave: '', nome: '', cidade: '' },
  'transmissao-youtube': '',
  'culto-roteiro': [],
  musicas: [],
}

/** chaves que são de cada pessoa com conta; ninguém mais lê */
export const PESSOAIS = ['orando', 'inscricoes', 'avisos-lidos', 'devocionais-lidos', 'biblia-marcados', 'biblia-posicao', 'biblia-tamanho', 'compromissos', 'lembrete-antes', 'novidades-vistas']

const lista = (v: unknown) => (Array.isArray(v) ? (v as Item[]) : [])
const mapa = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, Item>) : {})

const eu = (u: Quem, ler: Ler) => (u?.membro ? lista(ler('membros')).find((m) => m.id === u.membro) : undefined)

function gruposDeAcesso(m: Item | undefined) {
  if (!m) return []
  return [m.situacao === 'Membro' && 'membros', m.lider && 'lideres', m.ministerios?.length > 0 && 'voluntarios'].filter(Boolean) as string[]
}

const celulasQueLidera = (u: Quem, ler: Ler) => lista(ler('grupos')).filter((g) => u?.membro && (g.lider === u.membro || g.colider === u.membro))
const equipesQueLidera = (u: Quem, ler: Ler) => lista(ler('equipes')).filter((e) => u?.membro && (e.lider === u.membro || e.colider === u.membro))

const eventoVisivel = (e: Item, grupos: string[]) => !e.restrito?.length || e.restrito.some((g: string) => grupos.includes(g))

function avisoChega(a: Item, m: Item | undefined) {
  const p = a.publico
  if (!p || (!p.acesso?.length && !p.pequenos?.length)) return true
  return !!m && (p.acesso.some((g: string) => gruposDeAcesso(m).includes(g)) || p.pequenos.includes(m.grupo))
}

const formularioAberto = (f: Item, u: Quem) => f.ativo && (f.onde === 'site' || !!u)

/** nomes que o site público precisa mostrar: quem lidera célula ou equipe */
function lideresPublicos(ler: Ler) {
  return new Set([...lista(ler('grupos')), ...lista(ler('equipes'))].flatMap((g) => [g.lider, g.colider]).filter(Boolean))
}

const semContato = (m: Item) => ({
  id: m.id,
  nome: m.nome,
  situacao: m.situacao,
  grupo: m.grupo,
  ministerios: m.ministerios,
  lider: m.lider,
  foto: m.foto,
  aniversario: m.aniversario,
  desde: m.desde,
  telefone: '',
})

/** O que a pessoa enxerga numa chave compartilhada; `undefined` = nada a mostrar. */
export function ver(chave: string, u: Quem, ler: Ler): unknown {
  if (!(chave in VAZIO)) return undefined
  const v = ler(chave) ?? VAZIO[chave]

  if (gestao(u)) {
    if (chave === 'pedidos' && u!.papel !== 'pastor') return lista(v).filter((p) => p.privacidade !== 'pastoral')
    return v
  }

  switch (chave) {
    case 'banners':
      return lista(v).filter((b) => b.ativo)
    case 'igreja':
    case 'ministerios':
    case 'contas-publicas':
    case 'oferta-pix':
    case 'transmissao-youtube':
    case 'eventos-removidos':
      return v
    case 'eventos-editados': {
      const grupos = gruposDeAcesso(eu(u, ler))
      return Object.fromEntries(Object.entries(mapa(v)).filter(([, e]) => eventoVisivel(e, grupos)))
    }
    case 'formularios':
      return lista(v).filter((f) => formularioAberto(f, u))
    case 'grupos': {
      const meu = eu(u, ler)
      // o endereço da casa só aparece para quem é da célula ou lidera
      return lista(v).map((g) => (meu && (meu.grupo === g.nome || g.lider === meu.id || g.colider === meu.id) ? g : { ...g, local: g.bairro ?? '', anfitriao: undefined }))
    }
    case 'membros': {
      if (!u) {
        const lideres = lideresPublicos(ler)
        return lista(v)
          .filter((m) => lideres.has(m.id))
          .map((m) => ({ id: m.id, nome: m.nome, situacao: m.situacao, grupo: '', ministerios: [], telefone: '', aniversario: '', desde: 0 }))
      }
      const liderados = new Set(celulasQueLidera(u, ler).map((g) => g.nome))
      return lista(v)
        .filter((m) => m.situacao !== 'Visitante' || m.id === u.membro)
        .map((m) => (m.id === u.membro || liderados.has(m.grupo) ? { ...m, observacoes: undefined } : semContato(m)))
    }
  }

  if (!u) return undefined

  switch (chave) {
    case 'equipes':
    case 'escalas-por-equipe':
    case 'culto-roteiro':
    case 'musicas':
      return v
    case 'avisos': {
      const meu = eu(u, ler)
      return lista(v)
        .filter((a) => avisoChega(a, meu))
        .map((a) => ({ ...a, lidoPor: undefined }))
    }
    case 'pedidos':
      return lista(v)
        .filter((p) => p.privacidade !== 'pastoral' || (u.membro && p.membro === u.membro))
        .map((p) => ({ ...p, notas: undefined, responsavel: undefined }))
    case 'respostas':
      return lista(v).filter((r) => u.membro && r.membro === u.membro)
    case 'pedidos-celula': {
      const minhas = new Set(celulasQueLidera(u, ler).map((g) => g.id))
      return lista(v).filter((p) => p.membro === u.membro || minhas.has(p.grupo))
    }
    case 'chamadas': {
      const minhas = celulasQueLidera(u, ler).map((g) => g.id)
      return Object.fromEntries(Object.entries(mapa(v)).filter(([k]) => minhas.some((id) => k.startsWith(`${id}:`))))
    }
    case 'criancas':
      return lista(v).filter((c) => u.membro && c.responsaveis?.includes(u.membro))
    case 'entradas-infantil': {
      const filhos = new Set(lista(ler('criancas')).filter((c) => u.membro && c.responsaveis?.includes(u.membro)).map((c) => c.id))
      return Object.fromEntries(Object.entries(mapa(v)).map(([dia, entradas]) => [dia, Object.fromEntries(Object.entries(entradas).filter(([id]) => filhos.has(id)))]))
    }
  }
  return undefined
}

const MAIOR_ITEM = 20_000
const POR_VEZ = 3

/*
  O que chega de fora é remontado campo a campo: só entra o que está na lista e com o tipo certo,
  para um envio malformado não quebrar as telas da equipe.
*/
type Campo = (v: unknown) => unknown
const texto: Campo = (v) => (typeof v === 'string' ? v.slice(0, 2000) : undefined)
const numero: Campo = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined)
const simOuNao: Campo = (v) => (typeof v === 'boolean' ? v : undefined)
const textos: Campo = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 30) : undefined)
const numeros: Campo = (v) => (Array.isArray(v) ? v.filter((x) => Number.isFinite(x)).slice(0, 30) : undefined)
const valores: Campo = (v) => Object.fromEntries(Object.entries(mapa(v)).slice(0, 60).map(([k, x]: [string, unknown]) => [k, texto(x) ?? textos(x) ?? '']))

const textoCom = (nomes: string) => Object.fromEntries(nomes.split(' ').map((n) => [n, texto]))

const FORMATOS: Record<string, { campos: Record<string, Campo>; obrigatorios: string[] }> = {
  visitas: { campos: { ...textoCom('id nome culto telefone comoConheceu convidadoPor idioma dia em'), pessoas: numero, criancas: numeros }, obrigatorios: ['nome', 'culto', 'pessoas'] },
  visitantes: {
    campos: { ...textoCom('id nome telefone email nascimento estadoCivil bairro primeiraVisita comoConheceu convidadoPor observacoes pedidoDeOracao melhorHorario responsavel'), interesses: textos, aceitaContato: simOuNao },
    obrigatorios: ['nome', 'telefone', 'primeiraVisita', 'comoConheceu'],
  },
  respostas: { campos: { ...textoCom('id formulario'), valores }, obrigatorios: ['formulario', 'valores'] },
  pedidos: { campos: textoCom('id nome pedido privacidade em'), obrigatorios: ['nome', 'pedido'] },
  'pedidos-celula': { campos: textoCom('id grupo membro em mensagem'), obrigatorios: ['grupo', 'membro'] },
  'escalas-por-equipe': { campos: { ...textoCom('id equipe culto inicio'), funcoes: (v) => lista(v).map((f) => ({ funcao: texto(f?.funcao) ?? '', membro: texto(f?.membro) ?? '', resposta: 'pendente' })) }, obrigatorios: ['equipe', 'culto', 'inicio', 'funcoes'] },
}

/** itens propostos que ainda não existem, limitados em número e tamanho e reduzidos ao formato da chave */
function novos(chave: string, atual: Item[], proposto: Item[]) {
  const ids = new Set(atual.map((x) => x.id))
  const { campos, obrigatorios } = FORMATOS[chave]
  return proposto
    .filter((x) => x && typeof x.id === 'string' && !ids.has(x.id) && JSON.stringify(x).length <= MAIOR_ITEM)
    .map((x) => Object.fromEntries(Object.entries(campos).flatMap(([nome, limpar]) => (limpar(x[nome]) === undefined ? [] : [[nome, limpar(x[nome])]]))) as Item)
    .filter((x) => obrigatorios.every((nome) => x[nome] !== undefined))
    .slice(0, POR_VEZ)
}

const mesmaForma = (chave: string, proposto: unknown) => {
  const vazio = VAZIO[chave]
  if (Array.isArray(vazio)) return Array.isArray(proposto)
  if (typeof vazio === 'object') return !!proposto && typeof proposto === 'object' && !Array.isArray(proposto)
  return typeof proposto === typeof vazio
}

/** Devolve o que passa a ser guardado, ou `null` quando a pessoa não pode gravar nesta chave. */
export function gravar(chave: string, u: Quem, proposto: unknown, ler: Ler): { valor: unknown } | null {
  if (!(chave in VAZIO) || !mesmaForma(chave, proposto)) return null
  const atual = ler(chave) ?? VAZIO[chave]

  if (gestao(u)) {
    // a secretaria não recebe os pedidos pastorais, então também não pode apagá-los
    if (chave === 'pedidos' && u!.papel !== 'pastor') {
      const escondidos = lista(atual).filter((p) => p.privacidade === 'pastoral')
      const ids = new Set(escondidos.map((p) => p.id))
      return { valor: [...lista(proposto).filter((p) => !ids.has(p.id)), ...escondidos] }
    }
    return { valor: proposto }
  }

  const itens = lista(proposto)
  const acrescentar = (extra: Item[]) => (extra.length ? { valor: [...extra, ...lista(atual)] } : null)

  switch (chave) {
    // o que o site público pode enviar, mesmo sem conta
    case 'visitas':
      return acrescentar(novos(chave, lista(atual), itens))
    case 'visitantes':
      return acrescentar(
        novos(chave, lista(atual), itens).map((v) => ({
          ...v,
          etapa: 'visitou',
          historico: [{ em: new Date().toISOString(), etapa: 'visitou' }],
          notas: [],
        })),
      )
    case 'respostas': {
      const abertos = new Set(lista(ler('formularios')).filter((f) => formularioAberto(f, u)).map((f) => f.id))
      return acrescentar(
        novos(chave, lista(atual), itens)
          .filter((r) => abertos.has(r.formulario))
          .map((r) => ({ ...r, membro: u?.membro ?? undefined, em: new Date().toISOString() })),
      )
    }
    case 'pedidos':
      return acrescentar(
        novos(chave, lista(atual), itens).map((p) => ({
          ...p,
          privacidade: p.privacidade === 'pastoral' ? 'pastoral' : 'igreja',
          diasAtras: 0,
          em: new Date().toISOString(),
          membro: u?.membro ?? undefined,
          situacao: 'novo',
          orando: 0,
        })),
      )
  }

  if (!u?.membro) return null

  switch (chave) {
    case 'pedidos-celula': {
      const minhas = new Set(celulasQueLidera(u, ler).map((g) => g.id))
      const pode = (p: Item) => p.membro === u.membro || minhas.has(p.grupo)
      const extra = novos(chave, lista(atual), itens).filter((p) => p.membro === u.membro)
      // dos que a pessoa enxerga, o que sumiu da proposta foi retirado por ela
      const ficam = lista(atual).filter((p) => !pode(p) || itens.some((x) => x.id === p.id))
      return { valor: [...ficam, ...extra] }
    }
    case 'escalas-por-equipe': {
      const minhas = new Set(equipesQueLidera(u, ler).map((e) => e.id))
      const porId = new Map(itens.map((e) => [e.id, e]))
      const mantidas = lista(atual).flatMap((e) => {
        const nova = porId.get(e.id)
        if (minhas.has(e.equipe)) return nova && nova.equipe === e.equipe ? [nova] : nova ? [e] : []
        if (!nova) return [e]
        // fora das equipes que lidera, só a própria resposta muda
        const funcoes = lista(e.funcoes).map((f, i) => {
          const proposta = lista(nova.funcoes)[i]
          const minha = f.membro === u.membro && proposta?.membro === f.membro && proposta?.funcao === f.funcao
          return minha && ['confirmado', 'pendente', 'recusou'].includes(proposta.resposta) ? { ...f, resposta: proposta.resposta } : f
        })
        return [{ ...e, funcoes }]
      })
      return { valor: [...mantidas, ...novos(chave, lista(atual), itens).filter((e) => minhas.has(e.equipe))] }
    }
    case 'chamadas': {
      const minhas = celulasQueLidera(u, ler).map((g) => g.id)
      const dele = Object.entries(mapa(proposto)).filter(([k]) => minhas.some((id) => k.startsWith(`${id}:`)))
      return dele.length ? { valor: { ...mapa(atual), ...Object.fromEntries(dele) } } : null
    }
  }
  return null
}
