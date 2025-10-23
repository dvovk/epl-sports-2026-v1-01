import { get, post } from '../data/crud';
 
class BetsService {
    constructor() {
        this.baseUrl = 'http://localhost:5002/api/bets';
        this.getActiveRoundUrl = `${this.baseUrl}/get-active-round`;
        this.submitBetsUrl = `${this.baseUrl}/submit`;
    }

    getActiveRound() {
        return get(this.getActiveRoundUrl, {}, {})
    }

    submitBets(body) {
        console.log(body)
        return post(this.submitBetsUrl, body, {})
    }
}

export default BetsService;