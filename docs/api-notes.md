# API notes — esportenoritmo.com

Postman: **Tio da Sorte — 100 public sites** → folder `esportenoritmo.com`.

Env (server-only): `API_BASE_URL` (default `https://api.esportenoritmo.com`), `TARGET_WEBSITE` (default `esportenoritmo.com`). Mock: `NEXT_PUBLIC_USE_MOCK=true`.

## AI Articles

| Request | Path | Params | Fields used |
|---------|------|--------|-------------|
| HomePage | `GET /api/ai-articles` | `targetWebsite`, `endpoint=HomePage`, `limit`, `page`, `sort`, `order` | `data[]`: `_id`, `slug`, `title`, `category[]`, `summary`/`description`/`seo.meta_description`, `scheduledTime`/`createdAt`, `seoScore`, optional `imageUrls` |
| Modalidades / Prática / Equipamentos / Calendários / Cultura / Other | same | `endpoint` = exact Postman name | same list shape |
| By slug (News Details) | `GET /api/ai-articles/slug/{slug}` | `targetWebsite` | `content`, `imageUrls`, `authorNames`, `summary`, `seoScore`, `views`, `videoUrls`, `internalLinks` (404 if missing; increments views) |
| Search | `GET /api/ai-articles` | `search` + HomePage params | filters `data[]` by keyword |

Gotchas: list items often omit images — hero imagery comes from News Banner HTML. CMS public links use `/artigo/{slug}` (site canonical). `category` is display name mapped to sections.

## News Banner

| Request | Path | Response |
|---------|------|----------|
| Editorial hero | `GET /api/banners/public/{website}` | `{ banner, banners[] }` with `htmlContent` |

Parsed from HTML: href/slug, image `src`, `.banner-title`, `.banner-excerpt`, `.banner-category`. Up to 20 slides feed existing HeroTunnel (no second slider). 404 → HomePage-only / fallback guides.

## Sentiment

Postman folder: **Sentiment → Events (GET)**. `TARGET_WEBSITE` = apex host `esportenoritmo.com` (not `api.*`).

| Request | Path | Params / body |
|---------|------|----------------|
| Summary | `GET /api/sentiment/summary` | `websites`, `contentTypes=comment,reaction,like` |
| Events (seed) | `GET /api/sentiment/events` | `website`, `limit`, `page` (+ optional `status=completed`) — filter client-side by article slug |
| Create event | `POST /api/sentiment/events` | JSON `{ website, sourceType, sourceId, language:"pt-BR", text?, metadata }` — expect `201 { message, count, events }` |

`sourceType`: `like` \| `reaction` \| `rating` \| `comment`.  
`sourceId` must start with `{slug}:{sourceType}:` (anonymous `readerId` in `localStorage` so like/reaction/rating overwrite).  
`metadata`: `{ slug, path:"/artigo/{slug}", articleId?, reaction?, rating? }`.

Site proxy: `GET`+`POST` `/api/sentiment/events` (CMS base stays server-side).  
Article page: Summary panel (totals + seoScore) + **Reação dos leitores** form (GET events filtered by slug, POST via proxy) after article body / FAQ / YouTube, before related.

## Newsletter

| Request | Path | Body / params |
|---------|------|----------------|
| Subscribe | `POST /api/subscriptions/subscribe` | `{ website, email }` via site `POST /api/newsletter` |
| Status | `GET /api/subscriptions/status` | `email`, `website` |
| Unsubscribe | `GET /api/subscriptions/unsubscribe` | `email`, `website` → `/newsletter/unsubscribe` |

Statuses: 201/200 subscribe, 400 already/invalid, 404 unknown site.

## Related News / YouTube / Body

Related: slug detail `internalLinks[]` (`url`, `title`, `anchorText`, `articleId`) → `/artigo/{slug}`.  
YouTube: `videoUrls[]`. Body: Markdown and/or HTML in `content`.

## Search

Existing header search upgraded in place: debounce ~320ms → `GET /api/search?q=` → CMS `search`. `/busca` uses same. Suggestions: image, title, category.

## Already present

- HeroTunnel, homepage sections, newsletter UI, article layout, header search UI, `/busca`, section routes `/secoes/[slug]`, local RSS `/api/news`, static fallback guides in `lib/data.ts`.

## Newly added

- CMS client/mappers/services; HomePage + section endpoints; banner → hero in place.
- Canonical details at `/artigo/{slug}` (redirects from `/artigos` and `/articles`).
- Sentiment panel + **Reação dos leitores** (events seed + POST proxy); HTML+Markdown body; YouTube cards; Related News from `internalLinks`.
- Search proxy + debounce API suggestions; newsletter proxy + unsubscribe page.
