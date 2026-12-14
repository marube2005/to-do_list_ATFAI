from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from datetime import datetime

# ---- Auth ----
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)

class UserOut(BaseModel):
    id: int
    email: EmailStr
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

# ---- Items ----
class ItemCreate(BaseModel):
    text: str = Field(min_length=1, max_length=500)

class ItemUpdate(BaseModel):
    text: Optional[str] = Field(default=None, min_length=1, max_length=500)
    done: Optional[bool] = None

class ItemOut(BaseModel):
    id: int
    text: str
    done: bool
    list_id: int
    class Config:
        from_attributes = True

# ---- Lists ----
class ListCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)

class ListUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=120)

class ListOut(BaseModel):
    id: int
    name: str
    items: List[ItemOut] = []
    open_count: int = 0
    class Config:
        from_attributes = True