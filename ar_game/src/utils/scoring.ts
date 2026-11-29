import { gameController } from "../state/gameController";
import { scoreMultiplier } from "../state/settings";

// One scoring system for every game, so a point means the same everywhere and the leaderboards
// are fair. The values are base (Medium) points. Every award is multiplied by the difficulty
// multiplier (Easy ×0.5, Medium ×1, Hard ×1.5) the moment it is given, so the HUD, the floating
// "+100" texts and the final score always agree, and nothing is re-multiplied at the end.
//
//   good action    +100   fireball blocked · gift/package caught · server/boot patched
//   mistake        −100   fireball hits the server/snowman · bad item touched · server/boot lost
//   life bonus     +100   at the end, per health point left (Save the Server / Snowman)
//   survival bonus  +10   at the end, per full second survived (Patch the Server / Shine the Boots)
//
// The score never goes below zero. Every game lands on the same scale: a good run on Medium
// scores a few thousand points.
export const POINTS = {
    good: 100,
    mistake: -100,
    lifeBonus: 100,
    survivalBonus: 10
};

// Bump this when the rules above change: every game then gets a fresh leaderboard, so old
// and new scores never mix. The old lists stay in localStorage under their old keys.
const SCORING_VERSION = 2;

export function leaderboardKey(baseKey: string): string {
    return baseKey + "_v" + SCORING_VERSION;
}

// "+100" / "−150": a point change for the floating texts and result lines
export function formatPoints(points: number): string {
    return (points < 0 ? "−" : "+") + Math.abs(points);
}

// The running score of one game. Mirrors the total into gameController.score.
export class ScoreKeeper {

    private readonly multiplier = scoreMultiplier();
    private _total = 0;

    constructor() {
        gameController.score = 0;
    }

    get total(): number {
        return this._total;
    }

    // Adds base points times the difficulty multiplier; returns the points given (for the texts)
    add(basePoints: number): number {
        const points = Math.round(basePoints * this.multiplier);
        this._total = Math.max(0, this._total + points);
        gameController.score = this._total;
        return points;
    }

    good(): number {
        return this.add(POINTS.good);
    }

    mistake(): number {
        return this.add(POINTS.mistake);
    }

    // End bonus: `count` times the base bonus (e.g. health left × POINTS.lifeBonus)
    bonus(basePerUnit: number, count: number): number {
        return this.add(basePerUnit * count);
    }
}
