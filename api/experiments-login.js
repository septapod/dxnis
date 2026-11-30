/*
  Password check for the Experiments section (dxn.is/experiments).

  The password page in middleware.js posts here. A right password sets the
  access cookie and sends the visitor to the page they asked for; a wrong one
  sends them back to the password page with an error. middleware.js holds the
  gate itself and must compute the same cookie value (keep PASSWORD and the
  "dxn-experiments-v1:" prefix identical in both files).

  The password is deliberately simple (Brent, 2026-11-29: "Keep the password
  simple, DXN123 or something"). It keeps casual visitors and search engines
  out; nothing behind it may be confidential.
*/
import { createHash } from "node:crypto";

const PASSWORD = "DXN123";
const COOKIE = "dxn_experiments";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const TOKEN = createHash("sha256").update("dxn-experiments-v1:" + PASSWORD).digest("hex");
const SAFE_NEXT = /^\/experiments(\/[A-Za-z0-9._~%=&?-]*)*$/;

function safeNext(value) {
  if (typeof value !== "string" || !SAFE_NEXT.test(value) || value.includes("//")) return "/experiments";
  if (value.startsWith("/experiments/login")) return "/experiments";
  return value;
}

function field(body, name) {
  if (!body) return "";
  if (typeof body === "string") return new URLSearchParams(body).get(name) || "";
  if (Buffer.isBuffer(body)) return new URLSearchParams(body.toString("utf8")).get(name) || "";
  return typeof body[name] === "string" ? body[name] : "";
}

export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");

  if (req.method !== "POST") {
    res.statusCode = 303;
    res.setHeader("Location", "/experiments");
    return res.end();
  }

  const password = field(req.body, "password");
  const next = safeNext(field(req.body, "next"));

  // Case-insensitive so a phone keyboard's capitals do not lock anyone out.
  if (password.trim().toUpperCase() === PASSWORD) {
    res.statusCode = 303;
    res.setHeader("Set-Cookie", `${COOKIE}=${TOKEN}; Path=/experiments; Max-Age=${COOKIE_MAX_AGE}; HttpOnly; Secure; SameSite=Lax`);
    res.setHeader("Location", next);
    return res.end();
  }

  res.statusCode = 303;
  res.setHeader("Location", `/experiments/login?error=1&next=${encodeURIComponent(next)}`);
  return res.end();
}
