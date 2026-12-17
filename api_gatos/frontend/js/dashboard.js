/**
 * Lógica del dashboard.
 *
 * Responsabilidades:
 *   - Guardia de autenticación (si no hay token, redirige al login).
 *   - Cargar el nombre del usuario (`/auth/me`).
 *   - Cargar la lista inicial de razas (`/api/cats/breeds`).
 *   - Buscador con debounce (300ms) que consulta `/api/cats/search`.
 *   - Renderizar tarjetas con fallback si una raza no tiene imagen.
 *   - Botón de logout.
 */

import { api } from './api.js';

(function init() {
  // ---------- Guardia de autenticación ----------
  if (!localStorage.getItem('token')) {
    window.location.replace('index.html');
    return;
  }

  // ---------- Referencias al DOM ----------
  const grid = document.getElementById('grid');
  const countEl = document.getElementById('count');
  const searchInput = document.getElementById('search');
  const clearBtn = document.getElementById('clear-search');
  const userNameEl = document.getElementById('user-name');
  const logoutBtn = document.getElementById('logout-btn');
  const errorBox = document.getElementById('error-box');

  /**
   * Escapa caracteres HTML para evitar inyección al construir las tarjetas.
   * @param {string} str
   * @returns {string}
   */
  function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  // ---------- Estados visuales ----------

  /** Muestra el spinner de carga y limpia errores. */
  function showSpinner() {
    errorBox.textContent = '';
    countEl.textContent = 'Cargando…';
    grid.innerHTML = '<div class="spinner" aria-label="Cargando"></div>';
  }

  /** Muestra un mensaje de error en lugar del grid. */
  function showError(msg) {
    grid.innerHTML = '';
    countEl.textContent = '';
    errorBox.textContent = msg;
  }

  /**
   * Renderiza la lista de razas como tarjetas.
   * @param {Array<Object>} breeds - Lista de razas (formato The Cat API + image_url).
   */
  function renderBreeds(breeds) {
    errorBox.textContent = '';
    countEl.textContent = `${breeds.length} resultado${breeds.length === 1 ? '' : 's'}`;

    if (!breeds.length) {
      grid.innerHTML = '<p class="empty">No se encontraron razas</p>';
      return;
    }

    grid.innerHTML = breeds.map((b) => {
      // Imagen con fallback: si no hay `image_url`, mostramos placeholder
      const img = b.image_url
        ? `<img src="${escapeHtml(b.image_url)}" alt="${escapeHtml(b.name)}" loading="lazy">`
        : `<div class="no-img">Sin imagen</div>`;

      const temp = b.temperament || '';
      const tempShort = temp.length > 60 ? temp.slice(0, 60) + '…' : temp;

      return `
        <article class="card">
          ${img}
          <div class="card-body">
            <h3>${escapeHtml(b.name)}</h3>
            <p class="origin">${escapeHtml(b.origin || 'Origen desconocido')}</p>
            <p class="temperament">${escapeHtml(tempShort)}</p>
            ${b.life_span ? `<p class="life-span">Vida: ${escapeHtml(b.life_span)}</p>` : ''}
          </div>
        </article>`;
    }).join('');

    // Fallback: si una imagen falla al cargar, la reemplazamos por el placeholder
    grid.querySelectorAll('img').forEach((img) => {
      img.addEventListener('error', () => {
        const ph = document.createElement('div');
        ph.className = 'no-img';
        ph.textContent = 'Sin imagen';
        img.replaceWith(ph);
      });
    });
  }

  // ---------- Carga de datos ----------

  /** Carga todas las razas desde el backend y las renderiza. */
  async function loadBreeds() {
    showSpinner();
    try {
      const data = await api.breeds();
      renderBreeds(data);
    } catch (err) {
      showError(err.message);
    }
  }

  /** Carga el usuario autenticado y muestra su nombre en la barra superior. */
  async function loadUser() {
    try {
      const me = await api.me();
      userNameEl.textContent = `Hola, ${me.nombre}`;
    } catch (err) {
      // 401 se maneja dentro de `api.js` (redirige al login).
      // Otros errores los mostramos.
      if (err.status !== 401) showError(err.message);
    }
  }

  // ---------- Buscador con debounce ----------
  // Espera 300ms desde la última tecla antes de consultar la API.
  // Evita disparar una petición por cada pulsación.
  let timer;
  searchInput.addEventListener('input', (e) => {
    clearTimeout(timer);
    const q = e.target.value.trim();

    timer = setTimeout(async () => {
      if (q.length === 0) {
        // Campo vacío → volver a la lista completa
        await loadBreeds();
      } else {
        showSpinner();
        try {
          const data = await api.search(q);
          renderBreeds(data);
        } catch (err) {
          showError(err.message);
        }
      }
    }, 300);
  });

  // ---------- Botones ----------

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    loadBreeds();
  });

  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = 'index.html';
  });

  // ---------- Arranque ----------
  loadUser();
  loadBreeds();
})();