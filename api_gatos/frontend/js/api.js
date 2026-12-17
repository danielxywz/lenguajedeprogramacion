/**
 * Cliente HTTP del backend (FastAPI).
 *
 * Responsabilidades:
 *   - Centralizar la URL base de la API.
 *   - Adjuntar el header `Authorization: Bearer <token>` cuando la ruta lo requiere.
 *   - Parsear respuestas JSON y normalizar los errores de FastAPI (`{detail: ...}`).
 *   - Redirigir al login automáticamente cuando el token expiró (HTTP 401).
 *
 * Cualquier módulo que necesite hablar con el backend debe importar `api`
 * desde aquí — nunca llamar a `fetch` directamente desde otro archivo.
 */

const API_BASE = 'http://127.0.0.1:8000';

/**
 * Normaliza el campo `detail` que devuelve FastAPI en respuestas de error.
 *
 * FastAPI puede enviar `detail` como:
 *   - string:   "Credenciales inválidas"
 *   - array:    [{msg: "field required", loc: [...]}, ...]  (errores de Pydantic)
 *   - objeto:   cualquier estructura personalizada
 *
 * @param {*} detail - Valor del campo `detail` en el JSON de error.
 * @returns {string} Mensaje legible para mostrar al usuario.
 */
function formatErrorDetail(detail) {
  if (detail == null) return '';
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail.map((d) => d.msg || JSON.stringify(d)).join('; ');
  }
  return JSON.stringify(detail);
}

/**
 * Realiza una petición HTTP al backend.
 *
 * @param {string} path        Ruta relativa (ej. "/auth/login").
 * @param {Object} [options]
 * @param {string} [options.method='GET']
 * @param {Object} [options.body]               Se serializa a JSON automáticamente.
 * @param {boolean} [options.auth=true]         Si true, adjunta el token del localStorage.
 * @param {boolean} [options.redirectOn401=true] Si true, redirige al login en 401.
 * @returns {Promise<Object>} Datos parseados de la respuesta.
 * @throws {Error} Si la red falla o el backend responde con status != 2xx.
 */
async function request(path, {
  method = 'GET',
  body,
  auth = true,
  redirectOn401 = true,
} = {}) {
  const headers = { 'Content-Type': 'application/json' };

  if (auth) {
    const token = localStorage.getItem('token');
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    // Error de red (backend caído, CORS, DNS...)
    throw new Error('No se pudo conectar con el servidor. ¿Está corriendo el backend?');
  }

  // Intentamos parsear JSON incluso en errores (FastAPI manda {detail: ...} siempre)
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = formatErrorDetail(data.detail) || `Error ${res.status}`;

    // Token expirado o inválido en una ruta protegida → limpiar y volver al login
    if (res.status === 401 && auth && redirectOn401) {
      localStorage.removeItem('token');
      window.location.href = 'index.html';
    }

    const err = new Error(msg);
    err.status = res.status; // útil para manejar códigos específicos (401, 409, 422...)
    throw err;
  }

  return data;
}

/** Métodos de alto nivel: cada uno corresponde a un endpoint del backend. */
export const api = {
  /** POST /auth/register — registra un usuario nuevo (201). */
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: payload, auth: false }),

  /** POST /auth/login — devuelve {access_token, token_type} (200). */
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: payload, auth: false }),

  /** GET /auth/me — datos del usuario autenticado. Acepta opts para controlar redirect. */
  me: (opts) => request('/auth/me', opts),

  /** GET /api/cats/breeds — lista completa de razas (~107). */
  breeds: () => request('/api/cats/breeds'),

  /** GET /api/cats/search?q=... — búsqueda parcial por nombre. */
  search: (q) => request(`/api/cats/search?q=${encodeURIComponent(q)}`),

  /** GET /api/cats/breed/{id} — detalle de una raza por id. */
  breedById: (id) => request(`/api/cats/breed/${id}`),
};