import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ErroDeGravacao } from './componentes/ErroDeGravacao'
import { MenuDemo } from './componentes/MenuDemo'
import { usuario } from './lib/armazem'
import { emServidor } from './lib/servidor'
import { useTema } from './lib/tema'

const Apresentacao = lazy(() => import('./apresentacao/Apresentacao'))
const Site = lazy(() => import('./site/Site'))
const EventoPublico = lazy(() => import('./site/paginas').then((m) => ({ default: m.EventoPublico })))
const MinisterioPublico = lazy(() => import('./site/paginas').then((m) => ({ default: m.MinisterioPublico })))
const FormularioPublico = lazy(() => import('./site/paginas').then((m) => ({ default: m.FormularioPublico })))
const Privacidade = lazy(() => import('./site/Privacidade').then((m) => ({ default: m.Privacidade })))
const Painel = lazy(() => import('./painel/Painel'))
const Membro = lazy(() => import('./membro/Membro'))
const Central = lazy(() => import('./culto/Central'))
const Telao = lazy(() => import('./culto/Telao'))
const Palco = lazy(() => import('./culto/Palco'))
const Controle = lazy(() => import('./culto/Controle'))
const Entrar = lazy(() => import('./conta/Entrar'))

/** Com servidor, o painel e o culto são da gestão e o portal é de quem tem cadastro. A API confere tudo de novo. */
function Protegido({ area, children }: { area: 'gestao' | 'membro'; children: ReactNode }) {
  const { pathname } = useLocation()
  if (!emServidor) return children
  const pode = area === 'gestao' ? usuario && usuario.papel !== 'membro' : usuario?.membro
  return pode ? children : <Navigate to="/entrar" replace state={usuario ? undefined : { de: pathname }} />
}

function Carregando() {
  return (
    <div className="grid min-h-dvh place-items-center p-8" aria-busy="true" aria-label="Carregando">
      <div className="grid w-full max-w-md gap-4">
        <div className="esqueleto h-8 w-2/3" />
        <div className="esqueleto h-4 w-full" />
        <div className="esqueleto h-4 w-5/6" />
      </div>
    </div>
  )
}

export default function App() {
  useTema()
  const { pathname } = useLocation()
  useEffect(() => {
    // com âncora, quem rola é a própria página; este efeito roda depois do dela e desfaria a rolagem
    if (!window.location.hash) window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <Suspense fallback={<Carregando />}>
        <Routes>
          <Route path="/" element={emServidor ? <Navigate to="/igreja" replace /> : <Apresentacao />} />
          <Route path="/entrar" element={emServidor ? <Entrar /> : <Navigate to="/" replace />} />
          <Route path="/igreja" element={<Site />} />
          <Route path="/igreja/eventos/:id" element={<EventoPublico />} />
          <Route path="/igreja/ministerios/:id" element={<MinisterioPublico />} />
          <Route path="/igreja/formularios/:id" element={<FormularioPublico />} />
          <Route path="/igreja/privacidade" element={<Privacidade />} />
          <Route path="/painel/*" element={<Protegido area="gestao"><Painel /></Protegido>} />
          <Route path="/membro/*" element={<Protegido area="membro"><Membro /></Protegido>} />
          <Route path="/culto" element={<Protegido area="gestao"><Central /></Protegido>} />
          <Route path="/culto/tela" element={<Protegido area="gestao"><Telao /></Protegido>} />
          <Route path="/culto/palco" element={<Protegido area="gestao"><Palco /></Protegido>} />
          <Route path="/culto/controle" element={<Protegido area="gestao"><Controle /></Protegido>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      {emServidor ? <ErroDeGravacao /> : <MenuDemo />}
    </>
  )
}
