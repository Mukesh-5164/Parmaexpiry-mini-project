from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import cv2
import numpy as np
import pytesseract
import re
from datetime import datetime
import io

app = FastAPI(title="Pharma Expiry AI Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def preprocess_image(image_bytes):
    # Convert to openCV format
    nparr = np.frombuffer(image_bytes, np.uint8)
    image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    # Grayscale
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    
    # Adaptive Thresholding
    thresh = cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 11, 2)
    return thresh

def extract_dates(text):
    # Simple regex to find MM/YY, MM/YYYY, DD/MM/YYYY
    date_patterns = [
        r'\b(0[1-9]|1[0-2])/(20\d{2})\b',            # MM/YYYY
        r'\b(0[1-9]|1[0-2])/\d{2}\b',                # MM/YY
        r'\b(0[1-9]|[12]\d|3[01])[-/.](0[1-9]|1[0-2])[-/.](20\d{2})\b', # DD-MM-YYYY
        r'EXP\s*:?\s*(\d{2}/\d{4})'                  # EXP: MM/YYYY
    ]
    
    found_dates = []
    for pattern in date_patterns:
        matches = re.finditer(pattern, text, re.IGNORECASE)
        for match in matches:
            found_dates.append(match.group())
            
    return found_dates

def parse_and_compare(date_str):
    """Attempt to parse date and compare with today"""
    today = datetime.now()
    try:
        # Simplistic parsing for MM/YYYY format
        if '/' in date_str and len(date_str) == 7:
            m, y = date_str.split('/')
            exp_date = datetime(int(y), int(m), 1)
        elif '/' in date_str and len(date_str) == 5:
             m, y = date_str.split('/')
             exp_date = datetime(2000 + int(y), int(m), 1)
        else:
            # Fallback
            return None, "unknown"
            
        delta = (exp_date - today).days
        
        if delta < 0:
            return exp_date.strftime("%Y-%m-%d"), "expired"
        elif delta <= 60:
            return exp_date.strftime("%Y-%m-%d"), "near_expiry"
        else:
            return exp_date.strftime("%Y-%m-%d"), "safe"
            
    except Exception as e:
        return None, "unknown"

@app.post("/analyze-medicine")
async def analyze_medicine(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        processed_img = preprocess_image(contents)
        
        # OCR
        text = pytesseract.image_to_string(processed_img)
        
        dates = extract_dates(text)
        
        if not dates:
            # Return mock data if OCR fails to find a strict date format for demo purposes
            return {
                "medicine_name": "Detected Medicine (Mock)",
                "batch_number": "BATCH-UNKNOWN",
                "extracted_text": text[:100],
                "dates_found": [],
                "expiry_status": "unknown"
            }
            
        # Prioritize the most likely expiry date (usually the latest date found on packaging)
        best_date = dates[-1] 
        formatted_date, status = parse_and_compare(best_date)
        
        return {
            "medicine_name": "Extracted Medicine Name", # In real-world, requires NER model
            "batch_number": "BATCH-1234",
            "extracted_text": text[:200],
            "dates_found": dates,
            "parsed_expiry_date": formatted_date,
            "expiry_status": status
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "Pharma Expiry OCR"}
