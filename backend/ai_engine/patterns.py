# Phishing detection patterns and keywords

PHISHING_KEYWORDS = {
    "urgency": [
        "urgent", "immediately", "as soon as possible", "right now",
        "act now", "hurry", "limited time", "expires soon", "last chance",
        "don't delay", "quick", "fast", "within 24 hours", "today only"
    ],
    "threat": [
        "suspended", "locked", "terminated", "closed", "deactivated",
        "unauthorized", "security alert", "unusual activity", "compromised",
        "verify your account", "confirm your identity", "action required",
        "your account will be", "avoid suspension"
    ],
    "reward": [
        "congratulations", "you have won", "winner", "prize", "lottery",
        "inheritance", "million dollars", "free", "gift", "reward",
        "selected", "special offer", "exclusive deal", "discount"
    ],
    "request": [
        "verify", "confirm", "update", "validate", "provide",
        "submit", "click here", "click below", "follow this link",
        "log in", "sign in", "enter your", "your password", "your credentials"
    ],
    "impersonation": [
        "bank", "paypal", "amazon", "microsoft", "apple", "google",
        "facebook", "irs", "government", "fbi", "social security",
        "wire transfer", "western union", "moneygram"
    ]
}

SUSPICIOUS_DOMAINS = [
    "bit.ly", "tinyurl.com", "goo.gl", "t.co", "ow.ly",
    "is.gd", "buff.ly", "adf.ly", "tiny.cc", "lnkd.in"
]

SUSPICIOUS_PATTERNS = [
    r'\b\d{4,}\b.*account',  # Account numbers
    r'\b[A-Z]{2}\d{2}[A-Z0-9]{4}\d{7}[A-Z0-9]{0,16}\b',  # IBAN patterns
    r'\b\d{3}-\d{2}-\d{4}\b',  # SSN pattern
    r'\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b',  # Credit card pattern
    r'click\s*here\s*to\s*(verify|confirm|update)',
    r'your\s*account\s*(will be|has been)',
    r'http://[^\s]+',  # HTTP links (insecure)
    r'\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}',  # IP addresses
]

SAFE_INDICATORS = [
    "unsubscribe", "privacy policy", "contact us", 
    "customer support", "official website", "verified"
]

TONE_INDICATORS = {
    "fear": [
        "suspended", "locked", "terminated", "security breach",
        "unauthorized access", "illegal", "criminal", "prosecution"
    ],
    "authority": [
        "official", "required by law", "mandatory", "government",
        "regulatory", "compliance", "policy"
    ]
}