import serve from 'rollup-plugin-serve'
import { readFile } from 'node:fs/promises'

export default ['assist', 'assist-entry'].map(name => ({
  input: `src/${name}.js`,
  output: { dir: 'dist', format: 'umd', name: 'AssistEntry',
    banner: '/*! Assist | MIT | https://github.com/bishshi/assist */' },
  plugins: [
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
