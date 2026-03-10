import os
import asyncio
from dotenv import load_dotenv, find_dotenv
from langchain_openai import OpenAIEmbeddings
from pinecone import Pinecone, ServerlessSpec

# Load environment variables
env_path = find_dotenv()
load_dotenv(env_path, override=True)

# 샘플 사내 자산 데이터 (이력서, 제안서)
MOCK_ASSETS = [
    {
        "id": "project_a",
        "type": "proposal",
        "content": "[과거제안서-A] 생성형 AI 활용 사내 교육 시스템 구축 (유사 사업 레퍼런스)",
    },
    {
        "id": "hr_001",
        "type": "resume",
        "content": "[이력서-홍길동] 클라우드 아키텍처 및 교육 플랫폼 개발 10년 경력 (정보처리기사)",
    }
]

def get_pinecone_index(index_name="proposal-master"):
    api_key = os.environ.get("PINECONE_API_KEY")
    if not api_key:
        raise ValueError("PINECONE_API_KEY 가 설정되지 않았습니다.")
        
    pc = Pinecone(api_key=api_key)
    
    # 인덱스가 없을 경우 생성
    # Pinecone Serverless 무료 티어를 기준으로 us-east-1 (aws) 설정
    existing_indexes = [index_info["name"] for index_info in pc.list_indexes()]
    if index_name not in existing_indexes:
        print(f"[*] 인덱스 '{index_name}' 생성 중...")
        pc.create_index(
            name=index_name,
            dimension=1536, # text-embedding-3-small dimension
            metric="cosine",
            spec=ServerlessSpec(
                cloud="aws",
                region="us-east-1"
            )
        )
    return pc.Index(index_name)

async def ingest_assets():
    try:
        print("[1] Pinecone 인덱스 및 임베딩 모델 연결...")
        index = get_pinecone_index()
        embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
        
        texts = [asset["content"] for asset in MOCK_ASSETS]
        
        print(f"[2] OpenAI 모델을 통한 텍스트 임베딩 추출 시도 ({len(texts)}건)...")
        embedded_vectors = await embeddings.aembed_documents(texts)
            
        print("[3] Pinecone에 벡터 데이터 저장 (Upsert)...")
        upsert_data = []
        for i, asset in enumerate(MOCK_ASSETS):
            upsert_data.append({
                "id": asset["id"],
                "values": embedded_vectors[i],
                "metadata": {"type": asset["type"], "text": asset["content"]}
            })
            
        index.upsert(vectors=upsert_data)
        print(f"[4] 완료: 총 {len(upsert_data)}개의 자산이 벡터 데이터베이스에 저장되었습니다.")
        
    except Exception as e:
        print(f"\n[!] 데이터 처리 중 오류 발생: {e}")
        print("💡 OpenAI API의 크레딧 한도 초과(429) 혹은 Pinecone 설정 누락일 수 있습니다.")
        print("API Key 충전 후 다시 실행해주세요.")

if __name__ == "__main__":
    asyncio.run(ingest_assets())
