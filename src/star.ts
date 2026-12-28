import { Container, Sprite } from "pixi.js";
import { game, random } from "./game";
import { asset } from "./util";
import { Vector, Vectorlike } from "./vector";
import { Slot } from "./constellation";
import { Emission, Pulse } from "./pulse";
import { bonusInfo, BonusType } from "./bonus";

export enum StarType {
    one = "star1",
    four = "star2",
    six = "star3",
    eight = "star4"
}

export type StarData = {
    type: StarType,
    name: string,
    bonus?: BonusType[],
    base?: "explorers" | "pirates"
} & Vectorlike

export class Star {
    container = new Container();
    sprite: Sprite;
    aura: Sprite;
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
        if (this.data.bonus) this.data.bonus.forEach(e => this.bonus.add(e));
        this.sprite = new Sprite(asset(starData.type));
        this.container.addChild(this.sprite);
        this.sprite.anchor.set(0.5);
        game.constellationContainer.addChild(this.container);

        this.container.position.set(starData.x, starData.y);
        this.offseti = random.float(0, 100);

        this.container.interactive = true;

        this.container.addEventListener("pointerdown", (e) => {
            game.holdingStar = this;
        })

        this.container.addEventListener("mouseenter", (e) => {

            game.UI.showStarInfoText(this);
        })

        this.container.addEventListener("mouseleave", (e) => {
            game.UI.hideStarInfoText(this);
        })

        this.aura = new Sprite(asset("repeater"));
        this.aura.visible = this.bonus.has(BonusType.repeater);
        if (this.bonus.has(BonusType.pulsar)) {
            this.aura.visible = true;
            this.aura.tint = bonusInfo.pulsar.color!;
        }

        if (this.bonus.has(BonusType.doubleIncoming)) {
            this.aura.texture = asset("star-twin");
            this.aura.visible = true;
            this.aura.tint = bonusInfo.doubleIncoming.color!;
            this.sprite.visible = false;
        }

        this.aura.anchor.set(0.5);
        this.aura.scale.set(0.5);
        this.container.addChild(this.aura);

        if (this.data.name == "Hydrus") this.sprite.tint = 0xffee99;
        if (this.data.name == "Pearl") this.sprite.tint = 0xccddee;
        if (this.data.name == "Sails") this.sprite.tint = 0xaaaaff;


        if (this.bonus.has(BonusType.doubleIncoming)) {
            this.sprite.tint = bonusInfo[BonusType.doubleIncoming].color!;
        }

        if (this.bonus.has(BonusType.twin)) {
            this.sprite.texture = asset("star-hole");
        }

        if (this.bonus.has(BonusType.silent)) {
            this.sprite.tint = bonusInfo.silent.color!;
        }

        if (this.bonus.has(BonusType.neutron)) {
            this.sprite.texture = asset("star-neutron");
            this.sprite.tint = bonusInfo.neutron.color!;
        }



