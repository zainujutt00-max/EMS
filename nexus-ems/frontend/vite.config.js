import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Professional setup:
// - `frontend/` is the frontend *project* (commands run here)
// - The current UI source lives in the repo root, so we point Vite's root to `../`
//   (this avoids changing UI/behavior while we keep the repo structure clean to run)
export default defineConfig(({ mode }) => {
  const repoRoot = resolve(__dirname, '..');
  const env = loadEnv(mode, repoRoot, '');

  return {
    root: repoRoot,
    envDir: repoRoot,
    plugins: [react()],
    server: {
      port: 3000,
      host: true,
      proxy: {
        '/api': {
          target: env.VITE_API_BASE_URL || 'http://localhost:5000',
          changeOrigin: true,
        },
      },
    },
    resolve: {
      symlink: false,
      alias: {
        '@': repoRoot,
      },
    },
    optimizeDeps: {
      // Some dependencies can confuse the optimizer when using a non-standard Vite root.
      // Exclude them to avoid missing optimized chunk errors.
      exclude: ['lucide-react', 'framer-motion'],
    },
    define: {
      // Keep compatibility with existing code that reads process.env.*
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
  };
});

