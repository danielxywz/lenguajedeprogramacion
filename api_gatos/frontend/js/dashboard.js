import { api } from './api.js';

const TEMPERAMENT_ES = {
  'Adaptable': 'Adaptable',
  'Agile': 'Ágil',
  'Devoted': 'Devoto',
  'Easy Going': 'Relajado',
  'Affectionate': 'Cariñoso',
  'Curious': 'Curioso',
  'Intelligent': 'Inteligente',
  'Playful': 'Juguetón',
  'Loyal': 'Leal',
  'Active': 'Activo',
  'Energetic': 'Enérgico',
  'Friendly': 'Amigable',
  'Gentle': 'Gentil',
  'Quiet': 'Tranquilo',
  'Calm': 'Calmado',
  'Independent': 'Independiente',
  'Social': 'Sociable',
  'Shy': 'Tímido',
  'Demanding': 'Exigente',
  'Mischievous': 'Travieso',
  'Talkative': 'Charlatán',
  'Territorial': 'Territorial',
  'Patient': 'Paciente',
  'Docile': 'Dócil',
  'Alert': 'Alerta',
  'Bold': 'Audaz',
  'Clever': 'Astuto',
  'Confident': 'Seguro',
  'Easygoing': 'Relajado',
  'Even-tempered': 'Ecuánime',
  'Generous': 'Generoso',
  'Highly territorial': 'Muy territorial',
  'Loving': 'Amoroso',
  'Mellow': 'Suave',
  'Relaxed': 'Relajado',
  'Sensitive': 'Sensible',
  'Sweet': 'Dulce',
  'Tenacious': 'Tenaz',
  'Warm': 'Cálido',
  'Wild': 'Salvaje',
  'Aggressive': 'Agresivo',
  'Stubborn': 'Terco',
  'Good-natured': 'De buen carácter',
  'Fun-loving': 'Divertido',
  'Vocal': 'Vocal',
  'Smart': 'Listo',
  'Bright': 'Brillante',
  'Frisky': 'Juguetón',
  'Interactive': 'Interactivo',
  'Dominant': 'Dominante',
  'Strong': 'Fuerte',
  'Lively': 'Vivaz',
  'Great mouser': 'Gran cazador de ratones',
  'Inquisitive': 'Inquisitivo',
  'Dignified': 'Digno',
  'Haughty': 'Altivo',
  'Chatty': 'Charlatán',
  'Extroverted': 'Extrovertido',
  'Introverted': 'Introvertido',
  'Sociable': 'Sociable',
  'Family-oriented': 'Familiar',
  'Good with children': 'Bueno con niños',
  'Good with other animals': 'Bueno con otros animales',
  'Highly active': 'Muy activo',
  'Needs exercise': 'Necesita ejercicio',
  'Low maintenance': 'Bajo mantenimiento',
  'High maintenance': 'Alto mantenimiento',
};

const ORIGIN_ES = {
  'United States': 'Estados Unidos',
  'Egypt': 'Egipto',
  'Iran': 'Irán',
  'United Kingdom': 'Reino Unido',
  'France': 'Francia',
  'Germany': 'Alemania',
  'Russia': 'Rusia',
  'China': 'China',
  'Japan': 'Japón',
  'Thailand': 'Tailandia',
  'Turkey': 'Turquía',
  'Greece': 'Grecia',
  'Italy': 'Italia',
  'Spain': 'España',
  'Norway': 'Noruega',
  'Sweden': 'Suecia',
  'Finland': 'Finlandia',
  'Canada': 'Canadá',
  'Australia': 'Australia',
  'Brazil': 'Brasil',
  'Argentina': 'Argentina',
  'Ethiopia': 'Etiopía',
  'Kenya': 'Kenia',
  'Myanmar': 'Birmania',
  'Myanmar (Burma)': 'Birmania',
  'Burma': 'Birmania',
  'United Arab Emirates': 'Emiratos Árabes Unidos',
  'Cyprus': 'Chipre',
  'Isle of Man': 'Isla de Man',
  'Somalia': 'Somalia',
  'Singapore': 'Singapur',
  'Korea': 'Corea',
  'India': 'India',
  'Malaysia': 'Malasia',
};

function traducirTemperamento(texto) {
  if (!texto) return '';
  return texto.split(',').map((t) => {
    const key = t.trim();
    return TEMPERAMENT_ES[key] || key;
  }).join(', ');
}

