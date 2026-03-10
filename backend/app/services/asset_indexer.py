import os
from io import BytesIO
from pypdf import PdfReader
from langchain_openai import OpenAIEmbeddings
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from pydantic import BaseModel, Field
from pinecone import Pinecone

# LLM을 위한 pydantic 스키마 정의 (JSON 강제화)
class ResumeSchema(BaseModel):
    name: str = Field(description="이력서 대상자의 성명")
    skills: list[str] = Field(description="주요 기술 스택 및 자격증 목록")
    summary: str = Field(description="이력서 및 보유 기술의 핵심 요약 (200자 내외)")
    core_experience: str = Field(description="핵심 프로젝트 수행 경력 요약")

async def parse_and_index_resume(file_bytes: bytes, filename: str) -> dict:
    """
    이력서/실적증명 파일(PDF 기반 우선)을 읽어
    1. 텍스트 추출
    2. 생성형 AI로 핵심 이력 JSON 요약
    3. OpenAI 임베딩 후 Pinecone Vectors DB에 저장
    """
    try:
        # 1. 텍스트 추출 (현재 PDF 우선 지원 모델)
        text_content = ""
        if filename.lower().endswith('.pdf'):
            reader = PdfReader(BytesIO(file_bytes))
            for page in reader.pages:
                text_content += page.extract_text() + "\n"
        else:
            text_content = file_bytes.decode('utf-8', errors='ignore')
            
        if not text_content.strip():
            raise ValueError("추출할 수 있는 텍스트가 부족합니다.")
            
        print("[Log] PDF 텍스트 추출 완료. 길이:", len(text_content))

        # 2. AI로 이력서 핵심 정보 추출 (Gemini-2.5-flash 활용)
        llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            temperature=0.1,
            max_tokens=1000,
        )
        
        parser = JsonOutputParser(pydantic_object=ResumeSchema)
        
        prompt = ChatPromptTemplate.from_messages([
            ("system", "당신은 뛰어난 IT 인재 분석가입니다. 다음 이력서 문서를 읽고 반드시 지정된 JSON 포맷(name, skills, summary, core_experience)으로만 반환하세요.\n{format_instructions}"),
            ("user", "이력서 전문:\n\n{text_content}")
        ])
        
        chain = prompt | llm | parser
        parsed_resume = await chain.ainvoke({
            "text_content": text_content[:15000],  # 토큰 보호
            "format_instructions": parser.get_format_instructions()
        })
        
        print(f"[Log] AI 이력 추출 완료: {parsed_resume['name']}, 스킬: {len(parsed_resume['skills'])}개")

        # 3. Pinecone Vector DB에 적재 (Upsert)
        index_name = "proposal-master"
        pc_api_key = os.getenv("PINECONE_API_KEY")
        
        # Pinecone 키가 없거나 테스트 환경(인메모리 모드)일 경우
        if not pc_api_key or pc_api_key == "your-pinecone-api-key":
             print("[Warn] Pinecone 키가 없어 MOCK 저장 모드로 동작합니다.")
             return {
                 "status": "success",
                 "indexed_data": parsed_resume,
                 "pinecone_status": "MOCK_MODE_SAVED"
             }
             
        # 실제 Pinecone 저장 로직
        pc = Pinecone(api_key=pc_api_key)
        index = pc.Index(index_name)
        
        # 벡터 화 (OpenAI Embedding 사용 - RAG 파이프라인 통일)
        embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
        
        # 메타데이터로 묶기
        combined_text = f"이름: {parsed_resume['name']} | 스킬: {', '.join(parsed_resume['skills'])} | 소개: {parsed_resume['summary']} | 경력: {parsed_resume['core_experience']}"
        vector_val = await embeddings.aembed_query(combined_text)
        
        # 고유 ID 생성 (이름 기반)
        doc_id = f"resume_{parsed_resume['name']}_{hash(filename)}"
        
        # Pinecone 적재
        index.upsert(
            vectors=[
                {
                    "id": doc_id,
                    "values": vector_val,
                    "metadata": {
                        "type": "resume",
                        "name": parsed_resume['name'],
                        "text": combined_text,       # 추후 RAG에서 검색될 텍스트
                        "filename": filename
                    }
                }
            ]
        )
        
        return {
            "status": "success",
            "indexed_data": parsed_resume,
            "pinecone_status": "INDEXED_TO_CLOUD"
        }
        
    except Exception as e:
        print("[Error] 이력서 AI 적재 실패:", str(e))
        raise
