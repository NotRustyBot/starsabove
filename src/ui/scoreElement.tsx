import { createElement } from "../tsxFactory";



export class ScoreElement {
    element: HTMLDivElement;
    scoreValue!: HTMLDivElement;

    set score(value: number){
        this.scoreValue.innerText = value + "";
        this.scoreValue.classList.remove("animation-score-change");
        this.element.offsetHeight;
        this.scoreValue.classList.add("animation-score-change");
    }

    constructor(parent?: HTMLElement) {
        this.element = <div class="score">
            <div class="score-value" ref={(e) => { this.scoreValue = e }}>0</div>
        </div>

        if(parent) parent.appendChild(this.element);
    }
}