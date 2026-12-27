const BASE = "https://notrustybot.coal.games/leaderboards";
let prefix = "";

if (import.meta.env.MODE == "development") prefix = "develop-";

export class LeaderboardService {
    static async postScore(score: number, nick: string, board: string) {
        board = prefix + board;
        return (await fetch(`${BASE}/api/${board}/submit`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ nick, score }),
        })).json();
    }

    static async getNick(nick: string, board: string) {
        board = prefix + board;
        return (await fetch(`${BASE}/api/${board}/nick/${nick}`)).json();
    }

    static async getScore(board: string, limit = 100) {
        board = prefix + board;
        return (await fetch(`${BASE}/api/${board}/scores?limit=${limit}`)).json();
    }
}

