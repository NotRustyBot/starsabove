import { game } from "../game";
import { createElement } from "../tsxFactory";



export class SoundButton {
    element: HTMLButtonElement;
    icon!: HTMLSpanElement;
    private _muted = false;

    get muted(): boolean {
        return this._muted;
    }

    set muted(value: boolean) {
        this._muted = value;
        if (this.icon) {
            this.icon.classList.toggle("muted", value);
        }
        game.sound.muted = value;
    }

    toggleMute() {
        this.muted = !this._muted;
    }

    constructor(parent?: HTMLElement) {
        this.element = (
            <button class="sound-button" onclick={() => this.toggleMute()}>
                <div class="sound-icon" ref={(e) => (this.icon = e)}></div>
            </button>
        );

        if (parent) parent.appendChild(this.element);
    }
}