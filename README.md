# CaseFlow AI — Backend (Vercel)

A single serverless function that holds your Groq API key privately and proxies chat requests. No card required for Vercel's free (Hobby) tier.

## Deploy

1. Push this `caseflow-vercel` folder to its own GitHub repo (e.g. `caseflow-backend`).
2. Go to [vercel.com](https://vercel.com) → sign up with GitHub (no card needed) → **Add New** → **Project** → import that repo.
3. Leave all build settings as default (Vercel auto-detects the `api/` folder — no build command needed).
4. Before deploying, go to **Environment Variables** and add:
   - Key: `GROQ_API_KEY`
   - Value: your real key from [console.groq.com/keys](https://console.groq.com/keys)
5. Click **Deploy**. Takes about 30 seconds.
6. Vercel gives you a URL like `https://caseflow-backend.vercel.app`. Your endpoint is:
   ```
   https://caseflow-backend.vercel.app/api/chat
   ```

## Connect the frontend

In the React project, open `src/lib/chatApi.js` and set:
```js
const BACKEND_URL = "https://caseflow-backend.vercel.app/api/chat";
```
(Note: this one includes `/api/chat` directly in the URL — Vercel functions don't use a separate `/chat` route like the FastAPI version did.)

## Test it directly
```bash
curl -X POST https://caseflow-backend.vercel.app/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Tell me about EcoSense AI", "history": []}'
```

## Notes
- Free tier has no sleep/cold-start delay issue like Render's free tier — functions respond immediately.
- The case data is duplicated inside `api/chat.js`'s `SYSTEM_PROMPT` string. If you add a case, update it in **both** `src/data/cases.js` (frontend) and `SYSTEM_PROMPT` in `api/chat.js` (backend).
- `Access-Control-Allow-Origin: *` is open to any site for now — you can tighten it to your exact GitHub Pages URL in `api/chat.js` once that's live.
