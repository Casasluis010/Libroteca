import { useRef } from 'react';
import { Link } from 'react-router-dom';
import Estrellas from './Estrellas';

// Card individual de un libro dentro de una góndola.
// Al pasar el cursor, el libro se inclina en 3D siguiendo la posición exacta
// del puntero (como una tapa física que giras entre las manos) y despliega
// un brillo que se desliza sobre la portada, además de una ficha rápida.
export default function LibroCard({ libro, valoracion = 0, esFavorito = false }) {
  const tiltRef = useRef(null);

  const manejarMovimiento = (e) => {
    const el = tiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width; // 0 a 1
    const y = (e.clientY - rect.top) / rect.height; // 0 a 1
    const inclinacionMax = 14;
    el.style.setProperty('--ry', `${(x - 0.5) * inclinacionMax * 2}deg`);
    el.style.setProperty('--rx', `${(0.5 - y) * inclinacionMax * 2}deg`);
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
  };

  const resetear = () => {
    const el = tiltRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <Link
      to={`/libro/${libro.id}`}
      className="group relative shrink-0 w-36 sm:w-40 md:w-44 select-none"
    >
      <div
        ref={tiltRef}
        onMouseMove={manejarMovimiento}
        onMouseLeave={resetear}
        className="tilt-3d relative w-full aspect-[2/3] rounded-md overflow-hidden bg-surface-2
                   shadow-md origin-bottom
                   group-hover:-translate-y-4 group-hover:z-20"
      >
        {libro.portada ? (
          <img
            src={libro.portada}
            alt={libro.titulo}
            loading="lazy"
            className="w-full h-full object-cover pointer-events-none"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-center text-xs text-muted p-2 bg-surface-2 font-display">
            {libro.titulo}
          </div>
        )}

        <div className="tilt-sheen absolute inset-0" />

        {esFavorito && (
          <span className="absolute top-1.5 right-1.5 text-gold drop-shadow text-lg">♥</span>
        )}

        {/* Ficha rápida que se desliza desde abajo al hacer hover */}
        <div
          className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0
                     transition-transform duration-300 bg-ink/90 backdrop-blur-sm text-parchment p-2"
        >
          <p className="text-[11px] font-semibold font-display line-clamp-2 leading-tight">{libro.titulo}</p>
          <p className="text-[10px] text-muted truncate mb-1">{libro.autores?.join(', ')}</p>
          <Estrellas valor={valoracion} tamaño="text-xs" />
        </div>
      </div>
    </Link>
  );
}
