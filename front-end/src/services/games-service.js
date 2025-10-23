import { get } from '../data/crud';

class GamesService {
    constructor() {
        this.upcomingGamesUrl = 'http://localhost:5002/api/games/upcoming';
    }

    getUpcomingGames() {
        return get(this.upcomingGamesUrl, {}, {});
    }
}

export default GamesService;
