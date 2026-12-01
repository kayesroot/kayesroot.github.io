/**
 * Cloudflare Worker — portfolio chat ↔ Telegram
 *
 * Secrets: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
 * Binding: CHAT (KV)
 *
 * POST /           — visitor send
 * GET  /?session=  — poll replies (+ sync getUpdates if no webhook)
 * POST /webhook    — Telegram webhook (optional if getUpdates sync works)
 */

const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 20;
const hits = new Map();

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, "") || "/";

    if (path === "/webhook" && request.method === "POST") {
      return handleTelegramWebhook(request, env);
    }

    const origin = request.headers.get("Origin") || "";
    const allowed = env.ALLOWED_ORIGIN || "https://kayesroot.github.io";
    const cors = corsHeaders(origin, allowed);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (request.method === "GET") {
      return handlePoll(url, env, cors);
    }

    if (request.method !== "POST") {
      return json({ ok: false, error: "method not allowed" }, 405, cors);
    }

    if (
      allowed !== "*" &&
      origin &&
      origin !== allowed &&
      !origin.startsWith("http://127.0.0.1") &&
      !origin.startsWith("http://localhost")
    ) {
      return json({ ok: false, error: "origin not allowed" }, 403, cors);
    }

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    if (!allowRate(ip)) {
      return json({ ok: false, error: "rate limit — try again in a minute" }, 429, cors);
    }

    return handleSend(request, env, cors, ip);
  },
};

async function handleSend(request, env, cors, ip) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "invalid JSON" }, 400, cors);
  }

  const text = String(body.message || body.text || "").trim();
  if (text.length < 1) return json({ ok: false, error: "empty message" }, 400, cors);
  if (text.length > 2000) return json({ ok: false, error: "message too long" }, 400, cors);

  const token = env.TELEGRAM_BOT_TOKEN;
  const chatId = String(env.TELEGRAM_CHAT_ID || "").trim();
  if (!token || !chatId) return json({ ok: false, error: "bot not configured" }, 500, cors);
  if (!env.CHAT) return json({ ok: false, error: "KV not bound" }, 500, cors);

  const sessionId = sanitizeSession(body.sessionId) || crypto.randomUUID();
  const stamp = new Date().toISOString();
  const name = String(body.name || "").trim().slice(0, 80);
  const contact = String(body.contact || body.email || body.phone || "").trim().slice(0, 120);

  const msg =
    `📬 Portfolio chat\n` +
    `Name: ${name || "—"}\n` +
    `Contact: ${contact || "—"}\n` +
    `Session: ${sessionId.slice(0, 8)}\n` +
    `Time: ${stamp}\n` +
    `IP: ${ip}\n\n` +
    `${text}\n\n` +
    `↩️ Reply to this message (or just reply in this chat) to answer on the website.`;

  const tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: msg,
      disable_web_page_preview: true,
    }),
  });

  const tgJson = await tg.json().catch(() => ({}));
  if (!tg.ok || !tgJson.ok) {
    return json({ ok: false, error: "telegram send failed" }, 502, cors);
  }

  const tgMsgId = tgJson.result?.message_id;
  if (tgMsgId != null) {
    await env.CHAT.put(`tgmsg:${tgMsgId}`, sessionId, { expirationTtl: 60 * 60 * 24 * 7 });
  }
  await env.CHAT.put("latest_session", sessionId, { expirationTtl: 60 * 60 * 24 * 7 });

  return json({ ok: true, sessionId }, 200, cors);
}

async function handlePoll(url, env, cors) {
  const sessionId = sanitizeSession(url.searchParams.get("session"));
  if (!sessionId) return json({ ok: false, error: "session required" }, 400, cors);
  if (!env.CHAT) return json({ ok: false, error: "KV not bound" }, 500, cors);

  // Pull any owner replies even if webhook was never set
  await syncTelegramUpdates(env);

  const after = Number(url.searchParams.get("after") || "0") || 0;
  const raw = await env.CHAT.get(`inbox:${sessionId}`);
  let items = [];
  try {
    items = raw ? JSON.parse(raw) : [];
  } catch {
    items = [];
  }

  const messages = items.filter((m) => m.ts > after);
  return json({ ok: true, messages }, 200, cors);
}

