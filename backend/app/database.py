from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker
from datetime import datetime


DATABASE_URL = "sqlite:///./disasterlens.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base = declarative_base()

class Incident(Base):
    __tablename__ = "incidents"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(160), nullable=False)
    disaster_type = Column(String(40), nullable=False)
    severity = Column(String(30), nullable=False, default="Moderate")
    status = Column(String(30), nullable=False, default="Reported")
    description = Column(String(1000), default="")
    location = Column(String(200), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    contact = Column(String(80), default="")
    created_at = Column(DateTime, default=datetime.utcnow)


class RecoveryAssessment(Base):
    __tablename__ = "recovery_assessments"
    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, nullable=True)
    location = Column(String(200), nullable=False)
    disaster_type = Column(String(40), nullable=False)
    people_affected = Column(Integer, nullable=False, default=0)
    houses_damaged = Column(Integer, nullable=False, default=0)
    infrastructure_damage = Column(String(500), default="Not assessed")
    relief_status = Column(String(50), default="Assessment pending")
    recovery_notes = Column(String(2000), default="")
    created_at = Column(DateTime, default=datetime.utcnow)



# Create both incident and recovery tables after all models are registered.
Base.metadata.create_all(bind=engine)
