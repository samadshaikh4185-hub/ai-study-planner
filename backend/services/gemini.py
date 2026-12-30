from google import genai
import os
from pathlib import Path
from dotenv import load_dotenv

env_path = Path(__file__).resolve().parents[1] /".env"
load_dotenv(env_path)
api_key = os.getenv("GEMINI_API_KEY")


client = genai.Client(api_key=api_key)