async function syncTelegramUpdates(env) {
  const token = env.TELEGRAM_BOT_TOKEN;
  const chatId = String(env.TELEGRAM_CHAT_ID || "").trim();
  if (!token || !chatId || !env.CHAT) return;

  try {
    const offsetRaw = await env.CHAT.get("tg_offset");
    const offset = offsetRaw ? Number(offsetRaw) : 0;
    const qs = new URLSearchParams({
      timeout: "0",
      limit: "20",
      allowed_updates: JSON.stringify(["message", "edited_message"]),
    });
    if (offset > 0) qs.set("offset", String(offset));

    const res = await fetch(`https://api.telegram.org/bot${token}/getUpdates?${qs}`);
    const data = await res.json().catch(() => ({}));
    if (!data.ok || !Array.isArray(data.result)) return;

    let maxUpdate = offset;
    for (const update of data.result) {
      if (update.update_id >= maxUpdate) maxUpdate = update.update_id + 1;
      await ingestOwnerMessage(env, chatId, update.message || update.edited_message);
    }
    if (maxUpdate > offset) {
      await env.CHAT.put("tg_offset", String(maxUpdate), { expirationTtl: 60 * 60 * 24 * 30 });
    }
  } catch {
    // Webhook mode may disable getUpdates — ignore
  }
}

async function handleTelegramWebhook(request, env) {
  const chatId = String(env.TELEGRAM_CHAT_ID || "").trim();
  if (!chatId || !env.CHAT) return new Response("ok");

  let update;
  try {
    update = await request.json();
  } catch {
    return new Response("ok");
  }

  await ingestOwnerMessage(env, chatId, update.message || update.edited_message);
  return new Response("ok");
}

async function ingestOwnerMessage(env, chatId, message) {
  if (!message || !message.text) return;

  const incomingChat = String(message.chat?.id ?? "");
  const incomingFrom = String(message.from?.id ?? "");
  if (incomingChat !== chatId && incomingFrom !== chatId) return;

  // Ignore our own outbound portfolio notifications if somehow echoed
  if (String(message.text).startsWith("📬 Portfolio chat")) return;

  const tgId = message.message_id != null ? String(message.message_id) : "";
  if (tgId) {
    const seenKey = `seenmsg:${tgId}`;
    const already = await env.CHAT.get(seenKey);
    if (already) return;
    await env.CHAT.put(seenKey, "1", { expirationTtl: 60 * 60 * 24 * 7 });
  }

  let sessionId = null;
  const replyTo = message.reply_to_message?.message_id;
  if (replyTo != null) {
    sessionId = await env.CHAT.get(`tgmsg:${replyTo}`);
  }
  if (!sessionId) {
    sessionId = await env.CHAT.get("latest_session");
  }
  if (!sessionId) return;

  await pushInbox(env, sessionId, String(message.text).slice(0, 4000), tgId);
}

async function pushInbox(env, sessionId, text, tgId = "") {
  const key = `inbox:${sessionId}`;
  const prevRaw = await env.CHAT.get(key);
  let list = [];
  try {
    list = prevRaw ? JSON.parse(prevRaw) : [];
  } catch {
    list = [];
  }

  if (tgId && list.some((m) => m.id === tgId)) return;
  const last = list[list.length - 1];
  if (last && last.text === text && Date.now() - last.ts < 15000) return;

  list.push({ id: tgId || undefined, ts: Date.now(), text });
  if (list.length > 50) list = list.slice(-50);
  await env.CHAT.put(key, JSON.stringify(list), { expirationTtl: 60 * 60 * 24 * 7 });
}

function sanitizeSession(v) {
  const s = String(v || "").trim();
  if (!s || s.length > 80) return "";
  if (!/^[a-zA-Z0-9_-]+$/.test(s)) return "";
  return s;
}

function allowRate(ip) {
  const now = Date.now();
  const row = hits.get(ip) || { n: 0, t: now };
  if (now - row.t > RATE_WINDOW_MS) {
    row.n = 0;
    row.t = now;
  }
  row.n += 1;
  hits.set(ip, row);
  return row.n <= RATE_MAX;
}

function corsHeaders(origin, allowed) {
  const allow =
    allowed === "*"
      ? "*"
      : origin && (origin === allowed || origin.startsWith("http://127.0.0.1") || origin.startsWith("http://localhost"))
        ? origin
        : allowed;
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
  };
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}
