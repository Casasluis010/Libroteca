import { createContext, useContext, useEffect, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

// Contexto global de tema. Guarda la preferencia en localStorage y la
// refleja como atributo data-theme en <html>, que es lo que index.css
// usa para redefinir la paleta de colores de toda la app.
//
// `tema` puede ser 'claro', 'oscuro' o 'automatico'. Cuando es 'automatico',
// `temaEfectivo` se recalcula según la hora del dispositivo (claro de día,
// oscuro de noche) y se revisa cada pocos minutos por si cambia de franja
// mientras la app sigue abierta.
const ThemeContext = createContext(null);

function calcularTemaPorHora() {
  const hora = new Date().getHours();
  return hora >= 7 && hora < 20 ? 'claro' : 'oscuro';
}

export function ThemeProvider({ children }) {
  const [tema, setTema] = useLocalStorage('biblioteca_tema', 'oscuro');
  const [temaEfectivo, setTemaEfectivo] = useState(() =>
    tema === 'automatico' ? calcularTemaPorHora() : tema
  );

  useEffect(() => {
    const actualizar = () => {
      const efectivo = tema === 'automatico' ? calcularTemaPorHora() : tema;
      setTemaEfectivo(efectivo);
      document.documentElement.setAttribute('data-theme', efectivo === 'claro' ? 'light' : 'dark');
    };
    actualizar();
    if (tema !== 'automatico') return undefined;
    const id = setInterval(actualizar, 5 * 60 * 1000);
    return () => clearInterval(id);
  }, [tema]);

  const alternarTema = () =>
    setTema(() => (temaEfectivo === 'claro' ? 'oscuro' : 'claro'));

  return (
    <ThemeContext.Provider value={{ tema, temaEfectivo, setTema, alternarTema }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTema() {
  const contexto = useContext(ThemeContext);
  if (!contexto) throw new Error('useTema debe usarse dentro de <ThemeProvider>');
  return contexto;
}
