import { Check } from '@phosphor-icons/react'
import { useId, useState, type ReactNode } from 'react'
import { validarResposta, type CampoDoFormulario, type Formulario, type Valor } from '../lib/formularios'

/** Um campo como quem responde vê: rótulo em cima, ajuda logo abaixo, erro embaixo. */
function CampoRespondivel({ campo: c, valor, aoMudar, erro }: { campo: CampoDoFormulario; valor: Valor | undefined; aoMudar: (v: Valor) => void; erro?: string }) {
  const id = useId()
  const rotulo = (
    <>
      {c.rotulo}
      {!c.obrigatorio && <span className="font-normal text-suave"> (opcional)</span>}
    </>
  )
  const ajuda = c.ajuda && (
    <p id={`${id}-ajuda`} className="text-sm text-suave">
      {c.ajuda}
    </p>
  )
  const descricao = [c.ajuda && `${id}-ajuda`, erro && `${id}-erro`].filter(Boolean).join(' ') || undefined
  const mensagem = erro && (
    <p id={`${id}-erro`} className="text-sm text-erro">
      {erro}
    </p>
  )

  if (c.tipo === 'escolha' || c.tipo === 'varias') {
    const marcados = Array.isArray(valor) ? valor : valor ? [valor] : []
    const varias = c.tipo === 'varias'
    return (
      <fieldset className="grid gap-2" aria-describedby={descricao} aria-invalid={!!erro}>
        <legend className="mb-2 text-base font-medium">{rotulo}</legend>
        {ajuda}
        <div className={`grid gap-2 ${(c.opcoes?.length ?? 0) > 4 ? 'sm:grid-cols-2' : ''}`}>
          {c.opcoes?.map((o) => {
            const ativo = marcados.includes(o)
            return (
              <label
                key={o}
                className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-campo border px-4 transition-colors duration-150 ${ativo ? 'border-primaria bg-tom' : 'border-linha bg-superficie hover:border-suave'}`}
              >
                <input
                  type={varias ? 'checkbox' : 'radio'}
                  name={id}
                  checked={ativo}
                  onChange={() => aoMudar(varias ? (ativo ? marcados.filter((m) => m !== o) : [...marcados, o]) : o)}
                  className="size-5 shrink-0 accent-(--primaria)"
                />
                <span>{o}</span>
              </label>
            )
          })}
        </div>
        {mensagem}
      </fieldset>
    )
  }

  const comum = {
    id,
    value: typeof valor === 'string' ? valor : '',
    onChange: (e: { target: { value: string } }) => aoMudar(e.target.value),
    'aria-invalid': !!erro,
    'aria-describedby': descricao,
  }
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-base font-medium">
        {rotulo}
      </label>
      {ajuda}
      {c.tipo === 'paragrafo' ? (
        <textarea {...comum} rows={4} className="campo resize-y py-3 leading-relaxed" />
      ) : (
        <input
          {...comum}
          type={c.tipo === 'data' ? 'date' : c.tipo === 'email' ? 'email' : c.tipo === 'telefone' ? 'tel' : 'text'}
          inputMode={c.tipo === 'numero' ? 'decimal' : c.tipo === 'telefone' ? 'tel' : undefined}
          autoComplete={c.tipo === 'telefone' ? 'tel' : c.tipo === 'email' ? 'email' : c.id === 'nome' ? 'name' : undefined}
          className={`campo ${c.tipo === 'data' || c.tipo === 'numero' || c.tipo === 'telefone' ? 'num' : ''}`}
        />
      )}
      {mensagem}
    </div>
  )
}

/**
 * Formulário respondível. Confere tudo ao enviar, leva o foco ao primeiro erro
 * e só chama `aoEnviar` com respostas válidas.
 */
export function PreencherFormulario({
  formulario: f,
  aoEnviar,
  rodape,
  previa,
}: {
  formulario: Formulario
  aoEnviar: (valores: Record<string, Valor>) => void
  rodape?: ReactNode
  /** dentro de outro formulário (a prévia do painel): sem <form>, para não enviar o de fora */
  previa?: boolean
}) {
  const [valores, setValores] = useState<Record<string, Valor>>({})
  const [erros, setErros] = useState<Record<string, string>>({})
  const [tentou, setTentou] = useState(false)

  const mudar = (campo: string, v: Valor) => {
    const proximos = { ...valores, [campo]: v }
    setValores(proximos)
    // depois da primeira tentativa, o erro some assim que a pessoa corrige
    if (tentou) setErros(validarResposta(f.campos, proximos))
  }

  const tentar = (raiz: HTMLElement) => {
    const achados = validarResposta(f.campos, valores)
    setErros(achados)
    setTentou(true)
    const primeiro = f.campos.find((c) => achados[c.id])
    if (primeiro) {
      raiz.querySelector<HTMLElement>(`[data-campo="${primeiro.id}"] input, [data-campo="${primeiro.id}"] textarea`)?.focus()
      return
    }
    aoEnviar(valores)
  }

  const conteudo = (
    <>
      {f.campos.map((c) => (
        <div key={c.id} data-campo={c.id}>
          <CampoRespondivel campo={c} valor={valores[c.id]} aoMudar={(v) => mudar(c.id, v)} erro={erros[c.id]} />
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-4">
        <button
          type={previa ? 'button' : 'submit'}
          className="botao botao-cheio h-12 px-6 text-lg"
          onClick={previa ? (e) => tentar(e.currentTarget.closest('[data-previa]')!) : undefined}
        >
          Enviar resposta
        </button>
        {rodape}
      </div>
    </>
  )

  if (previa)
    return (
      <div data-previa className="grid gap-7">
        {conteudo}
      </div>
    )
  return (
    <form
      noValidate
      className="grid gap-7"
      onSubmit={(e) => {
        e.preventDefault()
        tentar(e.currentTarget)
      }}
    >
      {conteudo}
    </form>
  )
}

/** Confirmação depois do envio. */
export function RespostaRecebida({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="entra grid justify-items-start gap-4 rounded-cartao bg-ok-fundo p-6 text-ok md:p-8" role="status">
      <span className="grid size-12 place-items-center rounded-full bg-ok text-neve">
        <Check size={26} weight="bold" />
      </span>
      <h2 className="text-2xl font-semibold text-tinta">{titulo}</h2>
      <div className="grid gap-4 text-tinta">{children}</div>
    </div>
  )
}
