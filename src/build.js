const esbuild = require('esbuild')
const fs = require('node:fs')
const path = require('node:path')

async function build(watch = false) {
    const dist = path.resolve(__dirname, '../dist')
    const options = {
        entryPoints: [path.join(__dirname, 'client/game.js')],
        outfile: path.join(dist, 'game.js'),
        alias: { phaser: 'phaser/dist/phaser.js' },
        bundle: true,
        loader: { '.png': 'file', '.xml': 'file', '.wav': 'file' },
        minify: !watch
    }
    fs.mkdirSync(dist, { recursive: true })
    for (const file of ['index.html', 'assets/Pixel.ttf', 'assets/favicon.ico', 'assets/dude.png']) {
        fs.mkdirSync(path.dirname(path.join(dist, file)), { recursive: true })
        fs.copyFileSync(path.join(__dirname, 'client', file), path.join(dist, file))
    }
    if (!watch) return esbuild.build(options)
    const context = await esbuild.context(options)
    await context.rebuild()
    await context.watch()
}

module.exports = build
if (require.main === module) build()
