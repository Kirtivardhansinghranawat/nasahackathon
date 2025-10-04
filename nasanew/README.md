# Exoplanet Command Console (Demo)

Futuristic demo web app: a terminal-like interface for exploring mock exoplanet data and running simulated AI/ML analyses.

Features
- Terminal-style UI (help, clear, about, exoplanets, analyze <name>, chart)
- Backend API (Flask) serving mock exoplanet data
- Chart visualization using Chart.js
- Typing effects, blinking cursor, responsive design

Run locally
1. Create a virtual environment and install requirements:

```
python -m venv .venv; .\.venv\Scripts\Activate.ps1; pip install -r requirements.txt
```

2. Run the server:

```
python server.py
```

3. Open http://127.0.0.1:5000 in your browser.

Notes
- All frontend files are in `static/` and `index.html`.
- Mock data is in `data/exoplanets.json`.
