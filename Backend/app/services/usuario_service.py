import os
import smtplib
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage

from fastapi import HTTPException, status
from jose import JWTError, jwt
from pwdlib import PasswordHash
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.repositories import usuario_repository

password_hash = PasswordHash.recommended()


def registrar_usuario(db: Session, datos):
    correo = str(datos.correo).lower().strip()
    documento = datos.numero_documento.strip()

    if usuario_repository.obtener_por_correo(db, correo):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Este correo ya está registrado."
        )

    if usuario_repository.obtener_por_documento(db, documento):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Este número de documento ya está registrado."
        )

    nuevo_usuario = {
        "nombre": datos.nombre.strip(),
        "apellido": datos.apellido.strip(),
        "tipo_documento": datos.tipo_documento.strip(),
        "numero_documento": documento,
        "direccion": datos.direccion.strip(),
        "telefono": datos.telefono.strip(),
        "correo": correo,
        "password_hash": password_hash.hash(datos.password),
        "rol": "cliente",
        "activo": True
    }

    try:
        return usuario_repository.crear(db, nuevo_usuario)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El correo o documento ya está registrado."
        )


def autenticar_usuario(db: Session, correo: str, password: str):
    correo = correo.lower().strip()
    usuario = usuario_repository.obtener_por_correo(db, correo)

    if not usuario or not password_hash.verify(
        password, usuario.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Correo o contraseña incorrectos."
        )

    if not usuario.activo:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Esta cuenta está desactivada."
        )

    return usuario


def actualizar_perfil(db: Session, usuario, datos):
    correo = str(datos.correo).lower().strip()
    documento = datos.numero_documento.strip()

    usuario_correo = usuario_repository.obtener_por_correo(
        db, correo
    )

    if usuario_correo and usuario_correo.id != usuario.id:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Este correo ya está registrado por otro usuario."
        )

    usuario_documento = usuario_repository.obtener_por_documento(
        db, documento
    )

    if usuario_documento and usuario_documento.id != usuario.id:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Este número de documento ya está registrado."
        )

    nuevos_datos = {
        "nombre": datos.nombre.strip(),
        "apellido": datos.apellido.strip(),
        "tipo_documento": datos.tipo_documento.strip(),
        "numero_documento": documento,
        "direccion": datos.direccion.strip(),
        "telefono": datos.telefono.strip(),
        "correo": correo
    }

    try:
        return usuario_repository.actualizar(
            db,
            usuario,
            nuevos_datos
        )
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="No fue posible actualizar los datos. Verifica el correo y documento."
        )


def enviar_correo_recuperacion(destinatario: str, enlace: str):
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USER")
    smtp_password = os.getenv("SMTP_PASSWORD")
    remitente = os.getenv("SMTP_FROM", smtp_user)

    if not all([smtp_host, smtp_user, smtp_password, remitente]):
        raise HTTPException(
            status_code=503,
            detail="El servicio de correo no está configurado."
        )

    mensaje = EmailMessage()
    mensaje["Subject"] = "Recuperación de contraseña - Dreamy Beauty"
    mensaje["From"] = remitente
    mensaje["To"] = destinatario

    mensaje.set_content(
        f"""Hola,

Recibimos una solicitud para restablecer la contraseña de tu cuenta
de Dreamy Beauty.

Para crear una contraseña nueva, abre este enlace:

{enlace}

Este enlace es válido durante 15 minutos y solo puede utilizarse una vez.

Si no solicitaste este cambio, puedes ignorar este correo.

Dreamy Beauty
"""
    )

    try:
        with smtplib.SMTP(smtp_host, smtp_port) as servidor:
            servidor.starttls()
            servidor.login(smtp_user, smtp_password)
            servidor.send_message(mensaje)
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="No fue posible enviar el correo de recuperación."
        )


def solicitar_recuperacion(db: Session, correo: str):
    correo = correo.lower().strip()
    usuario = usuario_repository.obtener_por_correo(db, correo)

    if not usuario or not usuario.activo:
        return {
            "mensaje": "Si el correo está registrado, recibirás instrucciones para recuperar tu cuenta."
        }

    secret_key = os.getenv("SECRET_KEY")
    algorithm = os.getenv("ALGORITHM", "HS256")
    frontend_url = os.getenv(
        "FRONTEND_URL",
        "http://localhost:5173"
    ).rstrip("/")

    if not secret_key:
        raise HTTPException(
            status_code=500,
            detail="No está configurada la clave de seguridad."
        )

    expiracion = datetime.now(timezone.utc) + timedelta(minutes=15)

    contenido = {
        "sub": str(usuario.id),
        "purpose": "password_reset",
        "exp": expiracion,
        "pwd": usuario.password_hash
    }

    token = jwt.encode(contenido, secret_key, algorithm=algorithm)
    enlace = f"{frontend_url}/restablecer-contrasena?token={token}"

    enviar_correo_recuperacion(usuario.correo, enlace)

    return {
        "mensaje": "Si el correo está registrado, recibirás instrucciones para recuperar tu cuenta."
    }


def restablecer_contrasena(db: Session, token: str, nueva_password: str):
    secret_key = os.getenv("SECRET_KEY")
    algorithm = os.getenv("ALGORITHM", "HS256")

    try:
        contenido = jwt.decode(
            token,
            secret_key,
            algorithms=[algorithm]
        )

        if contenido.get("purpose") != "password_reset":
            raise ValueError("Token incorrecto.")

        usuario_id = int(contenido["sub"])

    except (JWTError, ValueError, TypeError, KeyError):
        raise HTTPException(
            status_code=400,
            detail="El enlace de recuperación no es válido o ha caducado."
        )

    usuario = usuario_repository.obtener_por_id(db, usuario_id)

    if not usuario or not usuario.activo:
        raise HTTPException(
            status_code=400,
            detail="No se pudo recuperar esta cuenta."
        )

    if contenido.get("pwd") != usuario.password_hash:
        raise HTTPException(
            status_code=400,
            detail="Este enlace ya fue utilizado o ha caducado."
        )

    usuario.password_hash = password_hash.hash(nueva_password)
    db.commit()

    return {
        "mensaje": "Tu contraseña fue actualizada correctamente."
    }