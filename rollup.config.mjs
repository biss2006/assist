import { createInstance } from 'i18next'
import { minify } from 'terser'
import { minify as minifyCSS } from 'csso'
import json from '@rollup/plugin-json'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import serve from 'rollup-plugin-serve'
import { readFile } from 'node:fs/promises'

const license = await readFile(new URL('./node_modules/i18next/LICENSE', import.meta.url), 'utf8')

const banner = '/*! Assist | MIT | https://github.com/biss2006/assist */\n/*! ' + license + ' */'

export default ['assist', 'assist-entry'].map(name => ({
  input: `src/${name}.js`,
  output: [
    { dir: 'dist', format: 'umd', name: 'AssistEntry', banner },
    ...(name === 'assist' ? [{ file: 'dist/assist.mjs', format: 'es', banner }] : [])
  ],
  plugins: [
    nodeResolve({ browser:true }),
    {
      name: 'compile-static-translations',
      transform(source, id) {
        const locale = id.replaceAll('\\','/').match(/\/src\/locales\/([^/]+)\.json$/)?.[1]
        if (!locale) return
        const translation = JSON.parse(source)
        const i18n = createInstance()
        i18n.init({ lng:locale, resources:{[locale]:{translation}}, fallbackLng:false, initAsync:false })
        const messages = Object.fromEntries(Object.keys(translation).map(key => [key,i18n.t(key)]))
        return JSON.stringify(messages)
      }
    },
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
      async generateBundle({ format }, bundle) {
        if (format !== 'umd') return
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
