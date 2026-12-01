# Telegram bridge (Cloudflare Worker)

Visitor messages → your Telegram. **Reply in Telegram** (reply to the bot message) → shows in the website chat within ~1–2s.

## Setup

### 1) Bot + chat id
See main README / prior steps. Secrets:
```bash
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_ID
```

### 2) KV namespace
```bash
cd telegram-worker
npx wrangler kv namespace create CHAT
```
Paste the returned `id` into `wrangler.toml` under `[[kv_namespaces]]`.

### 3) Deploy
```bash
npx wrangler deploy
```

### 4) Webhook (so your replies reach the site)
In your terminal (token stays local — don’t paste into chat):

```bash
# replace TOKEN with your bot token
curl -sS -X POST "https://api.telegram.org/botTOKEN/setWebhook" \
  -d "url=https://kayes-portfolio-telegram.kayesroot.workers.dev/webhook"
```

You should see `"ok":true`.

### 5) Site
`js/content.js` → `person.telegramEndpoint` =
`https://kayes-portfolio-telegram.kayesroot.workers.dev`

## How to reply
1. Visitor sends a message on the site → you get a Telegram notification  
2. In Telegram, **swipe/reply to that message** and type your answer  
3. It appears in the website chat as **Kayes**
