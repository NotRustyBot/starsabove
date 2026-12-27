import { Star } from "../star";
import { createElement } from "../tsxFactory";



export class StarInfoElement {
    element: HTMLDivElement;

    setInfo(star: Star) {

    }

    hideInfo(star: Star) {

    }

    constructor(parent: HTMLElement) {
        this.element = <div class="star-info">
        </div>

        if (parent) parent.appendChild(this.element);
    }
}