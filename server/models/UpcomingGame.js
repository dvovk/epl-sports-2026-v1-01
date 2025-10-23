const mongoose = require('mongoose')
const Team = require('./Team')

const upcomingGameSchema = new mongoose.Schema({
  homeTeam: { type: mongoose.SchemaTypes.String, required: true },
  awayTeam: { type: mongoose.SchemaTypes.String, required: true },
  date: { type: mongoose.SchemaTypes.Date, required: true },
  venue: { type: mongoose.SchemaTypes.String, required: true },
  group: { type: mongoose.SchemaTypes.String, required: true },
  status: { type: mongoose.SchemaTypes.String, required: true },
  bettingLines: {
    homeWin: { type: mongoose.SchemaTypes.Number, required: true },
    draw: { type: mongoose.SchemaTypes.Number, required: true },
    awayWin: { type: mongoose.SchemaTypes.Number, required: true },
    over25: { type: mongoose.SchemaTypes.Number, required: true },
    under25: { type: mongoose.SchemaTypes.Number, required: true },
    btts: { type: mongoose.SchemaTypes.Number, required: true },
    noBtts: { type: mongoose.SchemaTypes.Number, required: true }
  },
  homeTeamStats: {
    fifaRank: { type: mongoose.SchemaTypes.Number, required: true },
    form: { type: mongoose.SchemaTypes.String, required: true },
    goalsScored: { type: mongoose.SchemaTypes.Number, required: true },
    goalsConceded: { type: mongoose.SchemaTypes.Number, required: true }
  },
  awayTeamStats: {
    fifaRank: { type: mongoose.SchemaTypes.Number, required: true },
    form: { type: mongoose.SchemaTypes.String, required: true },
    goalsScored: { type: mongoose.SchemaTypes.Number, required: true },
    goalsConceded: { type: mongoose.SchemaTypes.Number, required: true }
  }
})

const UpcomingGame = mongoose.model('UpcomingGame', upcomingGameSchema)

module.exports = UpcomingGame
module.exports.seedUpcomingGames = async () => {
  const existing = await UpcomingGame.countDocuments()
  if (existing > 0) {
    return
  }

  const fixtures = [
    {
      home: 'Argentina',
      away: 'Brazil',
      venue: 'Lusail Iconic Stadium',
      group: 'Knockout',
      status: 'scheduled',
      bettingLines: {
        homeWin: 2.1,
        draw: 3.1,
        awayWin: 3.3,
        over25: 2.0,
        under25: 1.9,
        btts: 1.85,
        noBtts: 1.95
      },
      homeStats: {
        fifaRank: 1,
        form: 'WWWWW',
        goalsScored: 12,
        goalsConceded: 2
      },
      awayStats: {
        fifaRank: 3,
        form: 'WWLWD',
        goalsScored: 10,
        goalsConceded: 4
      }
    },
    {
      home: 'France',
      away: 'Germany',
      venue: 'Allianz Arena',
      group: 'Knockout',
      status: 'scheduled',
      bettingLines: {
        homeWin: 2.4,
        draw: 3.2,
        awayWin: 2.9,
        over25: 2.1,
        under25: 1.8,
        btts: 1.9,
        noBtts: 1.92
      },
      homeStats: {
        fifaRank: 2,
        form: 'WWWLD',
        goalsScored: 11,
        goalsConceded: 3
      },
      awayStats: {
        fifaRank: 12,
        form: 'WLWWD',
        goalsScored: 9,
        goalsConceded: 5
      }
    }
  ]

  const teamNames = fixtures.flatMap(match => [match.home, match.away])
  const teams = await Team.find({ name: { $in: teamNames } }).lean().exec()
  const teamMap = new Map(teams.map(team => [team.name, team]))

  const now = Date.now()
  const payload = fixtures.map((match, idx) => {
    const homeTeam = teamMap.get(match.home)
    const awayTeam = teamMap.get(match.away)

    if (!homeTeam || !awayTeam) {
      throw new Error(`Missing teams for upcoming game ${match.home} vs ${match.away}`)
    }

    return {
      homeTeam: homeTeam.name,
      awayTeam: awayTeam.name,
      date: new Date(now + (idx + 1) * 24 * 60 * 60 * 1000),
      venue: match.venue,
      group: match.group,
      status: match.status,
      bettingLines: match.bettingLines,
      homeTeamStats: match.homeStats,
      awayTeamStats: match.awayStats
    }
  })

  await UpcomingGame.insertMany(payload)
}
