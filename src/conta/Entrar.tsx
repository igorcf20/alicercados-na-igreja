import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Marca } from '../componentes/Marca'
import { Campo } from '../componentes/ui'
import { useIgreja } from '../lib/cadastroIgreja'
import { usuario } from '../lib/armazem'
import { limparRascunhos } from '../lib/rascunho'
import { chamar } from '../lib/servidor'

const destinoPadrao = () => (usuario?.papel === 'membro' ? '/membro' : '/painel')

/** Entrada, troca de senha e saída. Recarrega a página ao mudar de conta, para nada de outra pessoa ficar na tela. */
export default function Entrar() {
  const igreja = useIgreja()
  const { state } = useLocation()
  const voltarPara = (state as { de?: string } | null)?.de
  const [erro, setErro] = useState('')
  const [feito, setFeito] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(e: FormEvent<HTMLFormElement>, acao: (dados: Record<string, string>) => Promise<unknown>) {
    e.preventDefault()
    const form = e.currentTarget
    setErro('')
    setFeito('')
    setEnviando(true)
    try {
      await acao(Object.fromEntries(new FormData(form)) as Record<string, string>)
      form.reset()
    } catch (falha) {
      setErro((falha as Error).message)
    }
    setEnviando(false)
  }

  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-sm content-center gap-6 px-5 py-10">
      <Link to="/igreja" aria-label={`${igreja.nome}, site`}>
        <Marca nome={igreja.nome} logo={igreja.logo} className="text-lg text-primaria" />
      </Link>

      {!usuario ? (
        <form
          className="grid gap-4"
          onSubmit={(e) =>
            enviar(e, async (dados) => {
              const { usuario: conta } = await chamar<{ usuario: { papel: string } }>('/api/entrar', 'POST', dados)
              window.location.assign(voltarPara ?? (conta.papel === 'membro' ? '/membro' : '/painel'))
            })
          }
        >
          <h1 className="text-3xl font-semibold">Entrar</h1>
          <Campo rotulo="E-mail" id="email">
            <input id="email" name="email" type="email" autoComplete="username" required className="campo" />
          </Campo>
          <Campo rotulo="Senha" id="senha">
            <input id="senha" name="senha" type="password" autoComplete="current-password" required className="campo" />
          </Campo>
          {erro && <p role="alert" className="text-sm text-erro">{erro}</p>}
          <button className="botao botao-cheio" disabled={enviando}>{enviando ? 'Entrando...' : 'Entrar'}</button>
          <p className="text-sm text-suave">Não tem acesso ou esqueceu a senha? Peça à secretaria da igreja.</p>
        </form>
      ) : (
        <>
          <header>
            <h1 className="text-3xl font-semibold">Sua conta</h1>
            <p className="text-suave">{usuario.nome} · {usuario.email}</p>
          </header>
          {usuario.papel === 'membro' && !usuario.membro && <p className="text-erro">Sua conta ainda não está ligada ao cadastro de membros. Fale com a secretaria.</p>}
          <Link to={destinoPadrao()} className="botao botao-cheio">Ir para o sistema</Link>
          <form
            className="cartao grid gap-4 p-5"
            onSubmit={(e) =>
              enviar(e, async (dados) => {
                await chamar('/api/senha', 'POST', dados)
                setFeito('Senha trocada.')
              })
            }
          >
            <h2 className="text-lg font-semibold">Trocar senha</h2>
            <input type="hidden" autoComplete="username" value={usuario.email} readOnly />
            <Campo rotulo="Senha atual" id="atual">
              <input id="atual" name="atual" type="password" autoComplete="current-password" required className="campo" />
            </Campo>
            <Campo rotulo="Nova senha (10 caracteres ou mais)" id="nova">
              <input id="nova" name="nova" type="password" autoComplete="new-password" minLength={10} required className="campo" />
            </Campo>
            {erro && <p role="alert" className="text-sm text-erro">{erro}</p>}
            {feito && <p role="status" className="text-sm text-ok">{feito}</p>}
            <button className="botao botao-contorno" disabled={enviando}>Salvar senha nova</button>
          </form>
          <button
            type="button"
            className="botao botao-quieto"
            onClick={() =>
              chamar('/api/sair').then(
                () => {
                  limparRascunhos(0)
                  window.location.assign('/entrar')
                },
                (f: Error) => setErro(f.message),
              )
            }
          >
            Sair
          </button>
        </>
      )}
    </main>
  )
}
