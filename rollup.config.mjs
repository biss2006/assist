import json from '@rollup/plugin-json'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import serve from 'rollup-plugin-serve'
import { readFile } from 'node:fs/promises'

const license = await readFile(new URL('./node_modules/i18next/LICENSE', import.meta.url), 'utf8')

export default ['assist', 'assist-entry'].map(name => ({
  input: `src/${name}.js`,
  output: { dir: 'dist', format: 'umd', name: 'AssistEntry',
    banner: '/*! Assist | MIT | https://github.com/bishshi/assist */\n/*! ' + license + ' */' },
  plugins: [
    nodeResolve({ browser:true }),
    json({ namedExports:false, indent:'  ' }),
    {
      name: 'inline-css',
      async load(id) {
        if (id.endsWith('.css')) return 'export default ' + JSON.stringify(await readFile(id, 'utf8'))
      }
    },
    name === 'assist-entry' && process.env.ENV === 'development' &&
      serve({ host: '127.0.0.1', port: 3000, contentBase: ['./'] })
  ]
}))
