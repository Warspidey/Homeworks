from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Literal
import uuid
from datetime import datetime, timezone
import random
from fractions import Fraction
from io import BytesIO
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas
from reportlab.lib import colors


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str


class Problem(BaseModel):
    question: str
    answer: str


class WorksheetRequest(BaseModel):
    operations: List[Literal['addition', 'subtraction', 'multiplication', 'division', 'fractions', 'decimals']]
    min_value: int = Field(default=1, ge=1, le=1000)
    max_value: int = Field(default=10, ge=1, le=1000)
    num_problems: int = Field(default=10, ge=1, le=50)


class WorksheetResponse(BaseModel):
    problems: List[Problem]


def generate_problem(operation: str, min_val: int, max_val: int) -> Problem:
    """Generate a single math problem based on operation type."""
    
    if operation == 'addition':
        a = random.randint(min_val, max_val)
        b = random.randint(min_val, max_val)
        return Problem(
            question=f"{a} + {b} =",
            answer=str(a + b)
        )
    
    elif operation == 'subtraction':
        a = random.randint(min_val, max_val)
        b = random.randint(min_val, a)
        return Problem(
            question=f"{a} - {b} =",
            answer=str(a - b)
        )
    
    elif operation == 'multiplication':
        a = random.randint(min_val, min(max_val, 12))
        b = random.randint(min_val, min(max_val, 12))
        return Problem(
            question=f"{a} × {b} =",
            answer=str(a * b)
        )
    
    elif operation == 'division':
        b = random.randint(max(min_val, 1), min(max_val, 12))
        result = random.randint(min_val, min(max_val, 12))
        a = b * result
        return Problem(
            question=f"{a} ÷ {b} =",
            answer=str(result)
        )
    
    elif operation == 'fractions':
        numerator1 = random.randint(1, min(max_val, 10))
        denominator1 = random.randint(2, min(max_val, 10))
        numerator2 = random.randint(1, min(max_val, 10))
        denominator2 = random.randint(2, min(max_val, 10))
        
        frac1 = Fraction(numerator1, denominator1)
        frac2 = Fraction(numerator2, denominator2)
        
        op = random.choice(['+', '-'])
        if op == '+':
            result = frac1 + frac2
            return Problem(
                question=f"{numerator1}/{denominator1} + {numerator2}/{denominator2} =",
                answer=f"{result.numerator}/{result.denominator}" if result.denominator != 1 else str(result.numerator)
            )
        else:
            result = frac1 - frac2
            if result < 0:
                result = frac2 - frac1
                return Problem(
                    question=f"{numerator2}/{denominator2} - {numerator1}/{denominator1} =",
                    answer=f"{result.numerator}/{result.denominator}" if result.denominator != 1 else str(result.numerator)
                )
            return Problem(
                question=f"{numerator1}/{denominator1} - {numerator2}/{denominator2} =",
                answer=f"{result.numerator}/{result.denominator}" if result.denominator != 1 else str(result.numerator)
            )
    
    elif operation == 'decimals':
        a = round(random.uniform(min_val, min(max_val, 100)) * 10) / 10
        b = round(random.uniform(min_val, min(max_val, 100)) * 10) / 10
        
        op = random.choice(['+', '-', '×'])
        if op == '+':
            result = round(a + b, 2)
            return Problem(
                question=f"{a} + {b} =",
                answer=str(result)
            )
        elif op == '-':
            if a < b:
                a, b = b, a
            result = round(a - b, 2)
            return Problem(
                question=f"{a} - {b} =",
                answer=str(result)
            )
        else:
            a = round(random.uniform(1, 10) * 10) / 10
            b = round(random.uniform(1, 10) * 10) / 10
            result = round(a * b, 2)
            return Problem(
                question=f"{a} × {b} =",
                answer=str(result)
            )
    
    return Problem(question="Error", answer="Error")


def create_pdf(problems: List[Problem], include_answers: bool = False) -> BytesIO:
    """Generate a PDF worksheet."""
    buffer = BytesIO()
    c = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    
    # Title
    c.setFont("Helvetica-Bold", 20)
    title = "Math Worksheet" if not include_answers else "Answer Key"
    c.drawString(1 * inch, height - 1 * inch, title)
    
    # Date
    c.setFont("Helvetica", 10)
    date_str = f"Date: {datetime.now(timezone.utc).strftime('%B %d, %Y')}"
    c.drawString(1 * inch, height - 1.3 * inch, date_str)
    
    # Name line
    c.drawString(1 * inch, height - 1.6 * inch, "Name: _______________________________")
    
    # Problems
    c.setFont("Helvetica", 14)
    y_position = height - 2.2 * inch
    x_left = 1 * inch
    x_right = 4.5 * inch
    
    for idx, problem in enumerate(problems):
        if y_position < 1 * inch:
            c.showPage()
            c.setFont("Helvetica", 14)
            y_position = height - 1 * inch
        
        x_position = x_left if idx % 2 == 0 else x_right
        
        problem_text = f"{idx + 1}. {problem.question}"
        if include_answers:
            problem_text += f"  {problem.answer}"
        
        c.drawString(x_position, y_position, problem_text)
        
        if idx % 2 == 1:
            y_position -= 0.5 * inch
    
    c.save()
    buffer.seek(0)
    return buffer


# Add your routes to the router
@api_router.get("/")
async def root():
    return {"message": "Math Worksheet Generator API"}


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks


@api_router.post("/generate-worksheet", response_model=WorksheetResponse)
async def generate_worksheet(request: WorksheetRequest):
    """Generate math problems for a worksheet."""
    if not request.operations:
        raise HTTPException(status_code=400, detail="At least one operation must be selected")
    
    if request.min_value > request.max_value:
        raise HTTPException(status_code=400, detail="Minimum value cannot be greater than maximum value")
    
    problems = []
    for _ in range(request.num_problems):
        operation = random.choice(request.operations)
        problem = generate_problem(operation, request.min_value, request.max_value)
        problems.append(problem)
    
    return WorksheetResponse(problems=problems)


@api_router.post("/generate-pdf")
async def generate_pdf_endpoint(request: WorksheetRequest):
    """Generate and download PDF worksheet."""
    if not request.operations:
        raise HTTPException(status_code=400, detail="At least one operation must be selected")
    
    if request.min_value > request.max_value:
        raise HTTPException(status_code=400, detail="Minimum value cannot be greater than maximum value")
    
    problems = []
    for _ in range(request.num_problems):
        operation = random.choice(request.operations)
        problem = generate_problem(operation, request.min_value, request.max_value)
        problems.append(problem)
    
    # Create worksheet PDF
    worksheet_pdf = create_pdf(problems, include_answers=False)
    
    return StreamingResponse(
        worksheet_pdf,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=math_worksheet.pdf"}
    )


@api_router.post("/generate-answer-key")
async def generate_answer_key_endpoint(request: WorksheetRequest):
    """Generate and download PDF answer key."""
    if not request.operations:
        raise HTTPException(status_code=400, detail="At least one operation must be selected")
    
    if request.min_value > request.max_value:
        raise HTTPException(status_code=400, detail="Minimum value cannot be greater than maximum value")
    
    problems = []
    for _ in range(request.num_problems):
        operation = random.choice(request.operations)
        problem = generate_problem(operation, request.min_value, request.max_value)
        problems.append(problem)
    
    # Create answer key PDF
    answer_key_pdf = create_pdf(problems, include_answers=True)
    
    return StreamingResponse(
        answer_key_pdf,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=answer_key.pdf"}
    )


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()