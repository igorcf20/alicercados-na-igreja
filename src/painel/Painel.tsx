import { Acessos } from './Acessos'
import { Aniversarios } from './Aniversarios'
import { usuario } from '../lib/armazem'
import { emServidor } from '../lib/servidor'
import { Novidades } from './Novidades'
import { useNovidades } from '../lib/useNovidades'
import { ArrowSquareOut, Bell, Baby, Browsers, CalendarDots, ChartPieSlice, Church, ClipboardText, HandsPraying, HandWaving, House, HouseLine, Key, Megaphone, UserList, UsersThree } from '@phosphor-icons/react'
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Marca } from '../componentes/Marca'
import { ProvedorDeToque } from '../componentes/Toque'
import { Avatar } from '../componentes/ui'
import { useIgreja } from '../lib/cadastroIgreja'
import { Agenda } from './Agenda'
import { AvisoDetalhe, AvisoForm, AvisosPainel } from './Avisos'
import { CadastroDeCriancas, CriancaDetalhe, CriancaForm, Criancas } from './Criancas'
import { VisitanteDetalhe, VisitanteForm, Visitantes } from './Visitantes'
import { EquipeDetalhe, EquipeForm, Equipes } from './Equipes'
import { EscalaDetalhe, EscalaForm, Escalas } from './Escalas'
import { Financas } from './Financas'
import { IgrejaForm } from './IgrejaForm'
import { FormularioForm } from './FormularioForm'
import { FormularioDetalhe, Formularios } from './Formularios'
import { GrupoDetalhe, GrupoForm, Grupos } from './Grupos'
import { Oracao } from './Oracao'
import { BannerForm } from './BannerForm'
import { EventoDetalhe } from './EventoDetalhe'
import { EventoForm } from './EventoForm'
import { MembroDetalhe } from './MembroDetalhe'
import { MembroForm } from './MembroForm'
import { Membros } from './Membros'
import { MinisterioForm } from './MinisterioForm'
import { SitePainel } from './SitePainel'
import { Visao } from './Visao'
import { CreditoKodemi } from '../componentes/Credito'

const itens = [
  { para: '/painel', fim: true, nome: 'Visão geral', Icone: House },
  { para: '/painel/novidades', nome: 'Novidades', Icone: Bell },
  { para: '/painel/agenda', nome: 'Agenda', Icone: CalendarDots },
  { para: '/painel/escalas', nome: 'Escalas', Icone: UserList },
  { para: '/painel/membros', nome: 'Membros', Icone: UsersThree },
  { para: '/painel/visitantes', nome: 'Visitantes', Icone: HandWaving },
  { para: '/painel/grupos', nome: 'Células', Icone: HouseLine },
  { para: '/painel/criancas', nome: 'Crianças', Icone: Baby },
  { para: '/painel/oracao', nome: 'Oração', Icone: HandsPraying },
  { para: '/painel/formularios', nome: 'Formulários', Icone: ClipboardText },
  { para: '/painel/avisos', nome: 'Avisos', Icone: Megaphone },
  { para: '/painel/financas', nome: 'Finanças', Icone: ChartPieSlice },
  { para: '/painel/site', nome: 'Site', Icone: Browsers },
  { para: '/painel/igreja', nome: 'Igreja', Icone: Church },
  ...(emServidor ? [{ para: '/painel/acessos', nome: 'Acessos', Icone: Key }] : []),
]

