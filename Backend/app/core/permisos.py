
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.permiso_empleado import PermisoEmpleado


PERMISOS_DISPONIBLES = {
    "ver_pedidos": "Ver pedidos",
    "cambiar_estado_pedidos": "Cambiar estado de pedidos",
    "ver_conversaciones": "Ver conversaciones",
    "responder_conversaciones": "Responder conversaciones",
}


def tiene_permiso(db: Session, usuario, permiso: str) -> bool:
    if usuario.rol == "administrador":
        return True

    if usuario.rol != "empleado":
        return False

    if permiso not in PERMISOS_DISPONIBLES:
        return False

    permiso_denegado = db.query(PermisoEmpleado).filter(
        PermisoEmpleado.usuario_id == usuario.id,
        PermisoEmpleado.permiso == permiso
    ).first()

    return permiso_denegado is None


def verificar_permiso(db: Session, usuario, permiso: str):
    if not tiene_permiso(db, usuario, permiso):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para realizar esta acción"
        )
