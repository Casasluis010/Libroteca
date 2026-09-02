import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { fetchLibros, fetchTodasLasGondolas, CATEGORIAS } from './api';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useTema } from './context/ThemeContext';
import { useIdioma } from './context/IdiomaContext';
import { useAtajosTeclado } from './hooks/useAtajosTeclado';
import { useHistorialBusquedas } from './hooks/useHistorialBusquedas';
import TituloRotativo from './components/TituloRotativo';
import EscanerISBN from './components/EscanerISBN';
import BibliotecaInfinita from './components/BibliotecaInfinita';
import { ESTADOS_DE_ANIMO } from './estadosDeAnimo';
import Gondola from './components/Gondola';
import LibroCard from './components/LibroCard';
import DetalleLibro from './DetalleLibro.jsx';
import Perfil from './Perfil.jsx';
import Configuracion from './Configuracion.jsx';
import Listas from './Listas.jsx';
import ListaDetalle from './ListaDetalle.jsx';
import EstanteriaColor from './EstanteriaColor.jsx';
import LineaDeTiempo from './LineaDeTiempo.jsx';
import Collage from './Collage.jsx';
import YoDelPasado from './YoDelPasado.jsx';
import Compartido from './Compartido.jsx';
import SonidoAmbiente from './components/SonidoAmbiente.jsx';
import Auth from './Auth.jsx';
import { useAuth } from './context/AuthContext.jsx';

const hoyISO = () => new Date().toISOString().slice(0, 10);

// Barra fija con accesos a perfil y configuración, presente en toda la app.
// Discreta a propósito: la protagonista sigue siendo la biblioteca.
function BarraNav() {
  const { temaEfectivo, alternarTema } = useTema();
  const { idioma, alternarIdioma, t } = useIdioma();
  const { usuarioActual, sesionIniciada, cerrarSesion } = useAuth();

  return (
    <div
      className="sticky top-0 z-40 flex justify-end items-center gap-2 px-4 md:px-6 py-2.5
                 bg-ink/90 backdrop-blur-sm border-b border-white/5"
    >
      {sesionIniciada ? (
        <button
          onClick={cerrarSesion}
          className="h-9 px-3 rounded-full bg-white/[0.06] border border-white/10 hover:border-gold/50 hover:text-gold
                    flex items-center gap-1.5 justify-center text-muted transition-colors text-xs font-medium"
          title={t('cerrarSesion')}
        >
          <span className="hidden sm:inline">{usuarioActual?.nombre}</span>
          <span aria-hidden="true">↪</span>
        </button>
      ) : (
        <Link
          to="/login"
          className="h-9 px-3 rounded-full bg-white/[0.06] border border-white/10 hover:border-gold/50 hover:text-gold
                    flex items-center justify-center text-muted transition-colors text-xs font-medium"
          title={t('iniciarSesion')}
        >
          {t('iniciarSesion')}
        </Link>
      )}

      <button
        onClick={alternarIdioma}
        className="h-9 px-2.5 rounded-full bg-white/[0.06] border border-white/10 hover:border-gold/50 hover:text-gold
                  flex items-center justify-center text-muted transition-colors text-xs font-bold tracking-wide"
        aria-label={t('idioma')}
        title={t('idioma')}
      >
        {idioma === 'es' ? 'ES' : 'EN'}
      </button>
      <button
        onClick={alternarTema}
        className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 hover:border-gold/50 hover:text-gold
                  flex items-center justify-center text-muted transition-colors"
        aria-label={t('cambiarTema')}
        title={t('cambiarTema')}
      >
        {temaEfectivo === 'claro' ? '🌙' : '☀️'}
      </button>
      <Link
        to="/listas"
        className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 hover:border-gold/50 hover:text-gold
                  flex items-center justify-center text-muted transition-colors"
        aria-label={t('misListas')}
        title={t('misListas')}
      >
        📑
      </Link>
      <Link
        to="/perfil"
        className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 hover:border-gold/50 hover:text-gold
                  flex items-center justify-center text-muted transition-colors"
        aria-label={t('perfil')}
        title={t('perfil')}
      >
        👤
      </Link>
      <Link
        to="/configuracion"
        className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 hover:border-gold/50 hover:text-gold
                  flex items-center justify-center text-muted transition-colors"
        aria-label={t('configuracion')}
        title={t('configuracion')}
      >
        ⚙️
      </Link>
    </div>
  );
}

