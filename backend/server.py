from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext
import asyncio
from openai import AsyncOpenAI

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'resolvai')]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'resolvai-secret-key-change-in-production')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Security
security = HTTPBearer()

# Create the main app
app = FastAPI(title="ResolvAI API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ===================== MODELS =====================

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    company_name: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    company_name: Optional[str] = None
    created_at: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class SettingsUpdate(BaseModel):
    openai_api_key: Optional[str] = None
    mongodb_uri: Optional[str] = None
    tavily_api_key: Optional[str] = None

class SettingsResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    openai_api_key: Optional[str] = None
    mongodb_uri: Optional[str] = None
    tavily_api_key: Optional[str] = None
    has_openai_key: bool = False
    has_mongodb_uri: bool = False
    has_tavily_key: bool = False

class DocumentCreate(BaseModel):
    name: str
    content: str
    doc_type: str = "text"

class DocumentResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    doc_type: str
    status: str
    chunks: int
    created_at: str
    user_id: str

class ChatMessage(BaseModel):
    role: str
    content: str
    timestamp: Optional[str] = None

class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    session_id: str
    graph_state: Dict[str, Any]
    logs: List[Dict[str, Any]]

class ActivityLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    action: str
    details: str
    timestamp: str
    user_id: str

class DashboardStats(BaseModel):
    total_queries: int
    resolution_rate: float
    avg_latency: float
    cost_saved: float

# ===================== HELPER FUNCTIONS =====================

def create_token(user_id: str, email: str) -> str:
    expiration = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    payload = {
        "sub": user_id,
        "email": email,
        "exp": expiration
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    payload = verify_token(credentials.credentials)
    user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

async def log_activity(user_id: str, action: str, details: str):
    activity = {
        "id": str(uuid.uuid4()),
        "action": action,
        "details": details,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "user_id": user_id
    }
    await db.activity_logs.insert_one(activity)

# ===================== AUTH ROUTES =====================

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": user_data.email,
        "password_hash": hash_password(user_data.password),
        "company_name": user_data.company_name,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user_doc)
    
    # Create default settings
    await db.settings.insert_one({
        "user_id": user_id,
        "openai_api_key": None,
        "mongodb_uri": None,
        "tavily_api_key": None
    })
    
    token = create_token(user_id, user_data.email)
    await log_activity(user_id, "user_registered", f"New user registered: {user_data.email}")
    
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            id=user_id,
            email=user_data.email,
            company_name=user_data.company_name,
            created_at=user_doc["created_at"]
        )
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(login_data: UserLogin):
    user = await db.users.find_one({"email": login_data.email}, {"_id": 0})
    if not user or not verify_password(login_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = create_token(user["id"], user["email"])
    await log_activity(user["id"], "user_login", f"User logged in: {user['email']}")
    
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            id=user["id"],
            email=user["email"],
            company_name=user.get("company_name"),
            created_at=user["created_at"]
        )
    )

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(
        id=current_user["id"],
        email=current_user["email"],
        company_name=current_user.get("company_name"),
        created_at=current_user["created_at"]
    )

# ===================== SETTINGS ROUTES =====================

@api_router.get("/settings", response_model=SettingsResponse)
async def get_settings(current_user: dict = Depends(get_current_user)):
    settings = await db.settings.find_one({"user_id": current_user["id"]}, {"_id": 0})
    if not settings:
        return SettingsResponse()
    
    return SettingsResponse(
        openai_api_key="****" + settings.get("openai_api_key", "")[-4:] if settings.get("openai_api_key") else None,
        mongodb_uri="****" + settings.get("mongodb_uri", "")[-10:] if settings.get("mongodb_uri") else None,
        tavily_api_key="****" + settings.get("tavily_api_key", "")[-4:] if settings.get("tavily_api_key") else None,
        has_openai_key=bool(settings.get("openai_api_key")),
        has_mongodb_uri=bool(settings.get("mongodb_uri")),
        has_tavily_key=bool(settings.get("tavily_api_key"))
    )

