import random
import string
import uuid
from typing import Optional
from sqlmodel import Session, select
from fastapi import HTTPException, status, Depends
from .database import get_session
from .models import User

def generate_zone_id() -> str:
    random_str = "".join(random.choices(string.ascii_uppercase + string.digits, k=12))
    return f"/hostedzone/Z{random_str}"

def generate_record_id() -> str:
    return str(uuid.uuid4())

def get_current_user(session: Session, token: Optional[str]) -> Optional[User]:
    if not token:
        return None
    
    if token.startswith("Bearer "):
        token = token[7:]
    
    statement = select(User).where(User.session_token == token)
    user = session.exec(statement).first()
    return user

from fastapi import Header

def require_auth(authorization: Optional[str] = Header(None), session: Session = Depends(get_session)) -> User:
    user = get_current_user(session, authorization)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    return user
