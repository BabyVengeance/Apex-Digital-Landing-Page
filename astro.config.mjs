import { defineConfig } from 'astro/config';

// Static output only: dist/ deploys to Cloudflare Pages (build: npm run build, output: dist) or cPanel public_html.
export default defineConfig({
  site: 'https://apexdigitalsa.com',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'never',
  },
  compressHTML: true,
  devToolbar: { enabled: false },
});
