import { useId, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { CampoDeGaleria, CampoDeImagem } from '../componentes/imagens'
import { useToque } from '../componentes/Toque'
import { Campo } from '../componentes/ui'
import type { Ministerio } from '../data/igreja'
import { useMembros, useMinisterios } from '../lib/dados'
import { useRascunho } from '../lib/rascunho'
import { PaginaDeCadastro, Secao } from './cadastro'

export function MinisterioForm() {
  const { id: idDoMinisterio } = useParams()
  const { porId, salvar } = useMinisterios()
  const { membros } = useMembros()
  const existente = porId(idDoMinisterio)
  // o gancho precisa de um valor mesmo quando o endereço não existe; o redirecionamento vem logo abaixo
  const rascunho = useRascunho<Ministerio>(`ministerio:${idDoMinisterio}`, existente ?? { id: '', nome: '', resumo: '', lider: '', encontro: '', foto: 'culto', descricao: '', galeria: [] })
  const [erros, setErros] = useState<Record<string, string>>({})
  const navegar = useNavigate()
  const avisar = useToque()
  const id = useId()
  const f = rascunho.valor

  if (!existente) return <Navigate to="/painel/site" replace />

  const lideres = [...new Set([f.lider, ...membros.filter((m) => m.lider).map((m) => m.nome)])].filter(Boolean)

  const enviar = () => {
    const achados: Record<string, string> = {}
    if (f.nome.trim().length < 3) achados.nome = 'Dê um nome ao ministério, com pelo menos 3 letras.'
    if (f.resumo.trim().length < 10) achados.resumo = 'Escreva uma frase de resumo: ela aparece na lista de ministérios do site.'
    if (f.resumo.trim().length > 120) achados.resumo = 'O resumo passa de 120 letras. Deixe o detalhe para o texto da página.'
    setErros(achados)
    if (Object.keys(achados).length) return
    salvar({ ...f, nome: f.nome.trim(), resumo: f.resumo.trim(), descricao: f.descricao.trim(), encontro: f.encontro.trim() })
    rascunho.descartar()
    avisar('Página do ministério atualizada')
    navegar('/painel/site')
  }

  return (
    <PaginaDeCadastro
      voltar="/painel/site"
      rotuloVoltar="Site"
      titulo={`Página: ${existente.nome}`}
      guardadoEm={rascunho.guardadoEm}
      aoDescartar={() => {
        rascunho.descartar()
        setErros({})
      }}
      aoSalvar={enviar}
      rotuloSalvar="Salvar alterações"
      erros={Object.values(erros)}
    >
      <Secao titulo="Apresentação">
        <Campo rotulo="Nome" id={`${id}-nome`} erro={erros.nome}>
          <input id={`${id}-nome`} value={f.nome} onChange={(e) => rascunho.mudar({ nome: e.target.value })} className="campo" aria-invalid={!!erros.nome} />
        </Campo>
        <Campo rotulo="Resumo (uma frase)" id={`${id}-resumo`} erro={erros.resumo}>
          <input id={`${id}-resumo`} value={f.resumo} onChange={(e) => rascunho.mudar({ resumo: e.target.value })} className="campo" aria-invalid={!!erros.resumo} />
        </Campo>
        <Campo rotulo="Texto da página" id={`${id}-descricao`}>
          <textarea id={`${id}-descricao`} rows={6} value={f.descricao} onChange={(e) => rascunho.mudar({ descricao: e.target.value })} className="campo resize-y py-3 leading-relaxed" />
        </Campo>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo rotulo="Liderança" id={`${id}-lider`}>
            <select id={`${id}-lider`} value={f.lider} onChange={(e) => rascunho.mudar({ lider: e.target.value })} className="campo">
              {lideres.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </Campo>
          <Campo rotulo="Quando se encontra" id={`${id}-encontro`}>
            <input id={`${id}-encontro`} value={f.encontro} onChange={(e) => rascunho.mudar({ encontro: e.target.value })} className="campo" />
          </Campo>
        </div>
      </Secao>
      <Secao titulo="Fotos">
        <CampoDeImagem rotulo="Foto de capa" ajuda="Abre a página do ministério e aparece na lista do site." valor={f.foto} aoMudar={(foto) => rascunho.mudar({ foto: foto ?? 'culto' })} />
        <CampoDeGaleria rotulo="Galeria" ajuda="A primeira foto aparece maior." valor={f.galeria} aoMudar={(galeria) => rascunho.mudar({ galeria })} />
      </Secao>
    </PaginaDeCadastro>
  )
}
