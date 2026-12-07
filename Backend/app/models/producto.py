
from sqlalchemy import Column, Integer, String, Boolean, Numeric, DateTime
from sqlalchemy.sql import func

from app.database.conexion import Base


class Producto(Base):
    __tablename__ = "productos"

    id = Column(Integer, primary_key=True, index=True)

    nombre = Column(String(50), nullable=False)

    categoria = Column(String(30), nullable=False)

    precio = Column(Numeric(12, 2), nullable=False)

    imagen = Column(String(500), nullable=True)

    descripcion = Column(String(250), nullable=True)

    stock = Column(Integer, default=0, nullable=False)

    activo = Column(Boolean, default=True, nullable=False)

    fecha_creacion = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
