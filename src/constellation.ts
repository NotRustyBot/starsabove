import { AlphaFilter, Container, DashLineShader, Graphics, Matrix, Rectangle, RenderTexture, SmoothGraphics, Sprite } from "pixi.js"
import { Vector, Vectorlike } from "./vector"
import { game } from "./game";
import { CombatStatus, Star, StarData } from "./star";
import { asset, createEasing } from "./util";

export enum NebulaType {
    joy = "joy",
    regret = "regret",
    lonely = "lonely",
    hope = "hope",
}

export type ConstellationData = {
    name: string,
    score?: number,
    nodes: Record<string, { x: number, y: number, type?: string, nebula?: NebulaType }>,
    edges: Array<{ start: string, end: string }>,
}

export class Constellation {

    container = new Container();
    graphics = new SmoothGraphics();
    box = new Rectangle();

    slots: Record<string, Slot> = {};

    data: ConstellationData;
    constructor(data: ConstellationData) {
        this.data = data;
        game.UI.showLevelName(data.name);
        game.constellationContainer.addChild(this.container);
        this.container.addChild(this.graphics);

        const nodes = Object.entries(data.nodes).map(e => e[1]);
        const maxX = nodes.reduce((p, c) => p.x > c.x ? p : c).x;
        const minX = nodes.reduce((p, c) => p.x < c.x ? p : c).x;
        const maxY = nodes.reduce((p, c) => p.y > c.y ? p : c).y;
        const minY = nodes.reduce((p, c) => p.y < c.y ? p : c).y;

        const xSpread = maxX - minX;
        const ySpread = maxY - minY;

        const w = game.app.screen.width / 3 * 2;
        const h = game.app.screen.height / 3 * 2;


        const maxCap = Math.max(xSpread / w, ySpread / h) || 1;
        const temp = new Vector();

        const shortest = data.edges.reduce((p, c) =>
            temp.set(data.nodes[p.end]).distanceSquared(data.nodes[p.start]) <
                temp.set(data.nodes[c.end]).distanceSquared(data.nodes[c.start]) ?
                p : c
        );

        const minCap = temp.set(data.nodes[shortest.end]).distance(data.nodes[shortest.start]) / 200;

        const ratio = Math.max(maxCap, minCap);
        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;

        let six = 1;
        const starcount = Object.entries(data.nodes).filter(e => e[1].type).length;
        for (const node in data.nodes) {
            const pos = data.nodes[node];
            pos.x = (pos.x - centerX) / ratio;
            pos.y = (pos.y - centerY) / ratio;
            this.graphics.circle(pos.x, pos.y, 5);
            this.graphics.fill({ color: 0xffffff });

            const slot = new Slot();
            slot.position.set(pos);
            this.slots[node] = slot;

            if (pos.type) {
                let suffix = "";
                if (starcount > 1) suffix += " ".padEnd(six + 1, "I");
                const stardata = { ...pos, name: data.name + suffix };
                const star = new Star(stardata as StarData)
                star.slotInto(slot);
                slot.natural = true;
                six++;
            }

            if (pos.nebula) {
                const sprite = new Sprite(asset("nebula"));
                sprite.position.set(slot.position.x, slot.position.y);
                this.container.addChild(sprite);
                sprite.anchor.set(0.5);
                slot.nebula = pos.nebula;
            }
        }

        for (const edge of data.edges) {
            const pos1 = data.nodes[edge.start];
            const pos2 = data.nodes[edge.end];

            this.slots[edge.start].nears.add(this.slots[edge.end]);
            this.slots[edge.end].nears.add(this.slots[edge.start]);

            this.graphics.moveTo(pos1.x, pos1.y);
            this.graphics.lineTo(pos2.x, pos2.y);

            this.graphics.stroke({ width: 0.5, color: 0xffffff });
        }

        this.graphics.filters = [new AlphaFilter({ alpha: 0.25 })];
    }

    snapCheck(star: Star) {
        let nearest: Slot | undefined = undefined;
        let nearestDist = Infinity;
        for (const key in this.slots) {
            const slot = this.slots[key];
            if (slot.star) continue;

            const dist = slot.position.distance(star);
            if (dist < nearestDist) {
                nearestDist = dist;
                nearest = slot;
            }
        }

        if (nearestDist < 100) return nearest;
    }


    check() {
        let done = true;
        for (const key in this.slots) {
            const slot = this.slots[key];
            if (!slot.star) {
                done = false;
                break;
            }
        }

        if (done && game.pulses.size == 0) {
            if (this.data.score && this.data.score > game.UI.score) {
                this.destroy(true);
                game.sound.playFailure();
                game.levels.spawnLevel();
                game.UI.reset();
            } else {
                game.levels.endLevel();
            }
        }
    }

    destroy(reset = false) {
        for (const key in this.slots) {
            const slot = this.slots[key];
            if (slot.star) {

                if (!slot.star.data.base) {
                    slot.star.combatStatus = CombatStatus.free;
                }

                slot.star.updateFlag();

                if (slot.natural && reset) {
                    slot.star.destroy();
                }

                if (!reset && slot.nebula) {
                    slot.star!.applyNebula(slot.nebula);
                }

                slot.star.slot = undefined;
                slot.star = undefined;
            }
            slot.nears.clear();
        }

        this.graphics.clear();
        this.container.destroy();
    }

    snapAndClear() {
        const rendertexture = RenderTexture.create({ width: this.graphics.width, height: this.graphics.height });
        const transform = new Matrix().translate(this.graphics.width / 2, this.graphics.height / 2);
        this.graphics.filters = [];
        game.app.renderer.render({
            target: rendertexture,
            container: this.graphics,
            transform
        });

        this.destroy();

        return rendertexture;
    }
}

export class Slot {
    position = new Vector();
    nears = new Set<Slot>();
    natural = false;
    star?: Star;
    nebula?: NebulaType;
}