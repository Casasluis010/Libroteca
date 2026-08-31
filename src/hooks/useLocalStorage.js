import { useState, useEffect } from 'react';

// Hook genérico para persistir estado en localStorage (favoritos, valoraciones,
// estado de lectura). Todo vive en el navegador del usuario: no requiere backend.
export function useLocalStorage(clave, valorInicial) {
  const [valor, setValor] = useState(() => {
    try {
      const guardado = window.localStorage.getItem(clave);
      return guardado !== null ? JSON.parse(guardado) : valorInicial;
    } catch {
      return valorInicial;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(clave, JSON.stringify(valor));
    } catch (error) {
      console.warn('No se pudo guardar en localStorage:', error);
    }
  }, [clave, valor]);

  return [valor, setValor];
}
