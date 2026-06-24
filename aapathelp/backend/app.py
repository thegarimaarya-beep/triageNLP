from flask import Flask, request, jsonify
from flask_cors import CORS
import re

app = Flask(__name__)
# CORS allows your frontend running on a different port (e.g., 5173) to communicate safely with this backend
CORS(app)

def preprocess_text(text):
    """
    Step 1 of the NLP Pipeline: Preprocessing
    Converts text to lowercase and strips out special characters.
    """
    text = text.lower()
    text = re.sub(r'[^\w\s]', '', text)
    return text

def tokenize_and_score(clean_text):
    """
    Steps 2 & 3 of the NLP Pipeline: Tokenization & Keyword Scoring
    Splits text into individual tokens and aggregates priority weights.
    """
    tokens = clean_text.split()
    score = 0
    
    # Define weight maps for clinical emergency markers
    critical_keywords = ['heart', 'chest', 'breathing', 'unconscious', 'stroke', 'blood', 'bleeding', 'choking']
    urgent_keywords = ['pain', 'broken', 'fracture', 'burn', 'fall', 'fever', 'vomiting']
    
    # Scans tokens and calculates cumulative severity score
    for token in tokens:
        if token in critical_keywords:
            score += 50
        elif token in urgent_keywords:
            score += 20
            
    return tokens, score

def classify_severity(score, tokens):
    """
    Step 4 of the NLP Pipeline: Intent & Severity Classification
    Uses deterministic classification thresholds based on accumulated features.
    """
    if score >= 50:
        return "CRITICAL", "Emergency Trauma & Cardiac Care"
    elif score >= 20:
        return "URGENT", "Acute Urgent Medical Attention"
    else:
        return "STANDARD", "General Outpatient Consultation"

@app.route('/api/triage', methods=['POST'])
def triage_endpoint():
    # Parse the incoming JSON package from the frontend
    data = request.get_json() or {}
    raw_text = data.get('text', '')
    
    if not raw_text.strip():
        return jsonify({'error': 'No input text provided'}), 400
        
    # Execute the structured NLP Pipeline
    cleaned = preprocess_text(raw_text)
    tokens, total_score = tokenize_and_score(cleaned)
    severity, category = classify_severity(total_score, tokens)
    
    # Construct the JSON output payload
    response_payload = {
        'raw_input': raw_text,
        'tokens_processed': len(tokens),
        'severity_score': total_score,
        'classification': severity,
        'assigned_department': category
    }
    
    return jsonify(response_payload)

if __name__ == '__main__':
    # Runs the server locally on port 5000
    app.run(host='0.0.0.0', port=5000, debug=True)
