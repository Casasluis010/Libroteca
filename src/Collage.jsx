import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

// Dibuja una grilla de portadas en un <canvas> y ofrece descargarla como
// PNG (o compartirla, si el navegador soporta Web Share con archivos).
// Las imágenes de portada vienen de covers.openlibrary.org; si alguna
// falla por CORS al leer el canvas, dibujamos un rectángulo con el título
// en su lugar en vez de romper todo el póster.
function cargarImagen(url) {
  return new Promise((resolve) => {
    if (!url) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export default function Collage({ estadosLectura = {}, fechasLeido = {}, favoritos = {}, wishlistCompra = {}, listas = {} }) {
  const canvasRef = useRef(null);
  const [generando, setGenerando] = useState(false);
  const [urlImagen, setUrlImagen] = useState(null);
  const añoActual = new Date().getFullYear();

  const librosDelAño = useMemo(() => {
    const dict = {};
    Object.values(favoritos).forEach((l) => (dict[l.id] = l));
    Object.values(wishlistCompra).forEach((l) => (dict[l.id] = l));
    Object.values(listas).forEach((lista) => Object.values(lista.libros || {}).forEach((l) => (dict[l.id] = l)));

    return Object.entries(estadosLectura)
      .filter(([id, estado]) => estado === 'leido' && dict[id])
      .filter(([id]) => {
        const fecha = fechasLeido[id];
        return fecha ? new Date(fecha).getFullYear() === añoActual : true;
      })
      .map(([id]) => dict[id]);
  }, [estadosLectura, fechasLeido, favoritos, wishlistCompra, listas, añoActual]);

  const generarCollage = async () => {
    if (librosDelAño.length === 0) return;
    setGenerando(true);

    const columnas = Math.min(6, Math.ceil(Math.sqrt(librosDelAño.length * 1.5)));
    const filas = Math.ceil(librosDelAño.length / columnas);
    const anchoCard = 180;
    const altoCard = 270;
    const margen = 14;
    const anchoTotal = columnas * anchoCard + (columnas + 1) * margen;
    const altoHeader = 120;
    const altoTotal = altoHeader + filas * altoCard + (filas + 1) * margen;

    const canvas = canvasRef.current;
    canvas.width = anchoTotal;
    canvas.height = altoTotal;
    const ctx = canvas.getContext('2d');

    // Fondo tipo "tinta" con un degradé sutil, en línea con la paleta de la app.
    const degradado = ctx.createLinearGradient(0, 0, anchoTotal, altoTotal);
    degradado.addColorStop(0, '#0d0b08');
    degradado.addColorStop(1, '#1b1712');
    ctx.fillStyle = degradado;
    ctx.fillRect(0, 0, anchoTotal, altoTotal);

    ctx.fillStyle = '#cba135';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText(`Mi año de lectura ${añoActual}`, margen, 60);
    ctx.fillStyle = '#a89f8c';
    ctx.font = '18px Georgia, serif';
    ctx.fillText(`${librosDelAño.length} libro${librosDelAño.length === 1 ? '' : 's'} leído${librosDelAño.length === 1 ? '' : 's'}`, margen, 90);

    const imagenes = await Promise.all(librosDelAño.map((l) => cargarImagen(l.portada)));

    librosDelAño.forEach((libro, i) => {
      const col = i % columnas;
      const fila = Math.floor(i / columnas);
      const x = margen + col * (anchoCard + margen);
      const y = altoHeader + margen + fila * (altoCard + margen);
      const img = imagenes[i];

      if (img) {
        try {
          ctx.drawImage(img, x, y, anchoCard, altoCard);
        } catch {
          dibujarPlaceholder(ctx, libro, x, y, anchoCard, altoCard);
        }
      } else {
        dibujarPlaceholder(ctx, libro, x, y, anchoCard, altoCard);
      }
    });

    try {
      setUrlImagen(canvas.toDataURL('image/png'));
    } catch {
      setUrlImagen(null);
    }
    setGenerando(false);
  };

  function dibujarPlaceholder(ctx, libro, x, y, w, h) {
    ctx.fillStyle = '#2a241a';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#cba135';
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = '#f1e9d8';
    ctx.font = '14px Georgia, serif';
    const palabras = (libro.titulo || '').split(' ');
    let linea = '';
    let yTexto = y + 30;
    palabras.forEach((palabra) => {
      const prueba = `${linea}${palabra} `;
      if (ctx.measureText(prueba).width > w - 20 && linea) {
        ctx.fillText(linea, x + 10, yTexto);
        linea = `${palabra} `;
        yTexto += 20;
      } else {
        linea = prueba;
      }
    });
    if (linea) ctx.fillText(linea, x + 10, yTexto);
  }

  const compartir = async () => {
    if (!urlImagen) return;
    try {
      const blob = await (await fetch(urlImagen)).blob();
      const archivo = new File([blob], `mi-año-de-lectura-${añoActual}.png`, { type: 'image/png' });
      if (navigator.share && navigator.canShare?.({ files: [archivo] })) {
        await navigator.share({ files: [archivo], title: `Mi año de lectura ${añoActual}` });
        return;
      }
    } catch {
      // si falla compartir, dejamos que se use el botón de descarga
    }
  };

  return (
    <div className="min-h-screen bg-ink pb-16 font-sans text-parchment">
      <div className="max-w-3xl mx-auto px-6 pt-10">
        <Link to="/" className="inline-flex items-center gap-2 mb-6 text-muted hover:text-gold transition-colors text-sm font-medium">
          ← Volver a la biblioteca
        </Link>
        <h1 className="text-2xl md:text-3xl font-display font-semibold mb-2">🖼️ Collage de tu año de lectura</h1>
        <p className="text-muted text-sm mb-8">
          Arma un póster con las tapas de los libros que marcaste "leído" este {añoActual} (de los que están en
          favoritos, "quiero comprar" o alguna lista), para descargar o compartir.
        </p>

        {librosDelAño.length === 0 ? (
          <p className="text-muted py-16 text-center">
            Todavía no tenés libros marcados como "leído" este año entre tus libros guardados.
          </p>
        ) : (
          <>
            <button
              onClick={generarCollage}
              disabled={generando}
              className="px-6 py-3 bg-gold text-[#0d0b08] font-semibold rounded-xl shadow-md hover:bg-gold-soft
                         transition-all disabled:opacity-60 mb-6"
            >
              {generando ? 'Generando...' : `Generar póster (${librosDelAño.length} libros)`}
            </button>

            <canvas ref={canvasRef} className="hidden" />

            {urlImagen && (
              <div className="space-y-4">
                <img src={urlImagen} alt="Collage de tu año de lectura" className="w-full rounded-2xl border border-white/10 shadow-2xl" />
                <div className="flex flex-wrap gap-3">
                  <a
                    href={urlImagen}
                    download={`mi-año-de-lectura-${añoActual}.png`}
                    className="px-5 py-2.5 bg-gold text-[#0d0b08] font-semibold rounded-xl shadow-md hover:bg-gold-soft transition-all text-sm"
                  >
                    ⬇️ Descargar
                  </a>
                  <button
                    onClick={compartir}
                    className="px-5 py-2.5 bg-transparent text-parchment border border-white/15 font-semibold rounded-xl hover:border-gold/50 hover:text-gold transition-colors text-sm"
                  >
                    📤 Compartir
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
