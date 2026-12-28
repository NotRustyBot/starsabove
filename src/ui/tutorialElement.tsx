import { createElement } from "../tsxFactory";



export class TutorialElement {
    element: HTMLDivElement;

    constructor(parent?: HTMLElement) {
        this.element = <div class="tutorial">
        </div>

        if (parent) parent.appendChild(this.element);
    }

    begin() {
        this.element.innerHTML = '';
        this.element.appendChild(<span>Drag a <b>star</b> with your <b>mouse</b> into a <b>slot</b></span>);
    }

    starPlaced() {
        this.element.innerHTML = '';
        this.element.appendChild(<span>Placing a star sends a <b>pulse</b> to the connected stars, giving you <b>score</b></span>);
    }

    failed() {
        this.element.innerHTML = '';
        this.element.appendChild(<span>More <b>powerful</b> stars send a stronger pulse, giving you a higher score</span>);
    }

    finish() {
        this.element.innerHTML = '';
    }
}