import { copyFile } from 'node:fs/promises';
import { join, sep } from 'node:path';
import { transformAsync } from '@babel/core';
import presetEnv from '@babel/preset-env';
import commonjs from '@rollup/plugin-commonjs';
import image from '@rollup/plugin-image';
import json from '@rollup/plugin-json';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import polyfillCoreJs from 'babel-plugin-polyfill-corejs3';
import coreJs from 'core-js/package.json' with { type: 'json' };
import serve from 'rollup-plugin-serve';
import { compile } from 'sass';

const banner = `/**
* github: https://github.com/muzihuaner/assist
**/`;

const sourceDir = join(import.meta.dirname, 'src') + sep;
const sourcePlugin = {
    name: 'assist-source',
    async transform(code, id) {
        if (!id.startsWith(sourceDir)) return null;
        if (id.endsWith('.scss')) {
            const { css } = compile(id);
            return { code: `export default ${JSON.stringify(css)};`, map: null };
        }
        if (!id.endsWith('.js')) return null;

        // Babel 8 handles syntax and usage-based polyfills separately.
        const result = await transformAsync(code, {
            filename: id,
            targets: ['> 1%', 'last 2 versions', 'ie 9-11'],
            presets: [[presetEnv, { modules: false }]],
            plugins: [[polyfillCoreJs, { method: 'usage-global', version: coreJs.version }]],
            sourceMaps: true
        });
        return { code: result.code, map: result.map };
    },
    async writeBundle() {
        await copyFile('src/assets/allaw.cur', 'example/allaw.cur');
    }
};

export default ['assist', 'assist-entry'].map(name => ({
    input: `src/${name}.js`,
    output: { banner, dir: 'dist', format: 'umd', name: 'AssistEntry' },
    plugins: [
        sourcePlugin,
        json(),
        image(),
        nodeResolve({ browser: true }),
        commonjs(),
        name === 'assist-entry' && process.env.ENV === 'development' &&
            serve({ port: 3000, contentBase: ['./'] })
    ]
}));
