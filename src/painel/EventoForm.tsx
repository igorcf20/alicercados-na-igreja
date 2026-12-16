import { useId, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CampoDeGaleria, CampoDeImagem } from '../componentes/imagens'
import { useToque } from '../componentes/Toque'
import { Campo } from '../componentes/ui'
import { GRUPOS, type GrupoId } from '../data/igreja'
import { useEventos, useMinisterios } from '../lib/dados'
import { chaveDoDia } from '../lib/datas'
import { useRascunho } from '../lib/rascunho'
import { PaginaDeCadastro, Secao } from './cadastro'

type Ficha = {
  titulo: string
  descricao: string
  data: string
  hora: string
  local: string
  ministerio: string
  foto: string
  galeria: string[]
  restrito: GrupoId[]
  comInscricao: boolean
  vagas: string
  valor: string
}

const horaDe = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`

export function EventoForm() {
  const { id: idDoEvento } = useParams()
  const [busca] = useSearchParams()
  const { porId, salvar } = useEventos()
  const { ministerios } = useMinisterios()
  const existente = porId(idDoEvento)
  const inicial: Ficha = existente
    ? {
        titulo: existente.titulo,
        descricao: existente.descricao,
        data: chaveDoDia(existente.inicio),
        hora: horaDe(existente.inicio),
        local: existente.local,
        ministerio: existente.ministerio,
        foto: existente.foto,
        galeria: existente.galeria ?? [],
        restrito: existente.restrito ?? [],
        comInscricao: !!existente.vagas,
        vagas: existente.vagas ? String(existente.vagas) : '',
        valor: existente.valor ? (existente.valor / 100).toFixed(2).replace('.', ',') : '',
      }
    : { titulo: '', descricao: '', data: busca.get('dia') ?? '', hora: '19:30', local: 'Templo', ministerio: 'Toda a igreja', foto: 'culto', galeria: [], restrito: [], comInscricao: false, vagas: '', valor: '' }
  const rascunho = useRascunho<Ficha>(`evento:${idDoEvento ?? 'novo'}`, inicial)
  const [erros, setErros] = useState<Record<string, string>>({})
  const navegar = useNavigate()
  const avisar = useToque()
  const id = useId()
  const f = rascunho.valor

  if (idDoEvento && !existente) return <Navigate to="/painel/agenda" replace />

  const responsaveis = ['Toda a igreja', ...new Set([...ministerios.map((m) => m.nome), 'Pastoral', 'Intercessão', 'Casais', f.ministerio])].filter((v, i, l) => l.indexOf(v) === i)
  const publico = f.restrito.length === 0

  const enviar = () => {
    const achados: Record<string, string> = {}
    const titulo = f.titulo.trim()
    if (titulo.length < 3) achados.titulo = 'Dê um nome ao evento, com pelo menos 3 letras.'
    const inicio = new Date(`${f.data}T${f.hora}`)
    if (!f.data || !f.hora || Number.isNaN(inicio.getTime())) achados.data = 'Informe a data e a hora.'
    const vagas = Number(f.vagas)
    if (f.comInscricao && (!Number.isInteger(vagas) || vagas < 1)) achados.vagas = 'Informe quantas vagas há, em número inteiro.'
    const valor = f.valor.trim() ? Math.round(Number(f.valor.replace(/\./g, '').replace(',', '.')) * 100) : 0
    if (f.comInscricao && (Number.isNaN(valor) || valor < 0)) achados.valor = 'Escreva o valor em reais, como 90,00. Deixe vazio se for gratuito.'
    if (existente?.vagas && f.comInscricao && vagas < (existente.inscritos ?? 0)) achados.vagas = `Já há ${existente.inscritos} inscritos. O total de vagas não pode ser menor.`
    setErros(achados)
    if (Object.keys(achados).length) return
    const salvo = salvar({
      id: idDoEvento,
      titulo,
      descricao: f.descricao.trim(),
      inicio,
      local: f.local.trim() || 'Templo',
      ministerio: f.ministerio,
      foto: f.foto,
      galeria: f.galeria,
      restrito: f.restrito,
      vagas: f.comInscricao ? vagas : undefined,
      inscritos: f.comInscricao ? (existente?.vagas ? existente.inscritos : 0) : undefined,
      valor: f.comInscricao && valor > 0 ? valor : undefined,
    })
    rascunho.descartar()
    avisar(existente ? 'Evento atualizado' : 'Evento criado na agenda')
    navegar(`/painel/agenda/${salvo}`)
  }

  return (
    <PaginaDeCadastro
      voltar={existente ? `/painel/agenda/${existente.id}` : '/painel/agenda'}
      rotuloVoltar={existente ? existente.titulo : 'Agenda'}
      titulo={existente ? 'Editar evento' : 'Novo evento'}
      guardadoEm={rascunho.guardadoEm}
      aoDescartar={() => {
        rascunho.descartar()
        setErros({})
      }}
      aoSalvar={enviar}
      rotuloSalvar={existente ? 'Salvar alterações' : 'Salvar evento'}
      erros={Object.values(erros)}
    >
      <Secao titulo="O evento">
        <Campo rotulo="Nome do evento" id={`${id}-titulo`} erro={erros.titulo}>
          <input id={`${id}-titulo`} value={f.titulo} onChange={(e) => rascunho.mudar({ titulo: e.target.value })} className="campo" aria-invalid={!!erros.titulo} />
        </Campo>
        <Campo rotulo="Descrição" id={`${id}-descricao`}>
          <textarea id={`${id}-descricao`} rows={4} value={f.descricao} onChange={(e) => rascunho.mudar({ descricao: e.target.value })} className="campo resize-y py-3 leading-relaxed" />
        </Campo>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo rotulo="Data" id={`${id}-data`} erro={erros.data}>
            <input id={`${id}-data`} type="date" value={f.data} onChange={(e) => rascunho.mudar({ data: e.target.value })} className="campo num" aria-invalid={!!erros.data} />
          </Campo>
          <Campo rotulo="Hora" id={`${id}-hora`}>
            <input id={`${id}-hora`} type="time" value={f.hora} onChange={(e) => rascunho.mudar({ hora: e.target.value })} className="campo num" />
          </Campo>
          <Campo rotulo="Local" id={`${id}-local`}>
            <input id={`${id}-local`} value={f.local} onChange={(e) => rascunho.mudar({ local: e.target.value })} className="campo" />
          </Campo>
          <Campo rotulo="Responsável" id={`${id}-ministerio`}>
            <select id={`${id}-ministerio`} value={f.ministerio} onChange={(e) => rascunho.mudar({ ministerio: e.target.value })} className="campo">
              {responsaveis.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </Campo>
        </div>
      </Secao>

      <Secao titulo="Quem pode ver" nota="Evento público aparece no site. Evento reservado só aparece no portal de quem faz parte de um dos grupos marcados.">
        <div className="grid gap-2" role="radiogroup" aria-label="Quem pode ver">
          <label className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-campo border px-4 ${publico ? 'border-primaria bg-tom' : 'border-linha'}`}>
            <input type="radio" name={`${id}-publico`} checked={publico} onChange={() => rascunho.mudar({ restrito: [] })} className="size-5 accent-(--primaria)" />
            <span>
              <span className="font-medium">Todos</span>
              <span className="block text-sm text-suave">Aparece no site público e no portal</span>
            </span>
          </label>
          <label className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-campo border px-4 ${!publico ? 'border-primaria bg-tom' : 'border-linha'}`}>
            <input type="radio" name={`${id}-publico`} checked={!publico} onChange={() => rascunho.mudar({ restrito: ['lideres'] })} className="size-5 accent-(--primaria)" />
            <span>
              <span className="font-medium">Só alguns grupos</span>
              <span className="block text-sm text-suave">Fica fora do site público</span>
            </span>
          </label>
        </div>
        {!publico && (
          <fieldset className="entra">
            <legend className="text-sm font-medium">Grupos que podem ver</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {GRUPOS.map((g) => {
                const marcado = f.restrito.includes(g.id)
                // o último grupo não pode ser desmarcado: sem grupo o evento voltaria a ser público sem a pessoa perceber
                const unico = marcado && f.restrito.length === 1
                return (
                  <label key={g.id} className={`flex cursor-pointer items-start gap-3 rounded-campo border p-4 ${marcado ? 'border-primaria bg-tom' : 'border-linha'}`}>
                    <input
                      type="checkbox"
                      checked={marcado}
                      disabled={unico}
                      onChange={() => rascunho.mudar({ restrito: marcado ? f.restrito.filter((x) => x !== g.id) : [...f.restrito, g.id] })}
                      className="mt-0.5 size-5 accent-(--primaria)"
                    />
                    <span>
                      <span className="font-medium">{g.nome}</span>
                      <span className="block text-sm text-suave">{g.nota}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        )}
      </Secao>

      <Secao titulo="Inscrição">
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={f.comInscricao} onChange={(e) => rascunho.mudar({ comInscricao: e.target.checked })} className="size-5 accent-(--primaria)" />
          Este evento tem vagas limitadas e pede inscrição
        </label>
        {f.comInscricao && (
          <div className="entra grid gap-5 sm:grid-cols-2">
            <Campo rotulo="Total de vagas" id={`${id}-vagas`} erro={erros.vagas}>
              <input id={`${id}-vagas`} inputMode="numeric" value={f.vagas} onChange={(e) => rascunho.mudar({ vagas: e.target.value })} className="campo num" aria-invalid={!!erros.vagas} />
            </Campo>
            <Campo rotulo="Valor em reais (vazio = gratuito)" id={`${id}-valor`} erro={erros.valor}>
              <input id={`${id}-valor`} inputMode="decimal" value={f.valor} onChange={(e) => rascunho.mudar({ valor: e.target.value })} placeholder="90,00" className="campo num" aria-invalid={!!erros.valor} />
            </Campo>
          </div>
        )}
      </Secao>

      <Secao titulo="Fotos">
        <CampoDeImagem rotulo="Foto de capa" ajuda="Aparece no topo da página do evento e nas listas." valor={f.foto} aoMudar={(foto) => rascunho.mudar({ foto: foto ?? 'culto' })} />
        <CampoDeGaleria rotulo="Galeria" ajuda="Fotos de edições anteriores ou do local. A primeira aparece maior." valor={f.galeria} aoMudar={(galeria) => rascunho.mudar({ galeria })} />
      </Secao>
    </PaginaDeCadastro>
  )
}
