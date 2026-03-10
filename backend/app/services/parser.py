import io
import json
import fitz  # PyMuPDF
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from app.services.rag import retrieve_similar_assets

# 프롬프트 정의: 구조화된 JSON 출력을 지시
rfp_extraction_prompt = ChatPromptTemplate.from_messages([
    ("system", """당신은 공공기관 입찰 제안요청서(RFP)를 분석하는 전문가입니다.
제시된 텍스트에서 다음 정보를 추출하여 반드시 JSON 형식으로만 반환하세요:
{{
    "requirements": ["필수 요구사항 1", "필수 요구사항 2", ...],
    "scoring_table": {{"항목1": "배점", "항목2": "배점", ...}},
    "penalty_factors": ["감점 요인 1", "감점 요인 2", ...]
}}
정보가 없는 경우 빈 리스트([])나 빈 객체({{}})를 반환하세요. JSON 코드블록(```json ... ```)없이 순수 JSON 텍스트만 반환하세요."""),
    ("user", "다음 RFP 텍스트를 분석해주세요:\n\n{text}")
])

async def parse_rfp_document(file_content: bytes, filename: str) -> dict:
    """
    업로드된 문서에서 텍스트를 추출하고 (1차 MVP: PDF 우선 지원)
    AI를 통해 요구사항, 배점표 등을 구조화하여 반환
    """
    extracted_text = ""
    
    if filename.endswith(".pdf"):
        # PyMuPDF를 사용해 메모리 내 바이트 스트림에서 PDF 열기
        doc = fitz.open(stream=file_content, filetype="pdf")
        for page in doc:
            extracted_text += page.get_text()
        doc.close()
    else:
        extracted_text = f"[{filename}] 임시 텍스트 확장자 지원 예정"

    # 테스트용 프론트엔드 반환 Snippet
    snippet = extracted_text[:500] + "..." if len(extracted_text) > 500 else extracted_text
    
    # LangChain 연동 로직
    try:
        # MVP 단계에서는 gpt-4o-mini를 사용하여 테스트
        llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
        chain = rfp_extraction_prompt | llm | JsonOutputParser()
        
        # 텍스트가 너무 길 경우 초반부 15000자만 우선 컨텍스트로 사용 (비용 및 토큰 리밋 방지 용도)
        analysis_text = extracted_text[:15000]
        structured_data = await chain.ainvoke({"text": analysis_text})
        
        # RAG 기반 유사 제안서 및 인력 매칭 조회 추가
        rag_results = await retrieve_similar_assets(structured_data.get("requirements", []))
        
        return {
            "raw_text_snippet": snippet,
            "requirements": structured_data.get("requirements", []),
            "scoring_table": structured_data.get("scoring_table", {}),
            "penalty_factors": structured_data.get("penalty_factors", []),
            "similar_proposals": rag_results.get("similar_proposals", []),
            "matched_personnel": rag_results.get("matched_personnel", [])
        }
        
    except Exception as e:
        print(f"AI 파싱 중 오류 발생: {e}")
        # API 오류 혹은 설정 누락시 폴백
        return {
            "raw_text_snippet": snippet,
            "requirements": ["(AI 분석 오류 - " + str(e) + ")"],
            "scoring_table": {},
            "penalty_factors": [],
            "similar_proposals": [],
            "matched_personnel": []
        }
