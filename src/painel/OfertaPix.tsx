import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useToque } from '../componentes/Toque'
import { Campo } from '../componentes/ui'
import { useArmazem } from '../lib/armazem'
import { ofertaInicial } from '../lib/pix'

/** A tesouraria define a chave que aparece no site. */
export function OfertaPix() {
  const [oferta, setOferta] = useArmazem('oferta-pix', ofertaInicial)
  const [dados, setDados] = useState(oferta)
  const [erro, setErro] = useState('')
  const avisar = useToque()

  return (
    <form
      noValidate
      aria-labelledby="titulo-pix"
      className="cartao grid gap-4 p-5 md:p-6"
      onSubmit={(e) => {
        e.preventDefault()
        if (dados.chave.trim().length < 5 || dados.chave.trim().length > 77 || !dados.nome.trim() || !dados.cidade.trim()) return setErro('Preencha a chave (de 5 a 77 caracteres), o nome de quem recebe e a cidade.')
        setOferta({ ...dados, chave: dados.chave.trim() })
        setErro('')
        avisar('Pix salvo', () => {
          setOferta(oferta)
          setDados(oferta)
        })
      }}
    >
      <div>
        <h2 id="titulo-pix" className="text-lg font-semibold">
          Oferta por Pix no site
        </h2>
        <p className="mt-1 text-sm text-suave">
          Confira a chave no banco antes de salvar: o dinheiro vai direto para ela.{' '}
          <Link to="/igreja#ofertar" className="font-medium text-primaria underline decoration-linha underline-offset-4">
            Ver no site
          </Link>
        </p>
      </div>
      <Campo rotulo="Chave Pix" id="pix-chave">
        <input id="pix-chave" className="campo" value={dados.chave} onChange={(e) => setDados({ ...dados, chave: e.target.value })} />
      </Campo>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Campo rotulo="Quem recebe" id="pix-nome">
          <input id="pix-nome" className="campo" maxLength={25} value={dados.nome} onChange={(e) => setDados({ ...dados, nome: e.target.value })} />
        </Campo>
        <Campo rotulo="Cidade" id="pix-cidade">
          <input id="pix-cidade" className="campo" maxLength={15} value={dados.cidade} onChange={(e) => setDados({ ...dados, cidade: e.target.value })} />
        </Campo>
      </div>
      <label className="flex min-h-11 items-center gap-3 font-medium">
        <input type="checkbox" className="size-5 accent-primaria" checked={dados.ativa} onChange={(e) => setDados({ ...dados, ativa: e.target.checked })} />
        Mostrar no site
      </label>
      {erro && <p className="text-sm text-erro">{erro}</p>}
      <button type="submit" className="botao botao-cheio justify-self-start">
        Salvar Pix
      </button>
    </form>
  )
}
