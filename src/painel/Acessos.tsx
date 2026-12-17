import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Campo, Etiqueta } from '../componentes/ui'
import { usuario } from '../lib/armazem'
import { useMembros } from '../lib/dados'
import { chamar } from '../lib/servidor'
import type { Usuario } from '../../servidor/regras'

const PAPEL = { pastor: 'Pastor', secretaria: 'Secretaria', membro: 'Membro' } as const

/** Quem pode entrar no sistema. A senha provisória aparece uma única vez. */
export function Acessos() {
  const { membros, porId } = useMembros()
  const [contas, setContas] = useState<Usuario[] | null>(null)
  const [erro, setErro] = useState('')
  const [senha, setSenha] = useState<{ email: string; senha: string } | null>(null)
  const [membro, setMembro] = useState('')
  const [apagar, setApagar] = useState(0)

  const carregar = () => chamar<Usuario[]>('/api/acessos', 'GET').then(setContas, (f: Error) => setErro(f.message))
  useEffect(() => {
    void carregar()
  }, [])

  const fazer = (acao: () => Promise<unknown>) => {
    setErro('')
    setSenha(null)
    acao().then(carregar, (f: Error) => setErro(f.message))
  }

  function criar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const dados = Object.fromEntries(new FormData(form)) as Record<string, string>
    fazer(async () => {
      const r = await chamar<{ senha: string }>('/api/acessos', 'POST', dados)
      setSenha({ email: dados.email, senha: r.senha })
      setMembro('')
      form.reset()
    })
  }

  return (
    <div className="grid gap-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Acessos</h1>
          <p className="text-suave">Contas que entram no painel e no portal do membro.</p>
        </div>
        <Link to="/entrar" className="botao botao-contorno">Minha conta</Link>
      </header>

      {senha && (
        <div role="status" className="cartao grid gap-1 bg-ok-fundo p-5">
          <p className="font-semibold">Acesso de {senha.email}</p>
          <p>Senha provisória: <code className="num text-lg font-semibold select-all">{senha.senha}</code></p>
          <p className="text-sm text-suave">Copie agora, ela não aparece de novo. A pessoa troca em "Minha conta".</p>
        </div>
      )}
      {erro && <p role="alert" className="text-erro">{erro}</p>}

      <form onSubmit={criar} className="cartao grid gap-4 p-5 md:grid-cols-2 md:p-6">
        <h2 className="text-lg font-semibold md:col-span-2">Novo acesso</h2>
        <Campo rotulo="Pessoa do cadastro" id="membro">
          <select id="membro" name="membro" value={membro} onChange={(e) => setMembro(e.target.value)} className="campo">
            <option value="">Sem ligação com o cadastro</option>
            {[...membros].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')).map((m) => (
              <option key={m.id} value={m.id}>{m.nome}</option>
            ))}
          </select>
        </Campo>
        <Campo rotulo="Tipo de acesso" id="papel">
          <select id="papel" name="papel" defaultValue="membro" className="campo">
            <option value="membro">Membro: só o portal</option>
            <option value="secretaria">Secretaria: painel, sem pedidos pastorais</option>
            {usuario?.papel === 'pastor' && <option value="pastor">Pastor: tudo</option>}
          </select>
        </Campo>
        <Campo rotulo="Nome" id="nome">
          <input id="nome" name="nome" key={membro} defaultValue={porId(membro)?.nome ?? ''} required className="campo" />
        </Campo>
        <Campo rotulo="E-mail" id="email-novo">
          <input id="email-novo" name="email" type="email" key={`e${membro}`} defaultValue={porId(membro)?.email ?? ''} required className="campo" />
        </Campo>
        <button className="botao botao-cheio justify-self-start md:col-span-2">Criar acesso</button>
      </form>

      <section aria-labelledby="t-contas">
        <h2 id="t-contas" className="text-lg font-semibold">Contas</h2>
        {contas === null ? (
          <div className="esqueleto mt-4 h-24" />
        ) : (
          <ul className="mt-4 grid gap-2">
            {contas.map((c) => (
              <li key={c.id} className="cartao flex flex-wrap items-center gap-3 p-4">
                <div className="min-w-0 flex-1 basis-52">
                  <p className="truncate font-semibold">{c.nome}</p>
                  <p className="truncate text-sm text-suave">{c.email}</p>
                </div>
                <Etiqueta tom={c.papel === 'membro' ? 'neutro' : 'primaria'}>{PAPEL[c.papel]}</Etiqueta>
                {(usuario?.papel === 'pastor' || c.papel !== 'pastor') && c.id !== usuario?.id && (
                  <>
                    <button type="button" className="botao botao-quieto" onClick={() => fazer(async () => setSenha({ email: c.email, ...(await chamar<{ senha: string }>(`/api/acessos/${c.id}/senha`)) }))}>
                      Senha nova
                    </button>
                    <button type="button" className="botao botao-quieto text-erro" onClick={() => (apagar === c.id ? fazer(() => chamar(`/api/acessos/${c.id}`, 'DELETE')) : setApagar(c.id))}>
                      {apagar === c.id ? 'Confirmar remoção' : 'Remover'}
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
