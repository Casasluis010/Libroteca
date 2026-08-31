import { useMemo } from 'react';

// Estilos de tipografía bien distintos entre sí: serif elegante, sans
// geométrica, condensada tipo cartel, manuscrita, mono, etc. Cada vez que se
// carga la página elegimos el siguiente de la lista (guardado en
// localStorage), así nunca se repite dos veces seguidas y con el tiempo se
// ven todos: el título "no se siente estático".
const ESTILOS = [
  { familia: "'Fraunces', serif", peso: 600, estilo: 'normal', letterSpacing: '-0.02em' },
  { familia: "'Space Grotesk', sans-serif", peso: 700, estilo: 'normal', letterSpacing: '-0.01em' },
  { familia: "'Playfair Display', serif", peso: 700, estilo: 'italic', letterSpacing: '0' },
  { familia: "'Bebas Neue', sans-serif", peso: 400, estilo: 'normal', letterSpacing: '0.04em', transform: 'uppercase' },
  { familia: "'Caveat', cursive", peso: 700, estilo: 'normal', letterSpacing: '0' },
  { familia: "'DM Serif Display', serif", peso: 400, estilo: 'normal', letterSpacing: '0' },
  { familia: "'Archivo Black', sans-serif", peso: 400, estilo: 'normal', letterSpacing: '-0.01em' },
  { familia: "'Cormorant Garamond', serif", peso: 600, estilo: 'italic', letterSpacing: '0.01em' },
];

const CLAVE = 'biblioteca_titulo_indice';

function elegirSiguienteIndice() {
  try {
    const anterior = Number(window.localStorage.getItem(CLAVE));
    const siguiente = (Number.isFinite(anterior) ? anterior + 1 : 0) % ESTILOS.length;
    window.localStorage.setItem(CLAVE, String(siguiente));
    return siguiente;
  } catch {
    return Math.floor(Math.random() * ESTILOS.length);
  }
}

export default function TituloRotativo({ texto, className = '' }) {
  // useMemo con [] asegura que el estilo se elige una vez por carga de
  // página, no en cada re-render del componente.
  const estilo = useMemo(() => ESTILOS[elegirSiguienteIndice()], []);

  return (
    <h1
      className={`${className} animate-titulo-entrada`}
      style={{
        fontFamily: estilo.familia,
        fontWeight: estilo.peso,
        fontStyle: estilo.estilo,
        letterSpacing: estilo.letterSpacing,
        textTransform: estilo.transform || 'none',
      }}
    >
      {texto}
    </h1>
  );
}
