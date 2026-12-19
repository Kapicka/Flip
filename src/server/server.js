const build = require('../build')
const start = require('./serverProd')

build(true).then(() => start())
