from typing import Annotated
from sqlalchemy.orm import Session
from fastapi import APIRouter, Depends, HTTPException, status
from model import Users, Review
from database import SessionLocal
from .auth import get_current_user
from passlib.context import CryptContext
from schemas import UserVerification
from pydantic import BaseModel

router = APIRouter(
    prefix='/user',
    tags=['user']
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

db_dependancy = Annotated[Session, Depends(get_db)]
user_dependancy = Annotated[dict, Depends(get_current_user)]
bcrypt_context = CryptContext(schemes=['bcrypt'], deprecated='auto')


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


@router.get('/', status_code=status.HTTP_200_OK)
async def get_user(user: user_dependancy, db: db_dependancy):
    if user is None:
        raise HTTPException(status_code=401, detail='Authentication Failed')

    user_model = db.query(Users).filter(Users.id == user.get('id')).first()
    return {
        "id": user_model.id,
        "username": user_model.username,
        "email": user_model.email,
        "role": user_model.role
    }


@router.put('/change-password', status_code=status.HTTP_200_OK)
async def change_password(
    user: user_dependancy,
    db: db_dependancy,
    password_data: ChangePasswordRequest
):
    if user is None:
        raise HTTPException(status_code=401, detail='Authentication Failed')

    user_model = db.query(Users).filter(Users.id == user.get('id')).first()

    if not bcrypt_context.verify(password_data.current_password, user_model.hashed_password):
        raise HTTPException(status_code=401, detail='Current password is incorrect')

    user_model.hashed_password = bcrypt_context.hash(password_data.new_password)
    db.add(user_model)
    db.commit()
    
    return {"message": "Password changed successfully"}


@router.get("/reviews", status_code=status.HTTP_200_OK)
async def get_user_reviews(user: user_dependancy, db: db_dependancy):
    """Get all reviews for the current user"""
    if user is None:
        raise HTTPException(status_code=401, detail='Authentication Failed')

    reviews = db.query(Review).filter(Review.user_id == user.get('id')).all()
    result = []
    
    for review in reviews:
        from model import AITool
        tool = db.query(AITool).filter(AITool.id == review.tool_id).first()
        
        result.append({
            "id": review.id,
            "tool_id": review.tool_id,
            "tool_name": tool.name if tool else "Unknown",
            "rating": review.rating,
            "comment": review.comment,
            "status": review.status,
            "created_at": review.created_at
        })
    
    return result