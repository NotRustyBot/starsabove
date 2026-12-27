import { Constellation } from "../constellation";
import { createElement } from "../tsxFactory";

export class ConstellationInfo {
    element: HTMLDivElement;

    set(system: Constellation) {
        this.element.innerHTML = system.data.name;
    }

    hide() {
        this.element.innerHTML = "";
    }

    constructor(parent?: HTMLElement) {
        this.element = <div class="constellation"></div>

        if (parent) parent.appendChild(this.element);
    }
}