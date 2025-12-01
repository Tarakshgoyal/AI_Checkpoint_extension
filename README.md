# AI Chat Checkpoints

Turning endless AI chats into organized, searchable knowledge

## Project Overview

AI Chat Checkpoints is a Chrome extension + React dashboard powered by a Flask backend that helps users organize long AI conversations (ChatGPT, Claude, Gemini, etc.). Instead of scrolling endlessly, users can create custom checkpoints (e.g., "Bug Fix Attempt 1", "Final Answer") which are displayed in a React-based sidebar timeline.

## Key Features

- ✅ Add checkpoints inside conversations
- ✅ Display checkpoints in sidebar timeline
- ✅ Jump-to-checkpoint scrolling in chats
- ✅ Export to PDF/Markdown
- ✅ Flask backend for cloud sync & storage
- 🚀 Pro Feature: Share timelines with teammates

## Project Structure

```
ai_checkpoint/
├── extension/          # React Chrome Extension
├── dashboard/          # React Web Dashboard (optional)
├── backend/           # Flask REST API
├── docs/              # Documentation
└── README.md
```

## Tech Stack

### Frontend/Extension
- React.js + Vite + TypeScript
- Chrome Extension (Manifest v3)
- Material UI / ShadCN UI
- html2pdf.js, markdown-it

### Backend
- Flask + Flask-RESTful
- Flask-JWT-Extended (Auth)
- PostgreSQL/MongoDB
- SQLAlchemy/PyMongo

## Quick Start

1. **Extension Development**
   ```bash
   cd extension
   npm install
   npm run dev
   ```

2. **Backend Development**
   ```bash
   cd backend
   pip install -r requirements.txt
   python app.py
   ```

3. **Dashboard Development**
   ```bash
   cd dashboard
   npm install
   npm start
   ```

## Development Timeline

- **Week 1**: Core setup & checkpoints
- **Week 2**: Sidebar & sync
- **Week 3**: Export & dashboard
- **Week 4**: Pro features & deployment

## Contributing

1. Create feature branch: `dev/feature-description`
2. Include screenshots/demo videos in PRs
3. Follow linting rules (ESLint + Prettier, Black)

## License

MIT License