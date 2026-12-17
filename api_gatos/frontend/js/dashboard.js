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
  const userNameEl = document.getElementById('user-name');
  const logoutBtn = document.getElementById('logout-btn');
  const errorBox = document.getElementById('error-box');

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
    countEl.textContent = `${breeds.length} resultado${breeds.length === 1 ? '' : 's'}`;

    if (!breeds.length) {
      grid.innerHTML = '<p class="empty">No se encontraron razas</p>';
      return;
    }

    grid.innerHTML = breeds.map((b) => {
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

    grid.querySelectorAll('img').forEach((img) => {
      img.addEventListener('error', () => {
        const ph = document.createElement('div');
        ph.className = 'no-img';
        ph.textContent = 'Sin imagen';
        img.replaceWith(ph);
      });
    });
  }

  async function loadBreeds() {
    showSpinner();
    try {
      const data = await api.breeds();
      renderBreeds(data);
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
          const data = await api.search(q);
          renderBreeds(data);
        } catch (err) {
          showError(err.message);
        }
      }
    }, 300);
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    loadBreeds();
  });

  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = 'index.html';
  });

  loadUser();
  loadBreeds();
})();