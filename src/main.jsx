import { StrictMode } from 'react'
import './styles/ui.css'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
// Solo el CSS de Bootstrap: los componentes interactivos los aporta React Bootstrap
import 'bootstrap/dist/css/bootstrap.min.css'
import './styles/levelup.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
