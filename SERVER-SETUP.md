# Vibecord owner authentication server

This service provides the server-side owner login used by `android-app/index.html`.
The owner password is never stored in the public frontend or repository.

## Deploy on Render

1. Create a new **Web Service** from this repository.
2. Render can use the included `render.yaml` Blueprint, or set:
   - Build command: `npm install`
   - Start command: `npm start`
3. Add these environment variables in Render:
   - `OWNER_PASSWORD`: choose a new password. Do not reuse a password previously posted in chat.
   - `SESSION_SECRET`: a random secret of at least 32 characters (Render's generated value in the Blueprint is suitable).
   - `FRONTEND_ORIGIN`: the exact HTTPS origin hosting the Vibecord app (origin only, no path or trailing slash).
4. Deploy. The health endpoint is `/health`.

The frontend currently calls `https://vibecord-server.onrender.com`. If Render assigns a different service URL, update `VIBECORD_API_ENDPOINT` in the frontend to that URL and rebuild the APK/site.

## Security notes

- Login uses an HttpOnly, Secure, SameSite=None cookie.
- Credentials are checked only on the server.
- Login attempts are rate-limited per IP.
- Sessions are held in memory and expire after 12 hours. Restarting/redeploying the service signs owners out.
- This service only authenticates the official owner account; it is not the chat database or WebSocket server.
