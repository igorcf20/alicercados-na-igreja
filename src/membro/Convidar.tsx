import { ArrowLeft, Check, Copy, DownloadSimple, ShareNetwork, WhatsappLogo } from '@phosphor-icons/react'
import QRCode from 'qrcode'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useToque } from '../componentes/Toque'
import { EU } from '../data/igreja'
import { useIgreja } from '../lib/cadastroIgreja'
import { useMembros, useVisitantes, useVisitasAvisadas } from '../lib/dados'
import { formatar, relativo } from '../lib/datas'
import { linkDeConvite, linkDoWhatsApp, proximaData } from '../lib/visita'

/*
  Convite pessoal: cada membro tem um link e um QR próprios. Quem planeja a visita por ele
  chega ao site já com o nome de quem convidou, e a recepção sabe a quem agradecer.
*/

export function Convidar() {
  const igreja = useIgreja()
  const eu = useMembros().porId(EU)
  const { visitas } = useVisitasAvisadas()
  const { visitantes } = useVisitantes()
  const avisar = useToque()
  const [qr, setQr] = useState('')
  const [copiado, setCopiado] = useState(false)

  const link = linkDeConvite(window.location.origin, EU)
  const proximo = igreja.cultos.map((c) => ({ ...c, inicio: proximaData(c) })).sort((a, b) => a.inicio.getTime() - b.inicio.getTime())[0]
  const texto = `Oi! Queria te convidar para ir comigo à ${igreja.nome}. O próximo encontro é ${proximo.nome}, ${formatar.diaSemana(proximo.inicio)} (${formatar.dataCurta(proximo.inicio)}) às ${proximo.hora}. Por este link você vê o endereço, as salas das crianças e avisa que vem: ${link}`

  const meusConvidados = visitas.filter((v) => v.convidadoPor === EU)
  const fichas = visitantes.filter((v) => eu && v.convidadoPor === eu.nome)

  useEffect(() => {
    let vivo = true
    QRCode.toDataURL(link, { margin: 1, width: 480, color: { dark: '#12301f', light: '#ffffff' } }).then((url) => vivo && setQr(url))
    return () => {
      vivo = false
    }
  }, [link])

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopiado(true)
      avisar('Link copiado')
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      avisar('Não deu para copiar. Segure o link para copiar à mão.')
    }
  }

  const compartilhar = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: igreja.nome, text: texto })
      } catch {
        /* a pessoa fechou a janela de compartilhar */
      }
    } else copiar()
  }

  return (
    <div className="grid gap-8">
      <Link to="/membro" className="flex min-h-11 items-center gap-2 self-start text-sm font-medium text-suave hover:text-tinta">
        <ArrowLeft size={16} /> Início
      </Link>

      <header>
        <h1 className="text-3xl font-semibold">Convide alguém</h1>
        <p className="mt-2 leading-relaxed text-suave">
          O seu link mostra o endereço, os horários e a sala das crianças. Quem avisar que vem por ele aparece para a recepção como seu convidado.
        </p>
      </header>

      <section aria-labelledby="t-link" className="cartao grid gap-5 p-5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-center">
        <div className="mx-auto w-40 sm:mx-0">
          {qr ? <img src={qr} alt="Código QR do seu convite" width={160} height={160} className="aspect-square w-40 rounded-campo border border-linha" /> : <div className="esqueleto aspect-square w-40 rounded-campo" aria-hidden="true" />}
        </div>
        <div className="grid min-w-0 gap-3">
          <h2 id="t-link" className="font-semibold">
            Seu link de convite
          </h2>
          <p className="num truncate rounded-campo bg-superficie-2 px-3 py-2 text-sm text-suave">{link}</p>
          <div className="flex flex-wrap gap-2">
            <a href={linkDoWhatsApp(texto)} target="_blank" rel="noreferrer" className="botao botao-cheio">
              <WhatsappLogo size={18} /> Mandar no WhatsApp
            </a>
            <button type="button" onClick={copiar} className="botao botao-contorno">
              {copiado ? <Check size={18} /> : <Copy size={18} />} {copiado ? 'Copiado' : 'Copiar link'}
            </button>
            <button type="button" onClick={compartilhar} className="botao botao-quieto">
              <ShareNetwork size={18} /> Outros apps
            </button>
            {qr && (
              <a href={qr} download="convite-igreja.png" className="botao botao-quieto">
                <DownloadSimple size={18} /> Baixar QR
              </a>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="t-mensagem">
        <h2 id="t-mensagem" className="text-lg font-semibold">
          A mensagem que vai junto
        </h2>
        <p className="mt-3 rounded-cartao bg-tom p-4 leading-relaxed text-tinta">{texto}</p>
        <p className="mt-2 text-sm text-suave">
          Sugere o culto mais próximo: {proximo.nome}, {relativo(proximo.inicio)}. Dá para editar no WhatsApp antes de mandar.
        </p>
      </section>

      <section aria-labelledby="t-convidados">
        <h2 id="t-convidados" className="text-lg font-semibold">
          Quem veio pelo seu convite
        </h2>
        {meusConvidados.length + fichas.length === 0 ? (
          <p className="mt-3 leading-relaxed text-suave">Ainda ninguém. Quando alguém avisar que vem pelo seu link, o nome aparece aqui, para você esperar na porta.</p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {meusConvidados.map((v) => (
              <li key={v.id} className="flex items-baseline justify-between gap-3 rounded-campo bg-superficie-2 px-4 py-3">
                <span className="font-medium">{v.nome}</span>
                <span className="text-sm text-suave">{v.chegou ? 'já veio' : `vem ${v.culto.split(' · ')[0].toLowerCase()}`}</span>
              </li>
            ))}
            {fichas.map((v) => (
              <li key={v.id} className="flex items-baseline justify-between gap-3 rounded-campo bg-superficie-2 px-4 py-3">
                <span className="font-medium">{v.nome}</span>
                <span className="text-sm text-suave">visitou em {formatar.dataCurta(new Date(`${v.primeiraVisita}T12:00:00`))}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
