from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional
from datetime import datetime, timedelta
from ..database import get_db
from ..models.user import User
from ..models.scan import ScanHistory, BlockedDomain
from ..schemas.user import UserResponse
from ..utils.auth import get_current_admin_user
from pydantic import BaseModel

router = APIRouter(prefix="/api/admin", tags=["Admin"])

class DashboardStats(BaseModel):
    total_users: int
    total_scans: int
    safe_scans: int
    suspicious_scans: int
    high_risk_scans: int
    scans_today: int

class BlockDomainRequest(BaseModel):
    domain: str
    reason: Optional[str] = None

@router.get("/stats", response_model=DashboardStats)
def get_dashboard_stats(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    total_users = db.query(User).count()
    total_scans = db.query(ScanHistory).count()
    safe_scans = db.query(ScanHistory).filter(ScanHistory.risk_category == "Safe").count()
    suspicious_scans = db.query(ScanHistory).filter(ScanHistory.risk_category == "Suspicious").count()
    high_risk_scans = db.query(ScanHistory).filter(ScanHistory.risk_category == "High Risk").count()
    
    today = datetime.utcnow().date()
    scans_today = db.query(ScanHistory).filter(
        func.date(ScanHistory.created_at) == today
    ).count()
    
    return DashboardStats(
        total_users=total_users,
        total_scans=total_scans,
        safe_scans=safe_scans,
        suspicious_scans=suspicious_scans,
        high_risk_scans=high_risk_scans,
        scans_today=scans_today
    )

@router.get("/users")
def get_all_users(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    total = db.query(User).count()
    users = db.query(User).order_by(User.created_at.desc()) \
        .offset((page - 1) * per_page) \
        .limit(per_page) \
        .all()
    
    return {
        "users": [
            {
                "id": u.id,
                "email": u.email,
                "username": u.username,
                "is_active": u.is_active,
                "is_admin": u.is_admin,
                "created_at": u.created_at,
                "scan_count": len(u.scans)
            } for u in users
        ],
        "total": total,
        "page": page,
        "pages": (total + per_page - 1) // per_page
    }

@router.post("/users/{user_id}/toggle-active")
def toggle_user_active(
    user_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot deactivate yourself")
    
    user.is_active = not user.is_active
    db.commit()
    
    return {"message": f"User {'activated' if user.is_active else 'deactivated'}"}

@router.get("/trends")
def get_phishing_trends(
    days: int = Query(7, ge=1, le=30),
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    start_date = datetime.utcnow() - timedelta(days=days)
    
    trends = db.query(
        func.date(ScanHistory.created_at).label('date'),
        ScanHistory.risk_category,
        func.count(ScanHistory.id).label('count')
    ).filter(
        ScanHistory.created_at >= start_date
    ).group_by(
        func.date(ScanHistory.created_at),
        ScanHistory.risk_category
    ).all()
    
    result = {}
    for trend in trends:
        date_str = str(trend.date)
        if date_str not in result:
            result[date_str] = {"Safe": 0, "Suspicious": 0, "High Risk": 0}
        result[date_str][trend.risk_category] = trend.count
    
    return result

@router.get("/blocked-domains")
def get_blocked_domains(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    domains = db.query(BlockedDomain).order_by(BlockedDomain.created_at.desc()).all()
    return [
        {
            "id": d.id,
            "domain": d.domain,
            "reason": d.reason,
            "created_at": d.created_at
        } for d in domains
    ]

@router.post("/block-domain")
def block_domain(
    request: BlockDomainRequest,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    existing = db.query(BlockedDomain).filter(BlockedDomain.domain == request.domain).first()
    if existing:
        raise HTTPException(status_code=400, detail="Domain already blocked")
    
    blocked = BlockedDomain(
        domain=request.domain,
        reason=request.reason,
        blocked_by=current_user.id
    )
    db.add(blocked)
    db.commit()
    
    return {"message": "Domain blocked successfully"}

@router.delete("/block-domain/{domain_id}")
def unblock_domain(
    domain_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    domain = db.query(BlockedDomain).filter(BlockedDomain.id == domain_id).first()
    if not domain:
        raise HTTPException(status_code=404, detail="Blocked domain not found")
    
    db.delete(domain)
    db.commit()
    
    return {"message": "Domain unblocked"}