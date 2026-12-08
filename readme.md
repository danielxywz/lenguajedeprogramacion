# Task Tracker CLI

Aplicación de línea de comandos (CLI) escrita en **Go** para gestionar tareas personales. Permite agregar, listar, actualizar, eliminar y cambiar el estado de tareas, persistiendo todo en un archivo JSON local.

Proyecto desarrollado como ejercicio de práctica de Go: manejo de argumentos de línea de comandos, lectura/escritura de archivos, serialización JSON, y organización de código en funciones y paquete único.

Desarrollado por:
Rabih Bazi 31.541.610 307C1
Augusto Vielma 32.460.793 307C1
Daniela Velasquez 31.568.042 307C1
Daniel Rodriguez 32.796.984 307C1

---

## Requisitos

- **Go 1.21 o superior** (usa `errors.Is`, `os.ReadFile`, `encoding/json`).
- No requiere librerías externas. Todo usa la librería estándar de Go.

Verifica tu versión de Go con:

    go version

---

## Ejecución

Desde la carpeta del proyecto:

    go run . <comando> [argumentos]

Si prefieres compilar un binario:

    go build -o tasktracker
    ./tasktracker <comando> [argumentos]

---

## Comandos disponibles

### `add` — Agregar una tarea

    go run . add "Comprar leche"
    go run . add "Estudiar Go"

Crea una tarea nueva con estado `todo`. **Las descripciones con espacios deben ir entre comillas dobles.** Si no se usan comillas, la descripción se corta en la primera palabra.

### `list` — Listar tareas

    go run . list                    # todas
    go run . list todo               # solo pendientes
    go run . list in-progress        # solo en progreso
    go run . list done               # solo completadas

Muestra `id`, descripción, estado y fecha de creación en formato tabla.

### `update` — Actualizar la descripción

    go run . update 1 "Comprar leche y pan"

Cambia la descripción de la tarea con ese `id` y actualiza su campo `updatedAt`.

### `delete` — Eliminar una tarea

    go run . delete 2

Elimina la tarea con ese `id` del archivo. Si el `id` no existe, no modifica nada.

### `mark-in-progress` — Marcar como en progreso

    go run . mark-in-progress 1

### `mark-done` — Marcar como completada

    go run . mark-done 1

### `help` — Mostrar ayuda

    go run . help

---

## Almacenamiento

Las tareas se guardan en **`tasks.json`** en el directorio desde donde se ejecuta el programa. El archivo se crea automáticamente en la primera operación que lo necesite.

Ejemplo de contenido:

```json
[
  {
    "id": 1,
    "description": "Comprar leche",
    "status": "todo",
    "createdAt": "2025-12-08T09:56:28.289923-04:00",
    "updatedAt": "2025-12-08T09:56:28.289923-04:00"
  }
]