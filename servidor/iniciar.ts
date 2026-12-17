/*
  npm run servidor
  Variáveis: PORTA (3000), ENDERECO (127.0.0.1), DADOS (./dados), PROXY=1 atrás de um Nginx com HTTPS.
*/
import { createServer } from 'node:http'
import { join, resolve } from 'node:path'
import { criarApp } from './app.ts'
import { abrirBanco, senhaProvisoria } from './banco.ts'

const raiz = resolve(import.meta.dirname, '..')
const pasta = resolve(process.env.DADOS ?? join(raiz, 'dados'))
const porta = Number(process.env.PORTA ?? 3000)
const endereco = process.env.ENDERECO ?? '127.0.0.1'
const banco = abrirBanco(pasta)

const [comando, email, nome] = process.argv.slice(2)
if (comando === 'criar-pastor') {
  if (!email || !nome) {
    console.error('Uso: npm run criar-pastor -- email@exemplo.com "Nome da pessoa"')
    process.exit(1)
  }
  const senha = senhaProvisoria()
  banco.criarUsuario({ email, nome, papel: 'pastor', senha })
  console.log(`Acesso de pastor criado para ${email}.\nSenha provisória: ${senha}\nTroque no primeiro acesso.`)
  banco.fechar()
  process.exit(0)
}

createServer(criarApp({ banco, site: join(raiz, 'dist'), fotos: join(pasta, 'fotos'), atrasDeProxy: process.env.PROXY === '1' })).listen(porta, endereco, () => {
  console.log(`Alicerçados na Igreja em http://${endereco}:${porta}`)
  if (!banco.usuarios().length) console.log('Ainda não há contas. Crie a primeira: npm run criar-pastor -- email@exemplo.com "Nome"')
})
