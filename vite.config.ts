import {defineConfig} from 'vite';
export default defineConfig({build:{rollupOptions:{input:{legacy:'legacy.html',home:'index.html',studio:'studio-v2.html',dashboard:'dashboard.html',showcase:'showcase.html'}}}});
