import { ArrowDown, ArrowSquareOut, ArrowUp, PencilSimple, Plus } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { Foto } from '../componentes/Foto'
import { useToque } from '../componentes/Toque'
import { Etiqueta } from '../componentes/ui'
import { useBanners, useMinisterios } from '../lib/dados'
import { useTemRascunho } from '../lib/rascunho'
import { AvisoDeRascunho } from './cadastro'
import { Transmissao } from './Transmissao'

export function SitePainel() {
  const { banners, alternar, mover } = useBanners()
  const { ministerios } = useMinisterios()
  const rascunho = useTemRascunho('banner:novo')
  const avisar = useToque()
  const noAr = banners.filter((b) => b.ativo).length

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">Site</h1>
          <p className="mt-1 text-suave">Os destaques e as páginas que o visitante encontra no site da igreja.</p>
        </div>
        <Link to="/igreja" className="botao botao-contorno">
          Abrir o site <ArrowSquareOut size={16} />
        </Link>
      </header>

      <Transmissao />

      <section aria-labelledby="titulo-banners">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="titulo-banners" className="text-xl font-semibold">
              Banners
            </h2>
            <p className="num mt-1 text-sm text-suave">
              {noAr === 0 ? 'Nenhum banner no ar: a faixa de destaques fica escondida no site.' : `${noAr} no ar, na ordem abaixo. Aparecem logo depois da abertura do site e no início do portal.`}
            </p>
          </div>
          <Link to="/painel/site/banners/novo" className="botao botao-cheio">
            <Plus size={18} weight="bold" /> Novo banner
          </Link>
        </div>
        <div className="mt-4">
          <AvisoDeRascunho em={rascunho} texto="Você começou um banner e não salvou" para="/painel/site/banners/novo" />
        </div>
        {banners.length === 0 ? (
          <div className="mt-4 rounded-cartao border border-dashed border-linha p-12 text-center">
            <p className="text-lg font-semibold">Nenhum banner criado</p>
            <p className="mt-1 text-suave">Use um banner para divulgar uma campanha, um evento ou um aviso importante.</p>
          </div>
        ) : (
          <ol className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3">
            {banners.map((b, i) => (
              <li key={b.id} className="cartao flex flex-wrap items-center gap-4 p-3 sm:flex-nowrap">
                <Foto chave={b.imagem} alt="" proporcao="16/9" className={`w-full shrink-0 rounded-campo sm:w-44 ${b.ativo ? '' : 'opacity-50'}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-lg font-semibold">{b.titulo}</p>
                    <Etiqueta tom={b.ativo ? 'ok' : 'neutro'}>{b.ativo ? 'No ar' : 'Pausado'}</Etiqueta>
                  </div>
                  <p className="line-clamp-2 text-sm text-suave">{b.texto}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button type="button" disabled={i === 0} onClick={() => mover(b.id, -1)} aria-label={`Subir o banner ${b.titulo}`} className="grid size-11 place-items-center rounded-full text-suave hover:bg-superficie-2 hover:text-tinta disabled:opacity-30">
                    <ArrowUp size={18} />
                  </button>
                  <button type="button" disabled={i === banners.length - 1} onClick={() => mover(b.id, 1)} aria-label={`Descer o banner ${b.titulo}`} className="grid size-11 place-items-center rounded-full text-suave hover:bg-superficie-2 hover:text-tinta disabled:opacity-30">
                    <ArrowDown size={18} />
                  </button>
                  <button
                    type="button"
                    className="botao botao-quieto"
                    aria-pressed={b.ativo}
                    onClick={() => {
                      alternar(b.id)
                      avisar(b.ativo ? 'Banner pausado' : 'Banner no ar', () => alternar(b.id))
                    }}
                  >
                    {b.ativo ? 'Pausar' : 'Pôr no ar'}
                  </button>
                  <Link to={`/painel/site/banners/${b.id}`} className="botao botao-contorno">
                    <PencilSimple size={16} /> Editar
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section aria-labelledby="titulo-paginas">
        <h2 id="titulo-paginas" className="text-xl font-semibold">
          Páginas dos ministérios
        </h2>
        <p className="mt-1 text-sm text-suave">Cada ministério tem uma página no site, com capa, texto e galeria.</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {ministerios.map((m) => (
            <li key={m.id}>
              <Link to={`/painel/site/ministerios/${m.id}`} className="cartao group block overflow-hidden transition-colors duration-150 hover:border-primaria">
                <Foto chave={m.foto} alt="" proporcao="16/9" />
                <div className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{m.nome}</p>
                    <p className="num truncate text-sm text-suave">
                      {m.lider} · {m.galeria.length} {m.galeria.length === 1 ? 'foto' : 'fotos'}
                    </p>
                  </div>
                  <PencilSimple size={18} className="shrink-0 text-suave group-hover:text-primaria" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
