import { AlphaFilter, Container, Matrix, Rectangle, RenderTexture, SmoothGraphics } from "pixi.js"
import { Vector } from "./vector"
import { game } from "./game";
import { Star, StarData } from "./star";
import { asset, lerp } from "./util";

export type ConstellationData = {
    name: string,
    color?: string,
    score?: number,
    nodes: Record<string, StarData>,
    edges: Array<{ start: string, end: string }>,
}

export class Constellation {

    container = new Container();
    graphics = new SmoothGraphics();
    box = new Rectangle();

    slots: Record<string, Slot> = {};

    data: ConstellationData;
    color: string;
    previewSnapSlot?: Slot;
    previewIntensity = 0;
    targetPreviewIntensity = 0;
    constructor(data: ConstellationData) {
        this.data = data;
        this.color = data.color ?? "#ffffff";
        game.UI.showLevelName(this);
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

            const slot = new Slot();
            slot.position.set(pos);
            this.slots[node] = slot;

            if (pos.type) {
                let suffix = "";
                if (starcount > 1) suffix += " ".padEnd(six + 1, "I");
                const stardata = { ...pos, name: data.name + suffix };
                const star = new Star(stardata as StarData);
                star.slotInto(slot);
                slot.natural = true;
                six++;
            }
        }

        for (const edge of data.edges) {
            this.slots[edge.start].nears.add(this.slots[edge.end]);
            this.slots[edge.end].nears.add(this.slots[edge.start]);
        }

        this.graphics.filters = [new AlphaFilter({ alpha: 1 })];
        this.draw();
    }

    draw() {
        this.graphics.clear();

        const baseColor = 0xffffff;
        const baseAlpha = 0.2;
        const highlightColor = 0xffffff;

        for (const key in this.slots) {
            const { x, y } = this.slots[key].position;
            this.graphics.circle(x, y, 5);
        }
        this.graphics.fill({ color: baseColor, alpha: baseAlpha });


        for (const edge of this.data.edges) {
            const pos1 = this.slots[edge.start].position;
            const pos2 = this.slots[edge.end].position;

            this.graphics.moveTo(pos1.x, pos1.y);
            this.graphics.lineTo(pos2.x, pos2.y);
        }
        this.graphics.stroke({ width: 1.5, color: baseColor, alpha: baseAlpha });


        if (this.previewSnapSlot && this.previewIntensity > 0.0001) {
            const pos = this.previewSnapSlot.position;
            this.graphics.circle(pos.x, pos.y, 5);
            this.graphics.fill({ color: highlightColor, alpha: this.previewIntensity });
            this.graphics.circle(pos.x, pos.y, 50 * this.previewIntensity);
            this.graphics.stroke({ width: 1, color: highlightColor, alpha: this.previewIntensity });

            for (const edge of this.previewSnapSlot.nears) {
                const pos1 = edge.position;
                const pos2 = this.previewSnapSlot.position;

                this.graphics.moveTo(pos1.x, pos1.y);
                this.graphics.lineTo(pos2.x, pos2.y);
                this.graphics.stroke({ width: 2.5, color: highlightColor, alpha: this.previewIntensity, /*texture: asset("star3")*/ });
            }

        }

        this.previewIntensity = lerp(this.previewIntensity, this.targetPreviewIntensity, game.dt * 5);
        this.targetPreviewIntensity = Math.max(this.targetPreviewIntensity - game.dt * 5, 0);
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

        if (nearestDist < 50) return nearest;
    }

    previewSnap(slot?: Slot) {
        if (slot != this.previewSnapSlot) {
            this.previewIntensity = 0;
        }
        this.previewSnapSlot = slot;

        this.targetPreviewIntensity = slot ? 1 : 0;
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
                if (game.hintLevel == 2) game.UI.tutorialElement.failed();
                game.sound.playFailure();
                game.levels.spawnLevel();
                game.UI.reset();
            } else {
                if (game.hintLevel >= 2) {
                    game.UI.tutorialElement.finish();
                    game.hintLevel = -1;
                }
                game.levels.endLevel();
            }
        }
    }

    destroy(reset = false) {
        for (const key in this.slots) {
            const slot = this.slots[key];
            if (slot.star) {

                if (slot.natural && reset) {
                    slot.star.destroy();
                }

                slot.star.slot = undefined;
                slot.star = undefined;
            }
            slot.nears.clear();
        }

        for (const pulse of [...game.pulses]) {
            pulse.destroy();
        }

        game.pulses.clear();

        this.graphics.clear();
        this.container.destroy();
    }

    snapAndClear() {
        this.previewIntensity = 0;
        this.targetPreviewIntensity = 0;
        this.draw();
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
}