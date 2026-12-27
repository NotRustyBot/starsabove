import { Container, Sprite } from "pixi.js";
import { game, random } from "./game";
import { asset } from "./util";
import { Vector, Vectorlike } from "./vector";
import { NebulaType, Slot } from "./constellation";
import { Emission, Pulse } from "./pulse";

export enum StarType {
    one = "star1",
    four = "star2",
    six = "star3",
    eight = "star4"
}

export type StarData = {
    type: StarType,
    name: string,
    repeater?: true,
    twin?: true,
    base?: "explorers" | "pirates"
} & Vectorlike

export enum CombatStatus {
    free,
    explo,
    pirat
}

export class Star {
    container = new Container();
    sprite: Sprite;
    repeater: Sprite;
    flag: Sprite;
    base?: Sprite;
    twin?: Sprite;
    slot?: Slot;
    velocity = new Vector();
    combatStatus = CombatStatus.free;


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

        this.container.addEventListener("pointerdown", (e) => {
            game.holdingStar = this;
        })

        this.container.addEventListener("mouseenter", (e) => {
            let text = this.data.name + "\n";
            text += `Power: ${scoreLookup[this.data.type].score}\n`
            if (this.emotion == NebulaType.joy) text += "Joy: +5 when surrounded by stars\n"
            if (this.emotion == NebulaType.hope) text += "Hope: +2 for every empty connection\n"
            if (this.emotion == NebulaType.lonely) text += "Lonely: +5 when surrounded by nothing\n"
            if (this.emotion == NebulaType.regret) text += "Regret: +5, does not pulse\n"
            if (this.data.repeater) text += "Repeater: replays incoming pulses\n"
            if (this.data.base == "explorers") text += "Explorers base\n"
            if (this.data.base == "pirates") text += "Pirate base\n"
            if (this.data.twin) text += "Twin: incoming pulses are replayed by the other Twin\n"
            game.UI.showStarInfoText(text, this);
        })

        this.container.addEventListener("mouseleave", (e) => {
            game.UI.hideStarInfoText(this);
        })

        this.repeater = new Sprite(asset("repeater"));
        this.repeater.visible = this.data.repeater ?? false;
        this.repeater.anchor.set(0.5);
        this.container.addChild(this.repeater);



        if (this.data.base) {
            this.base = new Sprite(asset("base"));
            this.base.visible = this.data.base ? true : false;
            this.base.anchor.set(0.5);
            this.base.y = -30;
            this.container.addChild(this.base);

            if (this.data.base == "explorers") {
                this.base.tint = 0x9999ff;
                this.combatStatus = CombatStatus.explo;
            } else {
                this.base.tint = 0xffaa00;
                this.combatStatus = CombatStatus.pirat;
            }
        }

        this.flag = new Sprite(asset("flag"));
        this.flag.visible = false;
        this.flag.anchor.set(0.5);
        this.flag.y = -30;
        this.container.addChild(this.flag);

        if (this.data.twin) {
            this.twin = new Sprite(asset("twin"));
            this.twin.anchor.set(0.5);
            this.container.addChild(this.twin);
        }


