from typing import Optional, List
from pydantic import BaseModel
from .models import HostedZone, DnsRecord

class CreateHostedZoneRequest(BaseModel):
    name: str
    type: str
    comment: Optional[str] = None

class UpdateHostedZoneRequest(BaseModel):
    comment: Optional[str] = None

class CreateDnsRecordRequest(BaseModel):
    name: str
    type: str
    value: str
    ttl: Optional[int] = 300

class UpdateDnsRecordRequest(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None
    value: Optional[str] = None
    ttl: Optional[int] = None

class BulkDeleteRequest(BaseModel):
    ids: List[str]

class LoginRequest(BaseModel):
    username: str
    password: str

class LoginResponse(BaseModel):
    token: str
    user: dict

class UserResponse(BaseModel):
    id: int
    username: str
