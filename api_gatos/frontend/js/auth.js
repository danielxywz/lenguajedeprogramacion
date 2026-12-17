/**
 * Flujos de autenticación: login y registro.
 *
 * Se carga desde index.html (login) y register.html (registro).
 * Detecta qué formulario existe en el DOM y ejecuta la lógica correspondiente.
 */

import { api } from './api.js';

/**
 * Inicializa la página de login.
 *
 * 1. Si ya hay un token válido en localStorage, redirige directo al dashboard.
 * 2. Escucha el submit del formulario y llama a `api.login`.
 * 3. En éxito: guarda el token y redirige al dashboard.
 * 4. En 401: muestra "Correo o contraseña incorrectos".
 */
function initLogin() {
  const form = document.getElementById('login-form');
  const errorEl = document.getElementById('error');
  const submitBtn = document.getElementById('submit-btn');

  // Chequeo de sesión activa (opcional pero cómodo: evita re-login)
  (async () => {
    if (!localStorage.getItem('token')) return;
    try {
      await api.me({ redirectOn401: false });
      window.location.href = 'dashboard.html';
    } catch {
      // Token inválido o expirado → lo limpiamos y dejamos al usuario en login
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
      // El backend devuelve 401 para credenciales incorrectas.
      // Usamos un mensaje genérico (no revelamos si el email existe o no).
      errorEl.textContent =
        err.status === 401 ? 'Correo o contraseña incorrectos' : err.message;
    } finally {
      submitBtn.disabled = false;
    }
  });
}

/**
 * Inicializa la página de registro.
 *
 * 1. Valida en cliente que las contraseñas coincidan (feedback inmediato).
 * 2. Llama a `api.register` con los datos del formulario.
 * 3. En éxito: muestra mensaje y redirige al login tras 1 segundo.
 * 4. En 409: "El email ya está registrado".
 * 5. En 422 (u otro): muestra el mensaje que devuelva el backend.
 */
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

    // Validación en cliente: las contraseñas deben coincidir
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

// El mismo script sirve para ambas páginas: se detecta el formulario presente.
if (document.getElementById('login-form')) initLogin();
if (document.getElementById('register-form')) initRegister();