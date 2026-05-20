import re
from typing import List, Dict, Tuple
import hashlib

def validate_file_extension(filename: str, allowed_extensions: set) -> bool:
    """Validate file extension against allowed extensions."""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in [ext.lstrip('.') for ext in allowed_extensions]

def sanitize_input(text: str) -> str:
    """Basic input sanitization."""
    # Remove potential script injections
    text = re.sub(r'<script[^>]*>.*?</script>', '', text, flags=re.IGNORECASE | re.DOTALL)
    text = re.sub(r'javascript:', '', text, flags=re.IGNORECASE)
    return text.strip()

def extract_urls(text: str) -> List[str]:
    """Extract URLs from text."""
    url_pattern = r'https?://[^\s<>"]+|www\.[^\s<>"]+'
    return re.findall(url_pattern, text, re.IGNORECASE)

def extract_email_addresses(text: str) -> List[str]:
    """Extract email addresses from text."""
    email_pattern = r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}'
    return re.findall(email_pattern, text)

def check_domain_mismatch(sender_domain: str, links: List[str]) -> bool:
    """Check if links use different domains than sender."""
    for link in links:
        if sender_domain not in link:
            return True
    return False

def generate_file_hash(content: bytes) -> str:
    """Generate SHA256 hash of file content."""
    return hashlib.sha256(content).hexdigest()