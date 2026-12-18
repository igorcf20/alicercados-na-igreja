import { ArrowLeft, ArrowRight, Images, Trash, UploadSimple, X } from '@phosphor-icons/react'
import { useEffect, useId, useRef, useState } from 'react'
import { fotos } from '../data/igreja'
import { guardarImagem, TIPOS_ACEITOS, useImagem } from '../lib/imagens'
import { Foto } from './Foto'

const BIBLIOTECA = Object.keys(fotos)

/** Botão de envio: lê os arquivos, reduz e devolve as referências. O erro aparece logo abaixo. */
function Enviar({ varias, transparente, privada, aoEnviar, rotulo }: { varias?: boolean; transparente?: boolean; privada?: boolean; aoEnviar: (refs: string[]) => void; rotulo: string }) {
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const entrada = useRef<HTMLInputElement>(null)
  return (
    <div>
      <input
        ref={entrada}
        type="file"
        accept={TIPOS_ACEITOS.join(',')}
        multiple={varias}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={async (e) => {
          const arquivos = [...(e.target.files ?? [])]
          e.target.value = ''
          if (!arquivos.length) return
          setEnviando(true)
          setErro('')
          try {
            aoEnviar(await Promise.all(arquivos.map((a) => guardarImagem(a, transparente, privada))))
          } catch (falha) {
            setErro(falha instanceof Error ? falha.message : 'Não foi possível enviar a foto.')
          } finally {
            setEnviando(false)
          }
        }}
      />
      <button type="button" className="botao botao-contorno" disabled={enviando} onClick={() => entrada.current?.click()}>
        <UploadSimple size={18} /> {enviando ? 'Preparando a foto' : rotulo}
      </button>
      {erro && (
        <p role="alert" className="mt-2 text-sm text-erro">
          {erro}
        </p>
      )}
    </div>
  )
}

function Biblioteca({ aoEscolher, marcadas }: { aoEscolher: (ref: string) => void; marcadas: string[] }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-2">
      {BIBLIOTECA.map((chave) => (
        <li key={chave}>
          <button
            type="button"
            onClick={() => aoEscolher(chave)}
            aria-pressed={marcadas.includes(chave)}
            aria-label={fotos[chave as keyof typeof fotos].alt}
            className={`block w-full overflow-hidden rounded-campo outline-offset-2 transition-shadow duration-150 ${marcadas.includes(chave) ? 'ring-3 ring-primaria' : 'ring-1 ring-linha hover:ring-primaria'}`}
          >
            <Foto chave={chave} alt="" proporcao="1/1" />
          </button>
        </li>
      ))}
    </ul>
  )
}

/** Campo do logotipo: só envio (a biblioteca é de fotos) e a prévia inteira, sem corte. */
export function CampoDeLogotipo({ valor, aoMudar }: { valor: string; aoMudar: (ref: string) => void }) {
  const { src } = useImagem(valor || undefined)
  return (
    <fieldset className="grid gap-3">
      <legend className="text-sm font-medium">Logotipo</legend>
      <p className="-mt-1 text-sm text-suave">PNG com fundo transparente fica melhor. Sem logotipo, o site usa o símbolo do sistema.</p>
      <div className="flex flex-wrap items-center gap-3">
        {src && <img src={src} alt="Logotipo atual" className="h-14 max-w-48 object-contain" />}
        <Enviar rotulo="Enviar logotipo" transparente aoEnviar={([ref]) => aoMudar(ref)} />
        {valor && (
          <button type="button" className="botao botao-quieto text-erro" onClick={() => aoMudar('')}>
            Tirar logotipo
          </button>
        )}
      </div>
    </fieldset>
  )
}

/** Campo de foto única: capa de evento, imagem de banner, foto de cadastro. */
export function CampoDeImagem({
  rotulo,
  ajuda,
  valor,
  aoMudar,
  proporcao = '16/9',
  opcional,
  privada,
}: {
  rotulo: string
  ajuda?: string
  valor: string | undefined
  aoMudar: (ref: string | undefined) => void
  proporcao?: string
  opcional?: boolean
  /** foto de uma pessoa: no servidor, só abre para quem entrou */
  privada?: boolean
}) {
  const [aberta, setAberta] = useState(false)
  const id = useId()
  return (
    <fieldset className="grid gap-3">
      <legend className="text-sm font-medium">{rotulo}</legend>
      {ajuda && <p className="-mt-1 text-sm text-suave">{ajuda}</p>}
      <div className="grid gap-4 sm:grid-cols-[minmax(0,280px)_1fr] sm:items-start">
        {valor ? (
          <Foto chave={valor} alt="" proporcao={proporcao} className="rounded-campo" />
        ) : (
          <div className="grid place-items-center rounded-campo border border-dashed border-linha text-sm text-suave" style={{ aspectRatio: proporcao }}>
            Sem foto
          </div>
        )}
        <div className="flex flex-wrap items-start gap-2">
          <Enviar rotulo="Enviar foto" privada={privada} aoEnviar={([ref]) => aoMudar(ref)} />
          <button type="button" className="botao botao-contorno" aria-expanded={aberta} aria-controls={id} onClick={() => setAberta((v) => !v)}>
            <Images size={18} /> Biblioteca
          </button>
          {opcional && valor && (
            <button type="button" className="botao botao-quieto text-erro" onClick={() => aoMudar(undefined)}>
              Tirar foto
            </button>
          )}
        </div>
      </div>
      {aberta && (
        <div id={id} className="entra">
          <Biblioteca
            marcadas={valor ? [valor] : []}
            aoEscolher={(ref) => {
              aoMudar(ref)
              setAberta(false)
            }}
          />
        </div>
      )}
    </fieldset>
  )
}