function traducirOrigen(origen) {
  if (!origen) return 'Origen desconocido';
  return ORIGIN_ES[origen] || origen;
}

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
  const modal = document.getElementById('breed-modal');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalClose = document.getElementById('modal-close');
  const modalBody = document.getElementById('modal-body');

  let currentBreeds = [];

  function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  function showSpinner() {
    errorBox.textContent = '';
    countEl.textContent = 'Cargando…';
    grid.innerHTML = '<div class="spinner" aria-label="Cargando"></div>';
  }

  function showError(msg) {
    grid.innerHTML = '';
    countEl.textContent = '';
    errorBox.textContent = msg;
  }

  function openModal(breed) {
    const temp = traducirTemperamento(breed.temperament || '');
    const origin = traducirOrigen(breed.origin);
    const lifeSpan = breed.life_span ? `${breed.life_span} años` : 'No disponible';
    const weight = breed.weight?.metric ? `${breed.weight.metric} kg` : null;

    const img = breed.image_url
      ? `<img class="modal-img" src="${escapeHtml(breed.image_url)}" alt="${escapeHtml(breed.name)}">`
      : `<div class="modal-no-img">Sin imagen</div>`;

    modalBody.innerHTML = `
      <div class="modal-grid">
        <div>${img}</div>
        <div class="modal-info">
          <h2 id="modal-title">${escapeHtml(breed.name)}</h2>
          ${breed.alt_names ? `<p class="modal-alt">También conocido como: ${escapeHtml(breed.alt_names)}</p>` : ''}
          <span class="origin-tag">${escapeHtml(origin)}</span>

          <div class="modal-specs">
            <div><strong>Esperanza de vida:</strong> ${escapeHtml(lifeSpan)}</div>
            ${weight ? `<div><strong>Peso promedio:</strong> ${escapeHtml(weight)}</div>` : ''}
            ${temp ? `<div><strong>Temperamento:</strong> ${escapeHtml(temp)}</div>` : ''}
          </div>
        </div>
      </div>
    `;

    const modalImg = modalBody.querySelector('.modal-img');
    if (modalImg) {
      modalImg.addEventListener('error', () => {
        const ph = document.createElement('div');
        ph.className = 'modal-no-img';
        ph.textContent = 'Sin imagen';
        modalImg.replaceWith(ph);
      });
    }

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function renderBreeds(breeds, emptyMessage = 'No se encontraron razas') {
    errorBox.textContent = '';

    currentBreeds = Array.isArray(breeds) ? breeds : [];
    countEl.textContent = `${currentBreeds.length} resultado${currentBreeds.length === 1 ? '' : 's'}`;

    if (!currentBreeds.length) {
      grid.innerHTML = `<p class="empty">${escapeHtml(emptyMessage)}</p>`;
      return;
    }

    grid.innerHTML = currentBreeds.map((b) => {
      const img = b.image_url
        ? `<img src="${escapeHtml(b.image_url)}" alt="${escapeHtml(b.name)}" loading="lazy">`
        : `<div class="no-img">Sin imagen</div>`;

      const temp = traducirTemperamento(b.temperament || '');
      const origin = traducirOrigen(b.origin);
      const lifeSpan = b.life_span ? `${b.life_span} años` : '';

      return `
        <article class="card" tabindex="0" role="button" data-breed-id="${escapeHtml(String(b.id))}">
          ${img}
          <div class="card-body">
            <h3>${escapeHtml(b.name)}</h3>
            <span class="origin-tag">${escapeHtml(origin)}</span>
            <p class="temperament">${escapeHtml(temp)}</p>
            <div class="card-footer">
              <span>${lifeSpan ? `Vida: ${escapeHtml(lifeSpan)}` : ''}</span>
              <span class="card-more">Ver detalle</span>
            </div>
          </div>
        </article>`;
    }).join('');

    // Si falla la carga de una imagen, se reemplaza por el placeholder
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
      const breedList = await api.breeds();
      renderBreeds(breedList);
    } catch (err) {
      showError(err.message);
    }
  }

  async function runSearch(q) {
    showSpinner();
    try {
      const breedList = await api.search(q);
      renderBreeds(breedList);
    } catch (err) {
      showError(err.message);
    }
  }

  async function loadUser() {
    try {
      const userData = await api.me();
      userNameEl.textContent = `Hola, ${userData.nombre}`;
    } catch (err) {
      if (err.status !== 401) showError(err.message);
    }
  }

  // Debounce de 300ms para no pegarle a la API en cada tecla
  let timer;
  searchInput.addEventListener('input', (e) => {
    clearTimeout(timer);
    const q = e.target.value.trim();

    timer = setTimeout(async () => {
      if (q.length === 0) {
        await loadBreeds();
      } else {
        await runSearch(q);
      }
    }, 300);
  });

  grid.addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (!card) return;
    const breed = currentBreeds.find((b) => String(b.id) === card.dataset.breedId);
    if (breed) openModal(breed);
  });

  grid.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('.card');
    if (!card) return;
    e.preventDefault();
    const breed = currentBreeds.find((b) => String(b.id) === card.dataset.breedId);
    if (breed) openModal(breed);
  });

  modalClose.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    loadBreeds();
  });

  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.replace('index.html');
  });

  loadUser();
  loadBreeds();
})();

window.addEventListener('pageshow', async (event) => {
  if (!localStorage.getItem('token')) {
    window.location.replace('index.html');
    return;
  }
  if (event.persisted) {
    // La página volvió del bfcache: revalidamos contra el backend
    try {
      await api.me({ redirectOn401: false });
    } catch (err) {
      if (err.status === 401) {
        localStorage.removeItem('token');
        window.location.replace('index.html');
      }
    }
  }
});