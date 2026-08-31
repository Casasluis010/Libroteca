// api.js
// Capa de acceso a datos: usamos la API pública de Open Library (proyecto del
// Internet Archive) para tener libros de TODO el mundo: ciencia ficción,
// manga, literatura sudamericana, terror, infantil, etc.
//
// Por qué Open Library y no Google Books:
// Google Books comparte una cuota muy chica entre TODOS los que la usan sin
// API key, así que era muy fácil chocar con el error 429. Open Library es
// completamente abierta (sin key, sin login) y pensada justo para este tipo
// de uso, así que no tenemos ese problema.
// Documentación: https://openlibrary.org/developers/api

const SEARCH_URL = 'https://openlibrary.org/search.json';
const WORKS_URL = 'https://openlibrary.org/works';
const COVERS_URL = 'https://covers.openlibrary.org/b';

// Categorías que arman cada "góndola" de la biblioteca.
// Usamos el filtro subject: dentro de la búsqueda para acotar el género.
export const CATEGORIAS = [
  { id: 'ciencia-ficcion', nombre: 'Ciencia ficción', query: 'subject:"science fiction"' },
  { id: 'fantasia', nombre: 'Fantasía', query: 'subject:fantasy' },
  { id: 'manga', nombre: 'Manga', query: 'subject:manga' },
  { id: 'sudamericana', nombre: 'Literatura sudamericana', query: 'subject:"latin american fiction"' },
  { id: 'terror', nombre: 'Terror', query: 'subject:horror' },
  { id: 'romance', nombre: 'Romance', query: 'subject:romance' },
  { id: 'historia', nombre: 'Historia', query: 'subject:history' },
  { id: 'no-ficcion', nombre: 'No ficción', query: 'subject:nonfiction' },
  { id: 'infantil', nombre: 'Infantil', query: 'subject:juvenile fiction' },
  { id: 'poesia', nombre: 'Poesía', query: 'subject:poetry' },
  { id: 'clasicos', nombre: 'Clásicos', query: 'subject:classic literature' },
  { id: 'comics', nombre: 'Cómics', query: 'subject:comics' },
];

const CAMPOS = [
  'key',
  'title',
  'subtitle',
  'author_name',
  'first_publish_year',
  'isbn',
  'subject',
  'language',
  'number_of_pages_median',
  'publisher',
  'cover_i',
  'ratings_average',
  'ratings_count',
].join(',');

// --- Caché -------------------------------------------------------------
// Memoria (dura mientras la pestaña está abierta) + sessionStorage
// (sobrevive a recargas). Evita repetir pedidos por el doble-render de
// React en desarrollo y por navegar de un lado a otro de la app.
const cacheMemoria = new Map();

function leerCache(clave) {
  if (cacheMemoria.has(clave)) return cacheMemoria.get(clave);
  try {
    const guardado = sessionStorage.getItem(clave);
    if (guardado) {
      const datos = JSON.parse(guardado);
      cacheMemoria.set(clave, datos);
      return datos;
    }
  } catch {
    // sessionStorage puede no estar disponible; seguimos sin caché persistente
  }
  return null;
}

function guardarCache(clave, datos) {
  cacheMemoria.set(clave, datos);
  try {
    sessionStorage.setItem(clave, JSON.stringify(datos));
  } catch {
    // si sessionStorage está lleno o bloqueado, no pasa nada grave
  }
}

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// --- Normalización -------------------------------------------------------
// Convierte un "doc" de la Search API de Open Library a nuestro modelo interno.
function normalizarDesdeBusqueda(doc) {
  const id = (doc.key || '').replace('/works/', '');
  return {
    id,
    titulo: doc.title || 'Título desconocido',
    subtitulo: doc.subtitle || '',
    autores: doc.author_name?.length ? doc.author_name : ['Autor desconocido'],
    editorial: doc.publisher?.[0] || 'Editorial desconocida',
    fechaPublicacion: doc.first_publish_year ? String(doc.first_publish_year) : '',
    año: doc.first_publish_year ? String(doc.first_publish_year) : 'Desconocido',
    sinopsis: '', // La Search API no trae sinopsis; se completa en el detalle.
    isbn: doc.isbn?.[0] ? `ISBN ${doc.isbn[0]}` : 'No disponible',
    paginas: doc.number_of_pages_median || null,
    categorias: (doc.subject || []).slice(0, 6),
    idioma: doc.language?.[0]?.toUpperCase() || 'N/D',
    portada: doc.cover_i ? `${COVERS_URL}/id/${doc.cover_i}-L.jpg` : null,
    valoracionGoogle: doc.ratings_average || 0,
    cantidadValoracionesGoogle: doc.ratings_count || 0,
    previewLink: id ? `https://openlibrary.org/works/${id}` : null,
    infoLink: id ? `https://openlibrary.org/works/${id}` : null,
  };
}

function extraerTextoSinopsis(descripcion) {
  if (!descripcion) return '';
  if (typeof descripcion === 'string') return descripcion;
  if (typeof descripcion === 'object' && descripcion.value) return descripcion.value;
  return '';
}

