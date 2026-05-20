from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Query
from sqlalchemy.orm import Session
from typing import Optional
from ..database import get_db
from ..models.user import User
from ..models.scan import ScanHistory
from ..schemas.scan import ScanRequest, ScanResponse, ScanHistoryList, ScanHistoryItem
from ..utils.auth import get_current_user
from ..utils.security import validate_file_extension, sanitize_input
from ..config import settings
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))
from ai_engine.analyzer import PhishingAnalyzer

router = APIRouter(prefix="/api/scan", tags=["Email Scanning"])

# Initialize analyzer
analyzer = None

def get_analyzer():
    global analyzer
    if analyzer is None:
        analyzer = PhishingAnalyzer()
    return analyzer

@router.post("/analyze", response_model=ScanResponse)
async def analyze_email(
    request: ScanRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    analyzer = get_analyzer()
    
    # Sanitize input
    email_content = sanitize_input(request.email_content)
    
    if len(email_content) < 10:
        raise HTTPException(status_code=400, detail="Email content is too short")
    
    # Analyze email
    result = analyzer.analyze(email_content)
    
    # Save to history
    scan = ScanHistory(
        user_id=current_user.id,
        email_content=email_content,
        risk_score=result["risk_score"],
        risk_category=result["risk_category"],
        confidence_score=result["confidence_score"],
        explanation=result["explanation"],
        detected_signals=str(result["detected_signals"]),
        highlighted_content=str(result["highlighted_content"])
    )
    db.add(scan)
    db.commit()
    db.refresh(scan)
    
    return ScanResponse(
        id=scan.id,
        risk_score=result["risk_score"],
        risk_category=result["risk_category"],
        confidence_score=result["confidence_score"],
        explanation=result["explanation"],
        detected_signals=result["detected_signals"],
        highlighted_content=result["highlighted_content"],
        created_at=scan.created_at
    )

@router.post("/upload", response_model=ScanResponse)
async def upload_email_file(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Validate file
    if not validate_file_extension(file.filename, settings.ALLOWED_EXTENSIONS):
        raise HTTPException(
            status_code=400, 
            detail=f"Invalid file type. Allowed: {settings.ALLOWED_EXTENSIONS}"
        )
    
    content = await file.read()
    
    if len(content) > settings.MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large. Maximum 10MB")
    
    try:
        email_content = content.decode('utf-8')
    except UnicodeDecodeError:
        email_content = content.decode('latin-1')
    
    # Analyze
    analyzer = get_analyzer()
    result = analyzer.analyze(sanitize_input(email_content))
    
    # Save to history
    scan = ScanHistory(
        user_id=current_user.id,
        email_content=email_content[:10000],  # Limit stored content
        risk_score=result["risk_score"],
        risk_category=result["risk_category"],
        confidence_score=result["confidence_score"],
        explanation=result["explanation"],
        detected_signals=str(result["detected_signals"]),
        highlighted_content=str(result["highlighted_content"])
    )
    db.add(scan)
    db.commit()
    db.refresh(scan)
    
    return ScanResponse(
        id=scan.id,
        risk_score=result["risk_score"],
        risk_category=result["risk_category"],
        confidence_score=result["confidence_score"],
        explanation=result["explanation"],
        detected_signals=result["detected_signals"],
        highlighted_content=result["highlighted_content"],
        created_at=scan.created_at
    )

@router.get("/history", response_model=ScanHistoryList)
def get_scan_history(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    risk_filter: Optional[str] = None,
    search: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(ScanHistory).filter(ScanHistory.user_id == current_user.id)
    
    if risk_filter:
        query = query.filter(ScanHistory.risk_category == risk_filter)
    
    if search:
        query = query.filter(ScanHistory.email_content.ilike(f"%{search}%"))
    
    total = query.count()
    pages = (total + per_page - 1) // per_page
    
    scans = query.order_by(ScanHistory.created_at.desc()) \
        .offset((page - 1) * per_page) \
        .limit(per_page) \
        .all()
    
    return ScanHistoryList(
        scans=[
            ScanHistoryItem(
                id=s.id,
                risk_score=s.risk_score,
                risk_category=s.risk_category,
                confidence_score=s.confidence_score,
                email_preview=s.email_content[:100] + "..." if len(s.email_content) > 100 else s.email_content,
                created_at=s.created_at
            ) for s in scans
        ],
        total=total,
        page=page,
        pages=pages
    )

@router.get("/history/{scan_id}", response_model=ScanResponse)
def get_scan_detail(
    scan_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    scan = db.query(ScanHistory).filter(
        ScanHistory.id == scan_id,
        ScanHistory.user_id == current_user.id
    ).first()
    
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")
    
    import ast
    return ScanResponse(
        id=scan.id,
        risk_score=scan.risk_score,
        risk_category=scan.risk_category,
        confidence_score=scan.confidence_score,
        explanation=scan.explanation,
        detected_signals=ast.literal_eval(scan.detected_signals) if scan.detected_signals else [],
        highlighted_content=ast.literal_eval(scan.highlighted_content) if scan.highlighted_content else {},
        created_at=scan.created_at
    )

@router.delete("/history/{scan_id}")
def delete_scan(
    scan_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    scan = db.query(ScanHistory).filter(
        ScanHistory.id == scan_id,
        ScanHistory.user_id == current_user.id
    ).first()
    
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")
    
    db.delete(scan)
    db.commit()
    
    return {"message": "Scan deleted successfully"}