/** Campo de galeria: várias fotos, com ordem e remoção. */
export function CampoDeGaleria({ rotulo, ajuda, valor, aoMudar }: { rotulo: string; ajuda?: string; valor: string[]; aoMudar: (refs: string[]) => void }) {
  const [aberta, setAberta] = useState(false)
  const id = useId()
  const mover = (i: number, d: number) => {
    const copia = [...valor]
    copia.splice(i + d, 0, ...copia.splice(i, 1))
    aoMudar(copia)
  }
  return (
    <fieldset className="grid gap-3">
      <legend className="text-sm font-medium">{rotulo}</legend>
      {ajuda && <p className="-mt-1 text-sm text-suave">{ajuda}</p>}
      {valor.length === 0 ? (
        <p className="rounded-campo border border-dashed border-linha p-6 text-center text-sm text-suave">Nenhuma foto na galeria ainda.</p>
      ) : (
        <ol className="grid grid-cols-[repeat(auto-fill,minmax(136px,1fr))] gap-3">
          {valor.map((ref, i) => (
            <li key={ref + i} className="overflow-hidden rounded-campo border border-linha bg-superficie">
              <Foto chave={ref} alt="" proporcao="4/3" />
              <div className="flex items-center justify-between px-1">
                <div className="flex">
                  <button type="button" disabled={i === 0} onClick={() => mover(i, -1)} aria-label={`Mover a foto ${i + 1} para antes`} className="grid size-10 place-items-center text-suave hover:text-tinta disabled:opacity-30">
                    <ArrowLeft size={16} />
                  </button>
                  <button type="button" disabled={i === valor.length - 1} onClick={() => mover(i, 1)} aria-label={`Mover a foto ${i + 1} para depois`} className="grid size-10 place-items-center text-suave hover:text-tinta disabled:opacity-30">
                    <ArrowRight size={16} />
                  </button>
                </div>
                <button type="button" onClick={() => aoMudar(valor.filter((_, n) => n !== i))} aria-label={`Tirar a foto ${i + 1} da galeria`} className="grid size-10 place-items-center text-suave hover:text-erro">
                  <Trash size={16} />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}
      <div className="flex flex-wrap items-start gap-2">
        <Enviar varias rotulo="Enviar fotos" aoEnviar={(refs) => aoMudar([...valor, ...refs])} />
        <button type="button" className="botao botao-contorno" aria-expanded={aberta} aria-controls={id} onClick={() => setAberta((v) => !v)}>
          <Images size={18} /> Biblioteca
        </button>
      </div>
      {aberta && (
        <div id={id} className="entra">
          <Biblioteca marcadas={valor} aoEscolher={(ref) => aoMudar(valor.includes(ref) ? valor.filter((v) => v !== ref) : [...valor, ref])} />
        </div>
      )}
    </fieldset>
  )
}

/** Galeria de leitura: miniaturas que abrem a foto grande, com setas e teclado. */
export function Galeria({ fotos: refs, titulo }: { fotos: string[]; titulo: string }) {
  const [aberta, setAberta] = useState<number | null>(null)
  const dialogo = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dialogo.current
    if (!d) return
    if (aberta !== null && !d.open) d.showModal()
    if (aberta === null && d.open) d.close()
  }, [aberta])
  if (refs.length === 0) return null
  const passo = (d: number) => setAberta((i) => (i === null ? i : (i + d + refs.length) % refs.length))
  // a grade nunca deixa buraco no meio: três colunas quando a conta fecha, e a primeira foto maior só quando sobra o espaço exato
  const tres = refs.length % 3 === 0 || refs.length > 4
  const grande = refs.length % 3 === 0
  const impar = refs.length % 2 === 1
  return (
    <>
      <ul className={`grid grid-cols-2 gap-2 md:gap-3 ${tres ? 'sm:grid-cols-3' : ''}`}>
        {refs.map((ref, i) => (
          <li key={ref + i} className={i === 0 ? `${impar ? 'max-sm:col-span-2' : ''} ${grande ? 'sm:col-span-2 sm:row-span-2' : ''}` : ''}>
            <button type="button" onClick={() => setAberta(i)} aria-label={`Abrir a foto ${i + 1} de ${refs.length}`} className="group block size-full overflow-hidden rounded-campo">
              <Foto chave={ref} proporcao="4/3" className="size-full" classeImagem="transition-transform duration-500 ease-saida [@media(hover:hover)]:group-hover:scale-[1.04]" />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialogo}
        aria-label={`Fotos: ${titulo}`}
        onClose={() => setAberta(null)}
        onClick={(e) => e.target === dialogo.current && setAberta(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') passo(1)
          if (e.key === 'ArrowLeft') passo(-1)
        }}
        className="m-auto w-[min(1100px,calc(100vw-2rem))] overflow-visible bg-transparent p-0 backdrop:bg-noite/85"
      >
        {aberta !== null && (
          <div className="entra">
            <Foto key={refs[aberta]} chave={refs[aberta]} proporcao="3/2" className="rounded-cartao" classeImagem="object-contain!" />
            <div className="mt-3 flex items-center justify-between text-neve">
              <p className="num text-sm">
                {aberta + 1} de {refs.length}
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={() => passo(-1)} aria-label="Foto anterior" className="grid size-11 place-items-center rounded-full bg-neve/15 hover:bg-neve/25">
                  <ArrowLeft size={20} />
                </button>
                <button type="button" onClick={() => passo(1)} aria-label="Próxima foto" className="grid size-11 place-items-center rounded-full bg-neve/15 hover:bg-neve/25">
                  <ArrowRight size={20} />
                </button>
                <button type="button" onClick={() => setAberta(null)} aria-label="Fechar" autoFocus className="grid size-11 place-items-center rounded-full bg-neve/15 hover:bg-neve/25">
                  <X size={20} />
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
