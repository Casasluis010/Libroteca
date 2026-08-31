import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

// Atajos globales:
// - "/" enfoca el buscador (navega a Home primero si hace falta).
// - "Esc" avisa a quien esté escuchando (modales, menús) que se cierren.
// Ambos se ignoran si el usuario ya está escribiendo en un campo de texto,
// para no interferir con lo que esté tipeando.
export function useAtajosTeclado() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const escribiendo = (el) =>
      el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);

    const manejar = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/' && !escribiendo(document.activeElement)) {
        e.preventDefault();
        if (location.pathname !== '/') {
          navigate('/', { state: { enfocarBusqueda: true } });
        } else {
          window.dispatchEvent(new CustomEvent('libroteca:enfocar-busqueda'));
        }
        return;
      }

      if (e.key === 'Escape') {
        window.dispatchEvent(new CustomEvent('libroteca:escape'));
      }
    };

    window.addEventListener('keydown', manejar);
    return () => window.removeEventListener('keydown', manejar);
  }, [navigate, location.pathname]);
}
