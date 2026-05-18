import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    base: './',
    plugins: [react(), tailwindcss()],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâ€”file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {
        ignored: ['**/sessions.json', '**/timer.db*', '**/dist-desktop/**']
      },
    },
    build: {
      chunkSizeWarningLimit: 1500, // Increase warning limit for high-fidelity 3D assets
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('three')) {
                return 'vendor-three'; // Isolate heavy 3D library
              }
              if (id.includes('react') || id.includes('react-dom') || id.includes('scheduler')) {
                return 'vendor-react'; // Isolate React runtime
              }
              if (id.includes('lucide-react')) {
                return 'vendor-icons'; // Isolate SVG icon package
              }
              if (id.includes('motion')) {
                return 'vendor-motion'; // Isolate animations framework
              }
              return 'vendor-others'; // General dependencies
            }
          }
        }
      }
    }
  };
});
