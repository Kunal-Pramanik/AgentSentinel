import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Retrieve Groq API key
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

# Validate configuration
if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY is missing. Check your .env file.")

ADMIN_API_KEY = os.getenv("ADMIN_API_KEY")

if not ADMIN_API_KEY:
    raise ValueError("ADMIN_API_KEY is missing from .env")