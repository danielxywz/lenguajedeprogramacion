import { api } from './api.js';

(function init() {
  if (!localStorage.getItem('token')) {
    window.location.replace('index.html');
    return;
  }

  const grid = document.getElementById('grid');
  const countEl = document.getElementById('count');
  const searchInput = document.getElementById('search');
  const clearBtn = document.getElementById('clear-search');
  const favFilterBtn = document.getElementById('fav-filter-btn');
  const userNameEl = document.getElementById('user-name');
  const logoutBtn = document.getElementById('logout-btn');
  const errorBox = document.getElementById('error-box');

  // Modal
  const modal = document.getElementById('breed-modal');
  const modalBody = document.getElementById('modal-body');
  const closeModalBtn = document.getElementById('close-modal');

  // Estado de favoritos
  let favorites = new Set(JSON.parse(localStorage.getItem('cat_favorites') || '[]'));
  let showOnlyFavorites = false;
  let currentBreeds = [];

  function saveFavorites() {
    localStorage.setItem('cat_favorites', JSON.stringify([...favorites]));
  }

  function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  function showSpinner() {
    errorBox.textContent = '';
    countEl.textContent = 'Cargando…';
    grid.innerHTML = '<div class="spinner"></div>';
  }

  function showError(msg) {
    grid.innerHTML = '';
    countEl.textContent = '';
    errorBox.textContent = msg;
  }

  function renderBreeds(breeds) {
    errorBox.textContent = '';
    const list = showOnlyFavorites
      ? breeds.filter((b) => favorites.has(String(b.id)))
      : breeds;

    countEl.textContent = `${list.length} resultado${list.length === 1 ? '' : 's'}${showOnlyFavorites ? ' (favoritos)' : ''}`;

    if (!list.length) {
      grid.innerHTML = showOnlyFavorites
        ? '<p class="empty">Aún no tienes razas favoritas</p>'
        : '<p class="empty">No se encontraron razas</p>';
      return;
    }

    grid.innerHTML = list.map((b) => {
      const id = String(b.id ?? '');
      const isFav = favorites.has(id);
      const img = b.image_url
        ? `<img src="${escapeHtml(b.image_url)}" alt="${escapeHtml(b.name)}" loading="lazy">`
        : `<div class="no-img">Sin imagen</div>`;

      const temp = b.temperament || '';
      const tempShort = temp.length > 60 ? temp.slice(0, 60) + '…' : temp;

      return `
        <article class="card" data-id="${escapeHtml(id)}">
          ${img}
          <button class="fav-btn ${isFav ? 'active' : ''}" type="button" data-fav-id="${escapeHtml(id)}" title="Marcar como favorito">
            ${isFav ? '★' : '☆'}
          </button>
          <div class="card-body">
            <h3>${escapeHtml(b.name)}</h3>
            <p class="origin">${escapeHtml(b.origin || 'Origen desconocido')}</p>
            <p class="temperament">${escapeHtml(tempShort)}</p>
            ${b.life_span ? `<p class="life-span">Vida: ${escapeHtml(b.life_span)}</p>` : ''}
          </div>
        </article>`;
    }).join('');

    grid.querySelectorAll('img').forEach((img) => {
      img.addEventListener('error', () => {
        const ph = document.createElement('div');
        ph.className = 'no-img';
        ph.textContent = 'Sin imagen';
        img.replaceWith(ph);
      });
    });

    // Evento para favoritos
    grid.querySelectorAll('.fav-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.favId;
        if (favorites.has(id)) {
          favorites.delete(id);
        } else {
          favorites.add(id);
        }
        saveFavorites();
        renderBreeds(currentBreeds);
      });
    });

    // Evento para abrir modal con detalle completo
    grid.querySelectorAll('.card').forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.dataset.id;
        if (id) openBreedModal(id);
      });
    });
  }

  async function openBreedModal(id) {
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    modalBody.innerHTML = '<div class="spinner"></div>';

    try {
      const b = await api.breedById(id);
      const img = b.image_url
        ? `<img class="modal-img" src="${escapeHtml(b.image_url)}" alt="${escapeHtml(b.name)}">`
        : `<div class="no-img modal-img">Sin imagen</div>`;

      modalBody.innerHTML = `
        ${img}
        <h2>${escapeHtml(b.name)}</h2>
        <p class="origin"><strong>Origen:</strong> ${escapeHtml(b.origin || 'Desconocido')}</p>
        ${b.life_span ? `<p class="life-span"><strong>Esperanza de vida:</strong> ${escapeHtml(b.life_span)}</p>` : ''}
        ${b.temperament ? `<p class="temperament"><strong>Temperamento:</strong> ${escapeHtml(b.temperament)}</p>` : ''}
        ${b.description ? `<p class="description">${escapeHtml(b.description)}</p>` : ''}
      `;
    } catch (err) {
      modalBody.innerHTML = `<p class="error">${escapeHtml(err.message)}</p>`;
    }
  }

  function closeModal() {
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
  }

  closeModalBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
  });

  async function loadBreeds() {
    showSpinner();
    try {
      currentBreeds = await api.breeds();
      renderBreeds(currentBreeds);
    } catch (err) {
      showError(err.message);
    }
  }

  async function loadUser() {
    try {
      const me = await api.me();
      userNameEl.textContent = `Hola, ${me.nombre}`;
    } catch (err) {
      if (err.status !== 401) showError(err.message);
    }
  }

  let timer;
  searchInput.addEventListener('input', (e) => {
    clearTimeout(timer);
    const q = e.target.value.trim();
    timer = setTimeout(async () => {
      if (q.length === 0) {
        await loadBreeds();
      } else {
        showSpinner();
        try {
          currentBreeds = await api.search(q);
          renderBreeds(currentBreeds);
        } catch (err) {
          showError(err.message);
        }
      }
    }, 300);
  });

  favFilterBtn.addEventListener('click', () => {
    showOnlyFavorites = !showOnlyFavorites;
    favFilterBtn.classList.toggle('active', showOnlyFavorites);
    renderBreeds(currentBreeds);
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    showOnlyFavorites = false;
    favFilterBtn.classList.remove('active');
    loadBreeds();
  });

  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = 'index.html';
  });

  loadUser();
  loadBreeds();
})();
