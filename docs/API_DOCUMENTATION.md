# Gyan Setu API Documentation

## Overview

This document provides detailed information about the RESTful APIs available in the Gyan Setu AI System.

## Base URL

```
http://localhost:3002/api
```

## Authentication

Some endpoints require authentication using JWT tokens. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Endpoints

### 1. Chat API

#### POST `/chat`
Send a message to the AI chatbot and receive a response.

**Request:**
```json
{
  "message": "What are the admission requirements?",
  "history": [
    {
      "id": "1",
      "role": "user",
      "content": "Hi"
    },
    {
      "id": "2",
      "role": "model",
      "content": "Hello! How can I help you today?"
    }
  ]
}
```

**Response:**
```json
{
  "role": "model",
  "content": "The admission requirements are..."
}
```

**Status Codes:**
- `200`: Success
- `400`: Bad Request (missing message)
- `500`: Internal Server Error

### 2. Image Analysis API

#### POST `/analyze-image`
Analyze an uploaded image using the CNN model.

**Request:**
```
Content-Type: multipart/form-data

image: [file data]
```

**Response:**
```json
{
  "documentType": "Marks Memo",
  "confidence": 0.92,
  "features": ["Student Name", "Roll Number", "Subject Marks"]
}
```

**Status Codes:**
- `200`: Success
- `400`: Bad Request (no image provided)
- `500`: Internal Server Error

### 3. Admin API

#### POST `/admin/login`
Authenticate an admin user.

**Request:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt-token-here",
  "user": {
    "id": 1,
    "username": "admin"
  }
}
```

**Status Codes:**
- `200`: Success
- `400`: Bad Request (missing credentials)
- `401`: Unauthorized (invalid credentials)
- `500`: Internal Server Error

#### GET `/admin/data`
Retrieve admin dashboard data (requires authentication).

**Response:**
```json
{
  "colleges": [
    {
      "id": 1,
      "name": "College of Engineering",
      "courses": 12,
      "students": 2450
    }
  ],
  "scholarships": [
    {
      "id": 1,
      "name": "Merit Scholarship",
      "awarded": 45,
      "amount": "₹50,000"
    }
  ],
  "chatStats": {
    "totalMessages": 1240,
    "activeUsers": 142,
    "avgResponseTime": "1.2s"
  }
}
```

**Status Codes:**
- `200`: Success
- `401`: Unauthorized (missing or invalid token)
- `500`: Internal Server Error

### 4. Health Check API

#### GET `/health`
Check if the server is running.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2023-06-15T10:30:00.000Z"
}
```

**Status Codes:**
- `200`: Server is running

## Error Responses

All error responses follow this format:

```json
{
  "error": "Error message",
  "details": "Additional details (in development mode only)"
}
```

## Rate Limiting

The API implements rate limiting to prevent abuse:
- 100 requests per hour per IP address
- 10 requests per minute for image analysis endpoints

## CORS Policy

The API allows CORS requests from:
- `http://localhost:3001` (development)
- `http://localhost:5173` (Vite development server)

## Versioning

Currently, the API does not implement versioning. All endpoints are available at the base URL.

## Examples

### Chat API Example
```javascript
const response = await fetch('http://localhost:3002/api/chat', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    message: 'What courses are available?',
    history: []
  }),
});

const data = await response.json();
console.log(data.content);
```

### Image Analysis Example
```javascript
const formData = new FormData();
formData.append('image', fileInput.files[0]);

const response = await fetch('http://localhost:3002/api/analyze-image', {
  method: 'POST',
  body: formData,
});

const result = await response.json();
console.log(result.documentType);
```

### Admin Authentication Example
```javascript
const loginResponse = await fetch('http://localhost:3002/api/admin/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    username: 'admin',
    password: 'admin123'
  }),
});

const loginData = await loginResponse.json();
const token = loginData.token;

// Use token for authenticated requests
const dataResponse = await fetch('http://localhost:3002/api/admin/data', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```