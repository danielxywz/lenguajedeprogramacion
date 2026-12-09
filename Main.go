package main

import (
	"fmt"
	"os"
	"strconv"
	"time"
)

func main() {
	if len(os.Args) < 2 {
		fmt.Println("No introdujo ningun comando. Comandos disponibles: add, list, update, delete, mark-in-progress, mark-done")
		return
	}
	comando := os.Args[1]

	switch comando {
	case "add":
		handleAdd(os.Args[2:])

	case "list":
		handleList(os.Args[2:])
	case "update":
		handleUpdate(os.Args[2:])
	case "delete":
		handleDelete(os.Args[2:])
	case "mark-in-progress":
		handleMarkProgress(os.Args[2:])
	case "mark-done":
		handleMarkDone(os.Args[2:])
	case "help":
		Help()
	default:
		fmt.Println("comando no reconocido: [", comando, "], lista de comandos: add, list, update, delete, mark-in-progress, mark-done")
	}
}

func handleAdd(args []string) {
	if len(args) < 1 {
		fmt.Println("No introdujo descripcion. Ejemplo: add \"descripcion\"")
		return
	}
	if len(args) > 1 {
		fmt.Println("Aviso: la descripción tiene espacios. Usa comillas:")
		fmt.Println("  add \"Comprar leche\"")
		return
	}
	tasks, err := LoadTasks()
	if err != nil {
		fmt.Println("Hubo un error al leer el archivo: ", err)
		return
	}
	newTask := NewTask(nextID(tasks), args[0])
	tasks = append(tasks, newTask)

	if err := SaveTasks(tasks); err != nil {
		fmt.Println("Hubo un error al guardar el archivo: ", err)
		return
	}
	fmt.Println("tarea guardada con exito: ", args[0])

}

func handleDelete(args []string) {
	if len(args) < 1 {
		fmt.Println("No introdujo id de la tarea. Ejemplo: delete \"id\"")
		return
	}
	task, err := LoadTasks()
	if err != nil {
		fmt.Println("Error al leer el archivo: ", err)
		return
	}
	id, err := strconv.Atoi(args[0])
	if err != nil {
		fmt.Println("Id no valido: ", args[0])
		return
	}

	nuevoSlice := []Task{}
	found := false

	for _, ta := range task {
		if ta.ID == id {
			found = true
			continue
		}
		nuevoSlice = append(nuevoSlice, ta)
	}

	if !found {
		fmt.Println("Tarea no encontrada")
		return
	}

	if err := SaveTasks(nuevoSlice); err != nil {
		fmt.Println("Error al guardar: ", err)
		return
	}
	fmt.Println("Tarea eliminada con exito")

}

func handleUpdate(args []string) {
	if len(args) < 2 {
		fmt.Println("Falta id y la nueva descripcion de la tarea")
		return
	}
	if len(args) > 2 {
		fmt.Println("Aviso: la descripción tiene espacios. Usa comillas:")
		fmt.Println("  update <id> \"nueva descripción\"")
		return
	}
	id, err := strconv.Atoi(args[0])
	if err != nil {
		fmt.Println("Id no valido: ", args[0])
		return
	}
	task, err := LoadTasks()
	if err != nil {
		fmt.Println("Error al leer el archivo JSON: ", err)
		return
	}
	found := false

	for i := range task {
		if task[i].ID == id {
			task[i].Description = args[1]
			task[i].UpdatedAt = time.Now()
			found = true
			break
		}
	}
	if !found {
		fmt.Println("ID no encontrado...")
		return
	}

	if err := SaveTasks(task); err != nil {
		fmt.Println("Hubo un error al guardar el archivo: ", err)
		return
	}
	fmt.Println("Tarea actualizada con exito")
}

func handleMarkDone(args []string) {
	if len(args) < 1 {
		fmt.Println("Falta anadir el id. Ejemplo: mark-done <id>")
		return
	}
	task, err := LoadTasks()
	if err != nil {
		fmt.Println("Hubo un error al leer el archivo JSON: ", err)
		return
	}
	id, err := strconv.Atoi(args[0])
	if err != nil {
		fmt.Println("Id no valido: ", args[0])
		return
	}

	found := false
	newStatus := "done"
	for i := range task {
		if task[i].ID == id {
			task[i].Status = newStatus
			task[i].UpdatedAt = time.Now()
			found = true
			break
		}
	}
	if !found {
		fmt.Println("Tarea no encontrada...")
		return
	}
	if err := SaveTasks(task); err != nil {
		fmt.Println("Error al guardar la tarea: ", err)
		return
	}
	fmt.Println("Status de la tarea actulizado a: ", newStatus)
}
func handleMarkProgress(args []string) {
	if len(args) < 1 {
		fmt.Println("Falta anadir el id. Ejemplo: mark-in-progress <id>")
		return
	}
	task, err := LoadTasks()
	if err != nil {
		fmt.Println("Hubo un error al leer el archivo JSON: ", err)
		return
	}
	id, err := strconv.Atoi(args[0])
	if err != nil {
		fmt.Println("Id no valido: ", args[0])
		return
	}

	found := false
	newStatus := "in-progress"
	for i := range task {
		if task[i].ID == id {
			task[i].Status = newStatus
			task[i].UpdatedAt = time.Now()
			found = true
			break
		}
	}
	if !found {
		fmt.Println("Tarea no encontrada...")
		return
	}
	if err := SaveTasks(task); err != nil {
		fmt.Println("Error al guardar la tarea: ", err)
		return
	}
	fmt.Println("Status de la tarea actulizado a: ", newStatus)
}

func handleList(args []string) {
	task, err := LoadTasks()
	if err != nil {
		fmt.Println("Error al leer el archivo: ", err)
		return
	}
	if len(task) == 0 {
		fmt.Println("No hay tareas por mostrar")
		return
	}
	filtro := ""
	if len(args) > 0 {
		filtro = args[0]
	}
	switch filtro {
	case "todo", "in-progress", "done", "":
	default:
		fmt.Println("Comando no reconocido. Debe usar el comando todo, done, in-progress o dejar vacio para ver las tareas guardadas")
		return
	}
	contador := 0

	for _, ta := range task {
		if filtro != "" && ta.Status != filtro {
			continue
		}
		fmt.Printf("%-4d  %-30s  %-12s  %s\n", ta.ID, ta.Description, ta.Status, ta.CreatedAt.Format("2006-01-02 15:04"))
		contador++
	}

	if contador == 0 {
		fmt.Println("No existen registros esa tarea.")
	}

}
func Help() {
	fmt.Println("Uso: task-tracker <comando> [argumentos]")
	fmt.Println("Comandos disponibles:")
	fmt.Println("  add \"descripción\"              Agrega una tarea nueva")
	fmt.Println("  list \"todo\" \"in-progress\" \"done\"   Lista tareas (filtro opcional, puede dejar sin filtro)")
	fmt.Println("  update <id> \"descripción\"      Actualiza la descripción")
	fmt.Println("  delete <id>                    Elimina una tarea")
	fmt.Println("  mark-in-progress <id>          Marca como en progreso")
	fmt.Println("  mark-done <id>                 Marca como completada")
	fmt.Println("  help                           Muestra esta ayuda")
}
