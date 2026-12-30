from fastapi import FastAPI
from routes.tasks import router as tasks_router
from routes.subjects import router as subjects_router
from routes.ai import router as ai_router
from database.connection import engine,Base
from models.task import Task
from models.subject import Subject
from fastapi.middleware.cors import CORSMiddleware
Base.metadata.create_all(bind=engine)


app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(tasks_router)
app.include_router(subjects_router)
app.include_router(ai_router)

@app.get("/")
def home():
    return {"message":"Ai Study Planner Backend is Running"}

@app.get("/test-db")
def test_db():
    with engine.connect() as connection:
        return{"message":"PostgreSQL Connected Successfully!"}