# 모두의 제안 마스터 (Proposal Master) - 배포 가이드라인

이 프로젝트는 최신 React(Vite) 프론트엔드와 Python(FastAPI) 백엔드, 실시간 WebSocket(Yjs) 기술로 구성된 제안서 자동 생성 및 협업 플랫폼입니다.
이 문서는 작성된 `Dockerfile`과 `docker-compose.yml`을 사용하여 **사내 구축 스탠드얼론 망(단일 EC2/서버 기반)** 또는 **AWS 분산 클라우드 아키텍처**에 배포하는 방법을 다룹니다.

---

## 옵션 A. 단일 인스턴스 (EC2 / 사내 On-Premise) 배포
가장 빠르고 간편하게 전체 시스템을 구동하는 방식입니다.

1. **Docker 및 Docker Compose 설치 확인**
   - 대상 시스템에 `docker` 및 `docker-compose` 플러그인이 설치되어 있어야 합니다.
2. **리포지토리 클론 및 환경 변수 설정**
   - 백엔드 시크릿 정보를 설정합니다. 서버 루트에서 아래 파일을 생성하세요.
   ```bash
   # ./backend/.env
   OPENAI_API_KEY=your_key_here
   GEMINI_API_KEY=your_key_here
   PINECONE_API_KEY=your_key_here
   PINECONE_ENV=your_env_here
   ```
3. **서비스 컨테이너 빌드 및 백그라운드 구동**
   ```bash
   docker-compose build
   docker-compose up -d
   ```
4. **접속 확인**
   - 프론트엔드: `http://<서버IP또는도메인>:80`
   - 백엔드(Swagger API): `http://<서버IP또는도메인>:8000/docs`

> **주의사항**: `frontend/src/App.tsx` 파일 내에서 백엔드 호출 API 주소가 `http://127.0.0.1:8000` 로 하드코딩 되어있습니다. 실제 클라우드 인스턴스로 배포할 경우 호스트 IP나 도메인 주소로 프론트엔드 소스 내부의 Fetch Domain 주소를 변경하고 빌드해야 합니다.

---

## 옵션 B. AWS 기반 고가용성 멀티 서비스 (ECS & S3/CloudFront) 패턴
이 방식은 트래픽 급증(오토스케일링)과 데이터의 무결성(보안 분리)을 위한 아키텍처 구성입니다.

### 1) 데이터베이스 이관 (AWS RDS - PostgreSQL)
- 로컬 DB 대신 RDS를 프로비저닝하여 Pinecone 메타데이터 및 향후 추가될 회원의 데이터를 암호화 보관합니다. 퍼블릭 액세스를 끄고 백엔드 ECS 인스턴스에서만 접근할 수 있는 Private 서브넷에 둡니다.

### 2) 백엔드 분산 배포 (AWS ECS + ALB)
- `./backend/Dockerfile` 이미지를 빌드하여 **AWS ECR (Elastic Container Registry)** 에 푸시합니다.
- **ECS (Fargate 권장)** 태스크 정의를 통해 컨테이너를 프로비저닝합니다.
  - VPC의 Private 서브넷에 배치하여 보안을 강화합니다.
  - 환경변수(`.env`)는 **AWS Secrets Manager** 또는 **Parameter Store**를 사용해 주입합니다.
- **ALB (Application Load Balancer)** 를 백엔드 앞단에 둡니다. 보안 그룹은 ALB를 통해서만 EC2/ECS로 트래픽(포트 8000)이 인입될 수 있도록 설정합니다.

### 3) 프론트엔드 정적 파일 호스팅 (S3 + CloudFront)
- 로컬 또는 CI/CD 파이프라인에서 프론트엔드를 빌드합니다. `npm run build` 
- 산출물인 `dist` 폴더 내부 파일을 **S3 버킷 (정적 웹 호스팅 활성화 안함)** 으로 일괄 업로드합니다.
- **CloudFront** 배포를 생성하고 S3 버킷을 원격 소스(Origin)로 지정하여 전세계 CDN 라우팅 및 HTTPS 적용을 지원합니다.
- API 호출 경로: App 내 백엔드 호출 도메인을 ALB에서 구성한 도메인주소 혹은 라우팅된 DNS 주소(예: `api.proposalmaster.com`)로 교체합니다.

## 배포 전 필수 보안 체크 (Security)
- [ ] AWS 환경 접속 API 키(OPENAI, GEMINI 등)가 소스 코드 저장소에 평문으로 들어있는지 확인
- [ ] 프론트엔드 `.env` 파일에 백엔드 시크릿 키가 누출되어 노출되지 않았는지 점검
- [ ] Websocket(Yjs)은 HTTPS 환경의 배포에서는 반드시 `wss://` 프로토콜을 사용해야 브라우저 보안 정책(CORS, Mixed-content)에 걸리지 않습니다. Nginx/ALB 설정에서 WS 핸드셰이크가 통과하도록 라우팅해야 합니다.
