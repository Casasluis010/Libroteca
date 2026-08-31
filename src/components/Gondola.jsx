import { useRef } from 'react';
import LibroCard from './LibroCard';

// Una "góndola": estante horizontal con scroll y botones de navegación,
// tal como un pasillo de biblioteca física.
export default function Gondola({ titulo, libros, valoraciones = {}, favoritos = {} }) {
  const scrollRef = useRef(null);

  const desplazar = (direccion) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: direccion * 500, behavior: 'smooth' });
  };

  if (!libros || libros.length === 0) return null;

  return (
    <section className="mb-10 md:mb-14">
      <div className="flex items-center justify-between px-6 mb-4">
        <h2 className="font-display text-xl md:text-2xl font-semibold text-parchment tracking-tight">
          {titulo}
        </h2>
        <div className="hidden sm:flex gap-2">
          <button
            onClick={() => desplazar(-1)}
            className="w-8 h-8 rounded-full bg-surface border border-white/10 hover:border-gold/60 hover:text-gold flex items-center justify-center text-muted transition-colors"
            aria-label="Desplazar a la izquierda"
          >
            ‹
          </button>
          <button
            onClick={() => desplazar(1)}
            className="w-8 h-8 rounded-full bg-surface border border-white/10 hover:border-gold/60 hover:text-gold flex items-center justify-center text-muted transition-colors"
            aria-label="Desplazar a la derecha"
          >
            ›
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 md:gap-5 overflow-x-auto px-6 pb-6 pt-2 scroll-smooth no-scrollbar"
        style={{ perspective: '1200px' }}
      >
        {libros.map((libro) => (
          <LibroCard
            key={libro.id}
            libro={libro}
            valoracion={valoraciones[libro.id] || 0}
            esFavorito={!!favoritos[libro.id]}
          />
        ))}
      </div>
    </section>
  );
}
