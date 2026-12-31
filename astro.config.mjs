import { defineConfig } from 'astro/config';
import localContentEditor from './scripts/local-content-editor.mjs';

export default defineConfig({
  site: 'https://suryaajith21.github.io',
  output: 'static',
  trailingSlash: 'always',
  redirects: {
    '/projects/real-time-lip-reading/': '/research/real-time-lip-reading/',
  },
  integrations: [localContentEditor()],
  devToolbar: { enabled: false },
});
