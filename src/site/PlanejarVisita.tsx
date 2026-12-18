import { ArrowLeft, ArrowRight, CalendarPlus, Check, Minus, NavigationArrow, Plus, ShareNetwork, UserCircle, X } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { useIgreja } from '../lib/cadastroIgreja'
import { useMembros, useVisitasAvisadas } from '../lib/dados'
import { chaveDoDia, formatar, relativo } from '../lib/datas'
import { baixarArquivo } from '../lib/formularios'
import { emServidor } from '../lib/servidor'
import { COMO_CONHECEU } from '../lib/visitantes'
import { arquivoDeAgenda, linkDoMapaDe, linkDoWhatsApp, proximaData, rotuloDoCulto, salaPorIdade, type Visita } from '../lib/visita'

/*
  Planejar a primeira visita em três partes curtas: o culto, quem vem e como falar com a pessoa.
  No fim sai um roteiro pessoal (dia, mapa, agenda, salas das crianças) e o aviso chega ao painel.
  Quem chega pelo link de convite de um membro aparece como convidado dele.
*/

const PARTES = ['Culto', 'Quem vem', 'Contato'] as const
const IDADES = Array.from({ length: 12 }, (_, i) => i)

function Contador({ rotulo, valor, min, max, aoMudar }: { rotulo: string; valor: number; min: number; max: number; aoMudar: (n: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-campo border border-linha px-4 py-2">
      <span className="font-medium">{rotulo}</span>
      <span className="flex items-center gap-1">
        <button type="button" aria-label={`Menos ${rotulo.toLowerCase()}`} disabled={valor <= min} onClick={() => aoMudar(valor - 1)} className="grid size-11 place-items-center rounded-campo hover:bg-superficie-2 disabled:opacity-40">
          <Minus size={18} />
        </button>
        <span className="num w-8 text-center text-lg font-semibold" aria-live="polite">
          {valor}
        </span>
        <button type="button" aria-label={`Mais ${rotulo.toLowerCase()}`} disabled={valor >= max} onClick={() => aoMudar(valor + 1)} className="grid size-11 place-items-center rounded-campo hover:bg-superficie-2 disabled:opacity-40">
          <Plus size={18} />
        </button>
      </span>
    </div>
  )
}

function Roteiro({ visita, inicio, aoRecomecar }: { visita: Visita; inicio: Date; aoRecomecar: () => void }) {
  const igreja = useIgreja()
  const endereco = `${igreja.endereco}, ${igreja.bairro}`
  const primeiro = visita.nome.split(' ')[0]
  const [quando, culto = visita.culto] = visita.culto.split(' · ')
  const hora = quando.split(', ')[1] ?? formatar.hora(inicio)
  const salas = (visita.criancas ?? []).map((anos) => ({ anos, sala: salaPorIdade(anos) }))
  const texto = `Vamos ao ${culto} da ${igreja.nome}: ${formatar.dataLonga(inicio)}, às ${hora}. Endereço: ${endereco}. ${linkDoMapaDe(endereco)}`

  return (
    <div className="cartao mt-8 grid gap-6 p-6 entra" role="status">
      <div className="flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ok-fundo text-ok">
          <Check size={22} weight="bold" />
        </span>
        <div>
          <h3 className="text-2xl font-semibold">Te esperamos, {primeiro}.</h3>
          <p className="mt-1 text-suave">A recepção já sabe que {visita.pessoas === 1 ? 'você vem' : `vêm ${visita.pessoas} pessoas`}.</p>
        </div>
      </div>

      <div className="grid gap-px overflow-hidden rounded-campo border border-linha bg-linha sm:grid-cols-[auto_minmax(0,1fr)]">
        <div className="grid place-items-center bg-tom px-6 py-4 text-primaria">
          <span className="num text-4xl leading-none font-semibold">{formatar.dia(inicio)}</span>
          <span className="text-sm font-medium uppercase">{formatar.mesCurto(inicio)}</span>
        </div>
        <div className="bg-superficie px-5 py-4">
          <p className="font-semibold">{culto}</p>
          <p className="num text-suave">
            <span className="first-letter:uppercase">{formatar.diaSemana(inicio)}</span>, {hora} · {relativo(inicio)}
          </p>
          <p className="mt-1 text-sm text-suave">{endereco}</p>
        </div>
      </div>

      {salas.length > 0 && (
        <div>
          <h4 className="font-semibold">Para as crianças</h4>
          <ul className="mt-2 grid gap-1 text-suave">
            {salas.map(({ anos, sala }, i) => (
              <li key={i}>
                {anos === 0 ? 'Bebê' : `${anos} ${anos === 1 ? 'ano' : 'anos'}`}: {sala ? `${sala.nome}, ${sala.local}` : 'fica com a família no culto'}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-suave">Na entrada, a família recebe um código. A criança só é entregue a quem mostrar o mesmo código.</p>
        </div>
      )}

      {visita.idioma && <p className="rounded-campo bg-tom px-4 py-3 text-primaria">A recepção já sabe que você fala {visita.idioma.toLowerCase() === 'libras' ? 'Libras' : visita.idioma.toLowerCase()} e vai procurar alguém para acompanhar você.</p>}

      <p className="text-suave">Chegue uns 15 minutos antes. Alguém da recepção vai estar na porta principal para receber vocês.</p>

      <div className="flex flex-wrap gap-2">
        <a href={linkDoMapaDe(endereco)} target="_blank" rel="noreferrer" className="botao botao-cheio">
          <NavigationArrow size={18} /> Como chegar
        </a>
        <button
          type="button"
          className="botao botao-contorno"
          onClick={() => baixarArquivo('visita-igreja.ics', arquivoDeAgenda({ titulo: `${culto}, ${igreja.nome}`, inicio, local: endereco, descricao: 'Chegue 15 minutos antes. A recepção espera vocês na porta principal.' }), 'text/calendar;charset=utf-8')}
        >
          <CalendarPlus size={18} /> Pôr na agenda
        </button>
        <a href={linkDoWhatsApp(texto)} target="_blank" rel="noreferrer" className="botao botao-contorno">
          <ShareNetwork size={18} /> Mandar para quem vem junto
        </a>
      </div>
      <button type="button" onClick={aoRecomecar} className="justify-self-start text-sm font-medium text-primaria underline decoration-linha underline-offset-4">
        Avisar outra visita
      </button>
    </div>
  )
}

/** sugestões; a pessoa pode escrever qualquer outro idioma */
const IDIOMAS = ['Espanhol', 'Inglês', 'Libras', 'Francês', 'Crioulo haitiano', 'Árabe', 'Italiano', 'Alemão', 'Japonês', 'Coreano', 'Chinês']

export function PlanejarVisita() {
  const igreja = useIgreja()
  const { avisar } = useVisitasAvisadas()
  const { porId } = useMembros()
  const id = useId()
  const convite = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('convite')
  const quemConvidou = convite ? porId(convite) : undefined
  const datas = igreja.cultos.map((c) => proximaData(c))

  const [parte, setParte] = useState(0)
  const [culto, setCulto] = useState(0)
  const [adultos, setAdultos] = useState(1)
  const [criancas, setCriancas] = useState<number[]>([])
  const [idadeNova, setIdadeNova] = useState('')
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [comoConheceu, setComoConheceu] = useState<string>(quemConvidou ? 'Convite de alguém' : 'Site da igreja')
  const [falaPortugues, setFalaPortugues] = useState(true)
  const [idioma, setIdioma] = useState('')
  const [erro, setErro] = useState('')
  const [feita, setFeita] = useState<{ visita: Visita; inicio: Date } | null>(null)

  if (feita)
    return (
      <Roteiro
        visita={feita.visita}
        inicio={feita.inicio}
        aoRecomecar={() => {
          setFeita(null)
          setParte(0)
          setNome('')
          setTelefone('')
          setCriancas([])
        }}
      />
    )

  const enviar = () => {
    if (nome.trim().length < 2) return setErro('Escreva o seu nome para a recepção saber quem esperar.')
    if (!falaPortugues && idioma.trim().length < 2) return setErro('Conte qual idioma você fala, para a recepção se preparar.')
    const c = igreja.cultos[culto] ?? igreja.cultos[0]
    const inicio = datas[culto] ?? datas[0]
    const visita = avisar({
      nome: nome.trim(),
      culto: rotuloDoCulto(c),
      pessoas: adultos + criancas.length,
      telefone: telefone.trim() || undefined,
      comoConheceu,
      idioma: falaPortugues ? undefined : idioma.trim(),
      convidadoPor: quemConvidou?.id,
      criancas,
      dia: chaveDoDia(inicio),
    })
    setFeita({ visita, inicio })
  }

  return (
    <div className="mt-8 grid gap-6">
      {quemConvidou && (
        <p className="flex items-center gap-3 rounded-campo bg-tom px-4 py-3 text-primaria">
          <UserCircle size={24} className="shrink-0" />
          <span>
            <span className="font-semibold">{quemConvidou.nome.split(' ')[0]}</span> convidou você. Que bom que veio até aqui.
          </span>
        </p>
      )}

      <ol className="flex gap-2" aria-label="Partes do planejamento">
        {PARTES.map((p, i) => (
          <li key={p} aria-current={i === parte ? 'step' : undefined} className="grid flex-1 gap-2">
            <span className={`h-1 rounded-full transition-colors duration-300 ${i <= parte ? 'bg-primaria' : 'bg-linha'}`} />
            <span className={`text-sm ${i === parte ? 'font-semibold text-tinta' : 'text-suave'}`}>{p}</span>
          </li>
        ))}
      </ol>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          if (parte < 2) setParte(parte + 1)
          else enviar()
        }}
        className="grid gap-5"
      >
        {parte === 0 && (
          <fieldset key="culto" className="grid gap-2 entra">
            <legend className="mb-3 text-lg font-semibold">Em qual culto você quer vir?</legend>
            {igreja.cultos.map((c, i) => (
              <label key={i} className={`flex min-h-16 cursor-pointer items-center gap-4 rounded-campo border px-4 py-3 transition-colors duration-150 ${culto === i ? 'border-primaria bg-tom' : 'border-linha hover:bg-superficie-2'}`}>
                <input type="radio" name="culto" checked={culto === i} onChange={() => setCulto(i)} className="size-5 accent-primaria" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{c.nome}</span>
                  <span className="num block text-sm text-suave">
                    <span className="first-letter:uppercase">{formatar.dataLonga(datas[i])}</span>, {c.hora}
                  </span>
                </span>
                <span className="text-sm text-suave">{relativo(datas[i])}</span>
              </label>
            ))}
          </fieldset>
        )}

        {parte === 1 && (
          <fieldset key="quem" className="grid gap-3 entra">
            <legend className="mb-3 text-lg font-semibold">Quem vem com você?</legend>
            <Contador rotulo="Adultos e jovens" valor={adultos} min={1} max={12} aoMudar={setAdultos} />
            <div className="grid gap-3 rounded-campo border border-linha p-4">
              <div className="flex flex-wrap items-end gap-3">
                <div className="grid min-w-0 flex-1 basis-40 gap-2">
                  <label htmlFor={`${id}-idade`} className="font-medium">
                    Crianças até 11 anos
                  </label>
                  <select id={`${id}-idade`} value={idadeNova} onChange={(e) => setIdadeNova(e.target.value)} className="campo">
                    <option value="">Idade da criança</option>
                    {IDADES.map((n) => (
                      <option key={n} value={n}>
                        {n === 0 ? 'Menos de 1 ano' : `${n} ${n === 1 ? 'ano' : 'anos'}`}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  disabled={idadeNova === '' || criancas.length >= 8}
                  className="botao botao-contorno disabled:opacity-50"
                  onClick={() => {
                    setCriancas([...criancas, Number(idadeNova)])
                    setIdadeNova('')
                  }}
                >
                  <Plus size={18} /> Pôr criança
                </button>
              </div>
              {criancas.length > 0 ? (
                <ul className="grid gap-2">
                  {criancas.map((anos, i) => {
                    const sala = salaPorIdade(anos)
                    return (
                      <li key={i} className="flex items-center justify-between gap-3 rounded-campo bg-superficie-2 px-3 py-2 entra">
                        <span>
                          <span className="font-medium">{anos === 0 ? 'Bebê' : `${anos} ${anos === 1 ? 'ano' : 'anos'}`}</span>
                          <span className="text-suave"> vai para {sala ? `${sala.nome} (${sala.local})` : 'o culto com a família'}</span>
                        </span>
                        <button type="button" aria-label={`Tirar criança de ${anos} anos`} onClick={() => setCriancas(criancas.filter((_, j) => j !== i))} className="grid size-11 place-items-center rounded-campo text-suave hover:text-erro">
                          <X size={18} />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="text-sm text-suave">Se vierem crianças, mostramos a sala de cada uma, com equipe treinada.</p>
              )}
            </div>
          </fieldset>
        )}

        {parte === 2 && (
          <fieldset key="contato" className="grid gap-5 entra">
            <legend className="mb-3 text-lg font-semibold">Como a recepção encontra você?</legend>
            <div className="grid gap-2">
              <label htmlFor={`${id}-nome`} className="text-sm font-medium">
                Seu nome
              </label>
              <input id={`${id}-nome`} autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} className="campo" aria-invalid={!!erro} aria-describedby={erro ? `${id}-erro` : undefined} />
              {erro && (
                <p id={`${id}-erro`} className="text-sm text-erro">
                  {erro}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <label htmlFor={`${id}-tel`} className="text-sm font-medium">
                WhatsApp (opcional)
              </label>
              <input id={`${id}-tel`} type="tel" inputMode="tel" autoComplete="tel" value={telefone} onChange={(e) => setTelefone(e.target.value)} className="campo num" />
              <p className="text-sm text-suave">Só para combinar a visita. Ninguém vai mandar propaganda.</p>
            </div>
            <fieldset className="grid gap-2">
              <legend className="mb-2 text-sm font-medium">Você fala português?</legend>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { valor: true, rotulo: 'Sim' },
                  { valor: false, rotulo: 'Não' },
                ].map((o) => (
                  <label key={o.rotulo} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-campo border px-4 transition-colors duration-150 ${falaPortugues === o.valor ? 'border-primaria bg-tom' : 'border-linha hover:bg-superficie-2'}`}>
                    <input type="radio" name={`${id}-pt`} checked={falaPortugues === o.valor} onChange={() => setFalaPortugues(o.valor)} className="size-5 accent-primaria" />
                    {o.rotulo}
                  </label>
                ))}
              </div>
              {!falaPortugues && (
                <div className="mt-2 grid gap-2 entra">
                  <label htmlFor={`${id}-idioma`} className="text-sm font-medium">
                    Qual idioma você fala?
                  </label>
                  <input id={`${id}-idioma`} list={`${id}-idiomas`} value={idioma} onChange={(e) => setIdioma(e.target.value)} className="campo" placeholder="Ex.: espanhol" />
                  <datalist id={`${id}-idiomas`}>
                    {IDIOMAS.map((x) => (
                      <option key={x} value={x} />
                    ))}
                  </datalist>
                  <p className="text-sm text-suave">A recepção procura alguém da igreja que fale com você no seu idioma.</p>
                </div>
              )}
            </fieldset>
            <div className="grid gap-2">
              <label htmlFor={`${id}-como`} className="text-sm font-medium">
                Como conheceu a igreja?
              </label>
              <select id={`${id}-como`} value={comoConheceu} onChange={(e) => setComoConheceu(e.target.value)} className="campo">
                {COMO_CONHECEU.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </fieldset>
        )}

        <div className="flex flex-wrap items-center gap-3">
          {parte > 0 && (
            <button type="button" className="botao botao-quieto" onClick={() => setParte(parte - 1)}>
              <ArrowLeft size={18} /> Voltar
            </button>
          )}
          <button type="submit" className="botao botao-cheio h-13 flex-1 text-base sm:flex-none">
            {parte < 2 ? 'Continuar' : 'Confirmar visita'}
            <ArrowRight size={18} weight="bold" />
          </button>
        </div>
        <p className="text-sm text-suave">
          {emServidor ? 'Seus dados ficam só com a equipe da igreja.' : 'Na demonstração, o aviso fica guardado só neste navegador e aparece no painel de gestão.'}{' '}
          <Link to="/igreja/privacidade" className="elo">
            Como cuidamos deles
          </Link>
        </p>
      </form>
    </div>
  )
}
