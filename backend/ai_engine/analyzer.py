import os
import re
import joblib
import numpy as np
from typing import Dict, List, Optional
from urllib.parse import urlparse

from .patterns import (
    PHISHING_KEYWORDS, SUSPICIOUS_DOMAINS, SUSPICIOUS_PATTERNS,
    SAFE_INDICATORS, TONE_INDICATORS
)
from .highlighter import EmailHighlighter

class PhishingAnalyzer:
    """Main phishing detection analyzer combining ML model and rule-based detection."""
    
    def __init__(self, model_path: Optional[str] = None):
        self.highlighter = EmailHighlighter()
        self.model = None
        self.vectorizer = None
        
        # Try to load model
        if model_path is None:
            model_path = os.path.join(
                os.path.dirname(os.path.dirname(__file__)), 
                "..", "models", "phishing_model.pkl"
            )
        
        self.model_path = model_path
        self._load_model()
    
    def _load_model(self):
        """Load the trained ML model if available."""
        try:
            if os.path.exists(self.model_path):
                model_data = joblib.load(self.model_path)
                self.model = model_data.get('model')
                self.vectorizer = model_data.get('vectorizer')
                print(f"Model loaded from {self.model_path}")
            else:
                print(f"Model not found at {self.model_path}, using rule-based only")
        except Exception as e:
            print(f"Error loading model: {e}")
    
    def analyze(self, email_content: str) -> Dict:
        """
        Perform comprehensive phishing analysis.
        Returns structured result with risk score, category, and explanations.
        """
        detected_signals = []
        scores = {}
        
        # Content Analysis
        content_signals = self._analyze_content(email_content)
        detected_signals.extend(content_signals["signals"])
        scores["content"] = content_signals["score"]
        
        # Link Analysis
        link_signals = self._analyze_links(email_content)
        detected_signals.extend(link_signals["signals"])
        scores["links"] = link_signals["score"]
        
        # Sender Analysis
        sender_signals = self._analyze_sender(email_content)
        detected_signals.extend(sender_signals["signals"])
        scores["sender"] = sender_signals["score"]
        
        # Tone Analysis
        tone_signals = self._analyze_tone(email_content)
        detected_signals.extend(tone_signals["signals"])
        scores["tone"] = tone_signals["score"]
        
        # ML Model Prediction (if available)
        ml_score = 0
        if self.model and self.vectorizer:
            try:
                features = self.vectorizer.transform([email_content])
                ml_prediction = self.model.predict_proba(features)[0]
                ml_score = (1 - ml_prediction[0]) * 100  # Probability of phishing
                scores["ml"] = ml_score
            except Exception as e:
                print(f"ML prediction error: {e}")
        
        # Calculate final risk score
        risk_score = self._calculate_risk_score(scores)
        
        # Determine risk category
        risk_category = self._get_risk_category(risk_score)
        
        # Calculate confidence
        confidence = self._calculate_confidence(detected_signals, len(email_content))
        
        # Generate explanation
        explanation = self._generate_explanation(detected_signals, risk_category)
        
        # Generate highlighted content
        highlighted = self.highlighter.highlight_content(email_content, detected_signals)
        
        return {
            "risk_score": round(risk_score, 1),
            "risk_category": risk_category,
            "confidence_score": round(confidence, 1),
            "explanation": explanation,
            "detected_signals": detected_signals,
            "highlighted_content": highlighted,
            "breakdown": scores
        }
    
    def _analyze_content(self, content: str) -> Dict:
        """Analyze email content for phishing keywords and patterns."""
        signals = []
        score = 0
        content_lower = content.lower()
        
        # Check urgency keywords
        for keyword in PHISHING_KEYWORDS["urgency"]:
            if keyword.lower() in content_lower:
                signals.append({
                    "type": "urgency",
                    "text": keyword,
                    "severity": "high",
                    "explanation": f"Urgency language detected: '{keyword}' - commonly used in phishing to create panic"
                })
                score += 10
        
        # Check threat keywords
        for keyword in PHISHING_KEYWORDS["threat"]:
            if keyword.lower() in content_lower:
                signals.append({
                    "type": "threat",
                    "text": keyword,
                    "severity": "high",
                    "explanation": f"Threat language detected: '{keyword}' - attempts to scare recipients"
                })
                score += 12
        
        # Check reward keywords
        for keyword in PHISHING_KEYWORDS["reward"]:
            if keyword.lower() in content_lower:
                signals.append({
                    "type": "reward",
                    "text": keyword,
                    "severity": "medium",
                    "explanation": f"Reward bait pattern: '{keyword}' - common in lottery scams"
                })
                score += 8
        
        # Check request keywords
        for keyword in PHISHING_KEYWORDS["request"]:
            if keyword.lower() in content_lower:
                signals.append({
                    "type": "request",
                    "text": keyword,
                    "severity": "medium",
                    "explanation": f"Action request detected: '{keyword}' - asking for user action"
                })
                score += 6
        
        # Check suspicious patterns
        for pattern in SUSPICIOUS_PATTERNS:
            matches = re.finditer(pattern, content, re.IGNORECASE)
            for match in matches:
                matched_text = match.group()
                signals.append({
                    "type": "pattern",
                    "text": matched_text,
                    "severity": "high",
                    "explanation": f"Suspicious pattern detected: potential sensitive data or malicious link"
                })
                score += 15
        
        return {"signals": signals, "score": min(score, 100)}
    
    def _analyze_links(self, content: str) -> Dict:
        """Analyze links in email content."""
        signals = []
        score = 0
        
        # Extract URLs
        url_pattern = r'https?://[^\s<>"\'\)]+|www\.[^\s<>"\'\)]+'
        urls = re.findall(url_pattern, content)
        
        for url in urls:
            parsed = urlparse(url if url.startswith('http') else f'http://{url}')
            domain = parsed.netloc.lower()
            
            # Check for HTTP (non-HTTPS)
            if url.startswith('http://'):
                signals.append({
                    "type": "insecure_link",
                    "text": url[:50] + "..." if len(url) > 50 else url,
                    "severity": "high",
                    "explanation": "Non-secure HTTP link detected - legitimate services use HTTPS"
                })
                score += 15
            
            # Check for shortened URLs
            for short_domain in SUSPICIOUS_DOMAINS:
                if short_domain in domain:
                    signals.append({
                        "type": "shortened_url",
                        "text": url[:50] + "..." if len(url) > 50 else url,
                        "severity": "high",
                        "explanation": f"Shortened URL detected ({short_domain}) - hides actual destination"
                    })
                    score += 12
                    break
            
            # Check for IP address URLs
            ip_pattern = r'https?://\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}'
            if re.match(ip_pattern, url):
                signals.append({
                    "type": "ip_url",
                    "text": url,
                    "severity": "high",
                    "explanation": "Direct IP address URL - highly suspicious, bypasses domain verification"
                })
                score += 20
            
            # Check for suspicious subdomains
            parts = domain.split('.')
            if len(parts) > 3:
                signals.append({
                    "type": "suspicious_subdomain",
                    "text": domain,
                    "severity": "medium",
                    "explanation": "Multiple subdomains detected - possible brand impersonation"
                })
                score += 8
        
        return {"signals": signals, "score": min(score, 100)}
    
    def _analyze_sender(self, content: str) -> Dict:
        """Analyze sender-related information in email."""
        signals = []
        score = 0
        
        # Extract email addresses
        email_pattern = r'[a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})'
        emails = re.findall(email_pattern, content)
        
        # Check for brand impersonation in email domains
        common_brands = ['paypal', 'amazon', 'microsoft', 'apple', 'google', 'facebook', 'bank']
        
        for email in emails:
            domain = email[1] if isinstance(email, tuple) else email
            domain_lower = domain.lower()
            
            for brand in common_brands:
                if brand in domain_lower and not domain_lower.endswith(f'{brand}.com'):
                    signals.append({
                        "type": "impersonation",
                        "text": domain,
                        "severity": "high",
                        "explanation": f"Possible brand impersonation: domain mimics '{brand}'"
                    })
                    score += 15
        
        # Check for display name vs email mismatch patterns
        display_pattern = r'"?([A-Za-z\s]+)"?\s*<([^>]+)>'
        display_matches = re.findall(display_pattern, content)
        
        for display, email in display_matches:
            display_lower = display.lower()
            domain = email.split('@')[-1].lower() if '@' in email else ''
            
            for brand in common_brands:
                if brand in display_lower and brand not in domain:
                    signals.append({
                        "type": "display_mismatch",
                        "text": f"{display} <{email}>",
                        "severity": "high",
                        "explanation": f"Display name mentions '{brand}' but email domain doesn't match"
                    })
                    score += 18
        
        return {"signals": signals, "score": min(score, 100)}
    
    def _analyze_tone(self, content: str) -> Dict:
        """Analyze the tone of the email."""
        signals = []
        score = 0
        content_lower = content.lower()
        
        # Check fear indicators
        fear_count = 0
        for keyword in TONE_INDICATORS["fear"]:
            if keyword.lower() in content_lower:
                fear_count += 1
        
        if fear_count >= 2:
            signals.append({
                "type": "fear_tone",
                "text": f"{fear_count} fear-inducing words",
                "severity": "high",
                "explanation": "Email uses fear-based language to manipulate recipients"
            })
            score += 15
        
        # Check authority indicators
        authority_count = 0
        for keyword in TONE_INDICATORS["authority"]:
            if keyword.lower() in content_lower:
                authority_count += 1
        
        if authority_count >= 2:
            signals.append({
                "type": "authority_tone",
                "text": f"{authority_count} authority words",
                "severity": "medium",
                "explanation": "Email uses authority language to pressure compliance"
            })
            score += 10
        
        # Check for excessive punctuation (common in scams)
        if content.count('!') > 3 or content.count('?') > 3:
            signals.append({
                "type": "excessive_punctuation",
                "text": "Multiple exclamation/question marks",
                "severity": "low",
                "explanation": "Excessive punctuation often indicates unprofessional or scam emails"
            })
            score += 5
        
        # Check for ALL CAPS sections
        caps_pattern = r'\b[A-Z]{5,}\b'
        caps_matches = re.findall(caps_pattern, content)
        if len(caps_matches) > 2:
            signals.append({
                "type": "excessive_caps",
                "text": f"{len(caps_matches)} capitalized words",
                "severity": "medium",
                "explanation": "Excessive capitalization used to grab attention"
            })
            score += 8
        
        return {"signals": signals, "score": min(score, 100)}
    
    def _calculate_risk_score(self, scores: Dict) -> float:
        """Calculate weighted final risk score."""
        weights = {
            "content": 0.25,
            "links": 0.30,
            "sender": 0.20,
            "tone": 0.10,
            "ml": 0.15
        }
        
        total_score = 0
        total_weight = 0
        
        for key, weight in weights.items():
            if key in scores and scores[key] is not None:
                total_score += scores[key] * weight
                total_weight += weight
        
        if total_weight > 0:
            return total_score / total_weight
        
        return 0
    
    def _get_risk_category(self, score: float) -> str:
        """Determine risk category from score."""
        if score <= 30:
            return "Safe"
        elif score <= 60:
            return "Suspicious"
        else:
            return "High Risk"
    
    def _calculate_confidence(self, signals: List, content_length: int) -> float:
        """Calculate confidence score based on signal strength."""
        if not signals:
            return 50.0
        
        # More signals = higher confidence
        signal_factor = min(len(signals) * 5, 30)
        
        # Longer content = more data to analyze
        length_factor = min(content_length / 100, 20)
        
        # High severity signals increase confidence
        high_severity = sum(1 for s in signals if s.get("severity") == "high")
        severity_factor = min(high_severity * 10, 30)
        
        # Base confidence
        base = 20
        
        return min(base + signal_factor + length_factor + severity_factor, 100)
    
    def _generate_explanation(self, signals: List, category: str) -> str:
        """Generate human-readable explanation."""
        if not signals:
            return "No significant phishing indicators detected. The email appears to be legitimate."
        
        signal_types = {}
        for signal in signals:
            signal_type = signal.get("type", "unknown")
            if signal_type not in signal_types:
                signal_types[signal_type] = []
            signal_types[signal_type].append(signal)
        
        explanations = []
        
        if "urgency" in signal_types or "threat" in signal_types:
            explanations.append("The email uses pressure tactics commonly found in phishing attempts.")
        
        if "insecure_link" in signal_types or "shortened_url" in signal_types or "ip_url" in signal_types:
            explanations.append("Suspicious or unsecure links were detected in the email content.")
        
        if "impersonation" in signal_types or "display_mismatch" in signal_types:
            explanations.append("Possible brand impersonation detected - the sender may be pretending to be someone else.")
        
        if "fear_tone" in signal_types:
            explanations.append("The email uses fear-based language to manipulate you into taking action.")
        
        if not explanations:
            high_severity = [s for s in signals if s.get("severity") == "high"]
            if high_severity:
                explanations.append(f"{len(high_severity)} high-risk indicators were detected in this email.")
        
        category_advice = {
            "Safe": "This email appears legitimate, but always verify the sender before sharing sensitive information.",
            "Suspicious": "This email contains some suspicious elements. Review carefully before taking any action.",
            "High Risk": "This email shows strong signs of being a phishing attempt. Do not click any links or provide information."
        }
        
        explanations.append(category_advice.get(category, ""))
        
        return " ".join(explanations)