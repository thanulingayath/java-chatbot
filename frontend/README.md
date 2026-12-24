# Advanced Java Assistant Frontend

## Run locally
1. Install Node.js (LTS).
2. Open a terminal in this `frontend` folder.
3. Run `npm install`
4. Run `npm run dev`
5. Open the local URL printed by Vite.

## Backend connection
This frontend currently sends requests to `http://localhost:8080`:
- `POST /api/auth/login`
- `POST /api/auth/register`
- `POST /api/chat`

The Spring Boot backend must be running on port 8080 and expose these routes with the request/response fields expected by the UI. If your backend uses another port, update the API base URL in `src/components/AuthModal.jsx` and `src/components/ChatInterface.jsx`.

Chat response expected: JSON with an `answer` field.
