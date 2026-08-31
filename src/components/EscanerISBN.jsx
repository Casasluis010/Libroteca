import { useEffect, useRef, useState } from 'react';
import { useIdioma } from '../context/IdiomaContext';

// Escanea el código de barras (ISBN, formato EAN-13) con la cámara.
// Reutiliza el mismo getUserMedia que VisorAR.jsx. Para decodificar el
// código usamos la BarcodeDetector API nativa del navegador (Chrome/Edge/
// Android ya la traen incorporada, cero librerías nuevas que instalar).
// Donde no exista (Safari/Firefox de escritorio, por ejemplo) mostramos
// siempre, de entrada, un campo para tipear el ISBN a mano: nadie se queda
// sin poder usar la función.
export default function EscanerISBN({ onDetectado, onCerrar }) {
  const { t } = useIdioma();
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);

  const [estadoCamara, setEstadoCamara] = useState('pidiendo'); // pidiendo | activa | denegada | sin-soporte
  const [isbnManual, setIsbnManual] = useState('');

  const soportaDeteccion = typeof window !== 'undefined' && 'BarcodeDetector' in window;

  useEffect(() => {
    const cerrar = () => onCerrar?.();
    window.addEventListener('libroteca:escape', cerrar);
    return () => window.removeEventListener('libroteca:escape', cerrar);
  }, [onCerrar]);

  useEffect(() => {
    let cancelado = false;

    async function pedirCamara() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });
        if (cancelado) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        setEstadoCamara('activa');
      } catch {
        if (!cancelado) setEstadoCamara('denegada');
      }
    }
    pedirCamara();

    return () => {
      cancelado = true;
      cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Bucle de detección: sólo corre si el navegador soporta BarcodeDetector
  // y la cámara ya está activa.
  useEffect(() => {
    if (estadoCamara !== 'activa' || !soportaDeteccion) return undefined;

    const detector = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8'] });
    let detenido = false;

    const detectar = async () => {
      if (detenido || !videoRef.current || videoRef.current.readyState < 2) {
        rafRef.current = requestAnimationFrame(detectar);
        return;
      }
      try {
        const codigos = await detector.detect(videoRef.current);
        const encontrado = codigos.find((c) => /^\d{8,13}$/.test(c.rawValue));
        if (encontrado) {
          detenido = true;
          onDetectado(encontrado.rawValue);
          return;
        }
      } catch {
        // el frame puede fallar puntualmente (video todavía no listo); seguimos
      }
      rafRef.current = requestAnimationFrame(detectar);
    };

    rafRef.current = requestAnimationFrame(detectar);
    return () => {
      detenido = true;
      cancelAnimationFrame(rafRef.current);
    };
  }, [estadoCamara, soportaDeteccion, onDetectado]);

  const manejarEnvioManual = (e) => {
    e.preventDefault();
    const limpio = isbnManual.replace(/[^0-9Xx]/g, '');
    if (limpio) onDetectado(limpio);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black overflow-hidden select-none">
      {estadoCamara === 'activa' ? (
        <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover" />
      ) : (
        <div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at 50% 40%, #251f17, #0d0b08 75%)' }}
        />
      )}

      {estadoCamara === 'activa' && soportaDeteccion && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[80%] max-w-sm h-28 border-2 border-gold/80 rounded-2xl shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]" />
        </div>
      )}

      <div className="absolute top-0 inset-x-0 p-4 flex items-start justify-between">
        <button
          onClick={onCerrar}
          className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm text-white flex items-center justify-center text-xl"
          aria-label="Cerrar escáner"
        >
          ✕
        </button>
      </div>

      <div className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-black/80 to-transparent">
        {estadoCamara === 'activa' && soportaDeteccion && (
          <p className="text-center text-parchment/80 text-sm mb-4">
            Apuntá al código de barras del libro (contratapa)
          </p>
        )}
        {estadoCamara === 'denegada' && (
          <p className="text-center text-parchment/80 text-sm mb-4">
            Sin acceso a la cámara. Escribí el ISBN a mano:
          </p>
        )}
        {!soportaDeteccion && estadoCamara === 'activa' && (
          <p className="text-center text-parchment/80 text-sm mb-4">
            Tu navegador no puede leer códigos de barras automáticamente. Escribí el ISBN a mano:
          </p>
        )}

        {(estadoCamara === 'denegada' || !soportaDeteccion) && (
          <form onSubmit={manejarEnvioManual} className="flex gap-2 max-w-sm mx-auto">
            <input
              type="text"
              inputMode="numeric"
              autoFocus
              value={isbnManual}
              onChange={(e) => setIsbnManual(e.target.value)}
              placeholder="Ej. 9780141439518"
              className="flex-1 min-w-0 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-parchment
                         placeholder:text-muted focus:outline-none focus:border-gold/60"
            />
            <button
              type="submit"
              className="px-5 py-3 bg-gold text-[#0d0b08] font-semibold rounded-xl hover:bg-gold-soft shrink-0"
            >
              {t('buscar')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
