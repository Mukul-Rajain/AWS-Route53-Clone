from typing import Optional
from sqlmodel import SQLModel, Field
from datetime import datetime

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    username: str = Field(unique=True, index=True)
    password: str
    session_token: Optional[str] = None

class HostedZone(SQLModel, table=True):
    id: str = Field(primary_key=True)
    name: str
    type: str
    record_count: int = Field(default=0)
    comment: Optional[str] = None
    created_at: str
    updated_at: str

class DnsRecord(SQLModel, table=True):
    id: str = Field(primary_key=True)
    zone_id: str = Field(foreign_key="hostedzone.id")
    name: str
    type: str
    value: str
    ttl: int = Field(default=300)
    routing_policy: str = Field(default="Simple")
    created_at: str
    updated_at: str
