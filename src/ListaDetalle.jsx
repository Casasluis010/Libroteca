import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Estrellas from './components/Estrellas';
import Compartir from './components/Compartir';

export default function ListaDetalle({
  listas = {},
  onRenombrarLista,
  onEliminarLista,
  onAlternarLibroEnLista,
  valoraciones = {},
  favoritos = {},
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const lista = listas[id];
  const [editandoNombre, setEditandoNombre] = useState(false);
  const [nombreBorrador, setNombreBorrador] = useState(lista?.nombre || '');
  const [compartirAbierto, setCompartirAbierto] = useState(false);

  if (!lista) {
    return (
      <div className="min-h-screen bg-ink flex flex-col justify-center items-center p-6 text-parchment">
        <p className="text-xl mb-6">Esta lista ya no existe.</p>
        <Link to="/listas" className="px-6 py-2.5 bg-gold text-[#0d0b08] font-semibold rounded-xl">
          Ver mis listas
        </Link>
      </div>
    );
  }

  const libros = Object.values(lista.libros || {});

  const guardarNombre = () => {
    if (nombreBorrador.trim()) onRenombrarLista && onRenombrarLista(lista.id, nombreBorrador);
    setEditandoNombre(false);
  };

  const eliminarLista = () => {
    if (window.confirm(`¿Eliminar la lista "${lista.nombre}"? Los libros no se borran de tu biblioteca.`)) {
      onEliminarLista && onEliminarLista(lista.id);
      navigate('/listas');
    }
  };

  return (
    <div className="min-h-screen bg-ink pb-16 font-sans text-parchment">
      <div className="max-w-6xl mx-auto px-6 pt-10">
        <Link
          to="/listas"
          className="inline-flex items-center gap-2 mb-8 text-muted hover:text-gold transition-colors text-sm font-medium"
        >
          ← Volver a mis listas
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          {editandoNombre ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={nombreBorrador}
                onChange={(e) => setNombreBorrador(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && guardarNombre()}
                autoFocus
                className="text-2xl md:text-3xl font-display font-semibold bg-transparent border-b border-white/15
                           text-parchment focus:outline-none focus:border-gold/60"
              />
              <button onClick={guardarNombre} className="text-sm text-gold font-semibold">
                Guardar
              </button>
            </div>
          ) : (
            <h1 className="text-2xl md:text-3xl font-display font-semibold flex items-center gap-3">
              {lista.nombre}
              <button
                onClick={() => setEditandoNombre(true)}
                className="text-muted hover:text-gold text-sm"
                aria-label="Renombrar lista"
                title="Renombrar"
              >
                ✎
              </button>
            </h1>
          )}

          <button
            onClick={eliminarLista}
            className="text-sm text-red-300 border border-red-400/30 rounded-lg px-4 py-1.5 hover:bg-red-400/10 transition-colors"
          >
            Eliminar lista
          </button>
        </div>

        <button
          onClick={() => setCompartirAbierto(true)}
          className="mb-8 text-sm px-4 py-2 rounded-full border border-white/10 bg-white/[0.04] text-parchment hover:border-gold/40 hover:text-gold transition-colors"
        >
          🔗 Compartir esta lista
        </button>

        {compartirAbierto && (
          <Compartir
            tipo="lista"
            datos={{
              nombre: lista.nombre,
              libros: libros.slice(0, 40).map((l) => ({ id: l.id, titulo: l.titulo, autores: l.autores, portada: l.portada })),
            }}
            onCerrar={() => setCompartirAbierto(false)}
          />
        )}

        {libros.length === 0 ? (
          <p className="text-muted text-center py-20">
            Todavía no agregaste libros acá. Entrá a la ficha de un libro y usá "Agregar a una lista".
          </p>
        ) : (
          <div className="flex flex-wrap gap-6 justify-center">
            {libros.map((libro) => (
              <div key={libro.id} className="relative shrink-0 w-36 sm:w-40 md:w-44 group">
                <Link to={`/libro/${libro.id}`} className="block">
                  <div className="relative w-full aspect-[2/3] rounded-md overflow-hidden bg-surface-2 shadow-md">
                    {libro.portada ? (
                      <img src={libro.portada} alt={libro.titulo} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-center text-xs text-muted p-2 font-display">
                        {libro.titulo}
                      </div>
                    )}
                  </div>
                  <p className="text-xs font-semibold font-display line-clamp-2 leading-tight mt-2">{libro.titulo}</p>
                  <Estrellas valor={valoraciones[libro.id] || 0} tamaño="text-xs" />
                </Link>
                <button
                  onClick={() => onAlternarLibroEnLista && onAlternarLibroEnLista(lista.id, libro)}
                  className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-ink/80 backdrop-blur-sm text-parchment
                             hover:text-gold flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Quitar de esta lista"
                  title="Quitar de esta lista"
                >
                  ✕
                </button>
                {favoritos[libro.id] && (
                  <span className="absolute top-1.5 left-1.5 text-gold drop-shadow text-lg">♥</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