@api_router.put("/settings", response_model=SettingsResponse)
async def update_settings(settings_data: SettingsUpdate, current_user: dict = Depends(get_current_user)):
    update_doc = {}
    if settings_data.openai_api_key is not None:
        update_doc["openai_api_key"] = settings_data.openai_api_key
    if settings_data.mongodb_uri is not None:
        update_doc["mongodb_uri"] = settings_data.mongodb_uri
    if settings_data.tavily_api_key is not None:
        update_doc["tavily_api_key"] = settings_data.tavily_api_key
    
    if update_doc:
        await db.settings.update_one(
            {"user_id": current_user["id"]},
            {"$set": update_doc},
            upsert=True
        )
        await log_activity(current_user["id"], "settings_updated", "API keys updated")
    
    return await get_settings(current_user)

# ===================== KNOWLEDGE BASE ROUTES =====================

@api_router.get("/documents", response_model=List[DocumentResponse])
async def get_documents(current_user: dict = Depends(get_current_user)):
    docs = await db.documents.find({"user_id": current_user["id"]}, {"_id": 0}).to_list(100)
    return [DocumentResponse(**doc) for doc in docs]

@api_router.post("/documents", response_model=DocumentResponse)
async def create_document(doc_data: DocumentCreate, current_user: dict = Depends(get_current_user)):
    doc_id = str(uuid.uuid4())
    
    # Simulate chunking (in real app, this would use a text splitter)
    chunks = len(doc_data.content) // 500 + 1
    
    doc = {
        "id": doc_id,
        "name": doc_data.name,
        "content": doc_data.content,
        "doc_type": doc_data.doc_type,
        "status": "ready",
        "chunks": chunks,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "user_id": current_user["id"]
    }
    await db.documents.insert_one(doc)
    await log_activity(current_user["id"], "document_uploaded", f"Document uploaded: {doc_data.name}")
    
    return DocumentResponse(**{k: v for k, v in doc.items() if k != "content"})

