#Configuraciones del proyeto
import os
from dotenv import load_dotenv

load_dotenv()

def _get_required(name:str) -> str:
    get_env = os.getenv(name)

    if get_env is None:
        raise RuntimeError (f"Ocurrio un error leyendo variables del entorno: {name}")

    return get_env

SECRET_KEY: str = _get_required("SECRET_KEY")
ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))
CAT_API_KEY: str = _get_required("CAT_API_KEY")
DATABASE_PATH: str = os.getenv("DATABASE_PATH", "./app.db")


