import os
import logging
import uuid
from typing import List
from datetime import datetime, timezone
from pathlib import Path

from fastapi import FastAPI, APIRouter, HTTPException, BackgroundTasks # 👈 Добавили BackgroundTasks
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from dotenv import load_dotenv
import httpx # 👈 Добавили библиотеку для запросов

# 1. Настройка окружения
load_dotenv()

# Настройки Telegram
TG_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN")
TG_CHAT_ID = os.getenv("TELEGRAM_CHAT_ID")

# ... (логгер и монго без изменений) ...
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger("API")

MONGO_URL = os.getenv('MONGO_URL', 'mongodb://localhost:27017')
DB_NAME = os.getenv('DB_NAME', 'bmgroup_db')

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

app = FastAPI(title="BMGroup API")

origins = os.getenv('CORS_ORIGINS', '*').split(',')
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_router = APIRouter(prefix="/api")

# ... (Модели данных StatusCheck и ContactSubmission без изменений) ...
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class ContactSubmission(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    phone: str
    message: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ContactSubmissionCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    message: str


# === 👇 НОВАЯ ФУНКЦИЯ ОТПРАВКИ В ТГ ===
async def send_telegram_notification(data: ContactSubmissionCreate):
    if not TG_TOKEN or not TG_CHAT_ID:
        logger.warning("Telegram credentials not found in .env")
        return

    text = (
        f"🔥 <b>Новая заявка с сайта!</b>\n\n"
        f"👤 <b>Имя:</b> {data.name}\n"
        f"📞 <b>Телефон:</b> {data.phone}\n"
        f"📧 <b>Email:</b> {data.email}\n"
        f"💬 <b>Сообщение:</b> {data.message}"
    )

    url = f"https://api.telegram.org/bot{TG_TOKEN}/sendMessage"
    payload = {
        "chat_id": TG_CHAT_ID,
        "text": text,
        "parse_mode": "HTML"
    }

    try:
        async with httpx.AsyncClient() as client:
            await client.post(url, json=payload)
    except Exception as e:
        logger.error(f"Failed to send Telegram notification: {e}")
# ========================================


@api_router.get("/")
async def root():
    return {"message": "BMGroup API is running"}

# ... (статус чеки без изменений) ...
@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input_data: StatusCheckCreate):
    status_obj = StatusCheck(**input_data.model_dump())
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check.get('timestamp'), str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks


# 👇 ОБНОВЛЕННЫЙ ЭНДПОИНТ КОНТАКТОВ
@api_router.post("/contact")
async def create_contact_submission(
    submission: ContactSubmissionCreate, 
    background_tasks: BackgroundTasks # 👈 Добавляем BackgroundTasks
):
    try:
        # 1. Сохраняем в БД (как и раньше)
        contact_obj = ContactSubmission(**submission.model_dump())
        doc = contact_obj.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        
        result = await db.contacts.insert_one(doc)
        
        # 2. Отправляем в Телеграм (в фоне, чтобы не задерживать ответ пользователю)
        if result.inserted_id:
            background_tasks.add_task(send_telegram_notification, submission) # 👈 Магия тут

            return {
                "success": True,
                "message": "Заявку успішно надіслано",
                "id": contact_obj.id
            }
        else:
            raise HTTPException(status_code=500, detail="Ошибка при сохранении")
            
    except Exception as e:
        logger.error(f"Error creating contact submission: {str(e)}")
        raise HTTPException(status_code=500, detail="Ошибка сервера")

# ... (get_contact_submissions и shutdown без изменений) ...
@api_router.get("/contact", response_model=List[ContactSubmission])
async def get_contact_submissions():
    try:
        contacts = await db.contacts.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
        for contact in contacts:
            if isinstance(contact.get('created_at'), str):
                contact['created_at'] = datetime.fromisoformat(contact['created_at'])
        return contacts
    except Exception as e:
        logger.error(f"Error fetching contacts: {str(e)}")
        raise HTTPException(status_code=500, detail="Ошибка сервера")

app.include_router(api_router)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()