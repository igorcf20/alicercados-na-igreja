/*
  Um arquivo SQLite guarda tudo: contas, sessões, coleções e fotos.
  Fazer backup é copiar a pasta de dados.
*/
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import type { Papel, Usuario } from './regras.ts'

export const PAPEIS: Papel[] = ['pastor', 'secretaria', 'membro']
const DURACAO_DA_SESSAO = 30 * 86_400_000

const resumo = (texto: string) => createHash('sha256').update(texto).digest('hex')

export function guardarSenha(senha: string) {
  const sal = randomBytes(16)
  return `${sal.toString('hex')}:${scryptSync(senha, sal, 64).toString('hex')}`
}

export function confereSenha(senha: string, guardada: string) {
  const [sal, hash] = guardada.split(':')
  return timingSafeEqual(scryptSync(senha, Buffer.from(sal, 'hex'), 64), Buffer.from(hash, 'hex'))
}

/** senha provisória sem caracteres que se confundem (0 e O, 1, l e I) */
export function senhaProvisoria() {
  const letras = 'abcdefghjkmnpqrstuvwxyz23456789'
  return Array.from(randomBytes(12), (b) => letras[b % letras.length]).join('')
}

export function abrirBanco(pasta: string) {
  if (pasta !== ':memory:') mkdirSync(pasta, { recursive: true })
  const db = new DatabaseSync(pasta === ':memory:' ? pasta : join(pasta, 'igreja.db'))
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      nome TEXT NOT NULL,
      papel TEXT NOT NULL,
      membro TEXT,
      senha TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessoes (
      token TEXT PRIMARY KEY,
      usuario INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
      expira INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS colecoes (
      chave TEXT PRIMARY KEY,
      valor TEXT NOT NULL,
      versao INTEGER NOT NULL
    );
  `)

  const sql = (texto: string) => db.prepare(texto)
  const publico = (l: Record<string, unknown>): Usuario => ({ id: Number(l.id), nome: String(l.nome), email: String(l.email), papel: l.papel as Papel, membro: (l.membro as string | null) ?? null })

  return {
    fechar: () => db.close(),

    ler(chave: string): { valor: unknown; versao: number } {
      const l = sql('SELECT valor, versao FROM colecoes WHERE chave = ?').get(chave) as { valor: string; versao: number } | undefined
      return l ? { valor: JSON.parse(l.valor), versao: Number(l.versao) } : { valor: undefined, versao: 0 }
    },
    escrever(chave: string, valor: unknown) {
      sql('INSERT INTO colecoes (chave, valor, versao) VALUES (?, ?, 1) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor, versao = versao + 1').run(chave, JSON.stringify(valor))
    },

    usuarios: () => (sql('SELECT * FROM usuarios ORDER BY nome').all() as Record<string, unknown>[]).map(publico),
    usuarioPorId(id: number) {
      const l = sql('SELECT * FROM usuarios WHERE id = ?').get(id) as Record<string, unknown> | undefined
      return l ? publico(l) : null
    },
    /** cria a conta e devolve o id; falha se o e-mail já existe */
    criarUsuario(u: { email: string; nome: string; papel: Papel; membro?: string | null; senha: string }) {
      return Number(sql('INSERT INTO usuarios (email, nome, papel, membro, senha) VALUES (?, ?, ?, ?, ?)').run(u.email.trim().toLowerCase(), u.nome.trim(), u.papel, u.membro ?? null, guardarSenha(u.senha)).lastInsertRowid)
    },
    trocarSenha(id: number, senha: string) {
      sql('UPDATE usuarios SET senha = ? WHERE id = ?').run(guardarSenha(senha), id)
      sql('DELETE FROM sessoes WHERE usuario = ?').run(id)
    },
    /** apaga a conta e, junto, o que só ela guardava (inscrições, avisos lidos, agenda pessoal...) */
    removerUsuario(id: number) {
      sql("DELETE FROM colecoes WHERE chave LIKE ?").run(`u:${id}:%`)
      sql('DELETE FROM usuarios WHERE id = ?').run(id)
    },
    /** quem foi apagado do cadastro perde o vínculo e sai; um id reaproveitado não herda a conta */
    soltarMembrosAusentes(ids: Set<string>) {
      for (const u of this.usuarios()) {
        if (!u.membro || ids.has(u.membro)) continue
        sql('UPDATE usuarios SET membro = NULL WHERE id = ?').run(u.id)
        sql('DELETE FROM sessoes WHERE usuario = ?').run(u.id)
      }
    },
    senhaConfere(email: string, senha: string) {
      const l = sql('SELECT * FROM usuarios WHERE email = ?').get(email.trim().toLowerCase()) as Record<string, unknown> | undefined
      // compara mesmo sem conta, para o tempo de resposta não revelar quais e-mails existem
      const ok = confereSenha(senha, l ? String(l.senha) : SENHA_DE_NINGUEM)
      return l && ok ? publico(l) : null
    },

    abrirSessao(usuario: number) {
      const token = randomBytes(32).toString('base64url')
      sql('DELETE FROM sessoes WHERE expira < ?').run(Date.now())
      sql('INSERT INTO sessoes (token, usuario, expira) VALUES (?, ?, ?)').run(resumo(token), usuario, Date.now() + DURACAO_DA_SESSAO)
      return token
    },
    daSessao(token: string) {
      const l = sql('SELECT u.* FROM sessoes s JOIN usuarios u ON u.id = s.usuario WHERE s.token = ? AND s.expira > ?').get(resumo(token), Date.now()) as Record<string, unknown> | undefined
      return l ? publico(l) : null
    },
    fecharSessao: (token: string) => void sql('DELETE FROM sessoes WHERE token = ?').run(resumo(token)),
  }
}

const SENHA_DE_NINGUEM = guardarSenha(randomBytes(16).toString('hex'))

export type Banco = ReturnType<typeof abrirBanco>
