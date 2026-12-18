const API_BASE = 'http://127.0.0.1:8000';

// FastAPI devuelve detail como string, array de validación o dict
function formatErrorDetail(detail) {
  if (detail == null) return '';
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail.map((d) => d.msg || JSON.stringify(d)).join('; ');
  }
  return JSON.stringify(detail);
}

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
  } catch {
    throw new Error('No se pudo conectar con el servidor. ¿Está corriendo el backend?');
  }

  const responseData = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = formatErrorDetail(responseData.detail) || `Error ${res.status}`;

    // Token expirado o inválido -> limpiar y mandar al login
    if (res.status === 401 && auth && redirectOn401) {
      localStorage.removeItem('token');
      window.location.href = 'index.html';
    }

    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }

  return responseData;
}

export const api = {
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: payload, auth: false }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: payload, auth: false }),
  me: (opts) => request('/auth/me', opts),
  breeds: () => request('/api/cats/breeds'),
  search: (q) => request(`/api/cats/search?q=${encodeURIComponent(q)}`),
  breedById: (id) => request(`/api/cats/breed/${id}`),
};
