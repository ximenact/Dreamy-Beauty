
from pydantic import BaseModel, EmailStr, Field, ConfigDict


class UsuarioAdminCrear(BaseModel):
    nombre: str = Field(min_length=2, max_length=35)
    apellido: str = Field(min_length=2, max_length=35)
    tipo_documento: str = Field(min_length=1, max_length=20)
    numero_documento: str = Field(min_length=5, max_length=15)
    direccion: str = Field(min_length=5, max_length=80)
    telefono: str = Field(min_length=7, max_length=10)
    correo: EmailStr = Field(max_length=80)
    password: str = Field(min_length=8, max_length=32)
    rol: str = Field(min_length=1, max_length=20)


class PermisosActualizar(BaseModel):
    permisos_denegados: list[str] = Field(default_factory=list)


class PermisoItem(BaseModel):
    clave: str
    nombre: str
    habilitado: bool


class PermisosRespuesta(BaseModel):
    usuario_id: int
    permisos: list[PermisoItem]


class UsuarioAdminRespuesta(BaseModel):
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
