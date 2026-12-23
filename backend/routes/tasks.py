from fastapi import APIRouter,Depends,HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from models.subject import Subject
from models.task import TaskCreate,Task,TaskUpdate
from database.connection import get_db
router = APIRouter()

@router.get("/tasks")
def get_tasks(db:Session = Depends(get_db)):
    try:
        tasks = db.query(Task).all()
        return {"message":"All tasks fetched successfully",
                "tasks":tasks
        }
    except SQLAlchemyError:
        raise HTTPException(
            status_code=500,
            detail="Database Error while fetching tasks"
        )

@router.post("/tasks",status_code=201)
def create_task(task:TaskCreate,db:Session = Depends(get_db)):
    try:
        subject = db.query(Subject).filter(
            Subject.id == task.subject_id
        ).first()

        if subject is None:
            raise HTTPException(
                status_code=404,
                detail="Subject not found"
            )
        new_task= Task(
            title=task.title,
            subject_id = task.subject_id
            )
        db.add(new_task)
        db.commit()
        db.refresh(new_task)
        return{
            "message":"Task Created Successfully",
            "task":new_task
        }
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error while creating task"
        )

# @router.put("/tasks/{task_id}")
# def update_task(task_id:int,task:TaskCreate):
#     return{
#         "message":"Task Updated Successfully",
#         "task_id":task_id,
#         "task":task
#    }


@router.delete("/tasks/{task_id}")
def delete_task(task_id:int,db:Session=Depends(get_db)):
    try:
        task = db.query(Task).filter(Task.id == task_id).first()

        if task is None:
            raise HTTPException(
                status_code=404,
                detail="Task not found"    
            )
        db.delete(task)
        db.commit()
        return{
            "message":"task deleted successfully",
            "deleted_task":task_id
        }
    except HTTPException:
        raise

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database erro while deleting task"
        )

    
@router.put("/tasks/{task_id}")
def update_task(task_id:int,task_data:TaskUpdate,db:Session=Depends(get_db)):
    try:
        task =db.query(Task).filter(Task.id==task_id).first()

        if task is None:
            raise HTTPException(status_code=404, detail="Task NOT Found")

        task.completed = task_data.completed

        db.commit()
        db.refresh(task)

        return{
            "message":"Task Updated Successfully",
            "task":task
        }
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error while updating task"
        )