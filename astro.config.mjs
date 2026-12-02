import { defineConfig } from 'astro/config';

const preview = process.env.PREVIEW === '1';

export default defineConfig({
  site: 'https://anchordigitalagency.com.np',
  // Preview builds emit flat .html files with relative links so the site can be
  // opened from any static host or file share. Production uses clean URLs.
  build: {
    format: preview ? 'file' : 'directory',
    inlineStylesheets: 'always',
  },
  compressHTML: true,
});
