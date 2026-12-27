import { bonusInfo, BonusType } from "../bonus";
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
        elements.push(<span class="star-info-power">Power: {scoreLookup[star.data.type].score.toFixed(0)}</span>);


        for (const bonus of star.bonus) {
            const info = bonusInfo[bonus as BonusType];
            elements.push(<b style={`color: #${(info.color ?? 0xffffff).toString(16)};`}>{info.name}</b>);
            elements.push(<span style={`color: #${(info.color ?? 0xffffff).toString(16)};`}>{info.description}</span>);
        }

        if (star.data.base == "explorers") elements.push(<span class="star-info-explorers">Explorers base</span>);
        if (star.data.base == "pirates") elements.push(<span class="star-info-pirate">Pirate base</span>);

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

            if (starPos.y < game.app.screen.height / 2) {
                this.element.classList.add("high")
            } else {
                this.element.classList.remove("high")
            }

            this.element.style.top = `${starPos.y}px`;
            this.element.style.left = `${starPos.x}px`;
        }
    }
}