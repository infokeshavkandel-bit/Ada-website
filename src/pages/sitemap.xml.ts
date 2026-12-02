const pages = ['', 'services/websites', 'services/product', 'services/ai', 'work', 'pricing', 'process', 'about', 'contact', 'insights/mvp-cost-nepal'];
export function GET() {
  const base = 'https://anchordigitalagency.com.np/';
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${base}${p ? p + '/' : ''}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
