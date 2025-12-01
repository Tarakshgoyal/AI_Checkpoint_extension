# API Documentation

## Base URL
```
Development: http://localhost:5000
Production: https://api.aicheckpoints.app
```

## Authentication

All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

## Endpoints

### Authentication

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "access_token": "jwt_token_here",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "is_pro": false,
    "created_at": "2024-01-01T00:00:00"
  }
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### Checkpoints

#### List Checkpoints
```http
GET /api/checkpoints
Authorization: Bearer <token>
```

**Response:**
```json
{
  "checkpoints": [
    {
      "id": "uuid-here",
      "title": "Bug Fix Attempt 1",
      "content": "Checkpoint content...",
      "platform": "chatgpt",
      "element_id": "checkpoint-123",
      "scroll_position": 1200,
      "created_at": "2024-01-01T00:00:00",
      "timeline_id": "timeline-uuid"
    }
  ]
}
```

#### Create Checkpoint
```http
POST /api/checkpoints
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Final Solution",
  "content": "The final working solution...",
  "platform": "chatgpt",
  "element_id": "checkpoint-456",
  "scroll_position": 2400,
  "timeline_id": "timeline-uuid"
}
```

#### Delete Checkpoint
```http
DELETE /api/checkpoints/{checkpoint_id}
Authorization: Bearer <token>
```

### Timelines

#### List Timelines
```http
GET /api/timelines
Authorization: Bearer <token>
```

#### Create Timeline
```http
POST /api/timelines
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "React Bug Investigation",
  "description": "Debugging React component issues"
}
```

#### Get Timeline Details
```http
GET /api/timelines/{timeline_id}
Authorization: Bearer <token>
```

#### Share Timeline (Pro Feature)
```http
POST /api/timelines/{timeline_id}/share
Authorization: Bearer <token>
Content-Type: application/json

{
  "is_public": true,
  "expires_days": 30
}
```

**Response:**
```json
{
  "message": "Timeline shared successfully",
  "share_url": "/share/uuid-token",
  "expires_at": "2024-02-01T00:00:00"
}
```

#### View Shared Timeline (Public)
```http
GET /api/timelines/{share_token}/share
```

## Error Responses

### 400 Bad Request
```json
{
  "error": "Validation error message"
}
```

### 401 Unauthorized
```json
{
  "error": "Invalid credentials"
}
```

### 403 Forbidden
```json
{
  "error": "Pro subscription required for sharing"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 410 Gone
```json
{
  "error": "Timeline has expired"
}
```

## Rate Limits

- 100 requests per minute per user
- 1000 checkpoints per user (free tier)
- Unlimited checkpoints (pro tier)