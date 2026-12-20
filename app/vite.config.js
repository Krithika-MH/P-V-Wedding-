import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Safely reads optional gitignored personal meta for index.html Open Graph tags.
 * If config.local.js is absent (e.g., on the public GitHub clone), falls back to
 * generic template metadata with zero personal names.
 */
function readLocalHtmlMeta() {
  const defaults = {
    title: 'Royal South Indian Wedding — Celebration & Memories',
    description:
      'An interactive, multilingual South Indian wedding invitation, live map RSVP, photo album, wishes board, and digital thamboolam.',
    ogTitle: 'A Royal South Indian Wedding Celebration',
  };
  try {
    const localPath = path.resolve(process.cwd(), 'src/config.local.js');
    if (!fs.existsSync(localPath)) return defaults;
    const raw = fs.readFileSync(localPath, 'utf8');
    const bride = raw.match(/brideName:\s*['"]([^'"]+)['"]/)?.[1];
    const groom = raw.match(/groomName:\s*['"]([^'"]+)['"]/)?.[1];
    if (bride && groom) {
      return {
        title: `${bride} weds ${groom} — Wedding Celebration`,
        description: `Celebrate the wedding of ${bride} & ${groom}. RSVP by date, share photos, leave wishes, and receive your digital Thamboolam.`,
        ogTitle: `${bride} weds ${groom}`,
      };
    }
  } catch {
    // ignore and use defaults
  }
  return defaults;
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'inject-wedding-meta',
      transformIndexHtml(html) {
        const meta = readLocalHtmlMeta();
        return html
          .replace(/__APP_TITLE__/g, meta.title)
          .replace(/__APP_DESC__/g, meta.description)
          .replace(/__APP_OG_TITLE__/g, meta.ogTitle);
      },
    },
  ],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'framer-motion'],
          gsap: ['gsap', 'lenis'],
          map: ['leaflet'],
          exports: ['jspdf', 'jszip'],
        },
      },
    },
  },
});
