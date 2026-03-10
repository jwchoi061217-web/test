import io
import json
from pptx import Presentation
from pptx.util import Inches, Pt
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from pydantic import BaseModel, Field

class SlideContent(BaseModel):
    title: str = Field(description="슬라이드 제목")
    body_points: list[str] = Field(description="해당 슬라이드에 들어갈 본문 개별 문장들 (줄바꿈 구분)")

class PPTPresentation(BaseModel):
    slides: list[SlideContent] = Field(description="발표 자료 슬라이드 리스트 (최대 5~7개 권장)")

ppt_prompt = ChatPromptTemplate.from_messages([
    ("system", """당신은 주어진 제안서 초안 텍스트를 핵심만 요약하여 발표용 파워포인트(PPT) 구조로 전환하는 전문가입니다.
다음 추출 양식에 따라 JSON 형식으로만 반환하세요:
{{
    "slides": [
        {{"title": "슬라이드 1 제목 (예: 추진 배경)", "body_points": ["요약 문장 1", "요약 문장 2"]}},
        {{"title": "슬라이드 2 제목 (예: 아키텍처)", "body_points": ["내용 1", "내용 2"]}}
    ]
}}
Markdown JSON 코드블록(```json ... ```) 없이 순수 JSON 텍스트만 출력하세요."""),
    ("user", "다음 제안서 초안 정보를 기반으로 각 장의 핵심 내용을 논리적 슬라이드로 분할 및 구성해주세요:\n\n{text}")
])

async def generate_ppt_from_draft(draft_content: str) -> bytes:
    """
    1. 제안서 초안 텍스트를 파라미터로 받아 AI(Gemini)에 슬라이드 구조화를 요청합니다.
    2. 생성된 JSON 구조를 순회하여 python-pptx를 이용해 실제 PowerPoint 슬라이드를 만듭니다.
    3. 메모리 내(BytesIO)에 작성 후 바이트 스트림을 반환합니다.
    """
    
    # 1. AI 기반 텍스트 슬라이드 구조화 (Gemini 2.5 Flash 사용)
    try:
        llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.3)
        chain = ppt_prompt | llm | JsonOutputParser()
        
        # 글이 너무 길 경우 토큰 이슈 방지를 위해 최대 10000자에서 슬라이싱
        structured_slides = await chain.ainvoke({"text": draft_content[:10000]})
    except Exception as e:
        print(f"[Warn] PPT Generation AI Error: {e}")
        # AI 호출 실패 시 폴백(Fallback) 단일 슬라이드 반환
        structured_slides = {
            "slides": [
                {"title": "제안 초안 요약 (AI 맵핑 임시 에러)", "body_points": ["AI 파싱에 실패하여 일부 원문을 표출합니다.", draft_content[:300] + "..."]}
            ]
        }
        
    slides_data = structured_slides.get("slides", [])
    
    # 2. python-pptx 인스턴스 생성
    prs = Presentation()
    
    # [인터페이스 고정] 메인 커버 슬라이드 
    # pptx 라이브러리의 0번 레이아웃은 제목(Title) 포맷
    title_slide_layout = prs.slide_layouts[0]
    cover_slide = prs.slides.add_slide(title_slide_layout)
    cover_slide.shapes.title.text = "입찰 제안 마스터 (Proposal Master)"
    cover_slide.placeholders[1].text = "AI 기반 요약 제안서 PPT 첨부"
    
    # [본문 동적 추가] 내용 슬라이드
    # pptx 라이브러리의 1번 레이아웃은 제목+불릿 내용(Bullet Content) 포맷
    bullet_slide_layout = prs.slide_layouts[1]
    
    for slide_info in slides_data:
        new_slide = prs.slides.add_slide(bullet_slide_layout)
        
        # 제목 주입
        new_slide.shapes.title.text = slide_info.get("title", "내용 없음")
        
        # 텍스트 프레임(목차) 주입
        body_shape = new_slide.placeholders[1]
        tf = body_shape.text_frame
        
        points = slide_info.get("body_points", [])
        if points:
            # 첫 번째 단락(bullet) 추가
            tf.text = points[0]
            # 추가 단락들 추가
            for point in points[1:]:
                p = tf.add_paragraph()
                p.text = str(point)
    
    # 3. 메모리 스트림(IO)에 바이너리로 저장하여 응답값 준비
    ppt_io = io.BytesIO()
    prs.save(ppt_io)
    ppt_io.seek(0)
    
    return ppt_io.getvalue()
