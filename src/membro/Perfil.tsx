import { BellRinging, Cake, CalendarPlus, CaretRight, Plus, Trash, Key } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { useToque } from '../componentes/Toque'
import { Avatar, Campo } from '../componentes/ui'
import { emServidor } from '../lib/servidor'
import { EU } from '../data/igreja'
import { useIgreja } from '../lib/cadastroIgreja'
import { useEquipes, useMembros } from '../lib/dados'
import { formatar, relativo } from '../lib/datas'
import { baixarArquivo } from '../lib/formularios'
import { useAgenda } from '../lib/useAgenda'
import { arquivoDeCalendario } from '../lib/visita'

const LEMBRETES = [
  { valor: 1440, rotulo: '1 dia antes' },
  { valor: 120, rotulo: '2 horas antes' },
  { valor: 0, rotulo: 'Sem lembrete' },
]
const CALENDARIO = 'text/calendar;charset=utf-8'

export function Perfil() {
  const igreja = useIgreja()
  const eu = useMembros().porId(EU)
  const { equipes } = useEquipes()
  const { itens, antes, setAntes, anotar, apagar, restaurar } = useAgenda()
  const avisar = useToque()
  const id = useId()
  const [novo, setNovo] = useState({ titulo: '', data: '', hora: '19:00', local: '' })
  const [erro, setErro] = useState('')
  const minhas = equipes.filter((q) => q.membros.includes(EU))

  return (
    <div className="grid gap-8">
      <header className="flex items-center gap-4">
        <Avatar nome={eu?.nome ?? 'Membro'} tamanho={64} />
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold">{eu?.nome}</h1>
          <p className="text-suave">
            {[eu?.grupo && `Célula ${eu.grupo}`, minhas.length > 0 && `${minhas.length === 1 ? 'Equipe' : 'Equipes'} ${minhas.map((q) => q.nome).join(' e ')}`].filter(Boolean).join(' · ')}
          </p>
        </div>
      </header>

      {emServidor && (
        <Link to="/entrar" className="cartao flex items-center gap-4 p-4 hover:bg-superficie-2">
          <Key size={24} className="shrink-0 text-primaria" />
          <span className="flex-1 font-semibold">Minha conta, senha e saída</span>
          <CaretRight size={18} className="text-suave" />
        </Link>
      )}

      <Link to="/membro/aniversarios" className="cartao flex items-center gap-4 p-4 hover:bg-superficie-2">
        <Cake size={24} className="shrink-0 text-primaria" />
        <span className="flex-1 font-semibold">Aniversários da igreja</span>
        <CaretRight size={18} className="text-suave" />
      </Link>

      <section aria-labelledby="t-lembrete" className="cartao grid gap-3 p-5">
        <h2 id="t-lembrete" className="flex items-center gap-2 text-lg font-semibold">
          <BellRinging size={20} className="text-primaria" /> Lembretes
        </h2>
        <Campo rotulo="Avisar no celular" id={`${id}-antes`}>
          <select id={`${id}-antes`} value={antes} onChange={(e) => setAntes(Number(e.target.value))} className="campo">
            {LEMBRETES.map((l) => (
              <option key={l.valor} value={l.valor}>
                {l.rotulo}
              </option>
            ))}
          </select>
        </Campo>
        <button
          type="button"
          disabled={itens.length === 0}
          className="botao botao-cheio disabled:opacity-50"
          onClick={() => baixarArquivo('minha-agenda.ics', arquivoDeCalendario(itens.map((i) => ({ titulo: i.titulo, inicio: i.inicio, local: i.local, descricao: i.detalhe })), antes), CALENDARIO)}
        >
          <CalendarPlus size={18} /> Pôr tudo na agenda do celular
        </button>
        <p className="text-sm text-suave">O arquivo abre no calendário do aparelho, que toca o lembrete mesmo com o portal fechado. Quando a escala mudar, baixe de novo.</p>
      </section>

      <section aria-labelledby="t-agenda" className="grid gap-3">
        <h2 id="t-agenda" className="text-lg font-semibold">
          Minha agenda
        </h2>
        {itens.length === 0 ? (
          <p className="rounded-cartao border border-dashed border-linha p-6 text-center text-suave">Nada marcado por enquanto.</p>
        ) : (
          <ul className="cartao">
            {itens.map((i) => {
              const corpo = (
                <>
                  <span className="grid w-12 shrink-0 justify-items-center rounded-campo bg-tom py-1.5 text-primaria">
                    <span className="num text-xl leading-none font-semibold">{formatar.dia(i.inicio)}</span>
                    <span className="text-xs font-medium uppercase">{formatar.mesCurto(i.inicio)}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{i.titulo}</span>
                    <span className="block text-sm text-suave">{i.detalhe}</span>
                    <span className="num block text-sm text-suave">
                      {formatar.hora(i.inicio)} · {relativo(i.inicio)}
                    </span>
                  </span>
                </>
              )
              return (
                <li key={`${i.tipo}-${i.id}`} className="flex items-center gap-1 pr-2 not-last:border-b not-last:border-linha">
                  {i.para ? (
                    <Link to={i.para} className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-4 hover:text-primaria">
                      {corpo}
                    </Link>
                  ) : (
                    <div className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-4">{corpo}</div>
                  )}
                  <button
                    type="button"
                    aria-label={`Lembrar de ${i.titulo} em ${formatar.dataCurta(i.inicio)}`}
                    onClick={() => baixarArquivo('lembrete.ics', arquivoDeCalendario([{ titulo: i.titulo, inicio: i.inicio, local: i.local, descricao: i.detalhe }], antes || 120), CALENDARIO)}
                    className="grid size-11 shrink-0 place-items-center rounded-campo text-suave hover:bg-superficie-2 hover:text-primaria"
                  >
                    <BellRinging size={20} />
                  </button>
                  {i.tipo === 'pessoal' && (
                    <button
                      type="button"
                      aria-label={`Apagar ${i.titulo}`}
                      onClick={() => {
                        apagar(i.id)
                        avisar('Compromisso apagado', () => restaurar(i.id, i.titulo, i.inicio, i.local))
                      }}
                      className="grid size-11 shrink-0 place-items-center rounded-campo text-suave hover:bg-superficie-2 hover:text-erro"
                    >
                      <Trash size={18} />
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <form
        noValidate
        className="cartao grid gap-4 p-5"
        onSubmit={(e) => {
          e.preventDefault()
          if (novo.titulo.trim().length < 2 || !novo.data) return setErro('Escreva o compromisso e escolha o dia.')
          const inicio = new Date(`${novo.data}T${novo.hora || '19:00'}`)
          if (inicio.getTime() < Date.now()) return setErro('Escolha um dia e horário que ainda não passaram.')
          anotar({ titulo: novo.titulo.trim(), inicio: inicio.toISOString(), local: novo.local.trim() || undefined })
          setNovo({ titulo: '', data: '', hora: '19:00', local: '' })
          setErro('')
          avisar('Anotado na sua agenda')
        }}
      >
        <h2 className="text-lg font-semibold">Anotar um compromisso</h2>
        <p className="-mt-2 text-sm text-suave">Só você vê. Ex.: ensaio, visita a alguém, estudo.</p>
        <Campo rotulo="Compromisso" id={`${id}-titulo`}>
          <input id={`${id}-titulo`} value={novo.titulo} maxLength={60} onChange={(e) => setNovo({ ...novo, titulo: e.target.value })} className="campo" />
        </Campo>
        <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-3">
          <Campo rotulo="Dia" id={`${id}-data`}>
            <input id={`${id}-data`} type="date" value={novo.data} onChange={(e) => setNovo({ ...novo, data: e.target.value })} className="campo num min-w-0" />
          </Campo>
          <Campo rotulo="Horário" id={`${id}-hora`}>
            <input id={`${id}-hora`} type="time" value={novo.hora} onChange={(e) => setNovo({ ...novo, hora: e.target.value })} className="campo num min-w-0" />
          </Campo>
        </div>
        <Campo rotulo="Onde (opcional)" id={`${id}-local`}>
          <input id={`${id}-local`} value={novo.local} onChange={(e) => setNovo({ ...novo, local: e.target.value })} className="campo" placeholder={igreja.bairro} />
        </Campo>
        {erro && <p className="text-sm text-erro">{erro}</p>}
        <button type="submit" className="botao botao-contorno justify-self-start">
          <Plus size={18} weight="bold" /> Anotar
        </button>
      </form>
    </div>
  )
}