const LOMOS = [
  { color: '#2f6f5e', prof: 0.6 },
  { color: '#cba135', prof: 1.2 },
  { color: '#5a4632', prof: 0.9 },
  { color: '#8a2f2f', prof: 1.5 },
  { color: '#2f6f5e', prof: 0.4 },
  { color: '#3d3527', prof: 1.1 },
  { color: '#cba135', prof: 0.8 },
];

function EstanteDecorativo() {
  const heroRef = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const manejarMovimiento = (e) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPos({
      x: (e.clientX - rect.left) / rect.width - 0.5,
      y: (e.clientY - rect.top) / rect.height - 0.5,
    });
  };

  return (
    <div
      ref={heroRef}
      onMouseMove={manejarMovimiento}
      onMouseLeave={() => setPos({ x: 0, y: 0 })}
      className="absolute inset-0 overflow-hidden pointer-events-auto"
      style={{ perspective: '1000px' }}
      aria-hidden="true"
    >
      <div className="absolute inset-0 flex items-end justify-center gap-2 md:gap-3 opacity-40">
        {LOMOS.map((lomo, i) => (
          <div
            key={i}
            className="w-8 md:w-10 rounded-t-sm"
            style={{
              height: `${140 + (i % 3) * 40}px`,
              background: `linear-gradient(180deg, ${lomo.color}, ${lomo.color}dd)`,
              transform: `translate3d(${pos.x * lomo.prof * 30}px, ${pos.y * lomo.prof * 14}px, 0) rotateY(${pos.x * lomo.prof * 6}deg)`,
              transition: 'transform 0.2s ease-out',
            }}
          />
        ))}
      </div>
    </div>
  );
}

function Cabecera({
  busqueda,
  setBusqueda,
  manejarBusqueda,
  sorprenderme,
  hayResultados,
  limpiarBusqueda,
  inputRef,
  historial,
  onBuscarTermino,
  onLimpiarHistorial,
  onAbrirEscaner,
  onBuscarPorEstadoAnimo,
  estadoAnimoActivo,
}) {
  const { t } = useIdioma();

  return (
    <div className="relative bg-ink py-20 md:py-28 px-6 mb-4 overflow-hidden border-b border-white/5">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 700px 400px at 50% -10%, rgba(203,161,53,0.16), transparent 70%)',
        }}
      />
      <EstanteDecorativo />
      <div className="relative max-w-4xl mx-auto text-center">
        <Link to="/">
          <TituloRotativo
            texto={t('tituloApp')}
            className="text-5xl md:text-6xl font-semibold text-parchment mb-3 tracking-tight"
          />
        </Link>
        <p className="text-muted mb-8 text-base md:text-lg">{t('subtituloApp')}</p>
        <form onSubmit={manejarBusqueda} className="flex flex-col sm:flex-row justify-center gap-3 max-w-2xl mx-auto">
          <input
            ref={inputRef}
            type="text"
            placeholder={t('buscarPlaceholder')}
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full px-5 py-4 rounded-xl bg-white/[0.06] border border-white/10 backdrop-blur-sm
                       text-parchment placeholder:text-muted focus:outline-none focus:border-gold/60
                       focus:bg-white/[0.09] text-lg transition-all"
          />
          <button
            type="submit"
            className="px-8 py-4 bg-gold text-[#0d0b08] font-semibold rounded-xl shadow-md hover:bg-gold-soft
                       hover:-translate-y-0.5 transition-all duration-300 text-lg whitespace-nowrap"
          >
            {t('buscar')}
          </button>
          <button
            type="button"
            onClick={onAbrirEscaner}
            title="Escanear ISBN con la cámara"
            aria-label="Escanear ISBN con la cámara"
            className="px-5 py-4 bg-white/[0.06] border border-white/10 text-parchment rounded-xl
                       hover:border-gold/50 hover:text-gold transition-colors text-lg shrink-0"
          >
            📷
          </button>
        </form>

        {!hayResultados && (
          <div className="flex flex-wrap justify-center gap-2 mt-5">
            {ESTADOS_DE_ANIMO.map((estado) => (
              <button
                key={estado.id}
                onClick={() => onBuscarPorEstadoAnimo(estado)}
                className={`text-sm px-3.5 py-1.5 rounded-full border transition-colors ${
                  estadoAnimoActivo?.id === estado.id
                    ? 'border-gold bg-gold/15 text-gold'
                    : 'border-white/10 bg-white/[0.04] text-parchment hover:border-gold/40 hover:text-gold'
                }`}
              >
                {estado.emoji} {estado[t('tituloApp') === 'My Library' ? 'en' : 'es']}
              </button>
            ))}
          </div>
        )}

        {!hayResultados && historial.length > 0 && (
          <div className="flex flex-wrap justify-center items-center gap-2 mt-4">
            <span className="text-xs text-muted uppercase tracking-wider">{t('historialBusquedas')}:</span>
            {historial.map((termino) => (
              <button
                key={termino}
                onClick={() => onBuscarTermino(termino)}
                className="text-xs bg-white/[0.06] border border-white/10 text-parchment px-3 py-1 rounded-full hover:border-gold/50 hover:text-gold transition-colors"
              >
                {termino}
              </button>
            ))}
            <button
              onClick={onLimpiarHistorial}
              className="text-xs text-muted hover:text-gold underline"
            >
              {t('borrarHistorial')}
            </button>
          </div>
        )}

        <div className="flex justify-center items-center gap-4 mt-5">
          {hayResultados && (
            <button onClick={limpiarBusqueda} className="text-muted hover:text-parchment underline text-sm transition-colors">
              {t('volverGondolas')}
            </button>
          )}
          <button
            onClick={sorprenderme}
            className="text-parchment text-sm font-medium bg-white/[0.06] border border-white/10 px-4 py-1.5 rounded-full hover:border-gold/50 hover:text-gold transition-colors"
          >
            {t('sorprendeme')}
          </button>
        </div>

        <p className="text-[11px] text-muted/70 mt-4">
          {t('atajoBuscar')} · {t('atajoCerrar')}
        </p>
      </div>
    </div>
  );
}

