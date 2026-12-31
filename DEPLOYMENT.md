# LEAFLY Deployment Guide

LEAFLY is split into two independent services:
- **`frontend/`** — React + Vite static web app (e.g., Vercel or Netlify)
- **`backend/`** — Python + FastAPI + TensorFlow API (e.g., Render, Railway, or a Python 3.12 server)

---

## 1. Local Development

### Backend
1. Open a terminal in `backend/`:
   ```bash
   python -m venv venv
   ```
2. Activate the virtual environment and install dependencies:
   - Windows PowerShell: `.\venv\Scripts\Activate.ps1`
   - macOS/Linux: `source venv/bin/activate`
   ```bash
   pip install -r requirements.txt
   ```
3. (Optional) Copy `backend/.env.example` to `backend/.env`.
4. Start the API server:
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```
5. Verify health at `http://localhost:8000/health`.

### Frontend
1. Open a terminal in `frontend/`:
   ```bash
   npm install
   ```
2. (Optional) Copy `frontend/.env.example` to `frontend/.env`.
3. Start the dev server:
   ```bash
   npm run dev
   ```

---

## 2. Deploying the Backend (FastAPI + TensorFlow)

- **Root directory**: `backend`
- **Python version**: `3.12`
- **Build command**:
  ```bash
  pip install -r requirements.txt
  ```
- **Start command**:
  ```bash
  uvicorn main:app --host 0.0.0.0 --port $PORT
  ```
- **Environment variables**:
  - `ALLOWED_ORIGINS` — Set to your deployed frontend URL (e.g., `https://your-leafly-app.vercel.app`), or comma-separated URLs if using multiple domains.
- **Health check path**: `/health`
- **Required model files**: Ensure `backend/models/LEAFLY_Plant_Model.keras` and `backend/models/LEAFLY_classes.json` are included in the deployment.

---

## 3. Deploying the Frontend (Vercel)

- **Root directory**: `frontend`
- **Build command**:
  ```bash
  npm run build
  ```
- **Output directory**: `dist`
- **SPA routing**: `frontend/vercel.json` is already configured to rewrite all routes (`/identify`, `/explore`, `/about`) to `/index.html`.
- **Environment variables**:
  - `VITE_API_URL` — Your deployed backend URL (e.g., `https://your-leafly-api.onrender.com`, no trailing slash).
  - `VITE_CONFIDENCE_THRESHOLD` — Optional confidence threshold percentage (defaults to `60`).

---

## 4. Post-Deployment Checklist
1. Open `<backend-url>/health` and confirm `"status": "healthy"` and `"model_loaded": true`.
2. Open `<frontend-url>/identify` and test uploading a plant photo.
3. Verify `/explore`, `/about`, and browser refresh on `/identify`.
