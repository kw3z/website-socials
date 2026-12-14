import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://quesz.pages.dev',
  server: { host: true, port: 4321, strictPort: true },
  build: { inlineStylesheets: 'auto' },
  compressHTML: true,
});
