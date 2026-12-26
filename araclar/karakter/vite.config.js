// Karakter tanıtım sayfasını ayrı derler: npx vite build -c araclar/karakter/vite.config.js
import { fileURLToPath } from 'node:url';

export default { root: fileURLToPath(new URL('.', import.meta.url)), base: './', publicDir: false, build: { assetsInlineLimit: 40000, chunkSizeWarningLimit: 800 } };
