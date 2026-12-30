import {cpSync, mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {defineConfig} from 'vite';

const here = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

/** `vite build` makes the page in dist/client; `vite build --ssr` the server in dist/server/index.js, with what the host needs to know beside it. */
export default defineConfig(({isSsrBuild}) => isSsrBuild ? {
  publicDir: false, ssr: {target: 'webworker', noExternal: true},
  build: {outDir: 'dist/server', emptyOutDir: true, target: 'es2022', rolldownOptions: {output: {format: 'es', entryFileNames: 'index.js', codeSplitting: false}}},
  plugins: [{name: 'hosting', closeBundle() {mkdirSync(here('./dist/.openai'), {recursive: true}); cpSync(here('./.openai/hosting.json'), here('./dist/.openai/hosting.json')); cpSync(here('./drizzle'), here('./dist/.openai/drizzle'), {recursive: true});}}],
} : {build: {outDir: 'dist/client', emptyOutDir: true, target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900}});
