import { useRef, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useIdioma } from './context/IdiomaContext';
import Compartir from './components/Compartir';

const REDES_DISPONIBLES = [
  { id: 'instagram', etiqueta: 'Instagram', icono: '📷' },
  { id: 'x', etiqueta: 'X / Twitter', icono: '🐦' },
  { id: 'goodreads', etiqueta: 'Goodreads', icono: '📚' },
  { id: 'threads', etiqueta: 'Threads', icono: '🧵' },
  { id: 'tiktok', etiqueta: 'TikTok', icono: '🎵' },
  { id: 'sitio', etiqueta: 'Sitio web', icono: '🔗' },
];

const PERFIL_INICIAL = {
  nombre: 'Lector/a sin nombre',
  descripcion: 'Contá qué te gusta leer, qué estás leyendo ahora o cualquier cosa de vos como lector.',
  foto: null,
  redes: [],
  añoNacimiento: '',
};

// Convierte el archivo elegido en un data URL, así la foto se puede guardar
// directo en localStorage sin necesitar un backend de archivos.
function archivoABase64(archivo) {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => resolve(lector.result);
    lector.onerror = reject;
    lector.readAsDataURL(archivo);
  });
}

// Cuenta días consecutivos de actividad hasta hoy (o hasta ayer, si todavía
// no se registró actividad hoy pero la racha viene de ayer).
function calcularRacha(dias) {
  if (!dias || !dias.length) return 0;
  const set = new Set(dias);
  const cursor = new Date();
  let fechaStr = cursor.toISOString().slice(0, 10);
  if (!set.has(fechaStr)) {
    cursor.setDate(cursor.getDate() - 1);
    fechaStr = cursor.toISOString().slice(0, 10);
    if (!set.has(fechaStr)) return 0;
  }
  let racha = 0;
  while (set.has(fechaStr)) {
    racha += 1;
    cursor.setDate(cursor.getDate() - 1);
    fechaStr = cursor.toISOString().slice(0, 10);
  }
  return racha;
}

