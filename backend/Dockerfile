# 1. Base Image
FROM python:3.11-slim

# 2. System Dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# 3. Working Directory
WORKDIR /app

# 4. Python Dependencies
# 성능을 위해 requirements.txt만 먼저 복사 후 캐싱 이용
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# [Phase 4] 실시간 웹소켓, PPT 생성 등 추가된 필수 패키지를 안전망으로 추가 설치
RUN pip install --no-cache-dir ypy-websocket y-py python-pptx

# 5. Copy Application Source Code
COPY . .

# 6. Expose Port
EXPOSE 8000

# 7. Start Uvicorn Server (ASGI)
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
