# Setup Instructions

## Prerequisites

- Node.js 18+
- Python 3.8+
- PostgreSQL (optional, SQLite works for development)
- Chrome Browser

## Quick Setup

### 1. Clone and Install
```bash
cd C:\Users\Taraksh Goyal\Desktop\coding\ai_checkpoint
npm install
```

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your database credentials
python app.py
```

### 3. Extension Development
```bash
cd extension
npm install
npm run dev
```

### 4. Dashboard Development
```bash
cd dashboard
npm install
npm run dev
```

### 5. Load Extension in Chrome
1. Open Chrome → Extensions → Developer mode ON
2. Click "Load unpacked"
3. Select `extension/dist` folder
4. Visit ChatGPT/Claude/Gemini to test

## Database Setup

### SQLite (Development)
No setup required - will create `checkpoints.db` automatically

### PostgreSQL (Production)
```sql
CREATE DATABASE ai_checkpoints;
CREATE USER checkpoint_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE ai_checkpoints TO checkpoint_user;
```

## Environment Variables

Create `backend/.env`:
```
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret
DATABASE_URL=postgresql://user:pass@localhost/ai_checkpoints
```

## Testing

### Extension
- Load in Chrome and test on AI chat sites
- Check console for errors
- Test checkpoint creation and sidebar

### Backend
```bash
cd backend
python -m pytest tests/
```

### Dashboard
```bash
cd dashboard
npm run build
```

## Deployment

### Extension
1. `cd extension && npm run build`
2. Zip `dist` folder
3. Upload to Chrome Web Store

### Backend
Deploy to Render/Railway/Heroku with environment variables

### Dashboard
Deploy to Vercel/Netlify with API proxy configuration