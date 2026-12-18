import sqlite3
from ..database import get_connection
from ..schemas.user import UserCreate, UserLogin
from ..security import create_access_token, hash_password, verify_password


class EmailAlreadyExists(Exception):
    pass


class InvalidCredentials(Exception):
    pass


class UserNotFound(Exception):
    pass


def register_user(user: UserCreate) -> dict:
    conn = get_connection()
    try:
        existing = conn.execute(
            "SELECT id FROM users WHERE email = ?", (user.email,)
        ).fetchone()
        if existing:
            raise EmailAlreadyExists()

        password_hash = hash_password(user.password)
        try:
            cur = conn.execute(
                "INSERT INTO users (nombre, apellido, email, password_hash) VALUES (?, ?, ?, ?)",
                (user.nombre, user.apellido, user.email, password_hash),
            )
            conn.commit()
        except sqlite3.IntegrityError:
            # Por si otro request registró el mismo email entre el SELECT y el INSERT
            raise EmailAlreadyExists()

        row = conn.execute(
            "SELECT id, nombre, apellido, email FROM users WHERE id = ?",
            (cur.lastrowid,),
        ).fetchone()
        return dict(row)
    finally:
        conn.close()


def login_user(user: UserLogin) -> dict:
    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT id, password_hash FROM users WHERE email = ?", (user.email,)
        ).fetchone()

        # Mismo error para email inexistente o clave mala, así no filtramos qué existe
        if row is None or not verify_password(user.password, row["password_hash"]):
            raise InvalidCredentials()

        token = create_access_token(row["id"])
        return {"access_token": token, "token_type": "bearer"}
    finally:
        conn.close()


def get_user_by_id(user_id: int) -> dict:
    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT id, nombre, apellido, email FROM users WHERE id = ?",
            (user_id,),
        ).fetchone()
        if row is None:
            raise UserNotFound()
        return dict(row)
    finally:
        conn.close()
