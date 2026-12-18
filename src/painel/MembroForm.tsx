import { useId, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { CampoDeImagem } from '../componentes/imagens'
import { useToque } from '../componentes/Toque'
import { Campo } from '../componentes/ui'
import type { Membro, Situacao } from '../data/igreja'
import { useGrupos, useMembros } from '../lib/dados'
import { useRascunho } from '../lib/rascunho'
import { PaginaDeCadastro, Secao } from './cadastro'

type Ficha = Omit<Membro, 'id'>

const EM_BRANCO: Ficha = {
  nome: '',
  situacao: 'Visitante',
  desde: new Date().getFullYear(),
  grupo: '',
  ministerios: [],
  telefone: '',
  aniversario: '',
  email: '',
  endereco: '',
  foto: undefined,
  lider: false,
  batizado: false,
  observacoes: '',
}

/** "14/03" ou "14-3" vira "03-14"; devolve null se não for um dia que existe. */
function lerAniversario(texto: string) {
  const m = texto.trim().match(/^(\d{1,2})\D+(\d{1,2})$/)
  if (!m) return null
  const [dia, mes] = [Number(m[1]), Number(m[2])]
  if (mes < 1 || mes > 12 || dia < 1 || dia > new Date(2024, mes, 0).getDate()) return null
  return `${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
}
const mostrarAniversario = (mmdd: string) => (/^\d\d-\d\d$/.test(mmdd) ? `${mmdd.slice(3)}/${mmdd.slice(0, 2)}` : mmdd)

export function MembroForm() {
  const { id: idDoMembro } = useParams()
  const { membros, porId, salvar } = useMembros()
  const { grupos: listaDeGrupos } = useGrupos()
  const existente = porId(idDoMembro ?? '')
  const rascunho = useRascunho<Ficha>(`membro:${idDoMembro ?? 'novo'}`, existente ? { ...EM_BRANCO, ...existente, aniversario: mostrarAniversario(existente.aniversario) } : EM_BRANCO)
  const [erros, setErros] = useState<Record<string, string>>({})
  const navegar = useNavigate()
  const avisar = useToque()
  const id = useId()
  const f = rascunho.valor

  if (idDoMembro && !existente) return <Navigate to="/painel/membros" replace />

  const grupos = [...new Set([...listaDeGrupos.map((g) => g.nome), ...membros.map((m) => m.grupo)].filter((g) => g && g !== 'Sem grupo'))]
  const todosOsMinisterios = [...new Set(membros.flatMap((m) => m.ministerios))].sort((a, b) => a.localeCompare(b, 'pt-BR'))

  const enviar = () => {
    const achados: Record<string, string> = {}
    const nome = f.nome.trim().replace(/\s+/g, ' ')
    if (nome.split(' ').length < 2) achados.nome = 'Escreva nome e sobrenome.'
    const aniversario = f.aniversario ? lerAniversario(f.aniversario) : ''
    if (aniversario === null) achados.aniversario = 'Use dia e mês, como 14/03.'
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) achados.email = 'Confira o e-mail: falta o @ ou o final do endereço.'
    if (f.desde < 1900 || f.desde > new Date().getFullYear()) achados.desde = `Use um ano entre 1900 e ${new Date().getFullYear()}.`
    setErros(achados)
    if (Object.keys(achados).length) return
    const salvo = salvar({ ...f, id: idDoMembro, nome, aniversario: aniversario ?? '', email: f.email?.trim(), telefone: f.telefone.trim() })
    rascunho.descartar()
    avisar(existente ? 'Cadastro atualizado' : `${nome.split(' ')[0]} entrou no cadastro`)
    navegar(`/painel/membros/${salvo}`)
  }

  return (
    <PaginaDeCadastro
      voltar={existente ? `/painel/membros/${existente.id}` : '/painel/membros'}
      rotuloVoltar={existente ? existente.nome : 'Membros'}
      titulo={existente ? 'Editar cadastro' : 'Nova pessoa'}
      guardadoEm={rascunho.guardadoEm}
      aoDescartar={() => {
        rascunho.descartar()
        setErros({})
      }}
      aoSalvar={enviar}
      rotuloSalvar={existente ? 'Salvar alterações' : 'Salvar cadastro'}
      erros={Object.values(erros)}
    >
      <Secao titulo="Identificação">
        <Campo rotulo="Nome completo" id={`${id}-nome`} erro={erros.nome}>
          <input id={`${id}-nome`} value={f.nome} onChange={(e) => rascunho.mudar({ nome: e.target.value })} className="campo" autoComplete="off" aria-invalid={!!erros.nome} />
        </Campo>
        <div className="grid gap-5 sm:grid-cols-3">
          <Campo rotulo="Situação" id={`${id}-situacao`}>
            <select id={`${id}-situacao`} value={f.situacao} onChange={(e) => rascunho.mudar({ situacao: e.target.value as Situacao })} className="campo">
              <option>Visitante</option>
              <option>Congregado</option>
              <option>Membro</option>
            </select>
          </Campo>
          <Campo rotulo="Na igreja desde" id={`${id}-desde`} erro={erros.desde}>
            <input id={`${id}-desde`} type="number" inputMode="numeric" value={f.desde} onChange={(e) => rascunho.mudar({ desde: Number(e.target.value) })} className="campo num" aria-invalid={!!erros.desde} />
          </Campo>
          <Campo rotulo="Aniversário (dia/mês)" id={`${id}-aniversario`} erro={erros.aniversario}>
            <input id={`${id}-aniversario`} value={f.aniversario} onChange={(e) => rascunho.mudar({ aniversario: e.target.value })} placeholder="14/03" inputMode="numeric" className="campo num" aria-invalid={!!erros.aniversario} />
          </Campo>
        </div>
        <CampoDeImagem privada rotulo="Foto" ajuda="Opcional. Aparece na ficha e nas escalas." valor={f.foto} aoMudar={(foto) => rascunho.mudar({ foto })} proporcao="1/1" opcional />
      </Secao>

      <Secao titulo="Contato">
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo rotulo="Telefone" id={`${id}-telefone`}>
            <input id={`${id}-telefone`} type="tel" value={f.telefone} onChange={(e) => rascunho.mudar({ telefone: e.target.value })} className="campo num" autoComplete="off" />
          </Campo>
          <Campo rotulo="E-mail" id={`${id}-email`} erro={erros.email}>
            <input id={`${id}-email`} type="email" value={f.email ?? ''} onChange={(e) => rascunho.mudar({ email: e.target.value })} className="campo" autoComplete="off" aria-invalid={!!erros.email} />
          </Campo>
        </div>
        <Campo rotulo="Endereço" id={`${id}-endereco`}>
          <input id={`${id}-endereco`} value={f.endereco ?? ''} onChange={(e) => rascunho.mudar({ endereco: e.target.value })} className="campo" autoComplete="off" />
        </Campo>
      </Secao>

      <Secao titulo="Vida na igreja">
        <Campo rotulo="Célula" id={`${id}-grupo`}>
          <select id={`${id}-grupo`} value={f.grupo === 'Sem grupo' ? '' : f.grupo} onChange={(e) => rascunho.mudar({ grupo: e.target.value })} className="campo">
            <option value="">Sem célula</option>
            {grupos.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </Campo>
        <fieldset>
          <legend className="text-sm font-medium">Serve em</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {todosOsMinisterios.map((m) => {
              const marcado = f.ministerios.includes(m)
              return (
                <label key={m} className={`flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-base font-medium transition-colors duration-150 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primaria ${marcado ? 'border-primaria bg-tom text-primaria' : 'border-linha text-suave hover:text-tinta'}`}>
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={marcado}
                    onChange={() => rascunho.mudar({ ministerios: marcado ? f.ministerios.filter((x) => x !== m) : [...f.ministerios, m] })}
                  />
                  {m}
                </label>
              )
            })}
          </div>
        </fieldset>
        <div className="grid gap-3">
          <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" checked={!!f.batizado} onChange={(e) => rascunho.mudar({ batizado: e.target.checked })} className="size-5 accent-(--primaria)" />
            Batizado
          </label>
          <label className="flex min-h-11 items-start gap-3">
            <input type="checkbox" checked={!!f.lider} onChange={(e) => rascunho.mudar({ lider: e.target.checked })} className="mt-0.5 size-5 accent-(--primaria)" />
            <span>
              Faz parte da liderança
              <span className="block text-sm text-suave">Passa a ver os eventos marcados como só para líderes.</span>
            </span>
          </label>
        </div>
        <Campo rotulo="Observações da secretaria" id={`${id}-obs`}>
          <textarea id={`${id}-obs`} rows={4} value={f.observacoes ?? ''} onChange={(e) => rascunho.mudar({ observacoes: e.target.value })} className="campo resize-y py-3 leading-relaxed" />
        </Campo>
      </Secao>
    </PaginaDeCadastro>
  )
}