        game.stars.add(this);
    }

    bonus = new Set<BonusType>();

    offseti = 0;

    get floor() {
        return game.app.screen.height - game.constellationContainer.y - 50;
    }

    update() {
        let pull = false;

        const screenPosition = Vector.fromLike(this.container);

        if (this.slot) {

        } else {
            if (game.holdingStar == this) {
                const newPos = game.constMouse;
                this.velocity.set(newPos.diff(this.container));
                this.container.position.set(newPos.x, newPos.y);
                const snap = game.constellation.snapCheck(this);
                if (snap) {
                    pull = true;
                    game.sound.playMagnetic(snap!.position.distance(this.container));
                    game.constellation.previewSnap(snap);

                }
            } else {
                if (this.container.y > this.floor - 5 && this.velocity.length() < 0.1) {
                    this.velocity.set(0, 0);
                } else {
                    this.velocity.y += 0.1;
                    this.velocity.mult(0.99);

                    this.container.position.x += this.velocity.x;
                    this.container.position.y += this.velocity.y;

                    for (const star of game.stars) {
                        if (star == this) continue;
                        if (Vector.instance.set(star).distanceSquared(this) < 50 ** 2) {
                            const diff = Vector.instance.set(this).diff(star);
                            diff.sub(diff.clone().normalize(50));
                            this.container.x -= diff.x;
                            this.container.y -= diff.y;
                            this.velocity.sub(diff);
                            game.sound.playClank(this);
                        }
                    }

                    if (screenPosition.x > game.app.screen.width / 2 || screenPosition.x < -game.app.screen.width / 2) {
                        this.velocity.y *= 0.5;
                        this.velocity.x *= -1;
                        this.container.position.x += this.velocity.x;
                        this.velocity.x *= 0.5;
                        game.sound.playClank(this);
                    }

                    if (screenPosition.y > this.floor || screenPosition.y < -game.app.screen.height) {
                        this.velocity.x *= 0.5;
                        this.velocity.y *= -1;
                        this.container.position.y += this.velocity.y;
                        this.velocity.y *= 0.5;
                        game.sound.playClank(this);
                    }


                }
                if (screenPosition.x > game.app.screen.width / 2) this.container.position.x = game.app.screen.width / 2;
                if (screenPosition.x < -game.app.screen.width / 2) this.container.position.x = -game.app.screen.width / 2;
                if (screenPosition.y > this.floor) this.container.position.y = this.floor;
                if (screenPosition.y < -game.app.screen.height) this.container.position.y = -game.app.screen.height / 2;
            }
        }


        this.aura.rotation = game.animationFs * 0.5;

        if (this.bonus.has(BonusType.doubleIncoming)) {
            this.aura.rotation = game.animationFs * -1;
        }

        const t = game.animationFs + this.offseti;
        if (pull) {
            this.sprite.rotation = Math.sin(t * 50) * 0.05;
        } else {
            this.sprite.rotation = Math.sin(t * 3) * 0.1;
            this.sprite.scale.set(Math.sin(t * 10) * 0.05 + 0.9);
        }

        if (this.data.name == "Pearl") {
            this.sprite.alpha = 0.75 + 0.25 * Math.abs(Math.sin(t));
        }
    }

    release() {
        const slot = game.constellation.snapCheck(this);
        const emisionSet = new Array<Emission>();
        if (slot) {
            if (game.hintLevel == 1) {
                game.hintLevel = 2;
                game.UI.tutorialElement.starPlaced();
            }
            
            this.slotInto(slot)
            game.sound.playSnap();

            for (const near of slot.nears) {
                if (!near.star) continue;
                const allowlist = new Set<Slot>();
                [...game.stars].filter(e => e.slot).map(e => e.slot!).forEach(e => allowlist.add(e));
                new Pulse(slot, near, scoreLookup[this.data.type].score, emisionSet, allowlist, this.sprite.tint);
            }

            for (const star of game.stars) {
                if (!star.bonus.has(BonusType.neutron)) continue;
                if (!star.slot) continue;
                if (star == this) continue;
                star.neutronStar();
            }
        }
    }

    neutronStar() {
        const emisionSet = new Array<Emission>();
        for (const near of this.slot!.nears) {
            if (!near.star) continue;
            const allowlist = new Set<Slot>();
            [...game.stars].filter(e => e.slot).map(e => e.slot!).forEach(e => allowlist.add(e));
            new Pulse(this.slot!, near, scoreLookup[this.data.type].score, emisionSet, allowlist, bonusInfo.neutron.color!);
        }
    }

    hit(pulse: Pulse) {
        let useScore = pulse.score;

        if (!this.bonus.has(BonusType.silent)) {
            let useBonusTint = 0xffffff;
            let useBonusText: string | undefined = undefined;

            if (this.bonus.has(BonusType.doubleIncoming)) {
                useScore *= 2;
                useBonusTint = bonusInfo.doubleIncoming.color!;
                useBonusText = bonusInfo.doubleIncoming.name
            }

            if (this.bonus.has(BonusType.repeater) || this.bonus.has(BonusType.pulsar)) {
                let useReplayScore = useScore;
                let useReplayTint = pulse.tint;

                if (this.bonus.has(BonusType.pulsar)) {
                    useReplayScore *= 2;
                    useReplayTint = bonusInfo.pulsar.color!;
                }

                for (const near of this.slot!.nears) {
                    if (!near.star) continue;
                    if (pulse.emissionSet.some((e) => e(this.slot!, near))) continue;
                    if (!pulse.allowlist.has(near)) continue;
                    new Pulse(this.slot!, near, useReplayScore, pulse.emissionSet, pulse.allowlist, useReplayTint);
                }
            }

            if (this.bonus.has(BonusType.twin)) {
                for (const star of game.stars) {
                    if (!star.slot) continue;
                    if (star == this) continue;
                    if (!star.bonus.has(BonusType.twin)) continue;

                    for (const near of star.slot!.nears) {
                        if (!near.star) continue;
                        if (pulse.emissionSet.some((e) => e(star.slot!, near))) continue;
                        if (!pulse.allowlist.has(near)) continue;
                        new Pulse(star.slot, near, useScore, pulse.emissionSet, pulse.allowlist, pulse.tint);
                    }
                }
            }

            game.UI.addScore(useScore, { position: pulse.to.position, name: useBonusText, color: useBonusTint });
        }

        game.constellation.check();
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


export const scoreLookup: Record<StarType, { score: number }> = {
    star1: { score: 1 },
    star2: { score: 4 },
    star3: { score: 6 },
    star4: { score: 8 },
}