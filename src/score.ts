import { Container, Text } from "pixi.js";
import { game } from "./game";
import { Vectorlike } from "./vector";

export class Score {

    container = new Container();
    text: Text;
    score = 0;
    constructor() {
        this.text = new Text({ text: "0", style: { fill: 0xffffff } });
        this.container.addChild(this.text);
        game.uiContainer.addChild(this.text);
    }

    add(score: number, position: Vectorlike) {
        this.score += score;
        this.text.text = this.score;
    }

    reset() {
        this.score = 0;
    }
}