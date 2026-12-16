import { Check, MapPin } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { AvisoDeServico } from '../componentes/AvisoDeServico'
import { SeloDeAcesso } from '../componentes/evento'
import { EU } from '../data/igreja'
import { Foto } from '../componentes/Foto'
import { useToque } from '../componentes/Toque'
import { Etiqueta } from '../componentes/ui'
import { gruposDe, podeVer, useEventos, useMembros } from '../lib/dados'
import { formatar, relativo } from '../lib/datas'
import { reaisCurto } from '../lib/dinheiro'

export function Inscricoes() {
  const { eventos: todos, inscricoes, alternarInscricao } = useEventos()
  const meusGrupos = gruposDe(useMembros().porId(EU))
  // cada pessoa vê os eventos públicos e os reservados aos grupos de que faz parte
  const eventos = todos.filter((e) => podeVer(e, meusGrupos))
  const avisar = useToque()
  const comVagas = eventos.filter((e) => e.vagas)
  const livres = eventos.filter((e) => !e.vagas)

  return (
    <div>
      <h1 className="text-3xl font-semibold">Eventos</h1>
      <p className="num mt-1 text-suave">
        {inscricoes.length === 0 ? 'Você ainda não se inscreveu em nenhum evento.' : `Você tem ${inscricoes.length} ${inscricoes.length === 1 ? 'inscrição' : 'inscrições'}.`}
      </p>

      <ul className="mt-6 grid gap-6">
        {comVagas.map((e) => {
          const inscrito = inscricoes.includes(e.id)
          const restam = e.vagas! - (e.inscritos ?? 0)
          const esgotado = restam <= 0 && !inscrito
          return (
            <li key={e.id} className="cartao overflow-hidden">
              <Link to={`/membro/eventos/${e.id}`} aria-label={`Ver detalhes de ${e.titulo}`}>
                <Foto chave={e.foto} alt="" proporcao="16/9" />
              </Link>
              <div className="p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <SeloDeAcesso evento={e} />
                  {inscrito && <Etiqueta tom="ok">Inscrito</Etiqueta>}
                  {restam > 0 && restam <= 12 && <Etiqueta tom="alerta">Restam {restam} vagas</Etiqueta>}
                  {esgotado && <Etiqueta tom="erro">Esgotado</Etiqueta>}
                </div>
                <h2 className="mt-2 text-2xl font-semibold">
                  <Link to={`/membro/eventos/${e.id}`} className="hover:text-primaria">
                    {e.titulo}
                  </Link>
                </h2>
                <p className="num mt-1 text-sm text-suave">
                  <span className="first-letter:uppercase">{formatar.dataLonga(e.inicio)}</span>, {formatar.hora(e.inicio)} · {relativo(e.inicio)}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-suave">
                  <MapPin size={16} /> {e.local}
                </p>
                <AvisoDeServico dia={e.inicio} className="mt-3" />
                <p className="mt-3 line-clamp-2 leading-relaxed">{e.descricao}</p>
                <div className="mt-5 flex items-center justify-between gap-4">
                  <p className="num text-lg font-semibold">{e.valor ? reaisCurto(e.valor) : 'Gratuito'}</p>
                  <button
                    type="button"
                    disabled={esgotado}
                    aria-pressed={inscrito}
                    className={`botao ${inscrito ? 'botao-contorno' : 'botao-cheio'} disabled:opacity-50`}
                    onClick={() => {
                      // inscrição gratuita responde na hora; a paga só vale depois do pagamento na secretaria
                      alternarInscricao(e.id)
                      avisar(
                        inscrito ? 'Inscrição cancelada' : e.valor ? 'Vaga reservada. Pague na secretaria para confirmar' : 'Inscrição feita',
                        () => alternarInscricao(e.id),
                      )
                    }}
                  >
                    {inscrito ? 'Cancelar inscrição' : (
                      <>
                        <Check size={18} weight="bold" /> {e.valor ? 'Reservar vaga' : 'Inscrever-me'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      <h2 className="mt-12 text-lg font-semibold">Entrada livre, sem inscrição</h2>
      <ul className="mt-2">
        {livres.map((e) => (
          <li key={e.id} className="border-b border-linha last:border-b-0">
            <Link to={`/membro/eventos/${e.id}`} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4 hover:text-primaria">
              <span className="flex flex-wrap items-center gap-2 font-medium">
                {e.titulo} <SeloDeAcesso evento={e} />
              </span>
              <span className="num shrink-0 text-sm text-suave">
                {formatar.diaSemanaCurto(e.inicio)}, {formatar.dataCurta(e.inicio)} · {formatar.hora(e.inicio)}
              </span>
              <AvisoDeServico dia={e.inicio} className="w-full" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
