import { minify } from 'terser'
import { minify as minifyCSS } from 'csso'
import json from '@rollup/plugin-json'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import serve from 'rollup-plugin-serve'
import { readFile } from 'node:fs/promises'

const license = await readFile(new URL('./node_modules/i18next/LICENSE', import.meta.url), 'utf8')

export default ['assist', 'assist-entry'].map(name => ({
  input: `src/${name}.js`,
  output: { dir: 'dist', format: 'umd', name: 'AssistEntry',
    banner: '/*! Assist | MIT | https://github.com/biss2006/assist */\n/*! ' + license + ' */' },
  plugins: [
    nodeResolve({ browser:true }),
    json({ namedExports:false, indent:'  ' }),
    {
      name: 'inline-css',
      async load(id) {
        if (!id.endsWith('.css')) return
        const css = await readFile(id, 'utf8')
        const inline = process.env.ENV === 'development' ? css : minifyCSS(css, { restructure:false }).css
        return 'export default ' + JSON.stringify(inline)
      }
    },
    process.env.ENV !== 'development' && {
      name: 'minified-copy',
      async generateBundle(_, bundle) {
        for (const chunk of Object.values(bundle)) {
          if (chunk.type !== 'chunk') continue
          const { code } = await minify(chunk.code, {
            compress: { passes: 2 },
            format: { comments: /^!/ }
          })
          this.emitFile({ type: 'asset', fileName: chunk.fileName.replace(/\.js$/, '.min.js'), source: code })
        }
      }
    },
    name === 'assist-entry' && process.env.ENV === 'development' &&
      serve({ host: '127.0.0.1', port: 3000, contentBase: ['./'] })
  ]
}))
