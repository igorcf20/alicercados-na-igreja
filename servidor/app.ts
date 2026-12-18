/*
  API e arquivos do site num processo só, sem dependências.

  GET  /api/inicio            quem está logado e tudo o que essa pessoa pode ver
  PUT  /api/dados/:chave      { versao, valor }
  POST /api/entrar | /api/sair | /api/senha
  GET  /api/acessos           contas (só gestão); POST cria; DELETE /api/acessos/:id
  POST /api/imagens           foto JPG (só gestão); GET /api/imagens/:id
  GET  /api/culto/sinal       o que está no telão, ao vivo (eventos do servidor; só gestão)
  POST /api/culto/sinal       troca o que está no telão (só gestão)
*/
import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { extname, join, normalize, sep } from 'node:path'
import { PAPEIS, senhaProvisoria, type Banco } from './banco.ts'
import { gestao, gravar, PESSOAIS, VAZIO, ver, type Papel, type Quem } from './regras.ts'
import { limparSinal, SINAL_VAZIO } from './sinal.ts'

const COOKIE = 'sessao'
const CORPO_MAXIMO = 2_000_000
const FOTO_MAXIMA = 5_000_000
const TIPOS: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
}
export const MARCA_DO_SERVIDOR = '<meta name="alicercados-servidor" content="1">'

class Recusa extends Error {
  status: number
  constructor(status: number, mensagem: string) {
    super(mensagem)
    this.status = status
  }
}

function responder(res: ServerResponse, status: number, corpo: unknown, cabecalhos: Record<string, string> = {}) {
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store', ...cabecalhos })
  res.end(JSON.stringify(corpo))
}

function receber(req: IncomingMessage, limite: number) {
  return new Promise<Buffer>((ok, falha) => {
    const partes: Buffer[] = []
    let total = 0
    req.on('data', (p: Buffer) => {
      total += p.length
      // o que passa do limite é lido e jogado fora, para a recusa ainda chegar a quem enviou
      if (total <= limite) partes.push(p)
      else if (total > limite * 4) req.destroy()
      else falha(new Recusa(413, 'Envio grande demais.'))
    })
    req.on('end', () => ok(Buffer.concat(partes)))
    req.on('error', falha)
  })
}

async function corpo(req: IncomingMessage): Promise<Record<string, unknown>> {
  // exigir JSON impede que um formulário de outro site dispare gravações
  if (!req.headers['content-type']?.startsWith('application/json')) throw new Recusa(415, 'Envie JSON.')
  try {
    const dados = JSON.parse((await receber(req, CORPO_MAXIMO)).toString('utf8'))
    if (dados && typeof dados === 'object') return dados
  } catch (e) {
    if (e instanceof Recusa) throw e
  }
  throw new Recusa(400, 'JSON inválido.')
}

