# ScamOut 
ScamOut - AI-Powered Email Security Platform
ScamOut is a comprehensive email security platform that uses AI to detect phishing attempts, scams, and malicious content in emails.

Features
AI-Powered Detection: Advanced machine learning models analyze email patterns
Real-time Analysis: Instant risk assessment with detailed explanations
Visual Highlighting: Suspicious content highlighted directly in the email
Risk Scoring: 0-100 risk score with categorization (Safe, Suspicious, High Risk)
Scan History: Track and review all previous analyses
Admin Dashboard: User management and analytics for administrators
Tech Stack
Backend
Python 3.9+
FastAPI
SQLAlchemy
JWT Authentication
scikit-learn
NLTK
Frontend
React 18
Tailwind CSS
Framer Motion
Recharts
Installation
Prerequisites
Python 3.9 or higher
Node.js 16 or higher
npm or yarn
1. Clone the Repository
git clone https://github.com/yourusername/scamout.gitcd scamout
2. Backend Setup
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
cd backend
pip install -r requirements.txt

# Copy environment file
cp .env.example .env
# Edit .env with your settings

# Train the AI model
cd ..
python train_model.py
3. Frontend Setup
bash

cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
4. Run the Application
Terminal 1 - Backend:

bash

cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
Terminal 2 - Frontend:

bash

cd frontend
npm run dev
Access the application at: http://localhost:5173

API Documentation
Once the backend is running, access the API documentation at:

Swagger UI: http://localhost:8000/api/docs
ReDoc: http://localhost:8000/api/redoc
Default Admin Account
After first startup, create an admin user through the registration page, then manually update the database:

python

# In backend directory
python -c "
from app.database import SessionLocal
from app.models.user import User

db = SessionLocal()
user = db.query(User).first()
if user:
    user.is_admin = True
    db.commit()
    print(f'User {user.email} is now an admin')
db.close()
"
Project Structure
text

scamout/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI application
│   │   ├── config.py        # Configuration settings
│   │   ├── database.py      # Database connection
│   │   ├── models/          # SQLAlchemy models
│   │   ├── routes/          # API endpoints
│   │   ├── schemas/         # Pydantic schemas
│   │   └── utils/           # Utility functions
│   ├── ai_engine/           # Phishing detection engine
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── context/         # React context
│   │   ├── services/        # API services
│   │   └── styles/          # CSS styles
│   └── package.json
├── models/                  # Trained ML models
├── datasets/                # Training datasets
└── train_model.py           # Model training script
Environment Variables
Variable
Description
Default
SECRET_KEY	JWT secret key	(required)
ALGORITHM	JWT algorithm	HS256
ACCESS_TOKEN_EXPIRE_MINUTES	Token expiry time	1440
DATABASE_URL	Database connection	sqlite:///./scamout.db
ALLOWED_ORIGINS	CORS origins	http://localhost:5173

Testing
Test Phishing Email
Use this sample phishing email to test the system:

text

URGENT: Your account has been compromised!

Dear Customer,

We have detected unusual activity in your account. Your account will be suspended within 24 hours unless you verify your identity immediately.

Click here to verify: http://192.168.1.100/verify

If you do not verify within 24 hours, you will lose access to your account permanently.

Security Team
Bank of America
License
MIT License - See LICENSE file for details.

text


---

## 7️⃣ SAMPLE TEST EMAILS

### Example Phishing Email (High Risk)

Subject: URGENT: Your PayPal account has been limited!

Dear PayPal Customer,

We have detected unusual activity on your PayPal account. Someone tried to access your account from an unknown device in Russia.

Your account has been limited for your protection. You must verify your identity immediately to restore full access.

CLICK HERE TO VERIFY NOW: http://paypa1-secure-login.com/verify

If you don't verify within 24 hours, your account will be permanently suspended and all funds will be frozen.

Act now to avoid losing access!

PayPal Security Team

text


**Expected Result:**
- Risk Score: 85-95
- Category: High Risk
- Signals: Urgency, Brand Impersonation, Suspicious Domain, Threat Language

### Example Safe Email (Safe)

Subject: Your order has been shipped

Hi John,

Thank you for your recent purchase! Your order #12345 has been shipped and is on its way.

Tracking Number: 1Z999AA10123456784
Carrier: UPS
Estimated Delivery: December 28, 2024

You can track your package by visiting our website and entering your tracking number.

If you have any questions, please don't hesitate to contact our customer support team.

Best regards,
The Amazon Team

text


**Expected Result:**
- Risk Score: 5-15
- Category: Safe
- Signals: None or minimal

### Example Suspicious Email (Suspicious)

Subject: You've been selected for a special offer!

Dear Valued Customer,

Congratulations! You have been selected to receive an exclusive 50% discount on all products.

This offer expires in 48 hours. Don't miss out!

Visit our website to claim your discount: https://special-offers.example.com/sale

Terms and conditions apply.

Best regards,
Marketing Team

text


**Expected Result:**
- Risk Score: 40-55
- Category: Suspicious
- Signals: Urgency, Reward Pattern

---

## 8️⃣ RUNNING THE PROJECT

### Quick Start Commands

```bash
# 1. Backend
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
cd ..
python train_model.py
cd backend
uvicorn app.main:app --reload

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev

# 3. Access
# Frontend: http://localhost:5173
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/api/docs
This completes the full ScamOut application implementation!
