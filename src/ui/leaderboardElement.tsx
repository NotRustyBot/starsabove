import { LeaderboardService } from "../leaderboard";
import { createElement } from "../tsxFactory";



export class LeaderboardElement {

    element: HTMLDivElement;

    async fetchAndShow(level: string) {
        let data = await LeaderboardService.getScore(level, 10);
        this.element.innerHTML = JSON.stringify(data);
    }


    constructor(parent?: HTMLElement) {
        this.element = <div class="leaderboard">

        </div>

        if (parent) parent.appendChild(this.element);
    }

    hide() {
    }
}