import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useToque } from '../componentes/Toque'
import { Campo } from '../componentes/ui'
import { useArmazem } from '../lib/armazem'
import { playerDoYoutube } from '../lib/video'

export function Transmissao() {
  const [endereco, setEndereco] = useArmazem('transmissao-youtube', '')
  const [texto, setTexto] = useState(endereco)
  const [erro, setErro] = useState('')
  const avisar = useToque()

  return (
    <form
      noValidate
      aria-labelledby="titulo-transmissao"
      className="cartao grid gap-4 p-5 md:p-6"
      onSubmit={(e) => {
        e.preventDefault()
        const novo = texto.trim()
        if (novo && !playerDoYoutube(novo)) return setErro('Cole o link de um vídeo ou o endereço do canal que termina em /channel/UC...')
        setEndereco(novo)
        setErro('')
        avisar(novo ? 'Transmissão ligada ao site' : 'Transmissão retirada do site', () => {
          setEndereco(endereco)
          setTexto(endereco)
        })
      }}
    >
      <div>
        <h2 id="titulo-transmissao" className="text-xl font-semibold">
          Transmissão ao vivo
        </h2>
        <p className="mt-1 text-sm text-suave">
          Com o endereço do canal, o site mostra o culto que estiver no ar. Com o link de um vídeo, mostra aquele vídeo.{' '}
          <Link to="/igreja#ao-vivo" className="font-medium text-primaria underline decoration-linha underline-offset-4">
            Ver no site
          </Link>
        </p>
      </div>
      <Campo rotulo="Endereço no YouTube" id="yt" erro={erro}>
        <input id="yt" type="url" inputMode="url" className="campo" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="youtube.com/channel/UC..." />
      </Campo>
      <button type="submit" className="botao botao-cheio justify-self-start">
        Salvar transmissão
      </button>
    </form>
  )
}
