from typing import Annotated, List
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from fastapi import APIRouter, Depends, HTTPException, Path, Query
from typing import Optional
from starlette import status
from model import Users, AITool,  Review, ReviewStatus, PricingType
from database import SessionLocal
from routers.auth import get_current_user
from schemas import CreateUserRequest, Token, AIToolSchema, AIToolResponseSchema


router = APIRouter(
    prefix='/tools',
    tags=['tools']
)


# Dependency to get the database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Dependencies for database and user
db_dependency = Annotated[Session, Depends(get_db)]
user_dependency = Annotated[dict, Depends(get_current_user)]


@router.get("", response_model=List[dict], status_code=status.HTTP_200_OK)
async def get_all_tools(db: db_dependency):
    """Get all AI tools"""
    tools = db.query(AITool).all()
    return [
        {
            "id": tool.id,
            "name": tool.name,
            "description": tool.description,
            "category": tool.category,
            "url": tool.url
        }
        for tool in tools
    ]


@router.post("", status_code=status.HTTP_201_CREATED)
async def add_tool(
    current_user: user_dependency,
    db: db_dependency,
    tool: AIToolSchema
):
    """Add a new AI tool (admin only)"""
    if current_user['role'].lower() != 'admin':
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

    db_tool = AITool(
        name=tool.name,
        description=tool.description,
        category=tool.category,
        url=tool.url
    )
    db.add(db_tool)
    db.commit()
    db.refresh(db_tool)
    return {
        "id": db_tool.id,
        "name": db_tool.name,
        "description": db_tool.description,
        "category": db_tool.category,
        "url": db_tool.url
    }


@router.get("/{tool_id}", status_code=status.HTTP_200_OK)
async def get_tool(
    tool_id: int = Path(..., description="The ID of the tool"),
    db: db_dependency = ...
):
    """Get a specific tool by ID"""
    db_tool = db.query(AITool).filter(AITool.id == tool_id).first()
    if not db_tool:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tool not found")
    
    return {
        "id": db_tool.id,
        "name": db_tool.name,
        "description": db_tool.description,
        "category": db_tool.category,
        "url": db_tool.url
    }


@router.put("/{tool_id}", status_code=status.HTTP_200_OK)
async def update_tool(
    tool_id: int = Path(..., description="The ID of the tool to update"),
    tool: AIToolSchema = ...,
    db: db_dependency = ...,
    current_user: user_dependency = ...
):
    """Update a tool (admin only)"""
    if current_user['role'].lower() != 'admin':
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

    db_tool = db.query(AITool).filter(AITool.id == tool_id).first()
    if not db_tool:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tool not found")

    db_tool.name = tool.name
    db_tool.description = tool.description
    db_tool.category = tool.category
    db_tool.url = tool.url

    db.commit()
    return {"message": "Tool updated successfully"}


@router.delete("/{tool_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_tool(
    tool_id: int = Path(..., description="The ID of the tool to delete"),
    db: db_dependency = ...,
    current_user: user_dependency = ...
):
    """Delete a tool (admin only)"""
    if current_user['role'].lower() != 'admin':
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

    db_tool = db.query(AITool).filter(AITool.id == tool_id).first()
    if not db_tool:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tool not found")

    db.delete(db_tool)
    db.commit()
    return None


@router.get("/search", response_model=List[dict], status_code=status.HTTP_200_OK)
async def search_tools(
    category: Optional[str] = Query(None, description="Filter by category"),
    db: db_dependency = ...
):
    """Search tools by category"""
    query = db.query(AITool)
    
    if category:
        query = query.filter(AITool.category.ilike(f"%{category}%"))
    
    tools = query.all()
    return [
        {
            "id": tool.id,
            "name": tool.name,
            "description": tool.description,
            "category": tool.category,
            "url": tool.url
        }
        for tool in tools
    ]