function ResultadosBusqueda({ libros, cargando, valoraciones, favoritos, estadoAnimoActivo }) {
  const { t } = useIdioma();
  const esIngles = t('tituloApp') === 'My Library';
  if (cargando) {
    return (
      <div className="flex justify-center items-center h-40">
        <div className="text-xl text-gold font-semibold animate-pulse flex items-center gap-3">
          <span className="w-6 h-6 rounded-full border-4 border-gold border-t-transparent animate-spin"></span>
          {t('explorando')}
        </div>
      </div>
    );
  }
  if (libros.length === 0) {
    return (
      <div className="text-center py-20 text-muted text-xl">
        {t('sinResultados')}
      </div>
    );
  }
  return (
    <div className="max-w-7xl mx-auto px-6">
      {estadoAnimoActivo && (
        <h2 className="text-center font-display text-2xl text-parchment mb-6">
          {estadoAnimoActivo.emoji} {estadoAnimoActivo[esIngles ? 'en' : 'es']}
        </h2>
      )}
      <div className="flex flex-wrap gap-6 justify-center pt-4" style={{ perspective: '1200px' }}>
        {libros.map((libro) => (
          <LibroCard
            key={libro.id}
            libro={libro}
            valoracion={valoraciones[libro.id] || 0}
            esFavorito={!!favoritos[libro.id]}
          />
        ))}
      </div>
    </div>
  );
}