const tokenDe = (req: IncomingMessage) => new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`).exec(req.headers.cookie ?? '')?.[1]

const FORMATOS: Record<string, { extensao: string; assinatura: number[] }> = {
  'image/jpeg': { extensao: 'jpg', assinatura: [0xff, 0xd8] },
  'image/png': { extensao: 'png', assinatura: [0x89, 0x50, 0x4e, 0x47] },
}

export function criarApp({ banco, site, fotos, atrasDeProxy = false }: { banco: Banco; site: string; fotos: string; atrasDeProxy?: boolean }) {
  // contagem em memória: tentativas de senha e envios sem conta, por endereço
  const contagens = new Map<string, { vezes: number; ate: number }>()
  function limitar(chave: string, maximo: number, janela = 15 * 60_000) {
    const agora = Date.now()
    if (contagens.size > 5000) for (const [k, c] of contagens) if (c.ate < agora) contagens.delete(k)
    const c = contagens.get(chave)
    if (!c || c.ate < agora) return void contagens.set(chave, { vezes: 1, ate: agora + janela })
    if (++c.vezes > maximo) throw new Recusa(429, 'Muitas tentativas. Espere alguns minutos.')
  }
  const endereco = (req: IncomingMessage) => (atrasDeProxy && String(req.headers['x-real-ip'] ?? '')) || req.socket.remoteAddress || '?'

  const ler = (chave: string) => banco.ler(chave).valor

  // o telão ao vivo: fica só em memória; ao reiniciar o servidor, o telão volta vazio
  let sinalDoTelao = JSON.stringify(SINAL_VAZIO)
  const telas = new Set<ServerResponse>()
  const transmitir = () => telas.forEach((t) => t.write(`data: ${sinalDoTelao}\n\n`))
  // um comentário a cada 25 s mantém a conexão aberta através do proxy
  const pulso = setInterval(() => telas.forEach((t) => t.write(': pulso\n\n')), 25_000)
  pulso.unref()

  /** a foto da ficha de um membro fica na pasta privada, mesmo a enviada antes dessa regra existir */
  function protegerFotosDeMembros() {
    const membros = ler('membros')
    if (!Array.isArray(membros)) return
    for (const m of membros as { foto?: unknown }[]) {
      const id = typeof m.foto === 'string' ? /^srv:([0-9a-f-]{36})$/.exec(m.foto)?.[1] : undefined
      if (!id) continue
      for (const f of Object.values(FORMATOS)) {
        const aberta = join(fotos, `${id}.${f.extensao}`)
        if (!existsSync(aberta)) continue
        mkdirSync(join(fotos, 'privadas'), { recursive: true })
        renameSync(aberta, join(fotos, 'privadas', `${id}.${f.extensao}`))
      }
    }
  }
  protegerFotosDeMembros()

  const cookie = (req: IncomingMessage, token: string, segundos: number) => {
    const seguro = atrasDeProxy && req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''
    return `${COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${segundos}${seguro}`
  }

  const chavePessoal = (u: Quem, chave: string) => (u && PESSOAIS.includes(chave) ? `u:${u.id}:${chave}` : null)

  /** quantas outras contas marcaram este item numa lista pessoal (orações, inscrições, avisos lidos) */
  function marcados(chave: string, quem: Quem) {
    const mapa = new Map<string, string[]>()
    for (const u of banco.usuarios()) {
      if (u.id === quem?.id) continue
      for (const id of (ler(`u:${u.id}:${chave}`) as string[] | undefined) ?? []) mapa.set(id, [...(mapa.get(id) ?? []), u.membro ?? `conta-${u.id}`])
    }
    return mapa
  }

  type Item = Record<string, unknown> & { id: string }
  /** soma nas contagens o que as outras pessoas marcaram; `tirar` desfaz antes de gravar */
  function comContagens(chave: string, valor: unknown, u: Quem, sinal: 1 | -1) {
    if (chave === 'pedidos' && Array.isArray(valor)) {
      const oram = marcados('orando', u)
      return valor.map((p: Item) => ({ ...p, orando: Math.max(0, Number(p.orando ?? 0) + sinal * (oram.get(p.id)?.length ?? 0)) }))
    }
    if (chave === 'avisos' && Array.isArray(valor) && gestao(u)) {
      const leram = marcados('avisos-lidos', u)
      return valor.map((a: Item) => {
        const outros = leram.get(a.id) ?? []
        const ja = (a.lidoPor as string[] | undefined) ?? []
        const lidoPor = sinal > 0 ? [...new Set([...ja, ...outros])] : ja.filter((id) => !outros.includes(id))
        return { ...a, lidoPor: lidoPor.length ? lidoPor : undefined }
      })
    }
    if (chave === 'eventos-editados' && valor && typeof valor === 'object') {
      const inscritos = marcados('inscricoes', u)
      return Object.fromEntries(
        Object.entries(valor as Record<string, Item>).map(([id, e]) => [id, e.vagas && inscritos.has(id) ? { ...e, inscritos: Math.max(0, Number(e.inscritos ?? 0) + sinal * inscritos.get(id)!.length) } : e]),
      )
    }
    return valor
  }

  /** o que a pessoa vê numa chave, com a versão do que está guardado */
  function visao(chave: string, u: Quem) {
    const pessoal = chavePessoal(u, chave)
    if (pessoal) {
      const g = banco.ler(pessoal)
      return g.versao ? g : { valor: undefined, versao: 0 }
    }
    const valor = ver(chave, u, ler)
    return valor === undefined ? undefined : { valor: comContagens(chave, valor, u, 1), versao: banco.ler(chave).versao }
  }

  function tudo(u: Quem) {
    const chaves = [...Object.keys(VAZIO), ...(u ? PESSOAIS : [])]
    const dados = Object.fromEntries(chaves.flatMap((c) => (visao(c, u) ? [[c, visao(c, u)]] : [])))
    return { usuario: u, dados }
  }

  async function api(req: IncomingMessage, res: ServerResponse, caminho: string, u: Quem) {
    const rota = `${req.method} ${caminho}`

    if (rota === 'GET /api/inicio') return responder(res, 200, tudo(u))

    if (rota === 'POST /api/entrar') {
      limitar(`entrar:${endereco(req)}`, 10)
      const { email, senha } = await corpo(req)
      const conta = typeof email === 'string' && typeof senha === 'string' ? banco.senhaConfere(email, senha) : null
      if (!conta) throw new Recusa(401, 'E-mail ou senha não conferem.')
      return responder(res, 200, { usuario: conta }, { 'set-cookie': cookie(req, banco.abrirSessao(conta.id), 30 * 86_400) })
    }

    if (rota === 'POST /api/sair') {
      await corpo(req)
      const token = tokenDe(req)
      if (token) banco.fecharSessao(token)
      return responder(res, 200, {}, { 'set-cookie': cookie(req, '', 0) })
    }

    if (req.method === 'PUT' && caminho.startsWith('/api/dados/')) {
      const chave = caminho.slice('/api/dados/'.length)
      const { versao, valor } = await corpo(req)
      if (!u) limitar(`anonimo:${endereco(req)}`, 30)

      const pessoal = chavePessoal(u, chave)
      if (!pessoal && !(chave in VAZIO)) throw new Recusa(404, 'Chave desconhecida.')
      const guardada = banco.ler(pessoal ?? chave)
      if (guardada.versao !== versao) return responder(res, 409, visao(chave, u) ?? { valor: VAZIO[chave], versao: guardada.versao })

      if (pessoal) {
        if (valor === undefined || JSON.stringify(valor).length > 200_000) throw new Recusa(400, 'Valor inválido.')
        banco.escrever(pessoal, valor)
      } else {
        const resultado = gravar(chave, u, comContagens(chave, valor, u, -1), ler)
        if (!resultado) throw new Recusa(u ? 403 : 401, 'Sem permissão para essa mudança.')
        banco.escrever(chave, resultado.valor)
        if (chave === 'membros') {
          banco.soltarMembrosAusentes(new Set((resultado.valor as Item[]).map((m) => m.id)))
          protegerFotosDeMembros()
        }
      }
      return responder(res, 200, visao(chave, u) ?? { valor: VAZIO[chave], versao: banco.ler(chave).versao })
    }

    if (!u) throw new Recusa(401, 'Entre para continuar.')

    if (caminho === '/api/culto/sinal') {
      if (!gestao(u)) throw new Recusa(403, 'Só a equipe opera o telão.')
      if (req.method === 'GET') {
        res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store, no-transform', connection: 'keep-alive', 'x-accel-buffering': 'no' })
        res.write(`retry: 2000\ndata: ${sinalDoTelao}\n\n`)
        telas.add(res)
        req.on('close', () => telas.delete(res))
        return
      }
      if (req.method === 'POST') {
        limitar(`sinal:${u.id}`, 600, 60_000)
        const limpo = limparSinal(await corpo(req))
        if (!limpo) throw new Recusa(400, 'Sinal inválido.')
        sinalDoTelao = JSON.stringify(limpo)
        transmitir()
        return responder(res, 200, {})
      }
    }

    if (rota === 'POST /api/senha') {
      limitar(`senha:${u.id}`, 10)
      const { atual, nova } = await corpo(req)
      if (typeof atual !== 'string' || !banco.senhaConfere(u.email, atual)) throw new Recusa(403, 'A senha atual não confere.')
      if (typeof nova !== 'string' || nova.length < 10) throw new Recusa(400, 'A nova senha precisa de 10 caracteres ou mais.')
      banco.trocarSenha(u.id, nova)
      return responder(res, 200, {}, { 'set-cookie': cookie(req, banco.abrirSessao(u.id), 30 * 86_400) })
    }

    if (rota === 'POST /api/imagens') {
      if (!gestao(u)) throw new Recusa(403, 'Só a gestão envia fotos.')
      // foto de pessoa (ficha de membro) vai para a pasta privada: só abre para quem entrou
      const privada = new URL(req.url ?? '/', 'http://local').searchParams.get('privada') === '1'
      const formato = FORMATOS[req.headers['content-type'] ?? '']
      if (!formato) throw new Recusa(415, 'Envie um JPG ou PNG.')
      const bytes = await receber(req, FOTO_MAXIMA)
      if (!formato.assinatura.every((b, i) => bytes[i] === b)) throw new Recusa(415, 'O arquivo não é a imagem que diz ser.')
      const id = randomUUID()
      const destino = privada ? join(fotos, 'privadas') : fotos
      mkdirSync(destino, { recursive: true })
      writeFileSync(join(destino, `${id}.${formato.extensao}`), bytes)
      return responder(res, 201, { id })
    }

    // daqui para baixo, só a gestão cuida das contas
    if (caminho === '/api/acessos' || caminho.startsWith('/api/acessos/')) {
      if (!gestao(u)) throw new Recusa(403, 'Só a gestão cuida dos acessos.')
      if (rota === 'GET /api/acessos') return responder(res, 200, banco.usuarios())

      if (rota === 'POST /api/acessos') {
        const { email, nome, papel, membro } = await corpo(req)
        if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) throw new Recusa(400, 'Informe um e-mail válido.')
        if (typeof nome !== 'string' || !nome.trim()) throw new Recusa(400, 'Informe o nome.')
        if (!PAPEIS.includes(papel as Papel)) throw new Recusa(400, 'Papel desconhecido.')
        if (papel === 'pastor' && u.papel !== 'pastor') throw new Recusa(403, 'Só o pastor cria outro acesso de pastor.')
        if (banco.usuarios().some((c) => c.email === email.trim().toLowerCase())) throw new Recusa(409, 'Já existe um acesso com esse e-mail.')
        const senha = senhaProvisoria()
        banco.criarUsuario({ email, nome, papel: papel as Papel, membro: typeof membro === 'string' && membro ? membro : null, senha })
        return responder(res, 201, { senha })
      }

      const alvo = banco.usuarioPorId(Number(caminho.split('/')[3]))
      if (!alvo) throw new Recusa(404, 'Acesso não encontrado.')
      if (alvo.papel === 'pastor' && u.papel !== 'pastor') throw new Recusa(403, 'Só o pastor mexe em um acesso de pastor.')
      if (req.method === 'DELETE') {
        if (alvo.id === u.id) throw new Recusa(400, 'Você não pode remover o próprio acesso.')
        banco.removerUsuario(alvo.id)
        return responder(res, 200, {})
      }
      if (req.method === 'POST' && caminho.endsWith('/senha')) {
        await corpo(req)
        const senha = senhaProvisoria()
        banco.trocarSenha(alvo.id, senha)
        return responder(res, 200, { senha })
      }
    }

    throw new Recusa(404, 'Endereço desconhecido.')
  }

  function arquivo(res: ServerResponse, caminho: string) {
    const relativo = normalize(decodeURIComponent(caminho)).replace(/^([/\\]|\.\.)+/, '')
    let alvo = join(site, relativo)
    if (!alvo.startsWith(site + sep) || !existsSync(alvo) || statSync(alvo).isDirectory()) alvo = join(site, 'index.html')
    if (!existsSync(alvo)) return responder(res, 503, { erro: 'Rode "npm run build" antes de iniciar o servidor.' })
    const tipo = extname(alvo)
    const bytes = readFileSync(alvo)
    res.writeHead(200, {
      'content-type': TIPOS[tipo] ?? 'application/octet-stream',
      'cache-control': caminho.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
    })
    // a marca avisa as telas de que os dados vêm do servidor, e não do navegador
    res.end(tipo === '.html' ? bytes.toString('utf8').replace('<head>', `<head>${MARCA_DO_SERVIDOR}`) : bytes)
  }

  return async function atender(req: IncomingMessage, res: ServerResponse) {
    res.setHeader('x-content-type-options', 'nosniff')
    res.setHeader('x-frame-options', 'DENY')
    res.setHeader('referrer-policy', 'strict-origin-when-cross-origin')
    try {
      const caminho = new URL(req.url ?? '/', 'http://local').pathname
      const foto = /^\/api\/imagens\/([0-9a-f-]{36})$/.exec(caminho)
      if (req.method === 'GET' && foto) {
        const procurar = (pasta: string) =>
          Object.entries(FORMATOS)
            .map(([tipo, f]) => [tipo, join(pasta, `${foto[1]}.${f.extensao}`)] as const)
            .find(([, a]) => existsSync(a))
        const publica = procurar(fotos)
        // foto privada sem login responde igual a uma que não existe, para não revelar que existe
        const tokenDaFoto = publica ? undefined : tokenDe(req)
        const privada = publica ? undefined : tokenDaFoto && banco.daSessao(tokenDaFoto) ? procurar(join(fotos, 'privadas')) : undefined
        const [tipo, alvo] = publica ?? privada ?? ['', '']
        if (!alvo) throw new Recusa(404, 'Foto não encontrada.')
        res.writeHead(200, { 'content-type': tipo, 'cache-control': publica ? 'public, max-age=31536000, immutable' : 'private, max-age=86400' })
        return void res.end(readFileSync(alvo))
      }
      const token = tokenDe(req)
      if (caminho.startsWith('/api/')) return await api(req, res, caminho, token ? banco.daSessao(token) : null)
      return arquivo(res, caminho)
    } catch (e) {
      if (res.headersSent || res.destroyed) return void res.end()
      if (e instanceof Recusa) return responder(res, e.status, { erro: e.message })
      console.error(e)
      responder(res, 500, { erro: 'Algo falhou no servidor.' })
    }
  }
}
