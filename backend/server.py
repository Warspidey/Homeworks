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
from openai import OpenAI
import json
import re

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# OpenAI client (using Emergent LLM key with OpenAI-compatible API)
openai_client = OpenAI(
    api_key=os.environ.get('EMERGENT_LLM_KEY'),
    base_url="https://llm.emergentagi.com/v1"
)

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
    words: List[str]
    sentences: List[dict]  # Contains sentence with blank and answer

class WorksheetSaveRequest(BaseModel):
    letter: str
    word_length: int
    words: List[str]
    sentences: List[dict]

class WorksheetRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    letter: str
    word_length: int
    words: List[str]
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
        # Generate words using OpenAI
        prompt = f"""Generate exactly {count} simple English vocabulary words that:
1. Start with the letter "{letter}"
2. Have exactly {word_length} letters
3. Are suitable for students learning English vocabulary
4. Are common, everyday words that students would recognize

Return the response as a JSON object with this exact format:
{{
    "words": ["word1", "word2", ...],
    "sentences": [
        {{"sentence": "The ___ is very tall.", "answer": "word1", "hint": "A large plant"}},
        {{"sentence": "I like to ___ in the morning.", "answer": "word2", "hint": "An action"}},
        {{"sentence": "She has a beautiful ___.", "answer": "word3", "hint": "Something pretty"}}
    ]
}}

The sentences array should have exactly 3 fill-in-the-blank sentences using 3 different words from the word list.
Each sentence should be simple and appropriate for vocabulary practice.
Make sure all words are exactly {word_length} letters long and start with "{letter}"."""

        response = openai_client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a helpful educational assistant that generates vocabulary worksheets for students. Always respond with valid JSON."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=1000
        )
        
        # Parse the response
        content = response.choices[0].message.content
        logger.info(f"OpenAI response: {content}")
        
        # Extract JSON from response (handle markdown code blocks)
        json_match = re.search(r'```(?:json)?\s*([\s\S]*?)\s*```', content)
        if json_match:
            content = json_match.group(1)
        
        result = json.loads(content)
        
        # Validate words
        valid_words = []
        for word in result.get("words", []):
            word = word.strip().lower()
            if len(word) == word_length and word[0].upper() == letter:
                valid_words.append(word)
        
        # Ensure we have enough words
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
