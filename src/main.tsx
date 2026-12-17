import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { definirEU } from './data/igreja'
import { sincronizar, usuario } from './lib/armazem'
import { emServidor } from './lib/servidor'
import './index.css'

const raiz = createRoot(document.getElementById('root')!)

const abrir = () =>
  raiz.render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>,
  )

if (emServidor) {
  // os dados vêm antes da primeira tela, para nada piscar vazio
  sincronizar()
    .then(() => {
      definirEU(usuario?.membro ?? '')
      abrir()
      const atualizar = () => void sincronizar().catch(() => {})
      window.addEventListener('focus', atualizar)
      setInterval(atualizar, 30_000)
    })
    .catch(() => raiz.render(<p className="p-8">Não foi possível carregar os dados da igreja. Recarregue a página em instantes.</p>))
} else abrir()
