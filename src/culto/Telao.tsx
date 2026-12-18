import { useEffect } from 'react'
import { presentes, SALAS } from '../lib/criancas'
import { useCriancas } from '../lib/dados'
import { Quadro } from './Quadro'
import { useSinal } from './sinal'

/** Saída do projetor: só o quadro, em tela cheia. Abra numa segunda tela e aperte F11. */
export default function Telao() {
  const sinal = useSinal()
  // o ministério infantil chama o responsável pelo código da etiqueta, sem expor o nome da criança
  const chamados = presentes(useCriancas().deHoje).filter((e) => e.chamado)
  useEffect(() => {
    document.title = 'Telão · Alicerçados'
  }, [])
  return (
    <main className="grid h-dvh place-items-center bg-noite">
      <h1 className="sr-only">Telão do culto</h1>
      <div className="@container relative aspect-video w-[min(100vw,177.78dvh)]">
        <Quadro sinal={sinal} animar className="size-full" />
        {chamados.length > 0 && (
          <p role="status" className="quadro-sobe absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-center gap-x-[1.4cqw] bg-acento-claro px-[3cqw] py-[1.2cqw] text-[1.9cqw] font-semibold text-noite">
            Ministério infantil chama:
            {chamados.map((e) => (
              <span key={e.crianca} className="num">
                {e.codigo} ({SALAS.find((s) => s.id === e.sala)?.nome})
              </span>
            ))}
          </p>
        )}
      </div>
    </main>
  )
}
