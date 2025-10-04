"""Simple Flask backend serving mock exoplanet data and static frontend files.

Run: python server.py
"""
from flask import Flask, jsonify, send_from_directory, request, abort
import json
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
app = Flask(__name__, static_folder='static', static_url_path='/static')

@app.route('/')
def index():
    return send_from_directory(BASE_DIR, 'index.html')

@app.route('/api/exoplanets')
def exoplanets():
    data_path = os.path.join(BASE_DIR, 'data', 'exoplanets.json')
    if not os.path.exists(data_path):
        return jsonify([])
    with open(data_path,'r',encoding='utf-8') as f:
        data = json.load(f)
    return jsonify(data)

@app.route('/api/exoplanets/<name>')
def exoplanet_by_name(name):
    data_path = os.path.join(BASE_DIR, 'data', 'exoplanets.json')
    with open(data_path,'r',encoding='utf-8') as f:
        data = json.load(f)
    found = [d for d in data if d.get('name','').lower() == name.lower()]
    if not found:
        abort(404)
    return jsonify(found[0])

@app.route('/api/analysis')
def analysis():
    planet = request.args.get('planet','').strip()
    # Simple mock: lookup planet and return confidence and summary
    data_path = os.path.join(BASE_DIR, 'data', 'exoplanets.json')
    with open(data_path,'r',encoding='utf-8') as f:
        data = json.load(f)
    match = None
    for d in data:
        if d.get('name','').lower() == planet.lower():
            match = d
            break
    if not match:
        # Return generic analysis
        return jsonify({
            'planet': planet,
            'confidence': 0.12,
            'summary': f'No direct match for "{planet}". The AI model flags low confidence.'
        })
    # mock confidence based on provided confidence or random heuristic
    conf = match.get('confidence_score') or match.get('confidence') or 0.72
    summary = f"Model predicts with confidence {round(conf,3)} that {match.get('name')} is a valid exoplanet candidate (method: {match.get('detection_method')})."
    return jsonify({'planet': match.get('name'),'confidence': conf,'summary': summary})


@app.route('/api/chat', methods=['POST'])
def chat():
    payload = request.get_json(silent=True) or {}
    msg = (payload.get('message') or '').strip()
    data_path = os.path.join(BASE_DIR, 'data', 'exoplanets.json')
    with open(data_path,'r',encoding='utf-8') as f:
        data = json.load(f)
    # check if user mentioned a known planet
    for d in data:
        if d.get('name','').lower() in msg.lower():
            conf = d.get('confidence_score') or d.get('confidence') or 0.7
            summary = f"Model predicts with confidence {round(conf,3)} that {d.get('name')} is a valid exoplanet candidate (method: {d.get('detection_method')})."
            return jsonify({'reply': summary, 'source':'analysis', 'planet': d.get('name'), 'confidence': conf})
    # simple keyword replies
    if not msg:
        return jsonify({'reply':'Hello — ask me about exoplanets, or try commands like "exoplanets" or "analyze Kepler-22b".'})
    if 'help' in msg.lower() or 'commands' in msg.lower():
        return jsonify({'reply':'Commands: help, clear, about, exoplanets, analyze <name>, chart. You can also ask natural-language questions about the dataset.'})
    # default conversational reply
    return jsonify({'reply':"This console simulates an AI assistant focused on exoplanet analysis. Try: 'exoplanets' to list known planets, or 'analyze <name>' to run the model."})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)


@app.route('/api/log', methods=['POST'])
def client_log():
    payload = request.get_json(silent=True) or {}
    print('CLIENT LOG:', payload)
    return jsonify({'ok': True})
