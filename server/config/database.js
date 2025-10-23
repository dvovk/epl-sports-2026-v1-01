const mongoose = require('mongoose');
const User = require('../models/User');
const Team = require('../models/Team');
const Fixture = require('../models/Fixture');
const UpcomingGame = require('../models/UpcomingGame');

mongoose.Promise = global.Promise

module.exports = (settings = {}) => {
  const connectionString = settings.db || process.env.MONGODB_URI;

  if (!connectionString) {
    throw new Error('Database connection string is not defined. Set config/settings.js or MONGODB_URI environment variable.');
  }

  console.log('Connecting to database');
  mongoose.connect(connectionString);
  let db = mongoose.connection;

  db.once('open', async () => {
    console.log('MongoDB ready!');
    User.seedAdminUser();
    try {
      await Team.seedTeams();
      await UpcomingGame.seedUpcomingGames();
      await Fixture.seedEmptyFixtures();
    } catch (err) {
      console.error('Seeding error:', err);
    }
  })
  db.on('error', err => console.log(`Database error: ${err}`))
}
