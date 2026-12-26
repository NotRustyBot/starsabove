import { Container, Graphics, Sprite } from "pixi.js";
import { game, random } from "./game";
import { asset } from "./util";

export class Star {
    container = new Container();
    sprite: Sprite;
    constructor() {
        this.sprite = new Sprite(asset("star2"));
        this.container.addChild(this.sprite);
        this.sprite.anchor.set(0.5);
        game.worldContainer.addChild(this.container);

        this.container.position.set(50, 50);
        this.offseti = random.float(0, 100);
    }

    offseti = 0;

    update() {
        const t = game.animationFs + this.offseti;
        this.sprite.rotation = Math.sin(t * 3)*0.1;
        this.sprite.scale.set(Math.sin(t * 10) * 0.05 + 1);
    }
}