// --- Fetch con caché + reintento ante 429/errores de red -------------------
async function buscar(query, maxResults = 20, intento = 0) {
  const claveCache = `libros_${query}_${maxResults}`;
  const cacheado = leerCache(claveCache);
  if (cacheado) return cacheado;

  try {
    const params = new URLSearchParams({
      q: query,
      limit: String(maxResults),
      fields: CAMPOS,
    });
    const respuesta = await fetch(`${SEARCH_URL}?${params.toString()}`);

    if (respuesta.status === 429 && intento < 3) {
      await esperar(800 * (intento + 1) * (intento + 1));
      return buscar(query, maxResults, intento + 1);
    }
    if (!respuesta.ok) {
      console.warn(`Error de red (${respuesta.status}) buscando: ${query}`);
      return [];
    }

    const datos = await respuesta.json();
    const libros = (datos.docs || [])
      .filter((doc) => doc.title)
      .map(normalizarDesdeBusqueda);

    guardarCache(claveCache, libros);
    // Guardamos cada libro individualmente también, así el detalle puede
    // mostrarlo al instante sin esperar una segunda request.
    libros.forEach((libro) => guardarCache(`libro_${libro.id}`, libro));
    return libros;
  } catch (error) {
    console.error('Fallo general en la llamada a la API:', error);
    return [];
  }
}

// Ejecuta una lista de funciones-promesa en tandas, con una pequeña pausa
// entre cada tanda, para repartir la carga en vez de dispararla toda junta.
async function ejecutarEnTandas(tareas, tamañoTanda = 4, pausaMs = 150) {
  const resultados = [];
  for (let i = 0; i < tareas.length; i += tamañoTanda) {
    const tanda = tareas.slice(i, i + tamañoTanda);
    const resultadosTanda = await Promise.all(tanda.map((tarea) => tarea()));
    resultados.push(...resultadosTanda);
    if (i + tamañoTanda < tareas.length) await esperar(pausaMs);
  }
  return resultados;
}

// Búsqueda libre por título / autor / tema (usada por la barra de búsqueda).
export const fetchLibros = (termino = 'bestseller', maxResults = 24) =>
  buscar(termino, maxResults);

// Trae los libros de una categoría puntual (una góndola).
export const fetchLibrosPorCategoria = (categoriaId, maxResults = 15) => {
  const categoria = CATEGORIAS.find((c) => c.id === categoriaId);
  if (!categoria) return Promise.resolve([]);
  return buscar(categoria.query, maxResults);
};

// Trae TODAS las góndolas, en tandas para repartir la carga.
export const fetchTodasLasGondolas = async () => {
  const tareas = CATEGORIAS.map((cat) => () => fetchLibrosPorCategoria(cat.id));
  const resultados = await ejecutarEnTandas(tareas, 4, 150);
  return CATEGORIAS.map((cat, i) => ({
    ...cat,
    libros: resultados[i],
  })).filter((g) => g.libros.length > 0);
};

// Detalle de un libro puntual por id (para la página de ficha completa).
// Si el libro ya se vio en una góndola/búsqueda, usamos esos datos al
// instante y sólo pedimos la sinopsis (que la Search API no incluye).
export const fetchLibroPorId = async (id) => {
  const claveCache = `libro_${id}`;
  const yaCompleto = leerCache(`${claveCache}_completo`);
  if (yaCompleto) return yaCompleto;

  let base = leerCache(claveCache);

  // Si no lo teníamos (ej. el usuario entró directo por URL), lo buscamos.
  if (!base) {
    const encontrados = await buscar(`key:/works/${id}`, 1);
    base = encontrados[0] || { id, titulo: 'Título desconocido', autores: ['Desconocido'], categorias: [], sinopsis: '' };
  }

  try {
    const respuesta = await fetch(`${WORKS_URL}/${id}.json`);
    if (respuesta.ok) {
      const work = await respuesta.json();
      base = {
        ...base,
        sinopsis: extraerTextoSinopsis(work.description) || 'Sin sinopsis disponible para este libro.',
        categorias: base.categorias?.length ? base.categorias : (work.subjects || []).slice(0, 6),
        portada: base.portada || (work.covers?.[0] ? `${COVERS_URL}/id/${work.covers[0]}-L.jpg` : null),
      };
    } else {
      base = { ...base, sinopsis: base.sinopsis || 'Sin sinopsis disponible para este libro.' };
    }
  } catch (error) {
    console.error('Fallo obteniendo la sinopsis del libro:', error);
    base = { ...base, sinopsis: base.sinopsis || 'Sin sinopsis disponible para este libro.' };
  }

  guardarCache(`${claveCache}_completo`, base);
  return base;
};

// Libros "similares": buscamos por la primera categoría/género del libro,
// excluyendo el propio id.
export const fetchLibrosSimilares = async (libro, maxResults = 12) => {
  if (!libro) return [];
  const tema = libro.categorias?.[0]
    ? `subject:"${libro.categorias[0]}"`
    : libro.autores?.[0] || 'bestseller';
  const resultados = await buscar(tema, maxResults + 1);
  return resultados.filter((l) => l.id !== libro.id).slice(0, maxResults);
};
