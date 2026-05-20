import re
from typing import Dict, List, Tuple

class EmailHighlighter:
    """Highlights suspicious content in emails."""
    
    def __init__(self):
        from .patterns import PHISHING_KEYWORDS, SUSPICIOUS_PATTERNS
        
        self.danger_keywords = set()
        self.danger_keywords.update(PHISHING_KEYWORDS["urgency"])
        self.danger_keywords.update(PHISHING_KEYWORDS["threat"])
        
        self.suspicious_keywords = set()
        self.suspicious_keywords.update(PHISHING_KEYWORDS["reward"])
        self.suspicious_keywords.update(PHISHING_KEYWORDS["request"])
        
        self.suspicious_patterns = SUSPICIOUS_PATTERNS
    
    def highlight_content(self, content: str, detected_signals: List[Dict]) -> Dict:
        """
        Highlight content with different severity levels.
        Returns dict with highlighted HTML and legend.
        """
        highlighted = content
        highlights = []
        
        # Track what's been highlighted to avoid overlaps
        highlighted_ranges = []
        
        # Process detected signals
        for signal in detected_signals:
            text = signal.get("text", "")
            severity = signal.get("severity", "medium")
            
            if text and len(text) > 2:
                # Find all occurrences
                pattern = re.compile(re.escape(text), re.IGNORECASE)
                for match in pattern.finditer(content):
                    start, end = match.start(), match.end()
                    
                    # Check for overlap
                    overlaps = False
                    for h_start, h_end in highlighted_ranges:
                        if not (end <= h_start or start >= h_end):
                            overlaps = True
                            break
                    
                    if not overlaps:
                        color = self._get_color(severity)
                        highlights.append({
                            "start": start,
                            "end": end,
                            "text": text,
                            "severity": severity,
                            "explanation": signal.get("explanation", ""),
                            "color": color
                        })
                        highlighted_ranges.append((start, end))
        
        # Sort by position (reverse) to avoid offset issues
        highlights.sort(key=lambda x: x["start"], reverse=True)
        
        # Apply highlights
        for h in highlights:
            original = content[h["start"]:h["end"]]
            wrapped = f'<span class="highlight-{h["severity"]}" data-explanation="{h["explanation"]}">{original}</span>'
            content = content[:h["start"]] + wrapped + content[h["end"]:]
        
        return {
            "highlighted_html": self._escape_and_format(content),
            "highlights": sorted(highlights, key=lambda x: x["start"]),
            "legend": {
                "danger": {"color": "#ff1a1a", "label": "Dangerous", "description": "High-risk phishing indicators"},
                "warning": {"color": "#fbbf24", "label": "Suspicious", "description": "Potential warning signs"},
                "safe": {"color": "#22c55e", "label": "Safe", "description": "Legitimate content"}
            }
        }
    
    def _get_color(self, severity: str) -> str:
        colors = {
            "high": "#ff1a1a",
            "medium": "#fbbf24",
            "low": "#f97316"
        }
        return colors.get(severity, "#fbbf24")
    
    def _escape_and_format(self, text: str) -> str:
        """Format text for display while preserving highlight spans."""
        # Don't escape HTML since we're adding spans
        # Convert newlines to breaks
        text = text.replace('\n', '<br/>')
        return text
    
    def quick_highlight(self, content: str) -> str:
        """Quick highlight for preview without full analysis."""
        highlighted = content
        
        # Highlight URLs
        url_pattern = r'(https?://[^\s]+)'
        highlighted = re.sub(url_pattern, r'<span class="highlight-url">\1</span>', highlighted)
        
        # Highlight email addresses
        email_pattern = r'([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})'
        highlighted = re.sub(email_pattern, r'<span class="highlight-email">\1</span>', highlighted)
        
        return highlighted