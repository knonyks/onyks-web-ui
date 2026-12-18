/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import dts from 'vite-plugin-dts';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
const dirname = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

// Packages whose code is bundled into dist/ (Lit is external, so it is not here).
// Their licenses require the copyright notice in every copy, and minification removes it from the code.
const BUNDLED_PACKAGES = ['bootstrap-icons', 'prismjs', '@fontsource-variable/inter'];

const thirdPartyLicenses = (): Plugin => ({
    name: 'onyks-third-party-licenses',
    apply: (config, { command }) => command === 'build' && !!config.build?.lib,
    generateBundle()
    {
        const sections = BUNDLED_PACKAGES.map((name) =>
        {
            const dir = path.join(dirname, 'node_modules', name);
            const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
            const license = fs.readFileSync(path.join(dir, 'LICENSE'), 'utf8').trim();
            const homepage = pkg.homepage ?? `https://www.npmjs.com/package/${pkg.name}`;
            return `${pkg.name} ${pkg.version} (${pkg.license})\n${homepage}\n\n${license}`;
        });

        this.emitFile({
            type: 'asset',
            fileName: 'THIRD-PARTY-LICENSES.txt',
            source: `ONYKS WebUI includes the following third-party software.\n\n${sections.join(`\n\n${'-'.repeat(80)}\n\n`)}\n`
        });
    }
});

// The project logos shipped with the package: dist/assets/*, imported as 'onyks-web-ui/assets/logo.png'
const PACKAGE_ASSETS = ['icon.png', 'logo.png'];

const packageAssets = (): Plugin => ({
    name: 'onyks-package-assets',
    apply: (config, { command }) => command === 'build' && !!config.build?.lib,
    generateBundle()
    {
        for (const file of PACKAGE_ASSETS)
        {
            this.emitFile({
                type: 'asset',
                fileName: `assets/${file}`,
                source: fs.readFileSync(path.join(dirname, 'src', 'assets', file))
            });
        }
    }
});

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
    // Storybook serves its files from src/assets (staticDirs in .storybook/main.ts). Vite's default public/ folder
    // would be copied over them in the Storybook build, and into dist/ in the library build.
    publicDir: false,
    server: {
        host: true,
        proxy: {}
    },
    build: {
        lib: {
            entry: 'src/index.ts',
            name: 'onyks-web-ui',
            fileName: 'index',
            formats: ['es']
        },
        rollupOptions: {
            external: [/^lit/],
            output: {
                assetFileNames: 'onyks-web-ui.css'
            }
        }
    },
    plugins: [dts({
        rollupTypes: true,
        tsconfigPath: './tsconfig.json'
    }), thirdPartyLicenses(), packageAssets()],
    esbuild: {
        tsconfigRaw: {
            compilerOptions: {
                experimentalDecorators: true
            }
        }
    },
    test: {
        projects: [{
            extends: true,
            plugins: [
                // The plugin will run tests for the stories defined in your Storybook config
                // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
                storybookTest({
                    configDir: path.join(dirname, '.storybook')
                })],
            test: {
                name: 'storybook',
                browser: {
                    enabled: true,
                    headless: true,
                    provider: playwright({}),
                    instances: [{
                        browser: 'chromium'
                    }]
                }
            }
        }]
    }
});
