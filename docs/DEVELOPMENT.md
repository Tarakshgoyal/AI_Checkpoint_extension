# Development Guide

## Project Structure

```
ai_checkpoint/
├── extension/          # Chrome Extension (React + TypeScript)
│   ├── src/
│   │   ├── content/    # Content scripts
│   │   ├── background/ # Service worker
│   │   ├── popup/      # Extension popup
│   │   └── types/      # TypeScript definitions
│   └── public/         # Static assets
├── dashboard/          # React Web Dashboard
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── pages/      # Page components
│   │   └── hooks/      # Custom hooks
├── backend/           # Flask REST API
│   ├── app/
│   │   ├── models/    # Database models
│   │   ├── routes/    # API endpoints
│   │   └── utils/     # Utility functions
└── docs/              # Documentation
```

## Quick Start

### 1. Install Dependencies

```bash
# Root dependencies
npm install

# Extension dependencies
cd extension && npm install

# Dashboard dependencies
cd ../dashboard && npm install

# Backend dependencies
cd ../backend && pip install -r requirements.txt
```

### 2. Environment Setup

Create `.env` file in backend directory:
```
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret
DATABASE_URL=postgresql://user:pass@localhost/checkpoints
```

### 3. Development Servers

```bash
# Extension (development mode)
cd extension && npm run dev

# Dashboard
cd dashboard && npm start

# Backend
cd backend && python app.py
```

## Chrome Extension Development

### Loading Extension in Chrome

1. Build the extension: `cd extension && npm run build`
2. Open Chrome → Extensions → Developer mode
3. Click "Load unpacked" → Select `extension/dist` folder

### Content Script Architecture

- **Adapters**: Platform-specific DOM manipulation (ChatGPT, Claude, Gemini)
- **CheckpointManager**: Core functionality for creating/managing checkpoints
- **Sidebar**: React component injected into chat pages

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Checkpoints
- `GET /api/checkpoints` - List user checkpoints
- `POST /api/checkpoints` - Create checkpoint
- `DELETE /api/checkpoints/:id` - Delete checkpoint

### Timelines
- `GET /api/timelines` - List user timelines
- `POST /api/timelines` - Create timeline
- `POST /api/timelines/:id/share` - Share timeline (Pro)

## Testing

### Extension Testing
```bash
cd extension
npm run lint
# Manual testing in Chrome DevTools
```

### Backend Testing
```bash
cd backend
python -m pytest tests/
```

## Deployment

### Extension
1. Build: `npm run build`
2. Package for Chrome Web Store
3. Submit for review

### Backend
1. Deploy to Render/Railway/AWS
2. Set environment variables
3. Run database migrations

## Contributing

1. Create feature branch: `git checkout -b dev/feature-name`
2. Make changes with tests
3. Submit PR with screenshots/demo
4. Code review and merge