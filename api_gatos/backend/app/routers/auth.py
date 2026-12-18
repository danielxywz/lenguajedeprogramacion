from fastapi import APIRouter, Depends, HTTPException, status
from ..dependencies import get_current_user
from ..schemas.user import Token, UserCreate, UserLogin, UserOut
from ..services import auth_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(user: UserCreate):
    try:
        return auth_service.register_user(user)
    except auth_service.EmailAlreadyExists:
        raise HTTPException(status.HTTP_409_CONFLICT, "El email ya está registrado")


@router.post("/login", response_model=Token)
def login(user: UserLogin):
    try:
        return auth_service.login_user(user)
    except auth_service.InvalidCredentials:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Credenciales inválidas")


@router.get("/me", response_model=UserOut)
def me(current_user: dict = Depends(get_current_user)):
    return current_user
