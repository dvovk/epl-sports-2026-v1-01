const authCheck = require('../config/auth-check')

const authRoutes = require('../routes/auth');
const standingsRoutes = require('../routes/standings');
const adminRoutes = require('../routes/admin');
const betsRoutes = require('../routes/bets');
const gamesRoutes = require('../routes/games');
const { route } = require('..');
module.exports = (app) => {
  app.use('/auth', authRoutes);
  app.use('/standings', standingsRoutes);
  app.use('/admin', authCheck, adminRoutes);
  app.use('/bets', authCheck, betsRoutes);
  app.use('/games', gamesRoutes);
}
