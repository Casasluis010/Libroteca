import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchLibroPorId, fetchLibrosSimilares } from './api';
import { useIdioma } from './context/IdiomaContext';
import Estrellas from './components/Estrellas';
import Gondola from './components/Gondola';
import VisorAR from './components/VisorAR';

const ESTADOS = [
  { valor: '', etiqueta: 'Sin estado' },
  { valor: 'quiero-leer', etiqueta: '📌 Quiero leer' },
  { valor: 'leyendo', etiqueta: '📖 Leyendo' },
  { valor: 'leido', etiqueta: '✅ Leído' },
];

export default function DetalleLibro({
  valoraciones = {},
  onValorar,
  favoritos = {},
  onAlternarFavorito,
  estadosLectura = {},
  onCambiarEstadoLectura,
  progreso = {},
  onActualizarProgreso,
  listas = {},
  onCrearListaYAgregar,
  onAlternarLibroEnLista,
  etiquetas = {},
  onAgregarEtiqueta,
  onQuitarEtiqueta,
  notas = {},
  onActualizarNota,
  citas = {},
  onAgregarCita,
  onQuitarCita,
  wishlistCompra = {},
  onAlternarWishlistCompra,
  ritmoLectura = 20,
  onCambiarRitmoLectura,
}) {
  const { t } = useIdioma();
  const { id } = useParams();
  const [libro, setLibro] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [similares, setSimilares] = useState([]);
  const [visorAbierto, setVisorAbierto] = useState(false);
  const [menuListasAbierto, setMenuListasAbierto] = useState(false);
  const [nombreNuevaLista, setNombreNuevaLista] = useState('');
  const [nuevaEtiqueta, setNuevaEtiqueta] = useState('');
  const [nuevaCita, setNuevaCita] = useState('');

  // Atajo "Esc": cierra el menú de listas y el visor 3D, lo que esté abierto.
  useEffect(() => {
    const cerrar = () => {
      setMenuListasAbierto(false);
      setVisorAbierto(false);
    };
    window.addEventListener('libroteca:escape', cerrar);
    return () => window.removeEventListener('libroteca:escape', cerrar);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    let activo = true;
    const obtenerDetalle = async () => {
      setCargando(true);
      const datos = await fetchLibroPorId(id);
      if (!activo) return;
      setLibro(datos);
      setCargando(false);
      if (datos) {
        const parecidos = await fetchLibrosSimilares(datos);
        if (activo) setSimilares(parecidos);
      }
    };
    obtenerDetalle();
    return () => {
      activo = false;
    };
  }, [id]);

  if (cargando) {
    return (
      <div className="min-h-screen bg-ink flex justify-center items-center">
        <div className="text-xl text-gold font-semibold animate-pulse flex items-center gap-3">
          <span className="w-6 h-6 rounded-full border-4 border-gold border-t-transparent animate-spin"></span>
          Cargando información del libro...
        </div>
      </div>
    );
  }

  if (!libro) {
    return (
      <div className="min-h-screen bg-ink flex flex-col justify-center items-center p-6">
        <div className="font-display text-3xl text-parchment font-semibold mb-4">Obra no encontrada</div>
        <p className="text-muted text-lg mb-8">No se pudo cargar la información de este libro.</p>
        <Link
          to="/"
          className="px-8 py-3 bg-gold text-[#0d0b08] font-semibold rounded-xl shadow-md hover:bg-gold-soft hover:-translate-y-1 transition-all"
        >
          Volver a la biblioteca
        </Link>
      </div>
    );
  }

  const esFavorito = !!favoritos[libro.id];
  const miValoracion = valoraciones[libro.id] || 0;
  const estadoActual = estadosLectura[libro.id] || '';
  const paginaActual = progreso[libro.id] || 0;
  const totalPaginas = libro.paginas || null;
  const porcentaje = totalPaginas ? Math.min(100, Math.round((paginaActual / totalPaginas) * 100)) : null;
  const listasArray = Object.values(listas);
  const cantidadListasConLibro = listasArray.filter((l) => l.libros?.[libro.id]).length;
  const esEnWishlist = !!wishlistCompra[libro.id];
  const etiquetasLibro = etiquetas[libro.id] || [];
  const notaLibro = notas[libro.id] || '';
  const citasLibro = citas[libro.id] || [];

  // Predicción de fecha de fin: página actual + páginas por día promedio.
  let fechaEstimadaFin = null;
  if (totalPaginas && ritmoLectura > 0 && paginaActual < totalPaginas) {
    const paginasRestantes = totalPaginas - paginaActual;
    const diasRestantes = Math.ceil(paginasRestantes / ritmoLectura);
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + diasRestantes);
    fechaEstimadaFin = fecha.toLocaleDateString(t('tituloApp') === 'My Library' ? 'en-US' : 'es-AR', {
      day: 'numeric',
      month: 'long',
    });
  }

  const manejarCrearYAgregar = () => {
    if (!nombreNuevaLista.trim() || !onCrearListaYAgregar) return;
    onCrearListaYAgregar(nombreNuevaLista, libro);
    setNombreNuevaLista('');
  };

  const manejarAgregarEtiqueta = () => {
    if (!nuevaEtiqueta.trim() || !onAgregarEtiqueta) return;
    onAgregarEtiqueta(libro.id, nuevaEtiqueta);
    setNuevaEtiqueta('');
  };

  const manejarAgregarCita = () => {
    if (!nuevaCita.trim() || !onAgregarCita) return;
    onAgregarCita(libro.id, nuevaCita);
    setNuevaCita('');
  };

  const enlaceParaComprar = `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(
    `${libro.titulo} ${libro.autores?.[0] || ''}`
  )}`;

  return (
    <div className="min-h-screen bg-ink p-6 md:p-10 font-sans text-parchment">
      <div className="max-w-5xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 mb-8 px-4 py-2 text-muted hover:text-gold rounded-xl font-medium transition-colors group"
        >
          <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
          </svg>
          Volver a la biblioteca
        </Link>

        <div className="bg-surface rounded-3xl shadow-2xl border border-white/10 flex flex-col md:flex-row overflow-hidden">
          <div className="md:w-2/5 bg-surface-2 p-10 flex flex-col items-center justify-center relative">
            {libro.portada ? (
              <img
                src={libro.portada}
                alt={libro.titulo}
                className="w-full max-w-[260px] h-auto object-cover rounded-lg shadow-2xl z-10 mb-6"
              />
            ) : (
              <div className="w-full max-w-[260px] aspect-[2/3] bg-ink-soft rounded-lg shadow-inner flex items-center justify-center text-muted font-display font-medium z-10 border-2 border-dashed border-white/10 mb-6 text-center p-4">
                {libro.titulo}
              </div>
            )}

            <button
              onClick={() => onAlternarFavorito && onAlternarFavorito(libro)}
              className={`mb-4 w-full max-w-[260px] py-2.5 rounded-xl font-semibold shadow-sm border transition-colors flex items-center justify-center gap-2 ${
                esFavorito
                  ? 'bg-gold text-[#0d0b08] border-gold hover:bg-gold-soft'
                  : 'bg-transparent text-parchment border-white/15 hover:border-gold/50'
              }`}
            >
              <span>{esFavorito ? '♥' : '♡'}</span>
              {esFavorito ? 'En favoritos' : 'Agregar a favoritos'}
            </button>

            <button
              onClick={() => onAlternarWishlistCompra && onAlternarWishlistCompra(libro)}
              className={`mb-4 w-full max-w-[260px] py-2.5 rounded-xl font-semibold shadow-sm border transition-colors flex items-center justify-center gap-2 ${
                esEnWishlist
                  ? 'bg-emerald text-parchment border-emerald hover:bg-emerald-soft'
                  : 'bg-transparent text-parchment border-white/15 hover:border-emerald/50'
              }`}
            >
              {esEnWishlist ? t('enWishlist') : t('quieroCompraBtn')}
            </button>
            {esEnWishlist && (
              <a
                href={enlaceParaComprar}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-emerald-soft hover:text-gold underline -mt-2 mb-4 block text-center w-full max-w-[260px]"
              >
                {t('buscarDondeComprar')}
              </a>
            )}

            <button
              onClick={() => setVisorAbierto(true)}
              className="mb-4 w-full max-w-[260px] py-2.5 rounded-xl font-semibold shadow-sm border border-emerald/40
                         text-emerald-soft bg-emerald/10 hover:bg-emerald/20 transition-colors flex items-center justify-center gap-2"
            >
              📷 Ver en tu espacio (3D)
            </button>

            <div className="relative w-full max-w-[260px] mb-4">
              <button
                onClick={() => setMenuListasAbierto((v) => !v)}
                className="w-full py-2.5 rounded-xl font-semibold shadow-sm border border-white/15 text-parchment
                           bg-transparent hover:border-gold/50 transition-colors flex items-center justify-center gap-2"
              >
                📑 {cantidadListasConLibro > 0 ? `En ${cantidadListasConLibro} lista(s)` : 'Agregar a una lista'}
              </button>

              {menuListasAbierto && (
                <div className="absolute z-30 top-full mt-2 left-0 right-0 bg-surface border border-white/10 rounded-xl shadow-2xl p-3">
                  {listasArray.length === 0 && (
                    <p className="text-muted text-xs mb-2">Todavía no creaste ninguna lista.</p>
                  )}
                  <div className="max-h-40 overflow-y-auto space-y-1 mb-3">
                    {listasArray.map((lista) => {
                      const marcada = !!lista.libros?.[libro.id];
                      return (
                        <label
                          key={lista.id}
                          className="flex items-center gap-2 text-sm text-parchment px-2 py-1.5 rounded-lg hover:bg-white/[0.06] cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={marcada}
                            onChange={() => onAlternarLibroEnLista && onAlternarLibroEnLista(lista.id, libro)}
                            className="accent-gold"
                          />
                          {lista.nombre}
                        </label>
                      );
                    })}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={nombreNuevaLista}
                      onChange={(e) => setNombreNuevaLista(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && manejarCrearYAgregar()}
                      placeholder="Nueva lista..."
                      className="flex-1 min-w-0 bg-ink-soft border border-white/10 rounded-lg px-2 py-1.5 text-sm text-parchment
                                 focus:outline-none focus:border-gold/60"
                    />
                    <button
                      onClick={manejarCrearYAgregar}
                      className="px-3 py-1.5 bg-gold text-[#0d0b08] text-sm font-semibold rounded-lg hover:bg-gold-soft shrink-0"
                    >
                      Crear
                    </button>
                  </div>
                </div>
              )}
            </div>

            <select
              value={estadoActual}
              onChange={(e) => onCambiarEstadoLectura && onCambiarEstadoLectura(libro.id, e.target.value)}
              className="mb-4 w-full max-w-[260px] py-2.5 px-3 rounded-xl font-medium shadow-sm border border-white/15 bg-ink-soft text-parchment"
            >
              {ESTADOS.map((e) => (
                <option key={e.valor} value={e.valor}>
                  {e.etiqueta}
                </option>
              ))}
            </select>

            {estadoActual === 'leyendo' && (
              <div className="w-full max-w-[260px] mb-4">
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="pagina-actual" className="text-xs font-semibold text-muted uppercase tracking-wider">
                    Progreso
                  </label>
                  {porcentaje !== null && <span className="text-xs text-gold font-semibold">{porcentaje}%</span>}
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <input
                    id="pagina-actual"
                    type="number"
                    min={0}
                    max={totalPaginas || undefined}
                    value={paginaActual || ''}
                    onChange={(e) => onActualizarProgreso && onActualizarProgreso(libro.id, Number(e.target.value))}
                    placeholder="Página actual"
                    className="w-24 py-1.5 px-2 rounded-lg text-sm border border-white/15 bg-ink-soft text-parchment
                               focus:outline-none focus:border-gold/60"
                  />
                  {totalPaginas && <span className="text-sm text-muted">de {totalPaginas}</span>}
                </div>
                {totalPaginas ? (
                  <div className="h-2 w-full rounded-full bg-ink-soft border border-white/10 overflow-hidden">
                    <div
                      className="h-full bg-gold rounded-full transition-all duration-300"
                      style={{ width: `${porcentaje}%` }}
                    />
                  </div>
                ) : (
                  <p className="text-xs text-muted">No sabemos el total de páginas de este libro.</p>
                )}
                <div className="flex items-center gap-2 mt-3">
                  <label htmlFor="ritmo-lectura" className="text-xs text-muted whitespace-nowrap">
                    {t('ritmoLectura')}
                  </label>
                  <input
                    id="ritmo-lectura"
                    type="number"
                    min={1}
                    value={ritmoLectura}
                    onChange={(e) => onCambiarRitmoLectura && onCambiarRitmoLectura(Math.max(1, Number(e.target.value) || 1))}
                    className="w-16 py-1 px-2 rounded-lg text-xs border border-white/15 bg-ink-soft text-parchment focus:outline-none focus:border-gold/60"
                  />
                </div>
                {fechaEstimadaFin && (
                  <p className="text-xs text-gold mt-2">{t('finEstimado', fechaEstimadaFin)}</p>
                )}
              </div>
            )}

            <div className="bg-ink-soft p-4 rounded-xl shadow-sm border border-white/10 w-full max-w-[260px] text-sm text-muted space-y-1">
              <p><strong className="text-parchment">ISBN:</strong> {libro.isbn}</p>
              <p><strong className="text-parchment">Páginas:</strong> {libro.paginas || 'N/D'}</p>
              <p><strong className="text-parchment">Editorial:</strong> {libro.editorial}</p>
              <p><strong className="text-parchment">Idioma:</strong> {libro.idioma}</p>
            </div>
          </div>

          <div className="p-8 md:p-12 md:w-3/5 flex flex-col">
            <h1 className="font-display text-4xl md:text-5xl font-semibold mb-2 text-parchment tracking-tight leading-tight">
              {libro.titulo}
            </h1>
            {libro.subtitulo && (
              <h3 className="text-lg text-muted mb-2">{libro.subtitulo}</h3>
            )}
            <h2 className="text-xl font-medium text-muted mb-4">
              Por {libro.autores.join(', ')}
            </h2>

            <div className="mb-6">
              <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-1">
                Tu valoración
              </p>
              <Estrellas valor={miValoracion} onChange={(v) => onValorar && onValorar(libro.id, v)} />
              {libro.valoracionGoogle > 0 && (
                <p className="text-xs text-muted mt-1">
                  Valoración de la comunidad: {libro.valoracionGoogle} / 5 ({libro.cantidadValoracionesGoogle} reseñas)
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3 mb-10">
              {libro.fechaPublicacion && (
                <span className="bg-emerald/15 text-emerald-soft px-4 py-1.5 rounded-lg font-semibold text-sm border border-emerald/30">
                  🗓️ Publicación: {libro.fechaPublicacion}
                </span>
              )}
              {libro.categorias.map((cat) => (
                <span
                  key={cat}
                  className="bg-gold/10 text-gold px-4 py-1.5 rounded-lg font-semibold text-sm border border-gold/25"
                >
                  🏷️ {cat}
                </span>
              ))}
            </div>

            <div className="grow">
              <div className="flex items-center gap-4 mb-6">
                <h2 className="font-display text-2xl font-semibold text-parchment">Sinopsis</h2>
                <div className="h-px bg-white/10 grow"></div>
              </div>

              <div
                className="text-muted text-lg leading-relaxed max-w-none"
                dangerouslySetInnerHTML={{ __html: libro.sinopsis }}
              />

              {libro.previewLink && (
                <a
                  href={libro.previewLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block mt-6 px-6 py-3 bg-emerald text-parchment font-semibold rounded-xl shadow-md hover:bg-emerald-soft hover:-translate-y-1 transition-all"
                >
                  Ver en Open Library ↗
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <section className="bg-surface rounded-2xl border border-white/10 p-6">
            <h3 className="text-xs font-semibold text-muted uppercase tracking-wider mb-4">{t('etiquetas')}</h3>
            {etiquetasLibro.length === 0 ? (
              <p className="text-muted text-sm mb-3">{t('sinEtiquetas')}</p>
            ) : (
              <div className="flex flex-wrap gap-2 mb-3">
                {etiquetasLibro.map((etq) => (
                  <span
                    key={etq}
                    className="flex items-center gap-1.5 bg-gold/10 text-gold px-3 py-1 rounded-lg text-sm border border-gold/25"
                  >
                    {etq}
                    <button
                      onClick={() => onQuitarEtiqueta && onQuitarEtiqueta(libro.id, etq)}
                      className="hover:text-parchment"
                      aria-label={`Quitar etiqueta ${etq}`}
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                value={nuevaEtiqueta}
                onChange={(e) => setNuevaEtiqueta(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && manejarAgregarEtiqueta()}
                placeholder={t('agregarEtiqueta')}
                className="flex-1 min-w-0 bg-ink-soft border border-white/10 rounded-lg px-3 py-2 text-sm text-parchment
                           focus:outline-none focus:border-gold/60"
              />
              <button
                onClick={manejarAgregarEtiqueta}
                className="px-3 py-2 bg-gold text-[#0d0b08] text-sm font-semibold rounded-lg hover:bg-gold-soft shrink-0"
              >
                +
              </button>
            </div>
          </section>

          <section className="bg-surface rounded-2xl border border-white/10 p-6">
            <h3 className="text-xs font-semibold text-muted uppercase tracking-wider mb-1">{t('notasPrivadas')}</h3>
            <p className="text-muted text-xs mb-3">{t('notasPrivadasDesc')}</p>
            <textarea
              value={notaLibro}
              onChange={(e) => onActualizarNota && onActualizarNota(libro.id, e.target.value)}
              rows={5}
              placeholder={t('notasPlaceholder')}
              className="w-full bg-ink-soft border border-white/10 rounded-xl px-3 py-2 text-sm text-parchment
                         focus:outline-none focus:border-gold/60 resize-none"
            />
          </section>

          <section className="bg-surface rounded-2xl border border-white/10 p-6">
            <h3 className="text-xs font-semibold text-muted uppercase tracking-wider mb-4">{t('citas')}</h3>
            {citasLibro.length === 0 ? (
              <p className="text-muted text-sm mb-3">{t('sinCitas')}</p>
            ) : (
              <ul className="space-y-2 mb-3 max-h-40 overflow-y-auto">
                {citasLibro.map((cita, i) => (
                  <li key={i} className="bg-ink-soft border border-white/10 rounded-lg p-2.5 text-sm">
                    <p className="text-parchment italic">"{cita.texto}"</p>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-muted text-[11px]">{cita.fecha}</span>
                      <button
                        onClick={() => onQuitarCita && onQuitarCita(libro.id, i)}
                        className="text-muted hover:text-gold text-[11px]"
                      >
                        ✕
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <textarea
              value={nuevaCita}
              onChange={(e) => setNuevaCita(e.target.value)}
              rows={2}
              placeholder={t('citaPlaceholder')}
              className="w-full bg-ink-soft border border-white/10 rounded-xl px-3 py-2 text-sm text-parchment
                         focus:outline-none focus:border-gold/60 resize-none mb-2"
            />
            <button
              onClick={manejarAgregarCita}
              className="w-full px-3 py-2 bg-gold text-[#0d0b08] text-sm font-semibold rounded-lg hover:bg-gold-soft"
            >
              {t('guardarCita')}
            </button>
          </section>
        </div>

        {similares.length > 0 && (
          <div className="mt-14 -mx-6 md:-mx-10">
            <Gondola
              titulo="Libros similares"
              libros={similares}
              valoraciones={valoraciones}
              favoritos={favoritos}
            />
          </div>
        )}
      </div>

      {visorAbierto && <VisorAR libro={libro} onCerrar={() => setVisorAbierto(false)} />}
    </div>
  );
}
