
import os
from datetime import datetime, timedelta, timezone

from dotenv import load_dotenv
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.database.conexion import obtener_db
from app.repositories import usuario_repository

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30")
)

if not SECRET_KEY:
    raise ValueError("Falta configurar SECRET_KEY en el archivo .env")

esquema_bearer = HTTPBearer()


def crear_token(datos: dict):
    contenido = datos.copy()

    expiracion = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    contenido.update({"exp": expiracion})

    return jwt.encode(
        contenido,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


def obtener_usuario_actual(
    credenciales: HTTPAuthorizationCredentials = Depends(esquema_bearer),
    db: Session = Depends(obtener_db)
):
    excepcion = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="No se pudo validar la sesión.",
        headers={"WWW-Authenticate": "Bearer"}
    )

    try:
        contenido = jwt.decode(
            credenciales.credentials,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        usuario_id = contenido.get("sub")

        if usuario_id is None:
            raise excepcion

        usuario_id = int(usuario_id)

    except (JWTError, ValueError, TypeError):
        raise excepcion

    usuario = usuario_repository.obtener_por_id(db, usuario_id)

    if not usuario or not usuario.activo:
        raise excepcion

    return usuario
