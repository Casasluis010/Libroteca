import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Listas({ listas = {}, onCrearLista, onEliminarLista }) {
  const [nombreNueva, setNombreNueva] = useState('');
  const listasArray = Object.values(listas).sort((a, b) => (a.nombre > b.nombre ? 1 : -1));

  const crear = () => {
    if (!nombreNueva.trim() || !onCrearLista) return;
    onCrearLista(nombreNueva);
    setNombreNueva('');
  };

  const eliminar = (e, id, nombre) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm(`¿Eliminar la lista "${nombre}"? Los libros no se borran de tu biblioteca, solo de esta lista.`)) {
      onEliminarLista && onEliminarLista(id);
    }
  };

  return (
    <div className="min-h-screen bg-ink pb-16 font-sans text-parchment">
      <div className="max-w-4xl mx-auto px-6 pt-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 mb-8 text-muted hover:text-gold transition-colors text-sm font-medium"
        >
          ← Volver a la biblioteca
        </Link>

        <h1 className="text-2xl md:text-3xl font-display font-semibold mb-2">Mis listas</h1>
        <p className="text-muted text-sm mb-8">
          Armá tus propias colecciones: "Para el verano", "Para regalar", lo que quieras.
        </p>

        <div className="flex gap-2 mb-10 max-w-md">
          <input
            type="text"
            value={nombreNueva}
            onChange={(e) => setNombreNueva(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && crear()}
            placeholder="Nombre de la nueva lista..."
            className="flex-1 bg-surface border border-white/10 rounded-xl px-4 py-2.5 text-parchment
                       focus:outline-none focus:border-gold/60"
          />
          <button
            onClick={crear}
            className="px-5 py-2.5 bg-gold text-[#0d0b08] font-semibold rounded-xl shadow-md hover:bg-gold-soft transition-all shrink-0"
          >
            Crear
          </button>
        </div>

        {listasArray.length === 0 ? (
          <p className="text-muted text-center py-16">Todavía no creaste ninguna lista.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {listasArray.map((lista) => {
              const libros = Object.values(lista.libros || {});
              return (
                <Link
                  key={lista.id}
                  to={`/listas/${lista.id}`}
                  className="group relative bg-surface border border-white/10 rounded-2xl p-5 hover:border-gold/40 transition-colors"
                >
                  <button
                    onClick={(e) => eliminar(e, lista.id, lista.nombre)}
                    className="absolute top-3 right-3 w-7 h-7 rounded-full bg-white/[0.06] text-muted hover:text-gold
                               flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label={`Eliminar lista ${lista.nombre}`}
                  >
                    ✕
                  </button>

                  <div className="flex -space-x-4 mb-4 h-16 items-end">
                    {libros.length === 0 ? (
                      <span className="text-3xl opacity-40">📑</span>
                    ) : (
                      libros.slice(0, 4).map((l, i) => (
                        <div
                          key={l.id}
                          className="w-11 h-16 rounded-sm overflow-hidden bg-surface-2 border border-white/10 shadow-md"
                          style={{ zIndex: 4 - i }}
                        >
                          {l.portada ? (
                            <img src={l.portada} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full" />
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  <h2 className="font-display text-lg font-semibold text-parchment truncate">{lista.nombre}</h2>
                  <p className="text-muted text-sm">
                    {libros.length === 0 ? 'Vacía' : `${libros.length} libro${libros.length === 1 ? '' : 's'}`}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
