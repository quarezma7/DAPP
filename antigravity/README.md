# SilYaz E-Commerce Platform

> Tunisian e-commerce platform — bilingual AR+FR, COD-only, WhatsApp notifications, AI assistant with MCP tools.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENTS                                   │
│   Storefront (Next.js 15)     Admin Dashboard (Next.js 15)      │
│   antigravity.tn              admin.antigravity.tn               │
└────────────┬─────────────────────────┬───────────────────────────┘
             │                         │
             ▼                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND SERVICES (Railway)                  │
│                                                                  │
│  auth-service :3001   product-service :3002  order-service :3003 │
│  payment-service :3004  email-service :3005  invoice-service :3006│
│  whatsapp-service :3007  ai-assistant :3008                      │
└─────────┬──────────────────────────────┬───────────────────────-┘
          │                              │
          ▼                              ▼
┌─────────────────┐           ┌──────────────────────┐
│  MongoDB Atlas  │           │   Upstash Redis       │
│  (cloud DB)     │           │   (event streaming)   │
└─────────────────┘           └──────────────────────┘
          │
          ▼
┌─────────────────┐
│  MCP Server     │  ← Cursor / Claude Desktop (stdio)
│  (read-only)    │  ← AI Assistant (HTTP/SSE)
└─────────────────┘
```

---

## Prerequisites

- **Node.js** >= 20.0.0
- **pnpm** >= 9.0.0 (`npm install -g pnpm`)
- **MongoDB Atlas** account (free tier works)
- **Upstash** account — Redis (free tier)
- **Cloudinary** account (free tier)
- **Resend** API key (email)
- **OpenAI** API key (or Anthropic)

---

## Quick Start (Local Dev — No Docker)

```bash
# 1. Clone and install
git clone https://github.com/your-org/antigravity.git
cd antigravity
pnpm install

# 2. Configure environment
cp .env.example .env
# Fill in your real values in .env

# 3. Start everything
pnpm dev
```

This starts all services and apps simultaneously via Turborepo:
- **Storefront** → http://localhost:3000
- **Admin Dashboard** → http://localhost:4000
- **auth-service** → http://localhost:3001
- **product-service** → http://localhost:3002
- **order-service** → http://localhost:3003
- **payment-service** → http://localhost:3004
- **email-service** → http://localhost:3005
- **invoice-service** → http://localhost:3006
- **whatsapp-service** → http://localhost:3007
- **ai-assistant** → http://localhost:3008
- **mcp-server** → stdio (no HTTP port)

---

## MongoDB Atlas Setup

1. Create cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create database: `antigravity`
3. Add user with read/write access
4. Whitelist IP (0.0.0.0/0 for Railway)
5. Copy connection string to `MONGODB_URI`

### Atlas Search Index (for storefront search)

Go to Atlas → Search → Create Index → JSON editor:

```json
{
  "mappings": {
    "dynamic": false,
    "fields": {
      "name": {
        "fields": {
          "ar": { "type": "string", "analyzer": "lucene.arabic" },
          "fr": { "type": "string", "analyzer": "lucene.french" }
        }
      },
      "sku": { "type": "string" },
      "category": { "type": "string" }
    }
  }
}
```

---

## Upstash Redis Setup

1. Go to [console.upstash.com](https://console.upstash.com) → Redis
2. Create database (free tier works)
3. Copy the "Node (ioredis)" connection string starting with `rediss://`
4. Paste it into your `.env` as `UPSTASH_REDIS_URL`

---

## Cloudinary Setup

