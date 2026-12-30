from fastapi import APIRouter,HTTPException
from pydantic import BaseModel
from datetime import date
from services.gemini import client
from google.genai.errors import ServerError


router = APIRouter()

class StudyPlanRequest(BaseModel):
    subject: str
    dailyHours: float
    level: str
    examdate: date
    differencee: int
    weakTopics: str
    topics: str


@router.post("/ai/generate-plan")
def generate_study_plan(data: StudyPlanRequest):
    prompt = f"""
    You are an expert AI study planner.
    Create a personalized study plan using the following student information:
    Subject: {data.subject}
    Daily Study Hours: {data.dailyHours}
    Study Level: {data.level}
    Exam Date: {data.examdate}
    Remaining Days: {data.differencee}
    Topics: {data.topics}
    Weak Topics: {data.weakTopics}

    Instructions:
    
    1. Create a personalized study plan.
    2. Divide daily study hours into:
       - Concepts: 50%
       - Practice: 25%
       - Revision: 25%
    3. Give extra attention to weak topics.
    4. Prioritize topics according to the remaining exam days.
    5. Explain what the student should study each day.
    6. Use simple English suitable for the student's level.
    7. Include practice questions and revision activities.
    8. Do not invent topics outside the provided syllabus.
    9. Use very simple English. Explain everything using easy words that a beginner can understand.
    10. Keep explanations short, clear, and practical. Avoid unnecessary paragraphs.
    11. Create exactly the number of study days specified by Remaining Days.
    12. If only 1 day remains, create a 1-day crash study plan. Never create a 7-day plan.
    13. Focus only on the topics provided in the syllabus. Do not introduce unrelated topics.
    14. Give extra practice to weak topics that are also part of the syllabus.
    15. Use clear headings, short bullet points, and numbered steps.
    16. Use clean Markdown formatting. Do not put backslashes before Markdown symbols.
    17. Do not use HTML tags or HTML entities.
    18. Avoid complicated technical words unless they are part of the syllabus. Explain technical words in simple English.
    19. Do not repeat the same advice in multiple sections.
    20. Make the study plan realistic for the available time.
    """
    try:
        response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt
        )
        

        return{
            "message":"AI Study Plan Generated Successfully",
            "study_plan": response.text
        }
    except ServerError:
        raise HTTPException(
            status_code=503,
            detail="AI service is temporarily unavailable. Please try again in a few moments."
        )

    