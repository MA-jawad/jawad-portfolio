// Admin (owner) login: one password from .env, kept in a signed, httpOnly cookie.
const crypto = require("crypto");
const cookieParser = require("cookie-parser");

const COOKIE = "owner";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

let ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_PASSWORD) {
  ADMIN_PASSWORD = crypto.randomBytes(6).toString("base64url");
  console.warn(
    `\n[auth] No ADMIN_PASSWORD in .env. Using a temporary one for this run: ${ADMIN_PASSWORD}\n` +
      `       Copy .env.example to .env and set your own password.\n`
  );
}

const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");

function passwordMatches(input) {
  const a = crypto.createHash("sha256").update(String(input ?? "")).digest();
  const b = crypto.createHash("sha256").update(ADMIN_PASSWORD).digest();
  return crypto.timingSafeEqual(a, b);
}

function setOwnerCookie(res) {
  const expires = Date.now() + MAX_AGE_MS;
  res.cookie(COOKIE, `owner:${expires}`, {
    signed: true,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE_MS,
  });
}

function clearOwnerCookie(res) {
  res.clearCookie(COOKIE);
}

function isValidValue(value) {
  if (!value || typeof value !== "string" || !value.startsWith("owner:")) return false;
  return Number(value.split(":")[1]) > Date.now();
}

// For Express requests (after cookie-parser has run).
const isOwnerReq = (req) => isValidValue(req.signedCookies && req.signedCookies[COOKIE]);

// For Socket.io handshakes: parse and verify the raw Cookie header.
function isOwnerHandshake(cookieHeader) {
  if (!cookieHeader) return false;
  const raw = Object.fromEntries(
    cookieHeader.split(";").map((p) => {
      const i = p.indexOf("=");
      return [p.slice(0, i).trim(), decodeURIComponent(p.slice(i + 1).trim())];
    })
  );
  const val = raw[COOKIE] ? cookieParser.signedCookie(raw[COOKIE], SECRET) : false;
  return isValidValue(val);
}

function requireOwner(req, res, next) {
  if (isOwnerReq(req)) return next();
  res.redirect("/admin/login");
}

module.exports = { SECRET, passwordMatches, setOwnerCookie, clearOwnerCookie, isOwnerReq, isOwnerHandshake, requireOwner };
