import { Container, type Application } from "pixi.js";
import { Random } from "random";
import { Star } from "./star";
export const random = new Random();
import crane from "./map/crane.json";
import { Vector, Vectorlike } from "./vector";
import { Constellation, ConstellationData } from "./constellation";
import { Pulse } from "./pulse";



export let game: Game;

export class Game {
    app: Application;
    worldContainer = new Container();
    constellationContainer = new Container();
    costellation!: Constellation;
    stars = new Set<Star>();
    pulses = new Set<Pulse>();

    public get dt(): number {
        return this.app.ticker.deltaMS / 1000;
    }

    gameTime = 0;
    constructor(app: Application) {
        this.app = app;
        game = this;

        app.ticker.add(() => {
            this.update();
        });

        document.addEventListener("mousemove", (e) => {
            this.mouse.set(e);
        });

        setInterval(() => {
            new Pulse(this.costellation.slots[2], [...this.costellation.slots[2].nears][0]);
            new Pulse(this.costellation.slots[2], [...this.costellation.slots[2].nears][1]);
            new Pulse(this.costellation.slots[2], [...this.costellation.slots[2].nears][2]);
        }, 1000);
    }

    mouse = new Vector();

    init() {
        this.app.stage.addChild(this.worldContainer);
        this.worldContainer.addChild(this.constellationContainer);

        this.costellation = new Constellation(crane as unknown as ConstellationData);

        this.stars.add(new Star(new Vector()));
    }


    animationFs = 0
    update() {
        this.gameTime += game.dt;
        this.animationFs += game.dt;

        this.constellationContainer.position.x = this.app.screen.width / 2;
        this.constellationContainer.position.y = this.app.screen.height / 2;

        for (const star of this.stars) {
            star.update();
            star.container.position.set(this.mouse.x - this.constellationContainer.position.x, this.mouse.y - this.constellationContainer.position.y);
        }

        for (const pulse of this.pulses) {
            pulse.update();
        }
    }
}