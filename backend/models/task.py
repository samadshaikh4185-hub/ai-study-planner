from pydantic import BaseModel,Field,StringConstraints,StrictBool
from typing import Annotated
from sqlalchemy import Column,Integer,String,Boolean,text
from database.connection import Base

class TaskCreate(BaseModel):
    title:Annotated[
        str,
        StringConstraints(
            strip_whitespace=True,
            min_length=1,
            max_length=100
        )
    ]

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