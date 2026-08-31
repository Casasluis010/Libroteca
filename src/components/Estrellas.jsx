import { useState } from 'react';

// Componente de valoración con 5 estrellas.
// - Modo interactivo: onChange definido, el usuario puede clickear/hacer hover.
// - Modo solo lectura: sin onChange, sólo muestra el valor (ej. en las cards).
export default function Estrellas({ valor = 0, onChange = null, tamaño = 'text-2xl' }) {
  const [hover, setHover] = useState(0);
  const soloLectura = !onChange;
  const valorMostrado = hover || valor;

  return (
    <div className={`flex items-center gap-1 ${tamaño}`} aria-label={`Valoración: ${valor} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((estrella) => (
        <button
          key={estrella}
          type="button"
          disabled={soloLectura}
          onClick={() => onChange && onChange(estrella === valor ? 0 : estrella)}
          onMouseEnter={() => !soloLectura && setHover(estrella)}
          onMouseLeave={() => !soloLectura && setHover(0)}
          className={`leading-none transition-transform ${
            soloLectura ? 'cursor-default' : 'cursor-pointer hover:scale-125'
          } ${estrella <= valorMostrado ? 'text-gold' : 'text-white/20'}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
