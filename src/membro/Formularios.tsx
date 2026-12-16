import { ArrowLeft, CaretRight, CheckCircle, Clock } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Foto } from '../componentes/Foto'
import { PreencherFormulario, RespostaRecebida } from '../componentes/formulario'
import { EU } from '../data/igreja'
import { useFormularios, useMembros } from '../lib/dados'
import { formatar } from '../lib/datas'
import { situacaoDe, type Formulario } from '../lib/formularios'

const prazo = (f: Formulario) => (f.encerraEm ? `Até ${formatar.dataCurta(new Date(`${f.encerraEm}T12:00`))}` : 'Sem prazo')

export function FormulariosDoMembro() {
  const { formularios, respostas } = useFormularios()
  const abertos = formularios.filter((f) => situacaoDe(f) === 'aberto')
  const respondi = (id: string) => respostas.some((r) => r.formulario === id && r.membro === EU)

  return (
    <div className="grid gap-6">
      <header>
        <h1 className="text-3xl font-semibold">Formulários</h1>
        <p className="mt-1 text-suave">Inscrições e pedidos abertos pela igreja.</p>
      </header>
      {abertos.length === 0 ? (
        <p className="rounded-campo bg-superficie-2 p-6 text-suave">Nenhum formulário aberto agora. Quando a igreja abrir uma inscrição, ela aparece aqui e nos avisos.</p>
      ) : (
        <ul className="grid gap-3">
          {abertos.map((f) => (
            <li key={f.id}>
              <Link to={`/membro/formularios/${f.id}`} className="cartao grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-4 p-3 pr-4 transition-colors duration-150 hover:bg-superficie-2">
                <Foto chave={f.capa ?? 'recepcao'} proporcao="1/1" className="rounded-campo" />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{f.titulo}</span>
                  <span className="num flex items-center gap-1.5 text-sm text-suave">
                    {respondi(f.id) ? (
                      <>
                        <CheckCircle size={16} weight="fill" className="text-ok" /> Você já respondeu
                      </>
                    ) : (
                      prazo(f)
                    )}
                  </span>
                </span>
                <CaretRight size={18} className="text-suave" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function FormularioDoMembro() {
  const { id } = useParams()
  const { porId, respostas, responder } = useFormularios()
  const eu = useMembros().porId(EU)
  const [enviado, setEnviado] = useState(false)
  const [denovo, setDenovo] = useState(false)
  const f = porId(id)
  if (!f) return <Navigate to="/membro/formularios" replace />

  const situacao = situacaoDe(f)
  const minha = respostas.filter((r) => r.formulario === f.id && r.membro === EU).sort((a, b) => b.em.localeCompare(a.em))[0]

  return (
    <article className="grid gap-6">
      <Link to="/membro/formularios" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-suave hover:text-tinta">
        <ArrowLeft size={18} /> Formulários
      </Link>
      <Foto chave={f.capa ?? 'recepcao'} proporcao="16/9" prioridade className="rounded-cartao" />
      <header>
        <h1 className="text-3xl leading-tight font-semibold">{f.titulo}</h1>
        {f.descricao && <p className="mt-2 leading-relaxed text-suave">{f.descricao}</p>}
        {f.encerraEm && situacao === 'aberto' && (
          <p className="num mt-3 flex items-center gap-2 text-sm text-suave">
            <Clock size={16} /> Respostas até {formatar.dataLonga(new Date(`${f.encerraEm}T12:00`))}
          </p>
        )}
      </header>

      {situacao !== 'aberto' ? (
        <p className="rounded-campo bg-superficie-2 p-5 text-suave">{situacao === 'encerrado' ? 'O prazo para responder terminou.' : 'A igreja pausou as respostas por enquanto.'}</p>
      ) : enviado ? (
        <RespostaRecebida titulo="Resposta enviada">
          <p className="leading-relaxed">A equipe responsável já pode ver o que você respondeu. Se mudar de ideia, responda de novo: vale a resposta mais recente.</p>
          <Link to="/membro" className="botao botao-contorno justify-self-start bg-superficie">
            Voltar ao início
          </Link>
        </RespostaRecebida>
      ) : minha && !denovo ? (
        <div className="grid justify-items-start gap-3 rounded-cartao bg-ok-fundo p-5">
          <p className="flex items-center gap-2 font-semibold text-ok">
            <CheckCircle size={20} weight="fill" /> Você respondeu em {formatar.dataCurta(new Date(minha.em))}, às {formatar.hora(new Date(minha.em))}
          </p>
          <button type="button" className="botao botao-contorno bg-superficie" onClick={() => setDenovo(true)}>
            Responder de novo
          </button>
        </div>
      ) : (
        <>
          {f.onde === 'membros' && <p className="rounded-campo bg-tom px-4 py-3 text-sm text-primaria">Respondendo como {eu?.nome}. Seu nome e telefone do cadastro vão junto.</p>}
          <PreencherFormulario
            formulario={f}
            aoEnviar={(valores) => {
              responder({ formulario: f.id, membro: EU, valores })
              setEnviado(true)
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        </>
      )}
    </article>
  )
}