@api_router.delete("/documents/{doc_id}")
async def delete_document(doc_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.documents.delete_one({"id": doc_id, "user_id": current_user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Document not found")
    await log_activity(current_user["id"], "document_deleted", f"Document deleted: {doc_id}")
    return {"message": "Document deleted"}

@api_router.post("/documents/upload")
async def upload_document(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    content = await file.read()
    content_str = content.decode('utf-8', errors='ignore')
    
    doc_id = str(uuid.uuid4())
    chunks = len(content_str) // 500 + 1
    
    doc = {
        "id": doc_id,
        "name": file.filename,
        "content": content_str,
        "doc_type": file.content_type or "text/plain",
        "status": "ready",
        "chunks": chunks,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "user_id": current_user["id"]
    }
    await db.documents.insert_one(doc)
    await log_activity(current_user["id"], "document_uploaded", f"File uploaded: {file.filename}")
    
    return DocumentResponse(**{k: v for k, v in doc.items() if k != "content"})

# ===================== CHAT/AGENT ROUTES =====================

@api_router.post("/chat", response_model=ChatResponse)
async def chat(chat_request: ChatRequest, current_user: dict = Depends(get_current_user)):
    session_id = chat_request.session_id or str(uuid.uuid4())
    
    # Get user's OpenAI API key
    settings = await db.settings.find_one({"user_id": current_user["id"]}, {"_id": 0})
    api_key = settings.get("openai_api_key") if settings else None
    
    if not api_key:
        api_key = os.environ.get("OPENAI_API_KEY")
    
    logs = []
    graph_state = {
        "current_node": "retrieve",
        "nodes": [
            {"id": "retrieve", "label": "Retrieve", "status": "completed"},
            {"id": "grade", "label": "Grade Docs", "status": "completed"},
            {"id": "generate", "label": "Generate", "status": "active"},
            {"id": "transform", "label": "Transform Query", "status": "pending"}
        ],
        "edges": [
            {"from": "retrieve", "to": "grade"},
            {"from": "grade", "to": "generate"},
            {"from": "grade", "to": "transform"},
            {"from": "transform", "to": "retrieve"}
        ]
    }
    
    # Simulate RAG retrieval
    logs.append({
        "type": "retrieval",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "message": "Searching knowledge base...",
        "data": {"query": chat_request.message, "k": 3}
    })
    
    # Get relevant documents
    user_docs = await db.documents.find({"user_id": current_user["id"]}, {"_id": 0, "content": 1, "name": 1}).to_list(10)
    context = "\n\n".join([f"Document: {d['name']}\n{d['content'][:500]}" for d in user_docs[:3]])
    
    logs.append({
        "type": "grading",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "message": f"Retrieved {len(user_docs)} documents, grading relevance...",
        "data": {"docs_found": len(user_docs), "relevant": min(3, len(user_docs))}
    })
    
    # Generate response
    response_text = ""
    if api_key:
        try:
            openai_client = AsyncOpenAI(api_key=api_key)
            system_prompt = f"""You are ResolvAI, an intelligent support agent. You help users by answering questions based on their knowledge base.

Context from knowledge base:
{context if context else "No documents in knowledge base yet."}

Be helpful, concise, and accurate. If you don't have relevant information, say so."""

            completion = await openai_client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": chat_request.message}
                ],
                max_tokens=500
            )
            response_text = completion.choices[0].message.content
            
            logs.append({
                "type": "generation",
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "message": "Response generated successfully",
                "data": {"model": "gpt-4o", "tokens": completion.usage.total_tokens if completion.usage else 0}
            })
        except Exception as e:
            logger.error(f"OpenAI error: {e}")
            response_text = f"I apologize, but I encountered an error processing your request. Please check your OpenAI API key in Settings. Error: {str(e)}"
            logs.append({
                "type": "error",
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "message": f"Generation failed: {str(e)}",
                "data": {}
            })
    else:
        response_text = "Please configure your OpenAI API key in Settings to enable AI responses. You can get an API key from https://platform.openai.com/api-keys"
        logs.append({
            "type": "warning",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "message": "No API key configured",
            "data": {}
        })
    
    # Save chat to history
    chat_doc = {
        "session_id": session_id,
        "user_id": current_user["id"],
        "user_message": chat_request.message,
        "assistant_message": response_text,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    await db.chat_history.insert_one(chat_doc)
    
    # Update stats
    await db.stats.update_one(
        {"user_id": current_user["id"]},
        {"$inc": {"total_queries": 1}},
        upsert=True
    )
    
    await log_activity(current_user["id"], "chat_query", f"Query: {chat_request.message[:50]}...")
    
    return ChatResponse(
        response=response_text,
        session_id=session_id,
        graph_state=graph_state,
        logs=logs
    )

@api_router.get("/chat/history")
async def get_chat_history(session_id: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    query = {"user_id": current_user["id"]}
    if session_id:
        query["session_id"] = session_id
    
    history = await db.chat_history.find(query, {"_id": 0}).sort("timestamp", -1).to_list(50)
    return history

# ===================== DASHBOARD ROUTES =====================

@api_router.get("/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    stats = await db.stats.find_one({"user_id": current_user["id"]}, {"_id": 0})
    
    total_queries = stats.get("total_queries", 0) if stats else 0
    
    return DashboardStats(
        total_queries=total_queries,
        resolution_rate=94.2 if total_queries > 0 else 0,
        avg_latency=1.2,
        cost_saved=total_queries * 2.5  # $2.50 saved per query
    )

@api_router.get("/dashboard/activity", response_model=List[ActivityLog])
async def get_activity(limit: int = 20, current_user: dict = Depends(get_current_user)):
    activities = await db.activity_logs.find(
        {"user_id": current_user["id"]},
        {"_id": 0}
    ).sort("timestamp", -1).to_list(limit)
    
    return [ActivityLog(**a) for a in activities]

# ===================== HEALTH CHECK =====================

@api_router.get("/")
async def root():
    return {"message": "ResolvAI API is running", "version": "1.0.0"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

# Include the router in the main app
app.include_router(api_router)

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
