const { MongoClient, ObjectId } = require('mongodb')
const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/scores')
const db = client.db('scores')

function scores(mode) {
    const games = db.collection(mode)
    return {
        getGames: () => games.find({}).toArray(),
        getBestThreeGames: () => games.find({}).sort({ score: -1 }).limit(3).toArray(),
        async save(score, player, id) {
            if (mode === 'single') {
                const result = await games.insertOne({ score, players: [player] })
                return result.insertedId
            }
            const _id = new ObjectId(id)
            await games.updateOne({ _id }, {
                $setOnInsert: { score },
                $push: { players: { $each: [player], $slice: 2 } }
            }, { upsert: true })
            return _id
        }
    }
}

module.exports = {
    single: scores('single'),
    multi: scores('multi'),
    getId: () => new ObjectId().toHexString()
}
