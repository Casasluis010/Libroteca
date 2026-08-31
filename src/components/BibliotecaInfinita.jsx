import { Link } from 'react-router-dom';

// Modo visual experimental: en vez de góndolas horizontales, todas las
// portadas se acomodan en una espiral (ángulo áureo, como las semillas de
// un girasol) que se recorre haciendo scroll. Es solo una manera distinta
// de mirar la misma biblioteca, sin filtros nuevos.
const ANGULO_AUREO = 137.5 * (Math.PI / 180);
const TAMAÑO_CARD = 92;

export default function BibliotecaInfinita({ gondolas }) {
  const librosUnicos = [];
  const vistos = new Set();
  gondolas.forEach((g) => {
    g.libros.forEach((l) => {
      if (!vistos.has(l.id)) {
        vistos.add(l.id);
        librosUnicos.push(l);
      }
    });
  });

  if (librosUnicos.length === 0) {
    return <p className="text-center text-muted py-16">Todavía no hay libros cargados para mostrar.</p>;
  }

  const factorRadio = 26;
  const radioMax = factorRadio * Math.sqrt(librosUnicos.length) + TAMAÑO_CARD;
  const lado = radioMax * 2 + TAMAÑO_CARD * 2;

  return (
    <div className="w-full overflow-x-auto pb-16">
      <div
        className="relative mx-auto"
        style={{ width: lado, height: lado, minWidth: lado }}
      >
        {librosUnicos.map((libro, i) => {
          const angulo = i * ANGULO_AUREO;
          const radio = factorRadio * Math.sqrt(i);
          const x = lado / 2 + radio * Math.cos(angulo) - TAMAÑO_CARD / 2;
          const y = lado / 2 + radio * Math.sin(angulo) - TAMAÑO_CARD / 2;
          const escala = Math.max(0.55, 1 - radio / radioMax);

          return (
            <Link
              key={libro.id}
              to={`/libro/${libro.id}`}
              className="absolute rounded-lg overflow-hidden shadow-lg bg-surface-2 hover:z-10 hover:scale-110 transition-transform"
              style={{
                width: TAMAÑO_CARD,
                height: TAMAÑO_CARD * 1.5,
                left: x,
                top: y,
                transform: `scale(${escala}) rotate(${(angulo * 180) / Math.PI / 40}deg)`,
              }}
              title={libro.titulo}
            >
              {libro.portada ? (
                <img src={libro.portada} alt={libro.titulo} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-center text-[8px] p-1 text-parchment font-display">
                  {libro.titulo}
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
