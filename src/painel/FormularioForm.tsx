import { ArrowDown, ArrowUp, Plus, Trash } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { PreencherFormulario } from '../componentes/formulario'
import { CampoDeImagem } from '../componentes/imagens'
import { useToque } from '../componentes/Toque'
import { Campo } from '../componentes/ui'
import { useFormularios } from '../lib/dados'
import { TIPOS, temOpcoes, type CampoDoFormulario, type Formulario, type TipoDeCampo } from '../lib/formularios'
import { useRascunho } from '../lib/rascunho'
import { PaginaDeCadastro, Secao } from './cadastro'

/** No rascunho as opções ficam como texto, uma por linha, para a pessoa poder digitar à vontade. */
type Pergunta = Omit<CampoDoFormulario, 'opcoes'> & { opcoesTexto: string }
type Ficha = Omit<Formulario, 'id' | 'campos' | 'encerraEm'> & { encerraEm: string; campos: Pergunta[] }

const novaPergunta = (tipo: TipoDeCampo = 'texto'): Pergunta => ({ id: `c-${Date.now()}`, rotulo: '', tipo, obrigatorio: false, ajuda: '', opcoesTexto: '' })
const opcoesDe = (texto: string) => texto.split('\n').map((o) => o.trim()).filter(Boolean)

const paraFormulario = (f: Ficha): Omit<Formulario, 'id'> => ({
  ...f,
  titulo: f.titulo.trim(),
  descricao: f.descricao.trim(),
  encerraEm: f.encerraEm || undefined,
  campos: f.campos.map(({ opcoesTexto, ...c }) => ({
    ...c,
    rotulo: c.rotulo.trim(),
    ajuda: c.ajuda?.trim() || undefined,
    opcoes: temOpcoes(c.tipo) ? opcoesDe(opcoesTexto) : undefined,
  })),
})

