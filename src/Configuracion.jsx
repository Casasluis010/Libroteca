import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTema } from './context/ThemeContext';
import { useIdioma } from './context/IdiomaContext';
import { useAccesibilidad } from './context/AccesibilidadContext';

// Todas las claves de localStorage que forman "los datos" del lector.
const CLAVES_DATOS = [
  'biblioteca_favoritos',
  'biblioteca_valoraciones',
  'biblioteca_estados_lectura',
  'biblioteca_perfil',
  'biblioteca_progreso',
  'biblioteca_listas',
  'biblioteca_tema',
  'biblioteca_idioma',
  'biblioteca_accesibilidad',
  'biblioteca_etiquetas',
  'biblioteca_notas',
  'biblioteca_citas',
  'biblioteca_wishlist_compra',
  'biblioteca_ritmo_lectura',
  'biblioteca_gamificacion_activa',
  'biblioteca_racha_dias',
  'biblioteca_objetivo_anual',
  'biblioteca_fechas_leido',
  'biblioteca_historial_busquedas',
];

export default function Configuracion({
  gamificacionActiva,
  onCambiarGamificacionActiva,
  objetivoAnual,
  onCambiarObjetivoAnual,
  ritmoLectura,
  onCambiarRitmoLectura,
}) {
  const { tema, setTema } = useTema();
  const { idioma, setIdioma, t } = useIdioma();
  const { tamañoFuente, fuenteLegible, setTamañoFuente, alternarFuenteLegible } = useAccesibilidad();
  const inputImportarRef = useRef(null);
  const [mensajeImportacion, setMensajeImportacion] = useState(null);

  const borrarDatosLocales = () => {
    const confirmado = window.confirm(
      '¿Borrar favoritos, valoraciones, estados de lectura, tu perfil y tus listas guardados en este navegador? Esta acción no se puede deshacer.'
    );
    if (!confirmado) return;
    CLAVES_DATOS.forEach((clave) => window.localStorage.removeItem(clave));
    window.location.href = '/';
  };

  const exportarDatos = () => {
    const respaldo = {};
    CLAVES_DATOS.forEach((clave) => {
      const valor = window.localStorage.getItem(clave);
      if (valor !== null) {
        try {
          respaldo[clave] = JSON.parse(valor);
        } catch {
          respaldo[clave] = valor;
        }
      }
    });

    const blob = new Blob([JSON.stringify(respaldo, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const fecha = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `libroteca-datos-${fecha}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importarDatos = async (e) => {
    const archivo = e.target.files?.[0];
    e.target.value = '';
    if (!archivo) return;

    try {
      const texto = await archivo.text();
      const datos = JSON.parse(texto);
      const clavesValidas = Object.keys(datos).filter((clave) => CLAVES_DATOS.includes(clave));

      if (clavesValidas.length === 0) {
        setMensajeImportacion({ tipo: 'error', texto: 'El archivo no tiene datos reconocibles de Libroteca.' });
        return;
      }

      const confirmado = window.confirm(
        'Esto va a reemplazar tus favoritos, valoraciones, estados de lectura, perfil y listas actuales por los del archivo. ¿Continuar?'
      );
      if (!confirmado) return;

      clavesValidas.forEach((clave) => {
        window.localStorage.setItem(clave, JSON.stringify(datos[clave]));
      });

      // Recargamos para que toda la app (favoritos, perfil, tema, etc.) lea
      // los datos nuevos desde cero en vez de quedarse con el estado viejo
      // que ya tenía cargado en memoria.
      window.location.href = '/';
    } catch {
      setMensajeImportacion({ tipo: 'error', texto: 'No se pudo leer el archivo. ¿Es un backup exportado desde acá?' });
    }
  };

  return (
    <div className="min-h-screen bg-ink pb-16 font-sans text-parchment">
      <div className="max-w-2xl mx-auto px-6 pt-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 mb-8 text-muted hover:text-gold transition-colors text-sm font-medium"
        >
          ← Volver a la biblioteca
        </Link>

        <h1 className="text-2xl md:text-3xl font-display font-semibold mb-8">{t('configuracion')}</h1>

        <section className="bg-surface rounded-3xl border border-white/10 shadow-2xl p-6 md:p-8 mb-6">
          <h2 className="text-xs font-semibold text-muted uppercase tracking-wider mb-4">{t('apariencia')}</h2>
          <p className="text-muted text-sm mb-5">
            Elegí cómo se ve la biblioteca. El cambio se aplica al instante y se recuerda en este navegador.
          </p>

          <div className="flex gap-3">
            <button
              onClick={() => setTema('oscuro')}
              className={`flex-1 flex flex-col items-center gap-2 rounded-2xl border-2 p-4 transition-colors ${
                tema === 'oscuro' ? 'border-gold bg-gold/10' : 'border-white/10 hover:border-white/20'
              }`}
            >
              <span className="w-full h-14 rounded-lg bg-[#0d0b08] border border-white/10 flex items-center justify-center text-[#cba135] text-lg">
                🌙
              </span>
              <span className="text-sm font-medium">{t('temaOscuro')}</span>
            </button>

            <button
              onClick={() => setTema('claro')}
              className={`flex-1 flex flex-col items-center gap-2 rounded-2xl border-2 p-4 transition-colors ${
                tema === 'claro' ? 'border-gold bg-gold/10' : 'border-white/10 hover:border-white/20'
              }`}
            >
              <span className="w-full h-14 rounded-lg bg-[#f4ecd8] border border-black/10 flex items-center justify-center text-[#9c7311] text-lg">
                ☀️
              </span>
              <span className="text-sm font-medium">{t('temaClaro')}</span>
            </button>

            <button
              onClick={() => setTema('automatico')}
              className={`flex-1 flex flex-col items-center gap-2 rounded-2xl border-2 p-4 transition-colors ${
                tema === 'automatico' ? 'border-gold bg-gold/10' : 'border-white/10 hover:border-white/20'
              }`}
            >
              <span className="w-full h-14 rounded-lg bg-gradient-to-r from-[#0d0b08] to-[#f4ecd8] border border-white/10 flex items-center justify-center text-lg">
                🌓
              </span>
              <span className="text-sm font-medium">{t('temaAutomatico')}</span>
            </button>
          </div>
          {tema === 'automatico' && (
            <p className="text-muted text-xs mt-3">{t('temaAutomaticoDesc')}</p>
          )}
        </section>

        <section className="bg-surface rounded-3xl border border-white/10 shadow-2xl p-6 md:p-8 mb-6">
          <h2 className="text-xs font-semibold text-muted uppercase tracking-wider mb-4">{t('idioma')}</h2>
          <div className="flex gap-3">
            <button
              onClick={() => setIdioma('es')}
              className={`flex-1 py-2.5 rounded-xl border-2 font-medium transition-colors ${
                idioma === 'es' ? 'border-gold bg-gold/10 text-gold' : 'border-white/10 hover:border-white/20 text-parchment'
              }`}
            >
              Español
            </button>
            <button
              onClick={() => setIdioma('en')}
              className={`flex-1 py-2.5 rounded-xl border-2 font-medium transition-colors ${
                idioma === 'en' ? 'border-gold bg-gold/10 text-gold' : 'border-white/10 hover:border-white/20 text-parchment'
              }`}
            >
              English
            </button>
          </div>
        </section>

        <section className="bg-surface rounded-3xl border border-white/10 shadow-2xl p-6 md:p-8 mb-6">
          <h2 className="text-xs font-semibold text-muted uppercase tracking-wider mb-4">{t('accesibilidad')}</h2>

          <p className="text-sm font-medium text-parchment mb-2">{t('tamañoFuente')}</p>
          <div className="flex gap-3 mb-5">
            {[
              ['normal', t('fuenteNormal')],
              ['grande', t('fuenteGrande')],
              ['extra-grande', t('fuenteExtraGrande')],
            ].map(([valor, etiqueta]) => (
              <button
                key={valor}
                onClick={() => setTamañoFuente(valor)}
                className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-colors ${
                  tamañoFuente === valor
                    ? 'border-gold bg-gold/10 text-gold'
                    : 'border-white/10 hover:border-white/20 text-parchment'
                }`}
              >
                {etiqueta}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-3 text-sm text-parchment cursor-pointer">
            <input
              type="checkbox"
              checked={fuenteLegible}
              onChange={alternarFuenteLegible}
              className="accent-gold w-4 h-4"
            />
            {t('fuenteLegible')}
          </label>
        </section>

        <section className="bg-surface rounded-3xl border border-white/10 shadow-2xl p-6 md:p-8 mb-6">
          <h2 className="text-xs font-semibold text-muted uppercase tracking-wider mb-4">{t('gamificacion')}</h2>
          <p className="text-muted text-sm mb-4">{t('gamificacionDesc')}</p>

          <label className="flex items-center gap-3 text-sm text-parchment cursor-pointer mb-5">
            <input
              type="checkbox"
              checked={gamificacionActiva}
              onChange={(e) => onCambiarGamificacionActiva(e.target.checked)}
              className="accent-gold w-4 h-4"
            />
            {t('activarGamificacion')}
          </label>

          {gamificacionActiva && (
            <div>
              <label className="block text-sm font-medium text-parchment mb-2">{t('objetivoAnual')}</label>
              <input
                type="number"
                min={1}
                value={objetivoAnual}
                onChange={(e) => onCambiarObjetivoAnual(Math.max(1, Number(e.target.value) || 1))}
                className="w-28 py-2 px-3 rounded-xl border border-white/15 bg-ink-soft text-parchment focus:outline-none focus:border-gold/60"
              />
            </div>
          )}
        </section>

        <section className="bg-surface rounded-3xl border border-white/10 shadow-2xl p-6 md:p-8 mb-6">
          <h2 className="text-xs font-semibold text-muted uppercase tracking-wider mb-4">{t('ritmoLectura')}</h2>
          <p className="text-muted text-sm mb-4">
            Se usa para estimar cuándo terminarías el libro que estás leyendo, en base a tu página actual.
          </p>
          <input
            type="number"
            min={1}
            value={ritmoLectura}
            onChange={(e) => onCambiarRitmoLectura(Math.max(1, Number(e.target.value) || 1))}
            className="w-28 py-2 px-3 rounded-xl border border-white/15 bg-ink-soft text-parchment focus:outline-none focus:border-gold/60"
          />
        </section>

        <section className="bg-surface rounded-3xl border border-white/10 shadow-2xl p-6 md:p-8 mb-6">
          <h2 className="text-xs font-semibold text-muted uppercase tracking-wider mb-4">Respaldo de datos</h2>
          <p className="text-muted text-sm mb-5">
            Como todo vive en este navegador (no hay servidor), si cambiás de computadora o de navegador no te vas a
            encontrar tus favoritos y listas. Descargá un archivo de respaldo y después importalo donde lo necesites.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={exportarDatos}
              className="px-5 py-2.5 bg-gold text-[#0d0b08] font-semibold rounded-xl shadow-md hover:bg-gold-soft transition-all text-sm"
            >
              ⬇️ Exportar mis datos
            </button>
            <button
              onClick={() => inputImportarRef.current?.click()}
              className="px-5 py-2.5 bg-transparent text-parchment border border-white/15 font-semibold rounded-xl
                         hover:border-gold/50 hover:text-gold transition-colors text-sm"
            >
              ⬆️ Importar datos
            </button>
            <input
              ref={inputImportarRef}
              type="file"
              accept="application/json"
              onChange={importarDatos}
              className="hidden"
            />
          </div>
          {mensajeImportacion && (
            <p className="text-sm text-red-300 mt-3">{mensajeImportacion.texto}</p>
          )}
        </section>

        <section className="bg-surface rounded-3xl border border-white/10 shadow-2xl p-6 md:p-8">
          <h2 className="text-xs font-semibold text-muted uppercase tracking-wider mb-4">Tus datos</h2>
          <p className="text-muted text-sm mb-5">
            Los favoritos, valoraciones, estados de lectura, tu perfil y tus listas se guardan solo en este navegador.
            Podés borrarlos si querés empezar de cero.
          </p>
          <button
            onClick={borrarDatosLocales}
            className="px-5 py-2.5 bg-transparent text-red-300 border border-red-400/30 font-semibold rounded-xl
                       hover:bg-red-400/10 transition-colors text-sm"
          >
            Borrar todos mis datos
          </button>
        </section>
      </div>
    </div>
  );
}
