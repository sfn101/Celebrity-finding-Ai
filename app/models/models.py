from sqlalchemy import create_engine, Column, Integer, String, Boolean, ARRAY, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from datetime import datetime
from dotenv import load_dotenv

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    username = Column(String, unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login = Column(DateTime)

class Celebrity(Base):
    __tablename__ = "celebrities"
    id = Column(Integer, primary_key=True)
    nickname = Column(String)
    first_name = Column(String)
    last_name = Column(String)
    age = Column(String)
    date_of_birth = Column(String)
    description = Column(String)
    images = Column(ARRAY(String))
    known_for = Column(ARRAY(String))
    fictional_character = Column(Boolean)
    actor_name = Column(String)
    from_work = Column(String)
    instagram = Column(String)
    twitter = Column(String)
    facebook = Column(String)
    last_updated = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

# Database setup
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
