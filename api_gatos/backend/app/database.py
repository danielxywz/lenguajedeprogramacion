"""Conexión a SQLite y aplicación del esquema."""
import sqlite3
from pathlib import Path
from .config import DATABASE_PATH


def get_connection() -> sqlite3.Connection:
    """Abre una nueva conexión a SQLite configurada con Row factory."""
    conn = sqlite3.connect(DATABASE_PATH)
    # row_factory = sqlite3.Row permite acceder por nombre: row["email"] además de row[0]
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Lee schema.sql y lo ejecuta. CREATE TABLE IF NOT EXISTS = idempotente."""
    schema_path = Path(__file__).parent / "schema.sql"
    sql = schema_path.read_text(encoding="utf-8")
    conn = get_connection()
    try:
        conn.executescript(sql)
        conn.commit()
    finally:
        conn.close()