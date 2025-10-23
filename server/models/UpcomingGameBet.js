const mongoose = require('mongoose')

let upcomingGameBetSchema = new mongoose.Schema({
    userId: {type: mongoose.SchemaTypes.String, required: true},
    upcomingGameId: {type: mongoose.SchemaTypes.ObjectId, required: true},
    selection: {type: mongoose.SchemaTypes.String, required: true},
    stake: {type: mongoose.SchemaTypes.Number, required: true},
    odds: {type: mongoose.SchemaTypes.Number, required: true},
  });

const UpcomingGameBet = mongoose.model('UpcomingGameBet', upcomingGameBetSchema)

module.exports = UpcomingGameBet
