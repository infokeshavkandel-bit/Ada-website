# Anchor Digital Agency website

Static marketing site built with Astro 5. No client-side framework; one small inline script.

## Run it

```bash
npm install
npm run dev            # http://localhost:4321
npm run build          # production build in dist/ (clean URLs)
npm run build:preview  # flat .html build with relative links in dist-preview/
```

## Edit content

- `src/data/site.ts`: email, phone, WhatsApp, LinkedIn, Clutch, booking link, form endpoint, prices (GBP/USD/AUD), team, founding-client slots, measured metrics.
- `src/data/faq.ts`: homepage FAQ (also output as FAQ schema).
- Pages live in `src/pages/`. Styles are in `src/styles/global.css` (colour and type tokens at the top).

## Before going live

1. Booking is set (Cal.com 15-min intro call). For the forms, get a free access key at https://web3forms.com and paste it as `formAccessKey` in `src/data/site.ts`. Without it, the forms show the visitor a copyable brief to email. Later, set `formEndpoint` to an n8n webhook to log leads in HubSpot and ClickUp.
2. Add `linkedin`, `clutch`, `phone`, `whatsapp` once they exist. Empty values are hidden.
3. Replace team initials with real photos and add LinkedIn links.
4. Deploy `dist/` to Vercel or Cloudflare Pages and point anchordigitalagency.com.np at it. Add 301 redirects from the old WordPress URLs (`/get-in-touch/` to `/contact/`).
5. Re-run Lighthouse after any change and update `selfMetrics` in `src/data/site.ts`.

## Measured (local, 2026-11-04)

Lighthouse 12.8 mobile: Performance 100, Accessibility 100, Best Practices 100, SEO 100. LCP 0.8 s, TBT 20–40 ms, CLS 0.005.

## Design review and browser tests

Rules for agents are in `CLAUDE.md`. Impeccable (design review) and webapp-testing (browser tests) are installed in `.claude/skills/`. The viewing-flow test is `tests/viewing_flow.py`.