// Tarjeta destacada del "Libro del día": una recomendación fija que se
// recalcula una vez por día (misma semilla = mismo libro durante 24hs),
// a diferencia de "Sorprendeme" que es al azar en cada click.
function LibroDelDia({ pick }) {
  const { t } = useIdioma();
  if (!pick) return null;
  const { libro, categoriaNombre } = pick;

  return (
    <div className="max-w-5xl mx-auto px-6 mb-12">
      <Link
        to={`/libro/${libro.id}`}
        className="flex flex-col sm:flex-row gap-5 items-center bg-surface border border-gold/25 rounded-3xl p-5 md:p-6 shadow-xl hover:border-gold/50 transition-colors"
      >
        <div className="shrink-0 w-24 sm:w-28 aspect-[2/3] rounded-lg overflow-hidden bg-surface-2 shadow-lg">
          {libro.portada ? (
            <img src={libro.portada} alt={libro.titulo} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-center text-[10px] text-muted p-2 font-display">
              {libro.titulo}
            </div>
          )}
        </div>
        <div className="text-center sm:text-left">
          <span className="text-xs font-semibold text-gold uppercase tracking-wider">📖 {t('libroDelDia')}</span>
          <h3 className="font-display text-xl md:text-2xl font-semibold text-parchment mt-1">{libro.titulo}</h3>
          <p className="text-muted text-sm mt-1">{libro.autores?.join(', ')}</p>
          <p className="text-muted/70 text-xs mt-1">{categoriaNombre}</p>
        </div>
      </Link>
    </div>
  );
}

