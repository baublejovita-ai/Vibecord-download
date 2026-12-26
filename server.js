import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import crypto from "node:crypto";

const app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());

const PORT = Number(process.env.PORT || 3000);
const OWNER_PASSWORD = process.env.OWNER_PASSWORD || "";
const SESSION_SECRET = process.env.SESSION_SECRET || "";
const ALLOWED_APP_ORIGINS = new Set(["capacitor://localhost", "http://localhost", "https://localhost", "http://127.0.0.1", "https://127.0.0.1"]);
function isAllowedAppOrigin(origin) {
  if (!origin || origin === "null" || ALLOWED_APP_ORIGINS.has(origin)) return true;
  try {
    const parsed = new URL(origin);
    return (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1");
  } catch {
    return false;
  }
}
const COOKIE_NAME = "vibecord_owner_session";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const sessions = new Map();
const attempts = new Map();

if (!OWNER_PASSWORD || !SESSION_SECRET || SESSION_SECRET.length < 32) {
  console.error("Missing required environment variables: OWNER_PASSWORD and SESSION_SECRET (32+ chars).");
}

app.use(cors({
  origin(origin, callback) {
    if (isAllowedAppOrigin(origin)) return callback(null, true);
    return callback(new Error("Origin not allowed"));
  },
  credentials: true,
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"]
}));

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}
function tokenKey(token) {
  return crypto.createHmac("sha256", SESSION_SECRET).update(token).digest("hex");
}
function getSession(req) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return null;
  const key = tokenKey(token);
  const session = sessions.get(key);
  if (!session || session.expiresAt < Date.now()) {
    sessions.delete(key);
    return null;
  }
  return session;
}
function setSessionCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/",
    maxAge: SESSION_TTL_MS
  });
}
function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true, secure: true, sameSite: "none", path: "/"
  });
}

app.get("/", (_req, res) => res.json({ service: "Vibecord owner authentication", status: "online" }));
app.get("/health", (_req, res) => res.json({ ok: true }));

app.post("/api/owner/login", (req, res) => {
  if (!OWNER_PASSWORD || SESSION_SECRET.length < 32) {
    return res.status(503).json({ authenticated: false, error: "Owner login server is not configured yet." });
  }
  const ip = req.ip || "unknown";
  const now = Date.now();
  const recent = (attempts.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  if (recent.length >= 8) return res.status(429).json({ authenticated: false, error: "Too many attempts. Try again later." });
  recent.push(now);
  attempts.set(ip, recent);

  const username = String(req.body?.username || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  if (username !== "vibecord" || !safeEqual(password, OWNER_PASSWORD)) {
    return res.status(401).json({ authenticated: false, error: "Incorrect owner username or password." });
  }

  const token = crypto.randomBytes(32).toString("base64url");
  sessions.set(tokenKey(token), { role: "owner", expiresAt: now + SESSION_TTL_MS });
  setSessionCookie(res, token);
  return res.json({ authenticated: true });
});

app.get("/api/owner/session", (req, res) => {
  const session = getSession(req);
  return res.json({ authenticated: !!session && session.role === "owner" });
});

app.post("/api/owner/logout", (req, res) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (token && SESSION_SECRET) sessions.delete(tokenKey(token));
  clearSessionCookie(res);
  return res.json({ ok: true });
});

app.listen(PORT, () => console.log(`Vibecord auth server listening on ${PORT}`));
