// Turns the `vite build --mode single` output into ONE html file that opens from disk:
// the JS and CSS are inlined, and every image in public/images becomes a data URL in window.__ASSETS__.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join, extname, relative } from 'node:path'

const OUT = 'dist-single'
const TARGET = join(OUT, 'graphic-memory-atlas.html')
const types = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' }

let html = readFileSync(join(OUT, 'index.html'), 'utf8')

// inline the stylesheet
html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/, (_, file) => `<style>\n${readFileSync(join(OUT, file), 'utf8')}\n</style>`)

// collect the images
const assets = {}
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p)
    else if (types[extname(name).toLowerCase()]) {
      const url = '/' + relative('public', p).split('\\').join('/')
      assets[url] = `data:${types[extname(name).toLowerCase()]};base64,${readFileSync(p).toString('base64')}`
    }
  }
}
walk(join('public', 'images'))
const assetScript = `<script>window.__ASSETS__=${JSON.stringify(assets)}</script>`

// inline the app script, after the image map
html = html.replace(/<script type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>/, (_, file) => {
  const js = readFileSync(join(OUT, file), 'utf8').replace(/<\/script/gi, '<\\/script')
  return `${assetScript}\n<script type="module">\n${js}\n</script>`
})

if (/src="\.\/assets|href="\.\/assets/.test(html)) throw new Error('an asset was not inlined')
writeFileSync(TARGET, html)
console.log(`${TARGET}: ${Object.keys(assets).length} images, ${(Buffer.byteLength(html) / 1048576).toFixed(1)} MB`)
