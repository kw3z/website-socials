import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

const projectRoot = resolve(fileURLToPath(new URL('.', import.meta.url)));
const sharedRoot = resolve(projectRoot, '..');

export default defineConfig({
  site: 'https://quesz.pages.dev',
  server: { host: true, port: 4321, strictPort: true },
  vite: {
    server: {
      fs: { allow: [sharedRoot] },
    },
  },
  build: { inlineStylesheets: 'auto' },
  compressHTML: true,
});
