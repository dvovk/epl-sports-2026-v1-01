const express = require('express');
const Fixture = require('../models/Fixture');
const UserBets = require('../models/UserBets');
const User = require('../models/User')
const mongoose = require('mongoose');
const UpcomingGameBet = require('../models/UpcomingGameBet');

const router = new express.Router();

router.get('/get-active-round', async (req, res) => {
    let activeFixtures = await Fixture
        .find({ 'isActive': true })
        .populate({
            path: 'gameStats',
            model: 'Game',
            populate: {
                path: 'homeTeamId awayTeamId',
                model: 'Team'
            }
        });

    if (activeFixtures.length !== 1) {
        return res.status(200).json({
            success: false,
            message: 'There is no active round currently, please come back again later!',
            data: {}
        });
    }    

    let activeFixture = activeFixtures[0];

    if(activeFixture.betsAcceptedBy < Date.now()) {
        return res.status(200).json({
            success: false,
            message: 'Sorry, we are no longer accepting bets for this round',
            data: {}
        });
    }

    //Check if user already bet for this round
    const userId = req.user._id;
    const gameIds = activeFixture.gameStats.map(g => g._id)

    let existingBets = await UserBets.find({
        userId: userId,
        gameId: { $in: gameIds }
    })

    if (existingBets.length > 0) {
        activeFixture = JSON.stringify(activeFixture);
        activeFixture = JSON.parse(activeFixture);
        activeFixture.gameStats = GetGameStatsWithExistingBets(activeFixture, existingBets)
    }

    return res.status(200).json({
        success: true,
        message: ``,
        data: activeFixture
    });
})

function GetGameStatsWithExistingBets(fixture, bets) {
    let arr = [];

    for (let game of fixture.gameStats) {
        //game.toObject();

        let bet = bets.filter(b => b.gameId == game._id)[0];

        game['homeTeamGoals'] = bet.homeTeamGoals
        game['awayTeamGoals'] = bet.awayTeamGoals

        arr.push(game);
    }
    return arr;
}

router.post('/submit', async (req, res) => {
    try {
        const userId = req.user.id;
        const betRequest = Array.isArray(req.body) ? req.body[0] : req.body;
        const {
            gameId,
            selection,
            stake,
            odds,
        } = betRequest || {};

        if (!gameId || !selection || stake === undefined || odds === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Missing required bet fields',
                data: { body: req.body }
            });
        }

        let parsedUpcomingGameId;
        try {
            parsedUpcomingGameId = new mongoose.Types.ObjectId(gameId);
        } catch (err) {
            return res.status(400).json({
                success: false,
                message: 'Invalid upcomingGameId',
                data: {}
            });
        }

        const parsedStake = Number(stake);
        const parsedOdds = Number(odds);

        if (!Number.isFinite(parsedStake) || !Number.isFinite(parsedOdds)) {
            return res.status(400).json({
                success: false,
                message: 'Stake and odds must be numeric',
                data: {}
            });
        }

        const betPayload = {
            userId: userId,
            upcomingGameId: parsedUpcomingGameId,
            selection: selection,
            stake: parsedStake,
            odds: parsedOdds,
        };

        const bet = await UpcomingGameBet.create(betPayload);

        return res.status(200).json({
            success: true,
            message: 'Bet submitted successfully',
            data: bet.toObject()
        });
    } catch (error) {
        console.error('Failed to submit upcoming game bet:', error);
        return res.status(500).json({
            success: false,
            message: error.message,
            data: {}
        });
    }
})

router.get('/count', async (req, res) => {
    try {
        const user = req.user || {};
        const userId = (user.id || user._id || '').toString();

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated',
                data: {}
            });
        }

        const count = await UpcomingGameBet.countDocuments({ userId });

        return res.status(200).json({
            success: true,
            message: '',
            data: { count }
        });
    } catch (error) {
        console.error('Failed to fetch upcoming game bet count:', error);
        return res.status(500).json({
            success: false,
            message: error.message,
            data: {}
        });
    }
})

module.exports = router;
