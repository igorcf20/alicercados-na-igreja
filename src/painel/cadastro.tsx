import { ArrowLeft, FloppyDisk } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { formatar } from '../lib/datas'

/**
 * Moldura das páginas de cadastro do painel: volta, título, seções e uma barra de ações
 * que fica à vista. O rascunho é gravado a cada mudança; aqui só mostramos o estado dele.
 */
export function PaginaDeCadastro({
  voltar,
  rotuloVoltar,
  titulo,
  guardadoEm,
  aoDescartar,
  aoSalvar,
  rotuloSalvar,
  erros,
  children,
}: {
  voltar: string
  rotuloVoltar: string
  titulo: string
  guardadoEm: Date | null
  aoDescartar: () => void
  aoSalvar: () => void
  rotuloSalvar: string
  erros: string[]
  children: ReactNode
}) {
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        aoSalvar()
      }}
      className="mx-auto max-w-3xl"
    >
      <Link to={voltar} className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-suave hover:text-tinta">
        <ArrowLeft size={18} /> {rotuloVoltar}
      </Link>
      <h1 className="mt-2 text-3xl font-semibold md:text-4xl">{titulo}</h1>

      <div className="mt-8 grid gap-6">{children}</div>

      {erros.length > 0 && (
        <div role="alert" className="mt-6 rounded-campo bg-erro-fundo p-4 text-sm text-erro">
          <p className="font-semibold">Falta acertar {erros.length === 1 ? 'um ponto' : `${erros.length} pontos`} antes de salvar:</p>
          <ul className="mt-1 list-disc pl-5">
            {erros.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="sticky bottom-0 z-20 -mx-5 mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-linha bg-fundo/95 px-5 py-4 backdrop-blur-sm md:-mx-10 md:px-10">
        <p className="flex items-center gap-2 text-sm text-suave" aria-live="polite">
          {guardadoEm ? (
            <>
              <FloppyDisk size={18} className="text-ok" />
              <span className="num">Rascunho guardado às {formatar.hora(guardadoEm)}</span>
            </>
          ) : (
            'O que você digitar fica guardado como rascunho.'
          )}
        </p>
        <div className="flex gap-2">
          {guardadoEm && (
            <button type="button" className="botao botao-quieto" onClick={aoDescartar}>
              Descartar rascunho
            </button>
          )}
          <button type="submit" className="botao botao-cheio">
            {rotuloSalvar}
          </button>
        </div>
      </div>
    </form>
  )
}

export function Secao({ titulo, nota, children }: { titulo: string; nota?: string; children: ReactNode }) {
  return (
    <section className="cartao p-5 md:p-6">
      <h2 className="text-lg font-semibold">{titulo}</h2>
      {nota && <p className="mt-1 text-sm text-suave">{nota}</p>}
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5">{children}</div>
    </section>
  )
}

/** Aviso nas listas: existe um cadastro começado e não salvo. */
export function AvisoDeRascunho({ em, texto, para }: { em: Date | null; texto: string; para: string }) {
  if (!em) return null
  return (
    <Link to={para} className="flex flex-wrap items-center justify-between gap-3 rounded-campo bg-alerta-fundo px-5 py-3 text-alerta">
      <span className="flex items-center gap-2 font-medium">
        <FloppyDisk size={18} /> {texto}
      </span>
      <span className="num text-sm">
        Guardado em {formatar.dataCurta(em)}, {formatar.hora(em)}. Continuar
      </span>
    </Link>
  )
}

/** Página de detalhe: cabeçalho com volta e ações à direita. */
export function TopoDeDetalhe({ voltar, rotuloVoltar, children }: { voltar: string; rotuloVoltar: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link to={voltar} className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-suave hover:text-tinta">
        <ArrowLeft size={18} /> {rotuloVoltar}
      </Link>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}
