"""Endpoints de autenticación: registro, login y perfil."""
import sqlite3
from fastapi import APIRouter, Depends, HTTPException, status
from ..database import get_connection
from ..dependencies import get_current_user
from ..schemas import Token, UserCreate, UserLogin, UserOut
from ..security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(user: UserCreate):
    """Registra un usuario nuevo. 201 si OK, 409 si email duplicado."""
    conn = get_connection()
    try:
        # Pre-check: email duplicado
        existing = conn.execute(
            "SELECT id FROM users WHERE email = ?", (user.email,)
        ).fetchone()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="El email ya está registrado",
            )

        password_hash = hash_password(user.password)
        try:
            cur = conn.execute(
                """INSERT INTO users (nombre, apellido, email, password_hash)
                   VALUES (?, ?, ?, ?)""",
                (user.nombre, user.apellido, user.email, password_hash),
            )
            conn.commit()
        except sqlite3.IntegrityError:
            # Race condition: otro usuario registró el mismo email entre el SELECT y el INSERT
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="El email ya está registrado",
            )

        row = conn.execute(
            "SELECT id, nombre, apellido, email FROM users WHERE id = ?",
            (cur.lastrowid,),
        ).fetchone()
        return dict(row)
    finally:
        conn.close()


@router.post("/login", response_model=Token)
def login(user: UserLogin):
    """Valida credenciales y devuelve un JWT. 401 si credenciales inválidas."""
    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT id, password_hash FROM users WHERE email = ?", (user.email,)
        ).fetchone()

        # Mismo mensaje para email inexistente y contraseña incorrecta (no filtra qué existe)
        if row is None or not verify_password(user.password, row["password_hash"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Credenciales inválidas",
            )

        token = create_access_token(row["id"])
        return {"access_token": token, "token_type": "bearer"}
    finally:
        conn.close()


@router.get("/me", response_model=UserOut)
def me(current_user: dict = Depends(get_current_user)):
    """Devuelve los datos del usuario autenticado. Requiere token."""
    return current_user