export default function Painel() {
  const { pathname } = useLocation()
  const { novas } = useNovidades()
  const igreja = useIgreja()
  return (
    <ProvedorDeToque>
      <div className="min-h-dvh bg-fundo lg:grid lg:grid-cols-[256px_1fr]">
        <aside className="sticky top-0 z-30 border-b border-linha bg-superficie lg:flex lg:h-dvh lg:flex-col lg:border-r lg:border-b-0">
          <div className="flex h-16 items-center justify-between px-5 lg:h-20 lg:px-6">
            <Link to="/painel" aria-label="Painel, visão geral">
              <Marca nome={igreja.nome} logo={igreja.logo} className="text-lg text-primaria" />
            </Link>
            <Link to="/igreja" className="flex items-center gap-1.5 text-sm font-medium text-suave hover:text-tinta lg:hidden">
              Ver site
              <ArrowSquareOut size={16} />
            </Link>
          </div>
          <nav aria-label="Painel" className="sem-barra flex gap-1 overflow-x-auto px-3 pb-3 lg:grid lg:min-h-0 lg:content-start lg:gap-0.5 lg:overflow-y-auto lg:px-4 lg:pb-0">
            {itens.map(({ para, fim, nome, Icone }) => (
              <NavLink
                key={para}
                to={para}
                end={fim}
                className={({ isActive }) =>
                  `flex min-h-11 shrink-0 items-center gap-3 rounded-campo px-3 text-base font-medium transition-colors duration-150 ${isActive ? 'bg-tom font-semibold text-tinta shadow-[inset_3px_0_0_var(--marca)]' : 'text-suave hover:bg-superficie-2 hover:text-tinta'}`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icone size={20} weight={isActive ? 'fill' : 'regular'} />
                    {nome}
                    {para === '/painel/novidades' && novas > 0 && (
                      <span className="num ml-auto grid min-w-6 place-items-center rounded-campo bg-erro px-1 text-xs font-semibold text-neve">
                        {novas}
                        <span className="sr-only"> novas</span>
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="mt-auto hidden p-4 lg:block">
            <Link to="/igreja" className="mb-3 flex min-h-11 items-center justify-between rounded-campo px-3 text-sm font-medium text-suave hover:bg-superficie-2 hover:text-tinta">
              Ver o site público
              <ArrowSquareOut size={16} />
            </Link>
            <div className="flex items-center gap-3 rounded-cartao bg-superficie-2 p-3">
              <Avatar nome={usuario?.nome ?? 'Cláudia Moura'} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{usuario?.nome ?? 'Cláudia Moura'}</p>
                <p className="truncate text-xs text-suave">{usuario?.papel === 'pastor' ? 'Pastor' : 'Secretaria'}</p>
              </div>
            </div>
          </div>
        </aside>

        <main key={pathname} className="entra mx-auto w-full max-w-[1200px] min-w-0 px-5 py-8 md:px-10 md:py-12">
          <Routes>
            <Route index element={<Visao />} />
            <Route path="novidades" element={<Novidades />} />
            <Route path="igreja" element={<IgrejaForm />} />
            <Route path="agenda" element={<Agenda />} />
            <Route path="agenda/novo" element={<EventoForm />} />
            <Route path="agenda/:id" element={<EventoDetalhe />} />
            <Route path="agenda/:id/editar" element={<EventoForm />} />
            <Route path="escalas" element={<Escalas />} />
            <Route path="escalas/equipes" element={<Equipes />} />
            <Route path="escalas/equipes/nova" element={<EquipeForm />} />
            <Route path="escalas/equipes/:id" element={<EquipeDetalhe />} />
            <Route path="escalas/equipes/:id/editar" element={<EquipeForm />} />
            <Route path="escalas/nova" element={<EscalaForm />} />
            <Route path="escalas/:id" element={<EscalaDetalhe />} />
            <Route path="escalas/:id/editar" element={<EscalaForm />} />
            <Route path="membros/aniversarios" element={<Aniversarios />} />
            <Route path="membros" element={<Membros />} />
            <Route path="membros/novo" element={<MembroForm />} />
            <Route path="membros/:id" element={<MembroDetalhe />} />
            <Route path="membros/:id/editar" element={<MembroForm />} />
            <Route path="grupos" element={<Grupos />} />
            <Route path="grupos/novo" element={<GrupoForm />} />
            <Route path="grupos/:id" element={<GrupoDetalhe />} />
            <Route path="grupos/:id/editar" element={<GrupoForm />} />
            <Route path="visitantes" element={<Visitantes />} />
            <Route path="visitantes/novo" element={<VisitanteForm />} />
            <Route path="visitantes/:id" element={<VisitanteDetalhe />} />
            <Route path="visitantes/:id/editar" element={<VisitanteForm />} />
            <Route path="criancas" element={<Criancas />} />
            <Route path="criancas/cadastro" element={<CadastroDeCriancas />} />
            <Route path="criancas/nova" element={<CriancaForm />} />
            <Route path="criancas/:id" element={<CriancaDetalhe />} />
            <Route path="criancas/:id/editar" element={<CriancaForm />} />
            <Route path="avisos" element={<AvisosPainel />} />
            <Route path="avisos/novo" element={<AvisoForm />} />
            <Route path="avisos/:id" element={<AvisoDetalhe />} />
            <Route path="avisos/:id/editar" element={<AvisoForm />} />
            <Route path="oracao" element={<Oracao />} />
            <Route path="formularios" element={<Formularios />} />
            <Route path="formularios/novo" element={<FormularioForm />} />
            <Route path="formularios/:id" element={<FormularioDetalhe />} />
            <Route path="formularios/:id/editar" element={<FormularioForm />} />
            <Route path="site" element={<SitePainel />} />
            <Route path="site/banners/novo" element={<BannerForm />} />
            <Route path="site/banners/:id" element={<BannerForm />} />
            <Route path="site/ministerios/:id" element={<MinisterioForm />} />
            <Route path="financas" element={<Financas />} />
            {emServidor && <Route path="acessos" element={<Acessos />} />}
            <Route path="*" element={<Navigate to="/painel" replace />} />
          </Routes>
          <footer className="mt-16 border-t border-linha pt-4">
            <CreditoKodemi />
          </footer>
        </main>
      </div>
    </ProvedorDeToque>
  )
}
