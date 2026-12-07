
from sqlalchemy import Column, Integer, String, ForeignKey, UniqueConstraint

from app.database.conexion import Base


class PermisoEmpleado(Base):
    __tablename__ = "permisos_empleado"

    id = Column(Integer, primary_key=True, index=True)

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id", ondelete="CASCADE"),
        nullable=False
    )

    permiso = Column(String(50), nullable=False)

    __table_args__ = (
        UniqueConstraint(
            "usuario_id",
            "permiso",
            name="uq_usuario_permiso"
        ),
    )
