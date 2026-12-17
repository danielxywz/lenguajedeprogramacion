# API Gatos

Aplicación web con autenticación de usuarios (registro e inicio de sesión con JWT)
y vista principal que consume datos de [The Cat API](https://thecatapi.com/)
a través de un backend en FastAPI.

**Materia:** Lenguaje de Programación — 7º semestre

**Integrantes:**
- Rabih Bazi — Backend (FastAPI, auth, proxy)
- Augusto Vielma — Frontend (HTML/CSS/JS)
- Daniel Rodríguez — Revisión y QA
- Daniela Velázquez  — Frontend (HTML/CSS/JS)

---

## Stack

| Capa | Tecnología |
|---|---|
| Backend | Python 3.12+, FastAPI, Uvicorn |
| Base de datos | SQLite (SQL puro, sin ORM) |
| Autenticación | JWT (`python-jose`) + hash de contraseña (`bcrypt`) |
| API externa | The Cat API (`https://thecatapi.com/`) |
| Frontend | HTML5, CSS3, JavaScript (fetch) |

---

## Estructura del proyecto

api_gatos/
├── backend/
│ ├── app/
│ │ ├── init.py
│ │ ├── main.py # Entrypoint FastAPI (CORS, routers, lifespan)
│ │ ├── config.py # Configuración cargada desde .env
│ │ ├── database.py # Conexión a SQLite + init del schema
│ │ ├── schema.sql # CREATE TABLE users (SQL puro)
│ │ ├── schemas.py # Modelos Pydantic de entrada/salida
│ │ ├── security.py # Hash de contraseña + JWT
│ │ ├── dependencies.py # get_current_user (protege rutas)
│ │ └── routers/
│ │ ├── auth.py # /auth/register, /auth/login, /auth/me
│ │ └── cats.py # /api/cats/* — proxy a The Cat API
│ ├── requirements.txt
│ ├── .env.example # Plantilla de variables de entorno
│ └── .gitignore
└── frontend/ # HTML/CSS/JS (Augusto)


---

## Setup del backend

Requisitos: Python 3.12+, una API key gratuita de The Cat API
(registro en https://thecatapi.com/).

```bash
cd api_gatos/backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Editar .env con valores propios (ver sección "Variables de entorno")


---

## Setup del backend

Requisitos: Python 3.12+, una API key gratuita de The Cat API
(registro en https://thecatapi.com/).

```bash
cd api_gatos/backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Editar .env con valores propios (ver sección "Variables de entorno")

Arrancar el servidor

bash
uvicorn app.main:app --reload
Escucha por defecto en http://127.0.0.1:8000
Documentación interactiva: http://127.0.0.1:8000/docs
Al arrancar, init_db() crea la tabla users si no existe (idempotente).
Nota: si editas .env mientras el servidor corre, reinicia uvicorn
(Ctrl+C y volver a lanzar). --reload recarga archivos .py pero no .env.

Variables de entorno (.env)

Variable	Requerida	Default	Descripción
SECRET_KEY	Sí	—	Clave para firmar JWT. Generar con python -c "import secrets; print(secrets.token_urlsafe(64))"
ALGORITHM	No	HS256	Algoritmo del JWT
ACCESS_TOKEN_EXPIRE_MINUTES	No	30	Duración del token en minutos
CAT_API_KEY	Sí	—	API key de The Cat API
DATABASE_PATH	No	./app.db	Ruta del archivo SQLite
⚠️ Nunca subas .env al repositorio. Está en .gitignore.

Endpoints

Autenticación

Método	Ruta	Auth	Body	Respuesta OK	Errores
POST	/auth/register	No	{nombre, apellido, email, password, password_confirm}	201 + UserOut	409 email duplicado, 422 validación
POST	/auth/login	No	{email, password}	200 + {access_token, token_type}	401 credenciales inválidas
GET	/auth/me	Bearer	—	200 + UserOut	401 token faltante/inválido/expirado
UserOut: { "id": int, "nombre": str, "apellido": str, "email": str }
(sin contraseña ni hash).

Gatos (proxy a The Cat API)

Todas requieren Authorization: Bearer <token>.

Método	Ruta	Descripción	Errores
GET	/api/cats/breeds	Lista todas las razas (~107)	401, 503
GET	/api/cats/search?q=<texto>	Busca razas por substring en el nombre	401, 422 (q vacío), 503
GET	/api/cats/breed/{breed_id}	Detalle de una raza por id (ej. sibe)	401, 404, 503
Cada raza incluye los campos originales de The Cat API más image_url
(construida a partir de reference_image_id; puede ser null).

Misceláneo

Método	Ruta	Descripción
GET	/	Healthcheck: {"ok": true}
Códigos de error

Los errores siguen el formato de FastAPI: {"detail": "..."}.

Código	Significado
401	Token faltante, inválido o expirado / credenciales incorrectas
404	Recurso no encontrado (ej. breed_id inexistente)
409	Conflicto (email ya registrado)
422	Validación fallida (Pydantic — campos faltantes, email inválido, contraseñas no coinciden)
503	The Cat API no responde o devuelve error
Flujo de autenticación

Registro: POST /auth/register → guarda el usuario con contraseña hasheada
(bcrypt) en SQLite. Email con restricción UNIQUE COLLATE NOCASE.
Login: POST /auth/login → valida credenciales → emite un JWT con
sub=user_id y exp (30 min por defecto).
Uso: el cliente envía Authorization: Bearer <token> en cada petición a
rutas protegidas. La dependencia get_current_user valida el JWT y carga el
usuario de la DB.
Expiración: al vencer el token, el backend responde 401; el cliente debe
limpiar el token y redirigir al login.

## Para correr el frontend:
python3 -m http.server 5500 --bind 127.0.0.1
