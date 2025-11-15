# Backend Setup Instructions

## API Key Configuration

The application requires a valid Google API key to work with the Gemini AI models.

### Steps to configure your API key:

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Create a new API key
3. Copy the API key
4. Open the `.env` file in this directory
5. Replace the existing `GOOGLE_API_KEY` value with your new API key

Example:
```
GOOGLE_API_KEY=YOUR_NEW_API_KEY_HERE
PORT=3002
```

### Verifying the API key:

1. After updating the API key, restart the backend server:
   ```bash
   node server.js
   ```

2. Test the health endpoint:
   ```bash
   curl http://localhost:3002/api/health
   ```

3. You should see a response like:
   ```json
   {
     "status": "OK",
     "timestamp": "2025-11-14T05:36:32.745Z"
   }
   ```

## Common Issues and Solutions

### "API key not valid" Error
- Make sure you're using a valid Google AI Studio API key
- Ensure there are no extra spaces or characters in the key
- Verify that the key has the necessary permissions for Gemini models

### "Address already in use" Error
- This means another instance of the server is already running
- Find and terminate the existing process:
  ```bash
  # Windows
  netstat -ano | findstr :3002
  taskkill /PID <process_id> /F
  ```

### "Failed to fetch" Error in Frontend
- Ensure the backend server is running
- Check that the frontend is trying to connect to the correct port (3002)
- Verify that CORS is properly configured (it should be handled by the existing cors middleware)