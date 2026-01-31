from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage
import json
import re

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Models
class WordGenerationRequest(BaseModel):
    letter: str = Field(..., min_length=1, max_length=1, description="Single letter to generate words for")
    word_length: int = Field(..., ge=3, le=12, description="Number of letters in each word")
    count: int = Field(default=10, ge=1, le=15, description="Number of words to generate")

class WordGenerationResponse(BaseModel):
    letter: str
    words: List[dict]  # Now contains {word: str, meaning: str}
    sentences: List[dict]

class WorksheetSaveRequest(BaseModel):
    letter: str
    word_length: int
    words: List[dict]  # Now contains {word: str, meaning: str}
    sentences: List[dict]

class WorksheetRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    letter: str
    word_length: int
    words: List[dict]  # Now contains {word: str, meaning: str}
    sentences: List[dict]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Routes
@api_router.get("/")
async def root():
    return {"message": "Vocabulary Worksheet Generator API"}

@api_router.post("/generate-words", response_model=WordGenerationResponse)
async def generate_words(request: WordGenerationRequest):
    """Generate vocabulary words starting with a specific letter"""
    letter = request.letter.upper()
    word_length = request.word_length
    count = request.count
    
    try:
        # Initialize chat with Emergent LLM key
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        session_id = f"worksheet-{letter}-{word_length}-{uuid.uuid4().hex[:8]}"
        
        chat = LlmChat(
            api_key=api_key,
            session_id=session_id,
            system_message="You are a helpful educational assistant that generates vocabulary worksheets for students. Always respond with valid JSON only, no additional text or explanation."
        ).with_model("openai", "gpt-4o-mini")
        
        prompt = f"""Generate exactly {count} simple English vocabulary words that:
1. Start with the letter "{letter}"
2. Have exactly {word_length} letters
3. Are suitable for students learning English vocabulary
4. Are common, everyday words that students would recognize

Return ONLY a JSON object with this exact format (no markdown, no code blocks, just raw JSON):
{{
    "words": [
        {{"word": "word1", "meaning": "A short, simple definition"}},
        {{"word": "word2", "meaning": "A short, simple definition"}},
        {{"word": "word3", "meaning": "A short, simple definition"}},
        {{"word": "word4", "meaning": "A short, simple definition"}},
        {{"word": "word5", "meaning": "A short, simple definition"}}
    ],
    "sentences": [
        {{"sentence": "The ___ is very tall.", "answer": "word1", "hint": "A large plant"}},
        {{"sentence": "I like to ___ in the morning.", "answer": "word2", "hint": "An action"}},
        {{"sentence": "She has a beautiful ___.", "answer": "word3", "hint": "Something pretty"}}
    ]
}}

Important:
- Each word object must have "word" and "meaning" keys
- The meaning should be a short, simple definition (5-10 words max) suitable for students
- The sentences array should have exactly 3 fill-in-the-blank sentences using 3 different words from the word list
- Make sure all words are exactly {word_length} letters long and start with "{letter}"
RESPOND WITH ONLY THE JSON, NO OTHER TEXT."""

        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        logger.info(f"LLM response: {response}")
        
        # Extract JSON from response (handle markdown code blocks if present)
        content = response.strip()
        json_match = re.search(r'```(?:json)?\s*([\s\S]*?)\s*```', content)
        if json_match:
            content = json_match.group(1)
        
        # Try to find JSON object in the response
        json_start = content.find('{')
        json_end = content.rfind('}') + 1
        if json_start != -1 and json_end > json_start:
            content = content[json_start:json_end]
        
        result = json.loads(content)
        
        # Validate words - now expecting list of {word, meaning} objects
        valid_words = []
        for word_obj in result.get("words", []):
            if isinstance(word_obj, dict):
                word = word_obj.get("word", "").strip().lower()
                meaning = word_obj.get("meaning", "").strip()
                if len(word) == word_length and word[0].upper() == letter:
                    valid_words.append({"word": word, "meaning": meaning})
            elif isinstance(word_obj, str):
                # Handle legacy format (just string)
                word = word_obj.strip().lower()
                if len(word) == word_length and word[0].upper() == letter:
                    valid_words.append({"word": word, "meaning": ""})
        
        if len(valid_words) < count:
            logger.warning(f"Only got {len(valid_words)} valid words, expected {count}")
        
        return WordGenerationResponse(
            letter=letter,
            words=valid_words[:count],
            sentences=result.get("sentences", [])[:3]
        )
        
    except json.JSONDecodeError as e:
        logger.error(f"JSON decode error: {e}, content: {content}")
        raise HTTPException(status_code=500, detail="Failed to parse AI response")
    except Exception as e:
        logger.error(f"Error generating words: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to generate words: {str(e)}")

@api_router.post("/worksheets", response_model=WorksheetRecord)
async def save_worksheet(request: WorksheetSaveRequest):
    """Save a generated worksheet"""
    worksheet = WorksheetRecord(
        letter=request.letter,
        word_length=request.word_length,
        words=request.words,
        sentences=request.sentences
    )
    
    doc = worksheet.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.worksheets.insert_one(doc)
    return worksheet

@api_router.get("/worksheets", response_model=List[WorksheetRecord])
async def get_worksheets():
    """Get all saved worksheets"""
    worksheets = await db.worksheets.find({}, {"_id": 0}).to_list(100)
    
    for ws in worksheets:
        if isinstance(ws['created_at'], str):
            ws['created_at'] = datetime.fromisoformat(ws['created_at'])
    
    return worksheets

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

# Include the router
app.include_router(api_router)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
