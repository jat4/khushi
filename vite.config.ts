import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  const defaultOrigin =
    'https://ais-pre-us56agetzxjysl56mwtrla-266250382238.asia-southeast1.run.app';
  const rawSiteUrl = (process.env.SITE_URL || process.env.APP_URL || '').trim().replace(/\/+$/, '');
  const resolvedSiteUrl = rawSiteUrl || defaultOrigin;
  const buildDate = new Date().toISOString().slice(0, 10);

  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'resolve-social-meta-urls',
        transformIndexHtml(html: string): string {
          const ogImageUrl = `${resolvedSiteUrl}/og-preview.jpg?v=3`;
          const socialTags: string[] = [
            `<link rel="canonical" href="${resolvedSiteUrl}/" />`,
            `<link rel="alternate" hreflang="hi-IN" href="${resolvedSiteUrl}/" />`,
            `<link rel="alternate" hreflang="x-default" href="${resolvedSiteUrl}/" />`,
            `<meta property="og:url" content="${resolvedSiteUrl}/" />`,
          ];
          if (resolvedSiteUrl.startsWith('https://')) {
            socialTags.push(`<meta property="og:image:secure_url" content="${ogImageUrl}" />`);
          }
          const socialUrlTags = socialTags.join('\n    ');

          return html
            .replaceAll('__SITE_URL__', resolvedSiteUrl)
            .replaceAll('__OG_IMAGE_URL__', ogImageUrl)
            .replace('<!-- __SOCIAL_URL_TAGS__ -->', socialUrlTags);
        },
      },
      {
        name: 'optimize-dist-seo-and-css',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) {
            return;
          }

          // Replace experimental margin-trim feature query emitted by Tailwind v4 (handles both minified & spaced CSS)
          const distAssetsDir = path.resolve(distDir, 'assets');
          if (fs.existsSync(distAssetsDir)) {
            for (const file of fs.readdirSync(distAssetsDir)) {
              if (file.endsWith('.css')) {
                const cssPath = path.resolve(distAssetsDir, file);
                const css = fs.readFileSync(cssPath, 'utf8');
                if (css.includes('margin-trim')) {
                  fs.writeFileSync(
                    cssPath,
                    css.replace(/margin-trim:\s*block/g, 'aspect-ratio:1'),
                    'utf8'
                  );
                }
              }
            }
          }

          // Sync sitemap.xml and robots.txt with the active deploy URL and build date
          for (const seoFile of ['sitemap.xml', 'robots.txt']) {
            const targetPath = path.resolve(distDir, seoFile);
            if (fs.existsSync(targetPath)) {
              let content = fs.readFileSync(targetPath, 'utf8');
              if (resolvedSiteUrl !== defaultOrigin) {
                content = content.replaceAll(defaultOrigin, resolvedSiteUrl);
              }
              if (seoFile === 'sitemap.xml') {
                content = content.replace(/<lastmod>[^<]+<\/lastmod>/g, `<lastmod>${buildDate}</lastmod>`);
              }
              fs.writeFileSync(targetPath, content, 'utf8');
            }
          }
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
