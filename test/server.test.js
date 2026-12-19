const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const { once } = require('node:events')
const { io } = require('socket.io-client')
const start = require('../src/server/serverProd')
const db = require('../src/server/Db')

let server, url
before(async () => {
    server = start(0)
    await once(server, 'listening')
    url = 'http://127.0.0.1:' + server.address().port
})
after(() => server.close())

function post(mode, body) {
    return fetch(url + '/scores/' + mode, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    })
}

test('invalid scores and IDs are rejected before database access', async t => {
    const save = t.mock.method(db.multi, 'save', async () => 'saved')
    const game = { score: 3, player: { name: 'ABC' }, id: db.getId() }
    for (const invalid of [{ id: 'bad' }, { id: { $ne: null } }, { score: -1 },
        { score: '3' }, { player: { name: {} } }]) {
        assert.equal((await post('multi', { ...game, ...invalid })).status, 400)
    }
    assert.equal(save.mock.callCount(), 0)
    assert.deepEqual(await (await post('multi', game)).json(), { id: 'saved' })
    assert.deepEqual(save.mock.calls[0].arguments, [3, game.player, game.id])
})

test('database failures do not expose details or stop the server', async t => {
    t.mock.method(db.single, 'save', async () => { throw new Error('private') })
    const response = await post('single', { player: { name: 'ABC' }, score: 1 })
    assert.equal(response.status, 500)
    assert.doesNotMatch(await response.text(), /private/)
    assert.equal((await fetch(url + '/test')).status, 200)
})

test('multiplayer assigns socket identities and joins each player once', { timeout: 5000 }, async t => {
    const sockets = [1, 2].map(() => io(url + '/multiplayer', { transports: ['websocket'] }))
    t.after(() => sockets.forEach(socket => socket.disconnect()))
    const rooms = await Promise.all(sockets.map(async socket => {
        await once(socket, 'handshake')
        socket.emit('playerInfo', { id: 'forged', color: 'rgb(0,0,0)' })
        socket.emit('playerInfo', { id: 'duplicate', color: 'rgb(0,0,0)' })
        return (await once(socket, 'startgame'))[0]
    }))
    assert.deepEqual(rooms[0], rooms[1])
    assert.match(rooms[0].id, /^[a-f0-9]{24}$/)
    assert.deepEqual(rooms[0].players.map(p => p.id).sort(), sockets.map(s => s.id).sort())
})