        game.stars.add(this);
    }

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

                    if (screenPosition.x > game.app.screen.width / 2) this.container.position.x = game.app.screen.width / 2;
                    if (screenPosition.x < -game.app.screen.width / 2) this.container.position.x = -game.app.screen.width / 2;
                    if (screenPosition.y > this.floor) this.container.position.y = this.floor;
                    if (screenPosition.y < -game.app.screen.height) this.container.position.y = -game.app.screen.height / 2;

                }
            }
        }


        this.repeater.rotation = game.animationFs * 10;

        const t = game.animationFs + this.offseti;
        if (pull) {
            this.sprite.rotation = Math.sin(t * 50) * 0.05;
        } else {
            this.sprite.rotation = Math.sin(t * 3) * 0.1;
            this.sprite.scale.set(Math.sin(t * 10) * 0.05 + 1);
        }

        if (this.data.name == "Pearl") {
            this.sprite.alpha = 0.75 + 0.25 * Math.abs(Math.sin(t));
        }
    }

    emotion?: NebulaType;
    applyNebula(nebula: NebulaType) {
        if (nebula == NebulaType.joy) {
            this.emotion = NebulaType.joy;
            this.sprite.tint = 0xffff99;
        } else if (nebula == NebulaType.lonely) {
            this.emotion = NebulaType.lonely;
            this.sprite.tint = 0x99aaff;
        } else if (nebula == NebulaType.hope) {
            this.emotion = NebulaType.hope;
            this.sprite.tint = 0xccddcc;
        } else if (nebula == NebulaType.regret) {
            this.emotion = NebulaType.regret;
            this.sprite.tint = 0xff9999;
        }
    }

    release() {
        const slot = game.constellation.snapCheck(this);
        const emisionSet = new Array<Emission>();
        if (slot) {
            this.slotInto(slot)
            game.sound.playSnap();

            if (this.emotion == NebulaType.joy) {
                let joyBonus = 5;
                for (const near of slot.nears) {
                    if (near.star) continue;
                    joyBonus = 0;
                }

                if (joyBonus > 0) game.UI.add(joyBonus, { color: 0xffff99, name: "Joy", position: this });
            }

            if (this.emotion == NebulaType.lonely) {
                let lonelyBonus = 5;
                for (const near of slot.nears) {
                    if (!near.star) continue;
                    lonelyBonus = 0;
                }
                if (lonelyBonus > 0) game.UI.add(lonelyBonus, { color: 0x99aaff, name: "Lonely", position: this });
            }

            if (this.emotion == NebulaType.hope) {
                let hopeBonus = 0;
                for (const near of slot.nears) {
                    if (near.star) continue;
                    hopeBonus += 2;
                }
                if (hopeBonus > 0) game.UI.add(hopeBonus, { color: 0xccddcc, name: "Hope", position: this });
            }

            if (this.emotion != NebulaType.regret) {
                for (const near of slot.nears) {
                    if (!near.star) continue;
                    const allowlist = new Set<Slot>();
                    [...game.stars].filter(e => e.slot).map(e => e.slot!).forEach(e => allowlist.add(e));
                    new Pulse(slot, near, scoreLookup[this.data.type].score, emisionSet, allowlist, this.sprite.tint);
                }
            } else {
                game.UI.add(5, { color: 0xff9999, name: "Regret", position: this });
            }


            // combat
            let action = true;
            while (action) {
                action = false;
                for (const star of game.stars) {
                    if (!star.slot) continue;
                    if (star.combatStatus != CombatStatus.free) continue;
                    let exploPower = 0;
                    let piratePower = 0;
                    for (const near of star.slot.nears) {
                        if (!near.star) continue;
                        if (near.star.combatStatus == CombatStatus.explo) exploPower += scoreLookup[near.star.data.type].score;
                        if (near.star.combatStatus == CombatStatus.pirat) piratePower += scoreLookup[near.star.data.type].score;
                    }

                    if (exploPower > piratePower) {
                        star.combatStatus = CombatStatus.explo;
                        action = true;
                        star.updateFlag();
                    } else if (piratePower > 0) {
                        star.combatStatus = CombatStatus.pirat;
                        action = true;
                        star.updateFlag();
                    }
                }
            }


            let totalExploPower = 0;
            let totalPiratePower = 0;
            for (const star of game.stars) {
                if (!star.slot) continue;
                if (star.combatStatus == CombatStatus.free) continue;
                if (star.combatStatus == CombatStatus.pirat) {
                    totalPiratePower += scoreLookup[star.data.type].score;
                } else {
                    totalExploPower += scoreLookup[star.data.type].score;
                }
            }

            game.UI.setCombat(totalExploPower, totalPiratePower);
        }
    }

    updateFlag() {
        if (this.combatStatus == CombatStatus.free || this.data.base) {
            this.flag.visible = false;
        } else if (this.combatStatus == CombatStatus.explo) {
            this.flag.visible = true;
            this.flag.tint = 0x9999ff;
        } else {
            this.flag.visible = true;
            this.flag.tint = 0xffaa00;
        }
    }

    hit(pulse: Pulse) {
        if (this.data.repeater) {
            for (const near of this.slot!.nears) {
                if (!near.star) continue;
                if (pulse.emissionSet.some((e) => e(this.slot!, near))) continue;
                if (!pulse.allowlist.has(near)) continue;
                new Pulse(this.slot!, near, pulse.score, pulse.emissionSet, pulse.allowlist, pulse.tint);
            }
        }

        if (this.data.twin) {
            for (const star of game.stars) {
                if (!star.slot) continue;
                if (star == this) continue;
                if (!star.data.twin) continue;

                for (const near of star.slot!.nears) {
                    if (!near.star) continue;
                    if (pulse.emissionSet.some((e) => e(star.slot!, near))) continue;
                    if (!pulse.allowlist.has(near)) continue;
                    new Pulse(star.slot, near, pulse.score, pulse.emissionSet, pulse.allowlist, pulse.tint);
                }
            }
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


const scoreLookup: Record<StarType, { score: number }> = {
    star1: { score: 1 },
    star2: { score: 4 },
    star3: { score: 6 },
    star4: { score: 8 },
}