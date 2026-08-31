import { useEffect, useRef, useState } from 'react';

// Visor "en tu espacio": abre la cámara del dispositivo como fondo y
// superpone una maqueta 3D real del libro (una caja con tapa, lomo y
// canto de páginas, no una foto plana) que se puede girar arrastrando
// el dedo/mouse o, en celulares, inclinando el teléfono.
//
// Aclaración honesta: esto NO es AR con anclaje al mundo real (no hay
// detección de superficies como ARKit/ARCore). Es una cámara de fondo +
// un modelo 3D en capa superior, que da una idea de tamaño y portada,
// pero el libro no "se queda pegado" a una mesa si movés el teléfono.

const ANCHO = 200;
const ALTO = 300;
const PROFUNDIDAD = 34;

export default function VisorAR({ libro, onCerrar }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const contenedorRef = useRef(null);

  const [estadoCamara, setEstadoCamara] = useState('pidiendo'); // pidiendo | activa | denegada
  const [modoSensores, setModoSensores] = useState(false);
  const [permisoSensoresNegado, setPermisoSensoresNegado] = useState(false);

  const rotacion = useRef({ rx: -8, ry: 20 });
  const [, forzarRender] = useState(0);
  const escala = useRef(1);
  const arrastrando = useRef(false);
  const ultimoPuntero = useRef({ x: 0, y: 0 });
  const idleRaf = useRef(null);

  // --- Cámara ------------------------------------------------------------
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
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // --- Rotación idle sutil hasta que el usuario interactúa ---------------
  useEffect(() => {
    let interactuo = false;
    const animar = () => {
      if (!interactuo && !modoSensores) {
        rotacion.current.ry += 0.15;
        forzarRender((n) => n + 1);
      }
      idleRaf.current = requestAnimationFrame(animar);
    };
    idleRaf.current = requestAnimationFrame(animar);
    const detener = () => {
      interactuo = true;
    };
    const el = contenedorRef.current;
    el?.addEventListener('pointerdown', detener);
    return () => {
      cancelAnimationFrame(idleRaf.current);
      el?.removeEventListener('pointerdown', detener);
    };
  }, [modoSensores]);

  // --- Arrastre para rotar -------------------------------------------------
  const alBajarPuntero = (e) => {
    if (modoSensores) return;
    arrastrando.current = true;
    ultimoPuntero.current = { x: e.clientX, y: e.clientY };
  };
  const alMoverPuntero = (e) => {
    if (!arrastrando.current || modoSensores) return;
    const dx = e.clientX - ultimoPuntero.current.x;
    const dy = e.clientY - ultimoPuntero.current.y;
    ultimoPuntero.current = { x: e.clientX, y: e.clientY };
    rotacion.current.ry += dx * 0.4;
    rotacion.current.rx = Math.max(-60, Math.min(60, rotacion.current.rx - dy * 0.4));
    forzarRender((n) => n + 1);
  };
  const alSoltarPuntero = () => {
    arrastrando.current = false;
  };
  const alRuedaMouse = (e) => {
    e.preventDefault();
    escala.current = Math.max(0.6, Math.min(1.8, escala.current - e.deltaY * 0.001));
    forzarRender((n) => n + 1);
  };

  // --- Sensores de movimiento (opcional, celulares) -----------------------
  const activarSensores = async () => {
    const necesitaPermiso = typeof DeviceOrientationEvent?.requestPermission === 'function';
    if (necesitaPermiso) {
      try {
        const resultado = await DeviceOrientationEvent.requestPermission();
        if (resultado !== 'granted') {
          setPermisoSensoresNegado(true);
          return;
        }
      } catch {
        setPermisoSensoresNegado(true);
        return;
      }
    }
    setModoSensores(true);
  };

  useEffect(() => {
    if (!modoSensores) return;
    const manejar = (e) => {
      const beta = e.beta ?? 45; // inclinación adelante/atrás
      const gamma = e.gamma ?? 0; // inclinación izquierda/derecha
      rotacion.current.rx = Math.max(-60, Math.min(60, (beta - 45) * -1));
      rotacion.current.ry = Math.max(-90, Math.min(90, gamma));
      forzarRender((n) => n + 1);
    };
    window.addEventListener('deviceorientation', manejar);
    return () => window.removeEventListener('deviceorientation', manejar);
  }, [modoSensores]);

  const { rx, ry } = rotacion.current;

  return (
    <div className="fixed inset-0 z-50 bg-black overflow-hidden select-none touch-none">
      {estadoCamara === 'activa' && (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}
      {estadoCamara !== 'activa' && (
        <div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at 50% 40%, #251f17, #0d0b08 75%)' }}
        />
      )}

      {/* Escenario 3D */}
      <div
        ref={contenedorRef}
        className="absolute inset-0 flex items-center justify-center cursor-grab active:cursor-grabbing"
        style={{ perspective: '1000px' }}
        onPointerDown={alBajarPuntero}
        onPointerMove={alMoverPuntero}
        onPointerUp={alSoltarPuntero}
        onPointerLeave={alSoltarPuntero}
        onWheel={alRuedaMouse}
      >
        <div
          style={{
            width: ANCHO,
            height: ALTO,
            transformStyle: 'preserve-3d',
            transform: `rotateX(${rx}deg) rotateY(${ry}deg) scale(${escala.current})`,
            filter: 'drop-shadow(0 30px 40px rgba(0,0,0,0.55))',
          }}
        >
          {/* Tapa frontal */}
          <div
            className="absolute inset-0 rounded-sm overflow-hidden bg-surface-2"
            style={{ transform: `translateZ(${PROFUNDIDAD / 2}px)`, backfaceVisibility: 'hidden' }}
          >
            {libro.portada ? (
              <img src={libro.portada} alt={libro.titulo} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-center text-xs p-3 text-parchment font-display bg-surface-2">
                {libro.titulo}
              </div>
            )}
          </div>

          {/* Contratapa */}
          <div
            className="absolute inset-0 rounded-sm bg-[#1b1712] border border-black/40"
            style={{ transform: `translateZ(${-PROFUNDIDAD / 2}px) rotateY(180deg)` }}
          />

          {/* Lomo */}
          <div
            className="absolute top-0 left-0 flex items-center justify-center"
            style={{
              width: PROFUNDIDAD,
              height: ALTO,
              background: 'linear-gradient(90deg, #3d3527, #2a2418)',
              transform: `rotateY(-90deg) translateZ(${ANCHO / 2}px) translateX(${-PROFUNDIDAD / 2}px)`,
              transformOrigin: 'left center',
            }}
          >
            <span
              className="text-[9px] text-gold-soft/80 font-display whitespace-nowrap"
              style={{ transform: 'rotate(90deg)' }}
            >
              {libro.titulo?.slice(0, 24)}
            </span>
          </div>

          {/* Canto de páginas */}
          <div
            className="absolute top-0 right-0"
            style={{
              width: PROFUNDIDAD,
              height: ALTO,
              background: 'repeating-linear-gradient(180deg, #ece4cf, #ece4cf 2px, #d9cfb4 3px)',
              transform: `rotateY(90deg) translateZ(${ANCHO / 2}px) translateX(${-PROFUNDIDAD / 2}px)`,
              transformOrigin: 'right center',
            }}
          />

          {/* Canto superior */}
          <div
            className="absolute top-0 left-0"
            style={{
              width: ANCHO,
              height: PROFUNDIDAD,
              background: '#e2d7ba',
              transform: `rotateX(90deg) translateZ(${ALTO / 2}px) translateY(${-PROFUNDIDAD / 2}px)`,
              transformOrigin: 'center top',
            }}
          />

          {/* Canto inferior */}
          <div
            className="absolute bottom-0 left-0"
            style={{
              width: ANCHO,
              height: PROFUNDIDAD,
              background: '#c9bc98',
              transform: `rotateX(-90deg) translateZ(${ALTO / 2}px) translateY(${-PROFUNDIDAD / 2}px)`,
              transformOrigin: 'center bottom',
            }}
          />
        </div>
      </div>

      {/* Controles */}
      <div className="absolute top-0 inset-x-0 p-4 flex items-start justify-between gap-3">
        <button
          onClick={onCerrar}
          className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm text-white flex items-center justify-center text-xl"
          aria-label="Cerrar visor 3D"
        >
          ✕
        </button>

        <div className="flex flex-col items-end gap-2">
          {estadoCamara === 'denegada' && (
            <span className="text-[11px] text-parchment/80 bg-black/50 backdrop-blur-sm rounded-lg px-3 py-1.5 max-w-[220px] text-right">
              Sin acceso a la cámara: mostrando el libro sobre fondo oscuro.
            </span>
          )}
          {!modoSensores && (
            <button
              onClick={activarSensores}
              className="text-xs bg-black/50 backdrop-blur-sm text-parchment px-3 py-1.5 rounded-full hover:text-gold"
            >
              📱 Usar sensores de movimiento
            </button>
          )}
          {permisoSensoresNegado && (
            <span className="text-[11px] text-parchment/80 bg-black/50 backdrop-blur-sm rounded-lg px-3 py-1.5 max-w-[220px] text-right">
              No se pudo activar el sensor de movimiento en este dispositivo.
            </span>
          )}
        </div>
      </div>

      <div className="absolute bottom-6 inset-x-0 text-center">
        <p className="text-parchment/70 text-xs bg-black/40 inline-block backdrop-blur-sm px-4 py-2 rounded-full">
          {modoSensores ? 'Mové el teléfono para girar el libro' : 'Arrastrá para girar · rueda/pellizco para acercar'}
        </p>
      </div>
    </div>
  );
}
