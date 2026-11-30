/*
  Password gate for /experiments (Vercel Routing Middleware).

  Runs only on /experiments and below (see config.matcher). Every other
  page on dxn.is is untouched. A visitor without the access cookie gets the
  password page with a 401 status; the right password sets the cookie and
  sends them back to the page they asked for (the check itself runs in
  api/experiments-login.js, because a Vercel function reads the form body).

  The password is deliberately simple and lives here in code (Brent,
  2026-11-29: "Keep the password simple, DXN123 or something"). This keeps
  casual visitors and search engines out; it is not strong security, so
  nothing behind it may be confidential. Search engines are also kept out
  by the X-Robots-Tag header (here and in vercel.json), the robots meta tag
  on every page, and the robots.txt Disallow line.
*/

const PASSWORD = "DXN123";
const COOKIE = "dxn_experiments";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const LOGIN_PATH = "/experiments/login";
// The form posts to api/experiments-login.js, which sets this same cookie.
// Keep PASSWORD and the "dxn-experiments-v1:" prefix identical in both files.

export const config = {
  matcher: ["/experiment", "/experiment/:path*", "/experiments", "/experiments/:path*", "/Experiments", "/Experiments/:path*"],
};

/** @type {Promise<string> | null} */
let tokenPromise = null;

/** The cookie value: a hash of the password, so the cookie never holds it. */
function accessToken() {
  if (!tokenPromise) {
    const bytes = new TextEncoder().encode("dxn-experiments-v1:" + PASSWORD);
    tokenPromise = crypto.subtle.digest("SHA-256", bytes).then((buf) =>
      Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")
    );
  }
  return tokenPromise;
}

/** @param {Request} request */
function readCookie(request, name) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}

/** Only plain same-section paths are allowed as the return address. */
const SAFE_NEXT = /^\/experiments(\/[A-Za-z0-9._~%=&?-]*)*$/;
function safeNext(value) {
  if (typeof value !== "string" || !SAFE_NEXT.test(value) || value.includes("//")) return "/experiments";
  if (value.startsWith(LOGIN_PATH)) return "/experiments";
  return value;
}

/** An absolute address on the host the visitor used, for Location headers. */
function onHost(request, path) {
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") || new URL(request.url).protocol.replace(":", "");
  return host ? `${proto}://${host}${path}` : path;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const GATE_HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

function loginPage(next, failed) {
  const error = failed
    ? '<p class="gate-error" role="alert" id="gate-error">That password did not match. Check the message with your link and try again.</p>'
    : "";
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Experiments · Dixon Strategic Labs</title>
<script>try{var t=localStorage.getItem("theme-preference");if(t)document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/dsl-tokens.css">
<style>
  *,*::before,*::after{box-sizing:border-box}
  html{font-size:100%}
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
    background:var(--color-bg);color:var(--color-text-body);font-family:var(--font-body);
    font-size:1.0625rem;line-height:1.6;padding:var(--space-3)}
  main{width:100%;max-width:440px}
  .gate-logo{display:inline-block;margin-bottom:var(--space-6)}
  .gate-logo img{height:32px;width:auto;display:block}
  [data-theme="light"] .gate-logo img{filter:invert(1)}
  .gate-kicker{font-family:var(--font-display);font-size:1rem;font-weight:700;letter-spacing:.1em;
    text-transform:uppercase;color:var(--color-text-dim);margin:0 0 var(--space-2)}
  h1{font-family:var(--font-display);font-weight:700;color:var(--color-text);
    font-size:clamp(1.75rem,5vw,2.25rem);line-height:1.15;letter-spacing:-.015em;margin:0 0 var(--space-2)}
  p{margin:0 0 var(--space-3)}
  label{display:block;font-weight:600;color:var(--color-text);margin-bottom:var(--space-1)}
  input{width:100%;font:inherit;font-size:1.0625rem;color:var(--color-text);background:var(--color-surface);
    border:1px solid var(--color-border-hover);border-radius:0;padding:14px 16px;min-height:48px}
  input:focus-visible,button:focus-visible,a:focus-visible{outline:2px solid var(--brand-gold);outline-offset:2px}
  [data-theme="light"] :focus-visible{outline-color:var(--color-text)}
  .gate-help{margin:var(--space-4) 0 0;color:var(--color-text-dim)}
  .gate-help a{color:var(--color-text)}
  button{margin-top:var(--space-3);width:100%;min-height:48px;font:inherit;font-weight:600;font-size:1.0625rem;
    background:var(--brand-gold);color:#09090B;border:1px solid var(--brand-gold);border-radius:0;cursor:pointer}
  button:hover{background:#ffe96e}
  [data-theme="light"] button{background:var(--color-cta);border-color:var(--color-cta);color:var(--color-on-cta)}
  .gate-error{color:var(--color-text);background:var(--tint-coral-soft);border:1px solid var(--color-alert);
    padding:var(--space-2);margin:0 0 var(--space-3)}
</style>
</head>
<body>
<main>
  <a class="gate-logo" href="/" aria-label="Dixon Strategic Labs home"><img src="/assets/dxnlogo.png" alt="Dixon Strategic Labs"></a>
  <p class="gate-kicker">Experiments</p>
  <h1>Work in progress from Dixon Strategic Labs</h1>
  <p>This section is private while it is being built. Brent sent the password with your link.</p>
  ${error}
  <form method="post" action="/api/experiments-login">
    <input type="hidden" name="next" value="${escapeHtml(next)}">
    <label for="password">Password</label>
    <input id="password" name="password" type="password" autocomplete="current-password"
      autocapitalize="none" autocorrect="off" spellcheck="false" required autofocus${failed ? ' aria-describedby="gate-error" aria-invalid="true"' : ""}>
    <button type="submit">Enter</button>
  </form>
  <p class="gate-help">Got this link from someone else? Ask them for the password, or <a href="/#contact">get in touch with Brent</a>.</p>
</main>
</body>
</html>`;
}

/** @param {Request} request */
export default async function middleware(request) {
  const url = new URL(request.url);

  // Spoken addresses get mistyped: "/experiment" and capital letters go to the real path.
  const lower = url.pathname.toLowerCase();
  const fixed = lower === "/experiment" || lower.startsWith("/experiment/")
    ? "/experiments" + lower.slice("/experiment".length)
    : lower;
  if (fixed !== url.pathname && !/\/app(\/|$)/.test(lower) && !/\.[a-z0-9]+$/.test(lower)) {
    return new Response(null, {
      status: 308,
      headers: { Location: onHost(request, fixed + url.search), "X-Robots-Tag": "noindex, nofollow" },
    });
  }

  const token = await accessToken();
  const hasAccess = readCookie(request, COOKIE) === token;

  if (url.pathname === LOGIN_PATH || url.pathname === LOGIN_PATH + "/") {
    const next = safeNext(url.searchParams.get("next") || "");
    if (hasAccess) {
      return new Response(null, {
        status: 303,
        headers: { Location: onHost(request, next), "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" },
      });
    }
    return new Response(loginPage(next, url.searchParams.get("error") === "1"), { status: 401, headers: GATE_HEADERS });
  }

  if (hasAccess) return undefined; // continue to the page; vercel.json adds X-Robots-Tag

  return new Response(loginPage(safeNext(url.pathname + url.search), false), {
    status: 401,
    headers: GATE_HEADERS,
  });
}
