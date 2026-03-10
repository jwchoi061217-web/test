import os
from pinecone import Pinecone
from langchain_openai import OpenAIEmbeddings

# 인메모리 벡터 저장소 (MVP 테스트용 폴백)
# Pinecone API 로드가 불가능하거나 크레딧이 부족할 경우를 대비하여 목업 데이터 유지
MOCK_ASSETS = [
    {
        "id": "project_a",
        "type": "proposal",
        "content": "[과거제안서-A] 생성형 AI 활용 사내 교육 시스템 구축 (유사 사업 레퍼런스)",
        "score": 0.89
    },
    {
        "id": "hr_001",
        "type": "resume",
        "content": "[이력서-홍길동] 클라우드 아키텍처 및 교육 플랫폼 개발 10년 경력 (정보처리기사)",
        "score": 0.75
    }
]

def init_pinecone():
    api_key = os.getenv("PINECONE_API_KEY")
    if not api_key:
        return None
    return Pinecone(api_key=api_key)

async def retrieve_similar_assets(requirements: list) -> dict:
    """
    RFP에서 추출된 필수 요구사항 키워드들을 바탕으로
    과거 제안서(유사 사업)와 사내 이력서(투입 인력)를 Pinecone에서 검색합니다.
    """
    if not requirements:
        return {"similar_proposals": [], "matched_personnel": []}
        
    pc = init_pinecone()
    query_text = " ".join(requirements)
    
    # 1. Pinecone 연동 환경이 구성되어 있고 API 키가 있으면 실제 검색 시도
    if pc:
        try:
            index_name = "proposal-master"
            existing_indexes = [idx["name"] for idx in pc.list_indexes()]
            
            if index_name in existing_indexes:
                index = pc.Index(index_name)
                embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
                
                # 검색어 벡터화
                query_vector = await embeddings.aembed_query(query_text)
                
                # Pinecone에서 상위 3개 검색
                results = index.query(
                    vector=query_vector, 
                    top_k=3, 
                    include_metadata=True
                )
                
                proposals = []
                personnel = []
                
                for match in results.get("matches", []):
                    metadata = match.get("metadata", {})
                    asset_type = metadata.get("type")
                    content = metadata.get("text", "")
                    score = match.get("score", 0.0)
                    
                    item = {
                        "id": match.get("id"),
                        "type": asset_type,
                        "content": content,
                        "score": score
                    }
                    
                    if asset_type == "proposal":
                        proposals.append(item)
                    elif asset_type == "resume":
                        personnel.append(item)
                        
                # 실제 검색 결과가 있으면 이를 반환 (크레딧 잔액 충분 시)
                if proposals or personnel:
                    return {
                        "similar_proposals": proposals,
                        "matched_personnel": personnel
                    }
        except Exception as e:
            print(f"[Warn] Pinecone 실제 RAG 검색 실패: {e} - 폴백 로직(Mock) 작동 중")
            
    # 2. 크레딧 한도 초과 오류(429) 등이 발생했거나 Pinecone 키가 없으면 목업 데이터로 폴백
    print("[Warn] Pinecone 키를 찾을 수 없거나 결제 한도/인덱스 부재로 Mock 데이터 반환")
    return {
        "similar_proposals": [asset for asset in MOCK_ASSETS if asset["type"] == "proposal"],
        "matched_personnel": [asset for asset in MOCK_ASSETS if asset["type"] == "resume"],
    }
