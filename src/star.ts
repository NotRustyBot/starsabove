import { Container, Sprite } from "pixi.js";
import { game, random } from "./game";
import { asset } from "./util";
import { Vector, Vectorlike } from "./vector";
import { Slot } from "./constellation";
import { Pulse } from "./pulse";

export enum StarType {
    one = "star1",
    four = "star2",
    six = "star3",
    eight = "star4"
}

export type StarData = {
    type: StarType
} & Vectorlike

export class Star {

    container = new Container();
    sprite: Sprite;
    slot?: Slot;
    velocity = new Vector();

    get x() {
        return this.container.x;
    }

    get y() {
        return this.container.y;
    }

    data: StarData;

    constructor(starData: StarData) {
        this.data = starData;
        this.sprite = new Sprite(asset(starData.type));
        this.container.addChild(this.sprite);
        this.sprite.anchor.set(0.5);
        game.constellationContainer.addChild(this.container);

        this.container.position.set(starData.x, starData.y);
        this.offseti = random.float(0, 100);

        this.container.interactive = true;

        this.container.addEventListener("mousedown", (e) => {
            game.holdingStar = this;
        })

        game.stars.add(this);
    }

    offseti = 0;

    get floor() {
        return game.app.screen.height - game.constellationContainer.y - 50;
    }


    update() {
        let pull = false;

        if (this.slot) {

        } else {
            if (game.holdingStar == this) {
                const newPos = game.constMouse;
                this.velocity.set(newPos.diff(this.container));
                this.container.position.set(newPos.x, newPos.y);
                if (game.constellation.snapCheck(this)) {
                    pull = true;
                }
            } else {
                if (this.container.y > this.floor - 5 && this.velocity.length() < 0.1) {
                    this.velocity.set(0, 0);
                } else {
                    this.velocity.y += 0.1;
                    this.velocity.mult(0.99);

                    this.container.position.x += this.velocity.x;
                    this.container.position.y += this.velocity.y;

                    if (this.container.x > game.app.screen.width / 2 || this.container.x < -game.app.screen.width / 2) {
                        this.velocity.y *= 0.5;
                        this.velocity.x *= -1;
                        this.container.position.x += this.velocity.x;
                        this.velocity.x *= 0.5;
                    }

                    if (this.container.y > this.floor || this.container.y < -game.app.screen.height) {
                        this.velocity.x *= 0.5;
                        this.velocity.y *= -1;
                        this.container.position.y += this.velocity.y;
                        this.velocity.y *= 0.5;
                    }
                }
            }
        }



        const t = game.animationFs + this.offseti;
        if (pull) {
            this.sprite.rotation = Math.sin(t * 50) * 0.05;
        } else {
            this.sprite.rotation = Math.sin(t * 3) * 0.1;
            this.sprite.scale.set(Math.sin(t * 10) * 0.05 + 1);
        }
    }

    release() {
        const slot = game.constellation.snapCheck(this);
        if (slot) {
            this.slotInto(slot)
            for (const near of slot.nears) {
                if (!near.star) continue;
                new Pulse(slot, near, scoreLookup[this.data.type].score);
            }
        }
    }

    slotInto(slot: Slot) {
        slot.star = this;
        this.slot = slot;
        this.container.position.set(slot.position.x, slot.position.y);
    }


    destroy() {
        game.stars.delete(this);
        this.container.destroy();
    }
}


const scoreLookup: Record<StarType, { score: number }> = {
    star1: { score: 1 },
    star2: { score: 4 },
    star3: { score: 6 },
    star4: { score: 8 },
}