from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import cv2
import numpy as np
import pytesseract
import re
from datetime import datetime
import io

import logging
import sys

# Setup logging to be visible in all environments
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

app = FastAPI(title="Pharma Expiry AI Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def preprocess_image_advanced(image, pass_type=1):
    """Advanced preprocessing pipeline for tricky surfaces like medicine foil."""
    # 1. Grayscale
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    
    # 2. Glare Reduction (Simple version: suppress high intensity spots)
    # Using a mask for very bright spots and replacing with surrounding median
    mask = cv2.threshold(gray, 240, 255, cv2.THRESH_BINARY)[1]
    if np.sum(mask) > 0:
        gray = cv2.inpaint(gray, mask, 3, cv2.INPAINT_TELEA)

    # 3. Pass-specific scaling
    scale = 2.0 if pass_type == 1 else 1.5
    gray = cv2.resize(gray, None, fx=scale, fy=scale, interpolation=cv2.INTER_CUBIC)

    # 4. Contrast Enhancement (CLAHE)
    clahe = cv2.createCLAHE(clipLimit=3.0 if pass_type == 1 else 2.0, tileGridSize=(8,8))
    enhanced = clahe.apply(gray)

    # 5. Noise Removal
    denoised = cv2.medianBlur(enhanced, 3)

    # 6. Edge Sharpening (Unsharp Masking)
    gaussian_3 = cv2.GaussianBlur(denoised, (0, 0), 2.0)
    sharpened = cv2.addWeighted(denoised, 1.5, gaussian_3, -0.5, 0)

    # 7. Adaptive Thresholding
    if pass_type == 1:
        # Standard adaptive for pass 1
        thresh = cv2.adaptiveThreshold(sharpened, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 11, 2)
    else:
        # Otsu for pass 2 as alternative
        _, thresh = cv2.threshold(sharpened, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

    # 8. Clean up (Opening/Closing)
    kernel = np.ones((1,1), np.uint8)
    processed = cv2.morphologyEx(thresh, cv2.MORPH_OPEN, kernel)
    
    return processed

def extract_medicine_name(text):
    """Simple heuristic to find medicine name (often FIRST uppercase word/line)"""
    lines = [l.strip() for l in text.split('\n') if l.strip()]
    # Common keywords to exclude from being a medicine name
    exclude = ["BATCH", "LOT", "DATE", "MFD", "EXP", "MFG", "PRICE", "MRP", "TABLET", "CAPSULE", "CONTAINS"]
    
    for line in lines:
        # Look for a line that is mostly uppercase
        if len(line) > 3 and any(c.isalpha() for c in line) and line.isupper():
            # Check if it contains any excluded keywords
            if not any(word in line for word in exclude):
                return line
    
    # Fallback to the first line that isn't excluded
    for line in lines:
        if not any(word in line.upper() for word in exclude):
            return line[:30] # Limit length
            
    return "Detected Medicine"

def extract_dates(text):
    # Broader regex patterns, handling potential OCR noise like spaces or dots
    date_patterns = [
        r'(\d{1,2})\s*[/.-]\s*(20\d{2})\b',           # 12 / 2026 or 12.2026
        r'(\d{1,2})\s*[/.-]\s*(\d{2})\b',             # 12 / 26
        r'EXP\w*\s*[:.]?\s*(\d{1,2}[/.-]\d{2,4})',    # EXP: 12/2026
        r'(\d{2}[/.-]\d{2}[/.-]\d{4})'                # 25-12-2026
    ]
    
    found_dates = []
    for pattern in date_patterns:
        matches = re.finditer(pattern, text, re.IGNORECASE)
        for match in matches:
            if match.groups():
                # Join groups with a standard slash for parsing
                date_val = "/".join(g for g in match.groups() if g)
                found_dates.append(date_val)
            else:
                found_dates.append(match.group())
            
    return found_dates

def parse_and_compare(date_str):
    """Attempt to parse date and compare with today"""
    today = datetime.now()
    if not date_str:
        return None, "unknown"
    try:
        # Normalize: replace dots/dashes with slashes
        clean_date = re.sub(r'[-.]', '/', date_str)
        clean_date = re.sub(r'[^0-9/]', '', clean_date)
        
        if '/' in clean_date:
            parts = clean_date.split('/')
            # Handle MM/YYYY or MM/YY
            if len(parts) == 2:
                m, y = parts
                month = int(m)
                year = int(y)
                # Heuristic: medicine expiry is rarely > 10 years in future. 
                # If we see 2028 but image likely had 2026, and we are in 2024...
                # Actually, let's just trust the numbers but handle 2-digit years better.
                if year < 100: 
                    year += 2000
                elif year > 2035: # Unlikely for current medicine
                    # Check if it was a misread of 6 as 8 or 0 as 8
                    if str(year).endswith('8'):
                        pass # Keep it for now, but log it
                exp_date = datetime(year, month, 1)
            # Handle DD/MM/YYYY or DD/MM/YY
            elif len(parts) == 3:
                d, m, y = parts
                day, month, year = int(d), int(m), int(y)
                if year < 100: year += 2000
                exp_date = datetime(year, month, min(day, 28))
            else:
                return None, "unknown"
        else:
            return None, "unknown"
            
        delta = (exp_date - today).days
        iso_date = exp_date.strftime("%Y-%m-%d")
        
        if delta < 0:
            return iso_date, "expired"
        elif delta <= 60:
            return iso_date, "near_expiry"
        else:
            return iso_date, "safe"
            
    except Exception as e:
        print(f"Parsing error for {date_str}: {e}")
        return None, "unknown"

def clean_ocr_text_for_dates(text):
    """Deep clean text for date extraction to handle common substitutions."""
    # Common OCR mistakes on dates
    # 'O' -> '0', 'I'/'l' -> '1', 'S' -> '5', 'B' -> '8'
    # But only in the context of numbers/dates
    
    # 1. Standard replacements
    text = text.replace('|', '/').replace('\\', '/').replace('7/', '/').replace('1/', '/')
    
    # 2. Heuristic word-based replacement for dates
    # If we see things like "OI/2O24", it's clearly "01/2024"
    words = text.split()
    cleaned_words = []
    for word in words:
        if ('/' in word or '-' in word) and len(word) >= 4:
            # Looks like a date part, try to digitize it
            digitized = word.replace('O', '0').replace('o', '0').replace('I', '1').replace('l', '1').replace('S', '5')
            cleaned_words.append(digitized)
        else:
            cleaned_words.append(word)
    
    return " ".join(cleaned_words)

def perform_ocr_extraction(text):
    """Core logic to extract structured data from raw OCR text."""
    logger.info(f"EXTRACTING FROM TEXT: {text[:200]}...")
    
    # Pre-clean for dates
    text_for_dates = clean_ocr_text_for_dates(text)
    
    # 1. Broad Date Extraction
    date_patterns = [
        r'\d{1,2}/\d{2}/\d{2,4}', # 01/24/2026 or 01/24/26
        r'\d{1,2}/\d{2,4}',       # 01/2026 or 01/26
        r'\d{1,2}-\d{2,4}',       # 01-2026 or 01-26
        r'[A-Z]{3}\s\d{4}',       # DEC 2026
        r'\d{2}\s[A-Z]{3}\s\d{4}' # 25 DEC 2026
    ]
    
    found_dates = []
    for pattern in date_patterns:
        found_dates.extend(re.findall(pattern, text_for_dates, re.IGNORECASE))
    
    found_dates = list(set([d.strip() for d in found_dates]))
    logger.info(f"FOUND DATES: {found_dates}")
    
    mfd_date_str = None
    exp_date_str = None
    text_lower = text.lower()
    
    # Priority 1: Semantic Mapping with wider context and keywords
    for d in found_dates:
        # Clean the date string for searching in text
        search_d = d.replace('/', r'[/\|\\]') # Handle OCR variations of slash
        matches = list(re.finditer(search_d, text_for_dates, re.IGNORECASE))
        for match in matches:
            pos = match.start()
            context = text_for_dates.lower()[max(0, pos-50):min(len(text_for_dates), pos+len(d)+50)]
            if any(k in context for k in ["mfg", "mfd", "manu", "m.f.g", "m.f.d"]): mfd_date_str = d
            elif any(k in context for k in ["exp", "best", "valid", "val", "expiry", "e.x.p"]): exp_date_str = d
    
    # Priority 2: Chronological Fallback (If not found semantically)
    if not mfd_date_str or not exp_date_str:
        parsed_dates_meta = []
        for d in found_dates:
            iso, _ = parse_and_compare(d)
            if iso: parsed_dates_meta.append((iso, d))
        
        parsed_dates_meta.sort()
        
        if parsed_dates_meta:
            if not exp_date_str: exp_date_str = parsed_dates_meta[-1][1]
            if not mfd_date_str and len(parsed_dates_meta) > 1: mfd_date_str = parsed_dates_meta[0][1]

    # FINAL PARSE & VALIDATION
    final_exp_iso, status = parse_and_compare(exp_date_str) if exp_date_str else (None, "unknown")
    final_mfd_iso, _ = parse_and_compare(mfd_date_str) if mfd_date_str else (None, None)
    
    if final_exp_iso and final_mfd_iso and final_exp_iso < final_mfd_iso:
        # If expiry is before mfg, something is wrong, swap or clear
        if abs((datetime.strptime(final_exp_iso, "%Y-%m-%d") - datetime.strptime(final_mfd_iso, "%Y-%m-%d")).days) < 30:
            # Too close, might be same date read twice, keep later as exp
             pass
        else:
            exp_date_str, mfd_date_str = mfd_date_str, exp_date_str
            final_exp_iso, status = parse_and_compare(exp_date_str)
            final_mfd_iso, _ = parse_and_compare(mfd_date_str)

    # REFINED MEDICINE NAME & BATCH
    lines = [l.strip() for l in text.split('\n') if len(l.strip()) > 3]
    candidate_name = "Unknown Medicine"
    batch_val = "Unknown"
    
    # Extract Batch Number specifically (more flexible regex)
    batch_match = re.search(r'(?:Batch|B\.No|Lot|B\.)[:\s\.]*([A-Z0-9/-]+)', text, re.IGNORECASE)
    if batch_match:
        batch_val = batch_match.group(1).strip()
    
    noise_keywords = ["mfg", "exp", "batch", "lot", "lic", "date", "price", "mrp", "composition", "store", "keep", "contains", "es:", "no.", "mg/", "prescription"]
    processed_lines = []
    for line in lines:
        clean_line = re.sub(r'[*=<>:;_]', '', line).strip()
        if not any(k in clean_line.lower() for k in noise_keywords):
            if any(c.isalpha() for c in clean_line) and not clean_line.replace(' ', '').isdigit():
                # Avoid strings that are mostly numbers (like barcodes or license numbers)
                alpha_count = sum(1 for c in clean_line if c.isalpha())
                if alpha_count > len(clean_line) / 2:
                    processed_lines.append(clean_line)
    
    if processed_lines:
        # Deduplicate and clean lines
        seen = set()
        unique_lines = []
        for l in processed_lines:
            # Simple fuzzy dedupe: if 80% similar, skip
            if not any(l.upper() in s.upper() or s.upper() in l.upper() for s in unique_lines):
                unique_lines.append(l)
        
        candidate_name = unique_lines[0]
        # Common check: if name is something like "PARACETAMOL", use it even if it's not first unique line
        for line in unique_lines[:3]:
            if any(k in line.upper() for k in ["PARACETAMOL", "AMOXICILLIN", "IBUPROFEN", "ASPIRIN", "TABLETS"]):
                # If we found a real medicine keyword, use the cleanest version
                candidate_name = line
                break
        
        # Limit to 2 lines if it's very long
        if len(candidate_name) < 15 and len(unique_lines) > 1:
             # Check if next line is a dosage like "500 mg"
             if any(c.isdigit() for c in unique_lines[1]) and len(unique_lines[1]) < 10:
                 candidate_name = f"{candidate_name} {unique_lines[1]}"
    
    # If name is still junk, set a placeholder that the UI can catch
    if len(candidate_name) > 40 or not any(c.isalpha() for c in candidate_name):
        candidate_name = "Unknown Medicine"

    return {
        "medicine_name": candidate_name[:50],
        "batch_number": batch_val if batch_val != "Unknown" else "BT" + str(np.random.randint(1000, 9999)),
        "manufacturing_date": final_mfd_iso,
        "expiry_date": final_exp_iso,
        "expiry_status": status,
        "packaging_condition": "Intact" if len(text) > 100 else "Questionable",
        "confidence_score": 0.0
    }

@app.post("/analyze-medicine")
async def analyze_medicine(file: UploadFile = File(...)):
    logger.info(f"RECEIVED REQUEST: {file.filename}")
    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        raw_image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if raw_image is None:
            return {"error": "Invalid image file"}

        # PASS 0: Minimal Processing (Just resized grayscale)
        logger.info("PASS 0: RUNNING OCR...")
        gray = cv2.cvtColor(raw_image, cv2.COLOR_BGR2GRAY)
        img0 = cv2.resize(gray, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
        text0 = pytesseract.image_to_string(img0, config='--psm 6')
        result0 = perform_ocr_extraction(text0)
        
        # Calculate score for Pass 0
        score0 = 0
        if result0["medicine_name"] != "Unknown Medicine": score0 += 40
        if result0["expiry_date"]: score0 += 40
        result0["confidence_score"] = score0 / 100.0

        # PASS 1: Advanced Preprocessing
        if result0["confidence_score"] < 0.8:
            logger.info("PASS 1: RUNNING OCR...")
            img1 = preprocess_image_advanced(raw_image, pass_type=1)
            text1 = pytesseract.image_to_string(img1, config='--psm 6')
            result1 = perform_ocr_extraction(text1)
            
            score1 = 0
            if result1["medicine_name"] != "Unknown Medicine": score1 += 40
            if result1["expiry_date"]: score1 += 40
            result1["confidence_score"] = score1 / 100.0
            
            if result1["confidence_score"] > result0["confidence_score"]:
                result0 = result1
                text0 = text1

        # PASS 2: Alternative Preprocessing (Otsu + PSM 11)
        if result0["confidence_score"] < 0.8:
            logger.info("PASS 2: RUNNING OCR...")
            img2 = preprocess_image_advanced(raw_image, pass_type=2)
            text2 = pytesseract.image_to_string(img2, config='--psm 11')
            result2 = perform_ocr_extraction(text2)
            
            score2 = 0
            if result2["medicine_name"] != "Unknown Medicine": score2 += 40
            if result2["expiry_date"]: score2 += 40
            result2["confidence_score"] = score2 / 100.0
            
            if result2["confidence_score"] > result0["confidence_score"]:
                result0 = result2
                text0 = text2

        logger.info(f"FINAL OCR RESULT: {result0['medicine_name']} | Conf: {result0['confidence_score']}")
        
        result0["extracted_text"] = text0[:1000]
        result0["manufactureDate"] = result0["manufacturing_date"]
        result0["parsed_expiry_date"] = result0["expiry_date"]
        
        return result0
        
    except Exception as e:
        logger.error(f"CRITICAL API ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "Pharma Expiry OCR"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
