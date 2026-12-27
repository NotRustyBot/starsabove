import { NebulaType } from "../constellation";
import { game } from "../game";
import { scoreLookup, Star } from "../star";
import { createElement } from "../tsxFactory";
import { Vector } from "../vector";



export class StarInfoElement {
    element: HTMLDivElement;
    info!: HTMLDivElement;
    star?: Star;

    setInfo(star: Star) {
        this.star = star;
        this.element.classList.remove("hidden");
        const elements = new Array<HTMLElement>();
        elements.push(<span class="star-info-name" style={`color: #${star.sprite.tint.toString(16)};`}>{star.data.name}</span>);
        elements.push(<span class="star-info-power">Power:{scoreLookup[star.data.type].score.toFixed(0)}</span>);

        if (star.emotion == NebulaType.joy) elements.push(<span class="star-info-joy">Joy: +5 when surrounded by stars</span>);
        if (star.emotion == NebulaType.hope) elements.push(<span class="star-info-hope">Hope: +2 for every empty connection</span>);
        if (star.emotion == NebulaType.lonely) elements.push(<span class="star-info-lonely">Lonely: +5 when surrounded by nothing</span>);
        if (star.emotion == NebulaType.regret) elements.push(<span class="star-info-regret">Regret: +5, does not pulse</span>);
        if (star.data.repeater) elements.push(<span>Repeater: replays incoming pulses</span>);
        if (star.data.base == "explorers") elements.push(<span class="star-info-explorers">Explorers base</span>);
        if (star.data.base == "pirates") elements.push(<span class="star-info-pirate">Pirate base</span>);
        if (star.data.twin) elements.push(<span>Twin: incoming pulses are replayed by the other Twin</span>);

        this.info.innerHTML = '';
        elements.forEach(e => this.info.appendChild(e))
    }

    hideInfo() {
        this.star = undefined;
        this.element.classList.add("hidden");
    }

    constructor(parent: HTMLElement) {
        this.element = <div class="star-info-wrapper hidden">
            <div class="star-info" ref={(e) => this.info = e}>
            </div>
        </div>

        if (parent) parent.appendChild(this.element);
    }

    update() {
        if (this.star) {
            const starPos = Vector.instance.set(this.star).add(game.constellationContainer);
            this.element.style.top = `${starPos.y}px`;
            this.element.style.left = `${starPos.x}px`;
        }
    }
}