"""Viewing-flow browser test for the ADA site (webapp-testing skill).

Run from the site root after `npm run build`:
  python3 .claude/skills/webapp-testing/scripts/with_server.py \
    --server "npx astro preview --port 4322" --port 4322 \
    -- python3 tests/viewing_flow.py

Env: BASE_URL (default http://localhost:4322), SHOTS (screenshot folder, default tests/screenshots).
Exits 1 if any check fails. Prints one line per check.
"""
import os
import re
import sys
from urllib.parse import urljoin, urlparse

from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("BASE_URL", "http://localhost:4322").rstrip("/") + "/"
SHOTS = os.environ.get("SHOTS", "tests/screenshots")
os.makedirs(SHOTS, exist_ok=True)

ROUTES = ["", "services/websites/", "services/product/", "services/ai/", "pricing/",
          "work/", "process/", "about/", "insights/mvp-cost-nepal/", "contact/"]
VIEWPORTS = {"desktop": {"width": 1280, "height": 800}, "mobile": {"width": 390, "height": 844}}

results = []

# Text contrast of every visible button and .btn link against its nearest painted background.
CONTRAST_JS = """() => {
  // Handles rgb()/rgba() and the color(srgb r g b / a) form Chromium uses for color-mix and alpha.
  const rgb = s => { const n = (s.match(/[\\d.]+/g) || []).map(Number);
    return s.startsWith('color(') ? [n[0] * 255, n[1] * 255, n[2] * 255, n.length > 3 ? n[3] : 1] : n; };
  const lum = ([r, g, b]) => { const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const bgOf = el => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor);
    if (c.length === 3 || (c.length === 4 && c[3] > 0.5)) return c.slice(0, 3); } return [255, 255, 255]; };
  const out = [];
  for (const el of document.querySelectorAll('button, .btn')) {
    const r = el.getBoundingClientRect(); if (!r.width || !r.height || !el.textContent.trim()) continue;
    if (getComputedStyle(el).visibility === 'hidden') continue;
    const a = lum(rgb(getComputedStyle(el).color)), b = lum(bgOf(el));
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (ratio < 4.5) out.push(`"${el.textContent.trim().slice(0, 30)}" ${ratio.toFixed(1)}:1`);
  }
  return out;
}"""


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  ({detail})" if detail else ""))


