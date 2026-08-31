import { useEffect, useRef, useState } from 'react';

// Sonido ambiente 100% sintetizado con la Web Audio API: no hay archivos
// de audio de por medio (evita temas de licencias y de peso de la app).
// "Lluvia" es ruido blanco filtrado; "Café" es ruido más grave con un
// tremolo lento que imita el murmullo de fondo de un bar. Ninguno de los
// dos es una grabación real, son aproximaciones simples.
const OPCIONES = [
  { id: 'apagado', etiqueta: 'Sin sonido', icono: '🔇' },
  { id: 'lluvia', etiqueta: 'Lluvia', icono: '🌧️' },
  { id: 'cafe', etiqueta: 'Café', icono: '☕' },
];

function crearBufferDeRuido(ctx, segundos = 4) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * segundos, ctx.sampleRate);
  const datos = buffer.getChannelData(0);
  for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;
  return buffer;
}

export default function SonidoAmbiente() {
  const [activo, setActivo] = useState('apagado');
  const [abierto, setAbierto] = useState(false);
  const ctxRef = useRef(null);
  const nodosRef = useRef([]);

  const detener = () => {
    nodosRef.current.forEach((n) => {
      try {
        n.stop?.();
        n.disconnect?.();
      } catch {
        // ya puede estar detenido
      }
    });
    nodosRef.current = [];
  };

  const iniciarLluvia = (ctx) => {
    const fuente = ctx.createBufferSource();
    fuente.buffer = crearBufferDeRuido(ctx);
    fuente.loop = true;

    const pasaBajos = ctx.createBiquadFilter();
    pasaBajos.type = 'lowpass';
    pasaBajos.frequency.value = 3500;

    const pasaAltos = ctx.createBiquadFilter();
    pasaAltos.type = 'highpass';
    pasaAltos.frequency.value = 500;

    const ganancia = ctx.createGain();
    ganancia.gain.value = 0.12;

    fuente.connect(pasaAltos).connect(pasaBajos).connect(ganancia).connect(ctx.destination);
    fuente.start();
    nodosRef.current = [fuente, pasaAltos, pasaBajos, ganancia];
  };

  const iniciarCafe = (ctx) => {
    const fuente = ctx.createBufferSource();
    fuente.buffer = crearBufferDeRuido(ctx);
    fuente.loop = true;

    const pasaBanda = ctx.createBiquadFilter();
    pasaBanda.type = 'bandpass';
    pasaBanda.frequency.value = 500;
    pasaBanda.Q.value = 0.6;

    const ganancia = ctx.createGain();
    ganancia.gain.value = 0.05;

    // Tremolo lento: un oscilador de muy baja frecuencia modula el volumen,
    // simulando el vaivén de voces y ruido de fondo de un café.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.15;
    const lfoGanancia = ctx.createGain();
    lfoGanancia.gain.value = 0.02;
    lfo.connect(lfoGanancia).connect(ganancia.gain);
    lfo.start();

    fuente.connect(pasaBanda).connect(ganancia).connect(ctx.destination);
    fuente.start();
    nodosRef.current = [fuente, pasaBanda, ganancia, lfo, lfoGanancia];
  };

  const elegir = (id) => {
    detener();
    setActivo(id);
    setAbierto(false);
    if (id === 'apagado') return;

    if (!ctxRef.current) {
      ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    if (id === 'lluvia') iniciarLluvia(ctx);
    if (id === 'cafe') iniciarCafe(ctx);
  };

  useEffect(() => () => detener(), []);

  const opcionActiva = OPCIONES.find((o) => o.id === activo);

  return (
    <div className="fixed bottom-5 left-5 z-40">
      {abierto && (
        <div className="mb-2 bg-surface border border-white/10 rounded-2xl shadow-2xl p-2 flex flex-col gap-1 min-w-[150px]">
          {OPCIONES.map((op) => (
            <button
              key={op.id}
              onClick={() => elegir(op.id)}
              className={`text-left text-sm px-3 py-2 rounded-xl transition-colors flex items-center gap-2 ${
                activo === op.id ? 'bg-gold/15 text-gold' : 'text-parchment hover:bg-white/5'
              }`}
            >
              <span>{op.icono}</span> {op.etiqueta}
            </button>
          ))}
        </div>
      )}
      <button
        onClick={() => setAbierto((v) => !v)}
        className="w-11 h-11 rounded-full bg-surface border border-white/10 shadow-lg flex items-center justify-center text-lg hover:border-gold/50 transition-colors"
        aria-label="Sonido ambiente"
        title="Sonido ambiente"
      >
        {opcionActiva.icono}
      </button>
    </div>
  );
}
