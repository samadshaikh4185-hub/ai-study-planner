from pydantic import BaseModel,Field,StringConstraints,StrictBool
from typing import Annotated
from sqlalchemy import Column,Integer,String,Boolean,text,ForeignKey
from database.connection import Base
from sqlalchemy.orm import relationship

class TaskCreate(BaseModel):
    title:Annotated[
        str,
        StringConstraints(
            strip_whitespace=True,
            min_length=1,
            max_length=100
        )
    ]
    subject_id:int

class TaskUpdate(BaseModel):
    completed: StrictBool

class Task(Base):
    __tablename__="tasks"
    id = Column(Integer,primary_key=True, index=True)
    title = Column(String(100),nullable=False)
    completed = Column(
        Boolean, 
        default=False,
        server_default=text("false")
    )
    subject_id = Column(Integer,ForeignKey("subjects.id"),nullable=False)
    subject = relationship("Subject",back_populates="tasks")
