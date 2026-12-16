import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { MenuDemo } from './componentes/MenuDemo'
import { useTema } from './lib/tema'

const Apresentacao = lazy(() => import('./apresentacao/Apresentacao'))
const Site = lazy(() => import('./site/Site'))
const EventoPublico = lazy(() => import('./site/paginas').then((m) => ({ default: m.EventoPublico })))
const MinisterioPublico = lazy(() => import('./site/paginas').then((m) => ({ default: m.MinisterioPublico })))
const FormularioPublico = lazy(() => import('./site/paginas').then((m) => ({ default: m.FormularioPublico })))
const Painel = lazy(() => import('./painel/Painel'))
const Membro = lazy(() => import('./membro/Membro'))
const Central = lazy(() => import('./culto/Central'))
const Telao = lazy(() => import('./culto/Telao'))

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
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <Suspense fallback={<Carregando />}>
        <Routes>
          <Route path="/" element={<Apresentacao />} />
          <Route path="/igreja" element={<Site />} />
          <Route path="/igreja/eventos/:id" element={<EventoPublico />} />
          <Route path="/igreja/ministerios/:id" element={<MinisterioPublico />} />
          <Route path="/igreja/formularios/:id" element={<FormularioPublico />} />
          <Route path="/painel/*" element={<Painel />} />
          <Route path="/membro/*" element={<Membro />} />
          <Route path="/culto" element={<Central />} />
          <Route path="/culto/tela" element={<Telao />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <MenuDemo />
    </>
  )
}