export function FormularioForm() {
  const { id: idDoFormulario } = useParams()
  const { porId, salvar, respostasDe } = useFormularios()
  const existente = porId(idDoFormulario)
  const inicial: Ficha = existente
    ? { ...existente, encerraEm: existente.encerraEm ?? '', campos: existente.campos.map((c) => ({ ...c, ajuda: c.ajuda ?? '', opcoesTexto: (c.opcoes ?? []).join('\n') })) }
    : {
        titulo: '',
        descricao: '',
        capa: 'recepcao',
        onde: 'site',
        ativo: true,
        encerraEm: '',
        campos: [
          { ...novaPergunta(), id: 'nome', rotulo: 'Seu nome', obrigatorio: true },
          { ...novaPergunta('telefone'), id: 'telefone', rotulo: 'Telefone com DDD', obrigatorio: true },
        ],
      }
  const rascunho = useRascunho<Ficha>(`formulario:${idDoFormulario ?? 'novo'}`, inicial)
  const [erros, setErros] = useState<Record<string, string>>({})
  const navegar = useNavigate()
  const avisar = useToque()
  const id = useId()
  const f = rascunho.valor

  if (idDoFormulario && !existente) return <Navigate to="/painel/formularios" replace />

  const respostas = existente ? respostasDe(existente.id).length : 0
  const mudarPergunta = (i: number, parte: Partial<Pergunta>) => rascunho.mudar({ campos: f.campos.map((c, j) => (j === i ? { ...c, ...parte } : c)) })
  const mover = (i: number, delta: number) => {
    const campos = [...f.campos]
    campos.splice(i + delta, 0, ...campos.splice(i, 1))
    rascunho.mudar({ campos })
  }

  const enviar = () => {
    const achados: Record<string, string> = {}
    if (f.titulo.trim().length < 3) achados.titulo = 'Dê um título ao formulário, com pelo menos 3 letras.'
    if (f.campos.length === 0) achados.campos = 'Adicione pelo menos uma pergunta.'
    f.campos.forEach((c, i) => {
      if (!c.rotulo.trim()) achados[`rotulo-${i}`] = `Escreva o texto da pergunta ${i + 1}.`
      if (temOpcoes(c.tipo)) {
        const opcoes = opcoesDe(c.opcoesTexto)
        if (opcoes.length < 2) achados[`opcoes-${i}`] = `A pergunta ${i + 1} precisa de pelo menos duas opções, uma por linha.`
        else if (new Set(opcoes).size !== opcoes.length) achados[`opcoes-${i}`] = `A pergunta ${i + 1} tem opções repetidas.`
      }
    })
    setErros(achados)
    if (Object.keys(achados).length) return
    const salvo = salvar({ ...paraFormulario(f), id: idDoFormulario })
    rascunho.descartar()
    avisar(existente ? 'Formulário atualizado' : 'Formulário criado')
    navegar(`/painel/formularios/${salvo}`)
  }

  return (
    <PaginaDeCadastro
      voltar={existente ? `/painel/formularios/${existente.id}` : '/painel/formularios'}
      rotuloVoltar={existente ? existente.titulo : 'Formulários'}
      titulo={existente ? 'Editar formulário' : 'Novo formulário'}
      guardadoEm={rascunho.guardadoEm}
      aoDescartar={() => {
        rascunho.descartar()
        setErros({})
      }}
      aoSalvar={enviar}
      rotuloSalvar={existente ? 'Salvar alterações' : 'Publicar formulário'}
      erros={Object.values(erros)}
    >
      <Secao titulo="Apresentação">
        <Campo rotulo="Título" id={`${id}-titulo`} erro={erros.titulo}>
          <input id={`${id}-titulo`} value={f.titulo} onChange={(e) => rascunho.mudar({ titulo: e.target.value })} className="campo" aria-invalid={!!erros.titulo} />
        </Campo>
        <Campo rotulo="Texto de abertura" id={`${id}-descricao`}>
          <textarea id={`${id}-descricao`} rows={3} value={f.descricao} onChange={(e) => rascunho.mudar({ descricao: e.target.value })} className="campo resize-y py-3 leading-relaxed" />
        </Campo>
        <CampoDeImagem rotulo="Foto de capa" valor={f.capa} aoMudar={(capa) => rascunho.mudar({ capa })} proporcao="16/9" opcional />
      </Secao>

      <Secao titulo="Onde aparece e até quando">
        <div className="grid gap-2" role="radiogroup" aria-label="Onde aparece">
          {(
            [
              ['site', 'Site público', 'Qualquer pessoa responde, sem login. Bom para visitantes.'],
              ['membros', 'Portal do membro', 'Só quem tem acesso ao portal. O nome de quem respondeu já vem junto.'],
            ] as const
          ).map(([valor, titulo, nota]) => (
            <label key={valor} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-campo border px-4 py-2 ${f.onde === valor ? 'border-primaria bg-tom' : 'border-linha'}`}>
              <input type="radio" name={`${id}-onde`} checked={f.onde === valor} onChange={() => rascunho.mudar({ onde: valor })} className="size-5 accent-(--primaria)" />
              <span>
                <span className="font-medium">{titulo}</span>
                <span className="block text-sm text-suave">{nota}</span>
              </span>
            </label>
          ))}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo rotulo="Último dia para responder (opcional)" id={`${id}-prazo`}>
            <input id={`${id}-prazo`} type="date" value={f.encerraEm} onChange={(e) => rascunho.mudar({ encerraEm: e.target.value })} className="campo num" />
          </Campo>
          <label className="flex min-h-12 cursor-pointer items-center gap-3 self-end">
            <input type="checkbox" checked={f.ativo} onChange={(e) => rascunho.mudar({ ativo: e.target.checked })} className="size-5 accent-(--primaria)" />
            <span className="font-medium">Recebendo respostas</span>
          </label>
        </div>
      </Secao>

      <Secao
        titulo="Perguntas"
        nota={respostas > 0 ? `Este formulário já tem ${respostas} ${respostas === 1 ? 'resposta' : 'respostas'}. Se tirar uma pergunta, ela deixa de aparecer na planilha.` : 'Peça só o que a equipe vai usar. Formulário curto recebe mais respostas.'}
      >
        {erros.campos && <p className="text-sm text-erro">{erros.campos}</p>}
        <ol className="grid gap-0 divide-y divide-linha">
          {f.campos.map((c, i) => (
            <li key={c.id} className="grid gap-4 py-5 first:pt-0">
              <div className="flex items-center justify-between gap-3">
                <span className="num text-sm font-semibold text-suave">Pergunta {i + 1}</span>
                <div className="flex gap-1">
                  <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Subir a pergunta ${i + 1}`} className="grid size-11 place-items-center rounded-campo text-suave hover:bg-superficie-2 hover:text-tinta disabled:opacity-30">
                    <ArrowUp size={18} />
                  </button>
                  <button type="button" onClick={() => mover(i, 1)} disabled={i === f.campos.length - 1} aria-label={`Descer a pergunta ${i + 1}`} className="grid size-11 place-items-center rounded-campo text-suave hover:bg-superficie-2 hover:text-tinta disabled:opacity-30">
                    <ArrowDown size={18} />
                  </button>
                  <button type="button" onClick={() => rascunho.mudar({ campos: f.campos.filter((_, j) => j !== i) })} aria-label={`Tirar a pergunta ${i + 1}`} className="grid size-11 place-items-center rounded-campo text-suave hover:bg-erro-fundo hover:text-erro">
                    <Trash size={18} />
                  </button>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
                <Campo rotulo="Texto da pergunta" id={`${id}-r${i}`} erro={erros[`rotulo-${i}`]}>
                  <input id={`${id}-r${i}`} value={c.rotulo} onChange={(e) => mudarPergunta(i, { rotulo: e.target.value })} className="campo" aria-invalid={!!erros[`rotulo-${i}`]} />
                </Campo>
                <Campo rotulo="Tipo de resposta" id={`${id}-t${i}`}>
                  <select id={`${id}-t${i}`} value={c.tipo} onChange={(e) => mudarPergunta(i, { tipo: e.target.value as TipoDeCampo })} className="campo">
                    {TIPOS.map((t) => (
                      <option key={t.valor} value={t.valor}>
                        {t.rotulo}
                      </option>
                    ))}
                  </select>
                </Campo>
              </div>
              {temOpcoes(c.tipo) && (
                <Campo rotulo="Opções, uma por linha" id={`${id}-o${i}`} erro={erros[`opcoes-${i}`]}>
                  <textarea id={`${id}-o${i}`} rows={Math.max(3, c.opcoesTexto.split('\n').length + 1)} value={c.opcoesTexto} onChange={(e) => mudarPergunta(i, { opcoesTexto: e.target.value })} className="campo resize-y py-3 leading-relaxed" aria-invalid={!!erros[`opcoes-${i}`]} />
                </Campo>
              )}
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                <Campo rotulo="Texto de ajuda (opcional)" id={`${id}-a${i}`}>
                  <input id={`${id}-a${i}`} value={c.ajuda ?? ''} onChange={(e) => mudarPergunta(i, { ajuda: e.target.value })} className="campo" />
                </Campo>
                <label className="flex min-h-12 cursor-pointer items-center gap-3">
                  <input type="checkbox" checked={c.obrigatorio} onChange={(e) => mudarPergunta(i, { obrigatorio: e.target.checked })} className="size-5 accent-(--primaria)" />
                  <span className="font-medium">Obrigatória</span>
                </label>
              </div>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="botao botao-contorno" onClick={() => rascunho.mudar({ campos: [...f.campos, novaPergunta()] })}>
            <Plus size={18} weight="bold" /> Pergunta
          </button>
          <button type="button" className="botao botao-quieto" onClick={() => rascunho.mudar({ campos: [...f.campos, { ...novaPergunta('escolha'), opcoesTexto: 'Sim\nNão' }] })}>
            <Plus size={18} weight="bold" /> Pergunta de escolha
          </button>
        </div>
      </Secao>

      <Secao titulo="Como fica para quem responde" nota="Prévia ao vivo. Aqui nada é enviado.">
        <div className="rounded-campo border border-dashed border-linha p-5 md:p-6">
          <h3 className="text-2xl font-semibold">{f.titulo || 'Título do formulário'}</h3>
          {f.descricao && <p className="mt-2 leading-relaxed text-suave">{f.descricao}</p>}
          <div className="mt-6">
            <PreencherFormulario key={f.campos.map((c) => c.id + c.tipo).join()} previa formulario={{ ...paraFormulario(f), id: 'previa', campos: paraFormulario(f).campos.map((c, i) => ({ ...c, rotulo: c.rotulo || `Pergunta ${i + 1}` })) }} aoEnviar={() => avisar('Na prévia, nada é enviado')} />
          </div>
        </div>
      </Secao>
    </PaginaDeCadastro>
  )
}
