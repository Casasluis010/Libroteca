import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { IdiomaProvider } from './context/IdiomaContext.jsx'
import { AccesibilidadProvider } from './context/AccesibilidadContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <IdiomaProvider>
      <AccesibilidadProvider>
        <ThemeProvider>
          <AuthProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
          </AuthProvider>
        </ThemeProvider>
      </AccesibilidadProvider>
    </IdiomaProvider>
  </StrictMode>,
)

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('No se pudo registrar el service worker:', error);
    });
  });
}
