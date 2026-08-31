import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchLibros } from './api';
import { useLocalStorage } from './hooks/useLocalStorage';

export default function YoDelPasado() {
  const [perfil] = useLocalStorage('biblioteca_perfil', {});
  const [libros, setLibros] = useState(null);
  const [cargando, setCargando] = useState(false);
  const año = perfil?.añoNacimiento ? Number(perfil.añoNacimiento) : null;

  useEffect(() => {
    if (!año) return;
    setCargando(true);
    fetchLibros(`first_publish_year:${año}`, 24).then((datos) => {
      setLibros(datos);
      setCargando(false);
    });
  }, [año]);

  return (
    <div className="min-h-screen bg-ink pb-16 font-sans text-parchment">
      <div className="max-w-6xl mx-auto px-6 pt-10">
        <Link to="/" className="inline-flex items-center gap-2 mb-6 text-muted hover:text-gold transition-colors text-sm font-medium">
          ← Volver a la biblioteca
        </Link>
        <h1 className="text-2xl md:text-3xl font-display font-semibold mb-2">🕰️ ¿Qué leería mi yo del pasado?</h1>

        {!año ? (
          <div className="mt-6 bg-surface border border-white/10 rounded-2xl p-6 max-w-lg">
            <p className="text-muted text-sm mb-4">
              Para armar esto necesitamos tu año de nacimiento. Agregalo en tu perfil (es opcional y solo se guarda
              en este navegador) y volvé acá.
            </p>
            <Link
              to="/perfil"
              className="inline-block px-5 py-2.5 bg-gold text-[#0d0b08] font-semibold rounded-xl hover:bg-gold-soft transition-all text-sm"
            >
              Ir a mi perfil
            </Link>
          </div>
        ) : (
          <>
            <p className="text-muted text-sm mb-8">
              Libros publicados en {año}, el año en que naciste. No es literal (tu "yo del pasado" recién nacido no
              leía nada), pero es una linda forma de ver qué historias circulaban ese año.
            </p>

            {cargando ? (
              <div className="flex justify-center items-center h-40">
                <div className="text-lg text-gold font-semibold animate-pulse flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full border-4 border-gold border-t-transparent animate-spin"></span>
                  Buscando libros de {año}...
                </div>
              </div>
            ) : libros && libros.length === 0 ? (
              <p className="text-muted py-16 text-center">No encontramos libros catalogados con esa fecha exacta de publicación.</p>
            ) : (
              <div className="flex flex-wrap gap-6 justify-center">
                {libros?.map((libro) => (
                  <Link
                    key={libro.id}
                    to={`/libro/${libro.id}`}
                    className="w-32 group"
                  >
                    <div className="aspect-[2/3] rounded-lg overflow-hidden bg-surface-2 shadow-md group-hover:-translate-y-1 group-hover:shadow-xl transition-all mb-2">
                      {libro.portada ? (
                        <img src={libro.portada} alt={libro.titulo} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-center text-[9px] p-2 text-parchment font-display">
                          {libro.titulo}
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-parchment leading-tight group-hover:text-gold transition-colors">{libro.titulo}</p>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
