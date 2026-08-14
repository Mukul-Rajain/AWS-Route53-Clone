import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from sqlmodel import Session, select

from .database import engine, create_db_and_tables
from .models import User
from .auth import router as auth_router
from .routes.hosted_zones import router as hosted_zones_router
from .routes.dns_records import router as dns_records_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    with Session(engine) as session:
        statement = select(User).where(User.username == "admin")
        user = session.exec(statement).first()
        if not user:
            admin_user = User(username="admin", password="admin")
            session.add(admin_user)
            session.commit()
    yield

app = FastAPI(title="Route53 Clone API", lifespan=lifespan)

extra_origins = [o.strip() for o in os.environ.get("ALLOWED_ORIGINS", "").split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", *extra_origins],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(hosted_zones_router)
app.include_router(dns_records_router)
