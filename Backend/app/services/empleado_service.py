
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from pwdlib import PasswordHash

from app.models.usuario import Usuario
from app.models.permiso_empleado import PermisoEmpleado
from app.core.permisos import PERMISOS_DISPONIBLES


password_hash = PasswordHash.recommended()

ROLES_PERMITIDOS = {"administrador", "empleado", "cliente"}


def verificar_administrador(usuario):
    if usuario.rol != "administrador":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permisos de administrador"
        )


def crear_usuario_admin(db: Session, datos, administrador):
    verificar_administrador(administrador)

    rol = datos.rol.strip().lower()

    if rol not in ROLES_PERMITIDOS:
        raise HTTPException(
            status_code=400,
            detail="El rol seleccionado no es válido"
        )

    correo = str(datos.correo).lower().strip()
    documento = datos.numero_documento.strip()

    if db.query(Usuario).filter(Usuario.correo == correo).first():
        raise HTTPException(
            status_code=409,
            detail="Este correo ya está registrado"
        )

    if db.query(Usuario).filter(
        Usuario.numero_documento == documento
    ).first():
        raise HTTPException(
            status_code=409,
            detail="Este documento ya está registrado"
        )

    nuevo_usuario = Usuario(
        nombre=datos.nombre.strip(),
        apellido=datos.apellido.strip(),
        tipo_documento=datos.tipo_documento.strip(),
        numero_documento=documento,
        direccion=datos.direccion.strip(),
        telefono=datos.telefono.strip(),
        correo=correo,
        password_hash=password_hash.hash(datos.password),
        rol=rol,
        activo=True
    )

    db.add(nuevo_usuario)
    db.commit()
    db.refresh(nuevo_usuario)

    return nuevo_usuario


def obtener_permisos_usuario(db: Session, usuario_id: int, administrador):
    verificar_administrador(administrador)

    usuario = db.query(Usuario).filter(
        Usuario.id == usuario_id
    ).first()

    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    if usuario.rol != "empleado":
        raise HTTPException(
            status_code=400,
            detail="Los permisos individuales solo se administran para empleados"
        )

    denegados = {
        registro.permiso
        for registro in db.query(PermisoEmpleado).filter(
            PermisoEmpleado.usuario_id == usuario_id
        ).all()
    }

    return {
        "usuario_id": usuario_id,
        "permisos": [
            {
                "clave": clave,
                "nombre": nombre,
                "habilitado": clave not in denegados
            }
            for clave, nombre in PERMISOS_DISPONIBLES.items()
        ]
    }


def actualizar_permisos_usuario(
    db: Session,
    usuario_id: int,
    permisos_denegados: list[str],
    administrador
):
    verificar_administrador(administrador)

    usuario = db.query(Usuario).filter(
        Usuario.id == usuario_id
    ).first()

    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    if usuario.rol != "empleado":
        raise HTTPException(
            status_code=400,
            detail="Solo puedes modificar los permisos individuales de empleados"
        )

    permisos_denegados = set(permisos_denegados)

    desconocidos = permisos_denegados - set(PERMISOS_DISPONIBLES.keys())

    if desconocidos:
        raise HTTPException(
            status_code=400,
            detail=f"Permisos no reconocidos: {', '.join(sorted(desconocidos))}"
        )

    try:
        db.query(PermisoEmpleado).filter(
            PermisoEmpleado.usuario_id == usuario_id
        ).delete(synchronize_session=False)

        for permiso in permisos_denegados:
            db.add(
                PermisoEmpleado(
                    usuario_id=usuario_id,
                    permiso=permiso
                )
            )

        db.commit()

    except Exception:
        db.rollback()
        raise

    return obtener_permisos_usuario(db, usuario_id, administrador)
