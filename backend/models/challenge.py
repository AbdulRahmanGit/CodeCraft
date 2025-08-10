from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class TestCase(BaseModel):
    input: str
    expected: str
    description: str

class Challenge(BaseModel):
    id: int
    title: str
    description: str
    domain: str  # 'qea' or 'fullstack'
    difficulty: str  # 'easy', 'medium', 'hard'
    instructions: List[str]
    starter_code: str
    test_cases: List[TestCase]
    expected_output: str
    time_limit: int = 60  # seconds
    language: str = "javascript"  # only JavaScript for both tracks
    tags: List[str]
    hints: List[str]
    created_at: datetime = datetime.now()
    updated_at: Optional[datetime] = None 