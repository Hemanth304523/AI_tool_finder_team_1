from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, review, tool, user
from database import engine, SessionLocal
import model

app = FastAPI(title="AI Tool Finder Backend")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create database tables
model.Base.metadata.create_all(bind=engine)

# Include routers
app.include_router(auth.router)
app.include_router(review.router)
app.include_router(tool.router)
app.include_router(user.router)

@app.get("/")
def root():
    return {"message": "Welcome to AI Tool Finder Backend"}

@app.get("/debug/tools")
def debug_tools():
    """Debug endpoint to check if tools exist in database"""
    db = SessionLocal()
    try:
        tools = db.query(model.AITool).all()
        return {
            "total_tools": len(tools),
            "tools": [
                {
                    "id": t.id,
                    "name": t.name,
                    "description": t.description,
                    "category": t.category,
                    "url": t.url
                }
                for t in tools
            ]
        }
    finally:
        db.close()
