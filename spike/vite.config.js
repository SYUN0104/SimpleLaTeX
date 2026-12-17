// Dev server for the throwaway L0 page alone (deleted with it in L2). In the SimpleLaTeX folder:
//   npx vite --config spike/vite.config.js   → http://localhost:5174/spike/
// A different origin from the notes (http://localhost:5173), so uninstalling the test app with "also delete app data"
// cannot touch them. Only the spike/ files are served here (no main app at /, which would write its own keys), and it
// runs next to `npm run dev`: Vite refuses a second dev server only for the same root, config file and mode, and keeps
// its lock in the cache folder, which is a separate one here.
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: '/spike/',
  cacheDir: fileURLToPath(new URL('../node_modules/.vite-spike', import.meta.url)),
  server: { port: 5174, strictPort: true },
});
