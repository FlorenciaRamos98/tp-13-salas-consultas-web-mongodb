const PARAMETROS_PERMITIDOS = ["q", "sala", "orden", "pagina", "limite"];

const ORDENES_PERMITIDOS = ["estudiante", "personas-asc", "personas-desc"];

function crearErrorCriterios(mensaje) {
  const error = new Error(mensaje);
  error.status = 400;

  return error;
}

function leerCriterios(query) {
  if (!query || typeof query !== "object" || Array.isArray(query)) {
    throw crearErrorCriterios(
      "Los parámetros de consulta deben ser un objeto.",
    );
  }

  const claves = Object.keys(query);

  for (const clave of claves) {
    if (!PARAMETROS_PERMITIDOS.includes(clave)) {
      throw crearErrorCriterios(`El parámetro '${clave}' no está permitido.`);
    }

    if (Array.isArray(query[clave]) || typeof query[clave] !== "string") {
      throw crearErrorCriterios(
        `El parámetro '${clave}' debe aparecer una sola vez y ser texto.`,
      );
    }
  }

  const q = (query.q || "").trim();
  const sala = (query.sala || "").trim();
  const orden = (query.orden || "estudiante").trim();
  const paginaTexto = (query.pagina || "1").trim();
  const limiteTexto = (query.limite || "2").trim();

  if (q.length > 60) {
    throw crearErrorCriterios(
      "El parámetro 'q' no puede superar los 60 caracteres.",
    );
  }

  if (sala.length > 80) {
    throw crearErrorCriterios(
      "El parámetro 'sala' no puede superar los 80 caracteres.",
    );
  }

  if (!ORDENES_PERMITIDOS.includes(orden)) {
    throw crearErrorCriterios("El parámetro 'orden' no es válido.");
  }

  if (!/^\d+$/.test(paginaTexto)) {
    throw crearErrorCriterios(
      "El parámetro 'pagina' debe ser un número entero.",
    );
  }

  if (!/^\d+$/.test(limiteTexto)) {
    throw crearErrorCriterios(
      "El parámetro 'limite' debe ser un número entero.",
    );
  }

  const pagina = Number(paginaTexto);
  const limite = Number(limiteTexto);

  if (pagina < 1 || pagina > 1000) {
    throw crearErrorCriterios(
      "El parámetro 'pagina' debe estar entre 1 y 1000.",
    );
  }

  if (limite < 1 || limite > 20) {
    throw crearErrorCriterios("El parámetro 'limite' debe estar entre 1 y 20.");
  }

  return {
    q,
    sala,
    orden,
    pagina,
    limite,
  };
}

module.exports = {
  leerCriterios,
};
