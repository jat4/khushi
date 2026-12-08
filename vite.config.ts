import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  const rawSiteUrl = (process.env.SITE_URL || process.env.APP_URL || '').trim().replace(/\/+$/, '');

  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'resolve-social-meta-urls',
        transformIndexHtml(html: string): string {
          const ogImageUrl = rawSiteUrl ? `${rawSiteUrl}/og-preview.jpg?v=2` : './og-preview.jpg?v=2';
          const socialUrlTags = rawSiteUrl
            ? `<link rel="canonical" href="${rawSiteUrl}/" />\n    <meta property="og:url" content="${rawSiteUrl}/" />`
            : '';

          return html
            .replaceAll('__OG_IMAGE_URL__', ogImageUrl)
            .replace('<!-- __SOCIAL_URL_TAGS__ -->', socialUrlTags);
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
