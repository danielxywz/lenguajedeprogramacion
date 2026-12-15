import { api } from './api.js';

function initLogin() {
  const form = document.getElementById('login-form');
  const errorEl = document.getElementById('error');
  const submitBtn = document.getElementById('submit-btn');

  (async () => {
    if (!localStorage.getItem('token')) return;
    try {
      await api.me({ redirectOn401: false });
      window.location.href = 'dashboard.html';
    } catch {
      localStorage.removeItem('token');
    }
  })();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.textContent = '';
    submitBtn.disabled = true;

    try {
      const data = await api.login({
        email: document.getElementById('email').value.trim(),
        password: document.getElementById('password').value,
      });
      localStorage.setItem('token', data.access_token);
      window.location.href = 'dashboard.html';
    } catch (err) {
      errorEl.textContent =
        err.status === 401 ? 'Correo o contraseña incorrectos' : err.message;
    } finally {
      submitBtn.disabled = false;
    }
  });
}

function initRegister() {
  const form = document.getElementById('register-form');
  const errorEl = document.getElementById('error');
  const successEl = document.getElementById('success');
  const submitBtn = document.getElementById('submit-btn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.textContent = '';
    successEl.textContent = '';

    const payload = {
      nombre: document.getElementById('nombre').value.trim(),
      apellido: document.getElementById('apellido').value.trim(),
      email: document.getElementById('email').value.trim(),
      password: document.getElementById('password').value,
      password_confirm: document.getElementById('password_confirm').value,
    };

    if (payload.password !== payload.password_confirm) {
      errorEl.textContent = 'Las contraseñas no coinciden';
      return;
    }

    submitBtn.disabled = true;
    try {
      await api.register(payload);
      successEl.textContent = 'Registro exitoso. Redirigiendo…';
      setTimeout(() => { window.location.href = 'index.html'; }, 1000);
    } catch (err) {
      errorEl.textContent =
        err.status === 409 ? 'El email ya está registrado' : err.message;
    } finally {
      submitBtn.disabled = false;
    }
  });
}

if (document.getElementById('login-form')) initLogin();
if (document.getElementById('register-form')) initRegister();