1. Create account at [cloudinary.com](https://cloudinary.com)
2. Create upload preset: `antigravity-products` (unsigned)
3. Copy cloud name, API key, secret to `.env`

---

## WhatsApp Connection Guide

1. Start the WhatsApp service: `pnpm --filter @antigravity/whatsapp-service dev`
2. Go to Admin Dashboard → `/whatsapp`
3. A QR code appears — scan with WhatsApp on your phone
4. Status turns 🟢 Connected
5. Session is saved to `auth_info_baileys/` — persists across restarts

**Important:** The WhatsApp number must be a real Tunisian number. Business accounts work but are not required.

---

## Cursor MCP Configuration

Add to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "antigravity": {
      "command": "node",
      "args": ["C:/DAPP/antigravity/packages/mcp-server/dist/index.js"],
      "env": {
        "MONGODB_URI": "your-connection-string",
        "OPENAI_API_KEY": "your-key",
        "UPSTASH_REDIS_URL": "your-redis-url"
      }
    }
  }
}
```

---

## Claude Desktop Configuration

Add to `~/AppData/Roaming/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "antigravity": {
      "command": "node",
      "args": ["C:/DAPP/antigravity/packages/mcp-server/dist/index.js"],
      "env": {
        "MONGODB_URI": "your-connection-string",
        "OPENAI_API_KEY": "your-key"
      }
    }
  }
}
```

---

## MCP Tools Reference

| Tool | Description | Example Input |
|------|-------------|---------------|
| `query_orders` | Query orders with filters | `{ "status": "pending", "limit": 10 }` |
| `get_product_stock` | Get stock by SKU or ID | `{ "sku": "SKU-0001" }` |
| `analyze_revenue` | Revenue analytics | `{ "period": "monthly" }` |
| `get_ai_insight` | AI business analysis | `{ "question": "إيرادات هذا الأسبوع؟" }` |
| `get_delivery_status` | Order delivery info | `{ "orderId": "AG-TEST-001" }` |

---

## Zustand Stores Reference

| Store | File | State |
|-------|------|-------|
| Cart | `storefront/src/stores/cartStore.ts` | items, addItem, removeItem, updateQty |
| Wishlist | `storefront/src/stores/wishlistStore.ts` | items[], toggle, has |
| Auth | `storefront/src/stores/authStore.ts` | token, user, login, logout |
| Theme | `admin-dashboard/src/stores/themeStore.ts` | theme, mode, setTheme, toggleMode |

---

## Theme Customization

Themes are defined in `apps/admin-dashboard/src/styles/themes.css`.

To add a new theme:

1. Add a new entry to `THEME_META` in `themeStore.ts`
2. Add CSS variables block: `[data-theme="my-theme"][data-mode="dark"] { ... }`
3. All 17 CSS variables must be defined

Available variables: `--color-bg`, `--color-surface`, `--color-surface-2`, `--color-border`, `--color-text`, `--color-text-muted`, `--color-accent`, `--color-accent-hover`, `--color-accent-foreground`, `--color-sidebar-*`, `--color-success`, `--color-warning`, `--color-error`, `--color-chart-1..5`

---

## Railway Deployment

Each service gets its own Railway service:

```bash
# Install Railway CLI
npm install -g @railway/cli
railway login

# Deploy a service
cd services/order-service
railway up
```

Set environment variables in Railway dashboard for each service.

---

## Vercel Deployment

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy storefront
cd apps/storefront
vercel --prod

# Deploy admin dashboard
cd apps/admin-dashboard
vercel --prod
```

Set all `NEXT_PUBLIC_*` env vars in Vercel project settings.

---

## Tunisian Governorates (24)

Tunis, Ariana, Ben Arous, Manouba, Nabeul, Zaghouan, Bizerte, Béja, Jendouba, Kef, Siliana, Sousse, Monastir, Mahdia, Sfax, Kairouan, Kasserine, Sidi Bouzid, Gabès, Medenine, Tataouine, Gafsa, Tozeur, Kebili

---

## Rules (Non-Negotiable)

- ❌ No Stripe, no online payment — COD only
- ❌ No Docker — cloud-native + pnpm dev
- ❌ No Algolia — MongoDB Atlas Search
- ❌ No local Kafka/Redis — Upstash only
- ✅ All prices in Tunisian Dinar (DT)
- ✅ All WhatsApp messages bilingual AR+FR
- ✅ MCP server is read-only (never writes to MongoDB)
- ✅ Theme switch is instant (no page reload)
- ✅ Admin dark mode by default
