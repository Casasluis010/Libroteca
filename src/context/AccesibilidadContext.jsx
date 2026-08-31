import { createContext, useContext, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const AccesibilidadContext = createContext(null);

const VALOR_INICIAL = { tamañoFuente: 'normal', fuenteLegible: false };

export function AccesibilidadProvider({ children }) {
  const [accesibilidad, setAccesibilidad] = useLocalStorage('biblioteca_accesibilidad', VALOR_INICIAL);

  useEffect(() => {
    document.documentElement.setAttribute('data-fuente-tamaño', accesibilidad.tamañoFuente || 'normal');
    document.documentElement.classList.toggle('fuente-legible', !!accesibilidad.fuenteLegible);
  }, [accesibilidad]);

  const setTamañoFuente = (tamañoFuente) => setAccesibilidad((prev) => ({ ...prev, tamañoFuente }));
  const alternarFuenteLegible = () =>
    setAccesibilidad((prev) => ({ ...prev, fuenteLegible: !prev.fuenteLegible }));

  return (
    <AccesibilidadContext.Provider value={{ ...accesibilidad, setTamañoFuente, alternarFuenteLegible }}>
      {children}
    </AccesibilidadContext.Provider>
  );
}

export function useAccesibilidad() {
  const contexto = useContext(AccesibilidadContext);
  if (!contexto) throw new Error('useAccesibilidad debe usarse dentro de <AccesibilidadProvider>');
  return contexto;
}
