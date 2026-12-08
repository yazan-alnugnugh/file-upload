import { createRequire } from 'node:module';
import { defineConfig } from 'vitest/config';

const require = createRequire(import.meta.url);
const legacy = require('vue/package.json').version.startsWith('2.');
const { default: vue } = await (legacy ? import('@vitejs/plugin-vue2') : import('@vitejs/plugin-vue'));

export default defineConfig({
    plugins: [vue()],
    test: {
        environment: 'jsdom',
        include: ['tests/component.spec.mjs'],
    },
});
