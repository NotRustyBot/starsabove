import { createElement } from "../tsxFactory";

export class LoadingElement {
    element: HTMLDivElement;

    set loadingText(value: string){
        this.element.innerHTML = value;
    }

    constructor(parent?: HTMLElement) {
        this.element = <div class="loading">
        </div>

        if(parent) parent.appendChild(this.element);
    }

    destroy(){
        this.element.remove();
    }
}