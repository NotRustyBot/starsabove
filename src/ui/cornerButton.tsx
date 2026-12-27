import { createElement } from "../tsxFactory";

export class CornerButton {
    element: HTMLButtonElement;

    constructor(className: string, parent?: HTMLElement) {
        this.element = <button class="corner-button"></button>
        this.element.classList.add(className);
        if (parent) parent.appendChild(this.element);
    }
}