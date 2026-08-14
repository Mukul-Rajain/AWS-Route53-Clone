import uuid
from fastapi import APIRouter, Depends, HTTPException, Header, status
from sqlmodel import Session, select
from typing import Optional

from .database import get_session
from .models import User
from .schemas import LoginRequest, LoginResponse, UserResponse
from .utils import get_current_user

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.post("/login", response_model=LoginResponse)
def login(request: LoginRequest, session: Session = Depends(get_session)):
    statement = select(User).where(User.username == request.username)
    user = session.exec(statement).first()
    
    if not user or user.password != request.password:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid username or password")
    
    token = str(uuid.uuid4())
    user.session_token = token
    session.add(user)
    session.commit()
    session.refresh(user)
    
    return LoginResponse(
        token=token,
        user={"id": user.id, "username": user.username}
    )

@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(authorization: Optional[str] = Header(None), session: Session = Depends(get_session)):
    user = get_current_user(session, authorization)
    if user:
        user.session_token = None
        session.add(user)
        session.commit()
    return

@router.get("/me", response_model=UserResponse)
def get_me(authorization: Optional[str] = Header(None), session: Session = Depends(get_session)):
    user = get_current_user(session, authorization)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    return UserResponse(id=user.id, username=user.username)
