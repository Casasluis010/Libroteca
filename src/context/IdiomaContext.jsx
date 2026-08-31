import { createContext, useContext, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { crearTraductor } from '../i18n';

const IdiomaContext = createContext(null);

export function IdiomaProvider({ children }) {
  const [idioma, setIdioma] = useLocalStorage('biblioteca_idioma', 'es');
  const t = useMemo(() => crearTraductor(idioma), [idioma]);
  const alternarIdioma = () => setIdioma((actual) => (actual === 'es' ? 'en' : 'es'));

  return (
    <IdiomaContext.Provider value={{ idioma, setIdioma, alternarIdioma, t }}>
      {children}
    </IdiomaContext.Provider>
  );
}

export function useIdioma() {
  const contexto = useContext(IdiomaContext);
  if (!contexto) throw new Error('useIdioma debe usarse dentro de <IdiomaProvider>');
  return contexto;
}
