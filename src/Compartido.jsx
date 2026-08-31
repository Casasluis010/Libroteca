import { Link, useSearchParams } from 'react-router-dom';
import { decodificarCompartible } from './components/Compartir';

export default function Compartido() {
  const [params] = useSearchParams();
  const codigo = params.get('d');
  const contenido = codigo ? decodificarCompartible(codigo) : null;

  if (!contenido) {
    return (
      <div className="min-h-screen bg-ink flex flex-col justify-center items-center p-6 text-parchment text-center">
        <p className="text-xl mb-6">Este link no es válido o está incompleto.</p>
        <Link to="/" className="px-6 py-2.5 bg-gold text-[#0d0b08] font-semibold rounded-xl">
          Ir a la biblioteca
        </Link>
      </div>
    );
  }

  const { tipo, datos } = contenido;

  return (
    <div className="min-h-screen bg-ink pb-16 font-sans text-parchment">
      <div className="max-w-4xl mx-auto px-6 pt-10">
        <Link to="/" className="inline-flex items-center gap-2 mb-8 text-muted hover:text-gold transition-colors text-sm font-medium">
          ← Ir a mi propia biblioteca
        </Link>

        <p className="text-xs text-gold uppercase tracking-wider font-semibold mb-2">
          {tipo === 'perfil' ? 'Perfil compartido' : 'Lista compartida'}
        </p>

        {tipo === 'perfil' ? (
          <div className="flex items-center gap-5 mb-10">
            {datos.foto ? (
              <img src={datos.foto} alt={datos.nombre} className="w-20 h-20 rounded-full object-cover border-2 border-gold/40" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-surface-2 flex items-center justify-center text-2xl">👤</div>
            )}
            <div>
              <h1 className="text-2xl font-display font-semibold">{datos.nombre}</h1>
              <p className="text-muted text-sm max-w-md">{datos.descripcion}</p>
            </div>
          </div>
        ) : (
          <h1 className="text-2xl md:text-3xl font-display font-semibold mb-8">{datos.nombre}</h1>
        )}

        {tipo !== 'perfil' && (
          (datos.libros || []).length === 0 ? (
            <p className="text-muted">Esta lista no tiene libros.</p>
          ) : (
            <div className="flex flex-wrap gap-6 justify-center">
              {(datos.libros || []).map((libro) => (
                <Link key={libro.id} to={`/libro/${libro.id}`} className="w-32 md:w-36 group">
                  <div className="aspect-[2/3] rounded-md overflow-hidden bg-surface-2 shadow-md group-hover:-translate-y-1 group-hover:shadow-xl transition-all mb-2">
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
          )
        )}
      </div>
    </div>
  );
}
