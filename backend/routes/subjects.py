from fastapi import APIRouter,Depends,HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy import func

from models.subject import SubjectCreate,Subject,SubjectUpdate
from database.connection import get_db

router = APIRouter()

@router.post("/subjects",status_code=201)
def create_subject(subject: SubjectCreate,db: Session=Depends(get_db)):
    try:
        existing_subject = db.query(Subject).filter(
        func.lower(Subject.name) == subject.name.lower()
        ).first()

        if existing_subject:
            raise HTTPException(
                status_code=409,
                detail="This subject already exists. You can add tasks to the existing subject."
            )
        new_subject = Subject(
            name = subject.name,
            exam_date=subject.exam_date
            )
        
        db.add(new_subject)
        db.commit()
        db.refresh(new_subject)
        return {
            "message":"Subject Created Successfully",
            "Subject":new_subject
        }
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="DataBase error while creating SUBJECT"
        )

@router.get("/subjects")
def get_subjects(db: Session =Depends(get_db)):
    try:
        subjects = db.query(Subject).all()
        return { 
            "message":"All subjects fetched successfully",
            "Subjects":subjects
            }
    except SQLAlchemyError:
        raise HTTPException(
            status_code=500,
            detail="Database error while fetching subjects "
        )

@router.delete("/subjects/{subject_id}")
def delete_subject(subject_id:int ,db:Session = Depends(get_db)):
    try:
        subject = db.query(Subject).filter(subject_id == Subject.id).first()
        if subject is None:
            raise HTTPException(
                status_code=404,
                detail="Subject not found"
            )
        completed_tasks = [task for task in subject.tasks if task.completed]
        pending_tasks = [task for task in subject.tasks if  not task.completed]
        if pending_tasks:
            raise HTTPException(
                status_code=409,
                detail="Cannote delete subject because pending tasks exist"
            )
        for task in completed_tasks:
            db.delete(task)
        db.delete(subject)
        db.commit()
        return {
            "message":"Subject Deleted Successfully",
            "Subject_id":subject_id
        }
    except HTTPException:
        raise
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error while deleting subject"
        )

@router.put("/subjects/{subject_id}")
def update_subject(subject_id:int,subject_data:SubjectUpdate,db:Session=Depends(get_db)):
    subject = db.query(Subject).filter(subject_id==Subject.id).first()
    if subject is None:
        raise HTTPException(
            status_code=404,
            detail="Subject not Found"
        )
    try:
        subject.name = subject_data.name
        subject.exam_date = subject_data.exam_date

        db.commit()
        db.refresh(subject)

        return {
            "message": "Subject Updated Successfully",
            "subject": subject
        }

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error while updating subject"
        )

    

    