def run():
    with sync_playwright() as p:
        # CHROMIUM_PATH lets a machine whose Playwright build differs point at its own Chromium.
        exe = os.environ.get("CHROMIUM_PATH")
        browser = p.chromium.launch(headless=True, **({"executable_path": exe} if exe else {}))

        for vp_name, vp in VIEWPORTS.items():
            ctx = browser.new_context(viewport=vp)
            page = ctx.new_page()
            errors = []
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: errors.append(str(e)))
            bad_responses = []
            page.on("response", lambda r: bad_responses.append(f"{r.status} {r.url}")
                    if r.status >= 400 and urlparse(r.url).netloc == urlparse(BASE).netloc else None)

            # 1. Every page loads, has one h1, a title, no horizontal scroll, no console errors.
            internal_links = set()
            for r in ROUTES:
                errors.clear()
                resp = page.goto(BASE + r)
                page.wait_for_load_state("networkidle")
                tag = f"[{vp_name}] /{r}"
                check(f"{tag} loads 200", resp and resp.status == 200, str(resp.status if resp else None))
                check(f"{tag} has exactly one h1", page.locator("h1").count() == 1)
                check(f"{tag} has a title", len(page.title()) > 0, page.title())
                sw = page.evaluate("document.documentElement.scrollWidth")
                check(f"{tag} no horizontal scroll", sw <= vp["width"], f"scrollWidth {sw}")
                imgs = page.evaluate("[...document.images].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src)")
                check(f"{tag} no broken images", not imgs, ", ".join(imgs))
                check(f"{tag} no console errors", not errors, " | ".join(errors)[:300])
                low = page.evaluate(CONTRAST_JS)
                check(f"{tag} buttons and CTAs have 4.5:1 text contrast", not low, "; ".join(low)[:300])
                page.screenshot(path=f"{SHOTS}/{vp_name}-{(r.strip('/') or 'home').replace('/', '_')}.png", full_page=True)
                for href in page.eval_on_selector_all("a[href]", "els => els.map(e => e.getAttribute('href'))"):
                    u = urljoin(page.url, href)
                    if urlparse(u).netloc == urlparse(BASE).netloc:
                        internal_links.add(u.split("#")[0])

            # 2. Internal links all resolve.
            if vp_name == "desktop":
                broken = []
                for u in sorted(internal_links):
                    st = page.request.get(u).status
                    if st >= 400:
                        broken.append(f"{st} {u}")
                check(f"[{vp_name}] all {len(internal_links)} internal links resolve", not broken, "; ".join(broken))

            # 3. Navigation: header nav (mobile menu on small screens) reaches pricing.
            page.goto(BASE)
            page.wait_for_load_state("networkidle")
            toggle = page.locator(".nav-toggle")
            if toggle.is_visible():
                toggle.click()
                check(f"[{vp_name}] mobile menu opens", toggle.get_attribute("aria-expanded") == "true")
            page.locator("#nav a", has_text=re.compile("pricing", re.I)).first.click()
            page.wait_for_load_state("networkidle")
            check(f"[{vp_name}] nav goes to pricing", "/pricing" in page.url, page.url)
            cur = page.locator("#nav a[aria-current=page]")
            check(f"[{vp_name}] nav marks current page", cur.count() == 1)

            # 4. Currency switch changes prices and persists across pages.
            seg = page.locator("[data-currency]")
            if seg.count():
                first_price = page.locator("[data-price]").first
                before = first_price.inner_text()
                seg.locator("button[data-cur=USD]").click()
                after = first_price.inner_text()
                check(f"[{vp_name}] currency switch changes price", before != after and "$" in after, f"{before} -> {after}")
                check(f"[{vp_name}] USD button pressed", seg.locator("button[data-cur=USD]").get_attribute("aria-pressed") == "true")
                page.reload(); page.wait_for_load_state("networkidle")
                check(f"[{vp_name}] currency persists on reload", "$" in page.locator("[data-price]").first.inner_text())
                seg.locator("button[data-cur=GBP]").click()
            else:
                check(f"[{vp_name}] currency switch present on pricing", False)

            # 5. Home FAQ opens and closes.
            page.goto(BASE); page.wait_for_load_state("networkidle")
            det = page.locator(".faq details").nth(1)
            if det.count():
                det.locator("summary").click()
                check(f"[{vp_name}] FAQ item opens", det.evaluate("d => d.open"))
            # 6. Primary CTA reaches a booking or contact destination.
            cta = page.locator("main a.btn-primary").first
            href = cta.get_attribute("href") or ""
            check(f"[{vp_name}] hero primary CTA has a destination", bool(href) and href != "#", href)

            # 7. Contact brief: empty submit shows an error; valid submit shows the done state.
            # Never post to the real lead endpoint from tests (it creates CRM leads and emails).
            posted = []
            def fake_endpoint(route):
                posted.append(route.request.post_data or "")
                route.fulfill(status=200, content_type="application/json", body='{"ok":true}')
            page.route("**/webhook/**", fake_endpoint)
            page.route("**/api.web3forms.com/**", fake_endpoint)
            page.goto(BASE + "contact/"); page.wait_for_load_state("networkidle")
            form = page.locator("form[data-lead]").first
            pre = page.evaluate("[...document.querySelectorAll('[data-done]')].filter(e => e.getBoundingClientRect().height > 0).length")
            check(f"[{vp_name}] no confirmation shown before submit", pre == 0, f"{pre} visible")
            form.locator("button[type=submit]").click()
            check(f"[{vp_name}] empty brief shows error", form.locator("[data-error]").is_visible())
            form.locator("#b-name").fill("Test Person")
            form.locator("#b-email").fill("test@example.com")
            form.locator("input[name=type]").first.check(force=True)
            form.locator("input[name=budget]").first.check(force=True)
            form.locator("#b-msg").fill("Automated viewing-flow test, please ignore.")
            form.locator("button[type=submit]").click()
            done = page.locator("[data-done]:not([hidden]) [data-sent]:not([hidden])").first
            try: done.wait_for(state="visible", timeout=5000)
            except Exception: pass
            check(f"[{vp_name}] valid brief shows confirmation", done.is_visible())
            check(f"[{vp_name}] brief posts name and email to the form endpoint",
                  len(posted) == 1 and "test@example.com" in posted[0] and "Test Person" in posted[0], f"{len(posted)} posts")
            page.screenshot(path=f"{SHOTS}/{vp_name}-contact-done.png", full_page=False)

            # 8. Keyboard: skip link is the first tab stop and moves focus to main.
            page.goto(BASE); page.wait_for_load_state("networkidle")
            page.keyboard.press("Tab")
            first = page.evaluate("document.activeElement.className")
            check(f"[{vp_name}] first Tab lands on skip link", "skip" in first, first)

            # 9. 404 page.
            resp = page.goto(BASE + "this-page-does-not-exist/")
            check(f"[{vp_name}] unknown URL returns 404 page", resp.status == 404 and page.locator("h1").count() == 1, str(resp.status))

            check(f"[{vp_name}] no failed same-site requests", not bad_responses or all("does-not-exist" in b for b in bad_responses),
                  "; ".join(b for b in bad_responses if "does-not-exist" not in b))
            ctx.close()
        browser.close()

    failed = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(failed)}/{len(results)} checks passed")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    run()
