import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.wortgetreu.com',
  trailingSlash: 'never',
  // Voreinstellung „jsx“ streicht Leerzeichen zwischen Wörtern in getrennten Tags
  compressHTML: true,
  build: {
    inlineStylesheets: 'auto',
  },
});
