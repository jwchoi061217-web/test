# 1. 빌드 스테이지
FROM node:20-alpine as builder

WORKDIR /app

# npm 의존성 복사 및 설치
COPY package.json package-lock.json ./ 
RUN npm install

# 소스코드 복사 및 빌드
COPY . .
RUN npm run build

# 2. 프로덕션 스테이지 (Nginx)
FROM nginx:alpine

# Vite 빌드 산출물을 Nginx 정적 폴더로 복사
COPY --from=builder /app/dist /usr/share/nginx/html

# SPA 라우팅을 위한 Nginx 설정
RUN echo 'server { \
    listen       80; \
    server_name  localhost; \
    location / { \
        root   /usr/share/nginx/html; \
        index  index.html index.htm; \
        try_files $uri $uri/ /index.html; \
    } \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
