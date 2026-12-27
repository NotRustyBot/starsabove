import { game } from "../game";
import { LeaderboardService } from "../leaderboard";
import { createElement } from "../tsxFactory";

export type LeaderboardData = {
    slug: string,
    name: string,
    order: string,
    count: number,
    scores: Array<{
        rank: number,
        nick: string,
        score: number,
        updatedAt: string,
    }>
}

export class LeaderboardElement {

    element: HTMLDivElement;
    contentElement!: HTMLDivElement;

    async fetchAndShow(level: string) {
        this.element.classList.remove("hidden");
        const data = await LeaderboardService.getScore(level, 10) as LeaderboardData;
        console.log(data);

        this.contentElement.replaceChildren(<div class="leaderboard-status">Loading...</div>);

        if (!data.scores?.length) {
            this.contentElement.replaceChildren(<div class="leaderboard-status">No scores yet</div>);
            return;
        }

        if (game.nickname && !data.scores.find(e => e.nick == game.nickname)) {
            const nickData = await LeaderboardService.getNick(game.nickname, level) as { score: number, rank: number, updatedAt: string };
            if ("rank" in nickData) data.scores.push({ ...nickData, nick: game.nickname });

        }

        const rows = data.scores.map((entry) => (

            <div class={"leaderboard-row" + (game.nickname == entry.nick ? " my-row" : "")}>
                <span class="leaderboard-rank">{`${entry.rank}`}</span>
                <span class="leaderboard-nick">{entry.nick}</span>
                <span class="leaderboard-score">{String(entry.score)}</span>
            </div>
        ));

        this.contentElement.replaceChildren(...rows);
    }


    constructor(parent?: HTMLElement) {
        this.element = <div class="frosted-panel leaderboard">
            <h1>Top scores for this constellation</h1>
            <div class="leaderboard-content" ref={(el) => this.contentElement = el}></div>
        </div>

        if (parent) parent.appendChild(this.element);
        this.hide();
    }

    hide() {
        this.element.classList.add("hidden");
    }
}