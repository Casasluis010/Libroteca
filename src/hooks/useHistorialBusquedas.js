import { useLocalStorage } from './useLocalStorage';

const MAX_HISTORIAL = 8;

export function useHistorialBusquedas() {
  const [historial, setHistorial] = useLocalStorage('biblioteca_historial_busquedas', []);

  const agregar = (termino) => {
    const limpio = termino.trim();
    if (!limpio) return;
    setHistorial((prev) => {
      const sinDuplicado = prev.filter((t) => t.toLowerCase() !== limpio.toLowerCase());
      return [limpio, ...sinDuplicado].slice(0, MAX_HISTORIAL);
    });
  };

  const limpiar = () => setHistorial([]);

  return { historial, agregar, limpiar };
}
