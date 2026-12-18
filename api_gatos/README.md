# API Gatos

Aplicación web para consultar razas de gatos usando datos de The Cat API. Incluye registro e inicio de sesión de usuarios, buscador por nombre y una vista de detalle para cada raza.

**Materia:** Lenguaje de Programación - 7mo semestre

**Integrantes:**
- Rabih Bazi
- Augusto Vielma
- Daniel Rodríguez
- Daniela Velázquez

---

## Requisitos

- Python 3.12 o superior
- Una clave gratuita de The Cat API (puedes obtenerla registrándote en https://thecatapi.com/)

---

## Cómo correr el proyecto

Necesitas abrir dos terminales: una para el servidor (backend) y otra para la página web (frontend).

### 1. Servidor (Backend)

Entra a la carpeta del backend, crea el entorno virtual e instala las dependencias:

```bash
cd api_gatos/backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

En Windows, la activación del entorno virtual es:

```bash
.venv\Scripts\activate
```

Crea el archivo `.env` copiando la plantilla incluida:

```bash
cp .env.example .env
```

Abre `.env` y completa al menos estos dos valores:
- `SECRET_KEY`: una clave secreta larga para la sesión.
- `CAT_API_KEY`: la clave que obtuviste en The Cat API.

Luego inicia el servidor:

```bash
uvicorn app.main:app --reload
```

El servidor quedará corriendo en `http://127.0.0.1:8000`. Si modificas el archivo `.env`, detén el servidor (`Ctrl + C`) y vuelve a iniciarlo.

### 2. Página web (Frontend)

En otra terminal, entra a la carpeta `frontend` y levanta un servidor local:

```bash
cd api_gatos/frontend
python3 -m http.server 5500 --bind 127.0.0.1
```

Abre tu navegador y entra a:

```text
http://127.0.0.1:5500/index.html
```

---

## Uso de la aplicación

1. **Crear cuenta:** En la pantalla de inicio, haz clic en "Regístrate". Completa nombre, apellido, correo y contraseña. La contraseña debe tener al menos 8 caracteres, una letra mayúscula, una minúscula, un número y un carácter especial.
2. **Iniciar sesión:** Ingresa con el correo y contraseña registrados.
3. **Explorar razas:** En el catálogo principal verás las razas de gatos con su imagen, país de origen, temperamento y esperanza de vida en español.
4. **Buscar:** Escribe el nombre de una raza en el buscador (por ejemplo, `siam` o `persa`) para filtrar los resultados. Usa el botón "Limpiar" para volver a ver toda la lista.
5. **Ver detalle:** Haz clic en cualquier tarjeta para abrir una ventana más grande con la información completa de esa raza. Puedes cerrarla con la `X`, haciendo clic fuera o presionando `Esc`.
6. **Cerrar sesión:** Usa el botón "Cerrar sesión" en la barra superior para salir de tu cuenta.

---

## Estructura de carpetas

```text
api_gatos/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── dependencies.py
│   │   ├── schema.sql
│   │   ├── security.py
│   │   ├── routers/
│   │   │   ├── auth.py
│   │   │   └── cats.py
│   │   ├── schemas/
│   │   │   └── user.py
│   │   └── services/
│   │       ├── auth_service.py
│   │       └── cats_service.py
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── register.html
│   ├── dashboard.html
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── api.js
│       ├── auth.js
│       └── dashboard.js
└── README.md
```
