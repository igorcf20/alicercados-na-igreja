import { Bell, BookOpenText, CalendarCheck, HouseSimple, SunHorizon } from '@phosphor-icons/react'
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { LembreteDoDia } from '../componentes/LembreteDoDia'
import { Marca } from '../componentes/Marca'
import { ProvedorDeToque } from '../componentes/Toque'
import { Avatar } from '../componentes/ui'
import { EU } from '../data/igreja'
import { useIgreja } from '../lib/cadastroIgreja'
import { useAvisos, useMembros } from '../lib/dados'
import { AniversariosDoPortal } from './Aniversarios'
import { Avisos } from './Avisos'
import { Perfil } from './Perfil'
import { Convidar } from './Convidar'
import { Biblia } from './Biblia'
import { Devocionais } from './Devocionais'
import { Inicio } from './Inicio'
import { EventoDoMembro } from './EventoDoMembro'
import { FormularioDoMembro, FormulariosDoMembro } from './Formularios'
import { Inscricoes } from './Inscricoes'
import { CelulaDoMembro, Celulas, MeuGrupo } from './MeuGrupo'
import { EscalaDaEquipe, MinhaEquipe } from './MinhaEquipe'
import { CreditoKodemi } from '../componentes/Credito'

const abas = [
  { para: '/membro', fim: true, nome: 'Início', Icone: HouseSimple },
  { para: '/membro/biblia', nome: 'Bíblia', Icone: BookOpenText },
  { para: '/membro/devocionais', nome: 'Devocional', Icone: SunHorizon },
  { para: '/membro/inscricoes', nome: 'Eventos', Icone: CalendarCheck },
  { para: '/membro/avisos', nome: 'Avisos', Icone: Bell },
]

export default function Membro() {
  const igreja = useIgreja()
  const { pathname } = useLocation()
  const { naoLidos } = useAvisos()
  const eu = useMembros().porId(EU)

  return (
    <ProvedorDeToque>
      <div className="min-h-dvh bg-fundo lg:grid lg:grid-cols-[232px_1fr]">
        {/* No celular as abas ficam ao alcance do polegar; no computador viram uma coluna lateral. */}
        <nav
          aria-label="Portal do membro"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-linha bg-superficie/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-t-0 lg:border-r lg:bg-superficie lg:p-4"
        >
          <Link to="/igreja" className="mb-6 hidden px-2 pt-3 lg:block" aria-label={`${igreja.nome}, site`}>
            <Marca nome={igreja.nome} logo={igreja.logo} className="text-lg text-primaria" />
          </Link>
          <ul className="grid grid-cols-5 lg:grid-cols-1 lg:gap-1">
            {abas.map(({ para, fim, nome, Icone }) => (
              <li key={para}>
                <NavLink
                  to={para}
                  end={fim}
                  className={({ isActive }) =>
                    `relative flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors duration-150 lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-campo lg:px-3 lg:text-base ${isActive ? 'font-semibold text-tinta lg:bg-tom lg:shadow-[inset_3px_0_0_var(--marca)]' : 'text-suave hover:text-tinta lg:hover:bg-superficie-2'}`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="relative">
                        <Icone size={24} weight={isActive ? 'fill' : 'regular'} className="lg:size-5" />
                        {nome === 'Avisos' && naoLidos > 0 && (
                          <span className="num absolute -top-1 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-erro px-1 text-xs leading-none font-bold text-neve">
                            {naoLidos}
                            <span className="sr-only"> não lidos</span>
                          </span>
                        )}
                      </span>
                      {nome}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
          <Link to="/membro/perfil" className="mt-auto hidden items-center gap-3 rounded-cartao bg-superficie-2 p-3 hover:bg-tom lg:flex">
            <Avatar nome={eu?.nome ?? 'Membro'} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{eu?.nome}</p>
              <p className="truncate text-xs text-suave">Meu perfil e agenda</p>
            </div>
          </Link>
        </nav>

        <main key={pathname.split('/').slice(0, 3).join('/')} className="entra mx-auto w-full max-w-2xl px-5 pt-6 pb-28 md:px-8 lg:py-12">
          <LembreteDoDia />
          <Routes>
            <Route index element={<Inicio />} />
            <Route path="biblia" element={<Biblia />} />
            <Route path="devocionais" element={<Devocionais />} />
            <Route path="devocionais/:id" element={<Devocionais />} />
            <Route path="inscricoes" element={<Inscricoes />} />
            <Route path="eventos/:id" element={<EventoDoMembro />} />
            <Route path="avisos" element={<Avisos />} />
            <Route path="convidar" element={<Convidar />} />
            <Route path="formularios" element={<FormulariosDoMembro />} />
            <Route path="formularios/:id" element={<FormularioDoMembro />} />
            <Route path="grupo" element={<MeuGrupo />} />
            <Route path="perfil" element={<Perfil />} />
            <Route path="aniversarios" element={<AniversariosDoPortal />} />
            <Route path="equipe" element={<MinhaEquipe />} />
            <Route path="equipe/:id" element={<EscalaDaEquipe />} />
            <Route path="celulas" element={<Celulas />} />
            <Route path="celulas/:id" element={<CelulaDoMembro />} />
            <Route path="*" element={<Navigate to="/membro" replace />} />
          </Routes>
          <footer className="mt-12 flex justify-center border-t border-linha pt-4">
            <CreditoKodemi />
          </footer>
        </main>
      </div>
    </ProvedorDeToque>
  )
}
