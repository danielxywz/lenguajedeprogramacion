"""Modelos Pydantic para validación de entrada/salida de la API."""
from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator


class UserCreate(BaseModel):
    """Datos que llegan en POST /auth/register."""
    nombre: str = Field(..., min_length=1, max_length=50)
    apellido: str = Field(..., min_length=1, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=64)
    password_confirm: str = Field(..., min_length=8, max_length=64)

    @field_validator("nombre", "apellido")
    @classmethod
    def strip_and_validate(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("El campo no puede estar vacío")
        return v

    @model_validator(mode="after")
    def check_passwords_match(self):
        if self.password != self.password_confirm:
            raise ValueError("Las contraseñas no coinciden")
        return self


class UserOut(BaseModel):
    """Datos de usuario que se DEVUELVEN al cliente (nunca incluye password)."""
    id: int
    nombre: str
    apellido: str
    email: str


class UserLogin(BaseModel):
    """Datos que llegan en POST /auth/login."""
    email: EmailStr
    password: str


class Token(BaseModel):
    """Respuesta de POST /auth/login."""
    access_token: str
    token_type: str = "bearer"