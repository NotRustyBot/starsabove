import { createElement } from "../tsxFactory";



export class ScoreElement {
    element: HTMLDivElement;
    scoreValue!: HTMLDivElement;

    constructor() {
        this.element = <div class="score">
            <div class="score-value" ref={(e) => { this.scoreValue = e }}>{this.scoreValue}</div>
        </div>
    }
}