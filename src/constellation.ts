import { AlphaFilter, Container, DashLineShader, Graphics, Rectangle, SmoothGraphics } from "pixi.js"
import { Vector, Vectorlike } from "./vector"
import { game } from "./game";
import { Star, StarData } from "./star";

export type ConstellationData = {
    name: String,
    nodes: Record<string, { x: number, y: number, type?: string }>,
    edges: Array<{ start: string, end: string }>
}

export class Constellation {
    container = new Container();
    graphics = new SmoothGraphics();
    box = new Rectangle();

    slots: Record<string, Slot> = {};


    constructor(data: ConstellationData) {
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

        const ratio = Math.max(xSpread / w, ySpread / h);


        let xOffset = Math.sign(maxX - minX) * (Math.abs(Math.abs(maxX) - Math.abs(minX))) / 2;
        let yOffset = Math.sign(maxY - minY) * (Math.abs(Math.abs(maxY) - Math.abs(minY))) / 2;

        for (const node in data.nodes) {
            const pos = data.nodes[node];
            pos.x = (pos.x - xOffset) / ratio;
            pos.y = (pos.y - yOffset) / ratio;
            this.graphics.circle(pos.x, pos.y, 5);
            this.graphics.fill({ color: 0xffffff });

            const slot = new Slot();
            slot.position.set(pos);
            this.slots[node] = slot;

            if(pos.type){
                const star = new Star(pos as StarData)
                star.slotInto(slot);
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
        this.graphics.rect(
            -w / 2,
            -h / 2,
            w,
            h
        );
        this.graphics.stroke(0xffaa00);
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
}

export class Slot {
    position = new Vector();
    nears = new Set<Slot>();
    star?: Star;
}