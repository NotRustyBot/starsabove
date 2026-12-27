import { Sprite } from "pixi.js";
import { asset } from "./util";
import { game } from "./game";
import { Slot } from "./constellation";
import { Vector } from "./vector";

export type Emission = (a: Slot, b: Slot) => boolean;


export class Pulse {
    sprite: Sprite;

    constructor(public from: Slot, public to: Slot, public score: number, public emissionSet: Array<Emission>, public allowlist: Set<Slot>, public tint: number) {
        emissionSet.push((a, b) => (a == from || a == to) && (b == from || b == to));
        this.sprite = new Sprite(asset("pulse"));
        game.constellationContainer.addChild(this.sprite);
        this.sprite.anchor.set(0.5);
        game.pulses.add(this);

        this.sprite.rotation = this.to.position.diff(this.from.position).toAngle();
        this.distance = from.position.distance(to.position);
        game.sound.playPulse(from.star!);
        this.sprite.tint = tint;
    }

    distance = 0;
    life = 0;

    update() {
        this.life += game.dt;
        const lerp = this.life / this.distance * 100 * (1 + this.life);
        const v = Vector.lerp(this.from.position, this.to.position, lerp);
        this.sprite.position.set(v.x, v.y);
        this.sprite.alpha = 1 - lerp;
        this.sprite.scale.set(this.life * 0.3 + 0.1, this.life);
        if (lerp > 1) {
            game.UI?.add(this.score, { position: this.to.position });
            this.destroy();
            this.to.star!.hit(this);
        }
    }

    destroy() {
        this.sprite.destroy();
        game.pulses.delete(this);
    }
}