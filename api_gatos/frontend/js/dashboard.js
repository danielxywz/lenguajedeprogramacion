/**
 * Lógica del dashboard.
 *
 * Responsabilidades:
 *   - Guardia de autenticación (si no hay token, redirige al login).
 *   - Cargar el nombre del usuario (`/auth/me`).
 *   - Cargar la lista inicial de razas (`/api/cats/breeds`).
 *   - Buscador con debounce (300ms) que consulta `/api/cats/search`.
 *   - Renderizar tarjetas con fallback si una raza no tiene imagen.
 *   - Favoritos persistidos en localStorage (clave `favorite_cats`).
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
  const favoritesBtn = document.getElementById('favorites-btn');
  const userNameEl = document.getElementById('user-name');
  const logoutBtn = document.getElementById('logout-btn');
  const errorBox = document.getElementById('error-box');

  // ---------- Favoritos (localStorage) ----------
  const FAVORITES_KEY = 'favorite_cats';

  let favorites = loadFavorites();
  let currentBreeds = [];
  let favoritesOnly = false;

  /**
   * Lee los favoritos guardados.
   * @returns {Array<Object>}
   */
  function loadFavorites() {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      if (!raw) return [];

      const parsed = JSON.parse(raw);

      if (Array.isArray(parsed)) {
        return parsed.filter((item) => item && item.id != null);
      }

      if (parsed && typeof parsed === 'object') {
        return Object.values(parsed).filter((item) => item && item.id != null);
      }

      return [];
    } catch {
      return [];
    }
  }

  /** Guarda los favoritos en localStorage. */
  function saveFavorites() {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }

  /**
   * Indica si una raza ya está en favoritos.
   * @param {string|number} id
   * @returns {boolean}
   */
  function isFavorite(id) {
    return favorites.some((fav) => String(fav.id) === String(id));
  }

  /** Devuelve una copia de los favoritos actuales. */
  function getFavorites() {
    return favorites.slice();
  }

  /** Actualiza el texto/estado del botón de favoritos. */
  function updateFavoritesButton() {
    if (!favoritesBtn) return;

    favoritesBtn.textContent = `♥ Favoritos (${favorites.length})`;
    favoritesBtn.classList.toggle('active', favoritesOnly);
    favoritesBtn.setAttribute('aria-pressed', String(favoritesOnly));
    favoritesBtn.title = favoritesOnly
      ? 'Ver todas las razas'
      : 'Ver solo favoritos';
  }

  /**
   * Agrega o quita una raza de favoritos y vuelve a renderizar.
   * @param {Object} breed
   */
  function toggleFavorite(breed) {
    if (!breed || breed.id == null) return;

    const id = String(breed.id);
    const index = favorites.findIndex((fav) => String(fav.id) === id);

    if (index >= 0) {
      favorites.splice(index, 1);
    } else {
      favorites.push({
        id: breed.id,
        name: breed.name,
        origin: breed.origin,
        temperament: breed.temperament,
        life_span: breed.life_span,
        image_url: breed.image_url,
      });
    }

    saveFavorites();
    updateFavoritesButton();

    if (favoritesOnly) {
      renderBreeds(getFavorites(), 'No tienes favoritos guardados');
    } else {
      renderBreeds(currentBreeds);
    }
  }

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
   * @param {Array<Object>} breeds - Lista de razas.
   * @param {string} [emptyMessage] - Mensaje si no hay resultados.
   */
  function renderBreeds(breeds, emptyMessage = 'No se encontraron razas') {
    errorBox.textContent = '';

    currentBreeds = Array.isArray(breeds) ? breeds : [];
    countEl.textContent = `${currentBreeds.length} resultado${currentBreeds.length === 1 ? '' : 's'}`;

    if (!currentBreeds.length) {
      grid.innerHTML = `<p class="empty">${escapeHtml(emptyMessage)}</p>`;
      return;
    }

    grid.innerHTML = currentBreeds.map((b) => {
      // Imagen con fallback: si no hay `image_url`, mostramos placeholder
      const img = b.image_url
        ? `<img src="${escapeHtml(b.image_url)}" alt="${escapeHtml(b.name)}" loading="lazy">`
        : `<div class="no-img">Sin imagen</div>`;

      const temp = b.temperament || '';
      const tempShort = temp.length > 60 ? temp.slice(0, 60) + '…' : temp;

      const fav = isFavorite(b.id);
      const favLabel = fav ? 'Quitar de favoritos' : 'Agregar a favoritos';
      const favIcon = fav ? '♥' : '♡';

      return `
        <article class="card">
          ${img}
          <button type="button"
                  class="fav-btn ${fav ? 'is-fav' : ''}"
                  data-fav-id="${escapeHtml(String(b.id))}"
                  aria-label="${favLabel}"
                  aria-pressed="${fav}"
                  title="${favLabel}">
            ${favIcon}
          </button>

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

  // ---------- Delegación de eventos para favoritos ----------
  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('.fav-btn');
    if (!btn) return;

    const id = btn.dataset.favId;

    const breed =
      currentBreeds.find((b) => String(b.id) === id) ||
      favorites.find((f) => String(f.id) === id);

    if (breed) toggleFavorite(breed);
  });

  // ---------- Carga de datos ----------

  /** Carga todas las razas desde el backend y las renderiza. */
  async function loadBreeds() {
    favoritesOnly = false;
    updateFavoritesButton();

    showSpinner();
    try {
      const data = await api.breeds();
      renderBreeds(data);
    } catch (err) {
      showError(err.message);
    }
  }

  /** Ejecuta una búsqueda y renderiza resultados. */
  async function runSearch(q) {
    showSpinner();
    try {
      const data = await api.search(q);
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

    // Si el usuario escribe, salimos del modo "solo favoritos"
    favoritesOnly = false;
    updateFavoritesButton();

    timer = setTimeout(async () => {
      if (q.length === 0) {
        // Campo vacío → volver a la lista completa
        await loadBreeds();
      } else {
        await runSearch(q);
      }
    }, 300);
  });

  // ---------- Botones ----------

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    favoritesOnly = false;
    updateFavoritesButton();
    loadBreeds();
  });

  if (favoritesBtn) {
    favoritesBtn.addEventListener('click', () => {
      favoritesOnly = !favoritesOnly;
      updateFavoritesButton();

      if (favoritesOnly) {
        renderBreeds(getFavorites(), 'No tienes favoritos guardados');
      } else {
        const q = searchInput.value.trim();
        if (q) runSearch(q);
        else loadBreeds();
      }
    });
  }

  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = 'index.html';
  });

  // ---------- Arranque ----------
  updateFavoritesButton();
  loadUser();
  loadBreeds();
})();