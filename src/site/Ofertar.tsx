import { Check, Copy } from '@phosphor-icons/react'
import QRCode from 'qrcode'
import { useEffect, useState } from 'react'
import { useArmazem } from '../lib/armazem'
import { reaisCurto } from '../lib/dinheiro'
import { CHAVE_DE_DEMONSTRACAO, codigoPix, ofertaInicial } from '../lib/pix'

const VALORES = [2000, 5000, 10000]

export function Ofertar() {
  const [oferta] = useArmazem('oferta-pix', ofertaInicial)
  const [centavos, setCentavos] = useState(0)
  const [qr, setQr] = useState('')
  const [copiado, setCopiado] = useState(false)
  const codigo = codigoPix(oferta, centavos || undefined)

  useEffect(() => {
    let vale = true
    QRCode.toDataURL(codigo, { margin: 1, width: 480, color: { dark: '#12301f', light: '#ffffff' } }).then((url) => vale && setQr(url))
    return () => {
      vale = false
    }
  }, [codigo])

  if (!oferta.ativa) return null
  return (
    <section id="ofertar" className="bg-tom py-20 md:py-28" aria-labelledby="titulo-ofertar">
      <div className="mx-auto grid w-full max-w-[1400px] items-center gap-10 px-6 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] md:px-10 lg:gap-24">
        <div data-revela>
          <h2 data-titulo id="titulo-ofertar" className="text-4xl leading-none font-semibold md:text-6xl">
            Dízimos e ofertas
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-suave">Aponte a câmera do banco para o código ou copie o Pix. Escolha um valor ou digite no aplicativo do banco.</p>
          <div role="group" aria-label="Valor da oferta" className="mt-8 flex flex-wrap gap-2">
            {[0, ...VALORES].map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={centavos === v}
                onClick={() => {
                  setCentavos(v)
                  setCopiado(false)
                }}
                className={`botao num ${centavos === v ? 'botao-cheio' : 'botao-contorno'}`}
              >
                {v ? reaisCurto(v) : 'Outro valor'}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="botao botao-contorno mt-4"
            onClick={() => navigator.clipboard.writeText(codigo).then(() => setCopiado(true), () => setCopiado(false))}
          >
            {copiado ? <Check size={18} weight="bold" /> : <Copy size={18} />}
            {copiado ? 'Código copiado' : 'Copiar o código Pix'}
          </button>
          <p aria-live="polite" className="sr-only">
            {copiado ? 'Código Pix copiado' : ''}
          </p>
        </div>

        <figure data-revela className="cartao grid justify-items-center gap-3 p-6 text-center">
          {qr && <img src={qr} alt="QR Code do Pix da igreja" className="aspect-square w-full max-w-64" />}
          <figcaption className="grid gap-1">
            <span className="font-semibold">{oferta.nome}</span>
            <span className="text-sm break-all text-suave">Chave: {oferta.chave}</span>
            {oferta.chave === CHAVE_DE_DEMONSTRACAO && <span className="mt-1 text-sm font-medium text-erro">Demonstração: esta chave não existe e nenhum valor é recebido.</span>}
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
