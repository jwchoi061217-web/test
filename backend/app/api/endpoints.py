from fastapi import APIRouter, UploadFile, File, HTTPException, Response
from pydantic import BaseModel
from app.services.parser import parse_rfp_document
from app.services.ppt_generator import generate_ppt_from_draft
from app.services.asset_indexer import parse_and_index_resume

router = APIRouter()

@router.post("/parse-rfp")
async def parse_rfp_endpoint(file: UploadFile = File(...)):
    if not file.filename.endswith(('.pdf', '.hwp', '.docx')):
        raise HTTPException(status_code=400, detail="지원하지 않는 파일 형식입니다. (PDF, HWP, DOCX 지원)")
    
    try:
        # 파일을 읽어 서비스 레이어로 전달
        file_content = await file.read()
        
        # 파일 파싱 및 AI 추출 로직 호출 (임시 뼈대)
        result = await parse_rfp_document(file_content, file.filename)
        
        return {
            "status": "success",
            "filename": file.filename,
            "parsed_data": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"문서 파싱 중 오류 발생: {str(e)}")

class PPTExportRequest(BaseModel):
    draftContent: str

@router.post("/export-ppt")
async def export_ppt_endpoint(request: PPTExportRequest):
    """
    제안서 초안을 입력받아 AI를 통해 PPT 슬라이드로 요약 및 생성 후
    클라이언트에 바이너리 파일(.pptx)로 내려줍니다.
    """
    try:
        ppt_bytes = await generate_ppt_from_draft(request.draftContent)
        return Response(
            content=ppt_bytes,
            media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation",
            headers={
                "Content-Disposition": "attachment; filename=proposal_draft.pptx"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PPT 생성 중 서버 오류 발생: {str(e)}")

@router.post("/upload-resume")
async def upload_resume_endpoint(file: UploadFile = File(...)):
    """
    (Phase 6 Admin) 사내 이력서/자격증명서 파일을 업로드받아 
    AI로 경력을 요약하고 Pinecone 백터 DB에 즉시 적재(Upsert)합니다.
    """
    if not file.filename.endswith(('.pdf', '.hwp', '.docx', '.txt')):
        raise HTTPException(status_code=400, detail="이력서는 PDF, HWP, DOCX, TXT 포맷만 지원합니다.")
        
    try:
        file_content = await file.read()
        
        # AI 요약 및 Pinecone 벡터화 서비스단 호출
        indexing_result = await parse_and_index_resume(file_content, file.filename)
        
        return {
            "status": "success",
            "message": "인재 자산이 성공적으로 AI 지식 베이스(Pinecone)에 저장되었습니다.",
            "data": indexing_result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"이력서 AI 분석 및 DB 저장 실패: {str(e)}")
