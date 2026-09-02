import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useIdioma } from './context/IdiomaContext';

const estilosInput =
  'w-full py-3 px-4 rounded-xl border border-white/15 bg-ink-soft text-parchment placeholder:text-muted/70 ' +
  'focus:outline-none focus:border-gold/60 transition-colors';
const estilosLabel = 'block text-sm text-muted mb-1.5 font-medium';
const estilosBotonPrimario =
  'w-full py-3 px-4 bg-gold text-[#0d0b08] font-semibold rounded-xl shadow-md hover:bg-gold-soft ' +
  'transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed';

export default function Auth() {
  const { t } = useIdioma();
  const { registrar, iniciarSesion } = useAuth();
  const location = useLocation();
  const modo = location.pathname === '/registro' ? 'registro' : 'login';

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  const enviar = async (e) => {
    e.preventDefault();
    setError(null);
    setCargando(true);
    try {
      if (modo === 'registro') {
        await registrar(nombre, email, password);
      } else {
        await iniciarSesion(email, password);
      }
      window.location.hash = '';
      window.history.pushState({}, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
    } catch (err) {
      setError(err.message || 'Ocurrió un error.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink flex items-center justify-center px-6 py-12 font-sans text-parchment">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 mb-8 text-muted hover:text-gold transition-colors text-sm font-medium"
        >
          ← {t('volverGondolas')}
        </Link>

        <div className="bg-surface rounded-3xl border border-white/10 shadow-2xl p-8 md:p-10">
          <div className="text-center mb-8">
            <div className="text-5xl mb-3">📚</div>
            <h1 className="text-2xl font-display font-semibold text-gold">
              {modo === 'registro' ? 'Crear cuenta' : 'Iniciar sesión'}
            </h1>
            <p className="text-muted text-sm mt-1">
              {modo === 'registro'
                ? 'Registrate para tener tu perfil en este navegador.'
                : 'Entrá a tu cuenta para acceder a tu perfil.'}
            </p>
          </div>

          {/* Aviso: cuentas locales, sin backend. */}
          <div className="mb-6 text-xs text-muted/80 bg-ink-soft/60 border border-white/10 rounded-xl p-3 leading-relaxed">
            ⚠️ Esta es una cuenta <strong>local</strong> en este navegador.
            Se guarda en tu dispositivo y no se sincroniza con otros
            dispositivos ni navegadores. En una app real con backend,
            tus datos irían a un servidor.
          </div>

          <form onSubmit={enviar} className="flex flex-col gap-4">
            {modo === 'registro' && (
              <div>
                <label className={estilosLabel}>Nombre</label>
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Tu nombre"
                  className={estilosInput}
                  autoComplete="name"
                  required
                />
              </div>
            )}

            <div>
              <label className={estilosLabel}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tucorreo@ejemplo.com"
                className={estilosInput}
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label className={estilosLabel}>Contraseña</label>
              <div className="relative">
                <input
                  type={mostrarPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={modo === 'registro' ? 'Mínimo 6 caracteres' : 'Tu contraseña'}
                  className={estilosInput + ' pr-12'}
                  autoComplete={modo === 'registro' ? 'new-password' : 'current-password'}
                  required
                />
                <button
                  type="button"
                  onClick={() => setMostrarPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted hover:text-gold transition-colors"
                >
                  {mostrarPassword ? 'Ocultar' : 'Ver'}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5">
                {error}
              </div>
            )}

            <button type="submit" disabled={cargando} className={estilosBotonPrimario}>
              {cargando
                ? 'Procesando...'
                : modo === 'registro'
                  ? 'Crear cuenta'
                  : 'Iniciar sesión'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-muted">
            {modo === 'registro' ? (
              <>
                ¿Ya tenés cuenta?{' '}
                <Link to="/login" className="text-gold hover:underline font-medium">
                  Iniciar sesión
                </Link>
              </>
            ) : (
              <>
                ¿No tenés cuenta?{' '}
                <Link to="/registro" className="text-gold hover:underline font-medium">
                  Registrate
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}