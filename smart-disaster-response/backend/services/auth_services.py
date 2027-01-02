import os
from pathlib import Path
from datetime import datetime, timedelta, timezone

import jwt

from dotenv import load_dotenv
from pwdlib import PasswordHash

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request,
    Response
)

from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)

from pydantic import BaseModel, EmailStr, Field

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from database import get_db
from database_models import User


# =====================================================
# 1. CONFIGURATION
# =====================================================

BACKEND_DIR = Path(__file__).resolve().parents[1]

load_dotenv(BACKEND_DIR / ".env")

SECRET_KEY = os.getenv("AUTH_JWT_SECRET")

if not SECRET_KEY:
    raise RuntimeError("AUTH_JWT_SECRET not configured.")

ALGORITHM = "HS256"
TOKEN_EXPIRY_HOURS = 1

SESSION_COOKIE_NAME = "sdr_session"
SESSION_COOKIE_PATH = "/api"

BROWSER_ORIGIN = os.getenv(
    "AUTH_BROWSER_ORIGIN",
    "http://localhost:5173"
).strip().rstrip("/")

COOKIE_SECURE = BROWSER_ORIGIN.startswith("https://")

password_hasher = PasswordHash.recommended()

dummy_hash = password_hasher.hash(
    "dummy-password-for-authentication-timing"
)

security = HTTPBearer(auto_error=False)

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# =====================================================
# 2. REQUEST MODELS
# =====================================================

class RegisterRequest(BaseModel):

    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)


class LoginRequest(BaseModel):

    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


# =====================================================
# 3. REQUEST ORIGIN VALIDATION
# =====================================================

def require_browser_origin(request: Request):

    if request.headers.get("origin") != BROWSER_ORIGIN:

        raise HTTPException(
            status_code=403,
            detail="Untrusted request origin."
        )


# =====================================================
# 4. TOKEN GENERATION
# =====================================================

def create_access_token(user_id: int):

    now = datetime.now(timezone.utc)

    payload = {
        "sub": str(user_id),
        "iat": now,
        "exp": now + timedelta(hours=TOKEN_EXPIRY_HOURS)
    }

    return jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


# =====================================================
# 5. USER REGISTRATION
# =====================================================

@router.post("/register", status_code=201)
def register_user(
    request: RegisterRequest,
    db: Session = Depends(get_db)
):

    name = request.name.strip()
    email = request.email.strip().lower()

    if len(name) < 2:
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid name."
        )

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    new_user = User(
        name=name,
        email=email,
        password_hash=password_hasher.hash(request.password)
    )

    try:

        db.add(new_user)
        db.commit()
        db.refresh(new_user)

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    return {
        "message": "Registration successful",
        "user_id": new_user.id,
        "name": new_user.name,
        "email": new_user.email
    }


# =====================================================
# 6. USER LOGIN
# =====================================================

@router.post("/login")
def login_user(
    request: LoginRequest,
    db: Session = Depends(get_db)
):

    email = request.email.strip().lower()

    user = db.query(User).filter(
        User.email == email
    ).first()

    valid_password = password_hasher.verify(
        request.password,
        user.password_hash if user else dummy_hash
    )

    if not user or not valid_password:

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    token = create_access_token(user.id)

    return {
        "message": "Login successful",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email
        }
    }


# =====================================================
# 7. PERSISTENT BROWSER LOGIN
# =====================================================

@router.post("/session")
def start_browser_session(
    request: LoginRequest,
    response: Response,
    http_request: Request,
    db: Session = Depends(get_db)
):

    require_browser_origin(http_request)

    result = login_user(request, db)

    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=result["access_token"],
        max_age=TOKEN_EXPIRY_HOURS * 3600,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="strict",
        path=SESSION_COOKIE_PATH
    )

    response.headers["Cache-Control"] = "no-store"

    return {
        "message": "Login successful",
        "user": result["user"]
    }


# =====================================================
# 8. BROWSER LOGOUT
# =====================================================

@router.post("/logout")
def logout_user(
    request: Request,
    response: Response
):

    require_browser_origin(request)

    response.delete_cookie(
        key=SESSION_COOKIE_NAME,
        path=SESSION_COOKIE_PATH,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="strict"
    )

    response.headers["Cache-Control"] = "no-store"

    return {
        "message": "Logout successful"
    }


# =====================================================
# 9. IDENTIFY AUTHENTICATED USER
# =====================================================

def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):

    credentials_error = HTTPException(
        status_code=401,
        detail="Invalid or expired authentication token.",
        headers={"WWW-Authenticate": "Bearer"}
    )

    if credentials is not None:

        token = credentials.credentials

    else:

        token = request.cookies.get(SESSION_COOKIE_NAME)

        if token and request.method not in {
            "GET", "HEAD", "OPTIONS"
        }:

            require_browser_origin(request)

    if not token:
        raise credentials_error

    try:

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
            options={
                "require": ["sub", "iat", "exp"]
            }
        )

        user_id = int(payload["sub"])

        if user_id <= 0:
            raise credentials_error

    except (jwt.InvalidTokenError, ValueError, TypeError):
        raise credentials_error

    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if user is None:
        raise credentials_error

    return user


# =====================================================
# 10. CURRENT USER PROFILE
# =====================================================

@router.get("/me")
def get_profile(
    current_user: User = Depends(get_current_user)
):

    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email
    }