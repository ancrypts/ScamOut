#!/usr/bin/env python3
"""
ScamOut AI Model Training Script

This script trains a phishing detection model using the Kaggle dataset.
It performs:
1. Data loading and preprocessing
2. Text cleaning and tokenization
3. TF-IDF vectorization
4. Model training (Logistic Regression or Random Forest)
5. Model evaluation
6. Model saving
"""

import os
import re
import pickle
import argparse
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from nltk.stem import PorterStemmer

# Download NLTK data
nltk.download('punkt', quiet=True)
nltk.download('stopwords', quiet=True)
nltk.download('punkt_tab', quiet=True)

# Initialize stemmer
stemmer = PorterStemmer()
stop_words = set(stopwords.words('english'))

def clean_text(text: str) -> str:
    """Clean and preprocess email text."""
    if not isinstance(text, str):
        return ""
    
    # Convert to lowercase
    text = text.lower()
    
    # Remove URLs
    text = re.sub(r'http\S+|www\S+', '', text)
    
    # Remove email addresses
    text = re.sub(r'\S+@\S+', '', text)
    
    # Remove HTML tags
    text = re.sub(r'<[^>]+>', '', text)
    
    # Remove special characters but keep spaces
    text = re.sub(r'[^a-zA-Z\s]', '', text)
    
    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    
    # Tokenize and remove stopwords
    tokens = word_tokenize(text)
    tokens = [stemmer.stem(word) for word in tokens if word not in stop_words and len(word) > 2]
    
    return ' '.join(tokens)

def create_sample_dataset():
    """Create a sample dataset for demonstration."""
    phishing_emails = [
        "URGENT: Your account has been suspended. Click here immediately to verify your account or you will lose access forever.",
        "Congratulations! You have won $1,000,000 in our lottery. Send your bank details to claim your prize.",
        "Dear customer, we detected unusual activity in your account. Click this link to verify your identity: http://suspicious-link.com",
        "Your PayPal account has been limited. Update your information now to restore access.",
        "ATTENTION: Your computer has been infected with a virus. Download our antivirus software now!",
        "You have inherited $5.5 million from a distant relative. Contact us with your personal details.",
        "Verify your bank account immediately to avoid suspension. Your security is our priority.",
        "FREE iPhone 15! You have been selected for a special offer. Click here within 24 hours.",
        "Your Amazon order could not be delivered. Update your payment information at this link.",
        "Warning: Your social security number has been compromised. Call this number immediately.",
        "Act now! Limited time offer - 90% discount on all products. Don't miss this opportunity!",
        "Your Netflix subscription has expired. Update your payment method to continue watching.",
        "SECURITY ALERT: Someone tried to access your account. Verify your identity now.",
        "Dear valued customer, confirm your credit card details to receive a $500 refund.",
        "You have been chosen for a secret shopper program. Earn $500 per assignment!",
        "IRS NOTICE: You owe $3,456 in back taxes. Pay immediately to avoid legal action.",
        "Your email account has exceeded its storage limit. Click here to increase storage.",
        "Congratulations on your new job! Complete your onboarding by providing your direct deposit information.",
        "Limited opportunity! Invest in cryptocurrency and double your money in 24 hours.",
        "Your computer is at risk! Download our security update immediately.",
    ]
    
    legitimate_emails = [
        "Hi, just wanted to check in about our meeting tomorrow. Let me know if the time still works for you.",
        "Thank you for your recent purchase. Your order #12345 has been shipped and will arrive in 3-5 business days.",
        "Here's the quarterly report you requested. Let me know if you need any clarifications.",
        "Reminder: Your dentist appointment is scheduled for next Tuesday at 2 PM.",
        "I've attached the presentation slides for tomorrow's meeting. Please review them before the call.",
        "Your password was successfully changed. If you did not make this change, please contact support.",
        "Thank you for subscribing to our newsletter. You'll receive weekly updates about new features.",
        "Your invoice for January 2024 is attached. Payment is due by February 15th.",
        "The team meeting has been rescheduled to Thursday at 3 PM. Please update your calendar.",
        "Here are the notes from yesterday's brainstorming session. Feel free to add any comments.",
        "Your subscription has been renewed successfully. Your next billing date is March 15, 2024.",
        "Welcome to our platform! Here's a quick guide to get you started with the basic features.",
        "Your support ticket #789 has been resolved. Please let us know if you have any further questions.",
        "The document you shared has been reviewed. I've added my comments for your consideration.",
        "Happy birthday! We hope you have a wonderful day filled with joy and celebration.",
        "Your recent review has been published. Thank you for sharing your experience with our community.",
        "System maintenance is scheduled for this Sunday from 2 AM to 6 AM. Please save your work beforehand.",
        "Your feedback has been received and will help us improve our services. Thank you for your time.",
        "The project deadline has been extended to February 28th. Please update your task list accordingly.",
        "Here's the recording of yesterday's webinar. Feel free to share it with your colleagues.",
    ]
    
    # Create DataFrame
    phishing_df = pd.DataFrame({
        'text': phishing_emails,
        'label': 1  # Phishing
    })
    
    legitimate_df = pd.DataFrame({
        'text': legitimate_emails,
        'label': 0  # Legitimate
    })
    
    return pd.concat([phishing_df, legitimate_df], ignore_index=True)

