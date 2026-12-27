import Hexo from 'hexo'
import { build } from 'astro'

const hexo = new Hexo(process.cwd(), {silent:true})
hexo.env.init = true
await hexo.init()
await hexo.call('generate', {force:true})
await hexo.exit()
await build({logLevel:'error'})
