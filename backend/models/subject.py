from sqlalchemy import Column, Integer, String, Date
from database.connection import Base
from datetime import date
from pydantic import BaseModel,StringConstraints,Field
from typing import Annotated
from sqlalchemy.orm import relationship



class SubjectCreate(BaseModel):
    name:Annotated[
            str,
            StringConstraints(
                strip_whitespace=True,
                min_length=1,
                max_length=100
            )
        ]
    exam_date: date

class SubjectUpdate(BaseModel):
    name:Annotated[
        str,
        StringConstraints(
            strip_whitespace=True,
            min_length=1,
            max_length=100
        )
    ]
    exam_date:date
class Subject(Base):
    __tablename__ = "subjects"

    id = Column(Integer,primary_key=True,index=True)
    name = Column(String(100),nullable=False)
    exam_date = Column(Date,nullable=False)
    tasks = relationship("Task",back_populates="subject")