def load_dataset(filepath: str = None) -> pd.DataFrame:
    """Load dataset from file or create sample."""
    if filepath and os.path.exists(filepath):
        print(f"Loading dataset from {filepath}")
        
        # Try different encodings
        for encoding in ['utf-8', 'latin-1', 'cp1252']:
            try:
                df = pd.read_csv(filepath, encoding=encoding)
                break
            except UnicodeDecodeError:
                continue
        
        # Standardize column names
        if 'text' not in df.columns or 'label' not in df.columns:
            # Try to identify columns
            text_cols = [col for col in df.columns if any(k in col.lower() for k in ['text', 'email', 'content', 'body', 'message'])]
            label_cols = [col for col in df.columns if any(k in col.lower() for k in ['label', 'class', 'category', 'spam', 'target'])]
            
            if text_cols and label_cols:
                df = df.rename(columns={
                    text_cols[0]: 'text',
                    label_cols[0]: 'label'
                })
        
        # Ensure we have the required columns
        if 'text' not in df.columns or 'label' not in df.columns:
            print("Warning: Could not identify text/label columns. Using sample dataset.")
            return create_sample_dataset()
        
        # Handle different label formats
        df['label'] = df['label'].apply(lambda x: 1 if str(x).lower() in ['1', 'phishing', 'spam', 'positive', 'true'] else 0)
        
        return df[['text', 'label']]
    
    else:
        print("Dataset file not found. Creating sample dataset...")
        return create_sample_dataset()

def train_model(df: pd.DataFrame, model_type: str = 'logistic'):
    """Train the phishing detection model."""
    print(f"\n{'='*50}")
    print("TRAINING PHISHING DETECTION MODEL")
    print(f"{'='*50}")
    
    # Clean texts
    print("\n[1/5] Cleaning and preprocessing texts...")
    df['cleaned_text'] = df['text'].apply(clean_text)
    
    # Split data
    print("[2/5] Splitting data into train/test sets...")
    X_train, X_test, y_train, y_test = train_test_split(
        df['cleaned_text'],
        df['label'],
        test_size=0.2,
        random_state=42,
        stratify=df['label']
    )
    
    # TF-IDF Vectorization
    print("[3/5] Vectorizing texts with TF-IDF...")
    vectorizer = TfidfVectorizer(
        max_features=5000,
        ngram_range=(1, 2),
        min_df=2,
        max_df=0.95
    )
    
    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)
    
    print(f"    - Training samples: {X_train_vec.shape[0]}")
    print(f"    - Test samples: {X_test_vec.shape[0]}")
    print(f"    - Features: {X_train_vec.shape[1]}")
    
    # Train model
    print(f"[4/5] Training {model_type} model...")
    if model_type == 'random_forest':
        model = RandomForestClassifier(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            n_jobs=-1
        )
    else:
        model = LogisticRegression(
            max_iter=1000,
            random_state=42,
            n_jobs=-1
        )
    
    model.fit(X_train_vec, y_train)
    
    # Evaluate
    print("[5/5] Evaluating model performance...")
    y_pred = model.predict(X_test_vec)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"\n{'='*50}")
    print("EVALUATION RESULTS")
    print(f"{'='*50}")
    print(f"\nAccuracy: {accuracy:.4f}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=['Legitimate', 'Phishing']))
    
    print("\nConfusion Matrix:")
    cm = confusion_matrix(y_test, y_pred)
    print(f"  True Negatives: {cm[0][0]}")
    print(f"  False Positives: {cm[0][1]}")
    print(f"  False Negatives: {cm[1][0]}")
    print(f"  True Positives: {cm[1][1]}")
    
    return model, vectorizer, accuracy

def save_model(model, vectorizer, output_path: str):
    """Save model and vectorizer."""
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    
    model_data = {
        'model': model,
        'vectorizer': vectorizer,
        'version': '1.0.0',
        'created_at': pd.Timestamp.now().isoformat()
    }
    
    with open(output_path, 'wb') as f:
        pickle.dump(model_data, f)
    
    print(f"\nModel saved to: {output_path}")

def main():
    parser = argparse.ArgumentParser(description='Train phishing detection model')
    parser.add_argument('--dataset', type=str, default=None, 
                        help='Path to dataset CSV file')
    parser.add_argument('--model-type', type=str, default='logistic',
                        choices=['logistic', 'random_forest'],
                        help='Type of model to train')
    parser.add_argument('--output', type=str, default='models/phishing_model.pkl',
                        help='Output path for trained model')
    
    args = parser.parse_args()
    
    # Load dataset
    df = load_dataset(args.dataset)
    
    print(f"\nDataset Statistics:")
    print(f"  Total samples: {len(df)}")
    print(f"  Phishing: {df['label'].sum()}")
    print(f"  Legitimate: {len(df) - df['label'].sum()}")
    
    # Train model
    model, vectorizer, accuracy = train_model(df, args.model_type)
    
    # Save model
    save_model(model, vectorizer, args.output)
    
    print(f"\n{'='*50}")
    print("TRAINING COMPLETE")
    print(f"{'='*50}")
    print(f"\nModel accuracy: {accuracy:.2%}")
    print(f"Model saved to: {args.output}")

if __name__ == '__main__':
    main()