import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { criarApp, MARCA_DO_SERVIDOR } from './app.ts'
import { abrirBanco, type Banco } from './banco.ts'

let pasta: string
let banco: Banco
let servidor: Server
let base: string

// eslint-disable-next-line
type Json = any

async function pedir(caminho: string, { cookie, metodo = 'GET', corpo, tipo = 'application/json' }: { cookie?: string; metodo?: string; corpo?: unknown; tipo?: string } = {}) {
  const r = await fetch(base + caminho, {
    method: metodo,
    headers: { ...(cookie && { cookie }), ...(corpo !== undefined && { 'content-type': tipo }) },
    body: corpo === undefined ? undefined : typeof corpo === 'string' ? corpo : JSON.stringify(corpo),
  })
  const texto = await r.text()
  return { status: r.status, cabecalhos: r.headers, texto, json: (texto.startsWith('{') || texto.startsWith('[') ? JSON.parse(texto) : null) as Json }
}

const entrar = async (email: string, senha = 'senha-de-teste') => (await pedir('/api/entrar', { metodo: 'POST', corpo: { email, senha } })).cabecalhos.get('set-cookie')!.split(';')[0]

/** lê a versão atual e grava por cima */
async function gravar(chave: string, valor: unknown, cookie?: string) {
  const versao = banco.ler(chave).versao
  return pedir(`/api/dados/${chave}`, { metodo: 'PUT', cookie, corpo: { versao, valor } })
}

const membro = (id: string, extra: object = {}) => ({ id, nome: `Pessoa ${id}`, situacao: 'Membro', grupo: '', ministerios: [], telefone: '99999', aniversario: '01-01', endereco: 'Rua X', observacoes: 'sigiloso', desde: 2020, ...extra })

let pastor: string, secretaria: string, ana: string, bia: string

