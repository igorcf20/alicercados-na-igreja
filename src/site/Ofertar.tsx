import { Check, Copy } from '@phosphor-icons/react'
import QRCode from 'qrcode'
import { useEffect, useState } from 'react'
import { useArmazem } from '../lib/armazem'
import { formatar } from '../lib/datas'
import { reais, reaisCurto } from '../lib/dinheiro'
import { mesFechado } from '../lib/igreja'
import { CHAVE_DE_DEMONSTRACAO, codigoPix, ofertaInicial } from '../lib/pix'
import { comPincel } from './arte'
import { container, tituloDeSecao } from './secoes'

const VALORES = [2000, 5000, 10000]

function Ofertar() {
  const [oferta] = useArmazem('oferta-pix', ofertaInicial)
  const [centavos, setCentavos] = useState(0)
  const [qr, setQr] = useState('')
  const [copiado, setCopiado] = useState(false)
  const codigo = codigoPix(oferta, centavos || undefined)

  useEffect(() => {
    let vale = true
    QRCode.toDataURL(codigo, { margin: 1, width: 480, color: { dark: '#24221f', light: '#fcfaf5' } }).then((url) => vale && setQr(url))
    return () => {
      vale = false
    }
  }, [codigo])

  if (!oferta.ativa) return null
  return (
    <div id="ofertar" className="grid scroll-mt-24 items-center gap-10 lg:grid-cols-12 lg:gap-16">
      <div data-revela className="lg:col-span-7">
        <h2 data-titulo id="titulo-ofertar" className={tituloDeSecao}>
          {comPincel('Dízimos e ofertas')}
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
              className={`botao num ${centavos === v ? 'bg-primaria text-sobre-primaria' : 'botao-contorno'}`}
            >
              {v ? reaisCurto(v) : 'Outro valor'}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="botao botao-cheio mt-4 h-13"
          onClick={() => navigator.clipboard.writeText(codigo).then(() => setCopiado(true), () => setCopiado(false))}
        >
          {copiado ? <Check size={20} weight="bold" /> : <Copy size={20} />}
          {copiado ? 'Código copiado' : 'Copiar o código Pix'}
        </button>
        <p aria-live="polite" className="sr-only">
          {copiado ? 'Código Pix copiado' : ''}
        </p>
      </div>

      <figure data-revela className="carvao relative grid justify-items-center gap-4 rounded-cartao p-8 text-center lg:col-span-5 lg:rotate-[1.5deg]">
        <span aria-hidden="true" className="fita -top-3 left-8 -rotate-6" />
        {qr && <img src={qr} alt="QR Code do Pix da igreja" className="aspect-square w-full max-w-64 rounded-campo" />}
        <figcaption className="grid gap-1">
          <span className="font-bold">{oferta.nome}</span>
          <span className="text-sm break-all text-suave">Chave: {oferta.chave}</span>
          {oferta.chave === CHAVE_DE_DEMONSTRACAO && <span className="mt-1 text-sm font-semibold text-marca">Demonstração: esta chave não existe e nenhum valor é recebido.</span>}
        </figcaption>
      </figure>
    </div>
  )
}

function Contas() {
  const mes = mesFechado()
  // a tesouraria decide no painel se a prestação de contas aparece no site
  const [publico] = useArmazem('contas-publicas', true)
  if (!publico) return null
  return (
    <div id="contas" className="grid scroll-mt-24 gap-12 lg:grid-cols-12 lg:gap-16" aria-labelledby="titulo-contas">
      <div data-revela className="lg:col-span-5">
        <h2 data-titulo id="titulo-contas" className="text-[clamp(1.75rem,3.4vw,2.75rem)] leading-tight font-extrabold tracking-[-0.025em]">
          Cada real, à vista de todos
        </h2>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-suave">
          Todo mês a tesouraria publica o que entrou e para onde foi. Estes são os números de {formatar.mesAno(mes.data)}.
        </p>
        <dl className="num mt-8 grid grid-cols-2 gap-3">
          <div className="rounded-cartao bg-areia p-5">
            <dt className="text-sm font-semibold text-suave">Entradas</dt>
            <dd data-conta={mes.entradas} className="mt-1 text-2xl font-extrabold md:text-3xl">
              {reais(mes.entradas)}
            </dd>
          </div>
          <div className="rounded-cartao bg-areia p-5">
            <dt className="text-sm font-semibold text-suave">Saídas</dt>
            <dd data-conta={mes.saidas} className="mt-1 text-2xl font-extrabold md:text-3xl">
              {reais(mes.saidas)}
            </dd>
          </div>
        </dl>
      </div>

      <ul data-barras className="grid content-center gap-6 lg:col-span-7" aria-label="Saídas por categoria">
        {mes.porCategoria.map((c) => (
          <li key={c.nome}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-bold">{c.nome}</span>
              <span className="num text-sm text-suave">
                {reais(c.valor)}, {Math.round(c.fatia * 100)}%
              </span>
            </div>
            <div data-barra className="mt-2 h-3 rounded-full bg-marca" style={{ width: `${Math.max(4, (c.fatia / mes.porCategoria[0].fatia) * 100)}%` }} />
          </li>
        ))}
      </ul>
    </div>
  )
}

/** 08 Contribuições e transparência: marfim. O Pix e, logo abaixo, a prestação de contas do mês. */
export function Contribuir() {
  return (
    <section aria-label="Contribuições e transparência" className="py-20 md:py-32">
      <div className={`${container} grid gap-24 md:gap-32`}>
        <Ofertar />
        <Contas />
      </div>
    </section>
  )
}
