import { game } from "../game";
import { createElement } from "../tsxFactory";

export type VolumeChannel = "sound" | "music";

export class VolumeButton {
    element: HTMLDivElement;
    icon!: HTMLDivElement;
    slider!: HTMLInputElement;
    channel: VolumeChannel;
    private _muted = false;
    private _mutedVolume = 0;

    private get volume(): number {
        return game.sound[`${this.channel}Volume`];
    }

    private set volume(value: number) {
        game.sound[`${this.channel}Volume`] = value;
    }

    get muted(): boolean {
        return this._muted;
    }

    set muted(value: boolean) {
        if (value === this._muted) return;

        if (value) {
            this._mutedVolume = this.volume;
            this.volume = 0;
        } else if (this.volume === 0) {
            this.volume = this._mutedVolume || 0.1;
        }

        this._muted = value;
        this.icon?.classList.toggle("muted", value);
        this.slider.value = String(this.volume);
    }

    toggleMute() {
        this.muted = !this._muted;
    }

    constructor(channel: VolumeChannel, parent?: HTMLElement) {
        this.channel = channel;

        this.element = (
            <div class={`volume-button-container ${channel}`}>
                <button class="volume-button" onclick={() => this.toggleMute()}>
                    <div class="volume-icon" ref={(e) => (this.icon = e)}></div>
                </button>
                <div class="volume-slider-container">
                    <input
                        type="range"
                        class="volume-slider"
                        min="0"
                        max="1"
                        step="0.01"
                        value={this.volume}
                        ref={(e) => (this.slider = e)}
                        oninput={(e: Event) => {
                            this.volume = parseFloat((e.target as HTMLInputElement).value);
                            this.muted = this.volume === 0;
                        }}
                    />
                </div>
            </div>
        );

        parent?.appendChild(this.element);
    }
}