function Home({
  valoraciones,
  favoritos,
  wishlistCompra,
}) {
  const { t } = useIdioma();
  const location = useLocation();
  const [busqueda, setBusqueda] = useState('');
  const [resultados, setResultados] = useState(null); // null = sin búsqueda activa
  const [cargandoBusqueda, setCargandoBusqueda] = useState(false);
  const inputBusquedaRef = useRef(null);
  const { historial, agregar: agregarAlHistorial, limpiar: limpiarHistorial } = useHistorialBusquedas();

  const [gondolas, setGondolas] = useState([]);
  const [cargandoGondolas, setCargandoGondolas] = useState(true);

  useEffect(() => {
    fetchTodasLasGondolas().then((g) => {
      setGondolas(g);
      setCargandoGondolas(false);
    });
  }, []);

  // Atajo "/": si venimos navegados desde otra ruta, enfocamos apenas
  // montamos; si ya estábamos en Home, escuchamos el evento global.
  useEffect(() => {
    if (location.state?.enfocarBusqueda) {
      inputBusquedaRef.current?.focus();
      window.history.replaceState({}, '');
    }
    const enfocar = () => inputBusquedaRef.current?.focus();
    window.addEventListener('libroteca:enfocar-busqueda', enfocar);
    return () => window.removeEventListener('libroteca:enfocar-busqueda', enfocar);
  }, [location.state]);

  const [estadoAnimoActivo, setEstadoAnimoActivo] = useState(null);
  const [escanerAbierto, setEscanerAbierto] = useState(false);
  const [vistaInfinita, setVistaInfinita] = useState(false);

  const ejecutarBusqueda = async (termino) => {
    if (!termino.trim()) return;
    setEstadoAnimoActivo(null);
    setBusqueda(termino);
    setCargandoBusqueda(true);
    setResultados([]);
    agregarAlHistorial(termino);
    const datos = await fetchLibros(termino);
    setResultados(datos);
    setCargandoBusqueda(false);
  };

  const buscarPorEstadoAnimo = async (estado) => {
    setBusqueda('');
    setEstadoAnimoActivo(estado);
    setCargandoBusqueda(true);
    setResultados([]);
    const datos = await fetchLibros(estado.query, 24);
    setResultados(datos);
    setCargandoBusqueda(false);
  };

  const manejarISBNDetectado = async (isbn) => {
    setEscanerAbierto(false);
    await ejecutarBusqueda(`isbn:${isbn}`);
  };

  const manejarBusqueda = async (e) => {
    e.preventDefault();
    await ejecutarBusqueda(busqueda);
  };

  const limpiarBusqueda = () => {
    setResultados(null);
    setBusqueda('');
    setEstadoAnimoActivo(null);
  };

  const sorprenderme = async () => {
    const categoriaAlAzar = CATEGORIAS[Math.floor(Math.random() * CATEGORIAS.length)];
    setCargandoBusqueda(true);
    setResultados([]);
    const datos = await fetchLibros(categoriaAlAzar.query, 20);
    if (datos.length > 0) {
      const libroAlAzar = datos[Math.floor(Math.random() * datos.length)];
      window.location.href = `/libro/${libroAlAzar.id}`;
    } else {
      setCargandoBusqueda(false);
    }
  };

  // "Libro del día": semilla basada en los días transcurridos desde la
  // época, así el resultado es el mismo para todos durante 24hs y distinto
  // al día siguiente, sin necesidad de guardar nada.
  const libroDelDiaPick = useMemo(() => {
    const conLibros = gondolas.filter((g) => g.libros?.length);
    if (!conLibros.length) return null;
    const semilla = Math.floor(Date.now() / 86400000);
    const categoria = conLibros[semilla % conLibros.length];
    const libro = categoria.libros[semilla % categoria.libros.length];
    return { libro, categoriaNombre: categoria.nombre };
  }, [gondolas]);

  // "Porque te gustó...": la góndola (categoría) con más libros valorados
  // 4-5 estrellas entre los que ya viste, para armar una recomendación con
  // datos que ya tenemos, sin pedidos extra a la API.
  const gondolaPorqueTeGusto = useMemo(() => {
    if (!gondolas.length) return null;
    let mejor = null;
    let mejorPuntaje = 0;
    for (const g of gondolas) {
      const puntaje = g.libros.reduce((acc, l) => acc + (valoraciones[l.id] >= 4 ? 1 : 0), 0);
      if (puntaje > mejorPuntaje) {
        mejorPuntaje = puntaje;
        mejor = g;
      }
    }
    return mejorPuntaje > 0 ? mejor : null;
  }, [gondolas, valoraciones]);

  return (
    <div className="min-h-screen bg-ink pb-16 font-sans text-parchment">
      <Cabecera
        busqueda={busqueda}
        setBusqueda={setBusqueda}
        manejarBusqueda={manejarBusqueda}
        sorprenderme={sorprenderme}
        hayResultados={resultados !== null}
        limpiarBusqueda={limpiarBusqueda}
        inputRef={inputBusquedaRef}
        historial={historial}
        onBuscarTermino={ejecutarBusqueda}
        onLimpiarHistorial={limpiarHistorial}
        onAbrirEscaner={() => setEscanerAbierto(true)}
        onBuscarPorEstadoAnimo={buscarPorEstadoAnimo}
        estadoAnimoActivo={estadoAnimoActivo}
      />

      {escanerAbierto && (
        <EscanerISBN onDetectado={manejarISBNDetectado} onCerrar={() => setEscanerAbierto(false)} />
      )}

      {resultados !== null ? (
        <ResultadosBusqueda
          libros={resultados}
          cargando={cargandoBusqueda}
          valoraciones={valoraciones}
          favoritos={favoritos}
          estadoAnimoActivo={estadoAnimoActivo}
        />
      ) : (
        <div className="pt-4">
          <div className="max-w-7xl mx-auto px-6 flex flex-wrap justify-center gap-3 mb-8">
            <Link
              to="/estanteria-color"
              className="text-sm px-4 py-2 rounded-full border border-white/10 bg-white/[0.04] text-parchment hover:border-gold/40 hover:text-gold transition-colors"
            >
              🎨 Estantería por color
            </Link>
            <Link
              to="/linea-de-tiempo"
              className="text-sm px-4 py-2 rounded-full border border-white/10 bg-white/[0.04] text-parchment hover:border-gold/40 hover:text-gold transition-colors"
            >
              🗓️ Línea de tiempo de lectura
            </Link>
            <Link
              to="/collage"
              className="text-sm px-4 py-2 rounded-full border border-white/10 bg-white/[0.04] text-parchment hover:border-gold/40 hover:text-gold transition-colors"
            >
              🖼️ Collage del año
            </Link>
            <Link
              to="/yo-del-pasado"
              className="text-sm px-4 py-2 rounded-full border border-white/10 bg-white/[0.04] text-parchment hover:border-gold/40 hover:text-gold transition-colors"
            >
              🕰️ Mi yo del pasado
            </Link>
            <button
              onClick={() => setVistaInfinita((v) => !v)}
              className={`text-sm px-4 py-2 rounded-full border transition-colors ${
                vistaInfinita
                  ? 'border-gold bg-gold/15 text-gold'
                  : 'border-white/10 bg-white/[0.04] text-parchment hover:border-gold/40 hover:text-gold'
              }`}
            >
              🌀 Biblioteca infinita
            </button>
          </div>

          {vistaInfinita ? (
            <BibliotecaInfinita gondolas={gondolas} valoraciones={valoraciones} favoritos={favoritos} />
          ) : (
            <>
              {favoritos && Object.keys(favoritos).length > 0 && (
                <Gondola
                  titulo={t('tusFavoritos')}
                  libros={Object.values(favoritos)}
                  valoraciones={valoraciones}
                  favoritos={favoritos}
                />
              )}

              {wishlistCompra && Object.keys(wishlistCompra).length > 0 && (
                <Gondola
                  titulo={t('quieroComprar')}
                  libros={Object.values(wishlistCompra)}
                  valoraciones={valoraciones}
                  favoritos={favoritos}
                />
              )}

              <LibroDelDia pick={libroDelDiaPick} />

              {gondolaPorqueTeGusto && (
                <Gondola
                  titulo={t('porqueTeGusto', gondolaPorqueTeGusto.nombre)}
                  libros={gondolaPorqueTeGusto.libros}
                  valoraciones={valoraciones}
                  favoritos={favoritos}
                />
              )}

              {cargandoGondolas ? (
                <div className="flex justify-center items-center h-40">
                  <div className="text-xl text-gold font-semibold animate-pulse flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full border-4 border-gold border-t-transparent animate-spin"></span>
                    {t('armandoGondolas')}
                  </div>
                </div>
              ) : (
                gondolas.map((g) => (
                  <Gondola
                    key={g.id}
                    titulo={g.nombre}
                    libros={g.libros}
                    valoraciones={valoraciones}
                    favoritos={favoritos}
                  />
                ))
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default function App() {
  useAtajosTeclado();

  const [valoraciones, setValoraciones] = useLocalStorage('biblioteca_valoraciones', {});
  const [favoritos, setFavoritos] = useLocalStorage('biblioteca_favoritos', {});
  const [estadosLectura, setEstadosLectura] = useLocalStorage('biblioteca_estados_lectura', {});
  const [progreso, setProgreso] = useLocalStorage('biblioteca_progreso', {});
  const [listas, setListas] = useLocalStorage('biblioteca_listas', {});

  // --- Funciones nuevas: etiquetas, notas privadas, citas, wishlist ------
  const [etiquetas, setEtiquetas] = useLocalStorage('biblioteca_etiquetas', {});
  const [notas, setNotas] = useLocalStorage('biblioteca_notas', {});
  const [citas, setCitas] = useLocalStorage('biblioteca_citas', {});
  const [wishlistCompra, setWishlistCompra] = useLocalStorage('biblioteca_wishlist_compra', {});
  const [ritmoLectura, setRitmoLectura] = useLocalStorage('biblioteca_ritmo_lectura', 20);

  // --- Gamificación (opcional) --------------------------------------------
  const [gamificacionActiva, setGamificacionActiva] = useLocalStorage('biblioteca_gamificacion_activa', false);
  const [rachaDias, setRachaDias] = useLocalStorage('biblioteca_racha_dias', []);
  const [objetivoAnual, setObjetivoAnual] = useLocalStorage('biblioteca_objetivo_anual', 12);
  const [fechasLeido, setFechasLeido] = useLocalStorage('biblioteca_fechas_leido', {});

  const registrarActividadLectura = useCallback(() => {
    setRachaDias((prev) => {
      const hoy = hoyISO();
      if (prev.includes(hoy)) return prev;
      return [...prev, hoy].slice(-400);
    });
  }, [setRachaDias]);

  const valorar = useCallback(
    (id, estrellas) => {
      setValoraciones((prev) => {
        const copia = { ...prev };
        if (estrellas === 0) delete copia[id];
        else copia[id] = estrellas;
        return copia;
      });
    },
    [setValoraciones]
  );

  const alternarFavorito = useCallback(
    (libro) => {
      setFavoritos((prev) => {
        const copia = { ...prev };
        if (copia[libro.id]) delete copia[libro.id];
        else copia[libro.id] = libro;
        return copia;
      });
    },
    [setFavoritos]
  );

  const alternarWishlistCompra = useCallback(
    (libro) => {
      setWishlistCompra((prev) => {
        const copia = { ...prev };
        if (copia[libro.id]) delete copia[libro.id];
        else copia[libro.id] = libro;
        return copia;
      });
    },
    [setWishlistCompra]
  );

  const cambiarEstadoLectura = useCallback(
    (id, estado) => {
      setEstadosLectura((prev) => {
        const copia = { ...prev };
        if (!estado) delete copia[id];
        else copia[id] = estado;
        return copia;
      });
      if (estado === 'leido') {
        setFechasLeido((prev) => (prev[id] ? prev : { ...prev, [id]: hoyISO() }));
        if (gamificacionActiva) registrarActividadLectura();
      }
    },
    [setEstadosLectura, setFechasLeido, gamificacionActiva, registrarActividadLectura]
  );

  // Página actual dentro de un libro (para la barra de progreso de lectura).
  const actualizarProgreso = useCallback(
    (id, pagina) => {
      setProgreso((prev) => {
        const copia = { ...prev };
        if (!pagina || pagina <= 0) delete copia[id];
        else copia[id] = pagina;
        return copia;
      });
      if (gamificacionActiva) registrarActividadLectura();
    },
    [setProgreso, gamificacionActiva, registrarActividadLectura]
  );

  // Listas propias del lector (más allá de favoritos): "Para el verano",
  // "Para regalar", etc. Cada lista guarda sus libros igual que favoritos.
  const crearLista = useCallback(
    (nombre) => {
      const nombreLimpio = nombre.trim();
      if (!nombreLimpio) return;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setListas((prev) => ({ ...prev, [id]: { id, nombre: nombreLimpio, libros: {} } }));
    },
    [setListas]
  );

  const renombrarLista = useCallback(
    (id, nombre) => {
      const nombreLimpio = nombre.trim();
      if (!nombreLimpio) return;
      setListas((prev) => (prev[id] ? { ...prev, [id]: { ...prev[id], nombre: nombreLimpio } } : prev));
    },
    [setListas]
  );

  const eliminarLista = useCallback(
    (id) => {
      setListas((prev) => {
        const copia = { ...prev };
        delete copia[id];
        return copia;
      });
    },
    [setListas]
  );

  // Crea una lista y le agrega un libro en el mismo paso (usado desde la
  // ficha del libro, cuando el lector quiere una lista nueva al toque).
  const crearListaYAgregar = useCallback(
    (nombre, libro) => {
      const nombreLimpio = nombre.trim();
      if (!nombreLimpio) return;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setListas((prev) => ({
        ...prev,
        [id]: { id, nombre: nombreLimpio, libros: libro ? { [libro.id]: libro } : {} },
      }));
    },
    [setListas]
  );

  const alternarLibroEnLista = useCallback(
    (listaId, libro) => {
      setListas((prev) => {
        const lista = prev[listaId];
        if (!lista) return prev;
        const libros = { ...lista.libros };
        if (libros[libro.id]) delete libros[libro.id];
        else libros[libro.id] = libro;
        return { ...prev, [listaId]: { ...lista, libros } };
      });
    },
    [setListas]
  );

  // --- Etiquetas libres ----------------------------------------------------
  const agregarEtiqueta = useCallback(
    (id, etiqueta) => {
      const limpia = etiqueta.trim().toLowerCase();
      if (!limpia) return;
      setEtiquetas((prev) => {
        const actuales = prev[id] || [];
        if (actuales.includes(limpia)) return prev;
        return { ...prev, [id]: [...actuales, limpia] };
      });
    },
    [setEtiquetas]
  );

  const quitarEtiqueta = useCallback(
    (id, etiqueta) => {
      setEtiquetas((prev) => {
        const actuales = prev[id] || [];
        const restantes = actuales.filter((e) => e !== etiqueta);
        const copia = { ...prev };
        if (restantes.length) copia[id] = restantes;
        else delete copia[id];
        return copia;
      });
    },
    [setEtiquetas]
  );

  // --- Notas privadas --------------------------------------------------------
  const actualizarNota = useCallback(
    (id, texto) => {
      setNotas((prev) => {
        const copia = { ...prev };
        if (!texto.trim()) delete copia[id];
        else copia[id] = texto;
        return copia;
      });
    },
    [setNotas]
  );

  // --- Citas / subrayados ------------------------------------------------
  const agregarCita = useCallback(
    (id, texto) => {
      const limpio = texto.trim();
      if (!limpio) return;
      setCitas((prev) => {
        const actuales = prev[id] || [];
        return { ...prev, [id]: [...actuales, { texto: limpio, fecha: hoyISO() }] };
      });
    },
    [setCitas]
  );

  const quitarCita = useCallback(
    (id, indice) => {
      setCitas((prev) => {
        const actuales = prev[id] || [];
        const restantes = actuales.filter((_, i) => i !== indice);
        const copia = { ...prev };
        if (restantes.length) copia[id] = restantes;
        else delete copia[id];
        return copia;
      });
    },
    [setCitas]
  );

  return (
    <>
      <div className="fondo-dinamico" aria-hidden="true" />
      <BarraNav />
      <Routes>
        <Route
          path="/"
          element={<Home valoraciones={valoraciones} favoritos={favoritos} wishlistCompra={wishlistCompra} />}
        />
        <Route
          path="/libro/:id"
          element={
            <DetalleLibro
              valoraciones={valoraciones}
              onValorar={valorar}
              favoritos={favoritos}
              onAlternarFavorito={alternarFavorito}
              estadosLectura={estadosLectura}
              onCambiarEstadoLectura={cambiarEstadoLectura}
              progreso={progreso}
              onActualizarProgreso={actualizarProgreso}
              listas={listas}
              onCrearListaYAgregar={crearListaYAgregar}
              onAlternarLibroEnLista={alternarLibroEnLista}
              etiquetas={etiquetas}
              onAgregarEtiqueta={agregarEtiqueta}
              onQuitarEtiqueta={quitarEtiqueta}
              notas={notas}
              onActualizarNota={actualizarNota}
              citas={citas}
              onAgregarCita={agregarCita}
              onQuitarCita={quitarCita}
              wishlistCompra={wishlistCompra}
              onAlternarWishlistCompra={alternarWishlistCompra}
              ritmoLectura={ritmoLectura}
              onCambiarRitmoLectura={setRitmoLectura}
            />
          }
        />
        <Route
          path="/perfil"
          element={
            <Perfil
              favoritos={favoritos}
              estadosLectura={estadosLectura}
              fechasLeido={fechasLeido}
              gamificacionActiva={gamificacionActiva}
              rachaDias={rachaDias}
              objetivoAnual={objetivoAnual}
            />
          }
        />
        <Route
          path="/configuracion"
          element={
            <Configuracion
              gamificacionActiva={gamificacionActiva}
              onCambiarGamificacionActiva={setGamificacionActiva}
              objetivoAnual={objetivoAnual}
              onCambiarObjetivoAnual={setObjetivoAnual}
              ritmoLectura={ritmoLectura}
              onCambiarRitmoLectura={setRitmoLectura}
            />
          }
        />
        <Route
          path="/listas"
          element={
            <Listas listas={listas} onCrearLista={crearLista} onEliminarLista={eliminarLista} />
          }
        />
        <Route
          path="/listas/:id"
          element={
            <ListaDetalle
              listas={listas}
              onRenombrarLista={renombrarLista}
              onEliminarLista={eliminarLista}
              onAlternarLibroEnLista={alternarLibroEnLista}
              valoraciones={valoraciones}
              favoritos={favoritos}
            />
          }
        />
        <Route
          path="/estanteria-color"
          element={<EstanteriaColor favoritos={favoritos} wishlistCompra={wishlistCompra} listas={listas} />}
        />
        <Route
          path="/linea-de-tiempo"
          element={
            <LineaDeTiempo
              estadosLectura={estadosLectura}
              fechasLeido={fechasLeido}
              favoritos={favoritos}
              wishlistCompra={wishlistCompra}
              listas={listas}
            />
          }
        />
        <Route
          path="/collage"
          element={
            <Collage
              estadosLectura={estadosLectura}
              fechasLeido={fechasLeido}
              favoritos={favoritos}
              wishlistCompra={wishlistCompra}
              listas={listas}
            />
          }
        />
        <Route path="/yo-del-pasado" element={<YoDelPasado />} />
        <Route path="/compartido" element={<Compartido />} />
        
        <Route path="/login" element={<Auth />} />

        <Route path="/registro" element={<Auth />} />
      </Routes>
      <SonidoAmbiente />
    </>
  );
}