export default function Perfil({
  favoritos = {},
  estadosLectura = {},
  fechasLeido = {},
  gamificacionActiva = false,
  rachaDias = [],
  objetivoAnual = 12,
}) {
  const { t } = useIdioma();
  const [perfil, setPerfil] = useLocalStorage('biblioteca_perfil', PERFIL_INICIAL);
  const [compartirAbierto, setCompartirAbierto] = useState(false);
  const [editando, setEditando] = useState(false);
  const [borrador, setBorrador] = useState(perfil);
  const inputFotoRef = useRef(null);

  const empezarEdicion = () => {
    setBorrador(perfil);
    setEditando(true);
  };

  const cancelarEdicion = () => setEditando(false);

  const guardar = () => {
    setPerfil(borrador);
    setEditando(false);
  };

  const cambiarFoto = async (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    if (!archivo.type.startsWith('image/')) return;
    const dataUrl = await archivoABase64(archivo);
    setBorrador((prev) => ({ ...prev, foto: dataUrl }));
  };

  const quitarFoto = () => setBorrador((prev) => ({ ...prev, foto: null }));

  const agregarRed = (redId) => {
    if (borrador.redes.some((r) => r.red === redId)) return;
    setBorrador((prev) => ({ ...prev, redes: [...prev.redes, { red: redId, url: '' }] }));
  };

  const actualizarUrlRed = (redId, url) => {
    setBorrador((prev) => ({
      ...prev,
      redes: prev.redes.map((r) => (r.red === redId ? { ...r, url } : r)),
    }));
  };

  const quitarRed = (redId) => {
    setBorrador((prev) => ({ ...prev, redes: prev.redes.filter((r) => r.red !== redId) }));
  };

  const datos = editando ? borrador : perfil;
  const redesConEtiqueta = datos.redes
    .map((r) => ({ ...r, meta: REDES_DISPONIBLES.find((d) => d.id === r.red) }))
    .filter((r) => r.meta);

  // --- Progreso de lectura (opcional, activable en Configuración) --------
  const racha = useMemo(() => calcularRacha(rachaDias), [rachaDias]);

  const librosLeidosEsteAño = useMemo(() => {
    const añoActual = new Date().getFullYear();
    return Object.values(fechasLeido).filter((fecha) => new Date(fecha).getFullYear() === añoActual).length;
  }, [fechasLeido]);

  // Insignias por géneros explorados: se calculan sobre los favoritos
  // marcados como "leído", que son los únicos libros de los que guardamos
  // la info completa (categorías) de forma permanente en este navegador.
  const generosLeidos = useMemo(() => {
    const categorias = new Set();
    Object.values(favoritos).forEach((libro) => {
      if (estadosLectura[libro.id] === 'leido') {
        (libro.categorias || []).forEach((c) => categorias.add(c));
      }
    });
    return categorias.size;
  }, [favoritos, estadosLectura]);

  const UMBRALES_INSIGNIAS = [3, 5, 8, 12];
  const insigniasGanadas = UMBRALES_INSIGNIAS.filter((u) => generosLeidos >= u);

  return (
    <div className="min-h-screen bg-ink pb-16 font-sans text-parchment">
      <div className="max-w-3xl mx-auto px-6 pt-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 mb-8 text-muted hover:text-gold transition-colors text-sm font-medium"
        >
          ← Volver a la biblioteca
        </Link>

        <div className="bg-surface rounded-3xl border border-white/10 shadow-2xl p-8 md:p-10">
          <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start mb-8">
            <div className="relative shrink-0">
              <div className="w-28 h-28 rounded-full overflow-hidden bg-surface-2 border-2 border-gold/40 flex items-center justify-center">
                {datos.foto ? (
                  <img src={datos.foto} alt="Foto de perfil" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl">👤</span>
                )}
              </div>
              {editando && (
                <div className="absolute -bottom-1 -right-1 flex gap-1">
                  <button
                    type="button"
                    onClick={() => inputFotoRef.current?.click()}
                    className="w-8 h-8 rounded-full bg-gold text-[#0d0b08] flex items-center justify-center text-sm shadow-md hover:bg-gold-soft"
                    aria-label="Cambiar foto"
                    title="Cambiar foto"
                  >
                    ✎
                  </button>
                  {datos.foto && (
                    <button
                      type="button"
                      onClick={quitarFoto}
                      className="w-8 h-8 rounded-full bg-surface-2 border border-white/15 text-muted flex items-center justify-center text-sm hover:text-gold"
                      aria-label="Quitar foto"
                      title="Quitar foto"
                    >
                      ✕
                    </button>
                  )}
                  <input
                    ref={inputFotoRef}
                    type="file"
                    accept="image/*"
                    onChange={cambiarFoto}
                    className="hidden"
                  />
                </div>
              )}
            </div>

            <div className="flex-1 w-full text-center sm:text-left">
              {editando ? (
                <input
                  type="text"
                  value={borrador.nombre}
                  onChange={(e) => setBorrador((prev) => ({ ...prev, nombre: e.target.value }))}
                  placeholder="Tu nombre"
                  className="w-full text-2xl md:text-3xl font-display font-semibold bg-transparent border-b border-white/15
                             text-parchment focus:outline-none focus:border-gold/60 pb-1 mb-2"
                />
              ) : (
                <h1 className="text-2xl md:text-3xl font-display font-semibold mb-2">{datos.nombre}</h1>
              )}

              {editando ? (
                <textarea
                  value={borrador.descripcion}
                  onChange={(e) => setBorrador((prev) => ({ ...prev, descripcion: e.target.value }))}
                  rows={3}
                  placeholder="Contá algo sobre vos como lector/a"
                  className="w-full bg-ink-soft border border-white/10 rounded-xl px-3 py-2 text-muted
                             focus:outline-none focus:border-gold/60 resize-none"
                />
              ) : (
                <p className="text-muted leading-relaxed">{datos.descripcion}</p>
              )}

              {editando && (
                <div className="mt-3 flex items-center gap-2 justify-center sm:justify-start">
                  <label className="text-xs text-muted whitespace-nowrap" htmlFor="año-nacimiento">
                    Año de nacimiento (opcional, para "Mi yo del pasado")
                  </label>
                  <input
                    id="año-nacimiento"
                    type="number"
                    value={borrador.añoNacimiento || ''}
                    onChange={(e) => setBorrador((prev) => ({ ...prev, añoNacimiento: e.target.value }))}
                    placeholder="1995"
                    className="w-24 py-1 px-2 rounded-lg text-sm border border-white/15 bg-ink-soft text-parchment
                               focus:outline-none focus:border-gold/60"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="mb-2">
            <h2 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Redes sociales</h2>

            {!editando && redesConEtiqueta.length === 0 && (
              <p className="text-muted text-sm">Todavía no agregaste ninguna red social.</p>
            )}

            <div className="flex flex-wrap gap-2 mb-3">
              {redesConEtiqueta.map(({ red, url, meta }) =>
                editando ? (
                  <div
                    key={red}
                    className="flex items-center gap-2 bg-ink-soft border border-white/10 rounded-xl px-3 py-2"
                  >
                    <span>{meta.icono}</span>
                    <span className="text-sm text-muted whitespace-nowrap">{meta.etiqueta}</span>
                    <input
                      type="url"
                      value={url}
                      onChange={(e) => actualizarUrlRed(red, e.target.value)}
                      placeholder="https://..."
                      className="bg-transparent border-b border-white/15 text-sm text-parchment focus:outline-none
                                 focus:border-gold/60 w-40"
                    />
                    <button
                      type="button"
                      onClick={() => quitarRed(red)}
                      className="text-muted hover:text-gold text-sm"
                      aria-label={`Quitar ${meta.etiqueta}`}
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <a
                    key={red}
                    href={url || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className={`flex items-center gap-2 bg-gold/10 text-gold px-4 py-1.5 rounded-lg font-semibold
                                text-sm border border-gold/25 hover:bg-gold/20 transition-colors ${
                                  !url ? 'pointer-events-none opacity-60' : ''
                                }`}
                  >
                    {meta.icono} {meta.etiqueta}
                  </a>
                )
              )}
            </div>

            {editando && (
              <div className="flex flex-wrap gap-2">
                {REDES_DISPONIBLES.filter((r) => !borrador.redes.some((br) => br.red === r.id)).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => agregarRed(r.id)}
                    className="text-sm text-muted hover:text-gold border border-white/10 hover:border-gold/50
                               rounded-full px-3 py-1 transition-colors"
                  >
                    + {r.icono} {r.etiqueta}
                  </button>
                ))}
              </div>
            )}
          </div>

          {gamificacionActiva && (
            <div className="mt-8 pt-8 border-t border-white/10">
              <h2 className="text-xs font-semibold text-muted uppercase tracking-wider mb-4">{t('gamificacion')}</h2>

              <div className="grid sm:grid-cols-2 gap-4 mb-5">
                <div className="bg-ink-soft rounded-2xl border border-white/10 p-4">
                  <p className="text-2xl mb-1">🔥</p>
                  <p className="text-sm text-parchment font-medium">
                    {racha > 0 ? t('racha', racha) : t('sinRacha')}
                  </p>
                </div>

                <div className="bg-ink-soft rounded-2xl border border-white/10 p-4">
                  <p className="text-xs text-muted uppercase tracking-wider mb-2">{t('objetivoAnual')}</p>
                  <p className="text-sm text-parchment font-medium mb-2">
                    {t('librosLeidosDeObjetivo', librosLeidosEsteAño, objetivoAnual)}
                  </p>
                  <div className="h-2 w-full rounded-full bg-surface-2 overflow-hidden">
                    <div
                      className="h-full bg-gold rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, Math.round((librosLeidosEsteAño / objetivoAnual) * 100))}%` }}
                    />
                  </div>
                </div>
              </div>

              <p className="text-xs text-muted uppercase tracking-wider mb-3">{t('insignias')}</p>
              {insigniasGanadas.length === 0 ? (
                <p className="text-muted text-sm">{t('insigniaGeneros', generosLeidos)}</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {insigniasGanadas.map((u) => (
                    <span
                      key={u}
                      className="bg-gold/10 text-gold px-4 py-1.5 rounded-lg font-semibold text-sm border border-gold/25"
                    >
                      🏅 {t('insigniaGeneros', u)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="mt-8 flex gap-3 justify-center sm:justify-start">
            {editando ? (
              <>
                <button
                  onClick={guardar}
                  className="px-6 py-2.5 bg-gold text-[#0d0b08] font-semibold rounded-xl shadow-md hover:bg-gold-soft
                             hover:-translate-y-0.5 transition-all"
                >
                  Guardar cambios
                </button>
                <button
                  onClick={cancelarEdicion}
                  className="px-6 py-2.5 bg-transparent text-muted border border-white/15 font-semibold rounded-xl
                             hover:border-gold/50 hover:text-gold transition-colors"
                >
                  Cancelar
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={empezarEdicion}
                  className="px-6 py-2.5 bg-gold text-[#0d0b08] font-semibold rounded-xl shadow-md hover:bg-gold-soft
                             hover:-translate-y-0.5 transition-all"
                >
                  Editar perfil
                </button>
                <button
                  onClick={() => setCompartirAbierto(true)}
                  className="px-6 py-2.5 bg-transparent text-parchment border border-white/15 font-semibold rounded-xl
                             hover:border-gold/50 hover:text-gold transition-colors"
                >
                  🔗 Compartir perfil
                </button>
              </>
            )}
          </div>

          {compartirAbierto && (
            <Compartir
              tipo="perfil"
              datos={{ nombre: datos.nombre, descripcion: datos.descripcion, foto: null }}
              onCerrar={() => setCompartirAbierto(false)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
