import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useIdioma } from './context/IdiomaContext';

export default function LineaDeTiempo({ estadosLectura = {}, fechasLeido = {}, favoritos = {}, wishlistCompra = {}, listas = {} }) {
  const { t } = useIdioma();

  const librosLeidos = useMemo(() => {
    const dict = {};
    Object.values(favoritos).forEach((l) => (dict[l.id] = l));
    Object.values(wishlistCompra).forEach((l) => (dict[l.id] = l));
    Object.values(listas).forEach((lista) => Object.values(lista.libros || {}).forEach((l) => (dict[l.id] = l)));

    return Object.entries(estadosLectura)
      .filter(([, estado]) => estado === 'leido')
      .map(([id]) => ({ libro: dict[id], fecha: fechasLeido[id] || null, id }))
      .filter((entrada) => entrada.libro)
      .sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
  }, [estadosLectura, fechasLeido, favoritos, wishlistCompra, listas]);

  return (
    <div className="min-h-screen bg-ink pb-16 font-sans text-parchment">
      <div className="max-w-3xl mx-auto px-6 pt-10">
        <Link to="/" className="inline-flex items-center gap-2 mb-6 text-muted hover:text-gold transition-colors text-sm font-medium">
          ← {t('volverGondolas').replace('← ', '')}
        </Link>
        <h1 className="text-2xl md:text-3xl font-display font-semibold mb-2">🗓️ Línea de tiempo de lectura</h1>
        <p className="text-muted text-sm mb-10">
          Todo lo que marcaste como "leído", en orden. Solo mostramos los que además guardaste en favoritos, en
          "quiero comprar" o en alguna lista: son los únicos de los que conservamos la portada y el título.
        </p>

        {librosLeidos.length === 0 ? (
          <p className="text-muted py-16 text-center">
            Todavía no marcaste ningún libro guardado como "leído".
          </p>
        ) : (
          <div className="relative pl-8 border-l-2 border-white/10 space-y-8">
            {librosLeidos.map(({ libro, fecha, id }) => (
              <div key={id} className="relative">
                <span className="absolute -left-[calc(2rem+5px)] top-1 w-3 h-3 rounded-full bg-gold" />
                <Link to={`/libro/${libro.id}`} className="flex gap-4 items-center group">
                  <div className="shrink-0 w-14 aspect-[2/3] rounded overflow-hidden bg-surface-2 shadow-md">
                    {libro.portada ? (
                      <img src={libro.portada} alt={libro.titulo} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-center text-[7px] p-1 text-parchment font-display">
                        {libro.titulo}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-muted">
                      {fecha
                        ? new Date(fecha).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })
                        : 'Sin fecha registrada'}
                    </p>
                    <p className="font-display text-lg text-parchment group-hover:text-gold transition-colors">
                      {libro.titulo}
                    </p>
                    <p className="text-muted text-sm">{libro.autores?.join(', ')}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
