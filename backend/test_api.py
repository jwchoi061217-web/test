import fitz
import json
import asyncio
import os
from app.services.parser import parse_rfp_document
from dotenv import load_dotenv, find_dotenv

env_path = find_dotenv()
print(f"[*] dotenv path found: {env_path}")
load_dotenv(env_path, override=True)

# Debug: Check if key is loaded
api_key = os.getenv("OPENAI_API_KEY")
print(f"[*] OPENAI_API_KEY is loaded: {bool(api_key)}")
if api_key:
    # Print the first few characters to verify it's the correct string
    print(f"[*] Key starts with: {api_key[:10]}...")

def create_test_pdf():
    doc = fitz.open()
    page = doc.new_page()
    text_en = (
        "Proposal Request (RFP) Details:\n"
        "1. Requirements: Build React.js frontend, Build FastAPI backend, Deploy on AWS.\n"
        "2. Scoring Table: Technical 80 points, Price 20 points, Management 10 points.\n"
        "3. Penalty Factors: Missing doc -2 points, Late submission -5 points."
    )
    page.insert_text(fitz.Point(50, 72), text_en, fontsize=12)
    doc.save("test_rfp.pdf")
    doc.close()
    print("[1] 테스트용 PDF 파일 생성 완료.")

async def test_module():
    create_test_pdf()
    
    with open("test_rfp.pdf", "rb") as f:
        file_content = f.read()
        
    print("[2] parse_rfp_document 직접 호출 (AI 분석 중...)..")
    result = await parse_rfp_document(file_content, "test_rfp.pdf")
    
    print("\n[3] 파장 결과:")
    print(json.dumps(result, indent=2, ensure_ascii=False))

if __name__ == "__main__":
    asyncio.run(test_module())
