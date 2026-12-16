import { Trash } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { FaixaDeBanner } from '../componentes/banner'
import { CampoDeImagem } from '../componentes/imagens'
import { useToque } from '../componentes/Toque'
import { Campo } from '../componentes/ui'
import type { Banner } from '../data/igreja'
import { useBanners, useEventos, useMinisterios, ehPublico } from '../lib/dados'
import { useRascunho } from '../lib/rascunho'
import { PaginaDeCadastro, Secao } from './cadastro'

type Ficha = Omit<Banner, 'id'>
const EM_BRANCO: Ficha = { titulo: '', texto: '', imagem: 'culto', rotulo: '', link: '', ativo: true }

export function BannerForm() {
  const { id: idDoBanner } = useParams()
  const { banners, porId, salvar, repor } = useBanners()
  const { eventos } = useEventos()
  const { ministerios } = useMinisterios()
  const existente = porId(idDoBanner)
  const rascunho = useRascunho<Ficha>(`banner:${idDoBanner ?? 'novo'}`, existente ?? EM_BRANCO)
  const [erros, setErros] = useState<Record<string, string>>({})
  const navegar = useNavigate()
  const avisar = useToque()
  const id = useId()
  const f = rascunho.valor

  if (idDoBanner && !existente) return <Navigate to="/painel/site" replace />

  const destinos = [
    { valor: '', nome: 'Sem botão' },
    ...eventos.filter(ehPublico).map((e) => ({ valor: `/igreja/eventos/${e.id}`, nome: `Evento: ${e.titulo}` })),
    ...ministerios.map((m) => ({ valor: `/igreja/ministerios/${m.id}`, nome: `Ministério: ${m.nome}` })),
  ]
  const destinoProprio = !!f.link && !destinos.some((d) => d.valor === f.link)

  const enviar = () => {
    const achados: Record<string, string> = {}
    if (f.titulo.trim().length < 3) achados.titulo = 'Dê um título ao banner, com pelo menos 3 letras.'
    if (f.titulo.trim().length > 60) achados.titulo = 'O título passa de 60 letras e pode quebrar no celular. Encurte.'
    if (f.link && !f.rotulo?.trim()) achados.rotulo = 'Escreva o texto do botão, como "Ver o evento".'
    if (f.link && !/^(\/|https:\/\/)/.test(f.link)) achados.link = 'O endereço precisa começar com https:// ou ser uma página do site.'
    setErros(achados)
    if (Object.keys(achados).length) return
    salvar({ ...f, id: idDoBanner, titulo: f.titulo.trim(), texto: f.texto.trim(), rotulo: f.link ? f.rotulo?.trim() : undefined, link: f.link || undefined })
    rascunho.descartar()
    avisar(existente ? 'Banner atualizado' : 'Banner criado')
    navegar('/painel/site')
  }

  return (
    <PaginaDeCadastro
      voltar="/painel/site"
      rotuloVoltar="Site"
      titulo={existente ? 'Editar banner' : 'Novo banner'}
      guardadoEm={rascunho.guardadoEm}
      aoDescartar={() => {
        rascunho.descartar()
        setErros({})
      }}
      aoSalvar={enviar}
      rotuloSalvar={existente ? 'Salvar alterações' : 'Salvar banner'}
      erros={Object.values(erros)}
    >
      <Secao titulo="Como vai aparecer" nota="A prévia muda enquanto você preenche.">
        <div className="overflow-hidden rounded-campo">
          <FaixaDeBanner banner={{ ...f, id: 'previa', titulo: f.titulo || 'Título do banner' }} previa />
        </div>
      </Secao>

      <Secao titulo="Conteúdo">
        <Campo rotulo="Título" id={`${id}-titulo`} erro={erros.titulo}>
          <input id={`${id}-titulo`} value={f.titulo} onChange={(e) => rascunho.mudar({ titulo: e.target.value })} className="campo" aria-invalid={!!erros.titulo} />
        </Campo>
        <Campo rotulo="Texto de apoio" id={`${id}-texto`}>
          <textarea id={`${id}-texto`} rows={3} value={f.texto} onChange={(e) => rascunho.mudar({ texto: e.target.value })} className="campo resize-y py-3 leading-relaxed" />
        </Campo>
        <CampoDeImagem rotulo="Imagem" ajuda="Fotos horizontais funcionam melhor. O texto fica sobre a parte esquerda." valor={f.imagem} aoMudar={(imagem) => rascunho.mudar({ imagem: imagem ?? 'culto' })} proporcao="21/9" />
      </Secao>

      <Secao titulo="Botão">
        <Campo rotulo="Para onde o botão leva" id={`${id}-destino`}>
          <select id={`${id}-destino`} value={destinoProprio ? 'outro' : (f.link ?? '')} onChange={(e) => rascunho.mudar({ link: e.target.value === 'outro' ? 'https://' : e.target.value })} className="campo">
            {destinos.map((d) => (
              <option key={d.valor} value={d.valor}>
                {d.nome}
              </option>
            ))}
            <option value="outro">Outro endereço</option>
          </select>
        </Campo>
        {destinoProprio && (
          <Campo rotulo="Endereço" id={`${id}-link`} erro={erros.link}>
            <input id={`${id}-link`} type="url" value={f.link} onChange={(e) => rascunho.mudar({ link: e.target.value })} className="campo" aria-invalid={!!erros.link} />
          </Campo>
        )}
        {f.link && (
          <Campo rotulo="Texto do botão" id={`${id}-rotulo`} erro={erros.rotulo}>
            <input id={`${id}-rotulo`} value={f.rotulo ?? ''} onChange={(e) => rascunho.mudar({ rotulo: e.target.value })} placeholder="Ver o evento" className="campo" aria-invalid={!!erros.rotulo} />
          </Campo>
        )}
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={f.ativo} onChange={(e) => rascunho.mudar({ ativo: e.target.checked })} className="size-5 accent-(--primaria)" />
          Pôr no ar assim que salvar
        </label>
      </Secao>

      {existente && (
        <button
          type="button"
          className="botao botao-quieto justify-self-start text-erro"
          onClick={() => {
            const antes = banners
            repor(banners.filter((b) => b.id !== existente.id))
            rascunho.descartar()
            avisar('Banner excluído', () => repor(antes))
            navegar('/painel/site')
          }}
        >
          <Trash size={18} /> Excluir este banner
        </button>
      )}
    </PaginaDeCadastro>
  )
}