beforeAll(async () => {
  pasta = mkdtempSync(join(tmpdir(), 'igreja-'))
  writeFileSync(join(pasta, 'index.html'), '<html><head></head><body>site</body></html>')
  banco = abrirBanco(':memory:')
  banco.criarUsuario({ email: 'pastor@t.exemplo', nome: 'Pastor', papel: 'pastor', senha: 'senha-de-teste' })
  banco.criarUsuario({ email: 'sec@t.exemplo', nome: 'Sec', papel: 'secretaria', senha: 'senha-de-teste' })
  banco.criarUsuario({ email: 'ana@t.exemplo', nome: 'Ana', papel: 'membro', membro: '1', senha: 'senha-de-teste' })
  banco.criarUsuario({ email: 'bia@t.exemplo', nome: 'Bia', papel: 'membro', membro: '2', senha: 'senha-de-teste' })
  servidor = createServer(criarApp({ banco, site: pasta, fotos: join(pasta, 'fotos') }))
  await new Promise<void>((ok) => servidor.listen(0, '127.0.0.1', ok))
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`
  pastor = await entrar('pastor@t.exemplo')
  secretaria = await entrar('sec@t.exemplo')
  ana = await entrar('ana@t.exemplo')
  bia = await entrar('bia@t.exemplo')

  await gravar('membros', [membro('1', { grupo: 'Centro' }), membro('2', { grupo: 'Sul' }), membro('3')], pastor)
  await gravar('grupos', [{ id: 'g1', nome: 'Centro', lider: '1', local: 'Rua da Casa, 1', bairro: 'Centro' }], pastor)
  await gravar('equipes', [{ id: 'midia', nome: 'Mídia', lider: '1', membros: ['1', '2'], divisoes: [] }, { id: 'louvor', nome: 'Louvor', lider: '3', membros: ['2'], divisoes: [] }], pastor)
  await gravar('escalas-por-equipe', [{ id: 'e1', equipe: 'louvor', culto: 'Domingo', inicio: '2030-01-06T10:00:00.000Z', funcoes: [{ funcao: 'Voz', membro: '2', resposta: 'pendente' }, { funcao: 'Violão', membro: '3', resposta: 'pendente' }] }], pastor)
  await gravar('pedidos', [{ id: 'p1', nome: 'Bia', membro: '2', pedido: 'reservado', privacidade: 'pastoral', orando: 0 }, { id: 'p2', nome: 'Ana', membro: '1', pedido: 'aberto', privacidade: 'igreja', orando: 0, notas: [{ texto: 'interno' }] }], pastor)
  await gravar('visitantes', [{ id: 'v1', nome: 'Visitante', etapa: 'visitou' }], pastor)
})

afterAll(() => {
  servidor.close()
  banco.fechar()
  rmSync(pasta, { recursive: true, force: true })
})

describe('entrada', () => {
  it('recusa senha errada e conta que não existe com a mesma resposta', async () => {
    const a = await pedir('/api/entrar', { metodo: 'POST', corpo: { email: 'ana@t.exemplo', senha: 'errada' } })
    const b = await pedir('/api/entrar', { metodo: 'POST', corpo: { email: 'ninguem@t.exemplo', senha: 'errada' } })
    expect([a.status, b.status, a.json.erro === b.json.erro]).toEqual([401, 401, true])
  })
  it('o cookie de sessão não é lido por script nem vai a outro site', async () => {
    const r = await pedir('/api/entrar', { metodo: 'POST', corpo: { email: 'ana@t.exemplo', senha: 'senha-de-teste' } })
    expect(r.cabecalhos.get('set-cookie')).toMatch(/HttpOnly; SameSite=Strict/)
    expect(r.texto).not.toContain('senha')
  })
  it('recusa envio grande demais', async () => {
    const r = await pedir('/api/dados/banners', { metodo: 'PUT', cookie: pastor, corpo: { versao: 0, valor: ['x'.repeat(3_000_000)] } })
    expect(r.status).toBe(413)
  })
  it('só aceita gravação em JSON', async () => {
    const r = await pedir('/api/dados/banners', { metodo: 'PUT', cookie: pastor, corpo: 'versao=0', tipo: 'application/x-www-form-urlencoded' })
    expect(r.status).toBe(415)
  })
})

describe('leitura', () => {
  it('sem conta não vê pedidos, visitantes, contatos nem endereço de célula', async () => {
    const { dados } = (await pedir('/api/inicio')).json
    expect(Object.keys(dados)).not.toContain('pedidos')
    expect(Object.keys(dados)).not.toContain('visitantes')
    expect(JSON.stringify(dados)).not.toMatch(/99999|sigiloso|Rua da Casa|reservado|Rua X/)
    // o nome do líder aparece no site; os demais membros, não
    expect(dados.membros.valor.map((m: Json) => m.id)).toEqual(['1', '3'])
  })
  it('membro vê o próprio contato e o dos liderados, não o dos outros', async () => {
    const { dados } = (await pedir('/api/inicio', { cookie: bia })).json
    const porId = Object.fromEntries(dados.membros.valor.map((m: Json) => [m.id, m]))
    expect([porId['2'].telefone, porId['1'].telefone, porId['1'].endereco]).toEqual(['99999', '', undefined])
    expect(porId['2'].observacoes).toBeUndefined()
    expect(JSON.stringify(dados)).not.toContain('Rua da Casa')
    expect(dados.visitantes).toBeUndefined()
  })
  it('pedido pastoral: só o pastor e quem pediu', async () => {
    const ids = async (cookie: string) => (await pedir('/api/inicio', { cookie })).json.dados.pedidos.valor.map((p: Json) => p.id)
    expect(await ids(pastor)).toEqual(['p1', 'p2'])
    expect(await ids(secretaria)).toEqual(['p2'])
    expect(await ids(bia)).toEqual(['p1', 'p2'])
    expect(await ids(ana)).toEqual(['p2'])
    expect(JSON.stringify((await pedir('/api/inicio', { cookie: ana })).json)).not.toContain('interno')
  })
})

describe('gravação', () => {
  it('dados da igreja: todos leem, só a equipe grava', async () => {
    expect((await gravar('igreja', { nome: 'Trocada' }, ana)).status).toBe(403)
    expect((await gravar('igreja', { nome: 'Trocada' })).status).toBe(401)
    expect((await gravar('igreja', { nome: 'Igreja da Serra' }, secretaria)).status).toBe(200)
    expect((await pedir('/api/inicio')).json.dados.igreja.valor.nome).toBe('Igreja da Serra')
  })
  it('sem conta ou como membro não mexe no cadastro', async () => {
    expect((await gravar('membros', [], undefined)).status).toBe(401)
    expect((await gravar('membros', [], ana)).status).toBe(403)
    expect((banco.ler('membros').valor as Json[]).length).toBe(3)
  })
  it('quem não tem conta só acrescenta, sem tocar no que existe', async () => {
    const r = await gravar('visitantes', [{ id: 'v1', nome: 'TROCADO' }, { id: 'v2', nome: 'Nova', telefone: '1', primeiraVisita: '2030-01-01', comoConheceu: 'Site', etapa: 'membro', historico: [] }])
    expect(r.status).toBe(200)
    expect(r.texto).not.toContain('Visitante')
    const guardados = banco.ler('visitantes').valor as Json[]
    expect(guardados.map((v) => [v.id, v.nome, v.etapa])).toEqual([['v2', 'Nova', 'visitou'], ['v1', 'Visitante', 'visitou']])
  })
  it('descarta envio público malformado e campos a mais', async () => {
    const antes = (banco.ler('visitantes').valor as Json[]).length
    await gravar('visitantes', [{ id: 'm1', nome: { a: 1 }, telefone: '1', primeiraVisita: 'x', comoConheceu: 'x' }])
    expect((banco.ler('visitantes').valor as Json[]).length).toBe(antes)
    await gravar('visitas', [{ id: 'm2', nome: 'Zé', culto: 'Domingo', pessoas: 1, chegou: 'v1', admin: true }])
    expect(Object.keys((banco.ler('visitas').valor as Json[])[0]).sort()).toEqual(['culto', 'id', 'nome', 'pessoas'])
  })
  it('versão antiga devolve conflito com o valor atual', async () => {
    const r = await pedir('/api/dados/banners', { metodo: 'PUT', cookie: pastor, corpo: { versao: 99, valor: [] } })
    expect([r.status, r.json.versao]).toEqual([409, 0])
  })
  it('secretaria não apaga o pedido pastoral que não enxerga', async () => {
    await gravar('pedidos', [], secretaria)
    expect((banco.ler('pedidos').valor as Json[]).map((p) => p.id)).toEqual(['p1'])
  })
  it('na escala, cada um muda só a própria resposta', async () => {
    const [escala] = banco.ler('escalas-por-equipe').valor as Json[]
    await gravar('escalas-por-equipe', [{ ...escala, culto: 'OUTRO', funcoes: escala.funcoes.map((f: Json) => ({ ...f, resposta: 'confirmado' })) }], bia)
    const [depois] = banco.ler('escalas-por-equipe').valor as Json[]
    expect([depois.culto, ...depois.funcoes.map((f: Json) => f.resposta)]).toEqual(['Domingo', 'confirmado', 'pendente'])
  })
  it('líder cria escala só da própria equipe', async () => {
    const atual = banco.ler('escalas-por-equipe').valor as Json[]
    const nova = (id: string, equipe: string) => ({ id, equipe, culto: 'Domingo', inicio: '2030-01-13T10:00:00.000Z', funcoes: [] })
    await gravar('escalas-por-equipe', [...atual, nova('e2', 'midia'), nova('e3', 'louvor')], ana)
    expect((banco.ler('escalas-por-equipe').valor as Json[]).map((e) => e.id)).toEqual(['e1', 'e2'])
  })
  it('lista pessoal é de cada conta e soma na contagem das outras', async () => {
    await pedir('/api/dados/orando', { metodo: 'PUT', cookie: ana, corpo: { versao: 0, valor: ['p1'] } })
    const de = async (cookie: string) => (await pedir('/api/inicio', { cookie })).json.dados
    expect((await de(bia)).orando.valor).toBeUndefined()
    expect((await de(bia)).pedidos.valor[0].orando).toBe(1)
    expect((await de(ana)).pedidos.valor.length).toBe(0)
  })
})

describe('contas e arquivos', () => {
  it('membro não cria acesso; secretaria não cria pastor', async () => {
    const corpo = { email: 'novo@t.exemplo', nome: 'Novo', papel: 'pastor' }
    expect((await pedir('/api/acessos', { metodo: 'POST', cookie: ana, corpo })).status).toBe(403)
    expect((await pedir('/api/acessos', { metodo: 'POST', cookie: secretaria, corpo })).status).toBe(403)
    const r = await pedir('/api/acessos', { metodo: 'POST', cookie: secretaria, corpo: { ...corpo, papel: 'membro' } })
    expect([r.status, r.json.senha.length]).toEqual([201, 12])
    expect((await pedir('/api/acessos', { cookie: pastor })).texto).not.toContain('senha')
  })
  it('apagar do cadastro tira o acesso ligado a ele', async () => {
    const lista = banco.ler('membros').valor as Json[]
    await gravar('membros', lista.filter((m) => m.id !== '2'), pastor)
    expect((await pedir('/api/inicio', { cookie: bia })).json.usuario).toBeNull()
  })
  it('foto: só a gestão envia e só JPG', async () => {
    const enviar = (cookie: string, corpo: string) => pedir('/api/imagens', { metodo: 'POST', cookie, corpo, tipo: 'image/jpeg' })
    expect((await enviar(ana, 'x')).status).toBe(403)
    expect((await enviar(pastor, '<html>')).status).toBe(415)
  })
  it('foto de pessoa só abre para quem entrou; foto do site abre para todos', async () => {
    const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3])
    const enviar = async (privada: boolean) => (await (await fetch(`${base}/api/imagens${privada ? '?privada=1' : ''}`, { method: 'POST', headers: { cookie: pastor, 'content-type': 'image/jpeg' }, body: jpg })).json() as Json).id as string
    const daPessoa = await enviar(true)
    const doSite = await enviar(false)
    expect((await pedir(`/api/imagens/${daPessoa}`)).status).toBe(404)
    const comLogin = await pedir(`/api/imagens/${daPessoa}`, { cookie: ana })
    expect(comLogin.status).toBe(200)
    expect(comLogin.cabecalhos.get('cache-control')).toContain('private')
    expect((await pedir(`/api/imagens/${doSite}`)).status).toBe(200)
  })
  it('foto de membro enviada como pública vai para a pasta privada ao salvar o cadastro', async () => {
    const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 4, 5, 6])
    const id = (await (await fetch(`${base}/api/imagens`, { method: 'POST', headers: { cookie: pastor, 'content-type': 'image/jpeg' }, body: jpg })).json() as Json).id as string
    expect((await pedir(`/api/imagens/${id}`)).status).toBe(200)
    const lista = banco.ler('membros').valor as Json[]
    await gravar('membros', lista.map((m) => (m.id === '1' ? { ...m, foto: `srv:${id}` } : m)), pastor)
    expect((await pedir(`/api/imagens/${id}`)).status).toBe(404)
    expect((await pedir(`/api/imagens/${id}`, { cookie: ana })).status).toBe(200)
  })
  it('biblioteca de músicas: a gestão grava, membro não altera, sem conta não lê', async () => {
    const musica = { id: 'm1', titulo: 'Teste', tom: 'C', partes: [{ nome: 'Verso', linhas: ['a'] }] }
    expect((await gravar('musicas', [musica], pastor)).status).toBe(200)
    expect((await gravar('musicas', [], ana)).status).toBe(403)
    expect((banco.ler('musicas').valor as Json[]).length).toBe(1)
    expect((await pedir('/api/inicio')).json.dados.musicas?.valor).toBeUndefined()
    expect((await pedir('/api/inicio', { cookie: secretaria })).json.dados.musicas.valor).toHaveLength(1)
  })
  it('telão ao vivo: só a equipe ouve e troca, e o servidor limpa o que chega', async () => {
    expect((await pedir('/api/culto/sinal')).status).toBe(401)
    expect((await pedir('/api/culto/sinal', { cookie: ana })).status).toBe(403)
    expect((await pedir('/api/culto/sinal', { metodo: 'POST', cookie: ana, corpo: { slide: null } })).status).toBe(403)

    const ouvir = await fetch(`${base}/api/culto/sinal`, { headers: { cookie: secretaria } })
    expect(ouvir.headers.get('content-type')).toBe('text/event-stream')
    const leitor = ouvir.body!.getReader()
    const proximo = async () => {
      let lido = ''
      while (!lido.includes('\n\n')) lido += new TextDecoder().decode((await leitor.read()).value)
      return JSON.parse(/data: (.*)/.exec(lido)![1]) as Json
    }
    expect((await proximo()).slide).toBeNull()

    const enviado = { slide: { linhas: ['Graça', 42], rodape: 'Hino', intruso: 'x' }, escuro: 'sim', posicao: { item: 'a', indice: 2 }, extra: 1 }
    expect((await pedir('/api/culto/sinal', { metodo: 'POST', cookie: pastor, corpo: enviado })).status).toBe(200)
    expect(await proximo()).toEqual({ slide: { linhas: ['Graça'], rodape: 'Hino' }, escuro: false, tela: null, seguinte: null, posicao: { item: 'a', indice: 2 }, id: null })
    await leitor.cancel()

    // quem abre o telão depois recebe o que já está no ar
    const depois = await fetch(`${base}/api/culto/sinal`, { headers: { cookie: pastor } })
    const r2 = depois.body!.getReader()
    const primeiro = new TextDecoder().decode((await r2.read()).value)
    expect(primeiro).toContain('Graça')
    await r2.cancel()
  })
  it('apagar uma conta apaga também o que só ela guardava', async () => {
    const id = banco.criarUsuario({ email: 'some@t.exemplo', nome: 'Some', papel: 'membro', senha: 'senha-de-teste' })
    const quem = await entrar('some@t.exemplo')
    expect((await pedir('/api/dados/inscricoes', { metodo: 'PUT', cookie: quem, corpo: { versao: 0, valor: ['batismo'] } })).status).toBe(200)
    expect(banco.ler(`u:${id}:inscricoes`).versao).toBe(1)
    expect((await pedir(`/api/acessos/${id}`, { metodo: 'DELETE', cookie: pastor })).status).toBe(200)
    expect(banco.ler(`u:${id}:inscricoes`).versao).toBe(0)
  })
  it('entrega o site com a marca do servidor e não sai da pasta', async () => {
    expect((await pedir('/igreja')).texto).toContain(MARCA_DO_SERVIDOR)
    for (const caminho of ['/..%2f..%2fpackage.json', '/%2e%2e/%2e%2e/package.json', '/assets/..%5c..%5cpackage.json']) {
      expect((await pedir(caminho)).texto).toContain('site')
    }
  })
  it('limita tentativas de senha', async () => {
    let status = 0
    for (let i = 0; i < 12; i++) status = (await pedir('/api/entrar', { metodo: 'POST', corpo: { email: 'x@t.exemplo', senha: 'y' } })).status
    expect(status).toBe(429)
  })
})
