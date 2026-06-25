from flask import Flask, request, jsonify
from flask_cors import CORS
import re

app = Flask(__name__)
CORS(app)

def preprocess_text(text):
    text = text.lower()
    text = re.sub(r'[^\w\s]', '', text)
    return text

def tokenize_and_score(clean_text):
    tokens = clean_text.split()
    score = 0
    
    # weight maps for clinical emergency markers
    critical_keywords = ['heart', 'chest', 'breathing', 'unconscious', 'stroke', 'blood', 'bleeding', 'choking']
    urgent_keywords = ['pain', 'broken', 'fracture', 'burn', 'fall', 'fever', 'vomiting']
    
    #cumulative severity score
    for token in tokens:
        if token in critical_keywords:
            score += 50
        elif token in urgent_keywords:
            score += 20
            
    return tokens, score

def classify_severity(score, tokens):
    #deterministic classification thresholds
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
    
    # JSON output
    response = {
        'raw_input': raw_text,
        'tokens_processed': len(tokens),
        'severity_score': total_score,
        'classification': severity,
        'assigned_department': category
    }
    
    return jsonify(response)

if __name__ == '__main__':
    # Runs the server locally on port 5000
    app.run(host='0.0.0.0', port=5000, debug=True)
