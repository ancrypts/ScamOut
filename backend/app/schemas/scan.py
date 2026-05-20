from pydantic import BaseModel
from typing import List, Optional, Dict
from datetime import datetime

class ScanRequest(BaseModel):
    email_content: str

class SignalDetection(BaseModel):
    type: str
    text: str
    severity: str  # high, medium, low
    explanation: str

class ScanResponse(BaseModel):
    id: int
    risk_score: float
    risk_category: str
    confidence_score: float
    explanation: str
    detected_signals: List[SignalDetection]
    highlighted_content: Dict
    created_at: datetime

class ScanHistoryItem(BaseModel):
    id: int
    risk_score: float
    risk_category: str
    confidence_score: float
    email_preview: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class ScanHistoryList(BaseModel):
    scans: List[ScanHistoryItem]
    total: int
    page: int
    pages: int