import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { IdiomaProvider } from './context/IdiomaContext.jsx'
import { AccesibilidadProvider } from './context/AccesibilidadContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <IdiomaProvider>
      <AccesibilidadProvider>
        <ThemeProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </ThemeProvider>
      </AccesibilidadProvider>
    </IdiomaProvider>
  </StrictMode>,
)

// PWA: registramos el service worker para que la app sea instalable y lo
// ya visitado (páginas, portadas, resultados de Open Library) funcione
// aunque se pierda la conexión.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('No se pudo registrar el service worker:', error);
    });
  });
}
