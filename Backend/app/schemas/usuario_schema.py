
from pydantic import BaseModel, EmailStr, Field, ConfigDict


class UsuarioRegistro(BaseModel):
    nombre: str = Field(min_length=2, max_length=35)
    apellido: str = Field(min_length=2, max_length=35)
    tipo_documento: str = Field(min_length=1, max_length=20)
    numero_documento: str = Field(min_length=5, max_length=15)
    direccion: str = Field(min_length=5, max_length=80)
    telefono: str = Field(min_length=7, max_length=10)
    correo: EmailStr = Field(max_length=80)
    password: str = Field(min_length=8, max_length=32)


class UsuarioActualizar(BaseModel):
    nombre: str = Field(min_length=2, max_length=35)
    apellido: str = Field(min_length=2, max_length=35)
    tipo_documento: str = Field(min_length=1, max_length=20)
    numero_documento: str = Field(min_length=5, max_length=15)
    direccion: str = Field(min_length=5, max_length=80)
    telefono: str = Field(min_length=7, max_length=10)
    correo: EmailStr = Field(max_length=80)


class UsuarioRespuesta(BaseModel):
    id: int
    nombre: str
    apellido: str
    tipo_documento: str
    numero_documento: str
    direccion: str
    telefono: str
    correo: EmailStr
    rol: str
    activo: bool

    model_config = ConfigDict(from_attributes=True)


class UsuarioLogin(BaseModel):
    correo: EmailStr
    password: str


class TokenRespuesta(BaseModel):
    access_token: str
    token_type: str
    usuario: UsuarioRespuesta


class UsuarioAdminActualizar(BaseModel):
    nombre: str = Field(min_length=2, max_length=35)
    apellido: str = Field(min_length=2, max_length=35)
    tipo_documento: str = Field(min_length=1, max_length=20)
    numero_documento: str = Field(min_length=5, max_length=15)
    direccion: str = Field(min_length=5, max_length=80)
    telefono: str = Field(min_length=7, max_length=10)
    correo: EmailStr = Field(max_length=80)


class UsuarioRolActualizar(BaseModel):
    rol: str = Field(min_length=1, max_length=20)


class UsuarioEstadoActualizar(BaseModel):
    activo: bool
