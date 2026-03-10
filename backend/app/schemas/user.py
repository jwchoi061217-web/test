from pydantic import BaseModel, EmailStr
from typing import Optional

# 기본 응답(Token) 스키마
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# 응답용 User 스키마 (비밀번호 제외)
class UserOut(BaseModel):
    id: int
    email: EmailStr
    name: str
    role: str
    is_active: bool

    class Config:
        orm_mode = True

# 가입시 요청 스키마
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: str = "PL" # 기본값 PL, 선택적 PM 가입 (실제 서비스선 관리자가 부여해야 하지만 데모 편의성 위해 허용)

# 로그인시 요청 스키마 (OAuth2FormData도 쓰지만 JSON으로도 지원)
class UserLogin(BaseModel):
    email: EmailStr
    password: str
