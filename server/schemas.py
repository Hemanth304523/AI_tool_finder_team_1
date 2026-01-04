from pydantic import BaseModel, Field, EmailStr
from typing import Optional, Literal
from model import PricingType, ReviewStatus

class AIToolSchema(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    description: Optional[str] = Field(None, max_length=1000)
    category: Optional[str] = Field(None, max_length=100)
    url: str = Field(..., max_length=500)

class ReviewSchema(BaseModel):
    tool_id: int = Field(...)
    rating: int = Field(..., ge=1, le=5, description="Rating between 1 and 5")
    comment: Optional[str] = Field(None, max_length=1000)

class ReviewResponseSchema(BaseModel):
    id: int
    tool_id: int
    user_id: int
    rating: int
    comment: Optional[str]
    status: str

    model_config = {"from_attributes": True}


class AIToolResponseSchema(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    category: Optional[str] = None
    url: str
    avg_rating: Optional[float] = 0.0

    model_config = {"from_attributes": True}

class CreateUserRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    first_name: str = Field(..., min_length=1, max_length=50)
    last_name: str = Field(..., min_length=1, max_length=50)
    password: str = Field(..., min_length=6)
    role: Literal['user', 'admin', 'USER', 'ADMIN']

class Token(BaseModel):
    access_token: str
    token_type: str

class UserVerification(BaseModel):
    password: str
    new_password: str = Field(min_length=6)