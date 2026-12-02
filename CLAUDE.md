# ADA website: rules for Claude and other agents

Full rules: agency-os/playbooks/06-quality-checklist.md, section "Design and test tools". Short version:

## Which skill, when
1. **Impeccable is the first and default design reviewer** (`.claude/skills/impeccable`). Any change to a page, component or style gets an Impeccable review before a person reviews it:
   - `/impeccable critique <page or component>` for a scored UX review, `/impeccable audit <target>` for accessibility, performance and responsive checks.
   - The design hook in `.claude/settings.json` runs the detector after every edit to a UI file and again when the session ends. Leave it on.
   - Before asking for review, scan the built site at both sizes and attach the results:
     `npm run build && npx astro preview --port 4322` then
     `.claude/skills/impeccable/scripts/impeccable detect --json http://localhost:4322/<route>` with `--viewport 1280x800` and `--viewport 390x844`.
   - Never use `/impeccable live` or `generate` on this project unless Keshav asks: live mode can run an agent with permission checks off. If it is ever used, start it with `IMPECCABLE_LIVE_COPY_AGENT=chat`.
2. **webapp-testing tests the viewing flow in a real browser** (`.claude/skills/webapp-testing`). After every change, and before any deploy:
   `python3 .claude/skills/webapp-testing/scripts/with_server.py --server "npx astro preview --port 4322" --port 4322 -- python3 tests/viewing_flow.py`
   It must end with every check passing. Add a check to `tests/viewing_flow.py` whenever a new page, form or interaction is added. Needs `pip install playwright`; if its browser build is missing, set `CHROMIUM_PATH` to an installed Chromium.
3. **frontend-design only for new screens.** Use the `frontend-design` skill only when building a page or screen that does not exist yet. Do not use it to restyle existing pages; refine those with Impeccable commands (`polish`, `layout`, `typeset`, `clarify` and so on) so the current look is kept.

## Order of work
New screen: frontend-design builds it, then Impeccable critique and audit, then fix, then webapp-testing, then Keshav reviews.
Change to an existing screen: Impeccable command, then detector scan, then webapp-testing, then Keshav reviews.

## Content
All editable content is in `src/data/site.ts`. Do not invent client results, testimonials or numbers.
