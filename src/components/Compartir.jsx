import { useEffect, useMemo } from 'react';

// Como esta app no tiene backend, "compartir" codifica los datos mínimos
// (título, autor, portada) directamente en la URL: quien la abre ve una
// foto de tu lista/perfil en ese momento, sin necesitar cuenta ni servidor.
// El QR lo genera un servicio público gratuito (api.qrserver.com, sin
// API key) a partir de esa misma URL.
export function codificarCompartible(tipo, datos) {
  const payload = JSON.stringify({ tipo, datos });
  return btoa(unescape(encodeURIComponent(payload)));
}

export function decodificarCompartible(codigo) {
  try {
    const payload = decodeURIComponent(escape(atob(codigo)));
    return JSON.parse(payload);
  } catch {
    return null;
  }
}

export default function Compartir({ tipo, datos, onCerrar }) {
  useEffect(() => {
    const cerrar = () => onCerrar?.();
    window.addEventListener('libroteca:escape', cerrar);
    return () => window.removeEventListener('libroteca:escape', cerrar);
  }, [onCerrar]);

  const url = useMemo(() => {
    const codigo = codificarCompartible(tipo, datos);
    return `${window.location.origin}/compartido?d=${codigo}`;
  }, [tipo, datos]);

  const urlQR = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(url)}`;

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // si el navegador bloquea el portapapeles, el usuario puede seleccionar el texto a mano
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-6" onClick={onCerrar}>
      <div
        className="bg-surface border border-white/10 rounded-3xl shadow-2xl p-6 md:p-8 max-w-sm w-full text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-display font-semibold text-parchment mb-1">Compartir</h3>
        <p className="text-muted text-xs mb-5">Útil para un club de lectura: quien abra el link o escanee el QR ve esto tal cual está ahora.</p>

        <img src={urlQR} alt="Código QR para compartir" className="mx-auto rounded-xl mb-5 bg-white p-2" width={180} height={180} />

        <div className="flex gap-2">
          <input
            readOnly
            value={url}
            onFocus={(e) => e.target.select()}
            className="flex-1 min-w-0 text-xs bg-ink-soft border border-white/10 rounded-lg px-3 py-2 text-muted"
          />
          <button
            onClick={copiar}
            className="px-4 py-2 bg-gold text-[#0d0b08] text-sm font-semibold rounded-lg hover:bg-gold-soft shrink-0"
          >
            Copiar
          </button>
        </div>

        <button onClick={onCerrar} className="mt-5 text-muted hover:text-gold text-sm">
          Cerrar
        </button>
      </div>
    </div>
  );
}
