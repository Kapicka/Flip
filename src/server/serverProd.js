const express = require('express')
const path = require('node:path')
const initMessenger = require('./messengerServer')
const db = require('./Db')

function start(port = process.env.PORT || 8081) {
    const app = express()
    app.disable('x-powered-by')
    app.use(express.json({ limit: '4kb' }))

    app.get('/test/', (req, res) => res.json({ ok: 'OK' }))
    for (const mode of ['single', 'multi']) {
        const route = '/scores/' + mode
        app.get(route, async (req, res) => res.json(await db[mode].getGames()))
        app.get(route + '/rank/:score', async (req, res) => {
            const score = Number(req.params.score)
            if (!Number.isSafeInteger(score) || score < 0) return res.sendStatus(400)
            const games = await db[mode].getBestThreeGames()
            res.json(games.filter(game => game.score > score))
        })
        app.post(route, async (req, res) => {
            const { id, player, score } = req.body || {}
            if (!Number.isSafeInteger(score) || score < 0 ||
                typeof player?.name !== 'string' || player.name.length > 64 ||
                (mode === 'multi' && (typeof id !== 'string' || !/^[a-f0-9]{24}$/i.test(id)))) {
                return res.sendStatus(400)
            }
            const record = { name: player.name }
            for (const key of ['color', 'id']) {
                if (typeof player[key] === 'string') record[key] = player[key]
            }
            res.json({ id: await db[mode].save(score, record, id) })
        })
    }

    app.use(express.static(path.resolve(__dirname, '../../dist')))
    app.use((err, req, res, next) => {
        res.sendStatus([400, 413, 415].includes(err.status) ? err.status : 500)
    })
    const server = app.listen(port)
    server.once('listening', () => console.log('Listening on port', server.address().port))
    initMessenger(server)
    return server
}

module.exports = start
if (require.main === module) start()
