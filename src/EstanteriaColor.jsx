import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useIdioma } from './context/IdiomaContext';

// Promedia los píxeles de una portada en un canvas chiquito y devuelve su
// matiz (hue, 0-360) para poder ordenar los libros como en una estantería
// de biblioteca prolijamente ordenada por color.
function obtenerMatiz(url) {
  return new Promise((resolve) => {
    if (!url) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const finalizar = (valor) => resolve(valor);
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 12;
        canvas.height = 12;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, 12, 12);
        const { data } = ctx.getImageData(0, 0, 12, 12);
        let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < data.length; i += 4) {
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          n += 1;
        }
        r /= n; g /= n; b /= n;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h = 0;
        if (max !== min) {
          const d = max - min;
          if (max === r) h = ((g - b) / d) % 6;
          else if (max === g) h = (b - r) / d + 2;
          else h = (r - g) / d + 4;
          h *= 60;
          if (h < 0) h += 360;
        }
        // Si es prácticamente gris (poca saturación), lo mandamos al final
        // en vez de mezclarlo al azar entre los colores.
        const saturacion = max === 0 ? 0 : (max - min) / max;
        finalizar(saturacion < 0.08 ? 999 : h);
      } catch {
        // Canvas "tainted" por CORS: no podemos leer los píxeles de esta
        // portada en particular. La dejamos al final, sin romper el resto.
        finalizar(999);
      }
    };
    img.onerror = () => finalizar(999);
    img.src = url;
  });
}

export default function EstanteriaColor({ favoritos = {}, wishlistCompra = {}, listas = {} }) {
  const { t } = useIdioma();
  const [ordenados, setOrdenados] = useState(null);

  const librosUnicos = useMemo(() => {
    const dict = {};
    Object.values(favoritos).forEach((l) => (dict[l.id] = l));
    Object.values(wishlistCompra).forEach((l) => (dict[l.id] = l));
    Object.values(listas).forEach((lista) => Object.values(lista.libros || {}).forEach((l) => (dict[l.id] = l)));
    return Object.values(dict);
  }, [favoritos, wishlistCompra, listas]);

  useEffect(() => {
    let cancelado = false;
    async function calcular() {
      const conMatiz = await Promise.all(
        librosUnicos.map(async (libro) => ({ libro, matiz: await obtenerMatiz(libro.portada) }))
      );
      if (cancelado) return;
      conMatiz.sort((a, b) => a.matiz - b.matiz);
      setOrdenados(conMatiz.map((x) => x.libro));
    }
    calcular();
    return () => {
      cancelado = true;
    };
  }, [librosUnicos]);

  return (
    <div className="min-h-screen bg-ink pb-16 font-sans text-parchment">
      <div className="max-w-6xl mx-auto px-6 pt-10">
        <Link to="/" className="inline-flex items-center gap-2 mb-6 text-muted hover:text-gold transition-colors text-sm font-medium">
          ← {t('volverGondolas').replace('← ', '')}
        </Link>
        <h1 className="text-2xl md:text-3xl font-display font-semibold mb-2">🎨 Estantería por color</h1>
        <p className="text-muted text-sm mb-8">
          Tus favoritos, tu wishlist y los libros de tus listas, ordenados por el color dominante de la portada.
        </p>

        {librosUnicos.length === 0 ? (
          <p className="text-muted py-16 text-center">
            Todavía no tenés libros guardados. Agregá algo a favoritos, a "quiero comprar" o a una lista para verlo acá.
          </p>
        ) : ordenados === null ? (
          <div className="flex justify-center items-center h-40">
            <div className="text-lg text-gold font-semibold animate-pulse flex items-center gap-3">
              <span className="w-5 h-5 rounded-full border-4 border-gold border-t-transparent animate-spin"></span>
              Analizando colores de portadas...
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            {ordenados.map((libro) => (
              <Link
                key={libro.id}
                to={`/libro/${libro.id}`}
                className="w-20 sm:w-24 aspect-[2/3] rounded-md overflow-hidden bg-surface-2 shadow-md hover:-translate-y-1 hover:shadow-xl transition-all"
                title={libro.titulo}
              >
                {libro.portada ? (
                  <img src={libro.portada} alt={libro.titulo} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-center text-[9px] p-1 text-parchment font-display">
                    {libro.titulo}
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
