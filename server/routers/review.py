from typing import Annotated, List
from sqlalchemy.orm import Session
from fastapi import APIRouter, Depends, HTTPException, Path, status, Query
from model import AITool, Review, ReviewStatus, Users
from schemas import ReviewSchema, ReviewResponseSchema, AIToolResponseSchema
from database import SessionLocal
from .auth import get_current_user
 
router = APIRouter(
    prefix='/reviews',
    tags=['reviews']
)
 
 
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
 
 
db_dependency = Annotated[Session, Depends(get_db)]
user_dependency = Annotated[dict, Depends(get_current_user)]


@router.post("", status_code=status.HTTP_201_CREATED)
def add_review(
    current_user: user_dependency,
    db: db_dependency,
    review_data: ReviewSchema
):
    """Add a new review for an AI tool"""
    
    tool = db.query(AITool).filter(AITool.id == review_data.tool_id).first()
    if not tool:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Tool not found')
    
    user = db.query(Users).filter(Users.id == current_user['id']).first()
    
    new_review = Review(
        tool_id=review_data.tool_id,
        user_id=current_user['id'],
        rating=review_data.rating,
        comment=review_data.comment,
        status='pending'
    )
    
    db.add(new_review)
    db.commit()
    db.refresh(new_review)
    
    return {
        "id": new_review.id,
        "tool_id": new_review.tool_id,
        "tool_name": tool.name,
        "user_id": new_review.user_id,
        "username": user.username if user else "Unknown",
        "rating": new_review.rating,
        "comment": new_review.comment,
        "status": new_review.status
    }


@router.get("", status_code=status.HTTP_200_OK)
def get_all_reviews(db: db_dependency):
    """Get all reviews (admin view)"""
    reviews = db.query(Review).all()
    result = []
    
    for review in reviews:
        tool = db.query(AITool).filter(AITool.id == review.tool_id).first()
        user = db.query(Users).filter(Users.id == review.user_id).first()
        
        result.append({
            "id": review.id,
            "tool_id": review.tool_id,
            "tool_name": tool.name if tool else "Unknown",
            "user_id": review.user_id,
            "username": user.username if user else "Unknown",
            "rating": review.rating,
            "comment": review.comment,
            "status": review.status,
            "created_at": review.created_at
        })
    
    return result


@router.get("/user/reviews", status_code=status.HTTP_200_OK)
def get_user_reviews(current_user: user_dependency, db: db_dependency):
    """Get all reviews for the current user"""
    reviews = db.query(Review).filter(Review.user_id == current_user['id']).all()
    result = []
    
    for review in reviews:
        tool = db.query(AITool).filter(AITool.id == review.tool_id).first()
        
        result.append({
            "id": review.id,
            "tool_id": review.tool_id,
            "tool_name": tool.name if tool else "Unknown",
            "user_id": review.user_id,
            "username": current_user['username'],
            "rating": review.rating,
            "comment": review.comment,
            "status": review.status,
            "created_at": review.created_at
        })
    
    return result


@router.put("/{review_id}", status_code=status.HTTP_200_OK)
def update_review_status(
    review_id: int = Path(..., description="The ID of the review to update"),
    current_user: user_dependency = ...,
    db: db_dependency = ...,
    status_update: dict = ...
):
    """Update review status (admin only)"""
    
    if current_user['role'].lower() != 'admin':
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Review not found")

    new_status = status_update.get('status', 'pending') if isinstance(status_update, dict) else 'pending'
    review.status = new_status
    db.commit()
    db.refresh(review)

    tool = db.query(AITool).filter(AITool.id == review.tool_id).first()
    if tool:
        approved_reviews = db.query(Review).filter(
            Review.tool_id == tool.id,
            Review.status == 'approved'
        ).all()

        if approved_reviews:
            tool.avg_rating = sum(float(r.rating) for r in approved_reviews) / len(approved_reviews)
        else:
            tool.avg_rating = 0.0

        db.commit()

    return {
        "message": f"Review status updated to {new_status}",
        "review_id": review.id,
        "status": review.status
    }




