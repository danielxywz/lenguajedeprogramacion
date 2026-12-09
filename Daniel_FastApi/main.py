from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def inicio():
    return {"mensaje": "Hola mi api esta funcionado"}

@app.get("/usuario/{usuario_id}")
def obtener_usuario(usuario_id: int):
    return {"usuario_id": usuario_id, "nombre": "ana"}